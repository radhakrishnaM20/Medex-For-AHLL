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
      <div className="w-52">
        <table className="w-full divide-y  divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider flex"
              >
                S.No
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Transaction Id
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Transaction Type
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Transaction Amount
              </th>


            </tr>
          </thead>
          <tbody className="bg-white divide-y  divide-gray-200">
            {transactions ? transactions.map((contest: any, idx: any) => {
              return (
                <tr key={idx}>
                  <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                    {idx + 1}
                  </td>
                  <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                    {contest?.depositHistoryId}
                  </td>
                  <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                  {contest?.transactionType}
                  </td>
                  <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">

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
