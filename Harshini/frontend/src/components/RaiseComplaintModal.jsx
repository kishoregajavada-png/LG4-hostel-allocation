import React, { useState } from 'react';
import { Button, Form, Input, Modal, Select, Space, message } from 'antd';
import { complaintsApi, extractErrorMessage } from '../services/api';

const CATEGORIES = ['Electrical', 'Plumbing', 'Furniture', 'Cleaning', 'Internet'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];
const DEFAULT_BLOCKS = ['Block A', 'Block B', 'Block C'];

export default function RaiseComplaintModal({
  open,
  onCancel,
  onSuccess,
  blockOptions = DEFAULT_BLOCKS,
}) {
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  const normalizedBlocks = (blockOptions.length ? blockOptions : DEFAULT_BLOCKS).map((b) =>
    typeof b === 'string' ? { label: b, value: b } : b
  );

  const handleSubmit = async (values) => {
    setSubmitting(true);
    try {
      await complaintsApi.createComplaint({
        title: values.title.trim(),
        description: values.description.trim(),
        block: values.block,
        roomNumber: values.roomNumber.trim(),
        category: values.category,
        priority: values.priority,
      });
      message.success('Complaint submitted successfully.');
      form.resetFields();
      onSuccess?.();
      onCancel?.();
    } catch (err) {
      message.error(extractErrorMessage(err, 'Failed to submit complaint.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      title="Raise a Maintenance Complaint"
      open={open}
      onCancel={onCancel}
      footer={null}
      destroyOnClose
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        requiredMark={false}
        initialValues={{ category: 'Electrical', priority: 'Medium' }}
      >
        <Form.Item
          label="Title"
          name="title"
          rules={[
            { required: true, message: 'Please enter a brief title for the complaint.' },
            { min: 4, message: 'Title must be at least 4 characters.' },
          ]}
        >
          <Input placeholder="e.g. Ceiling fan not working" />
        </Form.Item>

        <Form.Item
          label="Description"
          name="description"
          rules={[
            { required: true, message: 'Please describe the issue.' },
            { min: 10, message: 'Please provide at least 10 characters of detail.' },
          ]}
        >
          <Input.TextArea
            rows={3}
            placeholder="Describe the location and problem in detail..."
          />
        </Form.Item>

        <Space style={{ display: 'flex' }} size={12} align="start">
          <Form.Item
            label="Block"
            name="block"
            style={{ flex: 1, minWidth: 160 }}
            rules={[{ required: true, message: 'Please select a block.' }]}
          >
            <Select showSearch placeholder="Select block" options={normalizedBlocks} />
          </Form.Item>

          <Form.Item
            label="Room Number"
            name="roomNumber"
            style={{ flex: 1, minWidth: 140 }}
            rules={[{ required: true, message: 'Please enter room number.' }]}
          >
            <Input placeholder="e.g. A-101" />
          </Form.Item>
        </Space>

        <Space style={{ display: 'flex' }} size={12} align="start">
          <Form.Item
            label="Category"
            name="category"
            style={{ flex: 1, minWidth: 160 }}
            rules={[{ required: true, message: 'Please select a category.' }]}
          >
            <Select options={CATEGORIES.map((c) => ({ label: c, value: c }))} />
          </Form.Item>

          <Form.Item
            label="Priority"
            name="priority"
            style={{ flex: 1, minWidth: 140 }}
            rules={[{ required: true, message: 'Please select priority.' }]}
          >
            <Select options={PRIORITIES.map((p) => ({ label: p, value: p }))} />
          </Form.Item>
        </Space>

        <Form.Item style={{ marginBottom: 0, textAlign: 'right', marginTop: 8 }}>
          <Space>
            <Button onClick={onCancel}>Cancel</Button>
            <Button type="primary" htmlType="submit" loading={submitting}>
              Submit Complaint
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  );
}
