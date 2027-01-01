import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  AutoComplete,
  Avatar,
  Button,
  Card,
  Col,
  Descriptions,
  Empty,
  Form,
  Input,
  List,
  Modal,
  Popconfirm,
  Row,
  Select,
  Skeleton,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import {
  CalendarOutlined,
  CheckCircleOutlined,
  DeleteOutlined,
  HomeOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons';
import {
  allocationsApi,
  extractErrorMessage,
  roomsApi,
  USE_MOCK,
} from '../services/api';
import { mockApi } from '../services/mockData';
import { useAuth } from '../context/AuthContext';

const { Title, Text } = Typography;

function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'R';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function normalizeAllocation(item, idx) {
  const resident = item.resident || item.user || {};
  const room = item.room || {};
  const blockVal = item.block || room.block;
  const blockName =
    typeof blockVal === 'string'
      ? blockVal
      : blockVal?.name || blockVal?.blockName || '—';

  return {
    ...item,
    key: item.id || item._id || `alloc-${idx}`,
    id: item.id || item._id,
    residentName: item.residentName || resident.name || item.name || 'Unknown Resident',
    rollNumber: item.rollNumber || resident.rollNumber || '—',
    block: blockName,
    roomNumber: item.roomNumber || room.roomNumber || room.number || '—',
    allocatedAt: item.allocatedAt || item.createdAt || item.allocatedOn,
    roommates: Array.isArray(item.roommates) ? item.roommates : [],
  };
}

export default function AllocationsTab({ onAllocationsChanged }) {
  const { user } = useAuth();
  const isWarden = user?.role === 'warden';

  // Resident states
  const [myAllocation, setMyAllocation] = useState(null);
  const [loadingMyAlloc, setLoadingMyAlloc] = useState(false);
  const [preferenceSubmitted, setPreferenceSubmitted] = useState(null);
  const [prefForm] = Form.useForm();

  // Warden states
  const [allocations, setAllocations] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loadingAll, setLoadingAll] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [allocateModalOpen, setAllocateModalOpen] = useState(false);
  const [submittingAlloc, setSubmittingAlloc] = useState(false);
  const [allocForm] = Form.useForm();

  const fetchResidentAllocation = useCallback(async () => {
    setLoadingMyAlloc(true);
    try {
      const data = await allocationsApi.getMyAllocation();
      setMyAllocation(data ? normalizeAllocation(data, 0) : null);
    } catch (err) {
      if (err?.response?.status === 404) {
        setMyAllocation(null);
      } else {
        message.error(extractErrorMessage(err, 'Failed to fetch your allocation.'));
      }
    } finally {
      setLoadingMyAlloc(false);
    }
  }, []);

  const fetchWardenData = useCallback(async () => {
    setLoadingAll(true);
    try {
      const [allocData, roomsData] = await Promise.all([
        allocationsApi.getAllocations(),
        roomsApi.getRooms(),
      ]);
      setAllocations((Array.isArray(allocData) ? allocData : []).map(normalizeAllocation));
      setRooms(Array.isArray(roomsData) ? roomsData : []);
    } catch (err) {
      message.error(extractErrorMessage(err, 'Failed to load allocations.'));
    } finally {
      setLoadingAll(false);
    }
  }, []);

  useEffect(() => {
    if (isWarden) {
      fetchWardenData();
    } else {
      fetchResidentAllocation();
    }
  }, [isWarden, fetchWardenData, fetchResidentAllocation]);

  const availableRooms = useMemo(() => {
    return rooms
      .map((r, idx) => {
        const capacity = Number(r.capacity) || 1;
        const occupancy = Number(r.occupancy ?? r.occupied ?? r.currentOccupancy ?? 0);
        const blockName =
          typeof r.block === 'string' ? r.block : r.block?.name || 'Block';
        const roomNumber = r.roomNumber || r.number || `Room-${idx + 1}`;
        const id = r.id || r._id || roomNumber;
        return {
          id,
          blockName,
          roomNumber,
          type: r.type || 'Standard',
          capacity,
          occupancy,
          freeBeds: capacity - occupancy,
        };
      })
      .filter((r) => r.freeBeds > 0);
  }, [rooms]);

  const residentAutoCompleteOptions = useMemo(() => {
    if (!USE_MOCK) return [];
    return mockApi.getMockResidents().map((res) => ({
      value: res.id,
      label: `${res.name} (${res.rollNumber}) — ${res.email}`,
    }));
  }, []);

  const filteredAllocations = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return allocations;
    return allocations.filter(
      (a) =>
        a.residentName.toLowerCase().includes(q) ||
        a.rollNumber.toLowerCase().includes(q) ||
        a.roomNumber.toLowerCase().includes(q)
    );
  }, [allocations, searchText]);

  const handleAllocateSubmit = async (values) => {
    setSubmittingAlloc(true);
    try {
      await allocationsApi.allocateRoom({
        residentId: values.residentId.trim(),
        roomId: values.roomId,
        note: values.note?.trim() || '',
      });
      message.success('Room allocated successfully.');
      allocForm.resetFields();
      setAllocateModalOpen(false);
      await fetchWardenData();
      onAllocationsChanged?.();
    } catch (err) {
      message.error(extractErrorMessage(err, 'Failed to allocate room.'));
    } finally {
      setSubmittingAlloc(false);
    }
  };

  const handleVacate = async (id) => {
    try {
      await allocationsApi.vacateRoom(id);
      message.success('Room vacated successfully.');
      await fetchWardenData();
      onAllocationsChanged?.();
    } catch (err) {
      message.error(extractErrorMessage(err, 'Failed to vacate room.'));
    }
  };

  const handlePreferenceSubmit = (values) => {
    setPreferenceSubmitted({
      ...values,
      submittedAt: new Date().toISOString(),
    });
    message.success('Room preference recorded for warden review.');
  };

  // RESIDENT VIEW
  if (!isWarden) {
    if (loadingMyAlloc) {
      return (
        <Card className="dashboard-card" styles={{ body: { padding: 24 } }}>
          <Skeleton active paragraph={{ rows: 5 }} />
        </Card>
      );
    }

    if (myAllocation) {
      return (
        <Row gutter={[20, 20]}>
          <Col xs={24} lg={14}>
            <Card
              className="dashboard-card"
              title={
                <Space>
                  <HomeOutlined style={{ color: '#4F46E5' }} />
                  <span>Current Room Allocation</span>
                </Space>
              }
              extra={
                <Button icon={<ReloadOutlined />} onClick={fetchResidentAllocation}>
                  Refresh
                </Button>
              }
            >
              <Descriptions bordered column={{ xs: 1, sm: 2 }} size="middle">
                <Descriptions.Item label="Block">
                  <Text strong>{myAllocation.block}</Text>
                </Descriptions.Item>
                <Descriptions.Item label="Room Number">
                  <Tag color="geekblue" style={{ fontSize: 14, padding: '2px 10px' }}>
                    {myAllocation.roomNumber}
                  </Tag>
                </Descriptions.Item>
                <Descriptions.Item label="Allocation Date">
                  <Space>
                    <CalendarOutlined style={{ color: '#6b7280' }} />
                    <span>{formatDate(myAllocation.allocatedAt)}</span>
                  </Space>
                </Descriptions.Item>
                <Descriptions.Item label="Status">
                  <Tag icon={<CheckCircleOutlined />} color="success">
                    Allocated
                  </Tag>
                </Descriptions.Item>
                {myAllocation.note && (
                  <Descriptions.Item label="Warden Note" span={2}>
                    {myAllocation.note}
                  </Descriptions.Item>
                )}
              </Descriptions>
            </Card>
          </Col>

          <Col xs={24} lg={10}>
            <Card
              className="dashboard-card"
              title={
                <Space>
                  <TeamOutlined style={{ color: '#4F46E5' }} />
                  <span>Roommates</span>
                </Space>
              }
            >
              {myAllocation.roommates.length === 0 ? (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="No roommates assigned to this room yet."
                />
              ) : (
                <List
                  itemLayout="horizontal"
                  dataSource={myAllocation.roommates}
                  renderItem={(mate) => (
                    <List.Item>
                      <List.Item.Meta
                        avatar={
                          <Avatar style={{ backgroundColor: '#6366F1' }}>
                            {getInitials(mate.name)}
                          </Avatar>
                        }
                        title={<Text strong>{mate.name}</Text>}
                        description={
                          <Space split="·">
                            <span>{mate.rollNumber || 'Resident'}</span>
                            {mate.email && <span>{mate.email}</span>}
                          </Space>
                        }
                      />
                    </List.Item>
                  )}
                />
              )}
            </Card>
          </Col>
        </Row>
      );
    }

    return (
      <Row gutter={[20, 20]}>
        <Col xs={24} lg={14}>
          <Card className="dashboard-card" styles={{ body: { padding: 24 } }}>
            <Alert
              type="warning"
              showIcon
              message="Room Allocation Pending"
              description="You have not been assigned a hostel room yet. Submit your room preference below so the warden can prioritize your allocation."
              style={{ marginBottom: 20 }}
            />

            {preferenceSubmitted ? (
              <Alert
                type="success"
                showIcon
                message="Preference Submitted (Preview Form)"
                description={
                  <div>
                    <p style={{ marginBottom: 6 }}>
                      <strong>Preferred Room Type:</strong> {preferenceSubmitted.roomType}
                      <br />
                      <strong>Preferred Block:</strong>{' '}
                      {preferenceSubmitted.preferredBlock || 'No preference'}
                      <br />
                      <strong>Notes:</strong> {preferenceSubmitted.notes || 'None'}
                    </p>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      Note: This preference form is UI-only until a dedicated preference endpoint is
                      enabled on the backend.
                    </Text>
                    <div style={{ marginTop: 12 }}>
                      <Button size="small" onClick={() => setPreferenceSubmitted(null)}>
                        Edit Preference
                      </Button>
                    </div>
                  </div>
                }
              />
            ) : (
              <>
                <Title level={5} style={{ marginTop: 0 }}>
                  Submit Room Preference
                </Title>
                <Form
                  form={prefForm}
                  layout="vertical"
                  onFinish={handlePreferenceSubmit}
                  requiredMark={false}
                  initialValues={{ roomType: 'Double Non-AC' }}
                >
                  <Form.Item
                    label="Preferred Room Type"
                    name="roomType"
                    rules={[{ required: true, message: 'Please select a preferred room type.' }]}
                  >
                    <Select
                      options={[
                        { label: 'Single Non-AC', value: 'Single Non-AC' },
                        { label: 'Single AC', value: 'Single AC' },
                        { label: 'Double Non-AC', value: 'Double Non-AC' },
                        { label: 'Double AC', value: 'Double AC' },
                      ]}
                    />
                  </Form.Item>

                  <Form.Item label="Preferred Block (Optional)" name="preferredBlock">
                    <Select
                      allowClear
                      placeholder="No preference"
                      options={[
                        { label: 'Block A', value: 'Block A' },
                        { label: 'Block B', value: 'Block B' },
                        { label: 'Block C', value: 'Block C' },
                      ]}
                    />
                  </Form.Item>

                  <Form.Item label="Additional Notes (Optional)" name="notes">
                    <Input.TextArea
                      rows={3}
                      placeholder="Medical needs, preferred floor, or roommate request"
                    />
                  </Form.Item>

                  <Alert
                    type="info"
                    showIcon
                    style={{ marginBottom: 16 }}
                    message="UI-only preview form: preferences are displayed locally while awaiting backend preference endpoint support."
                  />

                  <Button type="primary" htmlType="submit">
                    Submit Preference
                  </Button>
                </Form>
              </>
            )}
          </Card>
        </Col>
      </Row>
    );
  }

  // WARDEN VIEW
  const wardenColumns = [
    {
      title: 'Resident',
      dataIndex: 'residentName',
      key: 'residentName',
      render: (name) => (
        <Space>
          <Avatar size="small" icon={<UserOutlined />} style={{ backgroundColor: '#4F46E5' }}>
            {getInitials(name)}
          </Avatar>
          <Text strong>{name}</Text>
        </Space>
      ),
    },
    {
      title: 'Roll No',
      dataIndex: 'rollNumber',
      key: 'rollNumber',
    },
    {
      title: 'Block',
      dataIndex: 'block',
      key: 'block',
    },
    {
      title: 'Room',
      dataIndex: 'roomNumber',
      key: 'roomNumber',
      render: (room) => <Tag color="blue">{room}</Tag>,
    },
    {
      title: 'Allocated On',
      dataIndex: 'allocatedAt',
      key: 'allocatedAt',
      render: (val) => formatDate(val),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Popconfirm
          title="Vacate room?"
          description={`Remove ${record.residentName} from room ${record.roomNumber}?`}
          okText="Vacate"
          okButtonProps={{ danger: true }}
          cancelText="Cancel"
          onConfirm={() => handleVacate(record.id)}
        >
          <Button danger size="small" icon={<DeleteOutlined />}>
            Vacate
          </Button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <Card className="dashboard-card" styles={{ body: { padding: 24 } }}>
      <Row gutter={[12, 12]} align="middle" justify="space-between" style={{ marginBottom: 20 }}>
        <Col xs={24} md={14}>
          <Space wrap size={12}>
            <Input
              allowClear
              placeholder="Search by resident name or roll number"
              prefix={<SearchOutlined style={{ color: '#9ca3af' }} />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ width: 280 }}
              aria-label="Search allocations"
            />
            <Button icon={<ReloadOutlined />} onClick={fetchWardenData}>
              Refresh
            </Button>
          </Space>
        </Col>
        <Col xs={24} md={10} style={{ textAlign: 'right' }}>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setAllocateModalOpen(true)}
          >
            Allocate Room
          </Button>
        </Col>
      </Row>

      {loadingAll && allocations.length === 0 ? (
        <Skeleton active paragraph={{ rows: 6 }} />
      ) : (
        <Table
          columns={wardenColumns}
          dataSource={filteredAllocations}
          loading={loadingAll}
          pagination={{ pageSize: 10, showSizeChanger: true }}
          locale={{
            emptyText: (
              <Empty
                description={
                  allocations.length === 0
                    ? 'No room allocations yet. Click "Allocate Room" to assign a resident.'
                    : 'No allocations match your search.'
                }
              />
            ),
          }}
        />
      )}

      <Modal
        title="Allocate Room to Resident"
        open={allocateModalOpen}
        onCancel={() => setAllocateModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form
          form={allocForm}
          layout="vertical"
          onFinish={handleAllocateSubmit}
          requiredMark={false}
        >
          <Form.Item
            label="Resident (ID, Roll Number, or Email)"
            name="residentId"
            rules={[{ required: true, message: 'Please enter or select a resident.' }]}
          >
            {USE_MOCK ? (
              <AutoComplete
                options={residentAutoCompleteOptions}
                placeholder="Select or type roll number / email"
                filterOption={(inputValue, option) =>
                  option?.label?.toLowerCase().includes(inputValue.toLowerCase())
                }
              />
            ) : (
              <Input placeholder="Enter resident ID, roll number, or email" />
            )}
          </Form.Item>

          <Form.Item
            label="Room"
            name="roomId"
            rules={[{ required: true, message: 'Please select an available room.' }]}
          >
            <Select
              showSearch
              placeholder="Select available room"
              optionFilterProp="label"
              options={availableRooms.map((r) => ({
                value: r.id,
                label: `${r.blockName} · ${r.roomNumber} (${r.type} — ${r.freeBeds} bed${
                  r.freeBeds > 1 ? 's' : ''
                } free)`,
              }))}
            />
          </Form.Item>

          <Form.Item label="Note (Optional)" name="note">
            <Input.TextArea rows={2} placeholder="Any allocation notes..." />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setAllocateModalOpen(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit" loading={submittingAlloc}>
                Allocate Room
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}
