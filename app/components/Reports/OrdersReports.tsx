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
import hasuraService from '../../services/hasura.service';
import DailogBox from '../Billing/DailogBox';
import scmService from '../../services/scm.service';
import 'moment-timezone';
import loggedInUser from '../../redux/slices/loggedInUser';
import ordersService from '../../services/orders.service';
import * as XLSX from "xlsx";


const moment = require("moment");
const { RangePicker } = DatePicker;


function classNames(...classes: (string | boolean)[]) {
    return classes.filter(Boolean).join(" ");
}

function OrdersReports() {
    const DEFAULT_DATE_RANGE: any = [
        moment.tz("Asia/Kolkata").startOf('day'),
        moment.tz("Asia/Kolkata").endOf('day')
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
    const [alertMessageStatus, setAlertMessageStatus] = useState(false);
    const [openDialogBox, setOpenDialogBox] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [categories, setCategories] = useState([])
    const [reportInfo, setReportInfo] = useState([])
    const [orderDataByFilter, setOrderDataByFilter] = useState([]);
    const [dateParams, setDateParams] = useState([])
    const [dateParamField, setDateParamField] = useState("");
    const [selectedCategory, setSelectedCategory] = useState();
    const [reportName, setReportName] = useState();
    const [selectAllClicked, setSelectAllClicked] = useState(false);
    const [open, setOpen] = useState(false);
    const [assignedFacilityNameToUser, setAssignedFacilityNameToUser] = useState<any>([])
    const [asignedFacilityIDsToUser, setAssignedFacilityIDsToUser] = useState<any>([])
    const [titleDataValue, setTitleDatavalue] = useState("");

    const [facilityIDsForSummaryData, setFacilityIDsForSummaryData] = useState<any>([])
    const DailySUmmaryReport = "Daily Summary"
    const [selectedFacilityName, setSelectedFacilityName] = useState<any>();
    const [selectedFacilityId, setSelectedFacilityId] = useState<any>();
    const [summaryFacilityName, setSummaryFacilityName] = useState<any>();
    const [dateFilters, setDateFilters] = useState<any>({
        from: moment.tz(DEFAULT_DATE_RANGE[0], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").startOf('day').unix(),//DEFAULT_DATE_RANGE[0].unix(),
        to: moment.tz(DEFAULT_DATE_RANGE[1], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").endOf('day').unix(), //DEFAULT_DATE_RANGE[1].unix(),
    });
    console.log("dateFiltersdateFilters1", dateFilters)

    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );

    const [selectedDateRanges, setSelectedDateRanges] =
        useState<any>(DEFAULT_DATE_RANGE);
    const [openCalendar, setOpenCalendar] = useState<boolean>(false);

    useEffect(() => {
        getReports();
    }, [dateParams, summaryFacilityName])

    const { authToken }: any = useRouter().query;


    const convertToObjects = (fields) => {
        return fields.map(field => {
            return { name: field };
        });
    };


    const fetchReportsData = async (queryData: any) => {
        console.log(`queryData`, queryData)
        setReportInfo(queryData)
        // setSelectedFavList('');
        setFavouriteName('');
        setLoading(true);
        try {
            if (queryData?.reporttype === "Financial") {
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
                let response = await hasuraService.reports(data)

                // let response = await axios.post('http://localhost:8080/v1/graphql', data, { headers });
                console.log(response, "responseData")
                setAvailableFields(response?.data?.data ? response?.data?.data?.__type?.fields : response?.data?.__type?.fields)

            } else if (queryData?.reporttype === "scm") {


                let name = {
                    view_name: queryData?.view_name
                }
                let response = await scmService.scmReports(name)
                console.log(response, "responseData")

                // let dataFields = [

                //     "Store",
                //     "Supplier Name",
                //     "Invoice No.",
                //     "Invoice Date",
                //     "GRN No.",
                //     "Revised Debit Amt",
                //     "Original Debit Amt",
                //     "Difference in Debit Amt",
                //     "Net Amount",
                //     "Cash/Credit",
                //     "CED Amount",
                //     "Center Name",
                //     "Cess",
                //     "CGST Tax",
                //     "CIN No.",
                //     "Consumables Tax",
                //     "Drug License No.",
                //     "Due Date",
                //     "Form 8H",
                //     "GRN Date",
                //     "Date",
                //     "GST Tax",
                //     "i-GST Tax",
                //     "Invoice Discount",
                //     "Invoice Status",
                //     "Item Tax Amount",
                //     "Items Amount",
                //     "Discount",
                //     "Items Scheme Discount",
                //     "Mod. Date Time",
                //     "Other Charges",
                //     "Paid Date",
                //     "PAN No.",
                //     "PO Date",
                //     "PO No.",
                //     "Purchase Type",
                //     "Round Off",
                //     "SGST Tax",
                //     "Stock Type",
                //     "Store GSTIN No.",
                //     "Supplier Code",
                //     "Store Type",
                //     "Supplier GSTIN No.",
                //     "Supplier State",
                //     "Tax Type",
                //     "User"

                // ]


                setAvailableFields(response?.data?.map(field => ({ name: field })))

            }


            const dateQuery = {
                query: `query MyQuery {
                    ahll_reports_ahll_reports {
                      datefilter
                      reportname
                    }
                  }`
            }
            let datefilters = await hasuraService.reports(dateQuery)

            // const datefilters = await axios.post('http://localhost:8080/v1/graphql', dateQuery, { headers });
            console.log("datefiltersdatefiltersdatefilters", datefilters)
            const dateFields = datefilters?.data?.data?.ahll_reports_ahll_reports?.find((res) => res?.reportname === queryData?.reportname)

            let dateArray = dateFields?.datefilter?.trim().split(',');
            dateArray = dateArray?.map(date => date.replace('/', '').replace(/"/g, ''));

            setDateParams(dateArray?.length ? dateArray : [])

        } catch (error) {
            console.error('Error:', error);
        }
        setLoading(false);
    };
    console.log(`availableFields`, availableFields)

    const [selectedFacilityNameEnabled, setSelectedFacilityNameEnabled] = useState(false)
    const handleReportChange = async (event: any) => {
        console.log("event.target.value", event.target.value)
        setSelectedFacilityNameEnabled(true);
        setDateParams([])
        setDateParamField({})
        // setDateFilters({})
        setAvailableFields(() => []);
        setSelectedFields(() => [])
        setReportName(() => event.target.value)
        setReportSelected(true);
        const selectedOption = reports.find(report => report.reportname === event.target.value);
        setSelectAllClicked(false)
        fetchReportsData(selectedOption);
        facilityNameForUser(selectedOption);


    };


    const handleCategoryChange = async (event: any) => {
        setAssignedFacilityNameToUser(() => null);
        setSelectedFacilityName(() => '')
        setFavouriteListArr(() => []);
        setAvailableFields(() => []);
        setSelectedFields(() => [])
        // setDateFilters({})
        setDateParams([])
        setDateParamField("")
        setSelectedCategory(event?.target?.value);
        setReports(getScopes.filter((res) => res?.category === event?.target?.value));
        document.getElementById('reportName').value = "";
        // const objReportName = document.getElementById('reportName');
        // objReportName.options[0].value = "";
    };
    const handleHandleParams = async (event: any) => {
        setSelectedDateRanges(DEFAULT_DATE_RANGE)

        if (!event?.target?.value) {

            setDateParamField("")
        } else {
            setDateParamField(event?.target?.value)
        }

    };
    console.log("datefiltereeeeeeee", dateFilters)

    const handleFaciltySelection = (event: any) => {
        const selectedValue = event.target.value;
        if (selectedValue === "all") {
            // setSelectedFacilityName(() => assignedFacilityNameToUser);
            // const allFacilityNames = assignedFacilityNameToUser?.facilities?.map(facility => facility.facilityName) || [];
            // const allFacilityIds = assignedFacilityNameToUser?.facilities?.map(facility => facility.facilityId) || [];

            // setSelectedFacilityName(() => allFacilityNames.join(', ')); // Joining names with a comma
            // setSelectedFacilityId(() => allFacilityIds); // Set all facility IDs
            setSummaryFacilityName(() => assignedFacilityNameToUser)
            setSelectedFacilityName(() => assignedFacilityNameToUser);
            console.log("allFacilityNamesallFacilityNamesallFacilityNames", assignedFacilityNameToUser)
        } else {
            setSelectedFacilityName(() => selectedValue);
            // Find the selected facility based on the selected facility name
            const selectedFacility = loggedInUser?.facilities?.find(facility => facility.facilityName === selectedValue);
            if (selectedFacility) {
                setSelectedFacilityId(() => selectedFacility?.facilityId);
                setSummaryFacilityName(() => selectedFacility?.facilityName)
            }
        }
    }
    console.log("selectedFacilityselectedFacilityselectedFacilityselectedFacility", summaryFacilityName)

    const handleRemoveField = (fieldToRemove: any) => {
        console.log(`fieldToRemove`, fieldToRemove)
        setSelectedFields(selectedFields?.filter(field => field !== fieldToRemove));

        setAvailableFields([...availableFields, { name: fieldToRemove }]);
    };
    console.log(`availableFields`, availableFields)

    const generateReport = async () => {
        try {
            console.log('reportInfo', reportInfo)
            setReportsData(() => [])

            const fieldName = `ahll_reports_${reportInfo?.view_name}`;
            let condition = '';

            if (selectedFacilityName) {
                if (Array.isArray(selectedFacilityName)) {
                    // If selectedFacilityName is an array (multiple values selected)
                    if (reportInfo?.reporttype === "Financial") {
                        condition += `Center_Name: { _in: ${JSON.stringify(selectedFacilityName)} }`;
                    }
                    if (reportInfo?.reporttype === "scm") {
                        // condition = `"Store": {`;

                        // selectedFacilityName.forEach((res) => {
                        //     condition += `"=": ${JSON.stringify(res)} ,`;
                        // });

                        // condition += '}';
                    }
                } else {
                    // If selectedFacilityName is a single value
                    if (reportInfo?.reporttype === "Financial") {
                        condition += `Center_Name: { _eq: "${selectedFacilityName}" }`;
                    }
                    if (reportInfo?.reporttype === "scm") {
                        condition += `"Store": { "=" : "${selectedFacilityName}" }`;
                    }
                }
            }

            if (dateParamField) {
                const dateCondition = reportInfo?.reporttype === "Financial" ? (() => {
                    const fromDate = epochToStartDate(dateFilters?.from);
                    const toDate = epochToDate(dateFilters?.to);
                    const fieldName = dateParamField.trim().replace(/\s+/g, '_');
                    return `${fieldName}: { _gte: "${fromDate}", _lte: "${toDate}" }`;
                })() : (() => {
                    const fromDate = epochToScmDate(dateFilters?.from);
                    const toDate = epochToScmDate(dateFilters?.to);
                    return `"${dateParamField.trim()}": { ">=" : "${fromDate}", "<=": "${toDate}" }`;
                })();

                if (condition) {
                    condition += ', ';
                }
                condition += dateCondition;
            }
            // console.log(reportInfo,"dateParamFielddateParamField");
            let response
            let newData
            if (reportInfo?.reporttype === "Financial") {
                const whereClause = condition ? `(where: { ${condition} })` : '';
                console.log(whereClause, "datadatadatadata");
                const query = `query MyQuery {
                    ${fieldName}${whereClause} {
                        ${selectedFields.join('\n    ')}
                    }
                }`;

                const data = { query };

                response = await hasuraService.reports(data);
                newData = response?.data?.data?.[fieldName] || [];
            } else if (reportInfo?.reporttype === "scm") {
                let whereClause = condition ? condition : '';
                whereClause = `{${whereClause}}`;

                console.log(`whereClause====1`, whereClause)
                let body = {
                    view_name: reportInfo?.view_name,
                    columns: JSON.stringify(selectedFields),
                    where: {}
                }
                try {
                    body.where = JSON.parse(whereClause)

                } catch (error) {
                    body.where = whereClause
                }

                response = await scmService.scmReportsData(body);
                newData = response?.data?.data
            }

            if (newData?.length > 0) {
                setOpenDialogBox(true);
                setReportsData(prevData => [...prevData, ...newData]);
            } else {
                setAlertMessage("No Data to Generate Report");
                setAlertMessageStatus(true);
            }
        } catch (error) {
            console.error("Error generating report:", error);
            // Handle error, show error message, etc.
        }
    };

    const handleDragStart = (e, field) => {
        e.dataTransfer.setData('text/plain', field);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
    };


    const onDateChange = (dates: any, dateStrings: any) => {
        setSelectedDateRanges(dates);
        if (!dates) {
            setOpenCalendar(false);
            setDateFilters({});
        }
    };
    const onDaterangeCancel = () => {
        setOpenCalendar(false);
        if (!dateFilters.from || !dateFilters.to) {
            setSelectedDateRanges(null);
        } else {
            setSelectedDateRanges([
                moment(dateFilters.from * 1000),
                moment(dateFilters.to * 1000),
            ]);
        }
    };
    const addDateFilter = () => {
        const dates = selectedDateRanges;
        if (dates && dates.length === 2) {
            const dateFilters = {
                from: moment.unix(dates[0] / 1000).tz('Asia/Kolkata').startOf('day').unix(),
                to: moment.unix(dates[1] / 1000).tz('Asia/Kolkata').endOf('day').unix(),
            };
            setDateFilters(dateFilters);
            console.log(dateFilters, "dateFiltersdateFiltersdateFiltersdateFilters");
        } else {
            setDateFilters({});
        }
        setOpenCalendar(false);
    };
    const handleSelectAll = () => {
        setSelectAllClicked(!selectAllClicked);

        if (!selectAllClicked) {
            const newSelectedFields = availableFields?.map(field => field?.name) || [];
            setSelectedFields([...selectedFields, ...newSelectedFields]);
            setAvailableFields([]);
        } else {
            const newSelectedFields = availableFields?.map(field => field?.name) || [];
            setSelectedFields([...selectedFields, ...newSelectedFields]);
            setAvailableFields([]);
        }
    };

    const handleDropAvailable = (e) => {
        const field = e.dataTransfer.getData('text/plain');
        setSelectedFields([...selectedFields, field]);
        if (availableFields?.length === 1 && availableFields?.[0] === field) {
            setAvailableFields([...availableFields, '']);
        } else {
            setAvailableFields(availableFields?.filter(f => f !== field));
        }
    };
    function epochToScmDate(epochTimestamp) {
        console.log(`epochTimestamp`)
        return moment.unix(epochTimestamp).utc().format('YYYY-MM-DD HH:mm:ss');

    }
    function epochToDate(epochTimestamp) {
        const date = moment.unix(epochTimestamp);
        date.set({ hour: 12, minute: 59, second: 0, millisecond: 0 });
        return date.format('DD/MM/YYYY h:mm A');

    }
    function epochToStartDate(epochTimestamp) {
        const date = new Date(epochTimestamp * 1000);

        const startOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);

        const day = String(startOfDay.getDate()).padStart(2, '0');
        const month = String(startOfDay.getMonth() + 1).padStart(2, '0');
        const year = startOfDay.getFullYear();

        let hours = startOfDay.getHours();
        const minutes = String(startOfDay.getMinutes()).padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12;
        const strHours = '00';

        return `${day}-${month}-${year} ${strHours}:${minutes} ${ampm}`;

    }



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
            setAvailableFields(availableFields?.filter(item => item !== field));
        }
    };

    const handleFieldClick = (field) => {
        console.log(`field===>`, field)
        setSelectedFields([...selectedFields, field])
        if (!selectedFields.includes(field)) {
            setSelectedFields([...selectedFields, field]);
            setAvailableFields(availableFields?.filter(item => item?.name !== field));
        } else {
            setSelectedFields(selectedFields?.filter(f => f !== field));
        }
    };


    const getFavListOnSelection = async (e: any) => {
        const FavList = await reportCongif?.getFavoriteList(reportName, authToken).then((response) => {
            console.log(response?.data?.reportTemplate, "response?.data?.reportTemplate")
            // setSelectedFavList(e.target.value)
            const favoriteReport = response?.data?.reportTemplate;
            console.log("favoriteReportfavoriteReport",)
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
        setSelectedFavList(item)
        let selectedList = [];
        selectedList = favouriteListArr?.find((list: any) => list?.favReportName === item);

        console.log(availableFields, selectedList?.favReportColumns, "thisselectedList")
        setSelectedFields(selectedList?.favReportColumns)

        if (selectedList?.favReportColumns) {
            const selectedColumns = selectedList?.favReportColumns;
            const filteredFields = availableFields?.filter(field => !selectedColumns.includes(field?.name));
            setAvailableFields(filteredFields);
        }
    }
    let getScopes = useAppSelector((state: any) => state?.preferences)?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.REPORTS_TEMPLATE_CONFIG)?.preferenceInfo?.reportTemplates;

    const getReports = async () => {

        const uniqueCategories = [...new Set(getScopes?.map(item => item?.category))];
        setCategories(uniqueCategories)
        console.log(`uniqueCategories`, uniqueCategories)


        let body = {
            from: dateFilters.from,
            to: dateFilters.to
        };
        if (selectedFacilityId) {
            body['facilityId'] = selectedFacilityId;
        }
        if (dateParamField) {
            body['dateField'] = dateParamField;
        }
        //  if (selectedFacilityId) {
        // body['facilityInfo.facilityId'] = { $in: [selectedFacilityId] } //selectedFacilityId?.length > 0 ?  selectedFacilityId : {$in:selectedFacilityId};
        // // from['metaInfo.updatedAt'] = dateFilters?.from;
        // // to['metaInfo.updatedAt'] = dateFilters?.to;
        //  }
        // console.log(dateFilters, "-1111");
        // // if (dateParamField?.length > 0) {
        // body['metaInfo.updatedAt'] = {
        //     $gte: Number(dateFilters?.from),
        //     $lte: Number(dateFilters?.to)
        // }





        // Fetch data from API
        let finalData = await ordersService.getDailySummaryReport(body);
        console.log(finalData?.data?.data, body, "finalDatafinalDatafinalDatafinalData");
        setFacilityIDsForSummaryData(finalData?.data?.data)

    }
    console.log(facilityIDsForSummaryData, "?.data?.dafinalDatata")

    const facilityNameForUser = async (selectedOption) => {
        console.log(`selectedOption`, selectedOption)
        // let availableFacilitiesIds = loggedInUser?.facilities?.filter(facility => facility.facilityId !== "")
        // const facilityIDS = availableFacilitiesIds?.map(facility => facility?.facilityId?.trim());
        // setAssignedFacilityIDsToUser(facilityIDS)

        if (selectedOption?.reporttype === "Financial") {
            let availableFacilities = loggedInUser?.facilities?.filter(facility => facility.facilityName !== "")

            const facilityNames = availableFacilities?.map(facility => facility?.facilityName?.trim());
            setAssignedFacilityNameToUser(facilityNames)

            let availableFacilitiesIds = loggedInUser?.facilities?.filter(facility => facility.facilityId !== "")
            const facilityIDS = availableFacilitiesIds?.map(facility => facility?.facilityId?.trim());
            setAssignedFacilityIDsToUser(facilityIDS)

            if (facilityNames.length === 1) {
                setSelectedFacilityName(facilityNames?.[facilityNames?.length - 1]);
            }

        }
        if (selectedOption?.reporttype === "scm") {
            let emp_email = loggedInUser?.email
            const data = await scmService.scmEmpStoresData({ emp_email })
            setAssignedFacilityNameToUser(data?.data)
            if (data?.data?.length === 1) {
                setSelectedFacilityName(data?.[data?.length - 1]);
                console.log(`emp_emaildata`, data?.data)
            }
        }
    }

    console.log("facilityIDsForSummaryDatafacilityIDsForSummaryData", facilityIDsForSummaryData, summaryFacilityName)

    const downloadExcel = async () => {
        try {

            // Convert epoch time to Date objects
            const startDate = new Date(dateFilters?.from * 1000); // Multiply by 1000 to convert seconds to milliseconds
            const endDate = new Date(dateFilters?.to * 1000); // Multiply by 1000 to convert seconds to milliseconds

            // Format the dates
            const formatDate = (date) => {
                const day = String(date.getDate()).padStart(2, '0');
                const month = String(date.getMonth() + 1).padStart(2, '0'); // Month is 0-based
                const year = date.getFullYear();
                return `${day}-${month}-${year}`;
            };

            const formattedStartDate = formatDate(startDate);
            const formattedEndDate = formatDate(endDate);

            // Prepare header info
            const headerInfo = [
                [],
                // [
                //     `Filtered on: Bill Status one of Closed AND Center Name equals ${summaryFacilityName?.length > 0 ?
                //         summaryFacilityName?.join(', ') : selectedFacilityName

                //     }`
                // ],
                [
                    `Filtered on: Bill Status one of Closed AND Center Name equals ${summaryFacilityName
                    }`
                ],
                [`${formattedStartDate} to ${formattedEndDate}`],
                [],
                ["Pri. Sponsor", "Count", "Gross Amt", "Discount Amt", "Net Amt w/o Taxes"]
            ];

            // Prepare data for worksheets
            const dataWithInsurance = [
                ...facilityIDsForSummaryData
                    ?.filter(item => item.Pri_Sponsor !== "None")
                    .map(item => [item.employerName, item.count, item.Gross_Amt, item.Discount_Amt, item.Net_Amt]),
                ["Total",
                    facilityIDsForSummaryData.filter(item => item.Pri_Sponsor !== "None").reduce((sum, item) => sum + item.count, 0),
                    facilityIDsForSummaryData.filter(item => item.Pri_Sponsor !== "None").reduce((sum, item) => sum + item.Gross_Amt, 0),
                    facilityIDsForSummaryData.filter(item => item.Pri_Sponsor !== "None").reduce((sum, item) => sum + item.Discount_Amt, 0),
                    facilityIDsForSummaryData.filter(item => item.Pri_Sponsor !== "None").reduce((sum, item) => sum + item.Net_Amt, 0)
                ]
            ];

            // Prepare data for worksheets (dynamic)
            const dataWithoutInsurance = [
                ...facilityIDsForSummaryData
                    ?.filter(item => item.Pri_Sponsor === "None")
                    .map(item => [item.Pri_Sponsor, item.count, item.Gross_Amt, item.Discount_Amt, item.Net_Amt]),
                ["Total",
                    facilityIDsForSummaryData.filter(item => item.Pri_Sponsor === "None").reduce((sum, item) => sum + item.count, 0),
                    facilityIDsForSummaryData.filter(item => item.Pri_Sponsor === "None").reduce((sum, item) => sum + item.Gross_Amt, 0),
                    facilityIDsForSummaryData.filter(item => item.Pri_Sponsor === "None").reduce((sum, item) => sum + item.Discount_Amt, 0),
                    facilityIDsForSummaryData.filter(item => item.Pri_Sponsor === "None").reduce((sum, item) => sum + item.Net_Amt, 0)
                ]
            ];

            const grandTotal = [
                ["Grand Total",
                    facilityIDsForSummaryData.reduce((sum, item) => sum + item.count, 0),
                    facilityIDsForSummaryData.reduce((sum, item) => sum + item.Gross_Amt, 0),
                    facilityIDsForSummaryData.reduce((sum, item) => sum + item.Discount_Amt, 0),
                    facilityIDsForSummaryData.reduce((sum, item) => sum + item.Net_Amt, 0)
                ]
            ];

            const consolidatedData = [
                ...headerInfo,
                ...dataWithInsurance,
                ...dataWithoutInsurance,
                ...grandTotal
            ];

            // Create workbook
            const wb = XLSX.utils.book_new();

            // Add consolidated worksheet
            let ws = XLSX.utils.aoa_to_sheet(consolidatedData);

            // Define the border style
            const borderStyle = {
                top: { style: "medium" },
                bottom: { style: "medium" },
                left: { style: "medium" },
                right: { style: "medium" }
            };

            // Apply border style to each cell
            const range = XLSX.utils.decode_range(ws['!ref']);
            for (let R = range.s.r; R <= range.e.r; ++R) {
                for (let C = range.s.c; C <= range.e.c; ++C) {
                    const cell_address = { c: C, r: R };
                    const cell_ref = XLSX.utils.encode_cell(cell_address);
                    if (!ws[cell_ref]) ws[cell_ref] = {}; // create cell if not present
                    ws[cell_ref].s = { border: borderStyle };
                }
            }

            XLSX.utils.book_append_sheet(wb, ws, "Consolidated Data");

            // Generate XLSX file as binary string
            const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'binary' });

            // Function to convert binary string to array buffer
            const s2ab = s => {
                const buf = new ArrayBuffer(s.length);
                const view = new Uint8Array(buf);
                for (let i = 0; i < s.length; i++) view[i] = s.charCodeAt(i) & 0xFF;
                return buf;
            };

            // Convert XLSX binary string to Blob
            const blob = new Blob([s2ab(wbout)], { type: "application/octet-stream" });

            // Create download link element
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.style.display = "none";
            a.href = url;
            a.download = "SponsorReport.xlsx";

            // Append anchor to body and trigger download
            document.body.appendChild(a);
            a.click();

            // Clean up
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);

        } catch (error) {
            console.error("Error generating Excel:", error);
            // Handle error (e.g., show error message to user)
        }
    };





    const favouriteName = (e) => {

        let Name = e?.target?.value
        if (Name) {
            setFavouriteName(Name)
        }
    }
    console.log("FavrouitNameFavrouitName", assignedFacilityNameToUser)

    const createFavrouitList = async () => {

        if (!selectedFavList && !FavrouitName) {
            setAlertMessage("Please add required details before proceeding");
            setAlertMessageStatus(true);
            return;
        }

        const FavouriteListSchema = {
            reportCategory: selectedCategory,
            reportName: reportName,
            favReportName: FavrouitName ? FavrouitName : selectedFavList,
            favReportColumns: selectedFields,

        }
        let list = await reportCongif.addFavoriteList(FavouriteListSchema);
        setTitleDatavalue("Favorite List Created");
        setOpen(true);
        setFavouriteName('');
        console.log(list, "thisListonPostAPICall")
    }


    const clearFilter = () => {
        setReportName("")
        setReports([])
        setReportSelected(false)
        setCategories([])
        setDateParams([])
        setSelectedFacilityName("")
        setSelectedCategory("")
        setDateParamField("")
        setAvailableFields(null)
        setSelectedFields(null)
        setAssignedFacilityNameToUser(null)
        setDateFilters(
            {
            }
        )
        setSelectedDateRanges(
            DEFAULT_DATE_RANGE
        );
    };
    console.log("selectedDateRangesselectedDateRanges", selectedDateRanges)
    return (
        <div>
            <AlertMesseages
                open={alertMessageStatus}
                setOpen={setAlertMessageStatus}
                message={alertMessage}
            />
            <DailogBox
                open={open}
                setOpen={setOpen}
                titleDataValue={titleDataValue}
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
                            <legend className="text-left pt-2 text-sm font-lg text-gray-900 text-base font-bold leading-6">Select Report</legend>

                            <select id="reportName" onChange={handleReportChange} className="cursor-pointer hover:bg-gray-100 text-sm divide-y divide-gray-100 rounded-lg shadow w-64 dark:bg-gray-700">
                                <option value="" selected>Select a report</option>
                                {reports?.length > 0 && (
                                    reports.map((report, index) => (
                                        <option key={index} value={report?.reportname}>{report?.reportname}</option>
                                    ))
                                )}
                            </select>
                        </div>
                        {reportSelected ?


                            <div className="sm:col-span-1 pr-4">
                                <legend className="text-left pt-2 text-sm font-lg text-gray-900  text-base font-bold leading-6">Select Facility</legend>


                                <select onChange={handleFaciltySelection} className="cursor-pointer hover:bg-gray-100 text-sm divide-y divide-gray-100 rounded-lg shadow w-64 dark:bg-gray-700">
                                    <option className='' value='' selected>Select Facility</option>
                                    {
                                        reportInfo?.reporttype === "scm" || loggedInUser?.facilities?.length === 1 ? null
                                            :
                                            <option value="all">Select All</option>

                                    }
                                    {console.log(`assignedFacilityNameToUser`, loggedInUser)}
                                    {assignedFacilityNameToUser?.map((res, index) => (
                                        <option key={index} value={res}>{res}</option>
                                    ))}
                                </select>

                            </div>
                            : null

                        }
                        {reportSelected ? <div>
                            <legend className="text-left pt-2 text-sm font-md text-gray-700  text-base font-bold leading-6">Favorite List</legend>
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
                                        autoComplete="off"
                                        placeholder="Select your favs..."
                                        onChange={(e: any) => {
                                            getFavListOnSelection(e);
                                        }}
                                        className="block w-64 rounded-md h-[2.4rem] -mt-2 border-0 -ml-[.8rem] px-3 py-2 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                    />
                                    {console.log(favouriteListArr?.map(item => item?.favReportName), "favoriteListArr")}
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

                    </div>

                    <div className='flex justify-left'>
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

                        {dateParamField?.length > 0 ?
                            <>
                                <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                                    <legend className="text-left pt-2 text-sm font-lg text-gray-900  text-base font-bold leading-6">Filter By Date</legend>

                                    <RangePicker
                                        className="datepicker relative form-floating mb-3 xl:w-64 flex h-10"
                                        ranges={{
                                            Today: [
                                                moment().startOf("day").set({ hour: 0, minute: 0, second: 0 }),
                                                moment().endOf("day").set({ hour: 23, minute: 59, second: 59 })
                                            ],
                                            "Last Week": [
                                                moment().subtract(6, "days").startOf("day").set({ hour: 0, minute: 0, second: 0 }),
                                                moment().endOf("day").set({ hour: 23, minute: 59, second: 59 })
                                            ],
                                            "This Month": [
                                                moment().startOf("month").set({ hour: 0, minute: 0, second: 0 }),
                                                moment().endOf("month").set({ hour: 23, minute: 59, second: 59 })
                                            ]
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
                            </> : null}
                        <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">
                            {/* <label className="block text-gray-700 text-sm font-bold mb-2">Reset Filters</label> */}
                            <button
                                onClick={clearFilter}
                                className="bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
                            >
                                Reset Filters
                            </button>
                            {selectedFields?.length > 0 && selectedFacilityName ?

                                <div className='ml-auto'>
                                    <button
                                        onClick={generateReport}
                                        className="h-10 ml-10 bg-transparent hover:bg-primary-500 mr-1 text-primary-700 font-semibold hover:text-white py-1 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
                                    >
                                        Generate Report
                                    </button>
                                </div>
                                : null}
                            {
                                reportName === DailySUmmaryReport && selectedFacilityName?.length > 0 ?
                                    <div className='ml-auto'>
                                        <button
                                            onClick={downloadExcel}
                                            className="h-10 ml-10 bg-transparent hover:bg-primary-500 mr-1 text-primary-700 font-semibold hover:text-white py-1 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
                                        >
                                            Generate Summary Report
                                        </button>
                                    </div> : null
                            }

                        </div>
                    </div>
                </div>
                {availableFields?.length >= 0 && reportName && (
                    <>
                        <div className='mt-2 h-96 flex '>
                            <div multiple className="max-w-3xl rounded-lg w-96 mr-24 border-2 overflow-scroll"
                                onDragOver={handleDragOver}
                                onDrop={handleDropAvailable}>
                                <legend className="text-center pt-2 text-md font-lg text-gray-900 text-base font-bold leading-6 w-40 mx-auto">Available Items</legend><hr />
                                {availableFields?.length > 0 ?
                                    <span>
                                        <option className='divide-y capitalize text-sm hover:bg-gray-200 p-2 divide-gray-200 border-b border-t border-gray-200' onClick={handleSelectAll}>Select All</option>


                                    </span> : null
                                }
                                {availableFields?.map((field, index) => (
                                    <>
                                        <option className='divide-y capitalize text-sm  hover:bg-gray-200 p-2 divide-gray-200 border-b border-t border-gray-200' onClick={() => handleFieldClick(field?.name ? field?.name : field)} key={index} draggable onDragStart={(e) => handleDragStart(e, field?.name)}> {index + 1}.  {field?.name ? field?.name : field}</option>
                                    </>
                                ))}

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
                                    value={FavrouitName ? FavrouitName : selectedFavList}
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
                )}
                <GenerateReportPopup
                    openPopup={openDialogBox}
                    setOpenPopup={setOpenDialogBox}
                    loading={loading}
                    selectedFields={selectedFields}
                    reportsData={reportsData}
                    reportInfo={reportInfo}
                    selectedFields={selectedFields}
                    setSelectedFields={setSelectedFields}
                    availableFields={availableFields}
                    setAvailableFields={setAvailableFields}
                    setReports={setReports}
                    setReportName={setReportName}
                    setReportSelected={setReportSelected}
                    setCategories={setCategories}
                    setDateParams={setDateParams}
                    setSelectedFacilityName={setSelectedFacilityName}
                    setSelectedCategory={setSelectedCategory}
                    setDateParamField={setDateParamField}
                    setAssignedFacilityNameToUser={setAssignedFacilityNameToUser}
                />
            </div>

        </div>

    );
};

export default OrdersReports;
