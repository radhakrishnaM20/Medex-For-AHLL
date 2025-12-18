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
  rowSelection?: any;
  emptyText: string
};

const DataTable = (props: DataTableProps) => {
  const { loading, columns, dataSource, title, footer, rowKey, scrollY, className, styles, rowSelection, emptyText, id } = props;

  const renderEmpty = (componentName: any) => {
    if (componentName === "Table.filter") {
      return (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          style={{ height: `${window.innerHeight - 400}px` }}
          description="No Filter(Custom)"
        />
      );
    }
  };

  return (
    <ConfigProvider renderEmpty={renderEmpty}>
      <Table
        columns={columns}
        rowSelection={rowSelection}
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
            <div className="flex flex-col items-center justify-center my-4" style={{ height: `${ id === "pharmacyTable" ? window.innerHeight - 412 : 200}px` }}>
              <img src="/icons/emptystate.svg" alt="Empty Icon" width={100} height={100} />
              <span className="font-semibold mt-2 text-gray-900">{emptyText}</span>
            </div>
          ),
        }}
      />
    </ConfigProvider>
  );
};

export default DataTable;
