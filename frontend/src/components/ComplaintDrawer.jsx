import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Descriptions,
  Divider,
  Drawer,
  Empty,
  Form,
  Input,
  Select,
  Skeleton,
  Space,
  Tag,
  Timeline,
  Typography,
  message,
} from 'antd';
import { ClockCircleOutlined } from '@ant-design/icons';
import { complaintsApi, extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';

const { Text, Title, Paragraph } = Typography;

const PRIORITY_COLORS = {
  Low: 'default',
  Medium: 'blue',
  High: 'orange',
  Urgent: 'red',
};

const STATUS_COLORS = {
  Open: 'gold',
  'In Progress': 'processing',
  Resolved: 'success',
  Closed: 'default',
};

const STATUS_OPTIONS = ['Open', 'In Progress', 'Resolved', 'Closed'];

function formatDateTime(iso) {
  if (!iso) return 'N/A';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function getBlockLabel(block) {
  if (!block) return 'N/A';
  if (typeof block === 'string') return block;
  return block?.name || block?.blockName || 'N/A';
}

function getReporterLabel(complaint) {
  if (!complaint) return 'N/A';
  if (typeof complaint.reporterName === 'string' && complaint.reporterName.trim()) {
    return complaint.reporterName;
  }
  if (complaint.reportedBy && typeof complaint.reportedBy === 'object') {
    const name = complaint.reportedBy?.name || 'N/A';
    const roll = complaint.reportedBy?.rollNumber;
    return roll ? `${name} (${roll})` : name;
  }
  if (typeof complaint.reportedBy === 'string' && complaint.reportedBy.trim()) {
    return complaint.reportedBy;
  }
  if (complaint.reporter?.name) {
    return complaint.reporter.name;
  }
  return 'N/A';
}

function getUpdatedByLabel(upd) {
  if (!upd) return 'N/A';
  if (upd.updatedBy && typeof upd.updatedBy === 'object') {
    const name = upd.updatedBy?.name || 'N/A';
    const role = upd.updatedBy?.role
      ? String(upd.updatedBy.role).replace(/_/g, ' ')
      : '';
    return role ? `${name} (${role})` : name;
  }
  if (typeof upd.updatedBy === 'string' && upd.updatedBy.trim()) {
    return upd.updatedBy;
  }
  if (upd.actor && typeof upd.actor === 'object' && upd.actor?.name) {
    return upd.actor.name;
  }
  return 'N/A';
}

export default function ComplaintDrawer({ open, complaint, onClose, onUpdated }) {
  const { user } = useAuth();
  const canUpdateStatus =
    user?.role === 'warden' || user?.role === 'maintenance_staff';

  const [updates, setUpdates] = useState([]);
  const [loadingUpdates, setLoadingUpdates] = useState(false);
  const [updatesError, setUpdatesError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm();

  const complaintId = complaint?.id || complaint?._id || '';
  const safeUpdates = Array.isArray(updates) ? updates : [];

  const fetchUpdates = useCallback(async () => {
    if (!complaintId) return;
    setLoadingUpdates(true);
    setUpdatesError('');
    try {
      const data = await complaintsApi.getComplaintUpdates(complaintId);
      setUpdates(Array.isArray(data) ? data : []);
    } catch (err) {
      const errMsg = extractErrorMessage(err, 'Failed to load complaint timeline.');
      setUpdatesError(errMsg);
      setUpdates([]);
      message.error(errMsg);
    } finally {
      setLoadingUpdates(false);
    }
  }, [complaintId]);

  useEffect(() => {
    if (open && complaintId) {
      fetchUpdates();
      form.setFieldsValue({
        status: complaint?.status || 'Open',
        remark: '',
      });
    } else {
      setUpdates([]);
      setUpdatesError('');
    }
  }, [open, complaintId, complaint?.status, fetchUpdates, form]);

  const handleStatusUpdate = async (values) => {
    if (!complaintId) return;
    setSubmitting(true);
    try {
      await complaintsApi.updateComplaintStatus(complaintId, {
        status: values.status,
        remark: values.remark?.trim() || '',
      });
      message.success('Complaint status updated.');
      form.setFieldsValue({ remark: '' });
      await fetchUpdates();
      onUpdated?.(complaintId, values.status);
    } catch (err) {
      message.error(extractErrorMessage(err, 'Failed to update complaint status.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Drawer
      title={
        complaint ? (
          <Space direction="vertical" size={4} style={{ width: '100%' }}>
            <Text strong style={{ fontSize: 16 }}>
              {complaint?.title || 'Untitled Complaint'}
            </Text>
            <Space size={8} wrap>
              <Tag color={STATUS_COLORS[complaint?.status] || 'default'}>
                {complaint?.status || 'N/A'}
              </Tag>
              <Tag color={PRIORITY_COLORS[complaint?.priority] || 'default'}>
                {complaint?.priority ? `${complaint.priority} Priority` : 'N/A'}
              </Tag>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {complaintId || 'N/A'}
              </Text>
            </Space>
          </Space>
        ) : (
          'Complaint Details'
        )
      }
      width={500}
      open={open}
      onClose={onClose}
      destroyOnClose
    >
      {complaint && (
        <>
          <Descriptions column={2} size="small" bordered style={{ marginBottom: 16 }}>
            <Descriptions.Item label="Block">{getBlockLabel(complaint?.block)}</Descriptions.Item>
            <Descriptions.Item label="Room">
              {complaint?.roomNumber || complaint?.room?.roomNumber || 'N/A'}
            </Descriptions.Item>
            <Descriptions.Item label="Category">{complaint?.category || 'N/A'}</Descriptions.Item>
            <Descriptions.Item label="Reporter">{getReporterLabel(complaint)}</Descriptions.Item>
            {complaint?.reportedBy?.email && (
              <Descriptions.Item label="Reporter Email" span={2}>
                {complaint.reportedBy.email}
              </Descriptions.Item>
            )}
          </Descriptions>

          <Title level={5} style={{ marginBottom: 6 }}>
            Description
          </Title>
          <Paragraph style={{ background: '#f8fafc', padding: 12, borderRadius: 8 }}>
            {complaint?.description || 'No description provided.'}
          </Paragraph>

          <Divider />

          <Title level={5} style={{ marginBottom: 14 }}>
            Update Timeline
          </Title>

          {loadingUpdates ? (
            <Skeleton active paragraph={{ rows: 3 }} />
          ) : updatesError ? (
            <Alert
              type="error"
              showIcon
              message="Could not load status history"
              description={updatesError}
              action={
                <Button size="small" onClick={fetchUpdates}>
                  Retry
                </Button>
              }
            />
          ) : safeUpdates.length === 0 ? (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description="No status updates recorded yet."
            />
          ) : (
            <Timeline
              items={safeUpdates.map((upd, idx) => {
                const updateStatus = upd?.status || upd?.newStatus || 'N/A';
                return {
                  key: upd?.id || upd?._id || idx,
                  dot: <ClockCircleOutlined style={{ fontSize: 14 }} />,
                  color: updateStatus === 'Resolved' ? 'green' : 'blue',
                  children: (
                    <div>
                      <Space size={8} wrap>
                        <Tag color={STATUS_COLORS[updateStatus] || 'default'}>
                          {updateStatus}
                        </Tag>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          {formatDateTime(upd?.timestamp || upd?.createdAt)}
                        </Text>
                      </Space>
                      <div style={{ marginTop: 4 }}>
                        <Text>{upd?.remark || 'Status updated'}</Text>
                      </div>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        By {getUpdatedByLabel(upd)}
                      </Text>
                    </div>
                  ),
                };
              })}
            />
          )}

          {canUpdateStatus && (
            <>
              <Divider />
              <Title level={5} style={{ marginBottom: 12 }}>
                Update Status
              </Title>
              <Form
                form={form}
                layout="vertical"
                onFinish={handleStatusUpdate}
                requiredMark={false}
              >
                <Form.Item
                  label="Status"
                  name="status"
                  rules={[{ required: true, message: 'Please select a status.' }]}
                >
                  <Select
                    options={STATUS_OPTIONS.map((s) => ({ label: s, value: s }))}
                  />
                </Form.Item>

                <Form.Item
                  label="Remark"
                  name="remark"
                  rules={[{ required: true, message: 'Please enter a remark for this update.' }]}
                >
                  <Input.TextArea
                    rows={3}
                    placeholder="Explain what action was taken or scheduled..."
                  />
                </Form.Item>

                <Form.Item style={{ marginBottom: 0 }}>
                  <Button type="primary" htmlType="submit" loading={submitting} block>
                    Save Status Update
                  </Button>
                </Form.Item>
              </Form>
            </>
          )}
        </>
      )}
    </Drawer>
  );
}
