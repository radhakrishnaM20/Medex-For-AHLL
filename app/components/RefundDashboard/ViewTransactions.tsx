import { useEffect, useState } from "react";
import depositservice from "../../services/deposit.service";
import { dateNew } from "../Billing/ReUsableFunctions";
import ordersService from "../../services/orders.service";
import { useAppSelector } from "../../redux/hooks";
import patientDepositService from "../../services/patientDeposit.service";
import { Dialog, Transition } from "@headlessui/react";
import { Printer } from "heroicons-react";
import { useRouter } from "next/router";
import { PAYMENT_MODES } from "../../constants";
import PharmacyOrdersService from "../../services/pharmacyOrders.service";
import blobService from "../../services/blob.service";
import configService from "../../config";


function ViewDepositTransactions({ depositId, creditNoteAPIData, show, setShow }: any) {
// console.log("creditNoteAPIData",creditNoteAPIData)
  const [transactions, setTransactions] = useState([]);
  const pharmacyOrders = new PharmacyOrdersService();
  const blobUrl: any = configService.blob().url;
  //const { authToken }: any = useRouter().query;
  const authToken = localStorage?.getItem("exchangeToken")
  const [paymentDetails, setPaymentDetails] = useState<any>([])
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const deposit = async () => {
    if (creditNoteAPIData?.orderId && creditNoteAPIData?.orderType !== "pharmacy") {
      let medexOrder = await ordersService.getOrderByOrderId(
        creditNoteAPIData?.orderId,creditNoteAPIData?.facilityInfo?.facilityId
        //loggedInUser?.decodedTokenInfo?.facility?.facilityId
      )
      setPaymentDetails(() => medexOrder?.data?.order?.payments)
      const paymentDoneWithoutLoyaltyAndDeposit = medexOrder?.data?.order?.payments?.filter((item: any) => {
        if (item.paymentMethod !== PAYMENT_MODES?.MEDEX_PATIENTDEPOSIT && item.paymentMethod !== PAYMENT_MODES?.LOYALTYPOINT) {
          return item
        }
      })
      if (paymentDoneWithoutLoyaltyAndDeposit?.length) {
        // setIsCombinedPaymentDone(true)
      }

    } else {
      let medexOrder = await pharmacyOrders.getOrders({ orderId: creditNoteAPIData?.orderId });
      setPaymentDetails(() => medexOrder?.payments)
      const paymentDoneWithoutLoyaltyAndDeposit = medexOrder?.payments?.filter((item: any) => {
        if (item.paymentMethod !== PAYMENT_MODES?.MEDEX_PATIENTDEPOSIT && item.paymentMethod !== PAYMENT_MODES?.LOYALTYPOINT) {
          return item
        }
      })
      if (paymentDoneWithoutLoyaltyAndDeposit?.length) {
        // setIsCombinedPaymentDone(true)
      }
    }
    if (creditNoteAPIData?.depositId) {
      const obj = await depositservice
        .depositHistoryByDepositId(depositId)
        .then((res) => {
          setPaymentDetails(res?.data?.depositData?.[0]?.payments);
        });
    };
  }

  useEffect(() => {
    deposit();
  }, [depositId]);

  const close = () => {
    setShow(false);
  };



  const RefundPrintFun = () => {

  }

  async function handleDownload(url: string) {
    try {
      const blobName = url.split(`${blobUrl}/blob/`);
      const result: any = await blobService.getShortLivedUrl(blobName[1]);
      window.open(result.url, "_blank");
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <div>
      <div className="-m-6 max-w-full">
        {
          !creditNoteAPIData?.patientDepositId ?
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-background">
                <tr>
                  <th
                    scope="col"
                    className="px-4 py-3 text-center text-xs font-medium  tracking-wider"
                  >
                    S.NO
                  </th>
                  <th
                    scope="col"
                    className="px-2 py-3 text-center text-xs font-medium  tracking-wider"
                  >
                    RECEIPT NO.
                  </th>
                  <th
                    scope="col"
                    className="px-2 py-3 text-center text-xs font-medium  tracking-wider"
                  >
                    PAYMENT METHOD
                  </th>

                  <th
                    scope="col"
                    className="px-2 py-3 text-center text-xs font-medium  tracking-wider"
                  >
                    PAYMENT AMOUNT
                  </th>
                  <th
                    scope="col"
                    className="px-2 py-3 text-center text-xs font-medium  tracking-wider"
                  >
                    PAYMENT DATE
                  </th>


                  <th
                    scope="col"
                    className="px-2 py-3 text-center text-xs font-medium  tracking-wider"
                  >
                    PAYMENT STATUS
                  </th>

                </tr>
              </thead>
              <tbody className="bg-onPrimary divide-y divide-gray-200">
                {paymentDetails ? (
                  paymentDetails?.map((contest: any, idx: any) => {

                    return (
                      <tr
                        key={idx}>
                        <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                          {idx + 1}
                        </td>
                        <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                          {contest?.paymentDisplayId ? contest?.paymentDisplayId : "--"}
                        </td>
                        <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                          {contest?.paymentMethod ? contest?.paymentMethod : "--"}
                        </td>
                        <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                          {/* {contest?.paymentAmount ? contest?.paymentAmount / 100 : 0} */}
                          {isFloat(contest?.paymentAmount / 100)
                            ? Number(contest?.paymentAmount / 100).toFixed(2)
                            : contest?.paymentAmount / 100 + '.00'}
                        </td>
                        <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">

                          {contest?.paymentDate
                            ? /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(
                              contest?.paymentDate
                            )
                              ? new Date(contest?.paymentDate).toLocaleString()
                              : new Date(
                                contest?.paymentDate * 1000
                              ).toLocaleString()
                            : "--"}
                        </td>
                        <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                          {contest?.paymentStatus ? contest?.paymentStatus : "--"}
                        </td>
                      </tr>

                    );
                  })
                ) : <tr><p>No Data Found</p></tr>
                }
              </tbody>
            </table> : null
        }
        <br />
        <div className="overflow-scroll	w-full">
          <div className="w-full bg-surface py-4 px-2 sm:px-6">
            <div className="flex items-center justify-between">
              <Dialog.Title className="W-full text-lg font-medium text-gray-700">Refunded Transactions</Dialog.Title>
              {
                creditNoteAPIData?.patientDepositId ?
                  <div className="ml-3 flex h-7 items-center -mt-4">
                    <button
                      type="button"
                      className="btn-close box-content mr-4 w-4 h-4 text-black border-none rounded-none opacity-50 focus:shadow-none focus:outline-none focus:opacity-100 hover:text-black hover:opacity-75 hover:no-underline"
                      onClick={() => close()}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-7 w-6"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  </div> : null
              }
            </div>
          </div>
        </div>
        <table className="w-full">
          <thead className="bg-background">
            <tr>
              <th
                scope="col"
                className="px-4 py-3 text-center text-xs font-medium  tracking-wider"
              >
                S.NO
              </th>
               <th
                scope="col"
                className="px-4 py-3 text-center text-xs font-medium  tracking-wider"
              >
               RECEIPT NO.
              </th>
              <th
                scope="col"
                className="px-2 py-3 text-center text-xs font-medium  tracking-wider"
              >
                TRANSACTION NO
              </th>
             
              <th
                scope="col"
                className="px-4 py-3 text-center text-xs font-medium  tracking-wider"
              >
                REFUNDED MODE
              </th>

              <th
                scope="col"
                className="px-4 py-3 text-center text-xs font-medium  tracking-wider"
              >
                 REFUNDED AMOUNT
              </th>
              <th
                scope="col"
                className="px-2 py-3 text-center text-xs font-medium  tracking-wider"
              >
                TRANSACTION DATE
              </th>


              <th
                scope="col"
                className="px-2 py-3 text-center text-xs font-medium  tracking-wider"
              >
                REMARK
              </th>
              <th
                scope="col"
                className="px-2 py-3 text-center text-xs font-medium  tracking-wider"
              >
                RECEIPT
              </th>
              {
                creditNoteAPIData?.status ===  "cancel_without_refund" || creditNoteAPIData?.refundedInfo?.some((refInfo:any)=>refInfo?.paymentGateway=== PAYMENT_MODES?.MEDEX_PATIENTDEPOSIT) ? 
               null :
                  <th
                    scope="col"
                    className="px-2 py-3 text-center text-xs font-medium  tracking-wider"
                  >
                    ATTACHED FILE(S)
                  </th> }

            </tr>
          </thead>
          <tbody className="bg-onPrimary divide-y divide-gray-200">
            {creditNoteAPIData?.refundedInfo ? (
              creditNoteAPIData?.refundedInfo?.flatMap((contest: any, idx: any) => {
                return (
                  <tr
                    key={contest}>
                    <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                      {idx + 1}
                    </td>
                    <td className="  px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                      {contest?.transactionReferenceNo ? contest?.transactionReferenceNo : "--"}
                    </td>
                    <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                      {contest?.transactionDisplayId ? contest?.transactionDisplayId : "--"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                      {contest?.refundedMode ? contest?.refundedMode === "medex_patientDeposit" ? "Deposit" : contest?.refundedMode : "--"}
                    </td>
                    <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                      {isFloat(contest?.refundedAmount)
                        ? Number(contest?.refundedAmount).toFixed(2)
                        : contest?.refundedAmount + '.00'}
                    </td>
                    <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">

                      {contest?.transactionDate
                        ? /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(
                          contest?.transactionDate
                        )
                          ? new Date(contest?.transactionDate).toLocaleString()
                          : new Date(
                            contest?.transactionDate * 1000
                          ).toLocaleString()
                        : "--"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                      {contest?.refundedRemarks ? contest?.refundedRemarks : "--"}
                    </td>
                    <td className=" px-4 py-3  text-sm text-secondary-500">
                      <Printer
                        onClick={() => { window.open(`/print/singleRefundedReceiptPDF?creditNoteId=${creditNoteAPIData?.creditNoteId}&transactionReferenceNo=${contest?.transactionReferenceNo}&authToken=${authToken}`) }}
                        type="submit"
                      ></Printer>
                    </td>
                    {
                      creditNoteAPIData?.status === "cancel_without_refund" || creditNoteAPIData?.refundedInfo?.some((refInfo:any)=>refInfo?.paymentGateway===PAYMENT_MODES?.MEDEX_PATIENTDEPOSIT) ?
                       null :
                       <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                          <Printer
                            onClick={() => handleDownload(contest?.uploadDoc?.url)}
                            type="submit"
                          ></Printer>
                        </td> 
                    }

                  </tr>

                );
              })
            ) : <tr><p>No Data Found</p></tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ViewDepositTransactions;

function isFloat(num: number) {
  return typeof num === "number" && !Number.isInteger(num)
}