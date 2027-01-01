import React, { useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Col,
  Empty,
  Progress,
  Row,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  Upload,
  message,
} from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  DownloadOutlined,
  InboxOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons';
import { allocationsApi, extractErrorMessage } from '../services/api';

const { Dragger } = Upload;
const { Title, Text } = Typography;

const SAMPLE_CSV = `name,email,rollNumber,roomPreference
Rohan Kulkarni,rohan@lg4hostel.edu,2024CS1001,Double Non-AC
Meera Iyer,meera@lg4hostel.edu,2024EC1022,Single AC
Vikram Das,vikram@lg4hostel.edu,2024ME1045,Double AC`;

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

export default function CsvImportCard({ onImportCompleted }) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('');
  const [result, setResult] = useState(null);

  const handleDownloadSample = () => {
    const blob = new Blob([SAMPLE_CSV], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'sample-hostel-allocations.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCustomUpload = async ({ file, onSuccess, onError }) => {
    setUploading(true);
    setProgress(10);
    setStatusText(`Uploading "${file.name}" to server...`);

    try {
      const response = await allocationsApi.importCsv(file, (event) => {
        if (event?.total) {
          const pct = Math.min(95, Math.round((event.loaded / event.total) * 100));
          setProgress(pct);
          setStatusText(
            pct >= 90
              ? 'Streaming rows and assigning rooms...'
              : `Uploading "${file.name}" (${pct}%)...`
          );
        }
      });

      const allocated = Array.isArray(response?.allocated) ? response.allocated : [];
      const unallocated = Array.isArray(response?.unallocated) ? response.unallocated : [];
      const summary = {
        total: response?.summary?.total ?? allocated.length + unallocated.length,
        allocated: response?.summary?.allocated ?? allocated.length,
        unallocated: response?.summary?.unallocated ?? unallocated.length,
      };

      setProgress(100);
      setStatusText('CSV import completed.');
      setResult({ summary, allocated, unallocated });
      message.success(
        `Processed ${summary.total} rows: ${summary.allocated} allocated, ${summary.unallocated} unallocated.`
      );
      onSuccess?.(response);
      onImportCompleted?.();
    } catch (err) {
      const errMsg = extractErrorMessage(err, 'Failed to import CSV.');
      setStatusText('Import failed.');
      message.error(errMsg);
      onError?.(err);
    } finally {
      setUploading(false);
    }
  };

  const beforeUpload = (file) => {
    const isCsv =
      file.name.toLowerCase().endsWith('.csv') ||
      file.type === 'text/csv' ||
      file.type === 'application/vnd.ms-excel';
    if (!isCsv) {
      message.error('Only .csv files are accepted.');
      return Upload.LIST_IGNORE;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      message.error('File must be smaller than 5 MB.');
      return Upload.LIST_IGNORE;
    }
    return true;
  };

  const allocatedColumns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (val, rec) => val || rec.residentName || '—',
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      render: (val) => val || '—',
    },
    {
      title: 'Roll Number',
      dataIndex: 'rollNumber',
      key: 'rollNumber',
      render: (val) => val || '—',
    },
    {
      title: 'Assigned Room',
      key: 'room',
      render: (_, rec) => (
        <Tag color="green">
          {rec.block ? `${rec.block} · ` : ''}
          {rec.roomNumber || rec.room || 'Assigned'}
        </Tag>
      ),
    },
  ];

  const unallocatedColumns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (val, rec) => val || rec.residentName || '—',
    },
    {
      title: 'Roll Number',
      dataIndex: 'rollNumber',
      key: 'rollNumber',
      render: (val) => val || '—',
    },
    {
      title: 'Preference',
      dataIndex: 'roomPreference',
      key: 'roomPreference',
      render: (val) => val || '—',
    },
    {
      title: 'Reason',
      dataIndex: 'reason',
      key: 'reason',
      render: (reason) => (
        <Tag color="red">{reason || 'Unable to allocate room'}</Tag>
      ),
    },
  ];

  return (
    <Space direction="vertical" size={20} style={{ width: '100%' }}>
      <Card className="dashboard-card" styles={{ body: { padding: 24 } }}>
        <Row justify="space-between" align="middle" gutter={[12, 12]} style={{ marginBottom: 16 }}>
          <Col>
            <Title level={4} style={{ margin: 0 }}>
              Bulk CSV Room Allocation
            </Title>
            <Text type="secondary">
              Upload a student roster CSV to stream and allocate available rooms automatically.
            </Text>
          </Col>
          <Col>
            <Button icon={<DownloadOutlined />} onClick={handleDownloadSample}>
              Download sample CSV
            </Button>
          </Col>
        </Row>

        <Alert
          type="info"
          showIcon
          icon={<InfoCircleOutlined />}
          message="Rows are assigned as they arrive by the server."
          style={{ marginBottom: 16 }}
        />

        <div className="csv-dragger">
          <Dragger
            name="file"
            multiple={false}
            accept=".csv,text/csv"
            showUploadList={false}
            disabled={uploading}
            beforeUpload={beforeUpload}
            customRequest={handleCustomUpload}
          >
            <p className="ant-upload-drag-icon">
              <InboxOutlined style={{ color: '#4F46E5' }} />
            </p>
            <p className="ant-upload-text">
              Click or drag a <strong>.csv</strong> file to this area to upload
            </p>
            <p className="ant-upload-hint">
              Maximum file size: 5 MB. Expected columns: name, email, rollNumber, roomPreference
            </p>
          </Dragger>
        </div>

        {(uploading || progress > 0) && (
          <div style={{ marginTop: 20 }}>
            <Progress
              percent={progress}
              status={statusText === 'Import failed.' ? 'exception' : uploading ? 'active' : 'success'}
            />
            <Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
              {statusText}
            </Text>
          </div>
        )}
      </Card>

      {result && (
        <>
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={8}>
              <Card className="dashboard-card">
                <Statistic title="Total Rows" value={result.summary.total} />
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card className="dashboard-card">
                <Statistic
                  title="Allocated"
                  value={result.summary.allocated}
                  valueStyle={{ color: '#10b981' }}
                  prefix={<CheckCircleOutlined />}
                />
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card className="dashboard-card">
                <Statistic
                  title="Unallocated"
                  value={result.summary.unallocated}
                  valueStyle={{ color: '#ef4444' }}
                  prefix={<CloseCircleOutlined />}
                />
              </Card>
            </Col>
          </Row>

          <Row gutter={[20, 20]}>
            <Col xs={24} lg={12}>
              <Card className="dashboard-card" title={`Allocated (${result.allocated.length})`}>
                <Table
                  size="small"
                  columns={allocatedColumns}
                  dataSource={result.allocated.map((item, idx) => ({
                    ...item,
                    key: item.rollNumber || idx,
                  }))}
                  pagination={{ pageSize: 5 }}
                  locale={{ emptyText: <Empty description="No students allocated in this batch." /> }}
                />
              </Card>
            </Col>

            <Col xs={24} lg={12}>
              <Card
                className="dashboard-card"
                title={`Unallocated (${result.unallocated.length})`}
              >
                <Table
                  size="small"
                  columns={unallocatedColumns}
                  dataSource={result.unallocated.map((item, idx) => ({
                    ...item,
                    key: item.rollNumber || idx,
                  }))}
                  pagination={{ pageSize: 5 }}
                  locale={{ emptyText: <Empty description="All rows were allocated!" /> }}
                />
              </Card>
            </Col>
          </Row>
        </>
      )}
    </Space>
  );
}
