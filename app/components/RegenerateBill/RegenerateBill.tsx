// import React, { useEffect, useState, useRef } from "react";
// import { useForm, Controller } from "react-hook-form";
// import AlertMesseages from "../Billing/AlertMesseages";
// import Loader from "../Billing/Loader";

// import { useRouter } from "next/router";
// import { dateNew } from "../Billing/ReUsableFunctions"
// import {
//     MedexOrderStatus,
//     medexOrderStatusDisplayName,
//     MedexOrderType,
//     medexOrderTypeDisplayName,
// } from "../../models/MedexOrder";
// import ordersService from "../../services/orders.service";
// import PharmacyOrdersService from "../../services/pharmacyOrders.service";


// function RegenerateBill() {
//     const instructionData = React.createRef();
//     const {
//         handleSubmit,
//         control,
//         getValues,
//         reset,
//         formState: { errors },
//     } = useForm();


//     let billStatus: any;
//     const router = useRouter();
//     if (router?.route == "/billing/openBill") {
//         billStatus = MedexOrderStatus.OPEN;
//     }


//     const [loading, setLoading] = useState(false);
//     const [alertMessage, setAlertMessage] = useState("");
//     const [open, setOpen] = useState(false);
//     const [selectedFilterElement, setSelectedFilterElement] = useState("");

//     let [filterOrderBillId, setFilterOrderBillId] = useState<any>([]);
//     const [tableEnabled, setTableEnabled] = useState(false);
//     const [getOrderIdFromFilteredOrder, setOrderIdFromFilteredOrder] = useState<any>()
//     const [newInvoicePrintURL, setNewInvoicePrintURL] = useState<any>();
//     const [printNewInvoiceButton, setPrintNewInvoiceButton] = useState(false);
//     const pharmacyOrdersService = new PharmacyOrdersService();

//     const filterByOrderBillId = async (e: any) => {
//         setSelectedFilterElement(e.target.value)
//     };

//     const onSubmitButtonClick = async () => {
//         setLoading(true);
//         let orderBillId: any = await ordersService.getOrderByOrderBillId(selectedFilterElement);
//         if (orderBillId?.data?.order === null) {
//             let result: any = await pharmacyOrdersService.getOrders({ search: selectedFilterElement });
//             orderBillId = result.list[0];
//         } else {
//             orderBillId = orderBillId?.data?.order;
//         }
//         // console.log(orderBillId?.data?.order, orderBillId?.data?.order?.invoiceBlobUrl, "orderBillId")
//         setFilterOrderBillId([orderBillId])
//         setOrderIdFromFilteredOrder(() => orderBillId?.orderId)
//         if (orderBillId?.status === MedexOrderStatus?.CANCELLED) {
//             setLoading(false)
//             setAlertMessage("Order already Cancelled")
//             setOpen(true);
//             setTableEnabled(false)
//         } else if (orderBillId?.status === MedexOrderStatus?.CLOSED || orderBillId?.status === MedexOrderStatus?.PARTIALLY_CANCELLED || orderBillId?.status === "success") {
//             setLoading(false)
//             setTableEnabled(true)
//         }
//         else {
//             setLoading(false)
//             setAlertMessage("Order not  yet closed Please close Order")
//             setOpen(true);
//             setTableEnabled(false)
//         }

//     }

//     const onGenerateNewInvoiceButton = async () => {
//         console.log(filterOrderBillId);
//         if (filterOrderBillId[0].customerInfo.medexUID === "") {
//             setAlertMessage("Invoice Details not Updated")
//             setOpen(true)
//         } else {
//             setLoading(true)
//             let updatedInvoiceData: any = await ordersService.regenerateInvoiceByOrderId(getOrderIdFromFilteredOrder);
//             // console.log(updatedInvoiceData?.data?.data?.orderData, [updatedInvoiceData?.data?.data], "updatedInvoiceData1111")
//             setTableEnabled(true)
//             if (updatedInvoiceData?.data?.data?.message === "ok") {
//                 setFilterOrderBillId([updatedInvoiceData?.data?.data?.orderData]);
//                 setNewInvoicePrintURL(() => updatedInvoiceData?.data?.data?.orderData?.invoiceBlobUrl)

