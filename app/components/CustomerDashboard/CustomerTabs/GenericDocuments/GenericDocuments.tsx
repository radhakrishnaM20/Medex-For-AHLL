import { ConfigProvider, Table, TableColumnsType } from "antd";
import { useEffect, useState } from "react";
import { useAppSelector } from "../../../../redux/hooks";
import { RootState } from "../../../../redux/store";
import appointmentScheduler from "../../../../services/appointmentScaduler.service";
import ordersService from "../../../../services/orders.service";

const GenericDocuments = () => {
  const { customerInfo } = useAppSelector((state: RootState) => state.customer);
  const loggedInUser = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  const [loading, setLoading] = useState<boolean>(true);
  const columns: TableColumnsType<any[]> = [
    { key: "key", dataIndex: "key", title: "S.NO" },
    {
      key: "orderDisplayId",
      dataIndex: "orderDisplayId",
      title: "Order Display Id",
    },
    { key: "billNo", dataIndex: "billNo", title: "Bill No" },
    { key: "uploadedDate", dataIndex: "uploadedDate", title: "Uploaded Date" },
    { key: "orderType", dataIndex: "orderType", title: "Order Type" },
    { key: "documentName", dataIndex: "documentName", title: "Document Name" },
    { key: "", dataIndex: "", title: "Actions" },
  ];
  const [tableData, setTableData] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      let payLoad = {
        patientId: customerInfo?.medexUID,
        facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      };
      setLoading(true);
      const ordersResult = await ordersService.Getordersbyid(payLoad);
      setTableData(
        ordersResult?.data?.ahllOrder.sort((a: any, b: any) => b.date - a.date)
      );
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

export default GenericDocuments;
