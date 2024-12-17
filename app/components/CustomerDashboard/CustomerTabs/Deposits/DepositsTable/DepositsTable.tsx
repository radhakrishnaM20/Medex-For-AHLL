import { useEffect, useState } from "react";
import { Badge, Button, Statistic, Tooltip } from "antd";
import { ArrowCircleRightIcon } from "@heroicons/react/outline";
import dayjs from "dayjs";

import DataTableComponent from "../../../../../common/DataTable/DataTable";
import depositservice from "../../../../../services/deposit.service";
import { useAppSelector } from "../../../../../redux/hooks";
import { RootState } from "../../../../../redux/store";

const DepositsTable = () => {
  function convertEpochToFormattedDate(epoch: any) {
    return dayjs.unix(epoch).format("DD/MM/YYYY"); // 'A' is for AM/PM
  };

  const columns: any[] = [
    { key: "key", dataIndex: "key", title: "S.NO", fixed: "left", width: 100 },
    { key: "depositId", dataIndex: "depositId", title: "Deposit Id", fixed: "left", width: 140 },
    { key: "serviceName", dataIndex: "serviceName", title: "Service Name", width: 200 },
    { key: "serviceType", dataIndex: "serviceType", title: "Service Type", width: 140 },
    { key: "customerName", dataIndex: "customerName", title: "Customer Name" , width: 200},
    { key: "createdAt", dataIndex: "createdAt", title: "Created At", width: 120 , render(value: any) {
      return (
          <div className="w-44">{convertEpochToFormattedDate(value)}</div>
      )
  }},
    { key: "amount", dataIndex: "amount", title: "Amount", width: 100, render(value: any) {
      return <Statistic prefix={<span>&#8377;</span>} className="w-32" precision={2} value={value} valueStyle={{ fontSize: "14px" }} />
    } },
    {
      key: "depositedAmount",
      dataIndex: "depositedAmount",
      title: "Deposited Amount",
      width: 160,
      render(value: any) {
        return <Statistic prefix={<span>&#8377;</span>} className="w-32" precision={2} value={value} valueStyle={{ fontSize: "14px" }} />
      }
    },
    { key: "quantity", dataIndex: "quantity", title: "Quantity", width: 100 },
    { key: "servicesUsed", dataIndex: "servicesUsed", title: "Services Used", width: 140 },
    {
      key: "depositStatus",
      dataIndex: "depositStatus",
      title: "Deposit Status",
      width: 200,
      render(value: any) {
        switch (value) {
          case "Closed":
            return <Badge status="error" text="Closed" className="bg-red-50 border-red-500 border-2 flex items-center px-2 rounded-md" />
          case "New":
            return <Badge status="success" text="New" className="bg-green-50 border-green-500 border-2 flex items-center px-2 rounded-md" />
          case "Deposited":
            return <Badge status="processing" text="Deposited" className="bg-blue-50 border-blue-500 border-2 flex items-center px-2 rounded-md" />
          case "Partially_Converted":
            return <Badge color="yellow" text="Partially Converted" className="bg-yellow-50 border-yellow-500 border-2 flex items-center px-2 rounded-md" />
          default:
            break;
        }
      }
    },
    { key: "", dataIndex: "", title: "Actions", width: 100 , render() {
      return (
        <Tooltip title="Open Deposit Service" placement="right">
          <Button className="flex" type="text" icon={<ArrowCircleRightIcon width={20} height={20} />}></Button>
        </Tooltip>
      )
    } },
  ];
  const { customerInfo } = useAppSelector((state: RootState) => state.customer);
  const loggedInUser = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  const [tableData, setTableData] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  function convertRawDataToTableFormat(payload: any) {
    let data: any[] = [];
    payload.forEach((item: any, index: number) => {
      let obj = {
        key: (index + 1).toString(),
        depositId: item.depositDisplayId,
        serviceName: item.skus[0].itemName,
        serviceType: item.skus[0].itemType,
        customerName: item.customerInfo.fullName,
        createdAt: item.metaInfo.createdAt,
        amount: item.totalAmount,
        depositedAmount: item.paidAmount,
        quantity: item.skus[0].quantity,
        servicesUsed: item.skus[0].quantity,
        depositStatus: item.depositStatus,
      };
      data.push(obj);
    });
    return data;
  }

  useEffect(() => {
    (async () => {
      const filterData = {
        facilityId: loggedInUser.decodedTokenInfo.facility.facilityId,
        medexUID: customerInfo?.medexUID,
      };
      const getDepositsByPhoneNumber: any = await depositservice.getDepositList(filterData);
      let data: any = convertRawDataToTableFormat(getDepositsByPhoneNumber?.data?.depositData);
      setTableData(data);
      setTimeout(() => { setLoading(false) }, 500);
    })();
  }, []);

  return (
    <DataTableComponent columns={columns} loading={loading} tableData={tableData} scrollY={380} emptyText="No Deposits Found" isVirtual={true} />
  );
};

export default DepositsTable;
