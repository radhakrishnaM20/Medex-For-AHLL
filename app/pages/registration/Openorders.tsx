import { NextPage } from "next";
import OPOrdersInfo from "../../services/OPordersinfo.service";
import React, { Fragment, useEffect, useState } from "react";
const Openorders: NextPage = () => {

    const [Orderslist, setOrderslist] = useState<any>([]);
    const appuserid = localStorage.getItem("appuserid");

    let openorders=0
    //code for getordersbypatient id
    const Ordersbyid = async () => {
        let data = {
            patientId: appuserid,
        };
        const ordersResult = await OPOrdersInfo.Getordersbyid(data);
        const idresult = ordersResult; //JSON.parse(JSON.stringify(appointmentListResult));
        //console.log(idresult.data.ahllOrder);
        setOrderslist(idresult.data.ahllOrder);
    };
    useEffect(() => {

        Ordersbyid();
    }, []);

    return (

        <>

            <div className="bg-white overflow-hidden">
                <div className="px-4 py-5 sm:px-6">       
                    <div className="flex justify-between item-center mb-3">
                    <h1 className="text-lg font-medium text-gray-900 mb-3">
                        Open Order's
                    </h1>

                    <button
                     type="button"                   
                     className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                   >
                   Place Order
                   </button>


                    </div>

                    <div className="-my-2 overflow-x-auto" style={{ maxHeight: "400px" }}>
                        <div className="inline-block min-w-full py-2 align-middle md:px-1">
                            <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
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
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Order Date / Time
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Description
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Amount
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Status
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                
                                        {Orderslist.map((item: any, idx: any) => (
                                                  
                                            <tr key={idx}>                                                

                                                {item?.status === "open" ?   
                                                ( openorders++, 
                                                    <>
                                                   
                                                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                        {idx + 1}
                                                    </td><td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                            {item?.orderId}
                                                        </td><td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                            {item?.orderDate}
                                                        </td><td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                            {item?.itemList?.[0].serviceType?.serviceTypeName}
                                                        </td><td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                            {item?.orderTotalPrice}
                                                        </td><td className="px-6 py-4 text-sm font-medium text-cyan-500">
                                                            {item?.status}
                                                    </td></>
                                                    
                                                )   : (
                                                    ""
                                                )
                                               
                                                }

                                            </tr>
                                        )
                                       
                                        )
                                        
                                        }
                                      
                                       {openorders===0 ? (<tr> <td colSpan={6} className="text-center">No Open Orders</td>  </tr>): ("")}
                                    </tbody>
                                </table>

                            </div>
                        </div>
                    </div>
                </div>
            </div>

        </>
    )

}
export default Openorders