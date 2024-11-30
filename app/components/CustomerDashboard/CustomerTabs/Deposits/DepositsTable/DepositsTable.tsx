import { ConfigProvider, Table } from "antd";
import { useEffect, useState } from "react";
import depositservice from "../../../../../services/deposit.service";
import { useAppSelector } from "../../../../../redux/hooks";
import { RootState } from "../../../../../redux/store";

const DepositsTable = () => {
  const columns: any[] = [
    { key: "key", dataIndex: "key", title: "S.NO" },
    { key: "depositId", dataIndex: "depositId", title: "Deposit Id" },
    { key: "serviceName", dataIndex: "serviceName", title: "Service Name" },
    { key: "serviceType", dataIndex: "serviceType", title: "Service Type" },
    { key: "customerName", dataIndex: "customerName", title: "Customer Name" },
    { key: "createdAt", dataIndex: "createdAt", title: "Created At" },
    { key: "amount", dataIndex: "amount", title: "Amount" },
    {
      key: "depositedAmount",
      dataIndex: "depositedAmount",
      title: "Deposited Amount",
    },
    { key: "quantity", dataIndex: "quantity", title: "Quantity" },
    { key: "servicesUsed", dataIndex: "servicesUsed", title: "Services Used" },
    {
      key: "depositStatus",
      dataIndex: "depositStatus",
      title: "Deposit Status",
    },
    { key: "", dataIndex: "", title: "Actions" },
  ];
  const { customerInfo } = useAppSelector((state: RootState) => state.customer);
  const loggedInUser = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  const [tableData, setTableData] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    (async () => {
      const filterData = {
        facilityId: loggedInUser.decodedTokenInfo.facility.facilityId,
        medexUID: customerInfo?.medexUID,
      };
      const getDepositsByPhoneNumber: any = await depositservice.getDepositList(
        filterData
      );
      setTableData(getDepositsByPhoneNumber?.data?.depositData);
      setTimeout(() => { setLoading(false) }, 500);
    })();
  }, []);

  return (
    <ConfigProvider>
      <Table
        pagination={false}
        dataSource={tableData}
        loading={loading}
        bordered
        className="overflow-auto"
        columns={columns}
      ></Table>
    </ConfigProvider>
  );
};

export default DepositsTable;
