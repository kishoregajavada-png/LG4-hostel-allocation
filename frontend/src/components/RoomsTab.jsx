import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Button,
  Card,
  Col,
  Empty,
  Form,
  Input,
  InputNumber,
  Modal,
  Progress,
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
  AppstoreAddOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { extractErrorMessage, roomsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

const { Text } = Typography;

const ROOM_TYPES = [
  'Single Non-AC',
  'Single AC',
  'Double Non-AC',
  'Double AC',
  'Triple Non-AC',
];

function getBlockName(room) {
  if (!room?.block) return 'Unassigned';
  if (typeof room.block === 'string') return room.block;
  return room.block.name || room.block.blockName || 'Unassigned';
}

function normalizeRoom(room, index) {
  const capacity = Number(room.capacity) || 1;
  const occupancy = Number(room.occupancy ?? room.occupied ?? room.currentOccupancy ?? 0);
  const rawStatus = room.status;
  const status =
    rawStatus === 'Full' || rawStatus === 'Available'
      ? rawStatus
      : occupancy >= capacity
        ? 'Full'
        : 'Available';

  return {
    ...room,
    key: room.id || room._id || `${getBlockName(room)}-${room.roomNumber}-${index}`,
    id: room.id || room._id,
    blockName: getBlockName(room),
    roomNumber: room.roomNumber || room.number || '-',
    type: room.type || 'Standard',
    capacity,
    occupancy,
    status,
  };
}

export default function RoomsTab({ onRoomsChanged }) {
  const { user } = useAuth();
  const isWarden = user?.role === 'warden';

  const [rooms, setRooms] = useState([]);
  const [extraBlocks, setExtraBlocks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchText, setSearchText] = useState('');
  const [blockFilter, setBlockFilter] = useState(undefined);
  const [statusFilter, setStatusFilter] = useState(undefined);

  const [blockModalOpen, setBlockModalOpen] = useState(false);
  const [roomModalOpen, setRoomModalOpen] = useState(false);
  const [submittingBlock, setSubmittingBlock] = useState(false);
  const [submittingRoom, setSubmittingRoom] = useState(false);

  const [blockForm] = Form.useForm();
  const [roomForm] = Form.useForm();

  const fetchRooms = useCallback(async () => {
    setLoading(true);
    try {
      const data = await roomsApi.getRooms();
      const normalized = (Array.isArray(data) ? data : []).map(normalizeRoom);
      setRooms(normalized);
    } catch (err) {
      message.error(extractErrorMessage(err, 'Failed to load rooms.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  const blockOptions = useMemo(() => {
    const set = new Set(extraBlocks);
    rooms.forEach((r) => {
      if (r.blockName && r.blockName !== 'Unassigned') {
        set.add(r.blockName);
      }
    });
    return Array.from(set)
      .sort()
      .map((name) => ({ label: name, value: name }));
  }, [rooms, extraBlocks]);

  const filteredRooms = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return rooms.filter((room) => {
      if (blockFilter && room.blockName !== blockFilter) return false;
      if (statusFilter && room.status !== statusFilter) return false;
      if (!q) return true;
      return (
        room.roomNumber.toLowerCase().includes(q) ||
        room.blockName.toLowerCase().includes(q) ||
        room.type.toLowerCase().includes(q)
      );
    });
  }, [rooms, searchText, blockFilter, statusFilter]);

  const handleCreateBlock = async (values) => {
    setSubmittingBlock(true);
    try {
      const payload = {
        name: values.name.trim(),
        floors: values.floors,
        description: values.description?.trim() || '',
      };
      await roomsApi.createBlock(payload);
      setExtraBlocks((prev) => (prev.includes(payload.name) ? prev : [...prev, payload.name]));
      message.success(`Block "${payload.name}" created.`);
      blockForm.resetFields();
      setBlockModalOpen(false);
      await fetchRooms();
      onRoomsChanged?.();
    } catch (err) {
      message.error(extractErrorMessage(err, 'Failed to create block.'));
    } finally {
      setSubmittingBlock(false);
    }
  };

  const handleCreateRoom = async (values) => {
    setSubmittingRoom(true);
    try {
      const payload = {
        block: values.block.trim(),
        roomNumber: values.roomNumber.trim(),
        type: values.type,
        capacity: Number(values.capacity),
      };
      await roomsApi.createRoom(payload);
      message.success(`Room "${payload.roomNumber}" added to ${payload.block}.`);
      roomForm.resetFields();
      setRoomModalOpen(false);
      await fetchRooms();
      onRoomsChanged?.();
    } catch (err) {
      message.error(extractErrorMessage(err, 'Failed to add room.'));
    } finally {
      setSubmittingRoom(false);
    }
  };

  const columns = [
    {
      title: 'Block',
      dataIndex: 'blockName',
      key: 'blockName',
      sorter: (a, b) => a.blockName.localeCompare(b.blockName),
      render: (text) => <Text strong>{text}</Text>,
    },
    {
      title: 'Room Number',
      dataIndex: 'roomNumber',
      key: 'roomNumber',
      sorter: (a, b) => a.roomNumber.localeCompare(b.roomNumber),
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (type) => <Tag color="geekblue">{type}</Tag>,
    },
    {
      title: 'Capacity',
      dataIndex: 'capacity',
      key: 'capacity',
      align: 'center',
    },
    {
      title: 'Occupancy',
      key: 'occupancy',
      width: 210,
      render: (_, record) => {
        const percent = record.capacity > 0 ? Math.round((record.occupancy / record.capacity) * 100) : 0;
        const isFull = record.occupancy >= record.capacity;
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Progress
              percent={percent}
              size="small"
              showInfo={false}
              status={isFull ? 'exception' : 'active'}
              strokeColor={isFull ? '#ef4444' : '#4F46E5'}
              style={{ flex: 1, marginBottom: 0 }}
            />
            <Text type="secondary" style={{ fontSize: 12, whiteSpace: 'nowrap' }}>
              {record.occupancy} / {record.capacity}
            </Text>
          </div>
        );
      },
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={status === 'Available' ? 'green' : 'red'}>{status}</Tag>
      ),
    },
  ];

  return (
    <Card className="dashboard-card" styles={{ body: { padding: 24 } }}>
      <Row gutter={[12, 12]} align="middle" justify="space-between" style={{ marginBottom: 20 }}>
        <Col xs={24} lg={16}>
          <Space wrap size={12} style={{ width: '100%' }}>
            <Input
              allowClear
              placeholder="Search room number, block, or type"
              prefix={<SearchOutlined style={{ color: '#9ca3af' }} />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ width: 250 }}
              aria-label="Search rooms"
            />
            <Select
              allowClear
              placeholder="Filter by Block"
              options={blockOptions}
              value={blockFilter}
              onChange={setBlockFilter}
              style={{ width: 160 }}
              aria-label="Filter by block"
            />
            <Select
              allowClear
              placeholder="Filter by Status"
              options={[
                { label: 'Available', value: 'Available' },
                { label: 'Full', value: 'Full' },
              ]}
              value={statusFilter}
              onChange={setStatusFilter}
              style={{ width: 150 }}
              aria-label="Filter by status"
            />
            <Button icon={<ReloadOutlined />} onClick={fetchRooms}>
              Refresh
            </Button>
          </Space>
        </Col>

        {isWarden && (
          <Col xs={24} lg={8} style={{ textAlign: 'right' }}>
            <Space wrap>
              <Button icon={<AppstoreAddOutlined />} onClick={() => setBlockModalOpen(true)}>
                Add Block
              </Button>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => setRoomModalOpen(true)}
              >
                Add Room
              </Button>
            </Space>
          </Col>
        )}
      </Row>

      {loading && rooms.length === 0 ? (
        <Skeleton active paragraph={{ rows: 6 }} />
      ) : (
        <Table
          columns={columns}
          dataSource={filteredRooms}
          loading={loading}
          pagination={{ pageSize: 10, showSizeChanger: true }}
          locale={{
            emptyText: (
              <Empty
                description={
                  rooms.length === 0
                    ? 'No hostel rooms have been added yet.'
                    : 'No rooms match your current search or filters.'
                }
              />
            ),
          }}
        />
      )}

      <Modal
        title="Add Hostel Block"
        open={blockModalOpen}
        onCancel={() => setBlockModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={blockForm} layout="vertical" onFinish={handleCreateBlock} requiredMark={false}>
          <Form.Item
            label="Block Name"
            name="name"
            rules={[{ required: true, message: 'Please enter the block name (e.g. Block D).' }]}
          >
            <Input placeholder="e.g. Block D" />
          </Form.Item>
          <Form.Item label="Number of Floors" name="floors" initialValue={3}>
            <InputNumber min={1} max={20} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item label="Description (Optional)" name="description">
            <Input.TextArea rows={2} placeholder="e.g. Postgraduate wing" />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setBlockModalOpen(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit" loading={submittingBlock}>
                Create Block
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Add Hostel Room"
        open={roomModalOpen}
        onCancel={() => setRoomModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form
          form={roomForm}
          layout="vertical"
          onFinish={handleCreateRoom}
          requiredMark={false}
          initialValues={{ type: 'Double Non-AC', capacity: 2 }}
        >
          <Form.Item
            label="Block"
            name="block"
            rules={[{ required: true, message: 'Please select or enter a block.' }]}
          >
            {blockOptions.length > 0 ? (
              <Select
                showSearch
                placeholder="Select block"
                options={blockOptions}
              />
            ) : (
              <Input placeholder="e.g. Block A" />
            )}
          </Form.Item>
          <Form.Item
            label="Room Number"
            name="roomNumber"
            rules={[{ required: true, message: 'Please enter room number.' }]}
          >
            <Input placeholder="e.g. A-104" />
          </Form.Item>
          <Form.Item
            label="Room Type"
            name="type"
            rules={[{ required: true, message: 'Please select room type.' }]}
          >
            <Select options={ROOM_TYPES.map((t) => ({ label: t, value: t }))} />
          </Form.Item>
          <Form.Item
            label="Capacity (Beds)"
            name="capacity"
            rules={[{ required: true, message: 'Please enter bed capacity.' }]}
          >
            <InputNumber min={1} max={6} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setRoomModalOpen(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit" loading={submittingRoom}>
                Add Room
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}
