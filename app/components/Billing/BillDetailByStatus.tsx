//@ts-nocheck
import React from "react";
import Link from "next/link";
import Router from "next/router";
import {useEffect, useState} from "react";
import Pagination from "./Pagination";
import {useAppSelector} from "../../redux/hooks";
import {getServiceStatus, paginateIndex} from "./ReUsableFunctions";
import {useRouter} from "next/router";
import AHLLBilling from "../../services/ahllbilling.service";
import {orderByOrderId} from "../../pages/billing";
import {number} from "yup";

const moment = require('moment');

function OpenBill() {


    const router = useRouter();
    let billStatus: any;
    if (router?.route == "/billing/cancelledBill") {
        billStatus = "cancelled";
    } else if (router?.route == "/billing/openBill") {
        billStatus = "open";
    } else if (router?.route == "/billing/closeBill") {
        billStatus = "closed";
    } else if (router?.route == "/billing/finalisedBill") {
        billStatus = "finalized";
    }

    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [postPerPage, setPostPerPage] = useState(10);
    const [gettingData, setGettingData] = useState<any>([]);
    const [facilityID, setFacilityID] = useState("");
    const [orderDataByFilter, setOrderDataByFilter] = useState([])
    const [orderDate, setOrderDate] = useState("")
    const [orderStatus, setOrderStatus] = useState("none")
    const [patientName, setPatientName] = useState("")
    const [phoneNumber, setPhoneNumber] = useState("")
    const [fromDateFilter, setFromDateFilter] = useState("")
    const [toDateFilter, setToDateFilter] = useState("")
    const [allDataFromStatus, setAllDataFromStatus] = useState([])
    const [getDataFromDates, setGetDataFromDates] = useState([])
    const [storeAllData, setStoreAllData] = useState([])

    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );


    const getData = async (fromDateFilter: any, toDateFilter: any) => {
        setOrderDataByFilter([])
        let today: any = new Date();
        const yyyy = today.getFullYear();
        let mm = today.getMonth() + 1; // Months start at 0!
        let dd = today.getDate();
        if (dd < 10) dd = '0' + dd;
        if (mm < 10) mm = '0' + mm;
        let fromDate = dd - 5 + '/' + mm + '/' + yyyy
        today = dd + '/' + mm + '/' + yyyy;
        let fromUnix = moment(fromDateFilter ? fromDateFilter : fromDate, fromDateFilter ? 'YYYY-MM-DD' : 'DD/MM/YYYY').unix();
        let toUnix = moment(toDateFilter ? toDateFilter : today, toDateFilter ? 'YYYY-MM-DD' : 'DD/MM/YYYY').unix()
        console.log(fromUnix, toUnix, "date format")
        const orderStatus = await AHLLBilling.getOrderList(
            loggedInUser?.decodedTokenInfo?.facility?.facilityId,
            fromUnix, toUnix
        );
        setFacilityID(loggedInUser?.decodedTokenInfo?.facility?.facilityId);
        setOrderDataByFilter(orderStatus?.data?.orders)
        setGetDataFromDates(orderStatus?.data?.orders)
        setStoreAllData(orderStatus?.data?.orders)
        try {
            setLoading(true);

            //================= Created ServiceByStatus Re usable Component named as ServiceByStatus  start ==============//

            console.log(orderStatus, "orderStatus");
            // if (orderStatus?.ahllOrder?.length) {
            //   setGettingData(orderStatus.ahllOrder);
            // }
            //================= Created ServiceByStatus Re usable Component named as ServiceByStatus  Ends ==============//
            // alert(JSON.stringify(gettingData));
            setLoading(false);
        } catch (error: any) {
            console.log(error.message);
        }
    };
    const paginationOrder = (e: any) => {
        let val = e.target.value;
        setPostPerPage(val);
    };

    const mapOrderDate = (orderDate: any) => {
        let ts: any = orderDate;

        let ts_ms = ts * 1000;

        let date_ob = new Date(ts_ms);

        let year = date_ob.getFullYear();

        let month = ("0" + (date_ob.getMonth() + 1)).slice(-2);

        let date = ("0" + date_ob.getDate()).slice(-2);

        let dateg = year + "-" + month + "-" + date;
        return dateg;
    };

    useEffect(() => {
        if (loggedInUser?.decodedTokenInfo?.facility?.facilityId) getData();
    }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);

    useEffect(() => {
        if (fromDateFilter && toDateFilter) {
            getData(fromDateFilter, toDateFilter)
        }
    }, [fromDateFilter, toDateFilter])

    /*====================== Pagination Number Logic method Starts   ====================== */
    // Re usable Pagination code in ServiceByStatus Component this paginateIndex Function coming from ServieByStatus Component

    const currentPost = paginateIndex(currentPage, postPerPage, orderDataByFilter);
    const paginate = (pageNumber: number) => setCurrentPage(pageNumber);

    //The Orginal Code ==>

    // let indexOfLastPost = currentPage * postPerPage;
    // let indexOfFirstPost = indexOfLastPost - postPerPage;
    // let currentPost = gettingData.slice(indexOfFirstPost, indexOfLastPost);

    /*====================== Pagination Number Logic method Ends   ====================== */

    //==============================filtering order by date ==================================
    const getFromDate = (e: any) => {
        setFromDateFilter(e.target.value)
    }
    const getToDate = (e: any) => {
        setToDateFilter(e.target.value)
    }

    //============================filtering order by status============================

    const filterOrderByStatus = (e: any) => {
        setOrderStatus(e.target.value)
        let tempData = getDataFromDates.filter((orders: any) => orders?.status === e.target.value)
        console.log(tempData, e.target.value, "temp data")
        setOrderDataByFilter(tempData)
        setAllDataFromStatus(tempData)

    }

