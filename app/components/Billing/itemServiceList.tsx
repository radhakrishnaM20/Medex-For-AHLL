import React from 'react'


function itemServiceList() {
    return(
    <div className="shadow m-auto overflow-hidden border-b border-gray-200 sm:rounded-lg w-full">
          <table className="w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
              <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  S.No
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Service Type
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Service Type sub-group
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  facility
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Item Details
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Item Specification
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Active
                </th>
                
                
              </tr>
            </thead>
            <tbody className="bg-white divide-y  divide-gray-200">
               
                    <tr >
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500"> 1</td>

                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500"> Service Type</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">                   Service Type sub-group
</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Facility-1 </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Item Details</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Specification </td>

                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">True </td>

                    </tr>
                  
                
            </tbody>
          </table>
        </div>

    )

}

export default itemServiceList;