//                 setPrintNewInvoiceButton(true);
//                 setLoading(false)
//                 setAlertMessage("New Invoice Details Updated")
//                 setOpen(true)
//             } else {
//                 setLoading(false)
//                 setPrintNewInvoiceButton(false);
//             }
//         }
//     }

//     const handleNewInvoicePrintDownload = () => {
//         if (newInvoicePrintURL) {
//             const printWindow: any = window.open(newInvoicePrintURL, '_blank');
//             printWindow.onload = function () {
//                 printWindow.print();

//                 printWindow.onafterprint = function () {
//                     printWindow.close();
//                 };
//             };
//         }
//         else {
//             setAlertMessage("Invoice details URL not found...!")
//             setOpen(true)
//         }
//     };

//     // console.log("filterOrderBillId", filterOrderBillId)
//     return (
//         <div className="-mt-16 h-screen">
//             <div className="flex flex-wrap -mx-3 mb-6">

//                 <div className="w-full px-3 p-5">
//                     <br />
//                     <h1 className=" p-4 text-xl bg-surface mt-5 mb-5 text-center font-md text-mt-50">
//                         Regenerate Bill Dashboard
//                     </h1>
//                     <div className="md:flex md:items-center mb-6 mt-5">
//                         <div className="md:w-1/3">
//                             <label className="block text-gray-500 font-bold md:text-right mb-1 md:mb-0 pr-4">
//                                 Search Regenerate Bill No.
//                             </label>
//                         </div>
//                         <input
//                             placeholder="Search Bill No."
//                             value={selectedFilterElement ? selectedFilterElement : ''}
//                             className="max-w-sm w-80 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
//                             onChange={(e) => filterByOrderBillId(e)}
//                             type="text"
//                         />
//                         {
//                             selectedFilterElement ?
//                                 <button
//                                     onClick={onSubmitButtonClick}
//                                     className="inline-flex items-center mx-4 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
//                                 >
//                                     Get Record
//                                 </button> : null
//                         }

//                     </div>

//                     <>

//                         {tableEnabled && selectedFilterElement ?
//                             <div className="flex justify-end m-3">
//                                 <button
//                                     onClick={onGenerateNewInvoiceButton}
//                                     className="flex-end px-2 py-2 border border-transparent text-sm font-medium rounded-md text-green-700 bg-green-100 hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
//                                 >
//                                     Generate Invoice
//                                 </button>
//                                 {
//                                     printNewInvoiceButton ?
//                                         <button
//                                             onClick={handleNewInvoicePrintDownload}
//                                             className="flex-end mx-2 px-2 py-2 border border-transparent text-sm font-medium rounded-md text-orange-800 bg-orange-200 hover:bg-orange-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-700"
//                                         >
//                                             Print Invoice
//                                         </button> : null
//                                 }

//                             </div> : null
//                         }

//                         <hr></hr>
//                         {loading ? <Loader /> :
//                             <>
//                                 {
//                                     tableEnabled && selectedFilterElement ?
//                                         <div>
//                                             <div className="-my-2 sm:-mx-6 lg:-mx-8 pb-12">
//                                                 <div className="py-2 align-middle sm:px-6 lg:px-8">
//                                                     <div className="overflow-x-auto h[42rem] border-b border-gray-200 sm:rounded-lg shadow-lg">
//                                                         <table className="w-full p-2 m-1 divide-gray-200">

//                                                             <thead className="w-full bg-gray-100">
//                                                                 <tr className="">
//                                                                     <th
//                                                                         scope="col"
//                                                                         className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                                                                     >
//                                                                         S.No
//                                                                     </th>

