/* eslint-disable @next/next/no-img-element */
import React from "react";
import Router from "next/router";
import { useEffect, useState } from "react";
import Pagination from "../Billing/Pagination";
import { useAppSelector } from "../../redux/hooks";
import { paginateIndex } from "../Billing/ReUsableFunctions";
import { useRouter } from "next/router";
import { addDays, setDate } from "date-fns";
import { DateRangePicker } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import Fuse from "fuse.js";
import { dateNew } from "../Billing/ReUsableFunctions";
import { toast } from "react-toastify";
import {
  ApprovalStatus,
  ApprovalType,
  MedexOrderStatus,
  medexOrderStatusDisplayName,
  MedexOrderType,
  medexOrderTypeDisplayName,
} from "../../models/MedexOrder";
import Loader from "../Billing/Loader";
import ordersService from "../../services/orders.service";
import "antd/dist/antd.css";
import { DatePicker, Button } from "antd";
import TrackApprovalsSlider from "../Billing/TrackApprovalsSlider";
import ratecardService from "../../services/ratecards.service";
import rateCardApprovalService from "../../services/rateCardApprovals.service";
import masterApprovalService from "../../services/master-approvals.service";
import AlertMesseages from "../Billing/AlertMesseages";
import ApprovalDialogueBox from "../Billing/ApprovalDialoguebox";
// import { CSVLink } from 'react-csv';
const { RangePicker } = DatePicker;

const moment = require("moment");

let totalOrderscount = 0;

export const exportRenameColumnsMap = {
  "isDeleted": "active"
}

export const ExportRateCardTemplateFields = [
  // "clientId",
  // "rateCardId",
  // "rateCardName",
  // "effectiveFrom",
  // "effectiveTo",
  // "facilityId",
  // "facilityName",

  "skuId",
  "skuName",
  "skuCode",
  "skuType",
  // "skuQuantity",
  "skuEffectiveFrom",
  "skuEffectiveTo",
  "skuPrice",
  "discountPercent",
  "isDeleted"
]

