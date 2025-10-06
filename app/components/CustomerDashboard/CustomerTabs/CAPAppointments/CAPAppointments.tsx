import { useEffect, useState } from "react";
import { TableColumnsType } from "antd";

import DataTableComponent from "../../../../common/DataTable/DataTable";
import ordersService from "../../../../services/orders.service";
import { useAppSelector } from "../../../../redux/hooks";
import { RootState } from "../../../../redux/store";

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
      <DataTableComponent isVirtual={true} loading={loading} tableData={tableData} columns={columns} scrollY={500} emptyText="No CAP Appointments Found" />
    </div>
  );
};

export default CAPAppointments;
