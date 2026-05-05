import { useEffect, useState } from "react";
import ahllCustomerReports from "../../services/reports.service";
import { dateNewr, dateNew, dateNewc } from "./ReUsableFunctions";
import { useAppSelector } from "../../redux/hooks";
import fulfillmentService from "../../services/fulfillment.service";
import { Router, useRouter } from "next/router";
import AlertMesseages from "./AlertMesseages";
import Loader from "./Loader";
import Model from "../Billing/model";
import { REPORT_TYPE } from "../../constants";
import blobService from "../../services/blob.service";
import configService from "../../config";

const Reports = ({ medexUser }: any) => {
  const router = useRouter();
  const blobUrl: any = configService.blob().url;
  const [openModal, setOpenModal] = useState(false);
  const [reportsData, setReportsData] = useState<any>();
  const [alertMessageStatus, setAlertMessageStatus] = useState(false)
  const [alertMessage, setAlertMessage] = useState("")
  const [loading, setLoading] = useState(false)
  const loggedInUser: any = useAppSelector(
    (state) => state.loggedInUserInfo
  );
  const getReportsHandler = async () => {
    setOpenModal(() => true);
    const medexUid = {
      medexUid: medexUser?.medexUID,
      mobileNo: medexUser?.appUserInfo?.mobileNumber,
      uhid: medexUser?.appUserDisplayId,
    };
    const reports: any = await ahllCustomerReports.getReportsFilter(medexUid);
    setReportsData((reports?.data?.reports).reverse());
    setOpenModal(() => false);
  };

  const generateReportHandler = async (reportData: any) => {
    setOpenModal(() => true);

    // debugger;
    if (!reportData?.reportUrl || reportData?.reportUrl === '') {
      let objData = [{
        fulfillmentDisplayId: reportData?.reportRefId, reportType: reportData?.reportType
      }]
      const objCustReport = await ahllCustomerReports.regenerateCustomerReportByfulfillmentId(objData);
      // console.log(objCustReport,"generateReportHandler")
      // debugger;
      if (objCustReport?.data?.reportData === '' || objCustReport?.data?.reportData === null || objCustReport?.data?.reportData === undefined) {
        setAlertMessageStatus(true)
        setAlertMessage("Report is not generated yet. Please try after sometime...");
        setOpenModal(() => false);
        return;
      }
      const blobName = objCustReport?.data?.reportData?.reportUrl.split(`${blobUrl}blob/`);
      const result: any = await blobService.getShortLivedUrl(blobName[1]);
      window.open(result.url);
    } else {
      if (reportData?.reportType === REPORT_TYPE?.PRESCRIPTION) {
        window.open(reportData?.reportUrl);
      } else if (reportData?.reportType === REPORT_TYPE?.CARE_CONSOLE_PRESCRIPTION) {
        window.open(reportData?.reportUrl);
      } else {
        const blobName = reportData?.reportUrl.split(`${blobUrl}/blob/`);
        const res: any = await blobService.getShortLivedUrl(blobName[1]);
        window.open(res.url);
      }
    }
    setOpenModal(() => false);
  }

  const getReport = async (contest: any, header: boolean) => {
    if (contest?.reportUrl && (contest?.reportUrl !== "" && contest?.reportUrl !== 'https://core.preprod.ahll.one/blob/blob/Aq8wDvK0OaP-9NW7ELHGG.pdf') && header) {
      const blobName = contest?.reportUrl.split(`${blobUrl}/blob/`);
      const result: any = await blobService.getShortLivedUrl(blobName[1]);
      window.open(result.url);
    } else {
      setOpenModal(() => true);
      setLoading(true)
      let body: any = {
        visitId: contest?.additionalParams?.visitDisplayId,
        fulfillmentDisplayId: contest?.reportRefId,
        withHeader: header
      }
      if (contest?.reportData?.sampleId) {
        body['Barcode'] = contest?.reportData?.sampleId
      }
      if (contest?.additionalParams?.visitDisplayId === contest?.reportRefId) {
        delete body?.fulfillmentDisplayId;
        delete body?.Barcode
      }
      const res = await fulfillmentService.itDoseReportsPrint(body)
      // console.log(`resresres==>`, res?.data)
      if (res?.data?.response.retry) {
        setAlertMessageStatus(true)
        setAlertMessage("Please try after 5 minutes...")
        setOpenModal(() => false);
      } else {
        setLoading(false)
        const blobName = res?.data?.response.split(`${blobUrl}/blob/`);
        const result: any = await blobService.getShortLivedUrl(blobName[1]);
        window.open(result.url, '_blank');

      }
      setLoading(false)
      setOpenModal(() => false);
    }

  }

  useEffect(() => {
    getReportsHandler();
  }, [loggedInUser]);
  return (
    <>
      <Model onClose={() => setOpenModal(false)} show={openModal} />
      {alertMessageStatus ? (
        <AlertMesseages
          open={alertMessageStatus}
          setOpen={setAlertMessageStatus}
          message={alertMessage}
        />
      ) : null}
      {
        loading ? <Loader /> :

          <div className="overflow-hidden">
            <div className="py-5 -mt-[19px]">
              <div className="-my-2 overflow-x-auto" style={{ maxHeight: "800px" }}>
                <div className="inline-block min-w-full py-2 align-middle">
                  <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-100">
                        <tr>
                          <th
                            scope="col"
                            className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            Sno
                          </th>
                          <th
                            scope="col"
                            className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            Visit Id
                          </th>
                          <th
                            scope="col"
                            className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            Bill No
                          </th>
                          <th
                            scope="col"
                            className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            Test Name
                          </th>
                          <th
                            scope="col"
                            className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            Sample Id
                          </th>
                          <th
                            scope="col"
                            className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            Report Type
                          </th>
                          <th
                            scope="col"
                            className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                          >
                            Created At
                          </th>
                          <th
                            scope="col"
                            className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            Doctor Name
                          </th>

                          <th
                            scope="col"
                            className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 bg-white text-gray-600 text-sm">
                        {reportsData && reportsData.length > 0 ? (
                          reportsData?.map((contest: any, idx: any) => {
                            return (
                              <tr key={contest?.reportId}>
                                <td className="text-left py-4 px-3">{idx + 1}</td>
                                <td className="text-left py-4 px-3">
                                  {contest?.additionalParams?.visitDisplayId}
                                </td>
                                <td className="text-left py-4 px-3">
                                  {contest?.additionalParams?.orderBillId ? contest?.additionalParams?.orderBillId : contest?.reportRefId}
                                </td>

                                <td className="text-left py-4 px-3">
                                  {contest.reportType !== REPORT_TYPE?.IT_DOSE_LAB_REPORT_COMBINED ? (contest?.reportData?.test || "--") : "--"}
                                </td>
                                <td className="text-left py-4 px-3">
                                  {contest.reportType !== REPORT_TYPE?.IT_DOSE_LAB_REPORT_COMBINED && (contest.reportType !== REPORT_TYPE?.PRESCRIPTION || contest?.reportType !== REPORT_TYPE?.CARE_CONSOLE_PRESCRIPTION) ? contest?.reportData?.sampleId : "--"}
                                </td>
                                <td className="text-left py-4 px-3">
                                  {contest.reportType}
                                </td>
                                <td className="text-left py-4 px-3">
                                  {dateNew(contest?.createdAt)}
                                </td>
                                <td className="text-left py-4 px-3">
                                  {contest?.providerInfo?.doctorName || "--"}
                                </td>
                                <td className="text-left py-4 px-3">
                                  {contest?.reportType === REPORT_TYPE?.RADIOLOGY_REPORT || contest?.reportType === REPORT_TYPE?.CARDIOLOGY_REPORT || contest?.reportType === REPORT_TYPE?.PROCEDURE_REPORT || contest?.reportType === REPORT_TYPE?.CARE_CONSOLE_PRESCRIPTION || contest?.reportType === REPORT_TYPE?.PRESCRIPTION || contest?.reportType === REPORT_TYPE?.DENTAL_EMR_PRESCRIPTION ? null :
                                    <>
                                      <button className=" text-xs bg-primary-500 mr-4 font-semibold text-white py-1 px-2 border border-primary-500 hover:border-transparent rounded mt-3" onClick={() => getReport(contest, true)}>With Header</button>
                                      <button className="text-xs bg-red-500  font-semibold text-white py-1 px-2 border border-red-500 hover:border-transparent rounded mt-3" onClick={() => getReport(contest, false)}>Without Header</button>
                                    </>
                                  }

                                  {contest?.reportType === REPORT_TYPE?.RADIOLOGY_REPORT || contest?.reportType === REPORT_TYPE?.CARDIOLOGY_REPORT || contest?.reportType === REPORT_TYPE?.PROCEDURE_REPORT || contest?.reportType === REPORT_TYPE?.CARE_CONSOLE_PRESCRIPTION || contest?.reportType === REPORT_TYPE?.PRESCRIPTION || contest?.reportType === REPORT_TYPE?.DENTAL_EMR_PRESCRIPTION ?
                                    <a
                                      rel="noreferrer"
                                      // href={(contest?.reportUrl !== null && contest?.reportUrl !== undefined && !contest?.reportUrl) ? contest?.reportUrl : null}
                                      onClick={() => generateReportHandler(contest)}
                                      target="_blank"
                                      className="cursor-pointer"
                                    >
                                      <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        strokeWidth="1.5"
                                        stroke="currentColor"
                                        className="w-6 h-6"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3"
                                        />
                                      </svg>
                                    </a> : null
                                  }
                                </td>
                              </tr>
                            );
                          })
                        ) : (
                          <td
                            className="px-6 py-4 text-sm font-medium text-500 text-left"
                            colSpan={6}
                          >
                            No Reports Found
                          </td>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
      }
    </>
  );
};
export default Reports;