//================================filtering order by name ===============================
    const filterOrderByName = (e: any) => {
        setPatientName(e.target.value)
        const result: any = allDataFromStatus.length ? allDataFromStatus.filter((res: any) =>
            res.customerInfo.fullName
                .toLowerCase()
                .includes(e.target.value.toLowerCase())
        ) : storeAllData.filter((res: any) =>
            res.customerInfo.fullName
                .toLowerCase()
                .includes(e.target.value.toLowerCase()));
        setOrderDataByFilter(result)

    }


//=================================filtering order by phone number ======================
    const filterOrderByNumber = (e: any) => {
        setPhoneNumber(e.target.value)
        const result: any = allDataFromStatus.length ? allDataFromStatus.filter((res: any) =>
            res.customerInfo.phone
                .includes(e.target.value)
        ) : storeAllData.filter((res: any) =>
            res.customerInfo.phone
                .includes(e.target.value))
        setOrderDataByFilter(result)

    }

//====================================clearing the filter ===============================
    const clearFilter = () => {
        setOrderDataByFilter([])
        setOrderStatus("none")
        setPatientName("")
        setPhoneNumber("")
        getData(fromDateFilter, toDateFilter)
        setAllDataFromStatus([])
    }
    console.log(orderDataByFilter,'order data')
    return (
        <>
            {loading && <p className="mt-4  bold h-8">Loading...</p>}

            <div className="flex flex-col min-w-full mt-4">
                <div className="flex p-4 shadow-md">
                    <div className="sm:mt-0 sm:col-span-1 sm:pr-5 m-4">
                        From Date
                        <input

                            className="max-w-sm ml-2 focus:ring-indigo-500 cursor-pointer focus:border-indigo-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                            onChange={(e) => getFromDate(e)} type="date"/>
                    </div>
                    <div className="sm:mt-0 sm:col-span-1 sm:pr-5 m-4">
                        To Date
                        <input
                            min={
                                new Date(
                                    fromDateFilter ? fromDateFilter : null
                                ).getFullYear() +
                                "-" +
                                (
                                    "0" +
                                    (new Date(
                                            fromDateFilter ? fromDateFilter : null
                                        ).getMonth() +
                                        1)
                                ).slice(-2) +
                                "-" +
                                (
                                    "0" +
                                    new Date(
                                        fromDateFilter ? fromDateFilter : null
                                    ).getDate()
                                ).slice(-2)
                            }
                            className="max-w-sm ml-2 focus:ring-indigo-500 cursor-pointer focus:border-indigo-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                            onChange={(e) => getToDate(e)} type="date"/>
                    </div>
                </div>

                <div className="flex p-4 ">

                    <div className="sm:mt-0 sm:col-span-1 sm:pr-5 m-4 ">
                        Filter By Status
                        <select
                            onChange={(e) => filterOrderByStatus(e)}
                            className="max-w-sm ml-2 h-10 focus:ring-indigo-500 cursor-pointer focus:border-indigo-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                            value={orderStatus}
                        >
                            <option value="none">Select Staus</option>
                            <option value="open">Open</option>
                            <option value="closed">Closed</option>
                            <option value="cancelled">Cancelled</option>

                        </select>
                    </div>

                    <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ">
                        Filter By Name
                        <input
                            value={patientName}
                            className="
        max-w-sm ml-2 focus:ring-indigo-500 cursor-pointer h-10 focus:border-indigo-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                            onChange={(e) => filterOrderByName(e)} type="text"/>
                    </div>
                    <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ">
                        Filter By Phone No.
                        <input
                            value={phoneNumber}
                            className="max-w-sm ml-2 focus:ring-indigo-500 h-10 border cursor-pointer focus:border-indigo-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                            onChange={(e) => filterOrderByNumber(e)}/>
                    </div>
                    <div>
                        <button
                            onClick={clearFilter}
                            className="bg-transparent hover:bg-blue-500 text-blue-700 font-semibold hover:text-white py-2 px-4 border border-blue-500 hover:border-transparent rounded">
                            Clear
                        </button>
                    </div>

                </div>

                <div className="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
                    <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
                        {/* <h3 className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              {billStatus == "open" ? <b>OPEN BILL LIST</b> : null}
              {billStatus == "cancelled" ? <b>Cancelled BILL LIST</b> : null}
              {billStatus == "closed" ? <b>Closed BILL LIST</b> : null}
              {billStatus == "finalized" ? <b>Finalized BILL LIST</b> : null}
            </h3> */}

                        <div className=" overflow-hidden border-b border-gray-200 sm:rounded-lg shadow-lg">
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
                                        OPEN DATE
                                    </th>

                                    <th
                                        scope="col"
                                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                    >
                                        Customer Name
                                    </th>
                                    <th
                                        scope="col"
                                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                                    >
                                        Mobile NO
                                    </th>
                                    <th
                                        scope="col"
                                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                                    >
                                        OrderPrice
                                    </th>
                                    <th
                                        scope="col"
                                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                                    >
                                        Order Status
                                    </th>
                                    {/* <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Discount Amount
                    </th> */}

                                    <th
                                        colSpan={3}
                                        className="px-6 py-3 text-center text-xs font-large text-gray-500 uppercase tracking-wider"
                                    >
                                        Actions
                                    </th>
                                </tr>
                                </thead>

                                <tbody className="bg-white divide-y divide-gray-200">
                                {orderDataByFilter.length ? orderDataByFilter.map((contest: any, idx: any) => (
                                        <tr key={idx}>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {(currentPage - 1) * postPerPage + (idx + 1)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {contest?.orderDisplayId}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {contest?.openInfo?.openedAt
                                                    ? mapOrderDate(contest?.openInfo?.openedAt)
                                                    : ""}
                                            </td>

                                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500">
                                                {contest?.customerInfo?.fullName}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                                                {contest?.customerInfo?.phone}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                                                {contest?.totalAmount}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                                                <p
                                                    className=
                                                        {contest.status === "open" ?
                                                            "flex-shrink-0 px-2 py-0.5 text-green-800 text-lg font-medium bg-green-100 rounded-full" : contest.status === "closed" ? "flex-shrink-0 px-2 py-0.5 text-blue-800 text-lg font-medium bg-blue-100 rounded-full" : "flex-shrink-0 px-2 py-0.5 text-green-800 text-lg font-medium bg-red-100 rounded-full"}
                                                >
                                                    {contest?.status}
                                                </p>
                                            </td>

                                            {billStatus == "closed" ? (
                                                <td
                                                    onClick={() => {
                                                        Router.push({
                                                            pathname: "/billing/reOpen",
                                                            query: {orderId: contest?.orderId},
                                                        });
                                                    }}
                                                    className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"
                                                >
                                                    <a
                                                        href="#"
                                                        className="text-indigo-600 hover:text-indigo-900"
                                                    >
                                                        ReOpen
                                                    </a>
                                                </td>
                                            ) : (
                                                <td
                                                    className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"
                                                    onClick={() => {
                                                        Router.push({
                                                            pathname: "/billing/AllComponentViewPage",
                                                            query: {orderId: contest?.orderId},
                                                        });
                                                    }}
                                                >
                                                    <a
                                                        href="#"
                                                        className="text-indigo-600 hover:text-indigo-900"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6"
                                                             fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path
                                                                d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z"/>
                                                        </svg>
                                                    </a>
                                                </td>
                                            )}

                                            <td
                                                className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"
                                                onClick={() => {
                                                    Router.push({
                                                        pathname: "/billing/viewBills",
                                                        query: {orderId: contest?.orderId},
                                                    });
                                                }}
                                            >
                                                <a
                                                    href="#"
                                                    className="text-indigo-600 hover:text-indigo-900"
                                                >
                                                    View
                                                </a>
                                            </td>
                                            {billStatus == "closed" ? (
                                                <td
                                                    className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"
                                                    onClick={() => {
                                                        Router.push({
                                                            pathname: "/billing/billReciept",
                                                            query: {orderId: contest?.orderId},
                                                        });
                                                    }}
                                                >
                                                    <a
                                                        href="#"
                                                        className="text-indigo-600 hover:text-indigo-900"
                                                    >
                                                        <svg
                                                            xmlns="http://www.w3.org/2000/svg"
                                                            className="h-6 w-6"
                                                            fill="none"
                                                            viewBox="0 0 24 24"
                                                            stroke="currentColor"
                                                            strokeWidth="2"
                                                        >
                                                            <path
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                                                            />
                                                        </svg>
                                                    </a>
                                                </td>
                                            ) : null}
                                            <td></td>
                                        </tr>
                                    )) :
                                    currentPost
                                        ? (currentPost).map((contest: any, idx: any) => (
                                            <tr key={idx}>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {(currentPage - 1) * postPerPage + (idx + 1)}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {contest?.orderDisplayId}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {contest?.openInfo?.openedAt
                                                        ? mapOrderDate(contest?.openInfo?.openedAt)
                                                        : ""}
                                                </td>

                                                <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500">
                                                    {contest?.customerInfo?.fullName}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                                                    {contest?.customerInfo?.phone}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                                                    {contest?.totalAmount}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                                                    <p
                                                        className={contest.Staus === "open" ? "flex-shrink-0 px-2 py-0.5 text-green-800 text-lg font-medium bg-green-100 rounded-full" : ""}
                                                    >{contest?.status}</p>
                                                </td>
                                                {/* <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium text-gray-900">
                            {contest?.discountAmount}
                          </td> */}

                                                {billStatus == "closed" ? (
                                                    <td
                                                        onClick={() => {
                                                            Router.push({
                                                                pathname: "/billing/reOpen",
                                                                query: {orderId: contest?.orderId},
                                                            });
                                                        }}
                                                        className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"
                                                    >
                                                        <a
                                                            href="#"
                                                            className="text-indigo-600 hover:text-indigo-900"
                                                        >
                                                            ReOpen
                                                        </a>
                                                    </td>
                                                ) : (
                                                    <td
                                                        className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"
                                                        onClick={() => {
                                                            Router.push({
                                                                pathname: "/billing/AllComponentViewPage",
                                                                query: {orderId: contest?.orderId},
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
                                                )}

                                                <td
                                                    className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"
                                                    onClick={() => {
                                                        Router.push({
                                                            pathname: "/billing/viewBills",
                                                            query: {orderId: contest?.orderId},
                                                        });
                                                    }}
                                                >
                                                    <a
                                                        href="#"
                                                        className="text-indigo-600 hover:text-indigo-900"
                                                    >
                                                        View
                                                    </a>
                                                </td>
                                                {billStatus == "closed" ? (
                                                    <td
                                                        className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"
                                                        onClick={() => {
                                                            Router.push({
                                                                pathname: "/billing/billReciept",
                                                                query: {orderId: contest?.orderId},
                                                            });
                                                        }}
                                                    >
                                                        <a
                                                            href="#"
                                                            className="text-indigo-600 hover:text-indigo-900"
                                                        >
                                                            <svg
                                                                xmlns="http://www.w3.org/2000/svg"
                                                                className="h-6 w-6"
                                                                fill="none"
                                                                viewBox="0 0 24 24"
                                                                stroke="currentColor"
                                                                strokeWidth="2"
                                                            >
                                                                <path
                                                                    strokeLinecap="round"
                                                                    strokeLinejoin="round"
                                                                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                                                                />
                                                            </svg>
                                                        </a>
                                                    </td>
                                                ) : null}
                                                <td></td>
                                            </tr>
                                        ))
                                        : null}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
            <div className="flex justify-center ">
                {orderDataByFilter?.length ? orderDataByFilter.length : gettingData?.length >= 10 ? (
                    <div className="flex">
                        <Pagination
                            postPerPage={postPerPage}
                            totalPosts={gettingData.length}
                            paginate={paginate}
                        />
                        {orderDataByFilter?.length ? orderDataByFilter.length : gettingData.length >= 15 ? (
                            <select
                                onChange={(e) => {
                                    paginationOrder(e);
                                }}
                                className="mt-2 block z-10 dropdown-toggle  cursor-pointer bg-indigo-50 ml-8 justify-end  m-2  relative  items-center px-4  border text-sm font-medium pl-3 pr-10 py-2  bor  der-gray-300 focus:outline-none  sm:text-sm rounded-md"
                            >
                                <option value="10">10</option>
                                <option value="15">15</option>
                                <option value="20">20</option>
                            </select>
                        ) : null}
                    </div>
                ) : (
                    ""
                )}
            </div>
        </>
    );
}

export default OpenBill;
