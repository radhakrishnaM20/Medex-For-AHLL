import AHLLBilling from "../../services/ahllbilling.service";
import { useAppSelector } from "../../redux/hooks";
import { useEffect, useState } from "react";
import { MedexOrderStatus } from "../../models/MedexOrder";
import { dateNew } from "./ReUsableFunctions";
import Router from "next/router";
import Pagination from "./Pagination";
import { paginateIndex } from "./ReUsableFunctions";
import { addDays } from "date-fns";
// import { DateRangePicker } from "react-date-range";






function CancellationDashboard() {
  const [cancellationInProgress, setCancellationInProgress] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [disablePrevious, setDisablePrevious] = useState(false);
  const [disableNext, setDisableNext] = useState(false);
  const [postPerPage, setPostPerPage] = useState(10);
  const [displayDatePicker, setDisplayDatePicker] = useState(false);



  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const routeHandler = (order: any) => {
    Router.push({
      pathname: "../billing/BillCancelProgressPage/",
      query: { orderId: order?.orderId },
    })
  }

  const paginationOrder = (e: any) => {
    let val = e.target.value;
    setPostPerPage(val);
  };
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
  let currentPostInPage = cancellationInProgress.slice(
    indexOfFirstPost,
    indexOfLastPost
  );
  

  useEffect(() => {
    getOrdersData();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);

  console.log(
    "logged in user",
    loggedInUser?.decodedTokenInfo?.facility?.facilityId
  );

  const getOrdersData = async () => {
    const ordersToBeCancelled: any = await AHLLBilling.getOrderByStatus(
      MedexOrderStatus.CANCELLATION_IN_PROGRESS,
      loggedInUser?.decodedTokenInfo?.facility?.facilityId
    );
    setCancellationInProgress(ordersToBeCancelled.data.ahllOrder);
  };
  console.log("cancellation in progress", cancellationInProgress);

  return (
    <div>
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
              value={fromDateFilter + "  " + toDateFilter}
              readOnly
              className=" form-control block ml-2 px-3 py-1.5 w-52 text-base font-normal text-gray-500 bg-white bg-clip-padding border border-solid border-gray-300 rounded transition ease-in-out m-0 focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"
              placeholder="Select a date"
            />
            {loading ? (
              <div className="mb-8 ml-4">
                <Loader />
              </div>
            ) : null}
            {displayDatePicker ? (
              <svg
                onClick={() => setDisplayDatePicker(false)}
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6 mt-1 ml-1 hover:cursor-pointer "
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : null}
          </div>
        </div>
        {displayDatePicker ? (
          <div className="flex justify-center ">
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
                {currentPostInPage.map((order: any, idx: any) => (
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
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500"
                      onClick={() => { routeHandler(order) }}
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

export default CancellationDashboard;
