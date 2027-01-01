import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Badge,
  Button,
  Card,
  Col,
  Empty,
  List,
  Row,
  Skeleton,
  Space,
  Tag,
  Typography,
  message,
} from 'antd';
import {
  AppstoreOutlined,
  CheckCircleOutlined,
  CloudUploadOutlined,
  ExclamationCircleOutlined,
  HomeOutlined,
  PlusOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { complaintsApi, extractErrorMessage, roomsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import AppLayout from '../components/AppLayout';
import StatCard from '../components/StatCard';
import RoomsTab from '../components/RoomsTab';
import AllocationsTab from '../components/AllocationsTab';
import ComplaintsTab from '../components/ComplaintsTab';
import CsvImportCard from '../components/CsvImportCard';
import RaiseComplaintModal from '../components/RaiseComplaintModal';
import ComplaintDrawer from '../components/ComplaintDrawer';

const { Title, Text } = Typography;

const PRIORITY_COLORS = {
  Low: 'default',
  Medium: 'blue',
  High: 'orange',
  Urgent: 'red',
};

const STATUS_BADGE = {
  Open: 'warning',
  'In Progress': 'processing',
  Resolved: 'success',
  Closed: 'default',
};

export default function Dashboard() {
  const { user } = useAuth();
  const role = user?.role || 'resident';
  const isWarden = role === 'warden';
  const canRaiseComplaint = role === 'resident' || role === 'warden';

  const [activeTab, setActiveTab] = useState('overview');
  const [rooms, setRooms] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [overviewLoading, setOverviewLoading] = useState(true);

  const [quickRaiseOpen, setQuickRaiseOpen] = useState(false);
  const [drawerComplaint, setDrawerComplaint] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const fetchOverviewData = useCallback(async () => {
    setOverviewLoading(true);
    try {
      const [roomsData, complaintsData] = await Promise.all([
        roomsApi.getRooms(),
        complaintsApi.getComplaints(),
      ]);
      setRooms(Array.isArray(roomsData) ? roomsData : []);
      setComplaints(Array.isArray(complaintsData) ? complaintsData : []);
    } catch (err) {
      message.error(extractErrorMessage(err, 'Failed to load dashboard overview.'));
    } finally {
      setOverviewLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOverviewData();
  }, [fetchOverviewData]);

  const stats = useMemo(() => {
    const totalRooms = rooms.length;
    const occupiedRooms = rooms.filter((r) => {
      const occ = Number(r.occupancy ?? r.occupied ?? r.currentOccupancy ?? 0);
      return occ > 0;
    }).length;
    const openComplaints = complaints.filter(
      (c) => c.status === 'Open' || c.status === 'In Progress'
    ).length;
    const resolvedComplaints = complaints.filter(
      (c) => c.status === 'Resolved' || c.status === 'Closed'
    ).length;

    return { totalRooms, occupiedRooms, openComplaints, resolvedComplaints };
  }, [rooms, complaints]);

  const recentComplaints = useMemo(() => {
    return [...complaints]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 5);
  }, [complaints]);

  const blockNames = useMemo(() => {
    const set = new Set(['Block A', 'Block B', 'Block C']);
    rooms.forEach((r) => {
      const b = typeof r.block === 'string' ? r.block : r.block?.name;
      if (b) set.add(b);
    });
    return Array.from(set).sort();
  }, [rooms]);

  const todayFormatted = useMemo(() => {
    return new Date().toLocaleDateString(undefined, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }, []);

  const renderOverview = () => (
    <Space direction="vertical" size={20} style={{ width: '100%' }}>
      <Card
        className="dashboard-card"
        styles={{
          body: {
            padding: '22px 24px',
            background: 'linear-gradient(120deg, #ffffff 60%, #eef2ff 100%)',
          },
        }}
      >
        <Title level={3} style={{ margin: 0 }}>
          Welcome back, {user?.name || 'User'}
        </Title>
        <Text type="secondary">{todayFormatted}</Text>
      </Card>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="Total Rooms"
            value={stats.totalRooms}
            icon={<HomeOutlined />}
            color="#4F46E5"
            bgColor="#eef2ff"
            loading={overviewLoading}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="Occupied Rooms"
            value={stats.occupiedRooms}
            icon={<TeamOutlined />}
            color="#0284c7"
            bgColor="#e0f2fe"
            loading={overviewLoading}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="Open Complaints"
            value={stats.openComplaints}
            icon={<ExclamationCircleOutlined />}
            color="#d97706"
            bgColor="#fef3c7"
            loading={overviewLoading}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="Resolved Complaints"
            value={stats.resolvedComplaints}
            icon={<CheckCircleOutlined />}
            color="#059669"
            bgColor="#d1fae5"
            loading={overviewLoading}
          />
        </Col>
      </Row>

      <Row gutter={[20, 20]}>
        <Col xs={24} lg={16}>
          <Card
            className="dashboard-card"
            title="Recent Complaints"
            extra={
              <Button type="link" onClick={() => setActiveTab('complaints')}>
                View all
              </Button>
            }
          >
            {overviewLoading ? (
              <Skeleton active paragraph={{ rows: 4 }} />
            ) : recentComplaints.length === 0 ? (
              <Empty description="No recent complaints." />
            ) : (
              <List
                itemLayout="horizontal"
                dataSource={recentComplaints}
                renderItem={(item) => (
                  <List.Item
                    actions={[
                      <Button
                        key="view"
                        type="link"
                        onClick={() => {
                          setDrawerComplaint(item);
                          setDrawerOpen(true);
                        }}
                      >
                        Details
                      </Button>,
                    ]}
                  >
                    <List.Item.Meta
                      title={
                        <Space wrap>
                          <Text strong>{item.title}</Text>
                          <Tag color={PRIORITY_COLORS[item.priority] || 'default'}>
                            {item.priority}
                          </Tag>
                        </Space>
                      }
                      description={
                        <Space wrap split="·">
                          <span>
                            {typeof item.block === 'string'
                              ? item.block
                              : item.block?.name || 'Hostel'}{' '}
                            {item.roomNumber}
                          </span>
                          <span>{item.category}</span>
                          <Badge
                            status={STATUS_BADGE[item.status] || 'default'}
                            text={item.status}
                          />
                        </Space>
                      }
                    />
                  </List.Item>
                )}
              />
            )}
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card className="dashboard-card" title="Quick Actions">
            <Space direction="vertical" size={12} style={{ width: '100%' }}>
              {canRaiseComplaint && (
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  block
                  size="large"
                  onClick={() => setQuickRaiseOpen(true)}
                >
                  Raise Complaint
                </Button>
              )}

              <Button
                icon={<AppstoreOutlined />}
                block
                size="large"
                onClick={() => setActiveTab('rooms')}
              >
                View Rooms
              </Button>

              {isWarden && (
                <Button
                  icon={<CloudUploadOutlined />}
                  block
                  size="large"
                  onClick={() => setActiveTab('csv-import')}
                >
                  Import CSV Allocations
                </Button>
              )}
            </Space>
          </Card>
        </Col>
      </Row>

      <RaiseComplaintModal
        open={quickRaiseOpen}
        onCancel={() => setQuickRaiseOpen(false)}
        onSuccess={fetchOverviewData}
        blockOptions={blockNames}
      />

      <ComplaintDrawer
        open={drawerOpen}
        complaint={drawerComplaint}
        onClose={() => setDrawerOpen(false)}
        onUpdated={fetchOverviewData}
      />
    </Space>
  );

  return (
    <AppLayout activeTab={activeTab} onTabChange={setActiveTab}>
      {activeTab === 'overview' && renderOverview()}
      {activeTab === 'rooms' && <RoomsTab onRoomsChanged={fetchOverviewData} />}
      {activeTab === 'allocations' && (
        <AllocationsTab onAllocationsChanged={fetchOverviewData} />
      )}
      {activeTab === 'complaints' && (
        <ComplaintsTab onComplaintsChanged={fetchOverviewData} />
      )}
      {activeTab === 'csv-import' && isWarden && (
        <CsvImportCard onImportCompleted={fetchOverviewData} />
      )}
    </AppLayout>
  );
}
