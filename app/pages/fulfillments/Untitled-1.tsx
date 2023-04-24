/* eslint-disable jsx-a11y/alt-text */
/* eslint-disable @next/next/no-img-element */
import React, { useEffect, useRef, useState } from "react";
import { Combobox, Dialog, Transition } from "@headlessui/react";
import Router from "next/router";
import moment from "moment";
import NProgress from "nprogress";
import fulfillmentService from "../../services/fulfillment.service";
import { toast } from "react-toastify";
import Pagination from "../../components/Billing/Pagination";
import { dateNew, paginateIndex } from "../../components/Billing/ReUsableFunctions";
import ordersService from "../../services/orders.service";
import { Status } from "../../constants/orders.constants";
import "antd/dist/antd.css";
import { DatePicker, Button } from "antd";
import FullfillmentSlider from "../../components/fullfillments/fullFillmentsSlider";
import { medexFulfillmentDisplayName, MedexFulfillmentStatus } from "../../models/MedexOrder";
import Fuse from "fuse.js";
import { useAppSelector } from "../../redux/hooks";
import Loader from "../../components/Billing/Loader";


const { RangePicker } = DatePicker;

function classNames(...classes: any) {
  return classes.filter(Boolean).join(" ");
}

class Constants {
  static FIRSTPAGE = "firstPage";
  static NEXTPAGE = "nextPage";
  static PREVIOUSPAGE = "previousPage";
  static LASTPAGE = "lastPage";
  static ITEMS_PER_PAGE = 10;
}

