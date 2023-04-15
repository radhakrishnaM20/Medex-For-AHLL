import React from "react";
import Router from "next/router";
import { useEffect, useState } from "react";
import Pagination from "../Billing/Pagination";
import { useAppSelector } from "../../redux/hooks";
import { paginateIndex, dateNew } from "../Billing/ReUsableFunctions";
import { useRouter } from "next/router";
import { addDays, setDate } from "date-fns";
import { DateRangePicker } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import Fuse from "fuse.js";
// import { dateNew } from "./ReUsableFunctions";
import {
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

const { RangePicker } = DatePicker;

const moment = require("moment");

let totalOrderscount = 0;
function DepositsDashboard() {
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
  const [gettingData, setGettingData] = useState<any>([]);
  const [facilityID, setFacilityID] = useState("");
  const [orderDataByFilter, setOrderDataByFilter] = useState<any>([]);
  const [orderDate, setOrderDate] = useState("");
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
  const [displayOrderDetails, setDisplayOrderDetails] = useState<any>([]);
  const [dateFilters, setDateFilters] = useState<any>({
    from: DEFAULT_DATE_RANGE[0].unix(),
    to: DEFAULT_DATE_RANGE[1].unix(),
  });
  const [selectedDateRanges, setSelectedDateRanges] =
    useState<any>(DEFAULT_DATE_RANGE);
  const [openCalendar, setOpenCalendar] = useState<boolean>(false);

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
  const selectionRange = {
    startDate: new Date(),
    endDate: new Date(),
    key: "selection",
  };
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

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
    const orderData = await ordersService.getOrderList(
      loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      dateFilters?.from,
      dateFilters?.to
    );
    setFacilityID(loggedInUser?.decodedTokenInfo?.facility?.facilityId);
    setOrderDataByFilter(orderData?.data?.orders);
    setDisplayOrderDetails(orderData?.data?.orders);
    totalOrderscount = orderData?.data?.orders?.length;
    setGetDataFromDates(orderData?.data?.orders);
    setStoreAllData(orderData?.data?.orders);
    setAllDataFromStatus(orderData?.data?.orders);

    let tempOrderData = orderData?.data?.orders;

    if (patientName.length) {
      const usingFuse = new Fuse(orderData?.data?.orders, {
        useExtendedSearch: true,
        keys: [
          "customerInfo.fullName",
          "customerInfo.phone",
          "customerInfo.email",
          "visitDisplayId",
          "orderDisplayId",
          "customerInfo.appUserDisplayId",
        ],
      });

      let result: any = usingFuse
        .search(`^${patientName}`)
        .map((search) => search.item);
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
    if (
      dateFilters && loggedInUser?.facilites?.facilityId
        ? loggedInUser?.facilites?.facilityId
        : loggedInUser?.decodedTokenInfo?.facility?.facilityId
    ) {
      getData(dateFilters?.from, dateFilters?.to);
    }
  }, [
    loggedInUser?.facilites?.facilityId
      ? loggedInUser?.facilites?.facilityId
      : loggedInUser?.decodedTokenInfo?.facility?.facilityId,
    dateFilters,
  ]);

  useEffect(() => {
    if (orderStatus === "none" || !patientName.length) {
      getData(fromDateFilter, toDateFilter);
    }
  }, [orderStatus, patientName]);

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
  let currentPostInPage = displayOrderDetails.slice(
    indexOfFirstPost,
    indexOfLastPost
  );

  /*====================== Pagination Number Logic method Ends   ====================== */

  //==============================filtering order by date ==================================
  const getFromDate = (item: any) => {
    setState([item.selection]);
    let fromDate = item?.selection?.startDate.toLocaleDateString();
    let toDate = item?.selection?.endDate.toLocaleDateString();

    setFromDateFilter(fromDate);
    setToDateFilter(toDate);
    setDisplayDatePicker(false);
  };

  //============================filtering order by status============================

  const filterOrderByStatus = (e: any) => {
    setOrderStatus(e.target.value);

    let tempOrdersArray = [];
    console.log(
      patientName.length,
      patientName,
      "patient name in status check"
    );
    if (patientName.length) {
      tempOrdersArray = orderDataByFilter;
    } else {
      tempOrdersArray = storeAllData;
    }
    console.log(
      tempOrdersArray,
      orderDataByFilter,
      storeAllData,
      "all 3 arrays"
    );

    if (e.target.value !== "none") {
      let tempData = tempOrdersArray.filter(
        (orders: any) => orders?.status === e.target.value
      );
      console.log(tempData, "status data from temp data");
      // setOrderDataByFilter(tempData);
      setDisplayOrderDetails(tempData);
      setAllDataFromStatus(tempData);
    }
    paginate(1);
  };

  console.log(allDataFromStatus, orderDataByFilter, "allDataFromStatus");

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

  const routeHandler = (contest: any) => {
    if (MedexOrderType.CORPORATE_AGREEMENT === contest.orderType) {
      Router.push({
        pathname: "../billing/corporatebill",
        query: { orderId: contest?.orderId },
      });
    }

    if (MedexOrderType.RETAIL === contest.orderType) {
      Router.push({
        pathname: "/billing/retailBill",
        query: { orderId: contest?.orderId },
      });
    }
    if (MedexOrderType.CUSTOM === contest.orderType) {
      Router.push({
        pathname: "../billing/viewCustomPage",
        query: { orderId: contest?.orderId },
      });
    }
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

  const showTrackApprovalsSlider = async (event: any) => {
    const getApprovalsList = await ordersService
      .getApprovalLog(event?.orderId)
      .then((res) => {
        setApprovalListOrders(res?.data?.approvalList?.changeLog);
      });
    setShowApprovalsSlider(true);
  };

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
              {/* <input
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
                ) : null} */}

              {/* {displayDatePicker ? (
                <div className="absolute z-10 shadow-lg">
                  <DateRangePicker
                    onChange={(item) => getFromDate(item)}
                    showSelectionPreview={true}
                    moveRangeOnFirstSelection={false}
                    months={2}
                    ranges={state}
                    direction="horizontal"
                  />
                </div>
              ) : null} */}
            </div>

            <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
              <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                Filter By Status
              </label>
              <select
                onChange={(e) => filterOrderByStatus(e)}
                className="max-w-sm h-10 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                value={orderStatus}
              >
                {" "}
                <option value="none">Select All</option>
                <option value="open">Open</option>
                <option value="pending">Pending</option>
                <option value="Cancellation_In_Progress">
                  Cancellation In Progress
                </option>
                <option value="emi_approval_in_progress">EMI Approval</option>
                {/* <option value="Cancellation_Request_Rejected">
                  Cancellation Rejected
                </option> */}
                <option value="Discount_In_Progress">
                  Discount In Progress
                </option>
                <option value="Value_Transfer_In_Progress">
                  Value Transfer In Progress
                </option>
                {/* <option value="Cancellation_Request_Rejected">
                  Cancellation Rejected
                </option> */}
                <option value="cancelled">Cancelled</option>
                <option value="closed">Closed</option>
              </select>
            </div>
            
            <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-4">
              <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                Filter By Customer
              </label>
              <input
                placeholder="UHID/Bill No/Visit Id/Mobile No/Patient Name"
                value={patientName}
                className="max-w-sm w-80 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                onChange={(e) => filterOrderByName(e.target.value)}
                type="text"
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
        <div className="-my-2 pb-12">
          <div className="py-2 align-middle">
            <div className="overflow-x-scroll max-h-[42rem] border-b border-gray-200 sm:rounded-lg shadow-lg">
              <table className="w-full p-2 m-1 divide-gray-200 overflow-y-scroll scrollbar-hide">
                {/* <thead className="bg-gray-100">
                  <tr>
                    <th
                      scope="col"
                      className="px-3 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                    >
                      Sno
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                    >
                      Deposit Id
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                    >
                      Service Item
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider "
                    >
                      Customer Name
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider "
                    >
                      Customer UHID
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                    >
                      Amount
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                    >
                      Deposited Amount
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                    >
                      Quantity
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                    >
                      Services Used
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                    >
                      Deposit Status
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                    >
                      Deposit
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                    >
                      Create Order
                    </th>
                  </tr>
                </thead> */}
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
                        Visit No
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
                        UHID
                      </th>
                      <th
                        scope="col"
                        className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                      >
                        OPEN DATE
                      </th>

                      <th
                        scope="col"
                        className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                      >
                        Customer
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
                        className="font-bold px-6 py-3 text-center text-xs text-secondary-500 uppercase tracking-wider"
                      >
                        Status
                      </th>

                      <th
                        colSpan={3}
                        className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                      >
                        Actions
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
                  {currentPostInPage.length
                    ? currentPostInPage.map((contest: any, idx: any) => (
                        <tr key={idx}>
                          <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {(currentPage - 1) * postPerPage + (idx + 1)}
                          </td>
                          <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contest?.orderDisplayId}
                          </td>
                          <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contest?.visitDisplayId}
                          </td>
                          <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contest?.customerInfo?.appUserDisplayId}
                          </td>
                          <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contest?.openInfo?.openedAt
                              ? // mapOrderDate(contest?.openInfo?.openedAt)
                                dateNew(contest?.openInfo?.openedAt)
                              : ""}
                          </td>
                          <td className="text-left px-6 py-4 text-left text-sm text-gray-500">
                            {contest?.customerInfo?.fullName}
                          </td>
                          <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500">
                            {contest?.customerInfo?.phone}
                          </td>
                          <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500">
                            {contest?.totalAfterDiscount
                              ? contest?.totalAfterDiscount
                              : contest?.totalAmount}
                          </td>
                          <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500 capitalize">
                            {contest?.orderType === "corporate_agreement"
                              ? "Corporate Agreement"
                              : contest?.orderType}
                          </td>
                          <td className="text-left px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500 capitalize">
                            <span
                              className={
                                contest?.status === MedexOrderStatus.OPEN
                                  ? "bg-green-100 text-green-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize"
                                  : contest?.status === MedexOrderStatus.PENDING
                                  ? "bg-yellow-100 text-yellow-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-yellow-200 dark:text-yellow-900 capitalize"
                                  : contest?.status === MedexOrderStatus.CLOSED
                                  ? "bg-blue-100 text-blue-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize"
                                  : contest?.status ===
                                    MedexOrderStatus.CANCELLED
                                  ? "bg-red-100 text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                                  : contest?.status ===
                                    MedexOrderStatus.CANCELLATION_IN_PROGRESS
                                  ? "bg-red-100 text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                                  : "bg-purple-100 text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
                              }
                            >
                              {medexOrderStatusDisplayName(contest?.status)}
                            </span>
                          </td>
                          <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm font-medium">
                            <div className="flex">
                              <div
                                className="space-x-3 space-y-3"
                                onClick={() => {
                                  routeHandler(contest);
                                }}
                              >
                                <div
                                  className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                                  data-tip="open bill"
                                >
                                  <a
                                    href="#"
                                    className="text-primary-600 hover:text-primary-900 transition duration-10 ease-in-out"
                                    title="Open Bill"
                                  >
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      className="h-6 w-6 hover:fill-slate-300 "
                                      fill="none"
                                      viewBox="0 0 24 24"
                                      stroke="currentColor"
                                    >
                                      <path d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                  </a>
                                </div>
                              </div>
                              <div>
                                <div className="space-x-3 space-y-3">
                                  <div
                                    className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                                    data-tip="Track Approval"
                                  >
                                    <button
                                      className="-mt-[5px] ml-2"
                                      onClick={(e) =>
                                        showTrackApprovalsSlider(contest)
                                      }
                                    >
                                      <img
                                        className="h-7 w-auto mt-1"
                                        src="/images/viewApprovals.png"
                                        alt="AHLL"
                                      />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      ))
                    : currentPost
                    ? currentPost.map((contest: any, idx: any) => (
                        <tr key={idx}>
                          <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                            {(currentPage - 1) * postPerPage + (idx + 1)}
                          </td>
                          <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                            {contest?.orderDisplayId}
                          </td>
                          <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                            {contest?.openInfo?.openedAt
                              ? mapOrderDate(contest?.openInfo?.openedAt)
                              : ""}
                          </td>

                          <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm text-secondary-500">
                            {contest?.customerInfo?.fullName}
                          </td>
                          <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm text-secondary-500">
                            {contest?.customerInfo?.phone}
                          </td>
                          <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm text-secondary-500">
                            {contest?.totalAmount}
                          </td>
                          <td className="text-left px-6 py-4 whitespace-nowrap text-center text-sm text-secondary-500">
                            <p
                              className={
                                contest.Staus === MedexOrderStatus.OPEN
                                  ? "text-left flex-shrink-0 px-2 py-0.5 text-green-800 text-lg font-medium bg-green-100 rounded-full"
                                  : ""
                              }
                            >
                              {contest?.status}
                            </p>
                          </td>
                          {billStatus == MedexOrderStatus.CLOSED ? (
                            <td
                              onClick={() => {
                                Router.push({
                                  pathname: "/billing/reOpen",
                                  query: { orderId: contest?.orderId },
                                });
                              }}
                              className="text-left px-6 py-4 whitespace-nowrap text-sm font-medium"
                            >
                              <a
                                href="#"
                                className="text-primary-600 hover:text-primary-900"
                              >
                                ReOpen
                              </a>
                            </td>
                          ) : (
                            <td
                              className="text-left px-6 py-4 whitespace-nowrap text-sm font-medium"
                              onClick={() => {
                                Router.push({
                                  pathname: "/billing/AllComponentViewPage",
                                  query: { orderId: contest?.orderId },
                                });
                              }}
                            >
                              <a
                                href="#"
                                className="text-primary-600 hover:text-primary-900"
                              >
                                Edit
                              </a>
                            </td>
                          )}
                          {billStatus == MedexOrderStatus.CLOSED ? (
                            <td className="text-left px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <div
                                onClick={() => {
                                  Router.push({
                                    pathname: "/billing/billReciept",
                                    query: { orderId: contest?.orderId },
                                  });
                                }}
                              >
                                <a
                                  href="#"
                                  className="text-primary-600 hover:text-primary-900"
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
                              </div>

                              <button
                                className="text-left"
                                onClick={(e) =>
                                  showTrackApprovalsSlider(contest)
                                }
                              >
                                <img
                                  className="h-6 w-auto mt-1"
                                  src="/customerType/arrogant.png"
                                  alt="AHLL"
                                />
                              </button>
                            </td>
                          ) : null}
                        </tr>
                      ))
                    : null}
                </tbody>
              </table>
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
      </div>
    </>
  );
}

export default DepositsDashboard;
