import React from "react";
import ordersService from "../../services/orders.service";
import { useEffect } from "react";

export const MapTemplates = () => {

    useEffect(() => {

    },[])

  return (
    <div>
      <div className="-my-2 sm:-mx-6 lg:-mx-8 pb-12 ">
        <div className="py-2 align-middle sm:px-6 lg:px-8">
          <div className="overflow-x-auto max-h-[42rem] border-b border-gray-200 sm:rounded-lg shadow-lg">
            <table className="w-full p-2 m-1 divide-gray-200">
              <thead className="w-full bg-gray-100">
                <tr className="">
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    S.No
                  </th>

                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Template Name
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Date
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    UHID
                  </th>
                 
                  <th
                    colSpan={3}
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
