import { useEffect, useState } from "react";
import depositservice from "../../services/deposit.service";
import creditNoteService from "../../services/creditNote.service";
import { useAppSelector } from "../../redux/hooks";
import { dateNew } from "../Billing/ReUsableFunctions";
import moment from "moment";

function ViewDepositTransactions({ depositId }: any) {
  const [transactions, setTransactions] = useState([]);
  const [previousDepositAmount, setPreviousDepositAmount] = useState();
  const [creditNote, setCreditNote] = useState<any>([]);

  const deposit = async () => {
    const obj = await depositservice
      .depositHistoryByDepositId(depositId)
      .then((res) => {
        setTransactions(res?.data?.depositData);
        console.log(res?.data?.depositData, "res?.data?.depositData")
        setPreviousDepositAmount(
          res?.data?.depositData?.[1]?.depositBalanceAfter
            ? res?.data?.depositData?.[1]?.depositBalanceAfter
            : ""
        );
      });
  };
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const getCreditNoteByDepositId = async () => {
    creditNoteService
      .creditnoteByDepositId(
        depositId
      )
      .then((response) => {
        console.log("response", response)
        setCreditNote(response?.data?.CreditNote[0]);
      });
  };
  useEffect(() => {
    getCreditNoteByDepositId();
    deposit();
  }, [depositId]);

  const getTransactionAmount = (paymentObject: any) => {
    const transactionAmount = paymentObject?.reduce((acc: any, items: any) => {
      return Number(acc) + Number(items?.paymentAmount / 100);
    }, 0);

    return isFloat(transactionAmount)
      ? Number(transactionAmount).toFixed(2)
      : transactionAmount + ".00";
  };

  console.log(transactions, "transactions");
  return (
    <div>
      <div className="-m-6 max-w-full">
        <table className="divide-y divide-gray-200">
          <thead className="bg-gray-100">
            <tr>
              <th
                scope="col"
                className="font-bold px-3 py-3 text-center text-[12px] text-gray-500 uppercase tracking-wider"
              >
                S.No
              </th>
              <th
                scope="col"
                className="font-bold px-6 py-3 text-center text-[12px] text-gray-500 uppercase tracking-wider"
              >
                Deposit Id/Order Id
              </th>
              <th
                scope="col"
                className="font-bold px-6 py-3 text-center text-[12px] text-gray-500 uppercase tracking-wider"
              >
                Transaction Amount
              </th>
              <th
                scope="col"
                className="font-bold px-6 py-3 text-center text-[12px] text-gray-500 uppercase tracking-wider"
              >
                Transaction Date
              </th>
              <th
                scope="col"
                className="font-bold px-3 py-3 text-center text-[12px] text-gray-500 uppercase tracking-wider"
              >
                Payment Method
              </th>

              <th
                scope="col"
                className="font-bold px-6 py-3 text-center text-[12px] text-gray-500 uppercase tracking-wider"
              >
                Transaction Type
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y text-center divide-gray-200">
            {/* {creditNote
              ? creditNote?.refundedInfo?.map((contest: any, idx: any) => {
                return (
                  <tr key={idx + 1}>
                    <td className="px-3 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                      {idx + 1}
                    </td>

                    <td className="px-3 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                      Receipt.No - {contest?.transactionDisplayId}
                    </td>

                    <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                      {isFloat(
                        contest?.refundedAmount
                      )
                        ? Number(
                          contest?.refundedAmount
                        ).toFixed(2)
                        : contest?.refundedAmount + ".00"
                      } / {isFloat(
                        creditNote?.creditAmount
                      )
                        ? Number(
                          creditNote?.creditAmount
                        ).toFixed(2)
                        : creditNote?.creditAmount + ".00"
                      }
                    </td>
                    <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                    {dateNew(contest?.transactionDate)
                            ? moment
                              .unix(contest?.transactionDate)
                              .format(" MMM Do, YYYY, h:mm A")
                            : "--"}
                    </td>
                    <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                      {contest?.refundedMode}
                    </td>
                    <td
                      className="m-4 inline-flex items-center px-6 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:red-indigo-500"
                    >
                      Debit
                    </td>
                  </tr>
                );
              })
              : null} */}
            {creditNote
              ? creditNote?.refundedInfo
                ?.slice()
                .sort((a:any, b:any) => {
                  const dateA = new Date(a?.transactionDate || 0);
                  const dateB = new Date(b?.transactionDate || 0);
                  return dateB.getTime() - dateA.getTime();
                })
                .map((contest:any, idx:any) => (
                  <tr key={idx + 1}>
                    <td className="px-3 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                      {idx + 1}
                    </td>

                    <td className="px-3 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                      Receipt.No - {contest?.transactionDisplayId}
                    </td>

                    <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                      {isFloat(contest?.refundedAmount)
                        ? Number(contest?.refundedAmount).toFixed(2)
                        : contest?.refundedAmount + ".00"} /{" "}
                      {isFloat(creditNote?.creditAmount)
                        ? Number(creditNote?.creditAmount).toFixed(2)
                        : creditNote?.creditAmount + ".00"}
                    </td>

                    <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                      {dateNew(contest?.transactionDate)
                        ? moment
                          .unix(contest?.transactionDate)
                          .format("MMM Do, YYYY, h:mm A")
                        : "--"}
                    </td>

                    <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                      {contest?.refundedMode}
                    </td>

                    <td className="m-4 inline-flex items-center px-6 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:red-indigo-500">
                      Debit
                    </td>
                  </tr>
                ))
              : null}
            {transactions
              ? transactions?.map((contest: any, idx: any) => {
                if (contest?.payments?.length > 0) {
                  return contest?.payments?.map(
                    (objPay: any, idxPay: any) => {
                      return (
                        <tr key={idxPay + idx + (creditNote?.refundedInfo ? creditNote?.refundedInfo?.length : 0) + 1}>
                          <td className="px-3 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            {idxPay + idx + (creditNote?.refundedInfo ? creditNote?.refundedInfo?.length : 0) + 1}
                          </td>

                          <td className="px-3 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            Deposit Id - {contest?.depositDisplayId}
                          </td>

                          <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            {contest?.transactionType == "credit" ? (
                              <div> {isFloat(objPay?.paymentAmount / 100) ? Number(objPay?.paymentAmount / 100)?.toFixed(2) : Number(objPay?.paymentAmount / 100) + ".00"}</div>
                            ) : (
                              <div>
                                {isFloat(
                                  contest?.depositBalanceBefore -
                                  contest?.depositBalanceAfter
                                )
                                  ? Number(
                                    contest?.depositBalanceBefore -
                                    contest?.depositBalanceAfter
                                  ).toFixed(2)
                                  : contest?.depositBalanceBefore -
                                  contest?.depositBalanceAfter +
                                  ".00"}
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                            {dateNew(contest?.metaInfo?.updatedAt)
                              ? moment
                                .unix(contest?.metaInfo?.updatedAt)
                                .format(" MMM Do, YYYY, h:mm A")
                              : "--"}
                          </td>
                          <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                            {objPay?.paymentMethod}
                          </td>

                          <td
                            className={
                              contest?.transactionType === "credit"
                                ? "m-4 inline-flex items-center px-6 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:green-indigo-500"
                                : contest?.transactionType === "debit"
                                  ? "m-4 inline-flex items-center px-6 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:red-indigo-500"
                                  : "m-4 inline-flex items-center px-6 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-white bg-yellow-600 hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:yellow-indigo-500"
                            }
                          >
                            {contest?.transactionType}
                          </td>
                        </tr>
                      );
                    }
                  );
                } else {
                  return (
                    <tr key={idx + (creditNote?.refundedInfo ? creditNote?.refundedInfo?.length : 0)}>
                      <td className="px-3 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                        {idx + (creditNote?.refundedInfo ? creditNote?.refundedInfo?.length : 0) + 1}
                      </td>

                      <td className="px-3 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                        Order Id - {contest?.orderDisplayId}
                      </td>

                      <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                        {contest?.transactionType == "credit" ? (
                          <div>
                            {" "}
                            {getTransactionAmount(contest?.payments)}
                          </div>
                        ) : (
                          <div>
                            {isFloat(
                              contest?.depositBalanceBefore -
                              contest?.depositBalanceAfter
                            )
                              ? Number(
                                contest?.depositBalanceBefore -
                                contest?.depositBalanceAfter
                              ).toFixed(2)
                              : contest?.depositBalanceBefore -
                              contest?.depositBalanceAfter +
                              ".00"}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">

                      </td>
                      <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                        Debited from deposit
                      </td>
                      <td
                        className={
                          contest?.transactionType === "credit"
                            ? "m-4 inline-flex items-center px-6 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:green-indigo-500"
                            : contest?.transactionType === "debit"
                              ? "m-4 inline-flex items-center px-6 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:red-indigo-500"
                              : "m-4 inline-flex items-center px-6 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-white bg-yellow-600 hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:yellow-indigo-500"
                        }
                      >
                        {contest?.transactionType}
                      </td>
                    </tr>
                  );
                }
              })
              : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ViewDepositTransactions;

function isFloat(num: number) {
  return typeof num === "number" && !Number.isInteger(num);
}
