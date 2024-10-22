import React, { useEffect, useState, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import AlertMesseages from "../Billing/AlertMesseages";
import Loader from "../Billing/Loader";
import { useRouter } from "next/router";
import { dateNew } from "../Billing/ReUsableFunctions"
import {
    MedexOrderStatus,
    medexOrderStatusDisplayName,
    MedexOrderType,
    medexOrderTypeDisplayName,
} from "../../models/MedexOrder";
import ordersService from "../../services/orders.service";
import ahllCustomerReports from "../../services/reports.service";
import { RadiologyStatus } from "../../schemaFiles/radiologySchema";

function SignOffReports() {

    let billStatus: any;
    const router = useRouter();

    const [loading, setLoading] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [open, setOpen] = useState(false);
    const [selectedFilterElement, setSelectedFilterElement] = useState("");

    let [filterOrderBillId, setFilterOrderBillId] = useState<any>([]);
    const [tableEnabled, setTableEnabled] = useState(false);
    const [getOrderIdFromFilteredOrder, setOrderIdFromFilteredOrder] = useState<any>()
    const [signoffReports, setSignOffReports] = useState<any>();
    const [printNewInvoiceButton, setPrintNewInvoiceButton] = useState(false);

    const [selectedItems, setSelectedItems] = useState<number[]>([]);
    const [checkBoxAll, setCheckBoxAll] = useState(false);
    const [btnDisbale, setBtnDisbale] = useState(false);

    const filterByOrderBillId = async (e: any) => {
        setSelectedFilterElement(e.target.value)
    };

    const onRegenerateReportsHandler = async () => {
        setBtnDisbale(() => true);
        setLoading(() => true);
        let objData: any = [];
        selectedItems.forEach(element => {
            const objfilterData = signoffReports?.filter((objReport: any) => objReport?.fulfillmentDisplayId === element);
            objData.push({ fulfillmentDisplayId: objfilterData?.[0]?.fulfillmentDisplayId, reportType: objfilterData?.[0]?.serviceType?.toLowerCase()?.includes('cardiology') ? 'CARDIOLOGY_REPORT' : objfilterData?.[0]?.serviceType?.toLowerCase()?.includes('radiology') ? 'RADIOLOGY_REPORT' : '' })
        });

        // console.log(objData, "objDataobjDataobjData");
        const objCustReport = await ahllCustomerReports.regenerateCustomerReportByfulfillmentId(objData);
        setAlertMessage('reports are generated successfully.Please check in customer dashboard');
        setOpen(true);
        setSelectedItems([]);
        onSubmitButtonClick();
        setLoading(() => false);
        setBtnDisbale(() => false)
    }

    const onSubmitButtonClick = async () => {
        setLoading(true);
        let objcustomerReportsData: any = await ahllCustomerReports.getMissedSignOffReportsByOrderBillId(selectedFilterElement)
        // console.log(objcustomerReportsData?.data?.ordersData, objcustomerReportsData?.data?.order?.invoiceBlobUrl, "orderBillId")
        setFilterOrderBillId([objcustomerReportsData?.data?.ordersData])
        setOrderIdFromFilteredOrder(() => objcustomerReportsData?.data?.ordersData?.orderId)
        setSignOffReports(() => objcustomerReportsData?.data?.reportsData);
        if (objcustomerReportsData?.data?.ordersData?.status === MedexOrderStatus?.CANCELLED) {
            setLoading(false)
            setAlertMessage("Order already Cancelled")
            setOpen(true);
            setTableEnabled(false)
        } else if (objcustomerReportsData?.data?.ordersData?.status === MedexOrderStatus?.CLOSED) {
            setLoading(false)
            setTableEnabled(true)
        }
        else {
            setLoading(false)
            setAlertMessage("Order not  yet closed Please close Order")
            setOpen(true);
            setTableEnabled(false)
        }
    }

    const handleCheckboxChange = (id: number) => {
        if (selectedItems?.includes(id)) {
            setSelectedItems(selectedItems?.filter(itemId => itemId !== id));
        } else {
            setSelectedItems([...selectedItems, id]);
        }
    };

    const checkAll = (e: any) => {
        setCheckBoxAll(() => e.target.checked);
        if (!e.target.checked) {
            setSelectedItems([]);
        } else {
            const allItemIds = signoffReports?.map((item: any) => item?.fulfillmentDisplayId);
            setSelectedItems(allItemIds);
        }
    }
    useEffect(() => {
        if (selectedItems.length === signoffReports?.length) {
            setCheckBoxAll(true);
        } else {
            setCheckBoxAll(false);
        }
    }, [selectedItems, signoffReports?.length]);




    // console.log("filterOrderBillId", filterOrderBillId)
    return (
        <div className="-mt-16 h-screen">
            <div className="flex flex-wrap -mx-3 mb-6">

                <div className="w-full px-3 p-5">
                    <br />
                    <h1 className=" p-4 text-xl bg-surface mt-5 mb-5 text-center font-md text-mt-50">
                        Regenerate Report Dashboard
                    </h1>
                    <div className="md:flex md:items-center mb-6 mt-5">
                        <div className="md:w-1/3">
                            <label className="block text-gray-500 font-bold md:text-right mb-1 md:mb-0 pr-4">
                                Search Regenerate Bill No.
                            </label>
                        </div>
                        <input
                            placeholder="Search Bill No."
                            value={selectedFilterElement ? selectedFilterElement : ''}
                            className="max-w-sm w-80 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                            onChange={(e) => filterByOrderBillId(e)}
                            type="text"
                        />
                        {
                            selectedFilterElement ?
                                <button
                                    onClick={onSubmitButtonClick}
                                    className="inline-flex items-center mx-4 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                >
                                    Get Record
                                </button> : null
                        }

                    </div>
                    <>
                        <hr></hr>
                        {loading ? <Loader /> :
                            <>
                                {
                                    tableEnabled && selectedFilterElement ?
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
                                                                            {/* {console.log(contest, "contestfromthebilldashboard")} */}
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
                                                                                {contest?.customerInfo?.appUserDisplayId ? contest?.customerInfo?.appUserDisplayId : "--"}
                                                                            </td>
                                                                            <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                                                                {contest?.customerInfo?.fullName ? contest?.customerInfo?.fullName : "--"}
                                                                            </td>
                                                                            <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                                                                {contest?.customerInfo?.phone ? contest?.customerInfo?.phone : "--"}
                                                                            </td>
                                                                            <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                                                {isFloat(contest?.totalAfterDiscount)
                                                                                    ? Number(contest?.totalAfterDiscount).toFixed(2)
                                                                                    : contest?.totalAmount + '.00'
                                                                                }
                                                                            </td>
                                                                            <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                                                                                {contest?.orderType === "corporate_agreement"
                                                                                    ? "Corporate Agreement"
                                                                                    : contest?.orderType}
                                                                            </td>

                                                                            <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                                                                                {
                                                                                    contest?.employerInfo?.employerName ? contest?.employerInfo?.employerName : "--"

                                                                                }
                                                                            </td>

                                                                            <td className="text-left px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500 capitalize">
                                                                                <span
                                                                                    className={
                                                                                        contest?.status === MedexOrderStatus.CLOSED
                                                                                            ? "bg-blue-100 text-blue-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize"
                                                                                            : "bg-purple-100 text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
                                                                                    }
                                                                                >
                                                                                    {medexOrderStatusDisplayName(contest?.status ? contest?.status : contest?.[0]?.status)}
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
                                            <div className="align-middle sm:px-2 lg:px-2">
                                                {
                                                    selectedItems?.length && btnDisbale === false ?
                                                        <button
                                                            onClick={onRegenerateReportsHandler}
                                                            className="inline-flex items-center p-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-orange-700 bg-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                                                        >
                                                            Re-Generate Report(s)
                                                        </button> : null
                                                }
                                                {
                                                    signoffReports?.length === 0 ?
                                                        <h1> No Pending Reports Found.</h1>
                                                        :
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
                                                                            <input
                                                                                id=""
                                                                                type="checkbox"
                                                                                value="" checked={checkBoxAll}
                                                                                onChange={checkAll}
                                                                                className="w-4 h-4 text-green-600  border-gray-300 rounded focus:ring-green-500 dark:focus:ring-green-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                                                            />
                                                                        </th>
                                                                        <th
                                                                            scope="col"
                                                                            className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                                                        >
                                                                            Test Name
                                                                        </th>
                                                                        <th
                                                                            scope="col"
                                                                            className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                                                        >
                                                                            Fullfillment Id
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
                                                                        ? signoffReports?.map((contest: any, idx: any) => (
                                                                            <tr key={idx}>
                                                                                <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                                                    {idx + 1}
                                                                                </td>
                                                                                <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                                                    <input
                                                                                        id=""
                                                                                        type="checkbox"
                                                                                        value=""
                                                                                        checked={selectedItems.includes(contest.fulfillmentDisplayId)}
                                                                                        onChange={() => handleCheckboxChange(contest.fulfillmentDisplayId)}
                                                                                        className="w-4 h-4 text-green-600  border-gray-300 rounded focus:ring-green-500 dark:focus:ring-green-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                                                                    />
                                                                                </td>
                                                                                <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                                                                    {contest?.testName ? contest?.testName : "--"}
                                                                                </td>
                                                                                <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                                                                    {contest?.fulfillmentDisplayId ? contest?.fulfillmentDisplayId : "--"}
                                                                                </td>
                                                                                <td className="text-left px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500 capitalize">
                                                                                    <span
                                                                                        className={
                                                                                            contest?.status === RadiologyStatus?.REPORT_SIGNED_OFF
                                                                                                ? "bg-blue-100 text-blue-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize"
                                                                                                : "bg-purple-100 text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
                                                                                        }
                                                                                    >
                                                                                        {contest?.status}
                                                                                    </span>
                                                                                </td>
                                                                            </tr>
                                                                        ))
                                                                        : null}
                                                                </tbody>
                                                            </table>
                                                        </div>
                                                }

                                            </div>
                                        </div>
                                        : <div className="mt-5 text-center">
                                            <h1>No Record Found</h1>
                                        </div>}
                            </>
                        }
                    </>

                </div>

            </div>
            <AlertMesseages
                open={open}
                setOpen={setOpen}
                message={alertMessage}
            />
        </div>
    );
}

export default SignOffReports;



function isFloat(num: number) {
    return typeof num === "number" && !Number.isInteger(num)
}