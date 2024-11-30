import { ConfigProvider, Table, TableColumnsType } from "antd";
import { useEffect, useState } from "react";
import { useAppSelector } from "../../../../redux/hooks";
import { RootState } from "../../../../redux/store";
import appointmentScheduler from "../../../../services/appointmentScaduler.service";
import ordersService from "../../../../services/orders.service";

const CAPAppointments = () => {
  const { customerInfo } = useAppSelector((state: RootState) => state.customer);
  const loggedInUser = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  const [loading, setLoading] = useState<boolean>(true);
  const columns: TableColumnsType<any[]> = [
    { key: "key", dataIndex: "key", title: "S.NO" },
    {
      key: "appointmentId",
      dataIndex: "appointmentId",
      title: "Appointment Id",
    },
    { key: "date", dataIndex: "date", title: "Appointment Date" },
    { key: "hbOrderId", dataIndex: "hbOrderId", title: "H.B. Order Id" },
    { key: "uhid", dataIndex: "uhid", title: "UHID" },
    { key: "name", dataIndex: "name", title: "Name" },
    { key: "mobileNo", dataIndex: "mobileNo", title: "Mobile Number" },
    { key: "billNo", dataIndex: "billNo", title: "Bill No" },
    { key: "createdAt", dataIndex: "createdAt", title: "Created At" },
    { key: "employerName", dataIndex: "employerName", title: "Employer Name" },
    { key: "status", dataIndex: "status", title: "Status" },
    { key: "", dataIndex: "", title: "Actions" },
  ];
  const [tableData, setTableData] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
        const medexUser = await ordersService.getCAPAppointmentsAppUserDisplayId(
            loggedInUser?.decodedTokenInfo?.facility?.facilityId,
            customerInfo?.appUserId,
            loggedInUser?.decodedTokenInfo?.authToken
        );
        debugger
      setTableData(
        medexUser?.data?.capOrders?.sort(
          (a: any, b: any) => b?.appointmentDate - a?.appointmentDate
        )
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

export default CAPAppointments;