const Mainbody = () => {
  // Default date range - Last week
  const DEFAULT_DATE_RANGE: any = [
    moment().subtract(6, "d").startOf("day"),
    moment().endOf("day"),
  ];
  const [open, setOpen] = useState<boolean>(false);
  const [displayOrderDetails, setDisplayOrderDetails] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [postPerPage, setPostPerPage] = useState(10);
  const [patientName, setPatientName] = useState("");
  const [leadDataByFilter, setLeadDataByFilter] = useState([]);

  const [dailogData, setDailogData] = useState<any>();
  const [selectedValue, setSelectedValue] = useState<any>("");
  const [subStatus, setSubStatus] = useState<any>("");
  const [fulfillments, setFulfillments] = useState<Array<any>>([]);
  const [totalFulfillments, setTotalFulfillments] = useState<number>(0);
  const [statusesArray, setStatusesArray] = useState<any>();
  const [allDataFromStatus, setAllDataFromStatus] = useState([]);

  const [statusCounts, setStatusCounts] = useState<any>({
    created: 0,
    confirmed: 0,
    "in progress": 0,
    fulfilled: 0,
  });

  const [dateFilters, setDateFilters] = useState<any>({
    from: DEFAULT_DATE_RANGE[0].unix(),
    to: DEFAULT_DATE_RANGE[1].unix(),
  });
  const [selectedDateRanges, setSelectedDateRanges] =
    useState<any>(DEFAULT_DATE_RANGE);
  const [openCalendar, setOpenCalendar] = useState<boolean>(false);
  const [statusFilter, setStatusFilter] = useState<any>(null);
  const [content, setContent] = useState<any>(false);
  const [loading, setLoading] = useState(false);
  const [orderDataByFilter, setOrderDataByFilter] = useState([]);
  const [facilityID, setFacilityID] = useState("");
  const [getDataFromDates, setGetDataFromDates] = useState([]);
  const [storeAllData, setStoreAllData] = useState([]);
  const [displayLeadDetails, setdisplayLeadDetails] = useState([]);
  const indexOfLastPost = currentPage * postPerPage;
  const indexOfFirstPost = indexOfLastPost - postPerPage;
  const currentPostInPage = orderDataByFilter.slice(
    indexOfFirstPost,
    indexOfLastPost
  );
  const [orderStatus, setOrderStatus] = useState("none");
  const [selectedTrackingItem, setSelectedTrackingItem] = useState<any>();
  const [showTrackingModal, setShowTrackingModal] = useState(false);
  const [userSearch, setUserSearch] = useState(null);
  const [status, setStatus] = useState("")
  const [disablePrevious, setDisablePrevious] = useState(false);
  const [disableNext, setDisableNext] = useState(false);
  const [uhid, setUhid] = useState(null)
  const count = useRef(1);
const [fulfilmentStatus, setFulfilmentStatus] = useState('')
  let filters: any = {};
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );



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
    setLeadDataByFilter(orderData?.data?.orders)
    let tempOrderData = orderData?.data?.orders;
    console.log("temporderdata", tempOrderData)
    if (patientName.length) {
      const usingFuse = new Fuse(orderData?.data?.orders, {
        useExtendedSearch: true,
        keys: [
          "customerInfo.fullName",
          "customerInfo.phone",
          "customerInfo.email",
          "orderDisplayId",
          "orderInfo?.orderDisplayId"
        ],
      });

      var result: any = usingFuse
        .search(`^${patientName}`)
        .map((search) => search.item);
      setOrderDataByFilter(result);
      setDisplayOrderDetails(result);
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


  function getRequiredPageNumber(action: string) {
    if (action === Constants.FIRSTPAGE) {
      count.current = 1;
    } else if (action === Constants.LASTPAGE) {
      count.current =
        totalFulfillments % Constants.ITEMS_PER_PAGE == 0
          ? Math.floor(totalFulfillments / Constants.ITEMS_PER_PAGE)
          : Math.floor(totalFulfillments / Constants.ITEMS_PER_PAGE) + 1;
    } else if (action === Constants.NEXTPAGE) {
      const endPage = Math.floor(totalFulfillments / Constants.ITEMS_PER_PAGE);

      count.current ==
        (totalFulfillments % Constants.ITEMS_PER_PAGE == 0
          ? endPage
          : endPage + 1)
        ? totalFulfillments % Constants.ITEMS_PER_PAGE == 0
          ? endPage
          : endPage + 1
        : (count.current = count.current + 1);
      console.log("count", count.current);
    } else {
      count.current == 1 ? 1 : (count.current = count.current - 1);
    }
  }
  const [show, setShow] = useState(false);


  const currentPost = paginateIndex(
    currentPage,
    postPerPage,
    displayOrderDetails
  );

  const showSlider = (e: any) => {
    setShow(true);
  };

  const addStatusFilter = (e: any) => {
      setStatusFilter(status)
      if (status == 'Select All') {
        setOrderDataByFilter(storeAllData)
      }
      let tempOrdersArray = storeAllData
      if (patientName.length) {
        tempOrdersArray = orderDataByFilter
      }
      setStatus(status)
      let tempData = storeAllData?.filter((order: any) => order.depositStatus == status)
  
      setOrderDataByFilter(tempData)
    
  };




  const onDateChange = (dates: any, dateStrings: any) => {
    console.log({ dates });
    setSelectedDateRanges(dates);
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
      // console.log({from : dates[0].startOf("day"), to: dates[1].endOf("day")})
      const dateFilters = {
        from: dates[0].startOf("day").unix(),
        to: dates[1].endOf("day").unix(),
      };
      setDateFilters(dateFilters);
    } else {
      console.log("Daterange filter removed");
      setDateFilters({});
    }
    setOpenCalendar(false);
  };

  useEffect(() => {
    listOrders(Constants.FIRSTPAGE);
  }, [statusFilter, userSearch, dateFilters]);

  const listOrders = (action: any) => {
    getRequiredPageNumber(action);

    let filters: any = {};
    filters["skip"] = (count.current - 1) * Constants.ITEMS_PER_PAGE;
    filters["limit"] = Constants.ITEMS_PER_PAGE;
    // filters["appUserDisplayId"] = "APJ1.Y0VCS2UHQ7HT";

    if (statusFilter) filters["status"] = statusFilter;
    if (userSearch) filters["userSearch"] = userSearch;
    if (uhid) {
      filters["appUserDisplayId"] = uhid;
    }
    else if (dateFilters.from) {
      Object.assign(filters, dateFilters);
    }

    const statusCountFilters: any = { ...filters };
    ["status", "skip", "limit"].forEach(
      (param) => delete statusCountFilters[param]
    );

    console.log({ filters, statusCountFilters });
    NProgress.start();
    Promise.all([
      fulfillmentService.getFulfillments(filters),
      fulfillmentService.getFulfillmentsStatusCounts(statusCountFilters),
    ])
      .then(([fulfillmentsReponse, statusCountsReponse]: any) => {
        NProgress.done();
        console.log("Fullfillments response", fulfillmentsReponse);
        console.log(
          "Fullfillments status counts response",
          statusCountsReponse
        );
        setFulfillments(fulfillmentsReponse?.data?.fulfillments ?? []);
        setTotalFulfillments(fulfillmentsReponse?.data?.totalDocs);
        setStatusCounts(statusCountsReponse?.data?.statusCounts);
        console.log("status counts", statusCounts);
      })
      .catch((err) => {
        NProgress.done();
        const message = `Error Fetching Fulfillmets`;
        console.log(message, err);
        toast.error(message);
      });
    console.log(statusFilter, userSearch, dateFilters, "orderdatalength");
  };

  const UpdateOrder = () => {
    const body = {
      status: selectedValue,
      subStatus,
    };
    NProgress.start();
    fulfillmentService
      .updateFulfillmentStatus(dailogData?.fulfillmentId, body)
      .then((response: any) => {
        NProgress.done();
        console.log("next response", response);
        toast.success(response?.data?.message);
      })
      .catch((err: any) => {
        NProgress.done();
        const message = `Error Updating Fulfillment status`;
        console.log(message, err);
        toast.error(message);
      });
    setOpen(false);
  };

  const TrackOrder = (data: any) => {
    // Router.push(`/ordertarcking/`)
    Router.push({
      pathname: "./tarcking",
      query: { fulfillmentId: data?.fulfillmentId },
    });
  };
  const openItemTrackDailog = (item: any) => {
    let statusesObj: any = {
      created: [],
      confirmed: [],
      inProgress: [],
      fulfilled: [],
      cancelled: [],
    };

    item?.statusLog?.forEach((logObj: any) => {
      if (logObj?.status === Status.CREATED) {
        statusesObj.created.push(logObj);
      } else if (logObj?.status === Status.CONFIRMED) {
        statusesObj.confirmed.push(logObj);
      } else if (logObj?.status === Status.IN_PROGRESS) {
        statusesObj.inProgress.push(logObj);
      } else if (logObj?.status === Status.FULFILLED) {
        statusesObj.fulfilled.push(logObj);
      } else if (logObj?.status === Status.CANCELLED) {
        statusesObj.cancelled.push(logObj);
      }
    });
    setStatusesArray(statusesObj);
  };

  const ViewOrder = (data: any) => {
    Router.push({
      pathname: "./fulfillmentDetails",
      query: { fulfillmentId: data?.fulfillmentId },
    });
  };

  const openDailog = (data: any) => {
    console.log("selected", selectedValue);
    setDailogData(data);
    setOpen(true);
  };
  console.log(fulfillments, `fulfillments123`);
  const contentBox = () => {
    if (content == false) {
      setContent(true);
    } else setContent(false);
  };




  const clearFilter = () => {
    setStatusFilter(null)
    setPatientName("")
    setStatus("")
    setUserSearch(null);
    setUhid(null);
    // setDateFilters({});
    setDateFilters(
      {
        from: DEFAULT_DATE_RANGE[0].unix(),
        to: DEFAULT_DATE_RANGE[1].unix(),
      }
    )
    setSelectedDateRanges(
      DEFAULT_DATE_RANGE
    );
    // filters["skip"] = (count.current - 1) * Constants.ITEMS_PER_PAGE;
    // filters["limit"] = Constants.ITEMS_PER_PAGE;
    // filters["appUserDisplayId"] = "";
    // fulfillmentService.getFulfillments(filters).then((res: any) => {
    //   console.log(res, `fulfillmentService123`);
    //   setFulfillments(res?.data?.fulfillments ?? []);
    //   setTotalFulfillments(res?.data?.totalDocs);
    //   setStatusCounts(res?.data?.statusCounts);
    // });
  }
  let totalOrderscount = 0;

  const filterOrderByStatus = (e: any) => {
    setFulfilmentStatus(e.target.value);

    let tempOrdersArray = [];
    console.log(
      patientName.length,
      patientName,
      "patient name in status check"
    );
    if (patientName.length) {
      tempOrdersArray = leadDataByFilter;
    } else {
      tempOrdersArray = storeAllData;
    }
    console.log(
      tempOrdersArray,
      leadDataByFilter,
      storeAllData,
      "all 3 arrays"
    );

    if (e.target.value !== "none") {
      let tempData = tempOrdersArray.filter(
        (leads: any) => leads?.status === e.target.value
      );
      console.log(tempData, "status data from temp data");
      setLeadDataByFilter(tempData);
      setdisplayLeadDetails(tempData);
      setAllDataFromStatus(tempData);
    }
    paginate(1);
  };

  // const filterOrderByName = (e: any) => {
  //   setPatientName(e);
  //   if (e.length > 0) {
  //     console.log("allDataFropmStatus",allDataFromStatus)
  //     const usingFuse = new Fuse(allDataFromStatus, {
  //       useExtendedSearch: true,
  //       keys: [
  //         "customerInfo.fullName",
  //         "customerInfo.phone",
  //         "customerInfo.email",
  //         "customerInfo.appUserDisplayId",
          
  //       ],
  //     });

  //     let result = usingFuse.search(`^${e}`).map((search) => search.item);

  //     setLeadDataByFilter([...result]);
  //     setdisplayLeadDetails([...result]);
  //   } else {
  //     setLeadDataByFilter(
  //       allDataFromStatus.length ? allDataFromStatus : storeAllData
  //     );
  //     setdisplayLeadDetails(
  //       allDataFromStatus.length ? allDataFromStatus : storeAllData
  //     );
  //   }
  //   paginate(1);
  //   console.log(e, `allDataFromStatus`);
  // };



  const paginate = (pageNumber: number) => {
    setCurrentPage(pageNumber),
      setDisablePrevious(false),
      setDisableNext(false),
      pageNumber * postPerPage >= totalOrderscount
        ? setDisableNext(true)
        : setDisableNext(false),
      pageNumber <= 1 ? setDisablePrevious(true) : setDisablePrevious(false);
    //leadDataByFilter.length
  };
 

  const filterOrderByName = (e: any) => {
    const filteredData:any = fulfillments.filter((item) => {
        console.log("e.ytarget.value",e.target.value)
      setPatientName(e.target.value)
      // Convert keys to lowercase for case-insensitive search
      const fullName = item.customerInfo.fullName;
      const phone = item.customerInfo.phone;
      const appUserDisplayId = item.customerInfo.appUserDisplayId;
      // const orderDisplayId = item.orderInfo.orderDisplayId;
      const searchTermLowerCase = e.target.value;

      // Check if any of the keys contain the search term
      return (
        fullName.includes(searchTermLowerCase) ||
        phone.includes(searchTermLowerCase) ||
        appUserDisplayId.includes(searchTermLowerCase)
        //  orderDisplayId.includes(searchTermLowerCase)
      );
    });
    setOrderDataByFilter(filteredData)
    console.log("filteredData", filteredData);
  };


  return (
    <div className="h-screen">
      {/* <div className="p-4 pt-8 bg-surface">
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
          </div>
          <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-5">
            <label className="block text-gray-700 text-sm font-bold mb-2 pl-2">
              Filter By Status
            </label>
            <select
              onChange={((e)=>addStatusFilter(e))}
              // onChange={(e) => filterOrderByStatus(e)}
              className="max-w-sm ml-2 h-10 lg:w-48 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
              value={status}
            >
              {" "}
              <option value={Status.DEFAULT}>Filter By Status</option>
              <option value={Status.CREATED}>Created</option>
              <option value={Status.IN_PROGRESS}>In Progress</option>
              <option value={Status.FULFILLED}>Fulfilled</option>
              <option value={Status.CANCELLED}>Cancelled</option>
            </select>
          </div>
          <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-4">
            <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
              Filter By User
            </label>
            <input
              placeholder="Name/PhoneNo/Email"
              value={patientName}
              className="max-w-sm w-52 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
              onChange={(e) => filterOrderByName(e)}
              type="text"
            />
          </div>

          <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto flex items-center">
            <button
              onClick={clearFilter}
              className="bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-2">
              Reset Filters
            </button>
          </div>
        </div>
      </div> */}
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
            </div>

            <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
              <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                Filter By Status
              </label>
              <select
                onChange={(e) => filterOrderByStatus(e)}
                className="max-w-sm h-10 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                value={fulfilmentStatus}
              >
                {" "}
                <option value="none">Select All</option>
                <option value={Status.DEFAULT}>Filter By Status</option>
              <option value={Status.CREATED}>Created</option>
              <option value={Status.IN_PROGRESS}>In Progress</option>
              <option value={Status.FULFILLED}>Fulfilled</option>
              <option value={Status.CANCELLED}>Cancelled</option>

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
                onChange={(e) => filterOrderByName(e)}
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
      </div>
      <>
        <div className="overflow-y-scroll">
          <div className="h-[32rem]">
            <table className="w-full p-2 border-gray-200 divide-slate-200 overflow-y-scroll overflow-auto ">
              <thead className="w-full bg-gray-100">
                <tr className="">
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                  >
                    S.No
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                  >
                    Fulfillment Id
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                  >
                    Order Id
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                  >
                    Date
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                  >
                    Customer Name
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                  >
                    Customer UHID
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                  >
                    Mobile No.
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                  >
                    Item Name
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-4 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                  >
                    Item Type
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                  >
                    Group
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                  >
                    Status
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                  >
                    Track
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                  >
                    View
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {/* {loading && (
                  <tr>
                    <td>
                      <Loader />
                    </td>
                  </tr>
                )} */}
                {fulfillments?.length > 0 &&
                  fulfillments?.map((item: any, index: number) => (
                    <tr key={index}>
                      <td className="px-6 py-2 whitespace-nowrap text-left text-sm text-gray-500">
                        {(currentPage - 1) * postPerPage + (index + 1)}
                      </td>
                      <td className="px-6 py-4 shrink whitespace-nowrap text-left text-sm text-gray-500">
                        {item?.fulfillmentDisplayId}
                      </td>
                      <td className="px-6 py-4 shrink whitespace-nowrap text-left text-sm text-gray-500">
                        {item?.orderInfo?.orderDisplayId}
                      </td>
                      <td className="px-6 py-4 shrink whitespace-nowrap text-left text-sm text-gray-500">
                        {dateNew(item?.metaInfo?.createdAt)}
                        {console.log("fullfillments", fulfillments)}
                      </td>
                      <td className="px-6 py-4 break-words text-left text-sm text-gray-500">
                        {item?.customerInfo?.appUserInfo?.title + " " + item?.customerInfo?.appUserInfo?.firstName + (item?.customerInfo?.appUserInfo?.middleName ? " " + item?.customerInfo?.appUserInfo?.middleName + " " : "") + " " + item?.customerInfo?.appUserInfo?.lastName}
                      </td>
                      <td className="px-6 py-4 break-words text-left text-sm text-gray-500">
                        {item?.customerInfo?.appUserDisplayId}
                      </td>
                      <td className="px-6 py-4 break-words text-left text-sm text-gray-500">
                        {item?.customerInfo?.phone}
                      </td>
                      <td className="px-6  whitespace-nowrap py-4 text-left text-sm text-gray-500">
                        {item?.itemInfo?.itemName}
                      </td>
                      <td className="px-6 py-4  text-left text-sm text-gray-500 capitalize">
                        {(item?.lineItemInfo?.lineItemType ? item?.lineItemInfo?.lineItemType : "--")}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500 capitalize">
                        {(item?.itemInfo?.group?.groupName ? item?.itemInfo?.group?.groupName : "--")}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500 capitalize">
                        <span
                          className={
                            item?.status === MedexFulfillmentStatus.CREATED
                              ? "bg-green-100 text-green-800 text-sm font-small mr-2 px-2.5 py-1.5 rounded-full   capitalize"
                              : item?.status === MedexFulfillmentStatus.INPROGRESS
                                ? "bg-yellow-100 text-yellow-800 text-sm font-small mr-2 px-2.5 py-0.5 rounded-full dark:bg-yellow-200 dark:text-yellow-900 capitalize"
                                : item?.status === MedexFulfillmentStatus.FULFILLED
                                  ? "bg-blue-100 text-blue-800 text-sm font-small mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize"
                                  : item?.status === MedexFulfillmentStatus.CANCELLED
                                    ? "bg-red-100 text-red-800 text-sm font-small mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                                    : "bg-purple-100 text-purple-800 text-sm font-small mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
                          }
                        >
                          {medexFulfillmentDisplayName(item?.status)}
                        </span>
                      </td>
                      <td className="px-6 py-4 flex-nowrap text-left text-sm font-medium">
                        <button
                          onClick={() => {
                            setShow(true);
                            setSelectedTrackingItem(item);
                            openItemTrackDailog(item);
                          }}
                          className="mt-1 cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-600 hover:text-white font-normal font-sarif py-1 px-2 border border-blue-500 rounded shadow"
                        >
                          Track
                        </button>
                      </td>
                      <td className="px-6 py-4 flex-nowrap text-left text-sm font-medium">
                        <button
                          onClick={() => {
                            ViewOrder(item);
                          }}
                          className="mt-1 cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-600 hover:text-white font-normal font-sarif py-1 px-2 border border-blue-500 rounded shadow"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}{" "}
              </tbody>
              {!fulfillments?.length && (
                <div className="flex justify-center text-gray-500 text-lg">
                  No Fulfillments found
                </div>
              )}
            </table>
          </div>
        </div>
        <FullfillmentSlider
          show={show}
          setShow={setShow}
          selectedTrackingItem={selectedTrackingItem}
          statusesArray={statusesArray}
        />
      </>
    </div>
  );
};

export default Mainbody;
