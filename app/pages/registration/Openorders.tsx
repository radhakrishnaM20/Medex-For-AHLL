import { NextPage } from "next";
import OPOrdersInfo from "../../services/OPordersinfo.service";
import moment from "moment";
import React, { Fragment, useEffect, useState } from "react";
import Router, { useRouter } from "next/router";
const Openorders: NextPage = () => {
    const [Orderslist, setOrderslist] = useState<any>([]);
    const appuserid = localStorage.getItem("appuserid");
    let orderdate = Math.round(new Date().getTime() / 1000).toString();
    let openorders = 0
    //code for getordersbypatient id
    const Ordersbyid = async () => {
        let data = {
            patientId: localStorage.getItem("appuserid"),
            facilityId: localStorage.getItem("facilityId"),
        };
        const ordersResult = await OPOrdersInfo.Getordersbyid(data);
        //const idresult = ordersResult; 
        console.log(ordersResult.data.ahllPaymentsV2);
        setOrderslist(ordersResult.data.ahllPaymentsV2);
    };
    useEffect(() => {
        Ordersbyid();
    }, []);

    const Placeorder = async () => {
        const userdata = JSON.parse(localStorage.getItem("pdetails") || "{}");        
        let billingObject = {
            patientId: localStorage.getItem("appuserid"),
            // itemList: null,
            // orderTotalPrice: "0",
            // orderDate: orderdate,
            // discountAmount: "0",
            // couponDetails: "0",
            patientDetails: [
                {
                    patientName: userdata?.firstName + "." + userdata?.middleName + " " + userdata?.lastName,
                    mobileNo: userdata?.mobileNumber,
                    emailId: userdata?.email,
                    address: userdata?.permanentAddress?.address + ", " + userdata?.permanentAddress?.address1 + ", " + userdata?.permanentAddress?.state + ", " + userdata?.permanentAddress?.country + ", " + userdata?.permanentAddress?.pincode,
                },
            ],
            // status: "Open",
            facilityId: localStorage.getItem("facilityId"),
        };
        //calling new visit method       
        const visitdetails = await OPOrdersInfo.PatientNewVisit(billingObject);
        alert("AHLL Visit Id : " + visitdetails.data.ahllVisitId);
        Router.push("../billing/AllComponentViewPage?visitId=" + visitdetails.data.ahllVisitId);
    };
    const showVisitDetails = async (visitId: any) => {
        Router.push("../billing/AllComponentViewPage?orderId=" + visitId);
    }
   
    return (
        <>
      
            <div className="overflow-hidden">
                <div className="px-2 py-5 sm:px-3">
                    <div className="text-right mb-3">                      
                        <button
                            type="button"
                            onClick={() => Placeorder()}
                            className="inline-flex items-center px-2 py-1 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                            Place Order
                        </button>
                    </div>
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
                                    {console.log(Orderslist)}
                                        {Orderslist?.map((OpenOrdersData: any, idx: any) => (
                                            <tr key={idx}>
                                                {OpenOrdersData?.status === "open" ?
                                                    (openorders++,
                                                        <>
                                                            <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                                {idx + 1}
                                                            </td>
                                                            <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                                {OpenOrdersData?.visitId}
                                                            </td>
                                                            <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                                {OpenOrdersData?.paymentsv2Id}
                                                            </td><td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                                {moment(new Date(OpenOrdersData?.paymentsv2Date * 1000)).utc(true).format("YYYY-MM-DD hh:mm:ss")}
                                                            </td><td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                                {OpenOrdersData?.itemList?.[0].serviceType?.serviceTypeName}
                                                            </td><td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                                {OpenOrdersData?.paymentsv2TotalPrice}
                                                            </td><td className="px-6 py-4 text-sm font-medium text-cyan-500">
                                                                <button className="mr-2 text-indigo-600 " onClick={(e) => showVisitDetails(OpenOrdersData?.paymentsv2Id)} >
                                                                    View
                                                                </button>
                                                            </td>
                                                        </>
                                                    ) : (
                                                        ""
                                                    )
                                                }
                                            </tr>
                                        ))
                                        
                                        }
                                        {openorders === 0 ? (<tr> <td className="px-6 py-4 text-sm font-medium text-500 text-center" colSpan={6} >No Open Orders</td>  </tr>) : ("")}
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