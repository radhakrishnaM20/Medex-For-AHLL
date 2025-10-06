import { useEffect, useState } from "react";
import { Button, TableColumnsType, Tooltip } from "antd";
import { DownloadIcon } from "@heroicons/react/outline";
import dayjs from "dayjs";

import ahllCustomerReports from "../../../../services/reports.service";
import { useAppSelector } from "../../../../redux/hooks";
import { RootState } from "../../../../redux/store";
import DataTableComponent from "../../../../common/DataTable/DataTable";

const Reports = () => {
  const { customerInfo } = useAppSelector((state: RootState) => state.customer);
  const [loading, setLoading] = useState<boolean>(true);

  function convertEpochToFormattedDate(epoch: any) {
    return dayjs.unix(epoch).format("DD/MM/YYYY hh:mm:ss A"); // 'A' is for AM/PM
  };

  const columns: TableColumnsType<any[]> = [
    { key: "key", dataIndex: "key", title: "S.NO", width: 80, },
    {
      key: "visitId",
      dataIndex: "visitId",
      title: "Visit Id",
      width: 200,
    },
    { key: "billNo", dataIndex: "billNo", title: "Bill No", width: 200 },
    { key: "reportType", dataIndex: "reportType", title: "Report Type", width: 200 },
    { key: "createdAt", dataIndex: "createdAt", title: "Created At", width: 200, render(value: any) {
      return (
          <div className="w-44">{convertEpochToFormattedDate(value)}</div>
      )
  }  },
  { key: "doctorName", dataIndex: "doctorName", title: "Doctor Name", width: 200, },
    { key: "", dataIndex: "", title: "Actions", render(value: any, record: any, index) {
      return (
        <Tooltip title="Download Report">
          <Button type="text" onClick={() => window.open(record.reportUrl, "_blank")} icon={<DownloadIcon width={20} height={20} />}></Button>
        </Tooltip>
      )
    }, },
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
            visitId: item?.additionalParams?.visitDisplayId || "",
            billNo: item.reportRefId,
            reportType: item.reportType,
            doctorName: item.providerInfo.doctorName,
            createdAt: item.createdAt,
            reportUrl: item.reportUrl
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
      <DataTableComponent isVirtual={true} loading={loading} tableData={tableData} columns={columns} scrollY={500} emptyText="No Reports Found" />
    </div>
  );
};

export default Reports;
