import { useEffect, useState } from "react";
import depositservice from "../../services/deposit.service";


function ViewDepositTransactions({ depositId }: any) {
  const [transactions, setTransactions] = useState([])

  const deposit = async () => {
    const obj = await depositservice.depositHistoryByDepositId(depositId).then((res) => { setTransactions(res?.data?.depositData); console.log(res?.data?.depositData,`ViewDepositTransactions`) })


  }
  useEffect(() => {
    deposit()
  }, [depositId])


 
  return (
    <div>
      <div className="w-96">
        <table className="w-96 divide-y  divide-gray-200">
          <thead className="bg-gray-50 w-96">
            <tr>
              <th
                scope="col"
                className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider "
              >
                S.No
              </th>
              <th
                scope="col"
                className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Transaction Id
              </th>
              <th
                scope="col"
                className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Transaction Type
              </th>
              <th
                scope="col"
                className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Transaction Amount
              </th>


            </tr>
          </thead>
          <tbody className="bg-white divide-y text-center w-96 divide-gray-200">
            {transactions ? transactions.map((contest: any, idx: any) => {
              return (
                <tr key={idx}>
                  <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                    {idx + 1}
                  </td>
                  <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                    {contest?.depositHistoryId}
                  </td>

                  <td className={contest?.transactionType === "credit"
                                  ? "m-4 inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:green-indigo-500"
                                  : contest?.transactionType === "debit"
                                  ? "m-4 inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:red-indigo-500"
                                  :"m-4 inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-white bg-yellow-600 hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:yellow-indigo-500"
                              }>
                  {contest?.transactionType}
                  </td>


                  <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                    {contest?.depositBalanceAfter - (contest?.depositBalanceBefore)}
                 
                  </td>
                </tr>
              )
            })
              : null}

          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ViewDepositTransactions;
