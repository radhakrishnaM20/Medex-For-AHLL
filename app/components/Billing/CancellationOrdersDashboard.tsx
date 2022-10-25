import AHLLBilling from "../../services/ahllbilling.service";
import { useAppSelector } from "../../redux/hooks";
import { useEffect, useState } from "react";
import { MedexOrderStatus } from "../../models/MedexOrder";
import { dateNew } from "./ReUsableFunctions";
import Router from "next/router";
import Pagination from "./Pagination";
import { paginateIndex } from "./ReUsableFunctions";
import Fuse from "fuse.js";
// import { DateRangePicker } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import { addDays } from "date-fns";
import Loader from "./Loader";
// import * as moment from "moment";

function CancellationOrdersDashboard() {
  const [cancellationInProgress, setCancellationInProgress] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [disablePrevious, setDisablePrevious] = useState(false);
  const [disableNext, setDisableNext] = useState(false);
  const [postPerPage, setPostPerPage] = useState(10);
  const [displayDatePicker, setDisplayDatePicker] = useState(false);
  const [patientName, setPatientName] = useState("");
  const [orderDataByFilter, setOrderDataByFilter] = useState([]);
  const [ordersDataByDate, setordersDataByDate] = useState([]);
  const [date, setDate] = useState([
    {
      startDate: new Date(),
      endDate: addDays(new Date(), 0),
      key: "selection",
    },
  ]);
  // console.log('datessss', date[0]?.startDate.toLocaleString())
  // const [fromDateFilter, setFromDateFilter] = useState(
  //   date?.[0]?.startDate.toLocaleDateString()
  // );
  // const [toDateFilter, setToDateFilter] = useState(
  //   addDays(date?.[0]?.endDate, 0).toLocaleDateString()
  // );

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const routeHandler = (order: any) => {
    Router.push({
      pathname: "../billing/BillCancelProgressPage/",
      query: { orderId: order?.orderId },
    });
  };

  // const paginationOrder = (e: any) => {
  //   let val = e.target.value;
  //   setPostPerPage(val);
  // };
  const currentPost = paginateIndex(
    currentPage,
    postPerPage,
    cancellationInProgress
  );

  const paginate = (pageNumber: number) => {
    setCurrentPage(pageNumber),
      setDisablePrevious(false),
      setDisableNext(false),
      pageNumber * postPerPage >= cancellationInProgress.length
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

  const getFromDate = (item: any) => {
    setDate([item.selection]);
    let fromDate = item?.selection?.startDate.toLocaleDateString();
    let toDate = item?.selection?.endDate.toLocaleDateString();

    // setFromDateFilter(fromDate);
    // setToDateFilter(toDate);
    setDisplayDatePicker(false);
    console.log(fromDate, toDate, item, "setting to-date");
  };
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getOrdersData();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);

  // useEffect(() => {
  //   if (fromDateFilter && toDateFilter) {
  //     getData(fromDateFilter, toDateFilter);
  //   }
  // }, [
  //   loggedInUser?.decodedTokenInfo?.facility?.facilityId,
  //   fromDateFilter,
  //   toDateFilter,
  // ]);

  console.log(
    "logged in user",
    loggedInUser?.decodedTokenInfo?.facility?.facilityId
  );

  // moment(state[0]?.startDate, "llll").unix()
  // let getFilteredByDate:any=[]
  // let tempOrderData:any=[...orderDataByFilter]
  // tempOrderData?.map((res:any)=>{

  //   console.log(moment(state[0]?.startDate,"llll").unix(),res?.cancelInfo?.cancelledAt,"get date")

  //   if(moment(state[0]?.startDate,"llll").unix()<=res?.cancelInfo?.cancelledAt
  //   && moment(state[0]?.endDate,"llll").unix()>=res?.cancelInfo?.cancelledAt
  //   ){
  //     console.log("running",res)
  //     getFilteredByDate.push(res)

  //   }
  // })
  // console.log(getFilteredByDate,"getFilterd")


  
  const getOrdersData = async () => {
    setLoading(true);
    const ordersToBeCancelled: any = await AHLLBilling.getOrderByStatus(
      MedexOrderStatus.CANCELLATION_IN_PROGRESS,
      loggedInUser?.decodedTokenInfo?.facility?.facilityId
    );
    setOrderDataByFilter(ordersToBeCancelled.data.ahllOrder);
    setCancellationInProgress(ordersToBeCancelled.data.ahllOrder);
    setLoading(false);
  };

  console.log("cancellation in progress", cancellationInProgress);

  // const getData = async (fromDateFilter: any, toDateFilter: any) => {
  //   let fromUnix = moment(fromDateFilter, "DD/MM/YYYY").unix();
  //   let passingToDate = moment(toDateFilter, "DD/MM/YYYY").unix();
  //   let toUnix = passingToDate + 86399;

  //   console.log(fromUnix, toUnix, "from and to passing in unixs");
  //   const ordersByDate: any = await AHLLBilling.getOrderList(
  //     loggedInUser?.decodedTokenInfo?.facility?.facilityId,
  //     fromUnix,
  //     toUnix
  //   );
  //   console.log("orders data by date", ordersByDate);
  // };

  const filterOrderByName = (e: any) => {
    setPatientName(e.target.value);
    const usingFuse = new Fuse(cancellationInProgress, {
      keys: [
        "customerInfo.fullName",
        "customerInfo.phone",
        "customerInfo.email",
      ],
      includeScore: false,
    });
    let result: any = usingFuse
      .search(e.target.value)
      .map((search) => search.item);
    setOrderDataByFilter(
      result.length
        ? result
        : cancellationInProgress.length
          ? cancellationInProgress
          : null
    );
  };

  const clearFilter = () => {
    setOrderDataByFilter([]);

    setPatientName("");

    setCurrentPage(1);
  };
  return (
    <div className="flex flex-col max-h-[51rem] overflow-y-auto">
      {/* <div className="flex items-center justify-center">
        <div className="mb-3">
          <h5 className="font-medium leading-tight text-xl mt-0  text-gray-600">
            Filter By Date
          </h5>
        </div>

        <div className="datepicker relative form-floating mb-3 xl:w-96 flex">
          <input
            type="text"
            onClick={() => setDisplayDatePicker(true)}

            readOnly
            className=" form-control block ml-2 px-3 py-1.5 w-52 text-base font-normal text-gray-500 bg-white bg-clip-padding border border-solid border-gray-300 rounded transition ease-in-out m-0 focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"
            placeholder="Select a date"
          />
        </div>
      </div>

      {displayDatePicker ? (
        <div className="flex justify-center ">
          <DateRangePicker
            onChange={(item) => getFromDate(item)}
            // showSelectionPreview={true}
            moveRangeOnFirstSelection={false}
            months={2}
            ranges={date}
            direction="horizontal"
          />
        </div>
      ) : null} */}

      <div className="flex justify-between m-4">

        <div className="flex justify-start">

        <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ">
          Filter By
          <input
            placeholder="Name/PhoneNo/Email"
            value={patientName}
            className="w-48 ml-2 focus:ring-indigo-500 cursor-pointer h-10 focus:border-indigo-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
            onChange={(e) => filterOrderByName(e)}
            type="text"
          />
        </div>
        <div>
          <button
            onClick={clearFilter}
            className="bg-transparent hover:bg-blue-500 text-blue-700 font-semibold hover:text-white py-1 px-4 border border-blue-500 hover:border-transparent rounded mt-1"
          >
            Clear
          </button>
        </div>
        </div>
        {orderDataByFilter?.length >= 11 ? (
        <div className="flex ">
          <Pagination
            postPerPage={postPerPage}
            totalPosts={cancellationInProgress.length}
            paginate={paginate}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            disablePrevious={disablePrevious}
            setDisablePrevious={setDisablePrevious}
            disableNext={disableNext}
            setDisableNext={setDisableNext}
          />
        </div>):null}
      </div>

      <div className="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
        <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
          <div className=" overflow-hidden border-b border-gray-200 sm:rounded-lg shadow-lg">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    S.No
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    OrderId
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    OPEN DATE
                  </th>

                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Customer Name
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Mobile NO
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    OrderPrice
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Type
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-center  text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Order Status
                  </th>

                  <th
                    colSpan={3}
                    className="px-6 py-3 text-left text-xs font-large text-gray-500 uppercase tracking-wider"
                  >
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="bg-white divide-y divide-gray-200">
              {loading && (
                  <tr>
                    <h1 className="m-4"> Loading...</h1>
                    <td>
                      <Loader />
                    </td>
                  </tr>
                )}
                {currentPostInPage.length > 0
                  ? currentPostInPage.map((order: any, idx: any) => (
                    <tr>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {(currentPage - 1) * postPerPage + (idx + 1)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {order?.orderDisplayId}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {order?.openInfo?.openedAt
                          ? // mapOrderDate(contest?.openInfo?.openedAt)
                          dateNew(order?.openInfo?.openedAt)
                          : ""}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {order?.customerInfo?.fullName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {order?.customerInfo?.phone}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {order?.totalAmount}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {order?.orderType}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <p
                          className={
                            order?.status ===
                              MedexOrderStatus.CANCELLATION_IN_PROGRESS
                              ? "bg-red-100 text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"

                              : "flex-shrink-0 px-3 py-1 text-green-800 text-md text-base bg-green-100 rounded-full"
                          }
                        >
                          {order?.status ? order?.status : `New Visit`}
                        </p>{" "}
                      </td>
                      <td
                        className="px-6 py-4 whitespace-nowrap text-sm text-gray-500"
                        onClick={() => {
                          routeHandler(order);
                        }}
                      >
                        <a
                          href="#"
                          className="text-indigo-600 hover:text-indigo-900"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-6 w-6"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </a>{" "}
                      </td>
                    </tr>
                  ))
                  : currentPost.map((order: any, idx: any) => (
                    <tr>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {(currentPage - 1) * postPerPage + (idx + 1)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {order?.orderDisplayId}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {order?.openInfo?.openedAt
                          ? // mapOrderDate(contest?.openInfo?.openedAt)
                          dateNew(order?.openInfo?.openedAt)
                          : ""}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {order?.customerInfo?.fullName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {order?.customerInfo?.phone}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {order?.totalAmount}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {order?.orderType}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <p
                          className={
                            order?.status ===
                              MedexOrderStatus.CANCELLATION_IN_PROGRESS
                              ? "flex-shrink-0 px-3 py-1 text-red-800 text-small text-base bg-red-200 rounded-full"
                              : "flex-shrink-0 px-3 py-1 text-green-800 text-md text-base bg-green-100 rounded-full"
                          }
                        >
                          {order?.status ? order?.status : `New Visit`}
                        </p>{" "}
                      </td>
                      <td
                        className="px-6 py-4 whitespace-nowrap text-sm text-gray-500"
                        onClick={() => {
                          routeHandler(order);
                        }}
                      >
                        <a
                          href="#"
                          className="text-indigo-600 hover:text-indigo-900"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-6 w-6"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </a>{" "}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CancellationOrdersDashboard;
