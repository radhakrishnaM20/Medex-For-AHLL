//@ts-nocheck
import React, { useEffect, useState } from "react";
import Loader from "../Billing/Loader";


function AppointmentPanel(medexUID: any) {
  

  return (
    <>
   
      <div className="overflow-hidden">
        <div className="px-2 py-5 sm:px-3">
          <div className="-my-2 overflow-x-auto" style={{ maxHeight: "800px" }}>
            <div className="inline-block min-w-full py-2 align-middle md:px-1">
              <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-white">
                    <tr>
                      <th
                        scope="col"
                        className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Sno
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Deposit ID
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Service Name
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider "
                      >
                        Customer Name
                      </th>

                      {/* <th
                        scope="col"
                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Mobile Number
                      </th> */}

                      <th
                        scope="col"
                        className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Amount
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Deposited Amount
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Quantity
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Services Used
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Deposit Status
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Deposit
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Create Order
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    
                
                  
           
             
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    
    </>
  );
}

export default AppointmentPanel;