//                                                                     <th
//                                                                         scope="col"
//                                                                         className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                                                                     >
//                                                                         Visit Id
//                                                                     </th>
//                                                                     <th
//                                                                         scope="col"
//                                                                         className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                                                                     >
//                                                                         Bill No
//                                                                     </th>
//                                                                     <th
//                                                                         scope="col"
//                                                                         className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                                                                     >
//                                                                         BILL DATE
//                                                                     </th>
//                                                                     <th
//                                                                         scope="col"
//                                                                         className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                                                                     >
//                                                                         UHID
//                                                                     </th>
//                                                                     <th
//                                                                         scope="col"
//                                                                         className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                                                                     >
//                                                                         Customer Name
//                                                                     </th>
//                                                                     <th
//                                                                         scope="col"
//                                                                         className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                                                                     >
//                                                                         Mobile NO
//                                                                     </th>
//                                                                     <th
//                                                                         scope="col"
//                                                                         className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                                                                     >
//                                                                         Amount
//                                                                     </th>
//                                                                     <th
//                                                                         scope="col"
//                                                                         className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                                                                     >
//                                                                         Order Type
//                                                                     </th>
//                                                                     <th
//                                                                         scope="col"
//                                                                         className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                                                                     >
//                                                                         Sponsor Name
//                                                                     </th>
//                                                                     <th
//                                                                         scope="col"
//                                                                         className="font-bold px-6 py-3 text-center text-xs text-secondary-500 uppercase tracking-wider"
//                                                                     >
//                                                                         Status
//                                                                     </th>
//                                                                 </tr>
//                                                             </thead>
//                                                             <tbody className="bg-onPrimary divide-y divide-gray-200">
//                                                                 {tableEnabled && selectedFilterElement
//                                                                     ? filterOrderBillId?.map((contest: any, idx: any) => (
//                                                                         <tr key={idx}>
//                                                                             <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                                                                                 {idx + 1}
//                                                                             </td>
//                                                                             {/* {console.log(contest, "contestfromthebilldashboard")} */}
//                                                                             <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
//                                                                                 {contest?.visitDisplayId ? contest?.visitDisplayId : "--"}
//                                                                             </td>
//                                                                             <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
//                                                                                 {contest?.orderBillId ? contest?.orderBillId : "--"}
//                                                                             </td>
//                                                                             <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
//                                                                                 {contest?.openInfo?.openedAt
//                                                                                     ? dateNew(contest?.openInfo?.openedAt)
//                                                                                     : "--"}
//                                                                             </td>
//                                                                             <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
//                                                                                 {contest?.customerInfo?.appUserDisplayId ? contest?.customerInfo?.appUserDisplayId : "--"}
//                                                                             </td>
//                                                                             <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
//                                                                                 {contest?.customerInfo?.fullName || contest?.customerInfo?.appUserInfo?.fullName ? contest?.customerInfo?.fullName || contest?.customerInfo?.appUserInfo?.fullName : "--"}
//                                                                             </td>
//                                                                             <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
//                                                                                 {contest?.customerInfo?.phone || contest?.customerInfo?.appUserInfo?.mobileNumber ? contest?.customerInfo?.phone || contest?.customerInfo?.appUserInfo?.mobileNumber : "--"}
//                                                                             </td>
//                                                                             <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                                                                                 {isFloat(contest?.totalAfterDiscount)
//                                                                                     ? Number(contest?.totalAfterDiscount).toFixed(2)
//                                                                                     : contest?.totalAmount + '.00'
//                                                                                 }
//                                                                             </td>
//                                                                             <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
//                                                                                 {contest?.orderType === "corporate_agreement"
//                                                                                     ? "Corporate Agreement"
//                                                                                     : contest?.orderType}
//                                                                             </td>

//                                                                             <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
//                                                                                 {
//                                                                                     contest?.employerInfo?.employerName ? contest?.employerInfo?.employerName : "--"

//                                                                                 }
//                                                                             </td>

//                                                                             <td className="text-left px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500 capitalize">
//                                                                                 <span
//                                                                                     className={
//                                                                                         contest?.status === MedexOrderStatus.CLOSED || contest?.status === "success"
//                                                                                             ? "bg-blue-100 text-blue-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize"
//                                                                                             : "bg-purple-100 text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
//                                                                                     }
//                                                                                 >
//                                                                                     {medexOrderStatusDisplayName(contest?.status ? contest?.status : contest?.[0]?.status)}
//                                                                                 </span>
//                                                                             </td>
//                                                                         </tr>
//                                                                     ))
//                                                                     : null}
//                                                             </tbody>
//                                                         </table>
//                                                     </div>
//                                                 </div>
//                                             </div>
//                                         </div>
//                                         : <div className="mt-5 text-center">
//                                             <h1>No Record Found</h1>
//                                         </div>}
//                             </>
//                         }
//                     </>

