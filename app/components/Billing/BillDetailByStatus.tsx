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
import { MedexOrderStatus, MedexOrderType } from "../../models/MedexOrder";
import Loader from "./Loader";
import ordersService from "../../services/orders.service";

const moment = require("moment");

function OpenBill() {
  const router = useRouter();
  let billStatus: any;
  if (router?.route == "/billing/openBill") {
    billStatus = MedexOrderStatus.OPEN;
  }

  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [postPerPage, setPostPerPage] = useState(10);
  const [gettingData, setGettingData] = useState<any>([]);
  const [facilityID, setFacilityID] = useState("");
  const [orderDataByFilter, setOrderDataByFilter] = useState([]);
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
  const [getStartDateInIst,setStartDateInIst]=useState(new Date())
  const [getEndDateInIst,setEndDateInIst]=useState(state?.[0]?.endDate)
  console.log(state,'all dates from date picker')
  console.log(fromDateFilter, toDateFilter, "from and to initial call");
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
    let fromUnix
    let passingToDate
    let toUnix
    const setHoursForStartDate=getStartDateInIst.setHours(0,0,0,0)
    console.log(setHoursForStartDate,'new date start epoch')
   const startDateInEpochFromIst=(Date.parse(getStartDateInIst)/1000)
   const endDateInEpochFromIst=(Date.parse(getEndDateInIst)/1000)
   console.log(startDateInEpochFromIst,endDateInEpochFromIst,'startDateInEpochFromIst')
   const endDateInEpoch=
    console.log(getStartDateInIst,startDateInEpochFromIst,endDateInEpochFromIst, 'date getting in ist format')
    if(!fromUnix){
       fromUnix = moment(fromDateFilter, "DD/MM/YYYY").unix();
       passingToDate = moment(toDateFilter, "DD/MM/YYYY").unix();
       toUnix = passingToDate + 86399;
    }else{
       passingToDate = moment(toDateFilter,"DD/MM/YYYY").unix();
        toUnix = passingToDate + 86399;
        fromUnix = moment(fromDateFilter).unix();
    };
    console.log(fromUnix,toUnix,fromDateFilter,toDateFilter,`toDateFiltertoDateFilter`)
    const orderStatus = await ordersService.getOrderList(
      loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      startDateInEpochFromIst,
      endDateInEpochFromIst
    );
    console.log(orderStatus, `orderStatusorderStatus`);
    setFacilityID(loggedInUser?.decodedTokenInfo?.facility?.facilityId);
    setOrderDataByFilter(orderStatus?.data?.orders);
    setGetDataFromDates(orderStatus?.data?.orders);
    setStoreAllData(orderStatus?.data?.orders);
    try {
      setLoading(true);
      setLoading(false);
    } catch (error: any) {
      console.log(error.message);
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

  useEffect(() => {
    if (
      fromDateFilter && toDateFilter && loggedInUser?.facilites?.facilityId
        ? loggedInUser?.facilites?.facilityId
        : loggedInUser?.decodedTokenInfo?.facility?.facilityId
    ) {
      getData(fromDateFilter, toDateFilter);
    }
  }, [
    loggedInUser?.facilites?.facilityId
      ? loggedInUser?.facilites?.facilityId
      : loggedInUser?.decodedTokenInfo?.facility?.facilityId,
    fromDateFilter,
    toDateFilter,
  ]);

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

  /*====================== Pagination Number Logic method Ends   ====================== */

  //==============================filtering order by date ==================================
  const getFromDate = (item) => {
    setState([item.selection]);
    let fromDate = item?.selection?.startDate.toLocaleDateString();
    let toDate = item?.selection?.endDate.toLocaleDateString();

    setFromDateFilter(fromDate);
    setToDateFilter(toDate);
    setDisplayDatePicker(false);
    setStartDateInIst(item?.selection?.startDate)
    setEndDateInIst(item?.selection?.endDate)
    console.log(fromDate, toDate, item, "setting to date");
  };

  //============================filtering order by status============================

  const filterOrderByStatus = (e: any) => {
    setOrderStatus(e.target.value);
    if (e.target.value === "none") {
      getData(fromDateFilter, toDateFilter);
    }
    let tempData = getDataFromDates.filter(
      (orders: any) => orders?.status === e.target.value
    );
    setOrderDataByFilter(tempData);
    setAllDataFromStatus(tempData);
  };

  //================================filtering order by name/number/email ===============================
  const filterOrderByName = (e: any) => {
    setPatientName(e.target.value);
    const usingFuse = new Fuse(
      allDataFromStatus.length ? allDataFromStatus : storeAllData,
      {
        keys: [
          "customerInfo.fullName",
          "customerInfo.phone",
          "customerInfo.email",
        ],
        includeScore: false,
      }
    );
    let result = usingFuse.search(e.target.value).map((search) => search.item);
    setOrderDataByFilter(
      result.length
        ? result
        : allDataFromStatus.length
        ? allDataFromStatus
        : storeAllData
    );
  };

  //====================================clearing the filter ===============================
  const clearFilter = () => {
    setOrderDataByFilter([]);
    setOrderStatus("none");
    setPatientName("");
    setPhoneNumber("");
    getData(fromDateFilter, toDateFilter);
    setAllDataFromStatus([]);
    setCurrentPage(1);
  };
  const routeHandler = (contest) => {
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
  console.log(currentPost, "all data");

  return (
    <>
      <div className="flex flex-col max-h-[49rem] overflow-y-auto">
        <div className="p-4 bg-[#d5dfd5]">
          <div className="flex">

            <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ">
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Filter By Date
              </label>
              <div className="datepicker relative form-floating mb-3 xl:w-64 flex">
                <input
                  type="text"
                  onClick={() => setDisplayDatePicker(true)}
                  value={fromDateFilter + " - " + toDateFilter}
                  readOnly
                  className=" form-control ml-2 px-4 py-1.5 w-60 text-base font-normal text-gray-500 bg-white bg-clip-padding border border-solid border-gray-300 rounded transition ease-in-out m-0 focus:text-gray-700 focus:bg-white focus:border-primary-600 focus:outline-none"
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
                <div className="absolute z-10 shadow-lg		">
                  <DateRangePicker
                    onChange={(item) => getFromDate(item)}
                    showSelectionPreview={true}
                    moveRangeOnFirstSelection={false}
                    months={2}
                    ranges={state}
                    direction="horizontal"
                  />
                </div>
              ) : null}
            </div>

            <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Filter By Status
              </label>
              <select
                onChange={(e) => filterOrderByStatus(e)}
                className="max-w-sm ml-2 h-10 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                value={orderStatus}
              >
                {" "}
                <option value="none">Select All</option>
                <option value="open">Open</option>
                <option value="pending">Pending</option>
                <option value="Cancellation_In_Progress">
                  Pending Cancellation
                </option>
                <option value="cancelled">Cancelled</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Filter By User
              </label>
              <input
                placeholder="Name/PhoneNo/Email"
                value={patientName}
                className="max-w-sm ml-2 w-52 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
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
          {orderDataByFilter?.length >= 10 ? (
            <div className="items-end	">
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
            <div className="overflow-x-auto max-h-[42rem] border-b border-gray-200 sm:rounded-lg shadow-lg">
              <table className="w-full p-2 m-1 divide-gray-200">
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
                      Order Id
                    </th>
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                    >
                      OPEN DATE
                    </th>

                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                    >
                      Customer
                    </th>
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                    >
                      Mobile NO
                    </th>
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                    >
                      Amount
                    </th>
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                    >
                      Order Type
                    </th>
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-center  text-xs text-gray-500 uppercase tracking-wider"
                    >
                      Status
                    </th>

                    <th
                      colSpan={3}
                      className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                    >
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="bg-white divide-y divide-gray-200">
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
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {(currentPage - 1) * postPerPage + (idx + 1)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contest?.orderDisplayId}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contest?.openInfo?.openedAt
                              ? // mapOrderDate(contest?.openInfo?.openedAt)
                                dateNew(contest?.openInfo?.openedAt)
                              : ""}
                          </td>

                          <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500">
                            {contest?.customerInfo?.fullName}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500">
                            {contest?.customerInfo?.phone}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500">
                            {contest?.totalAfterDiscount
                              ? contest?.totalAfterDiscount
                              : contest?.totalAmount}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500 capitalize">
                            {contest?.orderType === "corporate_agreement"
                              ? "Corporate Agreement"
                              : contest?.orderType}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500 capitalize">
                            {/* <span className="bg-red-100 text-red-800 text-sm font-semibold mr-2 px-2.5 py-0.5 rounded dark:bg-red-200 dark:text-red-900">
                            Cancellation in progress
                          </span> */}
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
                              {contest?.status!==MedexOrderStatus.CANCELLATION_IN_PROGRESS
                                ? 
                                contest?.status?.split("_")?.join(" ")
                                : `Pending Cancellation`}
                            </span>
                          </td>

                          {/* {billStatus == "closed" ? (
                            <td
                              onClick={() => {
                                Router.push({
                                  pathname: "/billing/reOpen",
                                  query: { orderId: contest?.orderId },
                                });
                              }}
                              className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"
                            >
                              <a
                                href="#"
                                className="text-primary-600 hover:text-primary-900"
                              >
                                ReOpen
                              </a>
                            </td>
                          ) : ( */}
                          <td
                            className="px-6 py-4 whitespace-nowrap text-left text-sm font-medium"
                            onClick={() => {
                              routeHandler(contest);
                            }}
                          >
                            <a
                              href="#"
                              className="text-primary-600 hover:text-primary-900"
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-6 w-6 hover:fill-slate-300	"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            </a>
                          </td>
                          {/* )} */}

                          {/* <td
                            className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"
                            onClick={() => {
                              Router.push({
                                pathname: "/billing/viewBills",
                                query: { orderId: contest?.orderId },
                              });
                            }}
                          >
                            <a
                              href="#"
                              className="text-primary-600 hover:text-primary-900"
                            >
                              View
                            </a>
                          </td> */}
                          {/* {billStatus == "closed" ? (
                            <td
                              className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"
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
                            </td>
                          ) : null} */}
                        </tr>
                      ))
                    : currentPost
                    ? currentPost.map((contest: any, idx: any) => (
                        <tr key={idx}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {(currentPage - 1) * postPerPage + (idx + 1)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contest?.orderDisplayId}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contest?.openInfo?.openedAt
                              ? mapOrderDate(contest?.openInfo?.openedAt)
                              : ""}
                          </td>

                          <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500">
                            {contest?.customerInfo?.fullName}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500">
                            {contest?.customerInfo?.phone}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500">
                            {contest?.totalAmount}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                            <p
                              className={
                                contest.Staus === MedexOrderStatus.OPEN
                                  ? "flex-shrink-0 px-2 py-0.5 text-green-800 text-lg font-medium bg-green-100 rounded-full"
                                  : ""
                              }
                            >
                              {contest?.status}
                            </p>
                          </td>
                          {/* <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium text-gray-900">
                            {contest?.discountAmount}
                          </td> */}

                          {billStatus == MedexOrderStatus.CLOSED ? (
                            <td
                              onClick={() => {
                                Router.push({
                                  pathname: "/billing/reOpen",
                                  query: { orderId: contest?.orderId },
                                });
                              }}
                              className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"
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
                              className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"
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
                            <td
                              className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"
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
                            </td>
                          ) : null}
                          <td></td>
                        </tr>
                      ))
                    : null}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default OpenBill;
