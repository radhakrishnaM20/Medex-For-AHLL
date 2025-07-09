import React, { useEffect, useState } from "react";
import router, { useRouter } from "next/router";
import CashTransactionPop from "../Utility/CashTransactionPop";
import AllCashPdfPopup from "../Utility/AllCashPdfPopup";
import creditNoteService from "../../services/creditNote.service";
import Loader from "../Billing/Loader";
import moment from "moment";
import { dateNew } from "./ReUsableFunctions";
import { Button, Tooltip } from "antd";
import { PencilIcon } from "@heroicons/react/solid";
import EditPaymentModeComponent from "./EditPaymentMode";
import { useAppSelector } from "../../redux/hooks";
import { PAYMENT_MODES, PREFERENCE_TYPES } from "../../constants";
import { CreditNoteStatus, truncateToFixed } from "../../models/MedexOrder";

function TransactionHistory({ apiSchemaData, creditNoteId }: any) {
  const [paymentId, setPaymentId] = useState();
  const [allcashPdfState, setAllCashPdfState] = useState(false);
  const [creditNote, setCreditNote] = useState<any>();
  const [cashTransactionPopup, setCashTransactionPopup] = useState(false);
  const [download, setDownload] = useState(false);
  const [downloadForAllPdf, setDownloadForAllPdf] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refundedInfoState, setRefundedInfoState] = useState<any>([]);
  const [selfCreditInfoState, setSelfCreditInfoState] = useState<any>([]);
  const [openEditPaymentMode, setOpenEditPaymentMode] = useState<any>({
    isOpen: false,
    activePayment: {}
  });
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>()
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences]);
  const getAhllAppScopes = async () => {
    if (userPreferences?.length > 0) {
      let preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS);
      setOneHubUserPreferences(preferneces)
    }
  };

  console.log(oneHubUserPreferences?.preferenceInfo?.billing?.billingPage?.config?.isPayModeEditEnable, "oneHubUserPreferencesoneHubUserPreferences");
  const { orderId, paymentIdDup, authToken }: any = useRouter().query;

  const compareWithPaymentId = paymentId || paymentIdDup;

  const creditNoteIdDup = router.query.creditNoteId;

  const creditNoteData = () => {
    creditNoteService
      .creditnoteByOrderId(orderId, authToken)
      .then((response) => {
        // debugger;
        setCreditNote([...response?.data?.CreditNote]);
        // setCreditNote([...response?.data?.CreditNote.filter(
        //   (creditNote: any) => !creditNote?.refundedInfo || creditNote?.refundedInfo?.length === 0
        // )]);
        const creditNotes = response?.data?.CreditNote || [];
        const refundedItems = creditNotes?.filter(
          (note: any) => note?.transactionRequestedMode !== "Pharmacy-Credit-Bill"
        ).flatMap(
          (note: any) => note?.refundedInfo || []
        );

        const selfCreditItems = creditNotes?.filter(
          (note: any) => note?.transactionRequestedMode === "Pharmacy-Credit-Bill"
        ).flatMap(
          (note: any) => note?.refundedInfo || []
        );

        setRefundedInfoState(refundedItems);
        setSelfCreditInfoState(selfCreditItems);

        setLoading(false);
      });
  };

  console.log(creditNote, refundedInfoState, selfCreditInfoState, "creditNotecreditNotecreditNotecreditNote");

  const transactionPopup = () => {
    setDownload(false);
    setCashTransactionPopup(true);
  };

  const exchangeToken = localStorage.getItem("exchangeToken");

  const AllPdfFun = () => {
    setAllCashPdfState(true);
    setDownloadForAllPdf(false);
  };

  useEffect(() => {
    creditNoteData();
  }, []);

  // console.log(creditNote, "thisCreditNote")

  return (
    <div>
      <div className="billTotal-main overflow-y-scroll -mt-4 h-[25rem] pb-16">
        <div className="flex justify-between bg-surface ">
          <h4 className="mt-4 text-gray-800 font-bold pl-4">
            Transactions History
          </h4>
          <div
            className="underline text-indigo-600 text-lg font-normal px-8 py-4 cursor-pointer"
            onClick={() => AllPdfFun()}
          >
            All
          </div>
        </div>
        <div className="shadow overflow-hidden border-b border-gray-200 sm:w-[64rem] -ml-5">
          {apiSchemaData?.payments ? (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-100">
                <tr>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left font-bold  text-xs  text-gray-500 uppercase tracking-wider"
                  >
                    <h1>S NO</h1>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left font-bold  text-xs  text-gray-500 uppercase tracking-wider"
                  >
                    <h1>Bill Paid </h1>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left font-bold  text-xs  text-gray-500 uppercase tracking-wider"
                  >
                    <h1>Created At</h1>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left font-bold  text-xs  text-gray-500 uppercase tracking-wider"
                  >
                    <h1>Payment Mode</h1>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left font-bold  text-xs  text-gray-500 uppercase tracking-wider"
                  >
                    <h1>Payment Status</h1>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left font-bold  text-xs  text-gray-500 uppercase tracking-wider"
                  >
                    <h1>Actions</h1>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {apiSchemaData?.payments
                  ? apiSchemaData?.payments?.map((contest: any, idx: any) => (
                    <tr key={idx}>
                      <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                        {idx + 1}
                      </td>
                      <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                        {isFloat(contest?.paymentAmount / 100)
                          ? Number(contest?.paymentAmount / 100).toFixed(2)
                          : contest?.paymentAmount / 100 + ".00"}
                      </td>
                      <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                        {
                          dateNew(contest?.paymentDate)
                            ? moment
                              .unix(contest?.paymentDate)
                              .format(" MMM DD, YYYY, h:mm A")
                            : "--"}
                      </td>
                      <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                        {contest?.paymentGateway} / {contest?.paymentMethod}
                      </td>
                      <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                        {contest?.paymentStatus}
                      </td>
                      <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                        <a
                          onClick={() => {
                            setPaymentId(() => contest?.paymentDisplayId);
                          }}
                          href={`/print/cashPdf?orderId=${orderId}&authToken=${exchangeToken}&paymentIdDup=${contest?.paymentDisplayId}`}
                          target="_blank"
                          className="ml-4 inline-flex items-center px-6 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                          rel="noreferrer"
                        >
                          Print
                        </a>
                        {((!apiSchemaData?.status?.toLowerCase().includes("progress") && oneHubUserPreferences?.preferenceInfo?.billing?.billingPage?.config?.isPayModeEditEnable) && contest.paymentMethod !== PAYMENT_MODES.MEDEX_PATIENTDEPOSIT) &&
                          <Tooltip title={"Edit Payment Mode"}>
                            <Button
                              className="pt-2 pl-2"
                              onClick={() => setOpenEditPaymentMode({
                                isOpen: true,
                                activePayment: contest
                              })}
                              disabled={contest.paymentMethod === PAYMENT_MODES.MEDEX_PATIENTDEPOSIT}
                              type="text"
                              icon={<PencilIcon width={24} height={24} />}
                            ></Button>
                          </Tooltip>
                        }
                      </td>
                    </tr>
                  ))
                  : null}
                { }
              </tbody>
            </table>
          ) : (
            <p className="text-left font-bold py-2">No Transaction History</p>
          )}
          {loading ? (
            <div className="mb-8 ml-4">
              <Loader />
            </div>
          ) : null}
          {creditNote?.length ? (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-100">
                <tr>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left font-bold  text-xs  text-gray-500 uppercase tracking-wider"
                  >
                    <h1>S NO</h1>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left font-bold  text-xs  text-gray-500 uppercase tracking-wider"
                  >
                    <h1>Refundable Amount </h1>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left font-bold  text-xs  text-gray-500 uppercase tracking-wider"
                  >
                    <h1>Created At</h1>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left font-bold  text-xs  text-gray-500 uppercase tracking-wider"
                  >
                    <h1>Refund Amount/Mode</h1>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left font-bold  text-xs  text-gray-500 uppercase tracking-wider"
                  >
                    <h1>Refund Status</h1>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left font-bold  text-xs  text-gray-500 uppercase tracking-wider"
                  >
                    <h1>Action</h1>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {
                  refundedInfoState?.length > 0 ? <>
                    {refundedInfoState?.map((contest: any, idx: any) => (
                      <tr key={idx}>

                        <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                          {idx + 1}
                        </td>
                        <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                          {Number(contest?.refundedAmount) > 0 ? truncateToFixed(Number(contest?.refundedAmount), 2) : truncateToFixed(Number(contest?.paymentAmount / 100), 2)}
                        </td>
                        <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                          {Number(contest?.transactionDate) > 0
                            ? moment
                              .unix(contest?.transactionDate)
                              .format(" MMM Do, YYYY, h:mm A")
                            : Number(contest?.paymentDate) > 0
                              ? moment
                                .unix(contest?.paymentDate)
                                .format(" MMM Do, YYYY, h:mm A") : "--"}
                        </td>
                        <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                          {Number(contest?.refundedAmount) > 0 ? truncateToFixed(Number(contest?.refundedAmount), 2) : truncateToFixed(Number(contest?.paymentAmount / 100), 2)}
                          /{(contest?.paymentGateway === "medex_patientDeposit"
                            ? "Deposit"
                            : contest?.paymentGateway)}
                        </td>
                        <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                          {contest?.status ? contest?.status : "Refunded"}
                        </td>
                        <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                          <a
                            href={`/print/refundReceipt?orderId=${orderId}&creditNoteId=${contest?.transactionDisplayId}&authToken=${exchangeToken}`}
                            target="_blank"
                            className="ml-4 inline-flex items-center px-6 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            rel="noreferrer"
                          >
                            Print
                          </a>
                        </td>
                      </tr>
                    ))}
                  </> : <>
                  </>
                }
                {
                  <>
                    {creditNote?.map((contest: any, idx: any) => (

                      contest?.status === CreditNoteStatus?.INITIATED ?
                        <>
                          {
                            contest.transactionRequestedMode === "Pharmacy-Credit-Bill" ? <></> :
                              <tr key={idx}>
                                <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                  {idx + 1}
                                </td>
                                <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                  {truncateToFixed(Number(contest?.creditAmount), 2)}
                                </td>
                                <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                  {dateNew(contest?.createdAt)
                                    ? moment
                                      .unix(contest?.createdAt)
                                      .format(" MMM Do, YYYY, h:mm A")
                                    : "--"}
                                </td>
                                <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                  {contest?.refundedInfo?.map(
                                    (refInfo: any, idx: any) =>
                                      refInfo?.refundedAmount ?
                                        idx === 0
                                          ? refInfo?.refundedMode ===
                                            "medex_patientDeposit"
                                            ? `${truncateToFixed(Number(refInfo?.refundedAmount), 2)
                                            } / Deposit`
                                            : `${truncateToFixed(Number(refInfo?.refundedAmount), 2)
                                            } / ${refInfo?.refundedMode}`
                                          : ` , ${refInfo?.refundedMode ===
                                            "medex_patientDeposit"
                                            ? `${truncateToFixed(Number(refInfo?.refundedAmount), 2)
                                            } / Deposit`
                                            : `${truncateToFixed(Number(refInfo?.refundedAmount), 2)
                                            } / ${refInfo?.refundedMode}`
                                          }`
                                        : idx === 0
                                          ? refInfo?.paymentMethod ===
                                            "medex_patientDeposit"
                                            ? `${truncateToFixed(Number(refInfo?.paymentAmount / 100), 2)
                                            } / Deposit`
                                            : `${truncateToFixed(Number(refInfo?.paymentAmount / 100), 2)
                                            } / ${refInfo?.paymentMethod}`
                                          : ` , ${refInfo?.paymentMethod ===
                                            "medex_patientDeposit"
                                            ? `${truncateToFixed(Number(refInfo?.paymentAmount / 100), 2)
                                            } / Deposit`
                                            : `${truncateToFixed(Number(refInfo?.paymentAmount / 100), 2)
                                            } / ${refInfo?.paymentMethod}`
                                          }`
                                  )}
                                </td>
                                <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                  {contest?.status ? contest?.status : "--"}
                                </td>
                                <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                  <a
                                    href={`/print/refundReceipt?orderId=${orderId}&creditNoteId=${contest?.transactionDisplayId ? contest?.transactionDisplayId : contest?.creditNoteId}&authToken=${exchangeToken}`}
                                    target="_blank"
                                    className="ml-4 inline-flex items-center px-6 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                    rel="noreferrer"
                                  >
                                    Print
                                  </a>
                                </td>
                              </tr>
                          }
                        </>
                        : <></>
                    ))}
                  </>
                }

              </tbody>
            </table>
          ) : (
            <p className="text-left font-bold py-2"></p>
          )}

          {selfCreditInfoState?.length ? (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-100">
                <tr>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left font-bold  text-xs  text-gray-500 uppercase tracking-wider"
                  >
                    <h1>S NO</h1>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left font-bold  text-xs  text-gray-500 uppercase tracking-wider"
                  >
                    <h1>Self Credit Amount </h1>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left font-bold  text-xs  text-gray-500 uppercase tracking-wider"
                  >
                    <h1>Created At</h1>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left font-bold  text-xs  text-gray-500 uppercase tracking-wider"
                  >
                    <h1> Amount/Mode</h1>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left font-bold  text-xs  text-gray-500 uppercase tracking-wider"
                  >
                    <h1>Credit Status</h1>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left font-bold  text-xs  text-gray-500 uppercase tracking-wider"
                  >
                    <h1>Action</h1>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {selfCreditInfoState?.length
                  ? selfCreditInfoState?.map((contest: any, idx: any) => (
                    <tr key={idx}>
                      {/* {console.log(contest, "contest")} */}
                      <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                        {idx + 1}
                      </td>
                      <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                        {Number(contest?.refundedAmount).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                        {dateNew(contest?.transactionDate)
                          ? moment
                            .unix(contest?.transactionDate)
                            .format(" MMM Do, YYYY, h:mm A")
                          : "--"}
                      </td>
                      <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                        {Number(contest?.refundedAmount).toFixed(2) +
                          "/" +
                          (contest?.paymentGateway === "medex_patientDeposit"
                            ? "Deposit"
                            : contest?.paymentGateway)}
                      </td>
                      <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                        {contest?.status ? contest?.status : "Credit"}
                      </td>
                      <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                        <a
                          href={`/print/refundReceipt?orderId=${orderId}&creditNoteId=${contest?.transactionDisplayId}&authToken=${exchangeToken}`}
                          target="_blank"
                          className="ml-4 inline-flex items-center px-6 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                          rel="noreferrer"
                        >
                          Print
                        </a>
                      </td>
                    </tr>
                  ))
                  : ""}
              </tbody>
            </table>
          ) : (
            <p className="text-left font-bold py-2"></p>
          )}
        </div>

        <div>
          <CashTransactionPop
            download={download}
            setDownload={setDownload}
            open={cashTransactionPopup}
            setOpen={setCashTransactionPopup}
            paymentId={paymentId}
          />
        </div>
        <div>
          <AllCashPdfPopup
            download={downloadForAllPdf}
            setDownload={setDownloadForAllPdf}
            open={allcashPdfState}
            setOpen={setAllCashPdfState}
          />
        </div>
        {/* <div className="col-span-3 sm:col-span-6 lg:col-span-2 ">
              <h1>Total number of transactions :2</h1>
              <br />
              <h1>Transaction history 1</h1>
              <p className="text-md text-gray-600 text-md font-normal text-sm">
                Bill Paid : 5000 <br />
                Payment Mode : UPI
              </p>
            </div> */}
      </div>
      <EditPaymentModeComponent apiSchemaData={apiSchemaData} isOpen={openEditPaymentMode} setIsOpen={setOpenEditPaymentMode} />

    </div>

    //   </div>
  );
}

export default TransactionHistory;
function isFloat(num: number) {
  return typeof num === "number" && !Number.isInteger(num);
}
