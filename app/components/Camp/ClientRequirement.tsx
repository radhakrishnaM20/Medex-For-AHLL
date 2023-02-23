import React from "react";
import { useState } from "react";

function ClientRequirement({
  getClientRequirement,
  setGetClientRequirement,
}: any) {
  const [clientRequirementData, setClientRequirementData] = useState<any>({
    clientRequirement: "",
    quantity: 0,
    cost: 0,
  });

  const addDataToTable = () => {
    getClientRequirement.push({ ...clientRequirementData });
    setGetClientRequirement(getClientRequirement);

    let tempManPower = {
      manPower: "",
      quantity: 0,
      cost: 0,
    };

    setClientRequirementData(tempManPower);
  };

  const clientRequirementArr = [
    {value:"Dust Bins- small"},
    {value:"DustBins-Big"},
    {value:"Refrigerator"},
    {value:"Chairs"},
    {value:"Tables"},
    {value:"Beds"},
    {value:"Water dispenser"},
    {value:"24 Amps socket(X-ray &USG)"},
    {value:"One time entry pass"},
    {value:"WiFi access"},
    {value:"HK Manpower"},
    {value:"Supervisons/ Co-ordinators"},
    {value:"Breakfast"},
    {value:"Lunch"},
    {value:"Refreshments(11 AM & 4 PM )"},
    {value:"24 AMPS(X-RAY & USG)"},
    {value:"Transportation"},
  ];

  const deleteFromTable=(item:any,idx:any)=>{
    setClientRequirementData(clientRequirementData.filter((v:any, i:any) => i !== idx));
  }
  
  return (
    <div>
      <div>
        <div className="bg-shadow-md bg-green-900 text-white p-2  text-center font-bold">
          Client Requirement
        </div>
        <div className="mt-4">
          <div className="flex flex-wrap -mx-3 mb-6">
            <div className="w-full md:w-1/4 px-3 mb-6 md:mb-0">
              <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                Client Requirement
              </label>
              <div className="relative">
                <select
                  className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                  id="grid-state"
                  onChange={(e: any) =>
                    (clientRequirementData.clientRequirement = e.target.value)
                  }
                >
                  <option value="Select" hidden>Select</option>
                  {clientRequirementArr?.map((list: any, idx: any) => (
                    <option key={idx} value={list.value}>
                      {list.value}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                  <svg
                    className="fill-current h-4 w-4"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                  </svg>
                </div>
              </div>
            </div>
            <div className="w-full md:w-1/4 px-3">
              <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                Quantity
              </label>
              <input
                className="appearance-none block w-full bg-gray-200 text-gray-700 border border-gray-200 rounded py-3 px-4 leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                id="grid-last-name"
                type="text"
                onChange={(e) =>
                  (clientRequirementData.quantity = e.target.value)
                }
              />
            </div>
            <div className="w-full md:w-1/4 px-3">
              <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                Cost
              </label>
              <input
                className="appearance-none block w-full bg-gray-200 text-gray-700 border border-gray-200 rounded py-3 px-4 leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                id="grid-last-name"
                type="text"
                onChange={(e) => (clientRequirementData.cost = e.target.value)}
                placeholder="0"
              />
            </div>
            <div className="w-full md:w-1/4 px-3">
              <button
                type="button"
                className="text-blue-700 ml-16 mt-7 hover:text-white border border-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center mr-2 mb-2 dark:border-blue-500 dark:text-blue-500 dark:hover:text-white dark:hover:bg-blue-600 dark:focus:ring-blue-800"
                onClick={() => addDataToTable()}
                placeholder="0"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      </div>
      {getClientRequirement?.length ? (
        <div>
          <div className="flex flex-col">
            <div className="overflow-x-auto sm:-mx-6 lg:-mx-8">
              <div className="py-4 inline-block min-w-full sm:px-6 lg:px-8">
                <div className="overflow-hidden">
                  <table className="min-w-full text-center">
                    <thead className="border-b bg-gray-800">
                      <tr>
                        <th
                          scope="col"
                          className="text-sm font-medium text-white px-6 py-4"
                        >
                          Sr No.
                        </th>
                        <th
                          scope="col"
                          className="text-sm font-medium text-white px-6 py-4"
                        >
                          Manpower Id
                        </th>
                        <th
                          scope="col"
                          className="text-sm font-medium text-white px-6 py-4"
                        >
                          Manpower
                        </th>
                        <th
                          scope="col"
                          className="text-sm font-medium text-white px-6 py-4"
                        >
                          Quantity
                        </th>
                        <th
                          scope="col"
                          className="text-sm font-medium text-white px-6 py-4"
                        >
                          cost
                        </th>
                        <th
                          scope="col"
                          className="text-sm font-medium text-white px-6 py-4"
                        >
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {console.log(getClientRequirement, "table data in map")}
                      {getClientRequirement?.map((item: any, idx: any) => (
                        <tr className="bg-white border-b">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {idx + 1}
                          </td>
                          <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                            id
                          </td>
                          <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                            {item.clientRequirement}
                          </td>
                          <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                            {item.quantity}
                          </td>
                          <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                            {item.cost}
                          </td>
                          <td className="text-sm text-gray-900 text-center  font-light px-6 py-4 whitespace-nowrap">
                            <div
                              className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                              data-tip="Delete"
                            >
                              <button onClick={()=>deleteFromTable(item,idx)} type="button">
                                <a href="#">
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-6 w-6 fill-error"
                                    viewBox="0 0 20 20"
                                  >
                                    <path
                                      fillRule="evenodd"
                                      d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                                      clipRule="evenodd"
                                    />
                                  </svg>
                                </a>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default ClientRequirement;
