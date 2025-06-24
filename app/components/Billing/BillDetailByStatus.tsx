/* eslint-disable @next/next/no-img-element */
//@ts-nocheck
import React from "react";
import Router from "next/router";
import { useEffect, useState } from "react";
import Pagination from "./Pagination";
import { useAppSelector } from "../../redux/hooks";
import { paginateIndex } from "./ReUsableFunctions";
import { useRouter } from "next/router";
import { addDays } from "date-fns";
import { DateRangePicker } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import Fuse from "fuse.js";
import { dateNew } from "./ReUsableFunctions";
import { SearchIcon } from "@heroicons/react/solid";
import {
  MedexOrderStatus,
  medexOrderStatusDisplayName,
  MedexOrderType,
  medexOrderTypeDisplayName,
} from "../../models/MedexOrder";
import Loader from "./Loader";
import ordersService from "../../services/orders.service";
import "antd/dist/antd.css";
import { DatePicker, Button } from "antd";
import TrackApprovalsSlider from "./TrackApprovalsSlider";
import AlertMesseages from "../../components/Billing/AlertMesseages";
import { PREFERENCE_TYPES } from "../../constants";
import NotAuthorized from "../NotAuthorized/notAuthorized";
import usersService from "../../services/users.service";
import "moment-timezone";
import StatusBadge from "../../common/Status/StatusBadge";

const { RangePicker } = DatePicker;

const moment = require("moment");

