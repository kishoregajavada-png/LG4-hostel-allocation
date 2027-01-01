import React, { useMemo, useState } from 'react';
import {
  Avatar,
  Button,
  Grid,
  Layout,
  Menu,
  Popconfirm,
  Space,
  Tag,
  Typography,
} from 'antd';
import {
  AppstoreOutlined,
  BankOutlined,
  CloudUploadOutlined,
  DashboardOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  SolutionOutlined,
  ToolOutlined,
} from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';

const { Header, Sider, Content } = Layout;
const { Title, Text } = Typography;
const { useBreakpoint } = Grid;

const ROLE_META = {
  warden: { label: 'Warden', color: 'gold' },
  maintenance_staff: { label: 'Maintenance Staff', color: 'blue' },
  resident: { label: 'Resident', color: 'green' },
};

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function AppLayout({ activeTab, onTabChange, children }) {
  const { user, logout } = useAuth();
  const screens = useBreakpoint();
  const isSmallScreen = !screens.lg;
  const [collapsed, setCollapsed] = useState(false);

  const role = user?.role || 'resident';
  const roleMeta = ROLE_META[role] || { label: role, color: 'default' };

  const menuItems = useMemo(() => {
    const items = [
      {
        key: 'overview',
        icon: <DashboardOutlined />,
        label: 'Overview',
      },
      {
        key: 'rooms',
        icon: <AppstoreOutlined />,
        label: 'Blocks & Rooms',
      },
    ];

    if (role === 'warden' || role === 'resident') {
      items.push({
        key: 'allocations',
        icon: <SolutionOutlined />,
        label: role === 'resident' ? 'My Allocation' : 'Allocations',
      });
    }

    items.push({
      key: 'complaints',
      icon: <ToolOutlined />,
      label: 'Complaints',
    });

    if (role === 'warden') {
      items.push({
        key: 'csv-import',
        icon: <CloudUploadOutlined />,
        label: 'CSV Import',
      });
    }

    return items;
  }, [role]);

  const activeTitle = useMemo(() => {
    const found = menuItems.find((item) => item.key === activeTab);
    return found ? found.label : 'Overview';
  }, [menuItems, activeTab]);

  const handleMenuSelect = ({ key }) => {
    onTabChange(key);
    if (isSmallScreen) {
      setCollapsed(true);
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        theme="light"
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        breakpoint="lg"
        collapsedWidth={isSmallScreen ? 0 : 80}
        onBreakpoint={(broken) => setCollapsed(broken)}
        trigger={null}
        width={240}
        style={{
          borderRight: '1px solid #eef2f6',
          boxShadow: '2px 0 8px rgba(15, 23, 42, 0.03)',
          zIndex: 10,
        }}
      >
        <div
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: collapsed ? '0 20px' : '0 20px',
            borderBottom: '1px solid #eef2f6',
            justifyContent: collapsed && !isSmallScreen ? 'center' : 'flex-start',
          }}
        >
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              background: 'linear-gradient(135deg, #4F46E5, #6366F1)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 17,
              flexShrink: 0,
            }}
          >
            <BankOutlined />
          </div>
          {(!collapsed || isSmallScreen) && (
            <div style={{ overflow: 'hidden', whiteSpace: 'nowrap' }}>
              <Text strong style={{ fontSize: 15, display: 'block', lineHeight: 1.2 }}>
                LG 4 Hostel
              </Text>
              <Text type="secondary" style={{ fontSize: 11 }}>
                Room &amp; Complaints
              </Text>
            </div>
          )}
        </div>

        <Menu
          mode="inline"
          selectedKeys={[activeTab]}
          items={menuItems}
          onClick={handleMenuSelect}
          style={{ borderRight: 0, padding: '12px 8px' }}
        />
      </Sider>

      <Layout>
        <Header
          style={{
            background: '#ffffff',
            padding: '0 20px',
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid #eef2f6',
            position: 'sticky',
            top: 0,
            zIndex: 9,
          }}
        >
          <Space size={12} align="center">
            <Button
              type="text"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed((prev) => !prev)}
            />
            <Title level={4} style={{ margin: 0, fontSize: 18 }}>
              {activeTitle}
            </Title>
          </Space>

          <Space size={12} align="center">
            <Avatar style={{ backgroundColor: '#4F46E5', fontWeight: 600 }}>
              {getInitials(user?.name)}
            </Avatar>
            <Text strong className="header-user-name">
              {user?.name || 'User'}
            </Text>
            <Tag color={roleMeta.color} style={{ marginInlineEnd: 0 }}>
              {roleMeta.label}
            </Tag>
            <Popconfirm
              title="Log out"
              description="Are you sure you want to log out?"
              okText="Log out"
              cancelText="Cancel"
              onConfirm={logout}
            >
              <Button icon={<LogoutOutlined />} type="default">
                Logout
              </Button>
            </Popconfirm>
          </Space>
        </Header>

        <Content
          style={{
            padding: isSmallScreen ? '16px 12px' : '24px',
            background: '#f5f7fb',
            minHeight: 'calc(100vh - 64px)',
          }}
        >
          <div style={{ maxWidth: 1320, margin: '0 auto' }}>{children}</div>
        </Content>
      </Layout>
    </Layout>
  );
}
