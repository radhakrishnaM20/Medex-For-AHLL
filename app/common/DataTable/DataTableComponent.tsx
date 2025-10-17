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
  expandable?: any
  rowSelection?: any
};

const DataTable = (props: DataTableProps) => {
  const { loading, columns, dataSource, title, footer, rowKey, scrollY, className, styles, emptyText, id, expandable, rowSelection } = props;

  const renderEmpty = (componentName: any) => {
    if (componentName === "Table.filter") {
      return (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          style={{ height: `${window.innerHeight - 200}px` }}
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
            <div className="flex flex-col items-center justify-center my-4" style={{ height: `${360}px` }}>
              <img src="/icons/undraw_no-data.svg" alt="Empty Icon" width={100} height={100} />
              <span className="font-semibold mt-2 text-gray-900">{emptyText}</span>
            </div>
          ),
        }}
        expandable={expandable}
        rowSelection={rowSelection}
      />
    </ConfigProvider>
  );
};

export default DataTable;
