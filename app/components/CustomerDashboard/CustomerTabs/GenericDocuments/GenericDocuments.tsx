import { useEffect, useState } from "react";
import { TableColumnsType } from "antd";

import ordersService from "../../../../services/orders.service";
import { useAppSelector } from "../../../../redux/hooks";
import { RootState } from "../../../../redux/store";
import DataTable from "../../../../common/DataTable/DataTableComponent";

const GenericDocuments = () => {
  const { customerInfo } = useAppSelector((state: RootState) => state.customer);
  const loggedInUser = useAppSelector((state: RootState) => state.loggedInUserInfo);
  const [loading, setLoading] = useState<boolean>(true);
  const [tableData, setTableData] = useState<any[]>([]);
  const columns: TableColumnsType<any[]> = [
    { key: "key", dataIndex: "key", title: "S.NO" },
    { key: "orderDisplayId", dataIndex: "orderDisplayId", title: "Order Display Id" },
    { key: "billNo", dataIndex: "billNo", title: "Bill No" },
    { key: "uploadedDate", dataIndex: "uploadedDate", title: "Uploaded Date" },
    { key: "orderType", dataIndex: "orderType", title: "Order Type" },
    { key: "documentName", dataIndex: "documentName", title: "Document Name" },
    { key: "", dataIndex: "", title: "Actions" },
  ];

  useEffect(() => {
    (async () => {
      let payload: any = {
        patientId: customerInfo?.medexUID,
        facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      };
      setLoading(true);
      const ordersResult: any = await ordersService.Getordersbyid(payload);
      setTableData(ordersResult?.data?.ahllOrder.sort((a: any, b: any) => b.date - a.date));
      setTimeout(() => setLoading(false), 500);
    })();
  }, []);

  return (
    <div className="mt-4">
      <DataTable rowKey={"documentId"} scrollY={500} loading={loading} dataSource={tableData} columns={columns} emptyText="No Generic Documents Found" />
    </div>
  );
};

export default GenericDocuments;
