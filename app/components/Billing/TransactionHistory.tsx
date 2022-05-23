import React from "react";

function TransactionHistory() {
  return (
    <div>
      <div className="billTotal-main mt-3 ">
        <h4 className="mr-4 text-gray-600 font-bold">Transactions History</h4>
        {/* <div className="billTotal-main__child border p-6">
          <div className="grid grid-cols-12 gap-x-6 gap-y-6"> */}
        <div className="shadow overflow-hidden border-b border-gray-200 sm:rounded-lg">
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
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {1}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  2000
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  UPI
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  Success
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {2}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  5000
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  Net Banking
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  Processing
                </td>
              </tr>
            </tbody>
          </table>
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