function RateCardApprovalDashboard() {

  const router = useRouter();
  let billStatus: any;
  if (router?.route == "/billing/openBill") {
    billStatus = MedexOrderStatus.OPEN;
  }

  // Default date range - Last week
  const DEFAULT_DATE_RANGE: any = [
    moment().subtract(0, "d").startOf("day"),
    moment().endOf("day"),
  ];
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [postPerPage, setPostPerPage] = useState(10);
  // const [gettingData, setGettingData] = useState<any>([]);
  const [facilityID, setFacilityID] = useState("");
  const [orderDataByFilter, setOrderDataByFilter] = useState([]);
  // const [orderDate, setOrderDate] = useState("");
  const [orderStatus, setOrderStatus] = useState("none");
  const [patientName, setPatientName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [allDataFromStatus, setAllDataFromStatus] = useState([]);
  const [getDataFromDates, setGetDataFromDates] = useState([]);
  const [storeAllData, setStoreAllData] = useState([]);
  const [displayDatePicker, setDisplayDatePicker] = useState(false);
  const [disablePrevious, setDisablePrevious] = useState(false);
  const [disableNext, setDisableNext] = useState(false);
  const [showApprovalsSlider, setShowApprovalsSlider] = useState(false);
  const [approvalListOrders, setApprovalListOrders] = useState<any>();
  
  const [selectedIdx, setSelectedIdx] = useState();
  
  const [approvalPayload, setApprovalPayload] = useState<any>();
  
  
  const [displayOrderDetails, setDisplayOrderDetails] = useState<any>();
  const [dateFilters, setDateFilters] = useState<any>({
    from: DEFAULT_DATE_RANGE[0].unix(),
    to: DEFAULT_DATE_RANGE[1].unix(),
  });
  // const [rateCardResponseData, setRateCardResponseData] = useState<any>([]);
  // const [rateCardSkuData, setRateCardSkuData] = useState<any>();
  // const [approvalHierarchyId, setApprovalHierarchyId] = useState<any>();
  const [alertMessage, setAlertMessage] = useState("");
  const [csvLinkState, setCsvLink] = useState<any>([{
    fileName: "",
    headers: "",
    data: ""
  }]);
  let testCSV: any = [];
  var itemsFormatted: any = [];
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [open, setOpen] = useState<boolean>(false)
  let rateCardId = Router?.query;
  const [selectedDateRanges, setSelectedDateRanges] =
    useState<any>(DEFAULT_DATE_RANGE);
  const [openCalendar, setOpenCalendar] = useState<boolean>(false);
  // console.log(csvLink, "Dataaaa")
  const [state, setState] = useState([
    {
      startDate: new Date(),
      endDate: addDays(new Date(), 0),
      key: "selection",
    },
  ]);
  const [fromDateFilter, setFromDateFilter] = useState(
    state?.[0]?.startDate.toLocaleDateString()
  );
  const [toDateFilter, setToDateFilter] = useState(
    addDays(state?.[0]?.endDate, 0).toLocaleDateString()
  );
  // const selectionRange = {
  //   startDate: new Date(),
  //   endDate: new Date(),
  //   key: "selection",
  // };
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const [approvalList, setApprovalList] = useState<any>([]);
  const [approvalStatus, setApprovalStatus] = useState<string>('Pending');

  useEffect(() => {
    (async()=>{
      await getApprovalList()
      // if (
      //   dateFilters && loggedInUser?.decodedTokenInfo?.email
      // ) {
      //   getData(dateFilters?.from, dateFilters?.to);
      // }
    })()
  }, [
    loggedInUser?.decodedTokenInfo?.email,
    dateFilters,
    approvalStatus
  ]);


  const getApprovalList = async() => {
    const queryParams: any = {
      approvalType: ApprovalType.RATECARD_APPROVAL
    };
    if(approvalStatus) {
      queryParams.status = approvalStatus;
    }
    if(dateFilters.from && dateFilters.to) {
      queryParams.from = dateFilters.from;
      queryParams.to = dateFilters.to;
    }
    try{
      const approvalListResponse = await masterApprovalService.getApprovalList(queryParams);
      const approvalList = approvalListResponse?.data?.approvalList || [];
      setApprovalList(approvalList);
      console.log('approvalList',approvalList)
    }catch(err) {
      const message = 'Error while getting approval list';
      console.log(message)
      toast.error(message);
    }
  }

  const applyFilters = async () => {
    const queryParams: any = {
      approvalType: ApprovalType.RATECARD_APPROVAL
    };
    if(approvalStatus) {
      queryParams.status = approvalStatus;
    }
    await getApprovalList()
    // paginate(1);
  };

  //==================================converting ist to yyyy-mm-dd===========================

  const getData = async (fromDateFilter: any, toDateFilter: any) => {
    setLoading(true);
    setOrderDataByFilter([]);
    setDisplayOrderDetails([]);
    let fromUnix;
    let passingToDate;
    let toUnix;
    fromUnix = moment(fromDateFilter).unix();
    if (!fromUnix) {
      passingToDate = moment(toDateFilter, "DD/MM/YYYY").unix();
      toUnix = passingToDate + 86399;
      fromUnix = moment(fromDateFilter).unix();
    } else {
      passingToDate = moment(toDateFilter, "DD/MM/YYYY").unix();
      toUnix = passingToDate + 86399;
    }
    const filters = {
      "mailId": loggedInUser?.decodedTokenInfo?.email,
      "status": "Pending",
    }
    console.log(filters, ' order data for rate cards')
    const orderData = await rateCardApprovalService.getApprovlRateCardsList(filters);
    console.log(orderData, "orderDataResponse")
    setFacilityID(loggedInUser?.decodedTokenInfo?.facility?.facilityId);
    setOrderDataByFilter(orderData?.data?.approvalList);
    setDisplayOrderDetails(orderData?.data?.approvalList);
    totalOrderscount = orderData?.data?.approvalList?.length;
    setGetDataFromDates(orderData?.data?.approvalList);
    setStoreAllData(orderData?.data?.approvalList);
    setAllDataFromStatus(orderData?.data?.approvalList);


    // const rateCardModifiledData = await rateCardApprovalService?.getModifiedSkusRateCard(event?.rateCardId);


    let tempOrderData = orderData?.data?.approvalList;

    if (patientName.length) {
      const usingFuse = new Fuse(orderData?.data?.approvalList, {
        useExtendedSearch: true,
        keys: [
          "customerInfo.fullName",
          "customerInfo.phone",
          "customerInfo.email",
          "orderDisplayId",
          "invoiceInfo.invoiceDisplayId",
          "customerInfo.appUserDisplayId",
        ],
      });

      let result = usingFuse
        .search(`^${patientName}`)
        .map((search) => search.item);
      //@ts-ignore
      setOrderDataByFilter([...result]);
      setDisplayOrderDetails([...result]);
      tempOrderData = [...result];
    }
    console.log(orderStatus, "order status data for status  value");
    if (orderStatus.length) {
      if (orderStatus !== "none") {
        let tempData = tempOrderData.filter(
          (orders: any) => orders?.status === orderStatus
        );
        console.log(tempData, orderStatus, "temp data on get data");
        setDisplayOrderDetails(tempData);
        setAllDataFromStatus(tempData);
      }
    }

    try {
      setLoading(true);
      setLoading(false);
    } catch (error: any) {
      console.log(error.message);
    }
    setLoading(false);
    console.log(
      orderDataByFilter?.length,
      totalOrderscount,
      fromDateFilter,
      toDateFilter,
      "orderdatalength"
    );
  };

  const approvalHandler = async (approvalLog: any) => {
    try {
      const approvalPayload = {
        approvalHierarchyId: approvalLog?.approvalHierarchyId,
        status: ApprovalStatus.APPROVED,
        email: loggedInUser?.email
      }
      setApprovalPayload(approvalPayload);
      setAlertMessageStatus(true);
      setAlertMessage("Do you Want To Approve..!");
    } catch (error) {
      setOpen(false);
      setAlertMessageStatus(false);
      setAlertMessage("Failed to Updated RateCard.");
    }

  }
  const rejectHandler = async (approvalLog: any) => {
    try {
      const approvalPayload = {
        approvalHierarchyId: approvalLog?.approvalHierarchyId,
        status: ApprovalStatus.REJECTED,
        email: loggedInUser?.email
      }
      setApprovalPayload(approvalPayload);
      setAlertMessageStatus(true);
      setAlertMessage("Do you Want To Reject..!");

    } catch (error) {
      setOpen(false);
      setAlertMessageStatus(false);
      setAlertMessage("Failed to Updated RateCard.");
    }

  }
  function convertToCSV(objArray: any) {
    var array = typeof objArray != 'object' ? JSON.parse(objArray) : objArray;
    var str = '';
    for (var i = 0; i < array.length; i++) {
      var line = '';
      for (var index in array[i]) {
        if (line != '') line += ','

        line += array[i][index];
      }
      str += line + '\r\n';
    }

    return str;
  }
  function exportCSVFile(headers: any, items: any, fileTitle: any) {
    if (headers) {
      items.unshift(headers);
    }

    // Convert Object to JSON
    var jsonObject = JSON.stringify(items);
    var csv = convertToCSV(jsonObject);
    console.log(csv, "converted Items")

    var exportedFilenmae = fileTitle + '.csv' || 'export.csv';

    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    //@ts-ignore
    if (navigator.msSaveBlob) { // IE 10+
      //@ts-ignore
      navigator.msSaveBlob(blob, exportedFilenmae);
    } else {
      var link = document.createElement("a");
      if (link.download !== undefined) { // feature detection
        // Browsers that support HTML5 download attribute
        var url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", exportedFilenmae);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    }
  }
  const downloadCsv = async (event: any) => {
    console.log(event, "CLICK EVENT");
    itemsFormatted = [];
    testCSV = [];
    const rateCardModifiledData = await rateCardApprovalService?.getModifiedSkusRateCard(event?.rateCardId);
    rateCardModifiledData?.data?.modifiedRateCardSkus?.map((res: any) => {
      testCSV.push(res?.modifiedRateCard?.sku);
    });
    var headers = {
      skuName: 'skuName'.replace(/,/g, ''), // remove commas to avoid errors
      skuType: "skuType",
      skuQuantity: "skuQuantity",
      skuPrice: "skuPrice",
      skuCode: "skuCode",
      skuId: "skuId"
    };
    testCSV.forEach((item: any) => {
      itemsFormatted.push({
        skuName: item?.skuName.replace(/,/g, ''), // remove commas to avoid errors,
        skuType: item?.skuType,
        skuQuantity: item?.skuQuantity,
        skuPrice: item?.skuPrice,
        skuCode: item?.skuCode,
        skuId: item?.skuId
      });
    });
    var fileTitle = 'MidfiedSku'; // or 'my-unique-title'
    exportCSVFile(headers, itemsFormatted, fileTitle); // call the exportCSVFile() function to process the JSON and trigger the download
  }
  const exportCSVFileNew = (csvList: any, fileTitle = null) => {
    var exportedFilenmae = fileTitle || 'ratecard.csv';

    var blob = new Blob([csvList], { type: 'text/csv;charset=utf-8;' });
    console.log(blob, "BlobData")

    //@ts-ignore

    if (navigator.msSaveBlob) { // IE 10+
      setLoading(true);
      //@ts-ignore
      navigator.msSaveBlob(blob, exportedFilenmae);
    } else {
      var link = document.createElement("a");
      if (link.download !== undefined) { // feature detection
        // Browsers that support HTML5 download attribute
        var url = URL.createObjectURL(blob);
        console.log(url, "blobUrl")
        link.setAttribute("href", url);
        link.setAttribute("download", exportedFilenmae);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        let downld = true;
        if (blob) {
          setLoading(true);
          setInterval(() => {
            if (downld) {
              link.click();
              downld = false
              setLoading(false)
            }
          }, 1000)

        }
        document.body.removeChild(link);
      }
    }
  }
  const mapSku = (sku: any = {}, sku2: any = {}) => {
    const skuKeys = [
      'skuId',
      'skuName',
      'skuCode',
      'skuType',
      // 'skuQuantity',
      'skuEffectiveFrom',
      'skuEffectiveTo',
      'skuPrice',
      'discountPercent',
      'isDiscountApplicable',
      'isDeleted'
    ]

    const skuObj: any = {};
    for (let key of skuKeys) {
      if (key in sku) skuObj[key] = sku[key];
      else if (key in sku2) skuObj[key] = sku2[key];
      else skuObj[key] = null;
    }
    return skuObj;
  }
  const mapModifiedRatecardSku = (modifiedRatecardSku: any) => {
    return {
      rateCardId: modifiedRatecardSku?.rateCardId,
      rateCardName: modifiedRatecardSku?.modifiedRateCard?.rateCardName,
      effectiveFrom: moment(modifiedRatecardSku?.modifiedRateCard?.effectiveFrom * 1000).format("MM/DD/YYYY"),
      effectiveTo: moment(modifiedRatecardSku?.modifiedRateCard?.effectiveTo * 1000).format("MM/DD/YYYY"),
      ...mapSku(modifiedRatecardSku?.modifiedRateCard?.sku, modifiedRatecardSku?.sku)
    }
  }
  const getRenamedColumnsList = (list: string[], mappingObj: any = {}) => {
    list = [...list];
    for (let renameKey in mappingObj) {
      const index = list.indexOf(renameKey)
      if (index !== -1) {
        list.splice(index, 1, mappingObj[renameKey])
      }
    }
    return list;
  }
  const exportModifiedRatecardSkus = async (approvalLog: any, idx: any) => {
    setSelectedIdx(idx)
    try {
      const res = await rateCardApprovalService?.getModifiedSkusRateCard(approvalLog?.sourceId);
      console.log('modified ratecard skus', res);
      const modifiedRateCardSkus = res?.data?.modifiedRateCardSkus || [];
      let csvHeaderFields = [...ExportRateCardTemplateFields]

      // ExportRateCardTemplateFields.concat(ExportSkuTemplateFields);
      const mappedSkus: any = [];
      // modifiedRateCardSkus?.forEach((element: any) => {
      //   mappedSkus.push(mapModifiedRatecardSku(element));
      // });
      modifiedRateCardSkus?.forEach((element: any) => {
        const mappedSkuObj: any = mapModifiedRatecardSku(element);
        if (mappedSkuObj['skuEffectiveFrom']) mappedSkuObj['skuEffectiveFrom'] = moment(mappedSkuObj['skuEffectiveFrom'] * 1000).format("MM/DD/YYYY")
        if (mappedSkuObj['skuEffectiveTo']) mappedSkuObj['skuEffectiveTo'] = moment(mappedSkuObj['skuEffectiveTo'] * 1000).format("MM/DD/YYYY")
        mappedSkus.push(mappedSkuObj);
      });
      console.log("mappedSkus", mappedSkus, modifiedRateCardSkus);

      const replacer = (key: string, value: any) => value === null ? '' : value; // specify how you want to handle null values here
      let csv = mappedSkus?.map((row: any) => csvHeaderFields.map(fieldName => {
        switch (fieldName) {
          case 'isDeleted': return !row['isDeleted'] ? true : false;
          case 'discountPercent': return (row['isDiscountApplicable'] ? JSON.stringify(row[fieldName], replacer) : 'NOT_APPLICABLE')
          default: return JSON.stringify(row[fieldName], replacer)
        }
      }).join(','));
      // rename column
      csvHeaderFields = getRenamedColumnsList(ExportRateCardTemplateFields, exportRenameColumnsMap);
      csv.unshift(csvHeaderFields.join(','));
      let csvArray = csv.join('\r\n');
      exportCSVFileNew(csvArray);
    } catch (err) {
      toast.error('Error in export ratecard')
    }
  }


  // const paginationOrder = (e: any) => {
  //   let val = e.target.value;
  //   setPostPerPage(val);
  // };

  // const mapOrderDate = (orderDate: any) => {
  //   let ts: any = orderDate;

  //   let ts_ms = ts * 1000;

  //   let date_ob = new Date(ts_ms);

  //   let year = date_ob.getFullYear();

  //   let month = ("0" + (date_ob.getMonth() + 1)).slice(-2);

  //   let date = ("0" + date_ob.getDate()).slice(-2);

  //   let dateg = year + "-" + month + "-" + date;
  //   return dateg;
  // };
  console.log(loggedInUser?.decodedTokenInfo?.email, 'loggedInUser?.decodedTokenInfo?.email')


  // useEffect(() => {
  //   if (orderStatus === "none" || !patientName.length) {
  //     getData(fromDateFilter, toDateFilter);
  //   }
  // }, [orderStatus, patientName]);

  /*====================== Pagination Number Logic method Starts   ====================== */
  // Re usable Pagination code in ServiceByStatus Component this paginateIndex Function coming from ServieByStatus Component
  const currentPost = paginateIndex(
    currentPage,
    postPerPage,
    displayOrderDetails
  );
  const paginate = (pageNumber: number) => {
    setCurrentPage(pageNumber),
      setDisablePrevious(false),
      setDisableNext(false),
      pageNumber * postPerPage >= totalOrderscount
        ? setDisableNext(true)
        : setDisableNext(false),
      pageNumber <= 1 ? setDisablePrevious(true) : setDisablePrevious(false);
    //orderDataByFilter.length
  };

  let indexOfLastPost = currentPage * postPerPage;
  let indexOfFirstPost = indexOfLastPost - postPerPage;
  let currentPostInPage = displayOrderDetails?.slice(
    indexOfFirstPost,
    indexOfLastPost
  );

  /*====================== Pagination Number Logic method Ends   ====================== */

  //==============================filtering order by date ==================================
  // const getFromDate = (item) => {
  //   setState([item.selection]);
  //   let fromDate = item?.selection?.startDate.toLocaleDateString();
  //   let toDate = item?.selection?.endDate.toLocaleDateString();

  //   setFromDateFilter(fromDate);
  //   setToDateFilter(toDate);
  //   setDisplayDatePicker(false);
  // };

  //============================filtering order by status============================

  const filterOrderByStatus = async (e: any) => {
    console.log(e.target.value, "Selected Value")
    console.log(orderDataByFilter, "Selected Value FilterData")
    setOrderStatus(e.target.value);
    const params: any = {
      "mailId": loggedInUser?.decodedTokenInfo?.email,
      status: e.target.value,
    }
    console.log(params, "FilterParams")
    await rateCardApprovalService?.getApprovlRateCardsList(params).then((orderData: any) => {
      setDisplayOrderDetails(orderData?.data?.approvalList);
      console.log(orderData?.data?.approvalList, "orderDataFilter");

    })
    // let tempOrdersArray: any = [];

    // if (patientName.length) {
    //   tempOrdersArray = orderDataByFilter;
    // } else {
    //   tempOrdersArray = storeAllData;
    // }

    // if (e.target.value !== "none") {
    //   let tempData = tempOrdersArray.filter(
    //     (orders: any) => orders?.status === e.target.value
    //   );
    //   console.log(tempData, "status data from temp data");
    //   // setOrderDataByFilter(tempData);
    //   setDisplayOrderDetails(tempData);
    //   setAllDataFromStatus(tempData);
    // }
    paginate(1);
  };

  console.log(displayOrderDetails, "allDataFromStatus");

  //================================filtering order by name/number/email ===============================
  const filterOrderByName = (e: any) => {
    setPatientName(e);
    if (e.length > 0) {
      const usingFuse = new Fuse(allDataFromStatus, {
        useExtendedSearch: true,
        keys: [
          "customerInfo.fullName",
          "customerInfo.phone",
          "customerInfo.email",
          "visitDisplayId",
          "orderDisplayId",
          "invoiceInfo.invoiceDisplayId",
          "customerInfo.appUserDisplayId",
        ],
      });

      let result = usingFuse.search(`^${e}`).map((search) => search.item);

      setOrderDataByFilter([...result]);
      setDisplayOrderDetails([...result]);
    } else {
      setOrderDataByFilter(
        allDataFromStatus.length ? allDataFromStatus : storeAllData
      );
      setDisplayOrderDetails(
        allDataFromStatus.length ? allDataFromStatus : storeAllData
      );
    }
    paginate(1);
    console.log(e, `allDataFromStatus`);
  };
  console.log(orderDataByFilter, `OrderDataByFilter`);
  //====================================clearing the filter ===============================
  const clearFilter = () => {
    setOrderDataByFilter([]);
    setDisplayOrderDetails([]);
    setOrderStatus("none");
    setPatientName("");
    setPhoneNumber("");
    // console.log(DEFAULT_DATE_RANGE[0],DEFAULT_DATE_RANGE[1],"orderdatalength1");
    setDateFilters({
      from: DEFAULT_DATE_RANGE[0].unix(),
      to: DEFAULT_DATE_RANGE[1].unix(),
    });
    setSelectedDateRanges(DEFAULT_DATE_RANGE);

    // getData(dateFilters?.from, fromDateFilter?.to);
    setAllDataFromStatus([]);
    setCurrentPage(1);
  };

  // const routeHandler = (contest) => {

  //   if (MedexOrderType.CORPORATE_AGREEMENT === contest.orderType) {
  //     Router.push({
  //       pathname: "../billing/corporatebill",
  //       query: { orderId: contest?.orderId },
  //     });
  //   }

  //   if (MedexOrderType.RETAIL === contest.orderType) {
  //     Router.push({
  //       pathname: "/billing/retailBill",
  //       query: { orderId: contest?.orderId },
  //     });
  //   }
  //   if (MedexOrderType.CUSTOM === contest.orderType) {
  //     Router.push({
  //       pathname: "../billing/viewCustomPage",
  //       query: { orderId: contest?.orderId },
  //     });
  //   }
  // };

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

  // const showTrackApprovalsSlider = async (event: any) => {
  //   const getApprovalsList = await rateCardApprovalService.getApprovlRateCardsList(event?.orderId)
  //     .then((res) => {
  //       setApprovalListOrders(res?.data?.approvalList?.changeLog);
  //     });
  //   setShowApprovalsSlider(true);
  // };



  return (
    <>
      <div className="w-full h-screen">
        <div className="p-4 pt-8 bg-surface pb-4">
          <div className="flex">
          <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Filter By Date
            </label>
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
              disabledDate={(current) => current.isAfter(moment())}
              onChange={onDateChange}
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

            <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
              <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                Filter By Status
              </label>
              <select
                onChange={(e) => setApprovalStatus(e.target.value)}
                className="max-w-sm h-10 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                value={approvalStatus}
              >
                {" "}
                {/* <option value="">Select Status</option> */}
                <option value={ApprovalStatus.APPROVED}>Approved</option>
                <option value={ApprovalStatus.REJECTED}>Rejected</option>
                <option value={ApprovalStatus.PENDING}>Pending</option>
              </select>
            </div>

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
          {displayOrderDetails?.length >= 10 ? (
            <div className="items-end ">
              <Pagination
                postPerPage={postPerPage}
                totalPosts={displayOrderDetails.length}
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


        <div className="px-4 sm:px-6 lg:px-8">
          <div className="sm:flex sm:items-center my-5">
            <div className="sm:flex-auto">
              <h1 className="text-xl font-bold leading-6 text-gray-600">Rate Card Approval DashBoard</h1>
            </div>
          </div>
        </div>
        <div className="mt-8">
          <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
            <div className="inline-block min-w-full  sm:px-6 lg:px-8">
              <div className="overflow-y-auto shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg">
                <table className="min-w-full divide-y divide-gray-300">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="py-3.5 pl-4 pr-3 text-left  text-sm font-semibold text-gray-900 sm:pl-6">
                        S.No
                      </th>
                      <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                        RateCard Name
                      </th>
                      <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                        EffectiveFrom
                      </th>
                      <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                        EffectiveTo
                      </th>
                      {/* <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                        Active
                      </th> */}
                      <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                        Actions
                      </th>
                      {/* <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                        asd
                      </th> */}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {approvalList?.length ? approvalList.map((approvalLog: any, idx: number) => (
                      <tr key={idx}>
                        {/* {console.log(approvalLog, "approvalLog")} */}
                        <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                          {idx + 1}
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">{approvalLog?.additionalInfo?.rateCardName}</td>
                        <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">{moment.unix(approvalLog?.additionalInfo?.effectiveFrom).format("DD-MM-YYYY")}</td>
                        <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">{moment.unix(approvalLog?.additionalInfo?.effectiveTo).format("DD-MM-YYYY")}</td>
                        {approvalLog?.status !== ApprovalStatus.PENDING ?
                          <td>{approvalLog?.status}</td>
                          :
                          <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                            <div className="flex">
                              <button className="text-md mr-4 rounded-full bg-sky-500 hover:bg-sky-700  px-6 py-2 text-white h" onClick={() => approvalHandler(approvalLog)}>Approve</button>
                              <button className="text-md mr-4 rounded-full bg-red-500 hover:bg-red-700  px-6 py-2 text-white h " onClick={() => rejectHandler(approvalLog)}>Reject</button>
                              <button className="  mr-4 text-md text-sky-500 flex items-center " onClick={() => exportModifiedRatecardSkus(approvalLog, idx)}>
                                <span>GenerateCSV </span>
                              </button>
                              {idx === selectedIdx && loading ?
                                <div style={{ width: "24px", height: '24px', marginTop: "-16px" }}>
                                  <Loader open={loading} />
                                </div>
                                : <div style={{ width: "24px" }} />}
                            </div>
                          </td>
                        }
                      </tr>
                    )) : <>
                      <div className=' flex justify-center p-5'>
                        <p className='text-center'>No Approval RateCards Found</p>
                      </div>
                    </>}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
        <TrackApprovalsSlider
          show={showApprovalsSlider}
          setShow={setShowApprovalsSlider}
          // approvalsList={approvalsList}
          // setApprovalsList={setApprovalsList}
          approvalListOrders={approvalListOrders}
        />
        {/* <AlertMesseages
          open={alertMessageStatus} setOpen={setAlertMessageStatus} message={alertMessage}
        /> */}
        <ApprovalDialogueBox open={alertMessageStatus} approvalPayload={approvalPayload} setOpen={setAlertMessageStatus} message={alertMessage} setAlertMessage={setAlertMessage} loggedInUser={loggedInUser} />


      </div>
    </>
  );
}



export default RateCardApprovalDashboard;
