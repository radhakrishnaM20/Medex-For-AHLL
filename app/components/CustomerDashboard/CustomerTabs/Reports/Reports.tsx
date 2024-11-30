import { ConfigProvider, Table, TableColumnsType } from "antd";
import { useEffect, useState } from "react";
import { useAppSelector } from "../../../../redux/hooks";
import { RootState } from "../../../../redux/store";
import ahllCustomerReports from "../../../../services/reports.service";

const Reports = () => {
  const { customerInfo } = useAppSelector((state: RootState) => state.customer);
  const [loading, setLoading] = useState<boolean>(true);
  const columns: TableColumnsType<any[]> = [
    { key: "key", dataIndex: "key", title: "S.NO" },
    {
      key: "visitId",
      dataIndex: "visitId",
      title: "Visit Id",
    },
    { key: "billNo", dataIndex: "billNo", title: "Bill No" },
    { key: "reportType", dataIndex: "reportType", title: "Report Type" },
    { key: "createdAt", dataIndex: "createdAt", title: "Created At" },
    { key: "", dataIndex: "", title: "Actions" },
  ];
  const [tableData, setTableData] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      const medexUid = {
        medexUid: customerInfo?.medexUID,
        mobileNo: customerInfo?.appUserInfo?.mobileNumber,
        uhid: customerInfo?.appUserDisplayId,
      };
      const reports: any = await ahllCustomerReports.getReportsFilter(medexUid);
      let reportData: any = (reports?.data?.reports).reverse();
      reportData = reportData.map((item: any, index: number) => {
        return {
            key: (index + 1).toString(),
            visitId: item?.visitId || "",
            billNo: item.reportRefId,
            reportType: item.reportType,
            createdAt: item.createdAt
        }
      })
      setTableData(reportData);
      setTimeout(() => {
        setLoading(false);
      }, 500);
    })();
  }, []);

  return (
    <div className="mt-4">
      <ConfigProvider>
        <Table
          pagination={false}
          loading={loading}
          dataSource={tableData}
          bordered
          columns={columns}
        />
      </ConfigProvider>
    </div>
  );
};

export default Reports;
