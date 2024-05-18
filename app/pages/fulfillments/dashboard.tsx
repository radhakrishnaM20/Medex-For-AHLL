/* eslint-disable jsx-a11y/alt-text */
/* eslint-disable @next/next/no-img-element */
import React, { useEffect, useRef, useState } from "react";
import { Combobox, Dialog, Transition } from "@headlessui/react";
import Router from "next/router";
import moment from "moment";
import NProgress from "nprogress";
import fulfillmentService from "../../services/fulfillment.service";
import { toast } from "react-toastify";
import { Status } from "../../constants/orders.constants";
import "antd/dist/antd.css";
import { DatePicker, Button } from "antd";
import FullfillmentSlider from "../../components/fullfillments/fullFillmentsSlider";
import { medexFulfillmentDisplayName, MedexFulfillmentStatus } from "../../models/MedexOrder";
import Fuse from "fuse.js";
import { paginateIndex } from "../../components/Billing/ReUsableFunctions";
import Pagination from "../../components/Billing/Pagination";
import Loader from "../../components/Billing/Loader";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";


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
    moment().startOf("day"),
    moment().endOf("day"),
  ];
  const [open, setOpen] = useState<boolean>(false);
  const [dailogData, setDailogData] = useState<any>();
  const [selectedValue, setSelectedValue] = useState<any>("");
  const [subStatus, setSubStatus] = useState<any>("");
  const [fulfillments, setFulfillments] = useState<Array<any>>([]);
  const [totalFulfillments, setTotalFulfillments] = useState<any>(0);
  const [allDataFromStatus, setAllDataFromStatus] = useState([]);
  const [statusesArray, setStatusesArray] = useState<any>();
  const [patientName, setPatientName] = useState("")
  const [storeAllData, setStoreAllData] = useState([]);
  const [statusByNameEnable, setStatusByNameEnable] = useState(false)
  const [orderDataByFilter, setOrderDataByFilter] = useState<any>()
  const [statusCounts, setStatusCounts] = useState<any>({
    created: 0,
    confirmed: 0,
    "in progress": 0,
    fulfilled: 0,
  });
  const [serachResultArray, setSearchResultArray] = useState<any>([])

  const [dateFilters, setDateFilters] = useState<any>({
    from: DEFAULT_DATE_RANGE[0].unix(),
    to: DEFAULT_DATE_RANGE[1].unix(),
  });
  const [selectedDateRanges, setSelectedDateRanges] =
    useState<any>(DEFAULT_DATE_RANGE);
  const [openCalendar, setOpenCalendar] = useState<boolean>(false);
  const [statusFilter, setStatusFilter] = useState<any>(null);
  const [content, setContent] = useState<any>(false);
  const [selectedTrackingItem, setSelectedTrackingItem] = useState<any>();
  const [showTrackingModal, setShowTrackingModal] = useState(false);
  const [status, setStatus] = useState("")
  const [loading, setLoading] = useState(false);

  const [uhid, setUhid] = useState("")
  const [currentPage, setCurrentPage] = useState(1);
  const postPerPage = 10;
  const [disablePrevious, setDisablePrevious] = useState(false);
  const [disableNext, setDisableNext] = useState(false);
  const count = useRef(1);
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>()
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
      let preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS)
      setOneHubUserPreferences(preferneces)
    }

  };
  let indexOfLastPost = currentPage * postPerPage;
  let indexOfFirstPost = indexOfLastPost - postPerPage;
  let currentPostInPage = fulfillments?.slice(
    indexOfFirstPost,
    indexOfLastPost
  );
  let filters: any = {};

  const [show, setShow] = useState(false);

  const showSlider = (e: any) => {
    setShow(true);
  };



  const onDateChange = (dates: any, dateStrings: any) => {
    setSelectedDateRanges(dates);
    setStatusFilter("")
    setPatientName("")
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

  useEffect(() => {
    listOrders(Constants.FIRSTPAGE);
  }, [dateFilters]);

  const listOrders = async (action: any) => {
    setLoading(true);
    //  getRequiredPageNumber(action);


    let filters: any = {
      from: dateFilters?.from * 1,
      to: dateFilters?.to * 1,
    };



    let fulfilments = await fulfillmentService.getFulfillments(filters)
    setFulfillments(fulfilments?.data?.fulfillments);
    setStoreAllData(fulfilments?.data?.fulfillments);

    setAllDataFromStatus(fulfilments?.data?.fulfillments)
    setTotalFulfillments(fulfilments?.data?.fulfillments.totalDocs);
    setStatusCounts(fulfilments?.data?.fulfillments?.statusCounts);
    setOrderDataByFilter(fulfilments?.data?.fulfillments?.fulfillments)
    setSearchResultArray(fulfilments?.data?.fulfillments?.fulfillments)
    console.log(fulfilments, "fulfilmentsfulfilmentsfulfilmentsfulfilmentsfulfilments")

    setLoading(false);
  };

  const clearDataAfterFirstPage = () => {
    setStatus('')
    setUhid("");
  }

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
        toast.success(response?.data?.message);
      })
      .catch((err: any) => {
        NProgress.done();
        const message = `Error Updating Fulfillment status`;
        toast.error(message);
      });
    setOpen(false);
    setLoading(false);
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

  const paginate = (pageNumber: number) => {
    setCurrentPage(pageNumber),
      setDisablePrevious(false),
      setDisableNext(false),
      pageNumber * postPerPage >= fulfillments.length
        ? setDisableNext(true)
        : setDisableNext(false),
      pageNumber <= 1 ? setDisablePrevious(true) : setDisablePrevious(false);
  };



  const FilterOrderByAppointmentId = (e: any) => {

    let tempOrdersArray = [...storeAllData];
    console.log(e.target.value, e.target.value?.length, storeAllData, statusFilter?.length, "FilterOrderByAppointmentId");
    if (e.target.value?.length > 0 && statusFilter === 'default' || statusFilter === null || statusFilter === undefined || statusFilter?.length===0) {
      tempOrdersArray = tempOrdersArray?.filter((mode: any) =>
        mode?.customerInfo?.fullName?.toLowerCase().trim().includes(e.target.value.toLowerCase()) ||
        mode?.customerInfo?.appUserDisplayId?.toLowerCase().includes(e.target.value.toLowerCase()) ||
        mode?.customerInfo?.phone?.toLowerCase().includes(e.target.value.toLowerCase()) ||
        mode?.orderInfo?.orderBillId?.toLowerCase().includes(e.target.value.toLowerCase()) ||
        mode?.orderInfo?.visitDisplayId?.toLowerCase().includes(e.target.value.toLowerCase())
      );
      console.log(tempOrdersArray, "tempOrdersArraytempOrdersArray1113133131131133131");
    }

    else if (e.target.value?.length === 0 && statusFilter?.length > 0) {
      tempOrdersArray = tempOrdersArray?.filter((mode: any) => mode?.status === statusFilter);
      console.log("tempOrdersArray13313", tempOrdersArray);
    }

    else if (e.target.value?.length > 0 && statusFilter?.length > 0) {
      tempOrdersArray = tempOrdersArray?.filter((mode: any) =>
        mode?.status === statusFilter &&
        (
          mode?.customerInfo?.fullName?.toLowerCase().trim().includes(e.target.value.toLowerCase().trim()) ||
          mode?.customerInfo?.appUserDisplayId?.toLowerCase().includes(e.target.value.toLowerCase()) ||
          mode?.customerInfo?.phone?.toLowerCase().includes(e.target.value.toLowerCase()) ||
          mode?.orderInfo?.orderBillId?.toLowerCase().includes(e.target.value.toLowerCase()) ||
          mode?.orderInfo?.visitDisplayId?.toLowerCase().includes(e.target.value.toLowerCase())
        )
      )
    } else {
      tempOrdersArray = storeAllData
    }
   
    setPatientName(() => e.target.value);
    setFulfillments(() => tempOrdersArray);
    paginate(1);
  };

  const UpdateDataFromStatus = (e: any) => {
    console.log('e.target.value', e.target.value);
    let tempOrdersArray = storeAllData;
    console.log('tempOrdersArray', tempOrdersArray);
    if (e.target.value && e.target.value !== "default" && patientName?.length === 0) {
      tempOrdersArray = tempOrdersArray?.filter((mode: any) => mode?.status === e.target.value);
      console.log("Filtered data:", tempOrdersArray, e.target.value);
      console.log("tempOrdersArray", storeAllData, tempOrdersArray, e.target.value);
    } else if (patientName?.length > 0 && e.target.value === "default") {
      tempOrdersArray = tempOrdersArray?.filter((fulfillments: any) => (
        fulfillments?.customerInfo?.appUserDisplayId?.toLowerCase().includes(patientName.toLowerCase()) ||
        fulfillments?.orderInfo?.orderBillId?.toLowerCase().includes(patientName.toLowerCase()) ||
        fulfillments?.orderInfo?.visitDisplayId?.toLowerCase().includes(patientName.toLowerCase()) ||
        fulfillments?.customerInfo?.fullName?.toLowerCase().trim().includes(patientName.toLowerCase().trim()) ||
        fulfillments?.customerInfo?.phone?.toLowerCase().includes(patientName.toLowerCase())
      ));
      console.log("tempOrdersArraytempOrdersArraytempOrdersArray", tempOrdersArray);
    } else if (e.target.value && e.target.value !== "default" && patientName?.length > 0) {
      tempOrdersArray = tempOrdersArray?.filter((fulfillments: any) => (
        (fulfillments?.customerInfo?.appUserDisplayId?.toLowerCase().includes(patientName.toLowerCase()) ||
          fulfillments?.orderInfo?.orderBillId?.toLowerCase().includes(patientName.toLowerCase()) ||
          fulfillments?.orderInfo?.visitDisplayId?.toLowerCase().includes(patientName.toLowerCase()) ||
          fulfillments?.customerInfo?.fullName?.toLowerCase().trim().includes(patientName.toLowerCase().trim()) ||
          fulfillments?.customerInfo?.phone?.toLowerCase().includes(patientName.toLowerCase())) && fulfillments?.status === e.target.value
      ));
      console.log("tempOrdersArraytempOrdersArraytempOrdersArray", e.target.value, tempOrdersArray);
    } else {
      tempOrdersArray = storeAllData;
    }
    setStatusFilter(()=>e.target.value);
    setFulfillments(()=>tempOrdersArray);
    paginate(1);
  };


  const clearFilter = () => {
    setStatusFilter(null)
    setStatus("")
    setUhid("");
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
  }

  return (
    <div className="h-screen ">
      <div className="p-4 pt-8 bg-surface">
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
          <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-5">
            <label className="block text-gray-700 text-sm font-bold mb-2 pl-2">
              Filter By Status
            </label>
            <select
              onChange={(e) => UpdateDataFromStatus(e)}
              className="max-w-sm ml-2 h-10 lg:w-48 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
              value={statusFilter}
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
              Filter By Customer
            </label>
            <input
              placeholder="Name/UHID/visitId/BillNo"
              value={patientName}
              className="max-w-sm w-60 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
              onChange={(e) => FilterOrderByAppointmentId(e)}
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
      </div>
      {/* <div className="flex justify-between mt-1 mb-1">
        <p className="text-md text-gray-700 py-2 lg:ml-4 mr-3">
          Showing{" "}
          <span className="font-medium">
            {totalFulfillments == 0
              ? 0
              : (count.current - 1) * Constants.ITEMS_PER_PAGE + 1}
          </span>{" "}
          to{" "}
          <span className="font-medium">
            {count.current * Constants.ITEMS_PER_PAGE > totalFulfillments
              ? totalFulfillments
              : count.current * Constants.ITEMS_PER_PAGE}
          </span>{" "}
          of <span className="font-medium">{totalFulfillments}</span> results
        </p>
        <div className="flex items-center" aria-label="Pagination">
          <div className="flex-1 flex justify-between sm:justify-end lg:mr-2">
            <button
              disabled={count.current == 1 ? true : false}
              className={` inline-flex bg-white items-center px-2 py-1 border border-gray-300 shadow-sm text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${count.current == 1
                ? "text-gray-400"
                : "hover:bg-gray-100 text-gray-700"
                }`}
              onClick={() => listOrders(Constants.FIRSTPAGE)}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
            <button
              disabled={count.current == 1 ? true : false}
              className={`bg-primary-500 border-gray-300 text-white hover:bg-white-500 hidden md:inline-flex relative items-center px-4 py-2 border text-sm font-medium"
              ${count.current == 1
                  ? "text-gray-400"
                  : "hover:bg-gray-100 text-gray-700"
                }`}
              onClick={() => listOrders(Constants.PREVIOUSPAGE)}
              title="Previous"
            >
              {count.current}
            </button>
            <button
              disabled={
                totalFulfillments == 0 ||
                  count.current ==
                  (totalFulfillments % Constants.ITEMS_PER_PAGE == 0
                    ? Math.floor(totalFulfillments / Constants.ITEMS_PER_PAGE)
                    : Math.floor(totalFulfillments / Constants.ITEMS_PER_PAGE) +
                    1)
                  ? true
                  : false
              }
              className={`bg-white border-gray-300 text-gray-500 hover:bg-gray-50 md:inline-flex relative items-center px-4 py-2 border text-sm font-medium"
               ${totalFulfillments == 0 ||
                count.current ==
                (totalFulfillments % Constants.ITEMS_PER_PAGE == 0
                  ? Math.floor(totalFulfillments / Constants.ITEMS_PER_PAGE)
                  : Math.floor(totalFulfillments / Constants.ITEMS_PER_PAGE) +
                  1)}
                  ? "text-gray-400"
                  : "hover:bg-gray-100 text-gray-700"
              }`}
              onClick={() => { listOrders(Constants.NEXTPAGE) }}
              title="Next"
            >
              {count.current + 1}
            </button>
            <button
              disabled={
                totalFulfillments == 0 ||
                  count.current ==
                  (totalFulfillments % Constants.ITEMS_PER_PAGE == 0
                    ? Math.floor(totalFulfillments / Constants.ITEMS_PER_PAGE)
                    : Math.floor(totalFulfillments / Constants.ITEMS_PER_PAGE) +
                    1)
                  ? true
                  : false
              }
              className={`inline-flex bg-white items-center px-2 py-1 border border-gray-300 shadow-sm text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${totalFulfillments == 0 ||
                count.current ==
                (totalFulfillments % Constants.ITEMS_PER_PAGE == 0
                  ? Math.floor(totalFulfillments / Constants.ITEMS_PER_PAGE)
                  : Math.floor(totalFulfillments / Constants.ITEMS_PER_PAGE) +
                  1)
                ? "text-gray-400"
                : "hover:bg-gray-100 text-gray-700"
                }`}
              onClick={() => listOrders(Constants.LASTPAGE)}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>
        </div>
      </div> */}

      <div className="p-4  mt-89 pb-4">
        {fulfillments?.length >= 10 ? (
          <div className="items-end ">
            <Pagination
              postPerPage={postPerPage}
              totalPosts={fulfillments?.length}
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

      <>
        {/* {loading && <Loader />} */}

        {oneHubUserPreferences?.preferenceInfo.fullfillment.fulfillmentDashBoard.isFulfillmentDashBoardEnable ?
          <div className="flex flex-col overflow-y-scroll overflow-x-scroll">
            <div className="overflow-x-scroll h[38rem] mb-10 border-b border-gray-200 sm:rounded-lg shadow-lg">
              <table className="w-full p-2 border-gray-200 divide-slate-200 flex-row overflow-x-scroll">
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
                      BILL No
                    </th>
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                    >
                      VISIT Id
                    </th>
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                    >
                      CUSTOMER NAME
                    </th>
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                    >
                      UHID
                    </th>
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                    >
                      ITEM NAME
                    </th>
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                    >
                      ITEM TYPE
                    </th>
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                    >
                      GROUP
                    </th>
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                    >
                      STATUS
                    </th>
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                    >
                      TRACK
                    </th>
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                    >
                      VIEW
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-200 bg-white">
                  {loading ? <Loader /> :
                    <>
                      {currentPostInPage?.length
                        ? currentPostInPage?.map((item: any, index: any) => (
                          <tr key={index}>
                            <td className="px-6 py-2 whitespace-nowrap text-left text-sm text-gray-500">
                              {index + (count.current - 1) * Constants.ITEMS_PER_PAGE + 1}
                            </td>
                            <td className="px-6 py-4 shrink whitespace-nowrap text-left text-sm text-gray-500">
                              {item?.orderInfo?.orderBillId}  {/* {item?.fulfillmentDisplayId} */}
                            </td>
                            <td className="px-6 py-4 shrink whitespace-nowrap text-left text-sm text-gray-500">
                              {item?.orderInfo?.visitDisplayId} {/* {item?.orderInfo?.orderDisplayId} */}
                            </td>
                            <td className="px-6 py-4 shrink whitespace-nowrap text-left text-sm text-gray-500">
                              {item?.customerInfo?.appUserInfo?.title + " " + item?.customerInfo?.appUserInfo?.firstName + (item?.customerInfo?.appUserInfo?.middleName ? " " + item?.customerInfo?.appUserInfo?.middleName + " " : "") + " " + item?.customerInfo?.appUserInfo?.lastName}
                            </td>
                            <td className="px-6 py-4 shrink whitespace-nowrap text-left text-sm text-gray-500">
                              {item?.customerInfo?.appUserDisplayId}
                            </td>
                            <td className="px-6  break-words w-96 py-4 text-left text-sm text-gray-500">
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
                              {oneHubUserPreferences?.preferenceInfo.fullfillment.fulfillmentDashBoard.config.isTrackFulfillmentEnable ?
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

                                : null}
                            </td>

                            <td className="px-6 py-4 flex-nowrap text-left text-sm font-medium">
                              {oneHubUserPreferences?.preferenceInfo.fullfillment.fulfillmentDashBoard.config.isViewFulfillmentEnable ?

                                <button
                                  onClick={() => {
                                    ViewOrder(item);
                                  }}
                                  className="mt-1 cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-600 hover:text-white font-normal font-sarif py-1 px-2 border border-blue-500 rounded shadow"
                                >
                                  View
                                </button>

                                : null}
                            </td>
                          </tr>
                        )) : <tr>No Records Available</tr>
                      }
                    </>
                  }
                </tbody>

              </table>
            </div>
          </div>

          : <NotAuthorized />}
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

