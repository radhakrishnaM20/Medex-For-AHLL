import { useEffect, useState } from "react";
import { addDays } from "date-fns";
import sponsorsService from "../../services/sponsors.service";
import corporateReportsService from "../../services/corporateReports.service";
import { DateRangePicker } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import Loader from "../Billing/Loader";
import moment from "moment";
import { dateNew } from "../Billing/ReUsableFunctions";
import Pagination from "../../components/Billing/Pagination";
import { paginateIndex } from "../../components/Billing/ReUsableFunctions";
import React from "react";
import { corporateSchema } from '../../schemaFiles/corporateSchema'
import Router from "next/router";
import * as XLSX from "xlsx";


const CorporateBillingDashBoard = () => {
    const [state, setState] = useState([
        {
            startDate: new Date(),
            endDate: addDays(new Date(), 0),
            key: "selection",
        },
    ]);
    const [currentPage, setCurrentPage] = useState(1);
    const [postPerPage, setPostPerPage] = useState(10);
    const [disablePrevious, setDisablePrevious] = useState(false);
    const [disableNext, setDisableNext] = useState(false);
    const [loading, setLoading] = useState(false);
    const [employersList, setEmployersList] = useState([]);
    const [displayDatePicker, setDisplayDatePicker] = useState(false);
    const [selectedEmployer, setSelectedEmployer] = useState('');
    const [getDataFromDates, setGetDataFromDates] = useState([]);
    const [orderDataByFilter, setOrderDataByFilter] = useState([]);
    const [allDataFromStatus, setAllDataFromStatus] = useState([]);
    // const [ showData, setShowData] = useState(false);
    const [resultData, setResltData] = useState([])
    const [showExportBtn, setShowExportBtn] = useState(false);
    const [corporateAggrements, setCorporateAggrements] = useState([]);
    const [selectedAggrement, setSelectedAggrement] = useState('');
    const [storeAllData, setStoreAllData] = useState([]);
    const [loadingData, setLoadingData] = useState(false)
    const [fromDateFilter, setFromDateFilter] = useState(
        state?.[0]?.startDate.toLocaleDateString()
    );
    const [resultArrayData, setResultArrayData] = useState<any>([]);

    const [toDateFilter, setToDateFilter] = useState(
        addDays(state?.[0]?.endDate, 0).toLocaleDateString()
    );

    let corporateSchema = {
        PatientName: "",
        UHID: "",
        MobileNo: '',
        FacilityName: '',
        BillDate: '',
        OrderId: '',
        ServiceName: '',
        AgreementName: '',
        EmployerName: '',
        EmployeeId: '',
        TotalAfterDiscount: '',
    };





    const getEmployers = async () => {
        const sponsors = await sponsorsService.getEmployers();
        setEmployersList(sponsors?.data?.employers);
        // console.log(sponsors?.data?.employers, "getEmployers");
    }
    const getAgreementsByEmployer = async (employerId: any) => {
        if (employerId != 'none' || employerId != '' || employerId != null || employerId != undefined) {
            const getItems = await sponsorsService.getAgreementBySponsorId(employerId);
            console.log(getItems?.data, `getItems`);
            setCorporateAggrements(getItems?.data?.agreements);
        }
        else {
            setCorporateAggrements([]);
        }
    }

    const getFromDate = (item: any) => {
        setState([item.selection]);
        let fromDate = item?.selection?.startDate.toLocaleDateString();
        let toDate = item?.selection?.endDate.toLocaleDateString();

        setFromDateFilter(fromDate);
        setToDateFilter(toDate);
        setDisplayDatePicker(false);
        console.log(fromDate, toDate, item, "setting to date");
    };

    const filterBySponsor = (e: any) => {
        setSelectedEmployer(e.target.value);
        if (e.target.value === "none") {
            //   getData(fromDateFilter, toDateFilter);
        } else {
            let tempData = getDataFromDates?.filter(
                (orders: any) => orders?.employerInfo.employerId === e.target.value
            );
            console.log("filterBySponsor", tempData)
            setOrderDataByFilter(tempData);
            setAllDataFromStatus(tempData);
        }

        getAgreementsByEmployer(e.target.value);
    };

    const filterByAggrement = (e: any) => {
        // setSelectedEmployer(e.target.value);
        if (e.target.value === "none") {
        } else {
            let tempData = getDataFromDates?.filter(
                (orders: any) => orders?.agreementInfo.agreementId === e.target.value
            );
            console.log("filterByAggrement", tempData)
            setOrderDataByFilter(tempData);
            setAllDataFromStatus(tempData);
        }

        console.log(e.target.value, "Byaggrement")
        setSelectedAggrement(e.target.value);
    };

    /*====================== Pagination Number Logic method Starts   ====================== */
    // Re usable Pagination code in ServiceByStatus Component this paginateIndex Function coming from ServieByStatus Component
    const currentPost = paginateIndex(
        currentPage,
        postPerPage,
        orderDataByFilter
    );
    const paginate = (pageNumber: number) => {
        setCurrentPage(pageNumber),
            setDisablePrevious(false),
            setDisableNext(false),
            pageNumber * postPerPage >= orderDataByFilter.length
                ? setDisableNext(true)
                : setDisableNext(false),
            pageNumber <= 1 ? setDisablePrevious(true) : setDisablePrevious(false);
    };

    let indexOfLastPost = currentPage * postPerPage;
    let indexOfFirstPost = indexOfLastPost - postPerPage;
    let currentPostInPage = orderDataByFilter.slice(
        indexOfFirstPost,
        indexOfLastPost
    );

    const getData = async (fromDateFilter: any, toDateFilter: any) => {
        // setLoading(true);
        setOrderDataByFilter([]);
        try {
            let fromUnix;
            let passingToDate;
            let toUnix;
            fromUnix = moment(fromDateFilter).unix();
            if (!fromUnix) {
                passingToDate = moment(toDateFilter, "DD/MM/YYYY").unix();
                toUnix = passingToDate + 86399;
                fromUnix = moment(fromDateFilter, "DD/MM/YYYY").unix();
            } else {
                passingToDate = moment(toDateFilter).unix();
                toUnix = passingToDate + 86399;
            }
            console.log(
                fromUnix,
                toUnix,
                fromDateFilter,
                toDateFilter,
                `toDateFiltertoDateFilter`
            );
            const corporateData = await corporateReportsService.getCorporateReportsData(
                fromUnix,
                toUnix, selectedEmployer, selectedAggrement
            );
            console.log(corporateData, `corporateData`);
            setOrderDataByFilter(corporateData?.data?.corporateReports);
            setGetDataFromDates(corporateData?.data?.corporateReports);
            setStoreAllData(corporateData?.data?.corporateReports);
        } catch (error: any) {
            console.log(error.message);
        }
        // setLoading(false);
    };
    var resultArray: any = [];
    const onSubmitHandler = async (allDataFromStatus: any) => {
        setLoading(true);
        const corporateData = await corporateReportsService.getCorporateReportsData(moment(fromDateFilter, "DD/MM/YYYY").unix(), moment(toDateFilter, "DD/MM/YYYY").unix() + 86399, selectedEmployer, selectedAggrement);
        setAllDataFromStatus(corporateData?.data?.corporateReports)
        var customerInfoData = [];
        var len = corporateData?.data?.corporateReports.length
        for (let ele of corporateData?.data?.corporateReports) {
            customerInfoData.push(ele);
            if (ele?.lineItems?.length > 1) {
                for (let j = 0; j < ele?.lineItems?.length; j++) {
                    corporateSchema.PatientName = ele?.customerInfo?.fullName;
                    corporateSchema.UHID = ele?.customerInfo?.appUserDisplayId;
                    corporateSchema.MobileNo = ele?.customerInfo.phone;
                    corporateSchema.FacilityName = ele?.facilityInfo?.facilityName;
                    corporateSchema.BillDate = ele.metaInfo?.createdAt ? dateNew(ele.metaInfo?.createdAt) : "";
                    corporateSchema.OrderId = ele?.orderId;
                    corporateSchema.ServiceName = ele?.lineItems[j]?.itemName;
                    corporateSchema.AgreementName = ele?.agreementInfo?.agreementName
                    corporateSchema.EmployerName = ele?.employerInfo?.employerName
                    corporateSchema.EmployeeId = ele?.employerInfo?.employeeId
                    corporateSchema.TotalAfterDiscount = ele?.totalAfterDiscount;
                    resultArray.push(corporateSchema);
                    corporateSchema = {
                        PatientName: "",
                        UHID: "",
                        MobileNo: '',
                        FacilityName: '',
                        BillDate: '',
                        OrderId: '',
                        ServiceName: '',
                        AgreementName: '',
                        EmployerName: '',
                        EmployeeId: '',
                        TotalAfterDiscount: '',
                    }

                }
            }
            else {
                corporateSchema.PatientName = ele?.customerInfo?.fullName
                corporateSchema.UHID = ele?.customerInfo?.appUserDisplayId
                corporateSchema.MobileNo = ele?.customerInfo.phone;
                corporateSchema.FacilityName = ele?.facilityInfo?.facilityName;
                corporateSchema.BillDate = ele.metaInfo?.createdAt ? dateNew(ele.metaInfo?.createdAt) : "";
                corporateSchema.OrderId = ele?.orderId;
                corporateSchema.ServiceName = ele?.lineItems[0]?.itemName;
                corporateSchema.AgreementName = ele?.agreementInfo?.agreementName
                corporateSchema.EmployerName = ele?.employerInfo?.employerName
                corporateSchema.EmployeeId = ele?.employerInfo?.employeeId
                corporateSchema.TotalAfterDiscount = ele?.totalAfterDiscount
                resultArray.push(corporateSchema);
                corporateSchema = {
                    PatientName: "",
                    UHID: "",
                    MobileNo: '',
                    FacilityName: '',
                    BillDate: '',
                    OrderId: '',
                    ServiceName: '',
                    AgreementName: '',
                    EmployerName: '',
                    EmployeeId: '',
                    TotalAfterDiscount: '',
                }
            }

        }

        setResltData(resultArray);
        setShowExportBtn(true);
        setLoading(false);
    }


    const downloadExcel = async () => {
        setLoading(true);
        const worksheet = XLSX.utils.json_to_sheet(resultData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
        XLSX.writeFile(workbook, "DataSheet.xlsx");
        setLoading(false);
    }
    const clearFilter = () => {
        setOrderDataByFilter([]);
        setSelectedEmployer('');
        setSelectedAggrement('');
        setShowExportBtn(false);
        // getData(fromDateFilter, toDateFilter);
        setAllDataFromStatus([]);
        // setCurrentPage(1);
    };

    useEffect(() => {
        getEmployers();
        getData(fromDateFilter, toDateFilter);
    }, [])

    console.log(loading, 'loading');

    return (<>

        <div className="flex flex-col max-h-[49rem]">
            <div className="p-4 bg-primary-150">
                <div className="flex">
                    <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ">
                        <label className="block ml-1 text-secondary-700 text-sm font-bold mb-2">
                            Filter By Date
                        </label>
                        <div className="datepicker relative form-floating mb-3 xl:w-64 flex">
                            <input
                                type="text"
                                onClick={() => setDisplayDatePicker(true)}
                                value={fromDateFilter + " - " + toDateFilter}
                                readOnly
                                className=" form-control px-4 py-1.5 w-60 text-base font-normal text-secondary-500 bg-onPrimary bg-clip-padding border border-solid border-secondary-300 rounded transition ease-in-out m-0 focus:text-gray-700 focus:bg-onPrimary focus:border-primary-600 focus:outline-none"
                                placeholder="Select a date"
                            />
                            {displayDatePicker ? (
                                <svg
                                    onClick={() => setDisplayDatePicker(false)}
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-6 w-6 mt-1 ml-1 hover:cursor-pointer"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            ) : null}
                        </div>
                        {displayDatePicker ? (
                            <div className="absolute z-10 ">
                                <DateRangePicker
                                    // showSelectionPreview={true}
                                    onChange={(item) => getFromDate(item)}
                                    moveRangeOnFirstSelection={false}
                                    months={2}
                                    ranges={state}
                                    direction="horizontal"
                                />
                            </div>
                        ) : null}
                    </div>

                    <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                        <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                            Filter By Sponsor
                        </label>
                        <select
                            onChange={(e) => filterBySponsor(e)}
                            className="max-w-sm h-10 focus:ring-primary-500 cursor-pointer focus:border-primary-500   sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                            value={selectedEmployer}
                        >
                            <option value="">Select All</option>
                            {
                                employersList?.map((employer: any, idx: any) =>
                                    <option value={employer?.employerId}>{employer?.employerName}</option>
                                )
                            }

                        </select>
                    </div>

                    <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                        <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                            Filter By Aggrement(s)
                        </label>
                        <select
                            onChange={(e) => filterByAggrement(e)}
                            className="max-w-sm h-10 focus:ring-primary-500 cursor-pointer focus:border-primary-500   sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                            value={selectedAggrement}
                        >
                            <option value="">Select All</option>
                            {
                                corporateAggrements?.map((aggrement: any, idx: any) =>
                                    <option value={aggrement?.agreementId}>{aggrement?.agreementName}</option>
                                )
                            }

                        </select>
                    </div>

                    <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">

                        <button
                            onClick={onSubmitHandler}
                            className="bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
                        >
                            Submit
                        </button>
                    </div>
                    {showExportBtn ? (
                        <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">

                            <button
                                onClick={() => downloadExcel()}
                                className="bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
                            >
                                Export
                            </button>
                        </div>
                    ) : null}
                    <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">

                        <button
                            onClick={clearFilter}
                            className="bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
                        >
                            Reset Filters
                        </button>
                    </div>

                </div>
            </div>

            <div className="mt-3 relative">
                {orderDataByFilter?.length >= 10 ? (
                    <div className="items-end ">
                        <Pagination
                            postPerPage={postPerPage}
                            totalPosts={orderDataByFilter.length}
                            paginate={paginate}
                            currentPage={currentPage}
                            setCurrentPage={setCurrentPage}
                            disablePrevious={disablePrevious}
                            setDisablePrevious={setDisablePrevious}
                            disableNext={disableNext}
                            setDisableNext={setDisableNext}
                        />
                    </div>
                ) : (
                    ""
                )}
            </div>

            <div className="-my-2 sm:-mx-6 lg:-mx-8 mt-1 pb-12">
                <div className="py-2 align-middle sm:px-6 lg:px-8">
                    <div className=" max-h-[42rem] border-b border-gray-200 sm:rounded-lg">
                        {
                            loading  ?
                                <Loader /> :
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
                                                Patient Name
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
                                                Mobile No
                                            </th>
                                            <th
                                                scope="col"
                                                className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                            >
                                                Facility Name
                                            </th>
                                            <th
                                                scope="col"
                                                className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                            >
                                                Bill Date
                                            </th>
                                            <th
                                                scope="col"
                                                className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                            >
                                                Bill No
                                            </th>
                                            <th
                                                scope="col"
                                                className="font-bold px-6 py-3 text-center text-xs text-secondary-500 uppercase tracking-wider"
                                            >
                                                Service Name
                                            </th>
                                            <th
                                                scope="col"
                                                className="font-bold px-6 py-3 text-center text-xs text-secondary-500 uppercase tracking-wider"
                                            >
                                                Agreement Name
                                            </th>
                                            <th
                                                scope="col"
                                                className="font-bold px-6 py-3 text-center text-xs text-secondary-500 uppercase tracking-wider"
                                            >
                                                Employer Name
                                            </th>
                                            <th
                                                scope="col"
                                                className="font-bold px-6 py-3 text-center text-xs text-secondary-500 uppercase tracking-wider"
                                            >
                                                Employe Id
                                            </th>
                                            <th
                                                scope="col"
                                                className="font-bold px-6 py-3 text-center text-xs text-secondary-500 uppercase tracking-wider"
                                            >
                                                Total Amount
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="w-full bg-gray-100">

                                        {
                                            allDataFromStatus?.length > 0 ?
                                                allDataFromStatus?.map((contest: any, idx: any) => (
                                                    <tr className="" key={idx}>
                                                        <td
                                                            scope="col"
                                                            className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                                        >
                                                            {idx + 1}
                                                        </td>

                                                        <td
                                                            scope="col"
                                                            className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                                        >
                                                            {contest?.customerInfo?.fullName}
                                                        </td>
                                                        <td
                                                            scope="col"
                                                            className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                                        >
                                                            {contest?.customerInfo?.appUserDisplayId}
                                                        </td>

                                                        <td
                                                            scope="col"
                                                            className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                                        >
                                                            {contest?.customerInfo?.phone}
                                                        </td>
                                                        <td
                                                            scope="col"
                                                            className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                                        >
                                                            {contest?.facilityInfo?.facilityName}
                                                        </td>
                                                        <td
                                                            scope="col"
                                                            className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                                        >
                                                            {contest?.metaInfo?.createdAt ? dateNew(contest?.metaInfo?.createdAt) : ""}
                                                        </td>
                                                        <td
                                                            scope="col"
                                                            className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                                        >
                                                            {contest?.orderId}
                                                        </td>
                                                        <td
                                                            scope="col"
                                                            className="font-bold px-6 py-3 text-center text-xs text-secondary-500 uppercase tracking-wider"
                                                        >
                                                            Service Name
                                                        </td>
                                                        <td
                                                            scope="col"
                                                            className="font-bold px-6 py-3 text-center text-xs text-secondary-500 uppercase tracking-wider"
                                                        >
                                                            {contest?.agreementInfo?.agreementName}
                                                        </td>
                                                        <td
                                                            scope="col"
                                                            className="font-bold px-6 py-3 text-center text-xs text-secondary-500 uppercase tracking-wider"
                                                        >
                                                            {contest?.employerInfo?.employerName}
                                                        </td>
                                                        <td
                                                            scope="col"
                                                            className="font-bold px-6 py-3 text-center text-xs text-secondary-500 uppercase tracking-wider"
                                                        >
                                                            {contest?.employerInfo?.employeeId}
                                                        </td>
                                                        <td
                                                            scope="col"
                                                            className="font-bold px-6 py-3 text-center text-xs text-secondary-500 uppercase tracking-wider"
                                                        >
                                                            {contest?.totalAfterDiscount}
                                                        </td>
                                                    </tr>

                                                )) : null
                                        }

                                    </tbody>
                                </table>
                        }
                    </div>
                </div>
            </div>
        </div>

    </>)
}
export default CorporateBillingDashBoard