function OpenBill() {
  const router = useRouter();
  let billStatus: any;
  if (router?.route == "/billing/openBill") {
    billStatus = MedexOrderStatus.OPEN;
  }

  // Default date range - Last week
  const DEFAULT_DATE_RANGE: any = [
    moment.tz("Asia/Kolkata").startOf("day"),
    moment.tz("Asia/Kolkata").endOf("day"),
    // moment().subtract(0, "d").startOf("day"),
    // moment().endOf("day"),
  ];
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [postPerPage, setPostPerPage] = useState(10);
  const [gettingData, setGettingData] = useState<any>([]);
  const [facilityID, setFacilityID] = useState("");
  const [orderDataByFilter, setOrderDataByFilter] = useState([]);
  const [orderDate, setOrderDate] = useState("");
  const [orderStatus, setOrderStatus] = useState("");
  const [orderFilterBy, setOrderFilterBy] = useState("");
  const [patientName, setPatientName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [allDataFromStatus, setAllDataFromStatus] = useState([]);
  const [updatedFilterByUser, setUpdatedFilterByUser] = useState([]);
  const [getDataFromDates, setGetDataFromDates] = useState([]);
  const [storeAllData, setStoreAllData] = useState([]);
  const [displayDatePicker, setDisplayDatePicker] = useState(false);
  const [disablePrevious, setDisablePrevious] = useState(false);
  const [disableNext, setDisableNext] = useState(false);
  const [showApprovalsSlider, setShowApprovalsSlider] = useState(false);
  const [updatedFilterDataFromStatus, setUpdatedFilterDataFromStatus] =
    useState([]);
  const [approvalListOrders, setApprovalListOrders] = useState<any>();
  const [statusByNameEnable, setStatusByName] = useState(false);
  const [filertDataByUserAndStatus, setFilterDataByUserAndStatus] =
    useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [user, setUser] = useState(true);
  const [open, setOpen] = useState(false);
  const [dateFilters, setDateFilters] = useState<any>({
    from: moment
      .tz(DEFAULT_DATE_RANGE[0], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata")
      .startOf("day")
      .unix(), //DEFAULT_DATE_RANGE[0].unix(),
    to: moment
      .tz(DEFAULT_DATE_RANGE[1], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata")
      .endOf("day")
      .unix(), //DEFAULT_DATE_RANGE[1].unix(),
  });
  // console.log("dateFiltersdateFilters", dateFilters)
  let facilityName = "";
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
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences]);

  const getAhllAppScopes = async () => {
    if (userPreferences?.length > 0) {
      let preferneces = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      setOneHubUserPreferences(preferneces);
    }
  };

  const [userCreatedBy, setUserCreatedBy] = useState("");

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
    try {
      setLoading(true);
      setOrderDataByFilter([]);
      setStoreAllData([]);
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

      const orderStatus1 = await ordersService.getOrderList(
        loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        dateFilters?.from,
        dateFilters?.to,
        loggedInUser?.resourceId
      );
      setFacilityID(loggedInUser?.decodedTokenInfo?.facility?.facilityId);
      setOrderDataByFilter([...orderStatus1?.data?.orders]);
      // console.log("orderStatus?.data?.orders", orderStatus1?.data?.orders);
      // console.log(orderStatus1?.data?.orders?.length, orderFilterBy, orderStatus, user, patientName, "GetDataaaaaaaaa - 1234");
      if (
        orderStatus1?.data?.orders?.length > 0 &&
        (orderFilterBy !== "" ||
          orderStatus !== "" ||
          user !== "" ||
          patientName !== "")
      ) {
        setUserCreatedBy(orderStatus1?.data?.orders[0]?.metaInfo?.updatedBy);
        setGetDataFromDates([...orderStatus1?.data?.orders]);
        setStoreAllData([...orderStatus1?.data?.orders]);
        AllFilters(
          orderFilterBy,
          orderStatus,
          user,
          patientName,
          orderStatus1?.data?.orders
        );
      }
    } catch (error: any) {
      // console.log(error.message);
    }

    setLoading(false);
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

  // useEffect(() => {
  //   if (
  //     dateFilters && loggedInUser?.facilites?.facilityId
  //       ? loggedInUser?.facilites?.facilityId
  //       : loggedInUser?.decodedTokenInfo?.facility?.facilityId
  //   ) {
  //     getData(dateFilters);
  //   }
  // }, [
  //   loggedInUser?.facilites?.facilityId
  //     ? loggedInUser?.facilites?.facilityId
  //     : loggedInUser?.decodedTokenInfo?.facility?.facilityId,
  //   dateFilters,
  // ]);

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

  /*====================== Pagination Number Logic method Ends   ====================== */

  //==============================filtering order by date ==================================
  const getFromDate = (item) => {
    setState([item.selection]);
    let fromDate = item?.selection?.startDate.toLocaleDateString();
    let toDate = item?.selection?.endDate.toLocaleDateString();

    setFromDateFilter(fromDate);
    setToDateFilter(toDate);
    setDisplayDatePicker(false);
  };

  const FilterByOrderStatus = (e) => {
    setOrderStatus(() => e.target.value);
  };
  const FilterByOrderType = (e) => {
    setOrderFilterBy(() => e.target.value);
    // AllFilters(e.target.value, orderStatus, user, patientName);
  };

  const FilterByUser = (e: any) => {
    setUser(() => e?.target?.checked);
    // AllFilters(orderFilterBy, orderStatus, e?.target?.checked, patientName);
  };
  const FilterByCommon = (e) => {
    let SerchValue = e.target.value
      .split(" ")
      .map((word) => word.trim())
      .join(" ");
    setPatientName(() => SerchValue);
    // AllFilters(orderFilterBy, orderStatus, user, SerchValue);
  };
  const AllFilters = (
    orderFilterBy,
    orderStatus,
    user,
    filterByCommon,
    ordersData
  ) => {
    // console.log(filterByCommon, "filterByCommon")
    let tempOrdersArray = [...ordersData];
    let result: any = tempOrdersArray;
    if (orderFilterBy !== "none" && orderFilterBy !== "") {
      tempOrdersArray = tempOrdersArray?.filter(
        (objItem: any) => objItem?.orderType === orderFilterBy
      );
      result = tempOrdersArray;
    }
    if (orderStatus !== "none" && orderStatus !== "") {
      tempOrdersArray = tempOrdersArray?.filter(
        (objItem: any) => objItem?.status === orderStatus
      );
      result = tempOrdersArray;
    }
    if (user === true || user === undefined) {
      tempOrdersArray = tempOrdersArray?.filter(
        (objItem: any) =>
          objItem?.metaInfo.createdBy === null ||
          objItem?.metaInfo.createdBy === loggedInUser?.resourceId ||
          objItem?.metaInfo?.updatedBy === loggedInUser?.resourceId
      );
      result = tempOrdersArray;
    }

    if (filterByCommon && filterByCommon !== "") {
      var regex = /^[0-9]*$/;
      let isValid = regex.test(filterByCommon);
      if (isValid) {
        tempOrdersArray = tempOrdersArray?.filter(
          (objItem: any) =>
            Number(objItem?.customerInfo?.phone) === Number(filterByCommon)
        );
        result = tempOrdersArray;
      } else {
        regex = /^[a-zA-Z ]*$/;
        isValid = regex.test(filterByCommon);
        // alert(filterByCommon)
        if (isValid) {
          if (tempOrdersArray?.length > 0) {
            result = tempOrdersArray?.filter((objItem: any) => {
              return objItem?.customerInfo?.fullName
                ?.toLowerCase()
                .includes(filterByCommon.toLowerCase());
            });
          }
        } else {
          tempOrdersArray = tempOrdersArray?.filter(
            (objItem: any) =>
              objItem?.visitDisplayId?.toLowerCase() ===
                filterByCommon?.toLowerCase() ||
              objItem?.orderBillId?.toLowerCase() ===
                filterByCommon?.toLowerCase() ||
              objItem?.customerInfo?.appUserDisplayId?.toLowerCase() ===
                filterByCommon?.toLowerCase()
          );
          result = tempOrdersArray;
        }
      }
    }
    // console.log(result, orderFilterBy, orderStatus, user, filterByCommon, tempOrdersArray, "AllFilters123");
    paginate(1);
    setOrderDataByFilter(() => result);
  };

  const BillingKeys = ["customerInfo.fullName"];

  // useEffect(() => {
  //   FilterByUser(() => user)
  // }, [storeAllData?.length, allDataFromStatus?.length])

  //====================================clearing the filter ===============================
  const clearFilter = () => {
    setOrderDataByFilter([]);
    // setOrderDataByFilter(storeAllData)
    setOrderStatus("none");
    setPatientName("");
    setPhoneNumber("");
    setOrderFilterBy("none");
    setUser(false);

    setCurrentPage(1);
    setDateFilters({
      from: DEFAULT_DATE_RANGE[0].unix(),
      to: DEFAULT_DATE_RANGE[1].unix(),
    });
    setSelectedDateRanges(DEFAULT_DATE_RANGE);
  };

  const routeHandler = async (contest) => {
    if (MedexOrderType.CORPORATE_AGREEMENT === contest?.orderType) {
      if (
        contest?.status === MedexOrderStatus?.OPEN ||
        contest?.status === MedexOrderStatus?.NEW ||
        contest?.status === MedexOrderStatus?.PENDING
      ) {
        const medexUserData = await usersService.getMedexUser(
          contest?.customerInfo?.medexUID
        );
        // console.log(contest, medexUserData, "routeHandlerrouteHandler");
        if (
          medexUserData?.employerInfo?.employerId === null ||
          medexUserData?.employerInfo?.employerId === undefined ||
          medexUserData?.employerInfo?.employerId === ""
        ) {
          setAlertMessage(
            "This user is not belongs to corporate user.Please try again once."
          );
          setOpen(true);
          return;
        } else {
          window.location.href = `/billing/corporatebill?orderId=${contest?.orderId}`;

          // Router.push({
          //   pathname: "../billing/corporatebill",
          //   query: { orderId: contest?.orderId },
          // });
        }
      } else {
        window.location.href = `/billing/corporatebill?orderId=${contest?.orderId}`;

        // Router.push({
        //   pathname: "../billing/corporatebill",
        //   query: { orderId: contest?.orderId },
        // });
      }
    }

    if (MedexOrderType.RETAIL === contest?.orderType) {
      window.location.href = `/billing/retailBill?orderId=${contest?.orderId}`;

      // Router.push({
      //   pathname: "/billing/retailBill",
      //   query: { orderId: contest?.orderId },
      // });
    }
    if (MedexOrderType.CUSTOM === contest?.orderType) {
      window.location.href = `/billing/viewCustomPage?orderId=${contest?.orderId}`;
      // Router.push({
      //   pathname: "../billing/viewCustomPage",
      //   query: { orderId: contest?.orderId },
      // });
    }
  };

  const onDateChange = (dates: any, dateStrings: any) => {
    // console.log("datedatatttaatattata", dates)
    setOrderStatus("");
    setPatientName("");
    setOrderFilterBy("");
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
        setApprovalListOrders(res?.data?.approvalList); //changeLog
      });
    setShowApprovalsSlider(true);
  };
  // console.log("check date", moment().subtract(1, "day"))

  const customerDashboard = (context) => {
    Router.push(`/customer/${context?.customerInfo?.medexUID}`);
  };
  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      getData(dateFilters);
    }
  };

  return (
    <>
      <div className="-mt-6 h-screen">
        <div className="p-4 pt-8 bg-surface pb-4">
          <div className="flex">
            <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Filter By Date
              </label>

              <RangePicker
                className="datepicker relative form-floating mb-3 xl:w-64 flex h-10"
                ranges={{
                  Today: [
                    moment()
                      .startOf("day")
                      .set({ hour: 0, minute: 0, second: 0 }),
                    moment()
                      .endOf("day")
                      .set({ hour: 23, minute: 59, second: 59 }),
                  ],
                  "Last Week": [
                    moment()
                      .subtract(6, "days")
                      .startOf("day")
                      .set({ hour: 0, minute: 0, second: 0 }),
                    moment()
                      .endOf("day")
                      .set({ hour: 23, minute: 59, second: 59 }),
                  ],
                  "This Month": [
                    moment()
                      .startOf("month")
                      .set({ hour: 0, minute: 0, second: 0 }),
                    moment()
                      .endOf("month")
                      .set({ hour: 23, minute: 59, second: 59 }),
                  ],
                }}
                open={openCalendar}
                onChange={onDateChange}
                disabledDate={(current) => current?.isAfter(moment())}
                onOpenChange={(value: boolean) => {
                  // console.log({ value });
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
                Filter By Order
              </label>
              <select
                onChange={(e) => FilterByOrderType(e)}
                className="max-w-sm h-10 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                value={orderFilterBy}
              >
                {" "}
                <option value="none">Select All</option>
                <option value={MedexOrderType.RETAIL}>Retail</option>
                <option value={MedexOrderType.CORPORATE_AGREEMENT}>
                  Corporate
                </option>
              </select>
            </div>

            <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
              <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                Filter By Status
              </label>
              <select
                onChange={(e) => FilterByOrderStatus(e)}
                className="max-w-sm h-10 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                value={orderStatus}
              >
                {" "}
                <option value="none">Select All</option>
                <option value={MedexOrderStatus.OPEN}>Open</option>
                <option value={MedexOrderStatus.PENDING}>Pending</option>
                <option value={MedexOrderStatus.CANCELLATION_IN_PROGRESS}>
                  Cancellation In Progress
                </option>
                <option value={MedexOrderStatus.EMI_APPROVAL_IN_PROGRESS}>
                  EMI Approval
                </option>
                <option value={MedexOrderStatus.CANCELLED_WITH_VALUE_TRANSFER}>
                  Cancelled With ValueTransfer
                </option>
                <option value={MedexOrderStatus.DISCOUNT_PENDING}>
                  Discount In Progress
                </option>
                <option
                  value={MedexOrderStatus.VALUE_TRANSFER_APPROVAL_PENDING}
                >
                  Value Transfer In Progress
                </option>
                <option value={MedexOrderStatus.CANCELLED}>Cancelled</option>
                <option value={MedexOrderStatus.CLOSED}>Closed</option>
                <option value={MedexOrderStatus.SELFCREDIT}>Self-Credit</option>
              </select>
            </div>

            <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
              <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                Filter By Customer
              </label>
              <input
                placeholder="Name/PhoneNo/VisitId/BillNo"
                value={patientName}
                className="max-w-sm w-52 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                onChange={(e) => FilterByCommon(e)}
                onKeyDown={handleKeyDown}
                type="text"
              />
            </div>

            <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
              <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                My Orders
              </label>

              <input
                className="w-6 h-6 ml-5 mt-2 rounded"
                type="checkbox"
                checked={user}
                onChange={(e) => FilterByUser(e)}
              />
            </div>
            <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">
              {loading === false ? (
                <button
                  className="bg-transparent hover:bg-indigo-500 text-indigo-700 font-semibold hover:text-white py-2 px-4 border border-indigo-500 hover:border-transparent rounded mt-3"
                  onClick={() => getData(dateFilters)}
                  aria-label="Search"
                >
                  <SearchIcon className="h-5 w-5" aria-hidden="true" />
                </button>
              ) : // <button
              //   onClick={() => getData(dateFilters)}
              //   className="bg-transparent hover:bg-orange-500 text-orange-700 font-semibold hover:text-white py-2 px-4 border border-orange-500 hover:border-transparent rounded mt-3"
              // >
              //   Get Data
              // </button>
              null}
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

        <div className="p-4  mt-89 pb-4">
          {orderDataByFilter?.length >= 10 ? (
            <div className="items-end ">
              <Pagination
                postPerPage={postPerPage}
                totalPosts={orderDataByFilter?.length}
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
        {oneHubUserPreferences?.preferenceInfo?.billing?.billingDashboard
          ?.isBillingDashboardEnable ? (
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
                        className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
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
                    {currentPostInPage?.length ? (
                      currentPostInPage?.map((contest: any, idx: any) => (
                        <tr key={idx}>
                          <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {(currentPage - 1) * postPerPage + (idx + 1)}
                          </td>
                          {/* {console.log(contest, "contestfromthebilldashboard")} */}
                          <td
                            onClick={() => routeHandler(contest)}
                            className="text-left underline cursor-pointer px-6 py-4 whitespace-nowrap text-sm text-blue-800"
                          >
                            {contest?.visitDisplayId}
                          </td>
                          <td
                            onClick={() => routeHandler(contest)}
                            className="text-left underline cursor-pointer px-6 py-4 whitespace-nowrap text-sm text-blue-800"
                          >
                            {contest?.orderBillId}
                          </td>
                          <td
                            onClick={() => routeHandler(contest)}
                            className="text-left underline cursor-pointer px-6 py-4 whitespace-nowrap text-sm text-blue-800"
                          >
                            {contest?.openInfo?.openedAt
                              ? // mapOrderDate(contest?.openInfo?.openedAt)
                                dateNew(contest?.openInfo?.openedAt)
                              : ""}
                          </td>
                          <td
                            onClick={() => customerDashboard(contest)}
                            className="text-left underline cursor-pointer px-6 py-4 whitespace-nowrap text-sm text-blue-800"
                          >
                            {contest?.customerInfo?.appUserDisplayId}
                          </td>
                          <td
                            onClick={() => customerDashboard(contest)}
                            className="text-left underline cursor-pointer px-6 py-4 break-word text-sm text-blue-800"
                          >
                            {contest?.customerInfo?.fullName}
                          </td>
                          <td
                            onClick={() => customerDashboard(contest)}
                            className="text-left underline cursor-pointer px-6 py-4 whitespace-nowrap text-sm text-blue-800"
                          >
                            {contest?.customerInfo?.phone}
                          </td>
                          <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {isFloat(contest?.totalAmount)
                              ? Number(contest?.totalAmount).toFixed(2)
                              : contest?.totalAmount + ".00"}
                          </td>
                          <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                            {contest?.orderType === "corporate_agreement"
                              ? "Corporate Agreement"
                              : contest?.orderType}
                          </td>
                          <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                            {contest?.orderType === "corporate_agreement"
                              ? contest?.employerInfo?.employerName
                              : null}
                          </td>

                          <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                            {/* <span className="bg-red-100 text-red-800 text-sm font-semibold mr-2 px-2.5 py-0.5 rounded dark:bg-red-200 dark:text-red-900">
                            Cancellation in progress
                           </span> */}
                            {/* <span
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
                            </span> */}
                            <StatusBadge status={contest?.status} />
                          </td>
                          <td className="text-left px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex">
                              {oneHubUserPreferences?.preferenceInfo?.billing
                                ?.billingDashboard?.config?.isOpenBillEnable ? (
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
                              ) : null}
                              {oneHubUserPreferences?.preferenceInfo?.billing
                                ?.billingDashboard?.config
                                ?.isTrackApprovalEnable ? (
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
                              ) : null}
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : currentPost && currentPost.length > 0 ? (
                      currentPost?.map((contest: any, idx: any) => (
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

                          <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                            {contest?.customerInfo?.fullName}
                          </td>
                          <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                            {contest?.customerInfo?.phone}
                          </td>
                          <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                            {contest?.totalAmount}
                          </td>
                          <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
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
                          ) : (
                            <td
                              colSpan={100} // Ensures it spans the full table width
                              className="px-5 h-20 py-5 text-center text-md font-semibold text-gray-800"
                            >
                              <div className="flex flex-col items-center justify-center my-4">
                                <img
                                  src="/icons/emptystate.svg"
                                  alt="Empty Icon"
                                  width={100}
                                  height={100}
                                />
                                <span className="font-semibold mt-2 text-gray-900">
                                  No Records Available
                                </span>
                              </div>
                            </td>
                          )}
                        </tr>
                      ))
                    ) : (
                      <>
                      <tr>
                        <td
                          colSpan={100} // Ensures it spans the full table width
                          className="px-5 h-20 py-5 text-center text-md font-semibold text-gray-800"
                        >
                          <div className="flex flex-col items-center justify-center my-4">
                            <img
                              src="/icons/emptystate.svg"
                              alt="Empty Icon"
                              width={100}
                              height={100}
                            />
                            <span className="font-semibold mt-2 text-gray-900">
                              No Records Available
                            </span>
                          </div>
                        </td>
                      </tr>
                      </>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <NotAuthorized />
        )}
        <TrackApprovalsSlider
          show={showApprovalsSlider}
          setShow={setShowApprovalsSlider}
          // approvalsList={approvalsList}
          // setApprovalsList={setApprovalsList}
          approvalListOrders={approvalListOrders}
        />
        <AlertMesseages open={open} setOpen={setOpen} message={alertMessage} />
      </div>
    </>
  );
}

export default OpenBill;
function isFloat(num: number) {
  return typeof num === "number" && !Number.isInteger(num);
}
