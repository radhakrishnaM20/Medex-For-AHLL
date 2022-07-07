import React from "react";

function TransactionHistory({ apiSchemaData }: any) {
  console.log(apiSchemaData, "transaction info in transaction history");
  return (
    <div>
      <div className="billTotal-main mt-3 ">
        <h4 className="mr-4 text-gray-600 font-bold">Transactions History</h4>
        {/* <div className="billTotal-main__child border p-6">
          <div className="grid grid-cols-12 gap-x-6 gap-y-6"> */}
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
                    <h1>Bill Paid</h1>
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
                          {contest?.paymentMode}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {contest?.paymentStatus}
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
