import { ConfigProvider, Empty, Table, TableProps } from "antd";

type DataTableProps = {
  loading: boolean;
  id?: string
  columns: TableProps<any>["columns"];
  dataSource: any[];
  title?: any;
  footer?: any;
  rowKey: any;
  scrollY: number;
  className?: string;
  styles?: any;
  emptyText: string
};

const DataTable = (props: DataTableProps) => {
  const { loading, columns, dataSource, title, footer, rowKey, scrollY, className, styles, emptyText, id } = props;

  const renderEmpty = (componentName: any) => {
    if (componentName === "Table.filter") {
      return (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="No Filter(Custom)"
        />
      );
    }
  };

  return (
    <ConfigProvider renderEmpty={renderEmpty}>
      <Table
        columns={columns}
        loading={loading}
        rowKey={rowKey}
        title={title}
        footer={footer}
        id={id}
        bordered
        scroll={{ x: "max-content", y: scrollY }}
        pagination={false}
        dataSource={dataSource}
        style={styles}
        className={className}
        locale={{
          emptyText: (
            <Empty
              className="flex flex-col justify-center items-center"
              description={emptyText}
            ></Empty>
          ),
        }}
      />
    </ConfigProvider>
  );
};

export default DataTable;
