import React, { useEffect, useState } from 'react';
import { Table, Typography, Tag, Card } from 'antd';
import AuditLogsService from '../../../../services/auditlog.service';

const { Title, Text } = Typography;

// Kind-to-label mapper
const getOperationLabel = (kind: string) => {
    switch (kind) {
      case 'N':
        return <Tag color="green">Created</Tag>;
      case 'D':
        return <Tag color="red">Deleted</Tag>;
      case 'E':
        return <Tag color="blue">Edited</Tag>;
      case 'A':
        return <Tag color="purple">Array Change</Tag>;
      default:
        return <Tag>Unknown</Tag>;
    }
  };

const AuditLogTable = ({ collection, documentId }: any) => {
    const auditLogsService = new AuditLogsService();
  const [logs, setLogs] = useState<any>({});
  const [loading, setLoading] = useState(false);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res: any = await auditLogsService.getAuditLogItem({collection, documentId});
      debugger
      setLogs(res);
    } catch (err) {
      console.error('Error fetching logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [collection, documentId]);

  const diffColumns = [
    {
      title: 'Operation',
      dataIndex: 'kind',
      key: 'kind',
      render: (kind: any) => {
        const color = kind === 'N' ? 'green' : kind === 'D' ? 'red' : 'blue';
        return <Tag color={color}>{kind}</Tag>;
      },
    },
    {
      title: 'Path',
      dataIndex: 'path',
      key: 'path',
      render: (path: any) => path.join('.'),
    },
    {
      title: 'New Value',
      dataIndex: ['rhs', '$oid'],
      key: 'rhs',
      render: (val: any, record: any) =>
        typeof val === 'string' ? val : JSON.stringify(record.rhs),
    },
  ];

  return (
    <div className='w-max'>
      <Title level={3}>Audit Logs</Title>
      {logs && Object.keys(logs).length > 0 && logs.diff.map((entry: any, index: number) => {
        const filteredDiffs = entry.diffEntry.filter(
          (d: any) => d.path?.[0] !== '_id'
        );
        debugger
        return (
          <Card
            key={index}
            title={`Updated By: ${entry.updatedBy}`}
            extra={<Text type="secondary">{new Date(entry.updatedAt * 1000).toLocaleString()}</Text>}
            style={{ marginBottom: 16 }}
          >
            <Table
              dataSource={filteredDiffs.map((d: any, idx: number) => ({ ...d, key: idx }))}
              pagination={false}
              columns={[
                {
                    title: 'Operation',
                    dataIndex: 'kind',
                    key: 'kind',
                    render: kind => getOperationLabel(kind),
                  },
                {
                  title: 'Field',
                  dataIndex: 'path',
                  key: 'path',
                  render: (path: any[]) => path.join('.'),
                },
                {
                  title: 'Old Value',
                  dataIndex: 'lhs',
                  key: 'lhs',
                  render: (val) => val !== undefined ? JSON.stringify(val) : '-',
                },
                {
                  title: 'New Value',
                  dataIndex: 'rhs',
                  key: 'rhs',
                  render: (val) => val !== undefined ? JSON.stringify(val) : '-',
                },
              ]}
            />
          </Card>
        );
      })}
    </div>
  );
};

export default AuditLogTable;
