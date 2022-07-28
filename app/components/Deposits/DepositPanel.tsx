import React, { useEffect, useState } from "react";
import depositservice from "../../services/deposit.service";

function DepositPanel (mobileNumber:any) {
  console.log(mobileNumber.mobileNumber,`mobileNumber`)
const [depositPanel, setDepositPanel] = useState();
  const DepositsByPhoneNumber = async () => {
    const getDepositsByPhoneNumber: any = await depositservice.getDepositsByPhoneNumber(mobileNumber.mobileNumber);
    setDepositPanel(getDepositsByPhoneNumber?.data?.depositData);
    console.log(getDepositsByPhoneNumber, "getting deposit data by phone number");
  };

  
  useEffect(() => {
    DepositsByPhoneNumber();
  }, []);


  return (
    <>
      <div className="overflow-hidden">
        <div className="px-2 py-5 sm:px-3">
          <div className="-my-2 overflow-x-auto" style={{ maxHeight: "400px" }}>
            <div className="inline-block min-w-full py-2 align-middle md:px-1">
              <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-white">
                    <tr>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Sno
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Order ID
                      </th>
                      <th
                        scope="col"
                        className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                      >
                        Date / Time
                      </th>

                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Amount (in Rs.)
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Order Type
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Status
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    <tr>
                      <td className="px-6 py-4  text-center whitespace-nowrap text-sm text-gray-500"></td>
                      <td className="whitespace-nowrap  text-center px-3 py-4 text-sm text-gray-500"></td>
                      <td className="whitespace-nowrap  text-center px-3 py-4 text-sm text-gray-500"></td>
                      <td className="whitespace-nowrap  text-center px-3 py-4 text-sm text-gray-500"></td>
                      <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500"></td>
                      <td className="whitespace-nowrap  text-center  px-3 py-4 text-sm text-gray-500"></td>
                      <td className="whitespace-nowrap  text-center  px-3 py-4 text-sm text-gray-500"></td>
                    </tr>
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

export default DepositPanel;
