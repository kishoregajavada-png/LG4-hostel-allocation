import React from 'react';
import { Card, Skeleton, Typography } from 'antd';

const { Text, Title } = Typography;

export default function StatCard({
  title,
  value,
  icon,
  color = '#4F46E5',
  bgColor = '#eef2ff',
  loading = false,
  subtitle,
}) {
  return (
    <Card className="stat-card" styles={{ body: { padding: 20 } }}>
      {loading ? (
        <Skeleton active paragraph={{ rows: 1 }} title={{ width: '60%' }} />
      ) : (
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
          <div>
            <Text type="secondary" style={{ fontSize: 13, fontWeight: 500 }}>
              {title}
            </Text>
            <Title level={2} style={{ margin: '6px 0 0', lineHeight: 1.2 }}>
              {value}
            </Title>
            {subtitle && (
              <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 4 }}>
                {subtitle}
              </Text>
            )}
          </div>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              backgroundColor: bgColor,
              color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 20,
              flexShrink: 0,
            }}
          >
            {icon}
          </div>
        </div>
      )}
    </Card>
  );
}
