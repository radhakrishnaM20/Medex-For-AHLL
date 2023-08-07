import { useEffect, useState } from "react";
import depositservice from "../../services/deposit.service";

function ViewDepositTransactions({ depositId }: any) {
  const [transactions, setTransactions] = useState([]);
  const [previousDepositAmount, setPreviousDepositAmount] = useState();

  const deposit = async () => {
    const obj = await depositservice
      .depositHistoryByDepositId(depositId)
      .then((res) => {
        setTransactions(res?.data?.depositData);
        console.log(
          res?.data?.depositData?.[1]?.depositBalanceAfter
            ? res?.data?.depositData?.[1]?.depositBalanceAfter
            : "",
          `ViewDepositTransactions`
        );
        setPreviousDepositAmount(
          res?.data?.depositData?.[1]?.depositBalanceAfter
            ? res?.data?.depositData?.[1]?.depositBalanceAfter
            : ""
        );
      });
  };
  useEffect(() => {
    deposit();
  }, [depositId]);

  const previousBalance = () => {
    console.log(transactions, "tranccc");
  };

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
            {transactions
              ? transactions.map((contest: any, idx: any) => {
                  {
                    console.log(contest, "transaction details");
                  }
                  return (
                    <tr key={idx}>
                      <td className="px-3 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                        {idx + 1}
                      </td>
                      {contest?.orderId ? (
                        <td className="px-3 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                          Order Id - {contest?.orderDisplayId}
                        </td>
                      ) : (
                        <td className="px-3 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                          Deposit Id - {contest?.depositDisplayId}
                        </td>
                      )}

                      <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                        {contest?.transactionType == "credit" ? (
                          <div>{contest?.depositBalanceAfter}</div>
                        ) : (
                          <div>
                            {contest?.depositBalanceBefore -
                              contest?.depositBalanceAfter}
                          </div>
                        )}
                      </td>

                      {contest?.payments?.[0]?.paymentMethod ? (
                        <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                          {contest?.payments?.[0]?.paymentMethod}
                        </td>
                      ) : (
                        <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                          Debited from deposit
                        </td>
                      )}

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
                })
              : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ViewDepositTransactions;
