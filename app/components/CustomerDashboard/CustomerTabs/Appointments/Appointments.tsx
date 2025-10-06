import { useEffect, useState } from "react";
import { TableColumnsType } from "antd";

import appointmentScheduler from "../../../../services/appointmentScaduler.service";
import DataTableComponent from "../../../../common/DataTable/DataTable";
import { useAppSelector } from "../../../../redux/hooks";
import { RootState } from "../../../../redux/store";

const Appointments = () => {
    const { customerInfo } = useAppSelector((state: RootState) => state.customer);
    const loggedInUser = useAppSelector((state: RootState) => state.loggedInUserInfo);
    const [loading, setLoading] = useState<boolean>(true);
  const columns: TableColumnsType<any[]> = [
    { key: "key", dataIndex: "key", title: "S.NO" },
    {
      key: "appointmentId",
      dataIndex: "appointmentId",
      title: "Appointment Id",
    },
    { key: "date", dataIndex: "date", title: "Appointment Date" },
    { key: "time", dataIndex: "time", title: "Appointment Time" },
    { key: "createdAt", dataIndex: "createdAt", title: "Created At" },
    { key: "doctor", dataIndex: "doctor", title: "Doctor Name" },
    { key: "status", dataIndex: "status", title: "Status" },
    { key: "", dataIndex: "", title: "Actions" },
  ];
  const [tableData, setTableData] = useState<any[]>([]);

  useEffect(() => {
    (async() => {
        let queryParams = {
            appUserDisplayId: customerInfo.appUserDisplayId
        };
        const medexUser = await appointmentScheduler.getBookAppointmentDetailsBybookAppointmentId(loggedInUser?.decodedTokenInfo?.facility?.facilityId, queryParams);
        let data: any = medexUser?.data?.appointmentDetails?.sort((a: any, b: any) => b?.appointmentDate - a?.appointmentDate);
        setTableData(data);
        setTimeout(() => { setLoading(false); }, 500);
    })();
  },[]);

  return (
    <div className="mt-4">
      <DataTableComponent isVirtual={true} loading={loading} tableData={tableData} columns={columns} scrollY={500} emptyText="No Appointments Found" />
    </div>
  );
};

export default Appointments;