//                 </div>

//             </div>
//             <AlertMesseages
//                 open={open}
//                 setOpen={setOpen}
//                 message={alertMessage}
//             />
//         </div>
//     );
// }

// export default RegenerateBill;



// function isFloat(num: number) {
//     return typeof num === "number" && !Number.isInteger(num)
// }

import dynamic from "next/dynamic";
import React, { memo, useCallback, useState } from "react";
import { MedexOrderStatus, medexOrderStatusDisplayName } from "../../models/MedexOrder";
import ordersService from "../../services/orders.service";
import PharmacyOrdersService from "../../services/pharmacyOrders.service";
import { dateNew } from "../Billing/ReUsableFunctions";

// Single shared instance — avoids constructing PharmacyOrdersService on every render (same behavior as one long-lived instance).
const pharmacyOrdersService = new PharmacyOrdersService();

// Code-split billing UI: loads on demand to keep the initial Regenerate Bill chunk smaller.
const AlertMesseages = dynamic(() => import("../Billing/AlertMesseages"), {
    // Modal is client-heavy (Headless UI); keep default SSR behavior for the page shell.
    loading: () => null,
});

const Loader = dynamic(() => import("../Billing/Loader"), {
    // Brief placeholder while the loader chunk loads — mirrors prior “show spinner” intent without blocking paint.
    loading: () => (
        <div className="text-center mt-6 mr-4" role="status">
            <span className="sr-only">Loading...</span>
        </div>
    ),
});

