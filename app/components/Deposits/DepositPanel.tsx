const DepositPanel = () =>{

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
                          {/* <th
                                                    scope="col"
                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                >
                                                    Visit ID
                                                </th> */}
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
                          {/* <th
                            scope="col"
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            Service Group
                          </th>
                          <th
                            scope="col"
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            Service sub Group
                          </th> */}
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
                      {/* <tbody>
                        
                          <tr >
                            <>
                              <td className="px-6 py-4 text-sm font-medium text-gray-900">
                               
                              </td>
                         
                              <td className="px-6 py-4 text-sm font-medium text-gray-900">
                               
                              </td>
                              <td className="px-2 py-4 text-sm font-medium text-gray-900 whitespace-nowrap">
                               
                              </td>
                            
                              </td> 
                              <td className="px-6 py-4 text-sm font-medium text-gray-900">
                              
                              </td>
                              <td className="px-6 py-4 text-sm font-medium text-gray-900 text-center">
                                
                              </td>
    
                              
                              <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                                
                              </td>
    
                              <td className="px-6 py-4 text-sm font-medium text-cyan-500">
                                <button
                                  className="mr-2 text-indigo-600 "
                                 // onClick={(e) => routeHandler(OpenOrdersData)}
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-6 w-6"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d="M17 14v6m-3-3h6M6 10h2a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v2a2 2 0 002 2zm10 0h2a2 2 0 002-2V6a2 2 0 00-2-2h-2a2 2 0 00-2 2v2a2 2 0 002 2zM6 20h2a2 2 0 002-2v-2a2 2 0 00-2-2H6a2 2 0 00-2 2v2a2 2 0 002 2z"
                                    />
                                  </svg>
                                </button>
                              </td>
                            </>
                          </tr>
                        
                       
                          <tr>
                            {" "}
                            <td
                              className="px-6 py-4 text-sm font-medium text-500 text-center"
                              colSpan={6}
                            >
                              No Orders Found
                            </td>{" "}
                          </tr>
                       
                      </tbody> */}
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      );

}

export default DepositPanel