import { NextPage } from "next";
import OPOrdersInfo from "../../services/OPordersinfo.service";
import moment from "moment";
import React, { Fragment, useEffect, useState } from "react";
import Router, { useRouter } from "next/router";
import { MedexOrderStatus } from "../../models/MedexOrder";
const ClosedOrders: NextPage = () => {
    const [Orderslist, setOrderslist] = useState<any>([]);
    let closedorders = 0
    //code for getting orders data based on patient id
    const Ordersbyid = async () => {
        let data = {
            patientId: localStorage.getItem("appuserid"),
            facilityId: localStorage.getItem("facilityId"),
        };
        const ordersResult = await OPOrdersInfo.Getordersbyid(data);
        // setOrderslist(ordersResult.data.ahllOrder);
        setOrderslist(ordersResult.data.ahllPaymentsV2);
    };
    useEffect(() => {
        Ordersbyid();
    }, []);
    const showVisitDetails = async (visitId: any) => {
        Router.push("../billing/AllComponentViewPage?orderId=" + visitId);
    }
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
                                                Visit ID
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
                                                Date / Time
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
                                        {Orderslist?.map((ClosedOrdersData: any, idx: any) => (
                                            <tr key={idx}>
                                                {ClosedOrdersData?.status === MedexOrderStatus.CLOSED ?
                                                    (closedorders++,
                                                        <>
                                                            <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                                {idx + 1}
                                                            </td>
                                                            <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                                {ClosedOrdersData?.visitId}
                                                            </td>
                                                            <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                                {ClosedOrdersData?.paymentsv2Id}
                                                            </td><td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                                {moment(new Date(ClosedOrdersData?.paymentsv2Date * 1000)).utc(true).format("YYYY-MM-DD hh:mm:ss")}
                                                            </td><td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                                {ClosedOrdersData?.itemList?.[0].serviceType?.serviceTypeName}
                                                            </td><td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                                {ClosedOrdersData?.paymentsv2TotalPrice}
                                                            </td>
                                                            <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                                {ClosedOrdersData?.status}
                                                            </td>
                                                        </>
                                                    ) : (
                                                        ""
                                                    )
                                                }
                                            </tr>
                                        )
                                        )
                                        }
                                        {closedorders === 0 ? (<tr> <td className="px-6 py-4 text-sm font-medium text-500 text-center" colSpan={6}>No Closed Orders Found</td>  </tr>) : ("")}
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
export default ClosedOrders