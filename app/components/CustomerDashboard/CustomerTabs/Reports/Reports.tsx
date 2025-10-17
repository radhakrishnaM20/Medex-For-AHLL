import { useEffect, useState } from "react";
import { Button, message, TableColumnsType } from "antd";
import dayjs from "dayjs";
import {
  DownloadOutlined,
  FileImageOutlined,
  FileTextOutlined,
} from "@ant-design/icons";

import ahllCustomerReports from "../../../../services/reports.service";
import { useAppSelector } from "../../../../redux/hooks";
import { RootState } from "../../../../redux/store";
import DataTable from "../../../../common/DataTable/DataTableComponent";
import fulfillmentService from "../../../../services/fulfillment.service";
import blobService from "../../../../services/blob.service";

const Reports = () => {
  const { customerInfo } = useAppSelector((state: RootState) => state.customer);
  const [loading, setLoading] = useState<boolean>(true);

  function convertEpochToFormattedDate(epoch: any) {
    return dayjs.unix(epoch).format("DD/MM/YYYY hh:mm:ss A"); // 'A' is for AM/PM
  }

  const columns: TableColumnsType<any[]> = [
    {
      key: "key",
      dataIndex: "key",
      title: "S.NO",
      fixed: "left",
      render(value, record, index) {
        return <div className="w-12">{value}</div>;
      },
    },
    {
      key: "visitId",
      dataIndex: "visitId",
      title: "Visit Id",
      fixed: "left",
      render(value, record, index) {
        return <div className="w-32">{value}</div>;
      },
    },
    {
      key: "billNo",
      dataIndex: "billNo",
      title: "Bill No",
      render(value, record, index) {
        return <div className="w-32">{value}</div>;
      },
    },
    {
      key: "testName",
      dataIndex: "testName",
      title: "Test Name",
      render(value, record, index) {
        return <div className="w-48">{value}</div>;
      },
    },
    {
      key: "testId",
      dataIndex: "testId",
      title: "Sample No",
      render(value, record, index) {
        return <div className="w-28">{value}</div>;
      },
    },
    {
      key: "reportType",
      dataIndex: "reportType",
      title: "Report Type",
      render(value, record, index) {
        return <div className="w-40">{value}</div>;
      },
    },
    {
      key: "createdAt",
      dataIndex: "createdAt",
      title: "Created At",
      width: 200,
      render(value: any) {
        return <div className="w-44">{convertEpochToFormattedDate(value)}</div>;
      },
    },
    {
      key: "doctorName",
      dataIndex: "doctorName",
      title: "Doctor Name",
      render(value, record, index) {
        return <div className="w-28">{value}</div>;
      },
    },
    {
      key: "",
      dataIndex: "",
      title: "Actions",
      align: "center",
      fixed: "right",
      render(value: any, record: any, index) {
        if (record.reportType.includes("IT_DOSE_LAB_REPORT")) {
          async function handleWithLogo(isLetterHead: boolean) {
            try {
              setLoading(true);
              if (record.reportType === "IT_DOSE_LAB_REPORT_COMBINED" && isLetterHead) {
                if (
                  record?.reportUrl &&
                  record?.reportUrl !== "" &&
                  record?.reportUrl !==
                    "https://core.preprod.ahll.one/blob/blob/Aq8wDvK0OaP-9NW7ELHGG.pdf"
                ) {
                  message.success(`Report fetched successfully.`, 2);
                  const blobName = record?.reportUrl.split("/blob/blob/");
                  const result: any = await blobService.getShortLivedUrl(blobName[1]);
                  window.open(result.url);
                } else {
                  let body: any = {
                    visitId: record?.visitId,
                    fulfillmentDisplayId: record?.reportRefId,
                    withHeader: isLetterHead,
                  };
                  if (record?.reportData?.sampleId) {
                    body["Barcode"] = record?.testId;
                  }
                  if (record.visitId === record.reportRefId) {
                    delete body?.fulfillmentDisplayId;
                    delete body?.Barcode;
                  }
                  const res = await fulfillmentService.itDoseReportsPrint(body);
                  if (res?.data?.response.retry) {
                    message.error(
                      `Error while fetching report. Try again after 5 minutes.`,
                      2
                    );
                  } else {
                    message.success(`Report fetched successfully.`, 2);
                    const blobName = res?.data?.response.split("/blob/blob/");
                    const result: any = await blobService.getShortLivedUrl(blobName[1]);
                    window.open(result.url);
                  }
                }
              } else {
                let body: any = {
                  visitId: record?.visitId,
                  fulfillmentDisplayId: record?.reportRefId,
                  withHeader: isLetterHead,
                };
                if (record?.reportData?.sampleId) {
                  body["Barcode"] = record?.testId;
                }
                if (record.visitId === record.reportRefId) {
                  delete body?.fulfillmentDisplayId;
                  delete body?.Barcode;
                }
                const res = await fulfillmentService.itDoseReportsPrint(body);
                if (res?.data?.response.retry) {
                  message.error(
                    `Error while fetching report. Try again after 5 minutes.`,
                    2
                  );
                } else {
                  message.success(`Report fetched successfully.`, 2);
                  const blobName = res?.data?.response.split("/blob/blob/");
                  const result: any = await blobService.getShortLivedUrl(blobName[1]);
                  window.open(result.url);
                }
              }
            } catch (error: any) {
              console.error(error);
              message.error(`Something went wrong. Try again.`, 2);
            } finally {
              setLoading(false);
            }
          }

          return (
            <div className="flex flex-col gap-2 w-40">
              <Button
                className="bg-[#1677ff] text-white border-[#1677ff] rounded-md flex items-center justify-center"
                icon={<FileImageOutlined style={{ fontSize: 16 }} />}
                onClick={() => handleWithLogo(true)}
              >
                With Letterhead
              </Button>
              <Button
                className="bg-[#52c41a] text-white border-[#52c41a] rounded-md flex items-center justify-center"
                icon={<FileTextOutlined style={{ fontSize: 16 }} />}
                onClick={() => handleWithLogo(false)}
              >
                Without Letterhead
              </Button>
            </div>
          );
        }

        async function downloadReport() {
          try {
            if (!record?.reportUrl || record?.reportUrl === "") {
              let objData = [
                {
                  fulfillmentDisplayId: record?.reportRefId,
                  reportType: record?.reportType,
                },
              ];
              const objCustReport =
                await ahllCustomerReports.regenerateCustomerReportByfulfillmentId(
                  objData
                );
              message.success(`Report fetched successfully.`, 2);
              const blobName = objCustReport?.data?.reportData?.reportUrl.split("/blob/blob/");
              const result: any = await blobService.getShortLivedUrl(blobName[1]);
              window.open(result.url);
            } else {
              message.success(`Report fetched successfully.`, 2);
              const blobName = record?.reportUrl.split("/blob/blob/");
              const result: any = await blobService.getShortLivedUrl(blobName[1]);
              window.open(result.url);
            }
          } catch (error: any) {
            console.error(error);
            message.error(`Something went wrong. Try again.`, 2);
          }
        }

        return (
          <Button
            className="w-40 rounded-md flex items-center justify-center bg-[#0958d9] hover:bg-[#1677ff] text-white border-[#0958d9]"
            onClick={() => downloadReport()}
            icon={<DownloadOutlined style={{ fontSize: 16 }} />}
          >
            Download Report
          </Button>
        );
      },
    },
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
          billNo: item?.reportRefId,
          testName: item?.reportData?.test || "--",
          testId: item?.reportData?.sampleId || "--",
          reportRefId: item?.reportRefId,
          reportType: item?.reportType,
          doctorName: item?.providerInfo?.doctorName || "--",
          createdAt: item?.createdAt,
          reportUrl: item?.reportUrl,
        };
      });
      setTableData(reportData);
      setTimeout(() => {
        setLoading(false);
      }, 500);
    })();
  }, []);

  return (
    <div className="mt-4">
      <DataTable
        rowKey={"reportId"}
        loading={loading}
        dataSource={tableData}
        columns={columns}
        scrollY={500}
        emptyText="No Reports Found"
      />
    </div>
  );
};

export default Reports;
