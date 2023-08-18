import React, { useEffect, useState } from "react";
import depositservice from "../../services/deposit.service";
import { useRouter } from "next/router";
import { DepositStatus } from "../../models/MedexOrder";
import Loader from "../Billing/Loader";
import PaginationAndFilter from "../Billing/PaginationAndFilter";
import { useAppSelector } from "../../redux/hooks";
import { medexOrderStatusDisplayName } from "../../models/MedexOrder";
import SearchFilters from "./SearchFilters";
import SearchFilter from "./SearchFilters";
import { dateNew } from "../Billing/ReUsableFunctions";
import { DatePicker, Button } from "antd";
import moment from "moment";
import { Combobox, Dialog, Transition } from "@headlessui/react";
const { RangePicker } = DatePicker;
import Pagination from "../Billing/Pagination";
import Fuse from "fuse.js";
import { addDays, isToday } from "date-fns";
import "antd/dist/antd.css";


function DepositDashboard() {
  const DEFAULT_DATE_RANGE: any = [
    moment().startOf("day"),
    moment().endOf("day"),
  ];
  const [depositeFilter, setDepositeFilter] = useState('')
  const [depositStatus, setDepositStatus] = useState('')
  const [currentPage, setCurrentPage] = useState(1);

  const [allDataFromStatus, setAllDataFromStatus] = useState([]);
  const [getDataFromDates, setGetDataFromDates] = useState([]);
  const [storeAllData, setStoreAllData] = useState([]);
const [statusByNameEnable, setStatusByNameEnable] = useState(false);
  const [getOrders, setGetOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [patientName, setPatientName] = useState("");
  const [disablePrevious, setDisablePrevious] = useState(false);
  const [disableNext, setDisableNext] = useState(false);
  const [filterOrdersByStatus, setFilterOrderyByStatus] = useState([])
  const postPerPage = 10;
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
  const [orderDataByFilter, setOrderDataByFilter] = useState([]);
  const loggedInUser:any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const AllDeposits = async () => {
    setLoading(true);
    const getAllDeposits: any = await depositservice.getAllDeposits(
      loggedInUser?.decodedTokenInfo?.facility?.facilityId
    );
    // setGetOrders(getAllDeposits?.data?.depositData);
    // setOrderDataByFilter(getAllDeposits?.data?.depositData);
    console.log(getAllDeposits?.data?.depositData, "getting deposit data");
    setLoading(false);
  };

  const router = useRouter();

  const indexOfLastPost = currentPage * postPerPage;
  const indexOfFirstPost = indexOfLastPost - postPerPage;
  const currentPostInPage = orderDataByFilter.slice(
    indexOfFirstPost,
    indexOfLastPost
  );
  // const servicesUsed = () => {
  //   currentPostInPage.map((items: any) => {
  //     console.log(items, "helloo");
  //     // items?.convertedInfo?.ConvertedOrder.map((services:any)=>{
  //     //   console.log(services?.length, "used services");
  //     // })
  //   });
  // };

  const searchKeyForDeposit = [
    "customerInfo.fullName",
    "customerInfo.phone",
    "customerInfo.email",
    "customerInfo.appUserDisplayId",
    "depositDisplayId",
  ];

  const getFromDate = (item:any) => {
    setState([item.selection]);
    let fromDate = item?.selection?.startDate.toLocaleDateString();
    let toDate = item?.selection?.endDate.toLocaleDateString();

    setFromDateFilter(fromDate);
    setToDateFilter(toDate);
    console.log(fromDate, toDate, item, "setting to date");
  };


  useEffect(() => {
    if (
      dateFilters && loggedInUser?.facilites?.facilityId
        ? loggedInUser?.facilites?.facilityId
        : loggedInUser?.decodedTokenInfo?.facility?.facilityId
    ) {
      getData(dateFilters);
    }
  }, [
    loggedInUser?.facilites?.facilityId
      ? loggedInUser?.facilites?.facilityId
      : loggedInUser?.decodedTokenInfo?.facility?.facilityId,
    dateFilters,
  ]);

 

 



  const filterOrderByName = (e: any) => {
    console.log(e.target.value, 'searching deposits')
    let tempOrdersArray = getOrders
    if (depositStatus.length || depositStatus === 'Select All') {
      tempOrdersArray = filterOrdersByStatus
    }
    let filterSearchKeys = searchKeyForDeposit;
    if (searchKeyForDeposit?.length) {
      filterSearchKeys = searchKeyForDeposit;
    }
    setPatientName(e.target.value);

console.log("temporderarray",tempOrdersArray)
    const usingFuse = new Fuse(tempOrdersArray, {
      // useExtendedSearch: true,
      keys: filterSearchKeys,
    });

    let result:any = usingFuse.search(`^${e.target.value}`).map((search) => search.item);
    paginate(1);
    console.log(result, 'result from fuse')
    setOrderDataByFilter(
      result.length ? result : getOrders.length ? getOrders : null
    );
  };

  const getData = async (dateFilters:any) => {
    console.log("dateFIlteeeee",dateFilters)
    setLoading(true);
    setOrderDataByFilter([]);
    let from = dateFilters.from;
    let to = dateFilters.to;
      
    console.log(
      from,
      to,
      
      `toDateFiltertoDateFilter`
    );
    const filterData = {
       "facilityId":loggedInUser.decodedTokenInfo.facility.facilityId,
      from,
      to
    }
    console.log("fffffffff",filterData)
    const orderStatus = await depositservice.getDepositList(
      // loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      filterData
    );
    console.log(orderStatus, `orderStatusorderStatus`);
     setOrderDataByFilter(orderStatus?.data?.depositData);
    setGetDataFromDates(orderStatus?.data?.depositData);
    setStoreAllData(orderStatus?.data?.depositData);
    setGetOrders(orderStatus?.data?.depositData)
    try {
      setLoading(true);
      setLoading(false);
    } catch (error: any) {
      console.log(error.message);
    }
    setLoading(false);
  };
  
  
  const clearFilter = () => {
    // setOrderDataByFilter(getOrders);
    setDepositeFilter("")
    setPatientName("");
    setDateFilters(null);
    setSelectedDateRanges(null)
    setDateFilters(
      {
        from: DEFAULT_DATE_RANGE[0].unix(),
        to: DEFAULT_DATE_RANGE[1].unix(),
      }
    )
    setSelectedDateRanges(
      isToday
    );
  };

  const paginate = (pageNumber: number) => {
    setCurrentPage(pageNumber),
      setDisablePrevious(false),
      setDisableNext(false),
      pageNumber * postPerPage >= getOrders.length
        ? setDisableNext(true)
        : setDisableNext(false),
      pageNumber <= 1 ? setDisablePrevious(true) : setDisablePrevious(false);
  };

  const updateDataFromStatus = (status: any) => {
    setDepositeFilter(status)
    if (status == 'Select All') {
      setOrderDataByFilter(getOrders)
    }
    let tempOrdersArray = getOrders
    if(status || patientName)
    {
      if (patientName.length) {
      tempOrdersArray = orderDataByFilter
    }
    setDepositStatus(status)
    let tempData = getOrders?.filter((order: any) => order.depositStatus == status)

    setOrderDataByFilter(tempData)
    setFilterOrderyByStatus(tempData)
    setStatusByNameEnable(true)
    }
    if(patientName && status)
    {
      let tempData = getOrders?.filter(
      (order: any) => ((order?.customerInfo?.fullName === patientName ||
        order?.customerInfo?.phone === patientName || order?.customerInfo?.appUserDisplayId === patientName) && order?.depositStatus === status)
      )
      setOrderDataByFilter(tempData);
    }
    
  }
  const onDateChange = (dates: any, dateStrings: any) => {
    console.log("onDatechange.........");
    console.log({ dates });
    setSelectedDateRanges(dates);
    // remove filter and close calendar if there were no dates selected
    if (!dates) {
      console.log("Daterange filter removed");
      setOpenCalendar(false);
      setDateFilters({});
    }
  };
  const onDaterangeCancel = () => {
    console.log("Api last used date ranges:", dateFilters);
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
    AllDeposits();
    // servicesUsed();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);


  const filterOrderByStatus = (e: any) => {
    setDepositStatus(e.target.value);
    if (e.target.value === "none") {
      getData(dateFilters);
    }
    let tempData = getDataFromDates.filter(
      (orders: any) => orders?.status === e.target.value
    );
    setOrderDataByFilter(tempData);
    setAllDataFromStatus(tempData);
  };
  return (
    <>
      <div className="h-screen">
        <div>
          <div className="p-4 pt-8 bg-surface pb-4">
            <div className="flex">
             <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Filter By Date
                </label>
                {/* <RangePicker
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
                  disabledDate={(current) => current.isAfter(moment())}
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
                /> */}
                 <RangePicker
                className="datepicker relative form-floating mb-3 xl:w-64 flex h-10"
                ranges={{
                  Today: [moment().startOf("day"), moment().endOf("day").subtract(1,"day")],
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
                disabledDate={(current) => current.isAfter(moment().subtract(1, "day"))}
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
                  className="max-w-sm ml-2 h-10 lg:w-48 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                  value={depositeFilter}
                  onChange={(e) => updateDataFromStatus(e.target.value)}  >
                  {" "}
                  <option>Select All</option>
                  <option>{DepositStatus?.NEW}</option>
                  <option>{DepositStatus?.DEPOSITED}</option>
                  <option>{DepositStatus?.CONVERTED}</option>
                  <option>{DepositStatus?.CLOSED}</option>
                  <option>{DepositStatus?.CANCELLED}</option>
                  <option>{DepositStatus?.CANCELLATION_IN_PROGRESS}</option>
                </select>
              </div>
            
              <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-5">
              <label className="block text-gray-700 text-sm font-bold mb-2 pl-5">
              Filter By Customer
              </label>
              <Combobox>
                <Combobox.Input
                  className="max-w-sm ml-5 w-56 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                  placeholder="Name/UHID/DepositID"
                  value={patientName}
                  onChange={(e) => filterOrderByName(e)}
                />
              </Combobox>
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
          <div className="mt-3">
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
            <br />
          </div>
        </div>

        {loading && <Loader />}
        <div className="flex flex-col overflow-y-scroll">
          <div className="lg:h-[38rem]">
            <table className="w-full p-2 border-gray-200 divide-slate-200">
              <thead className="bg-gray-100">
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
                    Date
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
                  {/* <th
                            scope="col"
                            className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                          >
                            Create Order
                          </th> */}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {currentPostInPage?.length
                  ? currentPostInPage.map((contest: any, idx: any) => (
                    <tr key={idx}>
                      <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                        {(currentPage - 1) * postPerPage + (idx + 1)}
                      </td>
                      <td className="whitespace-nowrap  text-left px-3 py-4 text-sm text-gray-500">
                        {contest?.depositDisplayId}
                      </td>
                      <td className="whitespace-nowrap  text-left px-3 py-4 text-sm text-gray-500">

                        {contest?.createdAt
                          ? dateNew(contest?.createdAt)
                          : ""}
                      </td>
                      <td className="text-left px-3 py-4 text-sm text-gray-500">
                        {contest?.skus?.[0]?.itemName}
                      </td>
                      <td className="whitespace-nowrap  text-left px-3 py-4 text-sm text-gray-500">
                        {contest?.customerInfo?.fullName}
                      </td>
                      <td className="whitespace-nowrap  text-left px-3 py-4 text-sm text-gray-500">
                        {contest?.customerInfo?.appUserDisplayId}
                      </td>
                      {/* <td className="whitespace-nowrap  text- px-3 py-4 text-sm text-gray-500">
                              {contest?.customerInfo?.phone}
                            </td> */}
                      <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
                        {isFloat(contest?.totalAmount)
                          ? Number(contest?.totalAmount).toFixed(2)
                          : contest?.totalAmount + '.00'}
                      </td>
                      <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
                        {isFloat(contest?.paidAmount)
                          ? Number(contest?.paidAmount).toFixed(2)
                          : contest?.paidAmount + '.00'}
                      </td>
                      <td className="whitespace-nowrap  text-left  px-3 py-4 text-sm text-gray-500">
                        {contest?.skus?.[0]?.quantity}
                      </td>
                      <td className="whitespace-nowrap  text-left  px-3 py-4 text-sm text-gray-500">
                        {contest?.convertedInfo?.length
                          ? contest?.convertedInfo?.[0]
                            ?.convertedOrder?.length
                          : "0"}
                      </td>
                      <td className="whitespace-nowrap  text-  px-3 py-4 text-sm text-gray-500">
                        <span
                          className={
                            contest?.depositStatus === DepositStatus.CONVERTED
                              ? "bg-green-100 text-green-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize"
                              : contest?.depositStatus ===
                                DepositStatus.DEPOSITED
                                ? "bg-yellow-100 text-yellow-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-yellow-200 dark:text-yellow-900 capitalize"
                                : contest?.depositStatus ===
                                  DepositStatus.CLOSED
                                  ? "bg-blue-100 text-blue-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize"
                                  : contest?.depositStatus ===
                                    DepositStatus.CANCELLED
                                    ? "bg-red-100 text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                                    : contest?.depositStatus ===
                                      DepositStatus.CANCELLATION_IN_PROGRESS
                                      ? "bg-red-100 text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                                      : "bg-purple-100 text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
                          }
                        >
                          {medexOrderStatusDisplayName(
                            contest?.depositStatus
                          )}
                        </span>
                      </td>

                      <td className="whitespace-nowrap  text-  px-3 py-4 text-sm text-gray-500">
                        <div className="space-x-3 space-y-3">
                          <div
                            className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                            data-tip="Deposits"
                          >
                            <a
                              href="#"
                              className="inline-flex items-center text-indigo-600 hover:text-indigo-900"
                              onClick={() =>
                                router.push({
                                  pathname: "/Deposits/createDeposit",
                                  query: {
                                    depositId: contest?.depositId,
                                  },
                                })
                              }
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
                      </td>

                      {/* <td className="whitespace-nowrap  text-  px-3 py-4 text-sm text-gray-500">
                                  <button
                                    className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-white bg-violet-500 hover:bg-violet-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                    type="button"
                                    // disabled={contest?.skus?.[0]?.quantity <= contest?.convertedInfo?.length ||

                                    //   (contest?.depositStatus === DepositStatus.CANCELLATION_IN_PROGRESS ||
                                    //   contest?.depositStatus === DepositStatus.CANCELLED
                                    // //   ||
                                    // // contest?.skus?.itemType!=="package" && contest?.depositStatus === DepositStatus.CLOSED)
                                    //   )
                                    // }
                                    disabled={
                                      //   contest?.skus?.[0]?.quantity <=
                                      //     contest?.convertedInfo?.length ||
                                      contest?.depositStatus ===
                                        DepositStatus.CANCELLATION_IN_PROGRESS ||
                                      contest?.depositStatus ===
                                        DepositStatus.CANCELLED
                                      //     //||
                                      //   // contest?.depositStatus ===
                                      //   //   DepositStatus.CLOSED
                                    }
                                    onClick={() =>
                                      router.push({
                                        pathname: "/Deposits/depositToOrder",
                                        query: {
                                          depositId: contest?.depositId,
                                        },
                                      })
                                    }
                                  >
                                    Create Order
                                  </button>
                                </td> */}
                    </tr>
                  ))
                  : ""}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
export default DepositDashboard;

function isFloat(num: number) {
  return typeof num === "number" && !Number.isInteger(num)
}
