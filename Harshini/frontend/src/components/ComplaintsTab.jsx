import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Badge,
  Button,
  Card,
  Col,
  Empty,
  Input,
  Row,
  Select,
  Skeleton,
  Space,
  Table,
  Tag,
  Tooltip,
  Typography,
  message,
} from 'antd';
import {
  ClearOutlined,
  EyeOutlined,
  PlusOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { complaintsApi, extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import RaiseComplaintModal from './RaiseComplaintModal';
import ComplaintDrawer from './ComplaintDrawer';

const { Text } = Typography;

const PRIORITY_COLORS = {
  Low: 'default',
  Medium: 'blue',
  High: 'orange',
  Urgent: 'red',
};

const STATUS_BADGE = {
  Open: { status: 'warning', color: '#f59e0b' },
  'In Progress': { status: 'processing', color: '#3b82f6' },
  Resolved: { status: 'success', color: '#10b981' },
  Closed: { status: 'default', color: '#9ca3af' },
};

const CATEGORIES = ['Electrical', 'Plumbing', 'Furniture', 'Cleaning', 'Internet'];
const STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed'];
const BLOCKS = ['Block A', 'Block B', 'Block C'];

function formatRelativeTime(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return String(iso);
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} minute${diffMin === 1 ? '' : 's'} ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} hour${diffHr === 1 ? '' : 's'} ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay} day${diffDay === 1 ? '' : 's'} ago`;
  return date.toLocaleDateString();
}

function normalizeComplaint(c, idx) {
  return {
    ...c,
    key: c?.id || c?._id || `cmp-${idx}`,
    id: c?.id || c?._id || `CMP-${idx + 1}`,
    block: typeof c?.block === 'string' ? c.block : c?.block?.name || 'N/A',
    roomNumber: c?.roomNumber || c?.room?.roomNumber || 'N/A',
    reporterName:
      c?.reporterName ||
      (typeof c?.reportedBy === 'object' ? c?.reportedBy?.name : c?.reportedBy) ||
      c?.reporter?.name ||
      'N/A',
    createdAt: c?.createdAt || c?.createdOn,
  };
}

export default function ComplaintsTab({ onComplaintsChanged }) {
  const { user } = useAuth();
  const canRaiseComplaint = user?.role === 'resident' || user?.role === 'warden';

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [block, setBlock] = useState(undefined);
  const [category, setCategory] = useState(undefined);
  const [status, setStatus] = useState(undefined);
  const [sortBy, setSortBy] = useState('age');

  const [raiseModalOpen, setRaiseModalOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const data = await complaintsApi.getComplaints({
        search: debouncedSearch || undefined,
        block,
        category,
        status,
        sortBy,
      });
      const normalized = (Array.isArray(data) ? data : []).map(normalizeComplaint);
      setComplaints(normalized);
      setSelectedComplaint((prev) => {
        if (!prev) return null;
        return normalized.find((item) => item.id === prev.id) || prev;
      });
    } catch (err) {
      message.error(extractErrorMessage(err, 'Failed to load complaints.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, block, category, status, sortBy]);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  const blockFilterOptions = useMemo(() => {
    const set = new Set(BLOCKS);
    complaints.forEach((c) => {
      if (c.block && c.block !== '—') set.add(c.block);
    });
    return Array.from(set)
      .sort()
      .map((b) => ({ label: b, value: b }));
  }, [complaints]);

  const handleClearFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setBlock(undefined);
    setCategory(undefined);
    setStatus(undefined);
    setSortBy('age');
  };

  const handleOpenDrawer = (record) => {
    setSelectedComplaint(record);
    setDrawerOpen(true);
  };

  const handleComplaintUpdated = async () => {
    await fetchComplaints();
    onComplaintsChanged?.();
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 110,
      render: (id) => (
        <Text code style={{ fontSize: 12 }}>
          {id}
        </Text>
      ),
    },
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
      render: (title) => <Text strong>{title}</Text>,
    },
    {
      title: 'Block / Room',
      key: 'location',
      render: (_, record) => (
        <span>
          {record.block} · <Text strong>{record.roomNumber}</Text>
        </span>
      ),
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      render: (priority) => (
        <Tag color={PRIORITY_COLORS[priority] || 'default'}>{priority}</Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (st) => {
        const meta = STATUS_BADGE[st] || { status: 'default' };
        return <Badge status={meta.status} text={st} />;
      },
    },
    {
      title: 'Created',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (iso) => (
        <Tooltip title={iso ? new Date(iso).toLocaleString() : ''}>
          <Text type="secondary">{formatRelativeTime(iso)}</Text>
        </Tooltip>
      ),
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Button
          size="small"
          icon={<EyeOutlined />}
          onClick={() => handleOpenDrawer(record)}
        >
          View / Update
        </Button>
      ),
    },
  ];

  return (
    <Card className="dashboard-card" styles={{ body: { padding: 24 } }}>
      <Row gutter={[12, 12]} align="middle" justify="space-between" style={{ marginBottom: 16 }}>
        <Col xs={24} xl={19}>
          <Space wrap size={10}>
            <Input
              allowClear
              placeholder="Search complaints..."
              prefix={<SearchOutlined style={{ color: '#9ca3af' }} />}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              style={{ width: 220 }}
              aria-label="Search complaints"
            />
            <Select
              allowClear
              placeholder="Block"
              options={blockFilterOptions}
              value={block}
              onChange={setBlock}
              style={{ width: 130 }}
              aria-label="Filter complaints by block"
            />
            <Select
              allowClear
              placeholder="Category"
              options={CATEGORIES.map((c) => ({ label: c, value: c }))}
              value={category}
              onChange={setCategory}
              style={{ width: 140 }}
              aria-label="Filter complaints by category"
            />
            <Select
              allowClear
              placeholder="Status"
              options={STATUSES.map((s) => ({ label: s, value: s }))}
              value={status}
              onChange={setStatus}
              style={{ width: 140 }}
              aria-label="Filter complaints by status"
            />
            <Select
              value={sortBy}
              onChange={setSortBy}
              style={{ width: 150 }}
              options={[
                { label: 'Sort: Newest', value: 'age' },
                { label: 'Sort: Priority', value: 'priority' },
              ]}
              aria-label="Sort complaints"
            />
            <Button icon={<ClearOutlined />} onClick={handleClearFilters}>
              Clear filters
            </Button>
          </Space>
        </Col>

        {canRaiseComplaint && (
          <Col xs={24} xl={5} style={{ textAlign: 'right' }}>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setRaiseModalOpen(true)}
            >
              Raise Complaint
            </Button>
          </Col>
        )}
      </Row>

      {loading && complaints.length === 0 ? (
        <Skeleton active paragraph={{ rows: 6 }} />
      ) : (
        <Table
          columns={columns}
          dataSource={complaints}
          loading={loading}
          pagination={{ pageSize: 8, showSizeChanger: true }}
          locale={{
            emptyText: (
              <Empty description="No complaints found matching your filters." />
            ),
          }}
        />
      )}

      <RaiseComplaintModal
        open={raiseModalOpen}
        onCancel={() => setRaiseModalOpen(false)}
        onSuccess={handleComplaintUpdated}
        blockOptions={blockFilterOptions}
      />

      <ComplaintDrawer
        open={drawerOpen}
        complaint={selectedComplaint}
        onClose={() => setDrawerOpen(false)}
        onUpdated={handleComplaintUpdated}
      />
    </Card>
  );
}
