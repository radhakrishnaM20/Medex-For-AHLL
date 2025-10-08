import { useEffect, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import { Button, Statistic, Tooltip } from "antd";
import { ArrowCircleRightIcon } from "@heroicons/react/outline";
import dayjs from "dayjs";

import depositservice from "../../../../../services/deposit.service";
import { useAppSelector } from "../../../../../redux/hooks";
import { RootState } from "../../../../../redux/store";
import DataTable from "../../../../../common/DataTable/DataTableComponent";
import StatusBadge from "../../../../../common/Status/StatusBadge";

const DepositsTable = () => {
  const router: NextRouter = useRouter();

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
      fixed: "right",
      width: 140,
      render(value: any) {
        return <StatusBadge status={value} />
      }
    },
    { key: "id", dataIndex: "id", title: "Actions", align: "center", width: 100, fixed: "right", render(value: any) {
      return (
        <Tooltip title="Open Deposit Service" placement="right">
          <Button onClick={() => router.push(`/Deposits/createDeposit?depositId=${value}`)} className="flex items-center justify-center w-full" type="text" icon={<ArrowCircleRightIcon width={24} height={24} />}></Button>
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
        id: item.depositId,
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
    <DataTable rowKey={"depositId"} columns={columns} loading={loading} dataSource={tableData} scrollY={380} emptyText="No Deposits Found" />
  );
};

export default DepositsTable;
