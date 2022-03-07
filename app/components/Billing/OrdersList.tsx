import axios from "axios";
import Link from "next/link";
// import { env } from "process";
import Router from "next/router";
import { ArrowNarrowLeftIcon, ArrowNarrowRightIcon } from '@heroicons/react/solid'

import { Fragment, useEffect, useState } from "react";

const OrdersList = () => {
    const [gettingData, setGettingData] = useState<any>([]);
    const getData = async () => {
        try {
            const GettingAxios = await axios.get("https://payments.play.medeintegra.dev/orders/ahll/getOrder")
                .then((response) => {
                    const responseData = JSON.parse(JSON.stringify(response.data));
                    console.log(responseData);
                    console.log(responseData.ahllOrder);
                    setGettingData(responseData.ahllOrder);
                });
        } catch (error: any) {
            console.log(error.message);
        }
    };
    useEffect(() => {
        getData();
    }, [setGettingData]);
    
    return (
        <>
            <div className="flex flex-col min-w-full mt-4">
                <div className="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
                    <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
                        <div className="shadow overflow-hidden border-b border-gray-200 sm:rounded-lg">
                            <table className="min-w-full divide-y divide-gray-200">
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
                                            OrderId
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                        >
                                            OrderDate
                                        </th>


                                        <th
                                            scope="col"
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                        >
                                            OrderPrice
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                        >
                                            DiscountAmount
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                        >
                                            Status
                                        </th>

                                        <th
                                            colSpan={2}
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                        >
                                            <Link href='../billing/AllComponentViewPage'><a className="inline-flex justify-center py-1  px-3 border border-transparent shadow-sm text-sm font-small rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"> Add Item </a></Link>
                                        </th>
                                        <th></th>

                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {
                                        gettingData ? gettingData.map((contest: any, idx: any) => (
                                            <tr key={idx}>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{idx + 1}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{contest?.orderId}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{contest?.orderDate}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{contest?.orderPrice}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{contest?.discountAmount}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{contest?.status}</td>
                                                <td
                                                    className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"
                                                    onClick={() => {
                                                        Router.push({
                                                            pathname: "/billing/editbills",
                                                            query: { orderId: contest?.orderId },
                                                        });
                                                    }}
                                                >
                                                    <a href="#" className="text-indigo-600 hover:text-indigo-900">
                                                        Edit
                                                    </a>
                                                </td>
                                                <td
                                                    className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"
                                                    onClick={() => {
                                                        Router.push({
                                                            pathname: "/billing/viewBills",
                                                            query: { orderId: contest?.orderId },
                                                        });
                                                    }}
                                                >
                                                    <a href="#" className="text-indigo-600 hover:text-indigo-900">
                                                        View
                                                    </a>
                                                </td>
                                            </tr>

                                        )

                                        ) : null
                                    }
                                </tbody>

                            </table>

                            

                        </div>
                        
                    </div>
                </div>
            </div>
        </>
    );
};


export default OrdersList;
