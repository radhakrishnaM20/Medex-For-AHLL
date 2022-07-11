import React, { useEffect} from 'react'
import {useState} from "react"
import itemService from "../../services/content.service";
import Router from "next/router";


function ItemServiceList() {
  const [serviceData, setServiceData] = useState([]);

  const getData = async () => {
    try {
      const GettingAxios = await itemService.getItemService();
      setServiceData(GettingAxios.data?.serviceItem);

    } catch (error: any) {
      console.log(error.message);
    }
  };

  useEffect(() => {
    getData()
  }, [])


  console.log(serviceData, `serviceDate`)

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
                
                
                
              </tr>
            </thead>
            <tbody className="bg-white divide-y  divide-gray-200">
              {serviceData?
              serviceData.map((item:any, idx:any) =>(
                <tr key={idx} >
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500"> {idx + 1} </td>

                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500"> {item?.serviceGroup?.serviceGroupName}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">  {item?.serviceSubGroup?.serviceSubGroupName}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item?.facility?.facilityName}</td>
                
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item?.itemDetails?.itemDetailsName}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item?.itemDetails?.itemDetailsSpecification}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.active}</td>
                <td
                            className="px-6 py-4 whitespace-nowrap text-sm text-gray-500"
                            onClick={() => {
                              console.log("Data Query", item?.itemId);
                              Router.push({
                                pathname: "/editItemService",
                                query: {itemId: item?.itemId
                                  
                                }
                              });
                            }}
                          >
                            <a
                              href="#"
                              className="text-indigo-600 hover:text-indigo-900"
                            >
                              Edit
                            </a>
                          </td>
                          <td
                            className="px-6 py-4 whitespace-nowrap text-sm text-gray-500"
                            onClick={() => {
                              Router.push({
                                pathname: "/viewItemService",
                              });
                            }}
                          >
                            <a
                              className="text-indigo-600 hover:text-indigo-900"
                              href="#"
                            >
                              View
                            </a>
                          </td>


                </tr>
              )) : ""}
                

                    
                  
                
            </tbody>
          </table>
        </div>

    )

}

export default ItemServiceList;
