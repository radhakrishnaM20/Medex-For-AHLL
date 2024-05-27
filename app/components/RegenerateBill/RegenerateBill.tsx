import React, { useEffect, useState, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import skuservice from "../../services/sku.service";
import Select from "react-select";
import Fuse from 'fuse.js';
import AlertMesseages from "../Billing/AlertMesseages";
// import loggedInUser from "../../redux/slices/loggedInUser";
import { useAppSelector } from "../../redux/hooks";
import iamService from "../../services/iam.service";
import { useRouter } from "next/router";
import { PREFERENCE_TYPES } from "../../constants";
import { paginateIndex, dateNew } from "../Billing/ReUsableFunctions"
import Loader from "../Billing/Loader";
import {
    MedexOrderStatus,
    medexOrderStatusDisplayName,
    MedexOrderType,
    medexOrderTypeDisplayName,
} from "../../models/MedexOrder";
import ordersService from "../../services/orders.service";
import { Printer } from "heroicons-react";


function RegenerateBill() {
    const instructionData = React.createRef();
    const {
        handleSubmit,
        control,
        getValues,
        reset,
        formState: { errors },
    } = useForm();

    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );

    let billStatus: any;
    const router = useRouter();
    if (router?.route == "/billing/openBill") {
        billStatus = MedexOrderStatus.OPEN;
    }



    const [alertMessage, setAlertMessage] = useState("");
    const [open, setOpen] = useState(false);
    const [selectedFilterElement, setSelectedFilterElement] = useState("");

    let [filterOrderBillId, setFilterOrderBillId] = useState<any>([]);
    const [tableEnabled, setTableEnabled] = useState(false);
    const [alertMessageStatus, setAlertMessageStatus] = useState(false);
    const [alreadyPresentElement, setAlreadyPresentElement] = useState([]);
    const [alreadyExistMapping, setAreadyExistMapping] = useState<any>([]);
    const [skuSubgroupDetails, setSkuSubgroupDetails] = useState<any>([]);
    const [instruction, setInstruction] = useState("");
    const [storeAllData, setStoreAllData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [postPerPage, setPostPerPage] = useState(10);
    const [disablePrevious, setDisablePrevious] = useState(false);
    const [disableNext, setDisableNext] = useState(false);

    const [selectedSkuSubgroupName, setSelectedSkuSubgroupName] = useState<any>([]);
    let schemaSkuSubgroup: any
    const [autoPopulatedData, setAutoPopulatedData] = useState({
        skuSubGroupName: selectedSkuSubgroupName,
        instruction: instruction
    })
    schemaSkuSubgroup = {
        skuSubGroup: {
            "skuSubGroupId": "",
            "skuSubGroupName": ""
        },
        "instruction": ""
    }

    // reset({
    //     instruction : editStatus ? filterSkuSubGroupList?.preferenceInfo?.mappings?.instruction : instruction
    // })
    const [orderDataByFilter, setOrderDataByFilter] = useState([]);

    const currentPost = paginateIndex(
        currentPage,
        postPerPage,
        orderDataByFilter
    );



    const filterByOrderBillId = async (e: any) => {
        if (e.target.value.length > 0) {
            setSelectedFilterElement(() => e.target.value)
        }
    };



    const clearData = () => {
        setSelectedFilterElement("")

    }

    const onSubmitButtonClick = async () => {
        let orderBillId: any = await ordersService.getOrderByOrderBillId(selectedFilterElement)
        console.log(orderBillId?.data?.order, "orderBillId")
        setFilterOrderBillId(() => [orderBillId?.data?.order])
        if (orderBillId?.data?.order?.status !== MedexOrderStatus?.CLOSED) {
            setAlertMessage("Order not  yet closed Please close Order")
            setOpen(true);
            setTableEnabled(false)
        } else {
            setTableEnabled(true)
        }

    }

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


    console.log("filterOrderBillId", filterOrderBillId)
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
                            value={selectedFilterElement}
                            className="max-w-sm w-80 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                            onChange={(e) => filterByOrderBillId(e)}
                            type="text"
                        />
                        <button
                            onClick={onSubmitButtonClick}
                            className="inline-flex items-center mx-4 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                            Get Record
                        </button>
                    </div>
                    {tableEnabled ?
                        <div className="flex justify-end m-3">
                            <button
                                onClick={onSubmitButtonClick}
                                className="flex-end px-2 py-2 border border-transparent text-sm font-medium rounded-md text-green-700 bg-green-100 hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                            >
                                Generate Invoice
                            </button>
                            <button
                                onClick={onSubmitButtonClick}
                                className="flex-end mx-2 px-2 py-2 border border-transparent text-sm font-medium rounded-md text-orange-800 bg-orange-200 hover:bg-orange-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-700"
                            >
                                Print Invoice
                            </button>
                        </div> : null
                    }
                    <hr></hr>
                    {
                        tableEnabled ?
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
                                                    {loading && (
                                                        <tr>
                                                            <td>
                                                                <Loader />
                                                            </td>
                                                        </tr>
                                                    )}
                                                    {tableEnabled
                                                        ? filterOrderBillId?.map((contest: any, idx: any) => (
                                                            <tr key={idx}>
                                                                <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                                    {(currentPage - 1) * postPerPage + (idx + 1)}
                                                                </td>
                                                                {console.log(contest, "contestfromthebilldashboard")}
                                                                <td className="text-left underline cursor-pointer px-6 py-4 whitespace-nowrap text-sm text-blue-800">
                                                                    {contest?.visitDisplayId}
                                                                </td>
                                                                <td className="text-left underline cursor-pointer px-6 py-4 whitespace-nowrap text-sm text-blue-800">
                                                                    {contest?.orderBillId}
                                                                </td>
                                                                <td className="text-left underline cursor-pointer px-6 py-4 whitespace-nowrap text-sm text-blue-800">
                                                                    {contest?.openInfo?.openedAt
                                                                        ? // mapOrderDate(contest?.openInfo?.openedAt)
                                                                        dateNew(contest?.openInfo?.openedAt)
                                                                        : ""}
                                                                </td>
                                                                <td className="text-left underline cursor-pointer px-6 py-4 whitespace-nowrap text-sm text-blue-800">
                                                                    {contest?.customerInfo?.appUserDisplayId}
                                                                </td>
                                                                <td className="text-left underline cursor-pointer px-6 py-4 break-word text-sm text-blue-800">
                                                                    {contest?.customerInfo?.fullName}
                                                                </td>
                                                                <td className="text-left underline cursor-pointer px-6 py-4 whitespace-nowrap text-sm text-blue-800">
                                                                    {contest?.customerInfo?.phone}
                                                                </td>
                                                                <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                                    {isFloat(contest?.totalAfterDiscount)
                                                                        ? Number(contest?.totalAfterDiscount).toFixed(2)
                                                                        : contest?.totalAmount + '.00'}
                                                                </td>
                                                                <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                                                                    {contest?.orderType === "corporate_agreement"
                                                                        ? "Corporate Agreement"
                                                                        : contest?.orderType}
                                                                </td>

                                                                <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                                                                    {contest?.orderType === "corporate_agreement"
                                                                        ? contest?.employerInfo?.employerName
                                                                        : "--"}
                                                                </td>

                                                                <td className="text-left px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500 capitalize">
                                                                    <span
                                                                        className={
                                                                            contest?.status === MedexOrderStatus.CLOSED
                                                                                ? "bg-blue-100 text-blue-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize"
                                                                                : "bg-purple-100 text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
                                                                        }
                                                                    >
                                                                        {medexOrderStatusDisplayName(contest?.status)}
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
                            : <div className="mt-5 text-center">
                                <h1>No Record Found</h1>
                            </div>}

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

export default RegenerateBill;



function isFloat(num: number) {
    return typeof num === "number" && !Number.isInteger(num)
}