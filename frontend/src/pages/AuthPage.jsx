import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  Alert,
  Button,
  Card,
  Form,
  Input,
  Select,
  Space,
  Tabs,
  Typography,
  message,
} from 'antd';
import {
  BankOutlined,
  IdcardOutlined,
  LockOutlined,
  MailOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { authApi, extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';

const { Title, Text } = Typography;

const ROLE_OPTIONS = [
  { value: 'resident', label: 'Resident' },
  { value: 'warden', label: 'Warden' },
  { value: 'maintenance_staff', label: 'Maintenance Staff' },
];

function getPasswordStrengthLabel(password = '') {
  if (!password) return '';
  if (password.length < 6) return 'Too short (minimum 6 characters)';
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[^a-zA-Z0-9]/.test(password);
  if (password.length >= 10 && hasLetter && hasNumber && hasSpecial) {
    return 'Strong password';
  }
  if (password.length >= 8 && hasLetter && hasNumber) {
    return 'Good password';
  }
  return 'Fair password — add numbers or symbols to strengthen';
}

export default function AuthPage() {
  const navigate = useNavigate();
  const { token, login } = useAuth();
  const [activeTab, setActiveTab] = useState('login');
  const [loginLoading, setLoginLoading] = useState(false);
  const [signupLoading, setSignupLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState('');
  const [passwordHint, setPasswordHint] = useState('');

  const [loginForm] = Form.useForm();
  const [signupForm] = Form.useForm();

  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleLogin = async (values) => {
    setErrorBanner('');
    setLoginLoading(true);
    try {
      const data = await authApi.login({
        email: values.email.trim(),
        password: values.password,
      });

      if (!data?.token || !data?.user) {
        throw new Error('Invalid authentication response from server.');
      }

      login(data.token, data.user);
      message.success(`Welcome back, ${data.user.name || 'User'}!`);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const errMsg = extractErrorMessage(err, 'Unable to sign in. Please check your credentials.');
      if (err?.response) {
        setErrorBanner(errMsg);
      }
      message.error(errMsg);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSignup = async (values) => {
    setErrorBanner('');
    setSignupLoading(true);
    try {
      const payload = {
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        rollNumber: values.rollNumber.trim(),
        role: values.role,
      };
      await authApi.register(payload);
      message.success('Account created successfully! Please log in.');
      signupForm.resetFields();
      setPasswordHint('');
      loginForm.setFieldsValue({ email: payload.email, password: '' });
      setActiveTab('login');
    } catch (err) {
      const errMsg = extractErrorMessage(err, 'Registration failed. Please try again.');
      if (err?.response) {
        setErrorBanner(errMsg);
      }
      message.error(errMsg);
    } finally {
      setSignupLoading(false);
    }
  };

  const handleTabChange = (key) => {
    setActiveTab(key);
    setErrorBanner('');
  };

  const tabItems = [
    {
      key: 'login',
      label: 'Login',
      children: (
        <Form
          form={loginForm}
          layout="vertical"
          onFinish={handleLogin}
          requiredMark={false}
          size="large"
        >
          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: 'Please enter your email address.' },
              { type: 'email', message: 'Please enter a valid email address.' },
            ]}
          >
            <Input
              prefix={<MailOutlined style={{ color: '#9ca3af' }} />}
              placeholder="name@college.edu"
              autoComplete="email"
            />
          </Form.Item>

          <Form.Item
            label="Password"
            name="password"
            rules={[
              { required: true, whitespace: true, message: 'Please enter your password.' },
            ]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: '#9ca3af' }} />}
              placeholder="Enter your password"
              autoComplete="current-password"
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 4, marginTop: 8 }}>
            <Button type="primary" htmlType="submit" block loading={loginLoading}>
              Sign In
            </Button>
          </Form.Item>
        </Form>
      ),
    },
    {
      key: 'signup',
      label: 'Sign Up',
      children: (
        <Form
          form={signupForm}
          layout="vertical"
          onFinish={handleSignup}
          requiredMark={false}
          initialValues={{ role: 'resident' }}
        >
          <Form.Item
            label="Full Name"
            name="name"
            rules={[
              { required: true, whitespace: true, message: 'Please enter your full name.' },
              { min: 2, message: 'Name must be at least 2 characters.' },
            ]}
          >
            <Input
              prefix={<UserOutlined style={{ color: '#9ca3af' }} />}
              placeholder="e.g. Ananya Patel"
              autoComplete="name"
            />
          </Form.Item>

          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: 'Please enter your email address.' },
              { type: 'email', message: 'Please enter a valid email address.' },
            ]}
          >
            <Input
              prefix={<MailOutlined style={{ color: '#9ca3af' }} />}
              placeholder="name@college.edu"
              autoComplete="email"
            />
          </Form.Item>

          <Form.Item
            label="Roll Number / Staff ID"
            name="rollNumber"
            rules={[
              { required: true, whitespace: true, message: 'Please enter your Roll Number or Staff ID.' },
            ]}
          >
            <Input
              prefix={<IdcardOutlined style={{ color: '#9ca3af' }} />}
              placeholder="e.g. 2023CS1042 or STF-101"
            />
          </Form.Item>

          <Form.Item
            label="Role"
            name="role"
            rules={[{ required: true, message: 'Please select a role.' }]}
          >
            <Select options={ROLE_OPTIONS} placeholder="Select your role" />
          </Form.Item>

          <Form.Item
            label="Password"
            name="password"
            extra={passwordHint ? <Text type="secondary">{passwordHint}</Text> : null}
            rules={[
              { required: true, message: 'Please create a password.' },
              { min: 6, message: 'Password must be at least 6 characters.' },
            ]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: '#9ca3af' }} />}
              placeholder="Minimum 6 characters"
              autoComplete="new-password"
              onChange={(e) => setPasswordHint(getPasswordStrengthLabel(e.target.value))}
            />
          </Form.Item>

          <Form.Item
            label="Confirm Password"
            name="confirmPassword"
            dependencies={['password']}
            rules={[
              { required: true, message: 'Please confirm your password.' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('Passwords do not match.'));
                },
              }),
            ]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: '#9ca3af' }} />}
              placeholder="Re-enter your password"
              autoComplete="new-password"
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 4, marginTop: 8 }}>
            <Button type="primary" htmlType="submit" block size="large" loading={signupLoading}>
              Create Account
            </Button>
          </Form.Item>
        </Form>
      ),
    },
  ];

  return (
    <div className="auth-page-wrapper">
      <div className="auth-shape auth-shape-1" />
      <div className="auth-shape auth-shape-2" />
      <div className="auth-shape auth-shape-3" />

      <Card className="auth-card" styles={{ body: { padding: '28px 28px 24px' } }}>
        <Space direction="vertical" size={4} style={{ width: '100%', textAlign: 'center', marginBottom: 16 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: 'linear-gradient(135deg, #4F46E5, #6366F1)',
              color: '#fff',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 22,
              margin: '0 auto 8px',
              boxShadow: '0 8px 18px rgba(79, 70, 229, 0.28)',
            }}
          >
            <BankOutlined />
          </div>
          <Title level={3} style={{ margin: 0 }}>
            Hostel Management
          </Title>
          <Text type="secondary">LG 4 – Hostel Room Allocation &amp; Complaints</Text>
        </Space>

        {errorBanner && (
          <Alert
            type="error"
            message={errorBanner}
            showIcon
            closable
            onClose={() => setErrorBanner('')}
            style={{ marginBottom: 16 }}
          />
        )}

        <Tabs
          activeKey={activeTab}
          onChange={handleTabChange}
          centered
          items={tabItems}
          destroyInactiveTabPane={false}
        />
      </Card>
    </div>
  );
}
