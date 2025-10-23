import React, { useEffect, useState } from "react";
import { Table, Typography, Tag, Card, Spin, message, Empty } from "antd";
import AuditLogsService from "../../../../services/auditlog.service";
import { formatUnixToDDMMYYYYWithTime } from "../../../../utilities/commons";

const { Title, Text } = Typography;

// Kind-to-label mapper
const getOperationLabel = (kind: string) => {
  switch (kind) {
    case "N":
      return <Tag color="green">Created</Tag>;
    case "D":
      return <Tag color="red">Deleted</Tag>;
    case "E":
      return <Tag color="blue">Edited</Tag>;
    case "A":
      return <Tag color="purple">Array Change</Tag>;
    default:
      return <Tag>Unknown</Tag>;
  }
};

const AuditLogTable = ({ collection, documentId }: any) => {
  const auditLogsService = new AuditLogsService();
  const [logs, setLogs] = useState<any>({});
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    try {
      const res: any = await auditLogsService.getAuditLogItem({
        collection,
        documentId,
      });
      setLogs(res);
    } catch (err: any) {
      console.error("Error fetching logs:", err);
      message.error(err.message, 5);
    } finally {
      setLoading(false);
    }
  };

  const renderEmpty = () => {
    return (
      <div className="flex flex-col items-center justify-center my-4">
        <img
          src="/icons/undraw_no-data.svg"
          alt="Empty Icon"
          width={100}
          height={100}
        />
        <span className="font-semibold mt-2 text-gray-900">
          No Logs Available
        </span>
      </div>
    );
  };

  useEffect(() => {
    fetchLogs();

    return () => {
      setLoading(true);
      setLogs({});
    };
  }, []);

  const diffColumns = [
    {
      title: "Operation",
      dataIndex: "kind",
      key: "kind",
      render: (kind: any) => {
        const color = kind === "N" ? "green" : kind === "D" ? "red" : "blue";
        return <Tag color={color}>{kind}</Tag>;
      },
    },
    {
      title: "Path",
      dataIndex: "path",
      key: "path",
      render: (path: any) => path.join("."),
    },
    {
      title: "New Value",
      dataIndex: ["rhs", "$oid"],
      key: "rhs",
      render: (val: any, record: any) =>
        typeof val === "string" ? val : JSON.stringify(record.rhs),
    },
  ];

  return (
    <div className="w-full">
      <Title level={3}>Audit Logs</Title>
      {loading ? (
        <Spin />
      ) : logs?.diff?.length > 0 ? (
        logs?.diff?.map((entry: any, index: number) => {
          const filteredDiffs = entry.diffEntry.filter(
            (d: any) => d.path?.[0] !== "_id"
          );
          return (
            <Card
              key={index}
              title={`Updated By: ${entry.updatedBy}`}
              extra={
                <Text type="secondary">{`Updated At: ${formatUnixToDDMMYYYYWithTime(
                  entry.updatedAt
                )}`}</Text>
              }
              style={{ marginBottom: 16, width: "100%" }}
            >
              <Table
                dataSource={filteredDiffs.map((d: any, idx: number) => ({
                  ...d,
                  key: idx,
                }))}
                pagination={false}
                columns={[
                  {
                    title: "Operation",
                    dataIndex: "kind",
                    key: "kind",
                    render: (kind) => getOperationLabel(kind),
                  },
                  {
                    title: "Field",
                    dataIndex: "path",
                    key: "path",
                    render: (path: any[]) => path.join("."),
                  },
                  {
                    title: "Old Value",
                    dataIndex: "lhs",
                    key: "lhs",
                    render: (val) =>
                      val !== undefined ? JSON.stringify(val) : "-",
                  },
                  {
                    title: "New Value",
                    dataIndex: "rhs",
                    key: "rhs",
                    render: (val) =>
                      val !== undefined ? JSON.stringify(val) : "-",
                  },
                ]}
              />
            </Card>
          );
        })
      ) : (
        <>{renderEmpty()}</>
      )}
    </div>
  );
};

export default AuditLogTable;
