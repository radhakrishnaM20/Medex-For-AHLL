import { ConfigProvider, Empty, GetProp, Table, TableColumnsType } from "antd";
import NoData from "../../public/images/no_data.svg";

type DataTableProps = {
  columns: TableColumnsType<any[]>;
  loading: boolean;
  tableData: any[];
  title?: any;
  rowKey?: any;
  footer?: any;
  scrollY: number;
  emptyText: string;
  isVirtual?: boolean;
  className?: string;
  bordered?: boolean
};

const DataTableComponent = (props: DataTableProps) => {
  const {
    columns,
    loading,
    tableData,
    title,
    rowKey = "key",
    scrollY,
    emptyText,
    isVirtual = false,
    footer,
    className,
    bordered = true
  } = props;
  const renderEmpty: GetProp<typeof ConfigProvider, "renderEmpty"> = (
    componentName
  ) => {
    return (
      <div className="w-full flex flex-col items-center justify-center">
        <NoData />
        <div className="text-gray-700 font-semibold">{emptyText}</div>
      </div>
    );
  };

  return (
    <ConfigProvider renderEmpty={renderEmpty}>
      <Table
        pagination={false}
        rowKey={rowKey}
        className={className}
        title={title}
        footer={footer}
        dataSource={tableData}
        scroll={{ x: "max-content", y: scrollY }}
        virtual={isVirtual}
        loading={loading}
        bordered={bordered}
        columns={columns}
        // locale={{ emptyText: <Empty image={<NoData style={{ width: 100, height: 100, objectFit: 'contain' }} />} description={emptyText} imageStyle={{ backgroundSize: "cover", }}></Empty> }}
      />
    </ConfigProvider>
  );
};

export default DataTableComponent;