function RegenerateBill() {
    // TODO: Remove this code later if not needed
    // const instructionData = React.createRef();
    // const {
    //     handleSubmit,
    //     control,
    //     getValues,
    //     reset,
    //     formState: { errors },
    // } = useForm();
    // TODO: Remove this code later if not needed
    // let billStatus: any;
    // const router = useRouter();
    // if (router?.route == "/billing/openBill") {
    //     billStatus = MedexOrderStatus.OPEN;
    // }
    const [loading, setLoading] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [open, setOpen] = useState(false);
    const [selectedFilterElement, setSelectedFilterElement] = useState("");
    const [filterOrderBillId, setFilterOrderBillId] = useState<any>([]);
    const [tableEnabled, setTableEnabled] = useState(false);
    const [getOrderIdFromFilteredOrder, setOrderIdFromFilteredOrder] = useState<any>();
    const [newInvoicePrintURL, setNewInvoicePrintURL] = useState<any>();
    const [printNewInvoiceButton, setPrintNewInvoiceButton] = useState(false);

    const filterByOrderBillId = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        setSelectedFilterElement(e.target.value);
    }, []);

    const onSubmitButtonClick = useCallback(async () => {
        setLoading(true);
        let orderBillId: any = await ordersService.getOrderByOrderBillId(selectedFilterElement);
        if (orderBillId?.data?.order === null) {
            let result: any = await pharmacyOrdersService.getOrders({ search: selectedFilterElement });
            orderBillId = result.list[0];
        } else {
            orderBillId = orderBillId?.data?.order;
        }
        setFilterOrderBillId([orderBillId]);
        setOrderIdFromFilteredOrder(() => orderBillId?.orderId);
        if (orderBillId?.status === MedexOrderStatus?.CANCELLED) {
            setLoading(false);
            setAlertMessage("Order already Cancelled");
            setOpen(true);
            setTableEnabled(false);
        } else if (
            orderBillId?.status === MedexOrderStatus?.CLOSED ||
            orderBillId?.status === MedexOrderStatus?.PARTIALLY_CANCELLED ||
            orderBillId?.status === "success"
        ) {
            setLoading(false);
            setTableEnabled(true);
        } else {
            setLoading(false);
            setAlertMessage("Order not  yet closed Please close Order");
            setOpen(true);
            setTableEnabled(false);
        }
    }, [selectedFilterElement]);

    const onGenerateNewInvoiceButton = useCallback(async () => {
        const selectedOrder = filterOrderBillId?.[0];
        const medexUID = selectedOrder?.customerInfo?.medexUID;

        if (!selectedOrder || medexUID === "") {
            setAlertMessage("Invoice Details not Updated");
            setOpen(true);
        } else {
            setLoading(true);
            let updatedInvoiceData: any = await ordersService.regenerateInvoiceByOrderId(getOrderIdFromFilteredOrder);
            setTableEnabled(true);
            if (updatedInvoiceData?.data?.data?.message === "ok") {
                setFilterOrderBillId([updatedInvoiceData?.data?.data?.orderData]);
                setNewInvoicePrintURL(() => updatedInvoiceData?.data?.data?.orderData?.invoiceBlobUrl);

                setPrintNewInvoiceButton(true);
                setLoading(false);
                setAlertMessage("New Invoice Details Updated");
                setOpen(true);
            } else {
                setLoading(false);
                setPrintNewInvoiceButton(false);
            }
        }
    }, [filterOrderBillId, getOrderIdFromFilteredOrder]);

    const handleNewInvoicePrintDownload = useCallback(() => {
        if (newInvoicePrintURL) {
            const printWindow: any = window.open(newInvoicePrintURL, "_blank");
            printWindow.onload = function () {
                printWindow.print();

                printWindow.onafterprint = function () {
                    printWindow.close();
                };
            };
        } else {
            setAlertMessage("Invoice details URL not found...!");
            setOpen(true);
        }
    }, [newInvoicePrintURL]);

    return (
        <div className="-mt-16 h-screen">
            <div className="flex flex-wrap -mx-3 mb-6">
                <div className="w-full px-3 p-5">
                    <br />
                    <h1 className=" p-4 text-xl bg-surface mt-5 mb-5 text-center font-md text-mt-50">
                        Regenerate Bill Dashboard
                    </h1>
                    <div className="md:flex md:items-center mb-6 mt-5">
                        <div className="md:w-1/3">
                            <label className="block text-gray-500 font-bold md:text-right mb-1 md:mb-0 pr-4">
                                Search Regenerate Bill No.
                            </label>
                        </div>
                        <input
                            placeholder="Search Bill No."
                            value={selectedFilterElement ? selectedFilterElement : ""}
                            className="max-w-sm w-80 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                            onChange={filterByOrderBillId}
                            type="text"
                        />
                        {selectedFilterElement ? (
                            <button
                                onClick={onSubmitButtonClick}
                                className="inline-flex items-center mx-4 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >
                                Get Record
                            </button>
                        ) : null}
                    </div>

                    <>
                        {tableEnabled && selectedFilterElement ? (
                            <div className="flex justify-end m-3">
                                <button
                                    onClick={onGenerateNewInvoiceButton}
                                    className="flex-end px-2 py-2 border border-transparent text-sm font-medium rounded-md text-green-700 bg-green-100 hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                                >
                                    Generate Invoice
                                </button>
                                {printNewInvoiceButton ? (
                                    <button
                                        onClick={handleNewInvoicePrintDownload}
                                        className="flex-end mx-2 px-2 py-2 border border-transparent text-sm font-medium rounded-md text-orange-800 bg-orange-200 hover:bg-orange-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-700"
                                    >
                                        Print Invoice
                                    </button>
                                ) : null}
                            </div>
                        ) : null}

                        <hr></hr>
                        {loading ? (
                            <Loader />
                        ) : (
                            <>
                                {tableEnabled && selectedFilterElement ? (
                                    <div>
                                        <div className="-my-2 sm:-mx-6 lg:-mx-8 pb-12">
                                            <div className="py-2 align-middle sm:px-6 lg:px-8">
                                                <div className="overflow-x-auto h[42rem] border-b border-gray-200 sm:rounded-lg shadow-lg">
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
                                                                    Visit Id
                                                                </th>
                                                                <th
                                                                    scope="col"
                                                                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                                                >
                                                                    Bill No
                                                                </th>
                                                                <th
                                                                    scope="col"
                                                                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                                                >
                                                                    BILL DATE
                                                                </th>
                                                                <th
                                                                    scope="col"
                                                                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                                                >
                                                                    UHID
                                                                </th>
                                                                <th
                                                                    scope="col"
                                                                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                                                >
                                                                    Customer Name
                                                                </th>
                                                                <th
                                                                    scope="col"
                                                                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                                                >
                                                                    Mobile NO
                                                                </th>
                                                                <th
                                                                    scope="col"
                                                                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                                                >
                                                                    Amount
                                                                </th>
                                                                <th
                                                                    scope="col"
                                                                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                                                >
                                                                    Order Type
                                                                </th>
                                                                <th
                                                                    scope="col"
                                                                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                                                >
                                                                    Sponsor Name
                                                                </th>
                                                                <th
                                                                    scope="col"
                                                                    className="font-bold px-6 py-3 text-center text-xs text-secondary-500 uppercase tracking-wider"
                                                                >
                                                                    Status
                                                                </th>
                                                            </tr>
                                                        </thead>
                                                        <tbody className="bg-onPrimary divide-y divide-gray-200">
                                                            {tableEnabled && selectedFilterElement
                                                                ? filterOrderBillId?.map((contest: any, idx: any) => (
                                                                    <tr key={idx}>
                                                                        <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                                            {idx + 1}
                                                                        </td>
                                                                        <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                                                            {contest?.visitDisplayId ? contest?.visitDisplayId : "--"}
                                                                        </td>
                                                                        <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                                                            {contest?.orderBillId ? contest?.orderBillId : "--"}
                                                                        </td>
                                                                        <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                                                            {contest?.openInfo?.openedAt
                                                                                ? dateNew(contest?.openInfo?.openedAt)
                                                                                : "--"}
                                                                        </td>
                                                                        <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                                                            {contest?.customerInfo?.appUserDisplayId
                                                                                ? contest?.customerInfo?.appUserDisplayId
                                                                                : "--"}
                                                                        </td>
                                                                        <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                                                            {contest?.customerInfo?.fullName ||
                                                                                contest?.customerInfo?.appUserInfo?.fullName
                                                                                ? contest?.customerInfo?.fullName ||
                                                                                contest?.customerInfo?.appUserInfo?.fullName
                                                                                : "--"}
                                                                        </td>
                                                                        <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                                                            {contest?.customerInfo?.phone ||
                                                                                contest?.customerInfo?.appUserInfo?.mobileNumber
                                                                                ? contest?.customerInfo?.phone ||
                                                                                contest?.customerInfo?.appUserInfo?.mobileNumber
                                                                                : "--"}
                                                                        </td>
                                                                        <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                                            {isFloat(contest?.totalAfterDiscount)
                                                                                ? Number(contest?.totalAfterDiscount).toFixed(2)
                                                                                : contest?.totalAmount + ".00"}
                                                                        </td>
                                                                        <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                                                                            {contest?.orderType === "corporate_agreement"
                                                                                ? "Corporate Agreement"
                                                                                : contest?.orderType}
                                                                        </td>

                                                                        <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                                                                            {contest?.employerInfo?.employerName
                                                                                ? contest?.employerInfo?.employerName
                                                                                : "--"}
                                                                        </td>

                                                                        <td className="text-left px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500 capitalize">
                                                                            <span
                                                                                className={
                                                                                    contest?.status === MedexOrderStatus.CLOSED ||
                                                                                        contest?.status === "success"
                                                                                        ? "bg-blue-100 text-blue-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize"
                                                                                        : "bg-purple-100 text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
                                                                                }
                                                                            >
                                                                                {medexOrderStatusDisplayName(
                                                                                    contest?.status ? contest?.status : contest?.[0]?.status
                                                                                )}
                                                                            </span>
                                                                        </td>
                                                                    </tr>
                                                                ))
                                                                : null}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="mt-5 text-center">
                                        <h1>No Record Found</h1>
                                    </div>
                                )}
                            </>
                        )}
                    </>
                </div>
            </div>
            <AlertMesseages open={open} setOpen={setOpen} message={alertMessage} />
        </div>
    );
}

export default memo(RegenerateBill);

function isFloat(num: number) {
    return typeof num === "number" && !Number.isInteger(num);
}
