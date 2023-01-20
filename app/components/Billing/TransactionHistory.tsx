import React, { useState } from "react";
import router, { useRouter } from "next/router";
import CashTransactionPop from "../Utility/CashTransactionPop";
import AllCashPdfPopup from "../Utility/AllCashPdfPopup";

function TransactionHistory({ apiSchemaData }: any) {
  const [paymentId, setPaymentId] = useState();
  const [allcashPdfState, setAllCashPdfState] = useState(false);

  const [cashTransactionPopup, setCashTransactionPopup] = useState(false);
  const [download, setDownload] = useState(false);
  const [downloadForAllPdf, setDownloadForAllPdf] = useState(false);

  const { orderId, paymentIdDup } = useRouter().query;

  const compareWithPaymentId = paymentId || paymentIdDup;

  console.log(paymentId, "compareWithPaymentId");

  const transactionPopup = () => {
    setDownload(false);
    setCashTransactionPopup(true);
  };

  const exchangeToken = localStorage.getItem("exchangeToken");

  const AllPdfFun = () => {
    setAllCashPdfState(true);
    setDownloadForAllPdf(false);
  }

  return (
    <div>
      <div className="billTotal-main mt-3 ">
        <div className="flex" >
        <div className="">
          <button
            type="button"
            className="inline-flex mb-4 justify-center  rounded-md border border-transparent shadow-sm px-4 py-1 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
            onClick={() => AllPdfFun()}
          >
            All
          </button>
        </div>

        <h4 className="ml-80 mt-4 text-gray-600 font-bold">Transactions History</h4>
        </div>
        <div className="shadow overflow-hidden border-b border-gray-200 sm:rounded-lg">
          {apiSchemaData?.payments ? (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left font-bold  text-xs  text-gray-500 uppercase tracking-wider"
                  >
                    <h1>Sl NO</h1>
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
                    className="px-6 py-3 text-right font-bold  text-xs  text-gray-500 uppercase tracking-wider"
                  >
                    <h1>Actions</h1>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {apiSchemaData?.payments
                  ? apiSchemaData?.payments?.map((contest: any, idx: any) => (
                      <tr key={idx}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {idx + 1}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {contest?.paymentAmount / 100}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {contest?.paymentGateway} / {contest?.paymentMethod}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {contest?.paymentStatus}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <button
                            className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            onClick={() => {
                              setPaymentId(contest?.gatewayReferenceNo);
                              transactionPopup();
                            }}
                          >
                            Download
                          </button>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {/* print() */}
                          <a
                            onClick={() => {
                              setPaymentId(contest?.gatewayReferenceNo);
                            }}
                            href={`/print/cashPdf?orderId=${orderId}&authToken=${exchangeToken}&paymentIdDup=${contest?.gatewayReferenceNo}`}
                            target="_blank"
                            className="inline-flex items-center px-8 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            rel="noreferrer"
                          >
                            Print
                          </a>
                        </td>
                      </tr>
                    ))
                  : null}
              </tbody>
            </table>
          ) : (
            <p className="text-center font-bold py-2">No Transaction History</p>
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
    </div>

    //   </div>
  );
}

export default TransactionHistory;
