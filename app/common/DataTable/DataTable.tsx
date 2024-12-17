import { ConfigProvider, Empty, GetProp, Table, TableColumnsType, TableProps } from "antd";
import NoData from "../../public/images/no_data.svg";
import { useState } from "react";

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
  rowSelection?: boolean;
  handleRowSelection?: any;
  bordered?: boolean;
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
    rowSelection = false,
    handleRowSelection,
    bordered = true,
  } = props;
  const [selectionType, setSelectionType] = useState<'checkbox' | 'radio'>('checkbox');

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

  // rowSelection object indicates the need for row selection
  const rowSelectionVal: TableProps<any>["rowSelection"] = {
    onChange: (selectedRowKeys: React.Key[], selectedRows: any[]) => {
      handleRowSelection(selectedRowKeys, selectedRows);
    },
    getCheckboxProps: (record: any) => ({
      disabled: record.name === "Disabled User", // Column configuration not to be checked
      name: record.name,
    }),
  };

  return (
    <ConfigProvider renderEmpty={renderEmpty}>
      {
        rowSelection ? 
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
          rowSelection={{ type: selectionType, ...rowSelectionVal }}
          bordered={bordered}
          columns={columns}
        />
        :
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
      />
      }
    </ConfigProvider>
  );
};

export default DataTableComponent;
