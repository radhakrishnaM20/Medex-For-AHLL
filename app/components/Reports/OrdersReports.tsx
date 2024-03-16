//@ts-nocheck

import React, { useEffect, useState } from 'react';
import router, { useRouter } from "next/router";
import axios from 'axios';
import Loader from '../Billing/Loader';
import { Combobox } from "@headlessui/react";
import reportCongif from '../../services/reportConfig.service';
import AlertMesseages from "../Billing/AlertMesseages";
import { useAppSelector } from '../../redux/hooks';
import { PREFERENCE_TYPES } from '../../constants';
import Modal from '../Billing/Modal';
import ReportsPopUp from './reporstPopUp';
import { DatePicker, Button } from "antd";
import { paginateIndex } from "../Billing/ReUsableFunctions";
import "antd/dist/antd.css";
import GenerateReportPopup from './GenerateReportPopup';

const moment = require("moment");
const { RangePicker } = DatePicker;


function classNames(...classes: (string | boolean)[]) {
    return classes.filter(Boolean).join(" ");
}

function OrdersReports() {
    const DEFAULT_DATE_RANGE: any = [
        moment().subtract(0, "d").startOf("day"),
        moment().endOf("day"),
    ];
    const [currentPage, setCurrentPage] = useState(1);
    const [postPerPage, setPostPerPage] = useState(10);
    const [reportsData, setReportsData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedFields, setSelectedFields] = useState<any>([]);
    const [availableFields, setAvailableFields] = useState<any>([]);
    const [favouriteListArr, setFavouriteListArr] = useState<any>([]);
    const [selectedFavList, setSelectedFavList] = useState();
    const [reportSelected, setReportSelected] = useState(false);
    const [reports, setReports] = useState([]);
    const [FavrouitName, setFavouriteName] = useState();
    const [reportId, setReportId] = useState();
    const [alertMessageStatus, setAlertMessageStatus] = useState(false);
    const [openDialogBox, setOpenDialogBox] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [categories, setCategories] = useState([])
    const [reportInfo, setReportInfo] = useState([])
    const [showModal, setShowModal] = useState(false)
    const [orderDataByFilter, setOrderDataByFilter] = useState([]);
    const [dateParams, setDateParams] = useState([])
    const [dateParamField, setDateParamField] = useState("");
    const [selectedCategory, setSelectedCategory] = useState();
    const [reportName, setReportName] = useState();
    const [favListName, setFavListName] = useState();
    const [dateFilters, setDateFilters] = useState<any>({
        from: DEFAULT_DATE_RANGE[0].unix(),
        to: DEFAULT_DATE_RANGE[1].unix(),
    });
    let facilityName = "";
    const [selectedDateRanges, setSelectedDateRanges] =
        useState<any>(DEFAULT_DATE_RANGE);
    const [openCalendar, setOpenCalendar] = useState<boolean>(false);

    useEffect(() => {
        getReports();

    }, [])

    const { authToken }: any = useRouter().query;



    const fetchReportsData = async (queryData: any) => {
        console.log(`queryData`, queryData)
        setReportInfo(queryData)
        setSelectedFields([]);
        setSelectedFavList('');
        setFavouriteName('');
        setLoading(true);
        try {
            const headers = {
                'Content-Type': 'application/json'
            };

            const data = {
                query: `query MyQuery {
                    __type(name: "ahll_reports_${queryData?.view_name}") {
                      fields {
                        name
                      }
                    }
                  }`,
                variables: {}
            };
            const response = await axios.post('http://localhost:8080/v1/graphql', data, { headers });


            const dateQuery = {
                query: `query MyQuery {
                    ahll_reports_ahll_reports {
                      datefilter
                      reportname
                    }
                  }`
            }

            const datefilters = await axios.post('http://localhost:8080/v1/graphql', dateQuery, { headers });
            const dateFields = datefilters?.data?.data?.ahll_reports_ahll_reports?.find((res) => res?.reportname === queryData?.reportname)

            let dateArray = dateFields?.datefilter?.split(', ');
            dateArray = dateArray.map(date => date.replace('/', '').replace(/"/g, ''));

            setDateParams(dateArray?.length ? dateArray : [])
            console.log(dateArray, "responseData")
            setAvailableFields(response?.data?.data?.__type?.fields)
            // setReportsData(responseData);
        } catch (error) {
            console.error('Error:', error);
        }
        setLoading(false);
    };


    const handleReportChange = async (event: any) => {
        setReportName(event.target.value)
        setReportSelected(true);
        const selectedOption = reports.find(report => report.reportname === event.target.value);
        console.log(`selectedOption`, event.target.value)

        // const reportId = reports.find(report => report.name === event.target.value)?.reportConfigId;

        // const FavList = await reportCongif.getFavoriteList(reportId).then((response) => {
        //     console.log(response?.data?.favoriteReport, "responsefROMtHEfAVlIST")
        //     const favoriteReport = response?.data?.favoriteReport;
        //     if (favoriteReport) {
        //         if (Array.isArray(favoriteReport)) {
        //             setFavouriteListArr(favoriteReport);
        //         } else {
        //             setFavouriteListArr([favoriteReport]);
        //         }
        //     } else {
        //         console.error("Response does not contain favoriteReport:", response);
        //     }
        // }).catch((err) => {
        //     console.log(err);
        // });

        // setReportId(reportId);
        fetchReportsData(selectedOption);
    };


    const handleCategoryChange = async (event: any) => {
        setSelectedCategory(event?.target?.value);
        setReports(getScopes.filter((res) => res?.category !== event?.target?.value))
    };
    const handleHandleParams = async (event: any) => {
        setDateParamField(event?.target?.value)
    };


    const handleFieldSelection = (e: any) => {
        const selectedField: string = e.target.value;
        if (!selectedFields.includes(selectedField)) {
            setSelectedFields([...selectedFields, selectedField]);
            setAvailableFields(availableFields?.filter(field => field !== selectedField));
        }
        setAvailableFields([...availableFields, e])
    };

    const handleRemoveField = (fieldToRemove: any) => {
        console.log(`fieldToRemove`, fieldToRemove)
        setSelectedFields(selectedFields?.filter(field => field !== fieldToRemove));
        // setAvailableFields(availableFields?.filter(field => field !== selectedFields));
        setAvailableFields([...availableFields, fieldToRemove]);
    };

    const downloadCSV = () => {
        if (reportsData.length === 0) {
            alert("No data available to download.");
            return;
        }
        const csvRows = [];
        const headers = selectedFields;
        csvRows.push(headers.join(','));

        reportsData.forEach(report => {
            const values = selectedFields.map(field => report[field] ?? ''); // If a value is undefined, replace it with an empty string
            csvRows.push(values.join(','));
        });

        const csvContent = "data:text/csv;charset=utf-8," + csvRows.join('\n');
        const encodedUri = encodeURI(csvContent);

        // Create a link element and trigger the download
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "report.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };
    const generateReport = async () => {

        let fromDate = epochToDate(dateFilters?.from)
        let todate = epochToDate(dateFilters?.to)


        setOpenDialogBox(true)



        let fieldName = `ahll_reports_${reportInfo?.view_name}`;

        if (dateParamField) {
            fieldName = `ahll_reports_${reportInfo?.view_name}(where: {${dateParamField?.replace(/\s+/g, '_')}:{_gte: "${fromDate}",_lte:"${todate}"}})`;

        }

        let query = "query MyQuery {\n";
        query += `${fieldName} {\n`;
        selectedFields.forEach(field => {
            query += `    ${field}\n`;
        });
        query += "  }\n";
        query += "}\n";

        const data = {
            query: query,
            variables: {}
        }
        console.log(`selectedFields`, query)

        const headers = {
            'Content-Type': 'application/json'
        };
        const response = await axios.post('http://localhost:8080/v1/graphql', data, { headers });
        console.log(response?.data?.data?.[fieldName], "responseData")
        const newData = response?.data?.data?.[`ahll_reports_${reportInfo?.view_name}`];
        console.log(`newData`, newData)
        setReportsData(prevData => [...prevData, ...newData]);


    };

    const handleDragStart = (e, field) => {
        e.dataTransfer.setData('text/plain', field);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
    };


    const onDateChange = (dates: any, dateStrings: any) => {

        setSelectedDateRanges(dates);
        // remove filter and close calendar if there were no dates selected
        if (!dates) {
            setOpenCalendar(false);
            setDateFilters({});
        }
    };
    const onDaterangeCancel = () => {
        setOpenCalendar(false);
        // setting api last used date ranges in calendar UI accordingly
        if (!dateFilters.from || !dateFilters.to) {
            setSelectedDateRanges(null);
        } else {
            setSelectedDateRanges([
                moment(dateFilters.from * 1000),
                moment(dateFilters.to * 1000),
            ]);
        }
    };

    // dates -> [Moment, Moment],  dateStrings: [string, string]
    const addDateFilter = () => {
        const dates = selectedDateRanges;
        if (dates && dates.length === 2) {
            const dateFilters = {
                from: dates[0].startOf("day").unix(),
                to: dates[1].endOf("day").unix(),
            };
            setDateFilters(dateFilters);
        } else {
            setDateFilters({});
        }
        setOpenCalendar(false);
    };

    const handleDropAvailable = (e) => {
        const field = e.dataTransfer.getData('text/plain');
        setSelectedFields([...selectedFields, field]);
        setAvailableFields(availableFields.filter(f => f !== field));
    };
    function epochToDate(epochTimestamp) {
        const epochMilliseconds = epochTimestamp * 1000;
        const date = new Date(epochMilliseconds);
        return date.toISOString().slice(0, -1);
    }
    const currentPost = paginateIndex(
        currentPage,
        postPerPage,
        orderDataByFilter
    );
    const paginate = (pageNumber: number) => {
        setCurrentPage(pageNumber),
            setDisablePrevious(false),
            setDisableNext(false),
            pageNumber * postPerPage >= orderDataByFilter?.length
                ? setDisableNext(true)
                : setDisableNext(false),
            pageNumber <= 1 ? setDisablePrevious(true) : setDisablePrevious(false);
    };

    let indexOfLastPost = currentPage * postPerPage;
    let indexOfFirstPost = indexOfLastPost - postPerPage;
    let currentPostInPage = orderDataByFilter?.slice(
        indexOfFirstPost,
        indexOfLastPost
    );



    const handleDropSelected = (e) => {
        e.preventDefault();
        const field = e.dataTransfer.getData('text/plain');
        setSelectedFields([...selectedFields, field])
        if (!selectedFields.includes(field)) {
            setSelectedFields([...selectedFields, field]);
            setAvailableFields(availableFields.filter(item => item !== field));
        }
    };

    const handleFieldClick = (field) => {
        setSelectedFields([...selectedFields, field])
        if (!selectedFields.includes(field)) {
            setSelectedFields([...selectedFields, field]);
            setAvailableFields(availableFields.filter(item => item?.name !== field));
        } else {
            setSelectedFields(selectedFields.filter(f => f !== field));
        }
    };


    const getFavListOnSelection = async (e: any) => {
        const FavList = await reportCongif.getFavoriteList(reportName, authToken).then((response) => {
            console.log(response, "responsefROMtHEfAVlIST")
            const favoriteReport = response?.data?.reportTemplate;
            if (favoriteReport) {
                if (Array.isArray(favoriteReport)) {
                    setFavouriteListArr(favoriteReport);
                } else {
                    setFavouriteListArr([favoriteReport]);
                }
            } else {
                console.error("Response does not contain favoriteReport:", response);
            }
        }).catch((err) => {
            console.log(err);
        });

    };

    const onSelectFavList = (item: any) => {
        console.log(item, "yuuuhuuuu")
        let selectedList = [];
        selectedList = favouriteListArr.find((list: any) => list?.favReportName === item);

        console.log(availableFields,selectedList?.favReportColumns, "thisselectedList")
        setSelectedFields(selectedList?.favReportColumns)

        // if (availableFields.includes(selectedList?.favReportColumns)) {
        //     setAvailableFields(availableFields.filter(item => item?.name !== selectedList?.favReportColumns))
        // }
        if (selectedList?.favReportColumns) {
            const selectedColumns = selectedList?.favReportColumns;
            const filteredFields = availableFields.filter(field => !selectedColumns.includes(field.name));
            setAvailableFields(filteredFields);
        }
    }
        let getScopes = useAppSelector((state: any) => state?.preferences)?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.REPORTS_TEMPLATE_CONFIG)?.preferenceInfo?.reportTemplates;

        const getReports = async () => {
            const uniqueCategories = [...new Set(getScopes?.map(item => item.category))];
            setCategories(uniqueCategories)
            console.log(`uniqueCategories`, uniqueCategories)

        }

        const favouriteName = (e) => {
            let Name = e?.target?.value
            setFavouriteName(Name);
        }

        console.log(selectedFields, "selectedFields")

        const createFavrouitList = async () => {

            if (FavrouitName === '' || FavrouitName === null || FavrouitName === 'undefined') {
                setAlertMessage("Please add required details before proceeding");
                setAlertMessageStatus(true);
                return;
            }

            const FavouriteListSchema = {
                reportCategory: selectedCategory,
                reportName: reportName,
                favReportName: FavrouitName,
                favReportColumns: selectedFields
            }
            let list = await reportCongif.addFavoriteList(FavouriteListSchema);
            setAlertMessage("Favrouit List Created");
            setAlertMessageStatus(true);
            setFavouriteName('');
            console.log(list, "thisListonPostAPICall")
        }


        const clearFilter = () => {
            // setOrderDataByFilter([]);
            // setOrderDataByFilter(storeAllData)
            // console.log("storeAllDatastoreAllData", storeAllData)
            // setOrderStatus("none");
            // setPatientName("");
            // setPhoneNumber("");
            // setOrderFilterBy("none");
            // setUser(false)
            // // getData(fromDateFilter, toDateFilter);
            // // setAllDataFromStatus([]);
            // setCurrentPage(1);
            // setDateFilters(
            //   {
            //     from: DEFAULT_DATE_RANGE[0].unix(),
            //     to: DEFAULT_DATE_RANGE[1].unix(),
            //   }
            // )
            // setSelectedDateRanges(
            //   DEFAULT_DATE_RANGE
            // );

        };

        return (
            <div>
                <AlertMesseages
                    open={alertMessageStatus}
                    setOpen={setAlertMessageStatus}
                    message={alertMessage}
                />
                <div className="px-4 sm:px-6 lg:px-8">
                    <div className="sm:flex sm:items-center">
                        <div className="sm:flex-auto">
                            <h1 className="text-xl bg-surface text-center font-sm  mb-2 h-10 mt-5">
                                Reports
                            </h1>
                        </div>
                    </div>
                    <div className='p-4 pt-8 bg-surface pb-4'>

                        <div className='flex justify-left'>
                            <div className="sm:col-span-1 pr-4">
                                <legend className="text-left pt-2 text-sm font-lg text-gray-900  text-base font-bold leading-6">Select Category</legend>
                                <select onChange={handleCategoryChange} className="cursor-pointer hover:bg-gray-100 text-sm divide-y divide-gray-100 rounded-lg shadow w-64 dark:bg-gray-700">
                                    <option className='' value="">Select a Category</option>
                                    {categories?.map((res, index) => (
                                        <option key={index} value={res}>{res}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="sm:col-span-1 pr-4">
                                <legend className="text-left pt-2 text-sm font-lg text-gray-900  text-base font-bold leading-6">Select Report</legend>
                                <select onChange={handleReportChange} className="cursor-pointer hover:bg-gray-100 text-sm divide-y divide-gray-100 rounded-lg shadow w-64 dark:bg-gray-700">
                                    <option className='' value="">Select a report</option>
                                    {reports.map((report, index) => (
                                        <option key={index} value={report.reportname}>{report.reportname}</option>
                                    ))}
                                </select>
                            </div>
                            {reportSelected ? <div>
                                <legend className="text-left pt-2 text-sm font-md text-gray-700  text-base font-bold leading-6">Favrouit List</legend>
                                <div className="relative w-64 rounded-md h-10 border border-black-300 px-3 py-2 shadow-sm focus-within:border-black-600 focus-within:ring-1 focus-within:ring-black-600">
                                    <Combobox
                                        onChange={(item: any) => {
                                            onSelectFavList(item);
                                        }}
                                        name="list"
                                        value={selectedFavList}
                                    >
                                        <Combobox.Input
                                            id="list"
                                            type="text"
                                            placeholder="Select your favs..."
                                            onChange={(e: any) => {
                                                getFavListOnSelection(e);
                                            }}
                                            className="block w-64 rounded-md h-[2.4rem] -mt-2 border-0 -ml-[.8rem] px-3 py-2 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                        />
                                        {console.log(favouriteListArr?.map(item => item?.favReportName), "favouriteListArr")}
                                        <Combobox.Options className="overflow-y-auto h-80">
                                            {favouriteListArr ?
                                                favouriteListArr?.map((item: any, idx: any) => (
                                                    <Combobox.Option
                                                        key={idx}
                                                        value={item?.favReportName}
                                                        className={({ active }) =>
                                                            classNames(
                                                                "relative hover:bg-indigo-600 hover:text-white text-gray-900 cursor-default select-none py-2 pl-3 pr-9 bg-gray-50 rounded-md z-50",
                                                                active
                                                                    ? "hover:bg-indigo-600 hover:text-white text-gray-900 bg-gray-50"
                                                                    : "text-gray-900 bg-gray-50"
                                                            )
                                                        }
                                                    >
                                                        {({ active, selected }) => (
                                                            <>
                                                                <li>
                                                                    <div className="flex overflow-x-auto">
                                                                        <span
                                                                            className={classNames(
                                                                                "truncate",
                                                                                selected && "font-semibold"
                                                                            )}
                                                                        >
                                                                            <div className="text-sm pl-6">
                                                                                <span className="text-sm">
                                                                                    {item?.favReportName}
                                                                                </span>
                                                                            </div>
                                                                        </span>
                                                                    </div>
                                                                </li>
                                                                {selected && (
                                                                    <span
                                                                        className={classNames(
                                                                            "absolute inset-y-0 right-0 flex items-center pr-4",
                                                                            active
                                                                                ? "text-white"
                                                                                : "text-indigo-600"
                                                                        )}
                                                                    ></span>
                                                                )}
                                                            </>
                                                        )}
                                                    </Combobox.Option>
                                                )) : null}
                                        </Combobox.Options>
                                    </Combobox>
                                </div>
                            </div> : null}
                            {dateParams?.length > 0 ?
                                <div className="sm:col-span-1 pr-4 ml-5">
                                    <legend className="text-left pt-2 text-sm font-lg text-gray-900  text-base font-bold leading-6">Select Date Field</legend>
                                    <select onChange={handleHandleParams} className="cursor-pointer hover:bg-gray-100 text-sm divide-y divide-gray-100 rounded-lg shadow w-64 dark:bg-gray-700">
                                        <option className='' value="">Select a Date Field</option>
                                        {dateParams?.map((res, index) => (
                                            <option key={index} value={res}>{res}</option>
                                        ))}
                                    </select>
                                </div>

                                : null}

                        </div>
                        {dateParamField ?
                            <div className='flex justify-left'>

                                <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                                    <legend className="text-left pt-2 text-sm font-lg text-gray-900  text-base font-bold leading-6">Filter By Date</legend>

                                    <RangePicker
                                        className="datepicker relative form-floating mb-3 xl:w-64 flex h-10"
                                        ranges={{
                                            Today: [moment().startOf("day"), moment().endOf("day")],
                                            "Last Week": [
                                                moment().subtract(6, "d").startOf("day"),
                                                moment().endOf("day"),
                                            ],
                                            "This Month": [
                                                moment().startOf("month"),
                                                moment().endOf("month"),
                                            ],
                                        }}
                                        open={openCalendar}
                                        onChange={onDateChange}
                                        disabledDate={(current) => current?.isAfter(moment())}
                                        onOpenChange={(value: boolean) => {
                                            console.log({ value });
                                            value && setOpenCalendar(true);
                                        }}
                                        value={selectedDateRanges}
                                        renderExtraFooter={() => {
                                            return (
                                                <>
                                                    <Button
                                                        type="primary"
                                                        size={"small"}
                                                        className="float-right mt-2"
                                                        onClick={addDateFilter}
                                                    >
                                                        Ok
                                                    </Button>
                                                    <Button
                                                        type="default"
                                                        size={"small"}
                                                        className="float-right mt-2 mr-2"
                                                        onClick={onDaterangeCancel}
                                                    >
                                                        Cancel
                                                    </Button>
                                                </>
                                            );
                                        }}
                                    />



                                </div>


                                <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">
                                    {/* <label className="block text-gray-700 text-sm font-bold mb-2">Reset Filters</label> */}
                                    <button
                                        onClick={clearFilter}
                                        className="bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
                                    >
                                        Reset Filters
                                    </button>
                                    {/* <div className='ml-auto'>
                            <button
                                onClick={downloadCSV}
                                className="h-10 bg-transparent hover:bg-primary-500 mr-1 text-primary-700 font-semibold hover:text-white py-1 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
                            >
                                Download CSV
                            </button>
                        </div> */}
                                    {selectedFields?.length > 0 ?
                                        <div className='ml-auto'>
                                            <button
                                                onClick={generateReport}
                                                className="h-10 ml-10 bg-transparent hover:bg-primary-500 mr-1 text-primary-700 font-semibold hover:text-white py-1 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
                                            >
                                                Generate Report
                                            </button>
                                        </div>
                                        : null}
                                </div>
                            </div>

                            : null}



                    </div>
                    {
                        availableFields?.length > 0 ?
                            <>
                                <div className='mt-2 h-96 flex '>
                                    <div multiple className="max-w-3xl rounded-lg w-96 mr-24 border-2 overflow-scroll"
                                        onDragOver={handleDragOver}
                                        onDrop={handleDropAvailable}>
                                        <legend className="text-center pt-2 text-md font-lg text-gray-900 text-base font-bold leading-6 w-40 mx-auto">Available Items</legend><hr />
                                        <span>
                                            {availableFields?.map((field, index) => (
                                                <>
                                                    <option className='divide-y capitalize text-sm  hover:bg-gray-200 p-2 divide-gray-200 border-b border-t border-gray-200' onClick={() => handleFieldClick(field?.name)} key={index} draggable onDragStart={(e) => handleDragStart(e, field?.name)}> {index + 1}.  {field?.name ? field?.name : field}</option>
                                                </>
                                            ))}
                                        </span>
                                    </div>
                                    {console.log(selectedFields, "selectedFields")}
                                    <div className="max-w-3xl rounded-lg w-96 ml-24 border-2 overflow-auto"
                                        onDragOver={(e) => handleDragOver(e)}
                                        onDrop={(e) => handleDropSelected(e)}>
                                        <legend className="text-center pt-2 text-md font-lg text-gray-900  text-base font-bold leading-6">Selected Items</legend><hr />
                                        {selectedFields?.map((field, index) => (
                                            <div key={index} onDragStart={(e) => handleDragStart(e, field)}>
                                                <ol>
                                                    <li className="py-3.5 pl-4 capitalize pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-3">
                                                        {index + 1}. {field}
                                                        <button onClick={() => handleRemoveField(field)}>
                                                            <a
                                                                href="#"
                                                                className=" text-primary-600 hover:text-primary-900 transition duration-10 ease-in-out"
                                                                title="Delete"
                                                            >
                                                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-4 h-4">
                                                                    <path stroke-linecap="round" stroke-linejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                                                                </svg>
                                                            </a>
                                                        </button>
                                                    </li>
                                                </ol>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className='flex items-end justify-end pb-2'>
                                    <div className="mr-1">
                                        <label htmlFor="email" className="block text-sm font-medium leading-6 text-gray-900 ml-1">
                                            Enter Favrouite Name
                                        </label>
                                        <input
                                            onChange={(e) => favouriteName(e)}
                                            type="text"
                                            value={FavrouitName}
                                            placeholder="Enter Favrouit Name"
                                            className="w-80 mr-4 rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm capitalize"
                                        />
                                    </div>
                                    <button
                                        type='button'
                                        onClick={() => createFavrouitList()}
                                        className="bg-transparent hover:bg-primary-500 mr-1 text-primary-700 font-semibold hover:text-white py-1 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
                                    >
                                        Save
                                    </button>
                                </div>

                            </>
                            : ""
                    }
                    {/* <div className="mt-18 flow-root h-96 overflow-y-auto">
                    <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
                        <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
                            {
                                loading ?
                                    <Loader /> :
                                    <table className="min-w-full divide-y divide-gray-300 border">
                                        <thead>
                                            <tr>
                                                {selectedFields?.map((field, index) => (
                                                    <th key={index} scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-3">
                                                        {field}
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white">
                                            {reportsData.length > 0 ?
                                                reportsData?.map((report, rowIndex) => (
                                                    <tr key={rowIndex} className={`${rowIndex % 2 === 0 ? 'even:bg-gray-50' : 'border'}`}>
                                                        {selectedFields?.map((field, colIndex) => (
                                                            <td key={colIndex} className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-3">
                                                                {report[field]}
                                                            </td>
                                                        ))}
                                                    </tr>
                                                )) :
                                                null
                                            }
                                        </tbody>
                                    </table>
                            }
                        </div>
                    </div>
                </div> */}
                    <GenerateReportPopup
                        openPopup={openDialogBox}
                        setOpenPopup={setOpenDialogBox}
                        loading={loading}
                        selectedFields={selectedFields}
                        reportsData={reportsData}
                    />
                </div>

            </div>

        );
    };

    export default OrdersReports;
