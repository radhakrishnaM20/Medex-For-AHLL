import React, { useState, useEffect } from "react";
import patientDepositService from "../../services/patientDeposit.service";
import { useRouter } from "next/router";
import { dateNew } from "./ReUsableFunctions";
import { Printer } from "heroicons-react";

const PatientDepositHistory = ({ appUserId }: any) => {
  const [patientDepositHistory, setPatientDepositHistory] = useState([]);
  const [filterData, setFilterData] = useState([]);
  const [patientDepsoitHistoryID, setPatientDepsoitHistoryID] = useState<any>();
  const [transationTypeFilter, setTransationTypeFilter] = useState([]);

  const customerId = appUserId;
  const router = useRouter();

  console.log(router?.query?.appUserId, "hfdghj");
  const patientDepsoitHistoryId = localStorage.getItem("patientDepsoitHistoryId");


  const getHistory = async () => {
    const patientDepositHistoryData =
      await patientDepositService.getPatientDepositHistoryByAppUserId(
        customerId ? customerId : router?.query?.appUserId
      );
    setPatientDepositHistory(patientDepositHistoryData?.data?.getHistory);
    setTransationTypeFilter(patientDepositHistoryData?.data?.getHistory);
    setFilterData(patientDepositHistoryData?.data?.getHistory);
    console.log("patientDepositHistoryData", patientDepositHistoryData);
  };

  // const filterHandler = (e: any) => {
  //     const usingFuse = new Fuse(
  //         patientDepositHistory,
  //         {
  //             keys: [
  //                 "customerInfo.fullName",
  //                 "customerInfo.phone",
  //                 "customerInfo.email"
  //             ],
  //             includeScore: false,
  //         }
  //     );
  //     const results: any = usingFuse.search(e.target.value).map((items: any) => items?.item);
  //     setPatientDepositHistory(results);
  //     if (!results.length) {
  //         setPatientDepositHistory(filterData)
  //     }
  // };

  const transationCheckHandler = (e: any) => {
    setPatientDepositHistory([]);
    const dataByStatus = transationTypeFilter?.filter(
      (wallets: any) => wallets?.transactionType === e.target.value
    );
    setPatientDepositHistory(dataByStatus);
    if (e.target.value === "allData") {
      setPatientDepositHistory(transationTypeFilter);
    }
  };
  useEffect(() => {
    getHistory();
  }, []);

  const DepositPrintFun = () => {
    window.open(`/print/depositPrintPdf?patientDepsoitHistoryId=${patientDepsoitHistoryId}`)
  }

  return (
    <>
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="mt-2 flex flex-col">
          <div className="flex mb-2 justify-start">
            <div className="mt-1 grid grid-cols-3 gap-3">
              <div className="mb-1 ml-2 mt-2 font-bold">
                {" "}
                Transaction History:{" "}
              </div>
              <select
                className="focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md"
                name="paymentType"
                id="paymentType"
                onChange={(e) => transationCheckHandler(e)}
              >
                <option value="allData">Select Transaction Type</option>
                <option value="credit">Credit</option>
                <option value="debit">Debit</option>
              </select>
            </div>
          </div>

          <div className="-mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
            <div className="inline-block min-w-full py-2 align-middle md:px-4">
              <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-md mb-2">
                <table className="min-w-full divide-y divide-gray-300">
                  <thead className="bg-gray-50">
                    <tr>
                      <th
                        scope="col"
                        className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                      >
                        Bill/Deposit No.
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                      >
                        Date
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                      >
                        Payment Mode
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                      >
                        Open Balance
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                      >
                        Refund Reason
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                      >
                        Transaction Type
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                      >
                        Debit
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                      >
                        Balance
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                      >
                        Deposit Type
                      </th>

                      <th
                        scope="col"
                        className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                      >
                        Print
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {patientDepositHistory?.length ? (
                      patientDepositHistory.map((history: any, idx: any) => (
                        <tr key={idx}>
                          <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                            {history?.transactionTypeReceiptNo}
                          </td>
                          <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                            {dateNew(history?.createdAt)}
                          </td>
                          <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                            {history?.refundReason ? history?.refundReason : "--"}
                          </td>
                          <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                            <p
                              className={`${history?.transactionType === "credit" ||
                                  history?.transactionType === "patientDeposit"
                                  ? "text-center flex-shrink-0 px-2 py-0.5 text-green-800 text-sm font-medium bg-green-100 rounded-full"
                                  : "text-center flex-shrink-0 px-2 py-0.5 text-red-800 text-sm font-medium bg-red-100 rounded-full"
                                }`}
                            >
                              {history?.transactionType === "credit" ||
                                history?.transactionType === "patientDeposit"
                                ? "Credited"
                                : "Debited"}
                            </p>
                          </td>
                          <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                            {(isFloat(history?.patientDepsoitBalanceBefore / 100)
                              ? history?.patientDepsoitBalanceBefore / 100 / 100
                              : history?.patientDepsoitBalanceBefore / 100 + '.00')}
                          </td>
                          <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 ">
                            {(history?.transactionType === "credit" ||
                              history?.transactionType === "patientDeposit") ? (isFloat(history?.transactionAmount / 100)
                                ? history?.transactionAmount / 100 / 100
                                : history?.transactionAmount / 100 + '.00') : '0.00'}
                          </td>
                          <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                            {history?.transactionType === "debit" ? (isFloat(history?.transactionAmount / 100)
                              ? history?.transactionAmount / 100 / 100
                              : history?.transactionAmount / 100 + '.00') : '0.00'}
                            {/* {history?.transactionType === "credit" ||
                            history?.transactionType === "wallet"
                              ? history?.patientDepsoitBalanceBefore / 100 +
                                history?.transactionAmount / 100
                              : history?.patientDepsoitBalanceBefore / 100 -
                                history?.transactionAmount / 100} */}
                          </td>
                          <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                            {history?.transactionType === "debit" ? 
                               ((history?.patientDepsoitBalanceBefore / 100)-(history?.transactionAmount / 100) + '.00') : (((history?.patientDepsoitBalanceBefore / 100) + (history?.transactionAmount / 100)) + '.00')}
                          </td>
                          <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">

                          </td>
                          <td className="whitespace-nowrap cursor-pointer hover:text-black relative before:z-10 before:absolute before:left-4/5 before:-top-2 before:w-max before:max-w-xs before:-translate-x-4/5 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/4 after:-top-3 after:h-0 after:w-0 after:-translate-x-4/5 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible px-3 py-4 text-sm text-gray-500"
                            data-tip="Receipt"
                          >
                            <Printer type="submit"
                              onClick={() => {
                                DepositPrintFun(),
                                  localStorage.setItem(
                                    "patientDepsoitHistoryId",
                                    history?.patientDepsoitHistoryId
                                  );
                              }}
                            ></Printer>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <div className="flex justify-content textcenter p-10">
                        <p>No Data Found</p>
                      </div>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
export default PatientDepositHistory;
function isFloat(num: number) {
  return typeof num === "number" && !Number.isInteger(num)
}
