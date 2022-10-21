import AHLLBilling from "../../services/ahllbilling.service";
import { MedexOrderStatus } from "../../models/MedexOrder";
import { useAppSelector } from "../../redux/hooks";
import { useEffect, useState } from "react";
import { dateNew } from "./ReUsableFunctions";
import Router from "next/router";
import Loader from "./Loader";
import Fuse from "fuse.js";
import Pagination from "./Pagination";

const CustomOrdersApproval = () => {
  const [getOrders, setGetOrders] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [disablePrevious, setDisablePrevious] = useState(false);
  const [disableNext, setDisableNext] = useState(false);
  const postPerPage = 10;
  const [patientName, setPatientName] = useState("");
  const [orderDataByFilter, setOrderDataByFilter] = useState([]);

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const [loading, setLoading] = useState(false);

  const getOrdersData = async () => {
    setLoading(true);

    const customOrdersToBeApproved: any = await AHLLBilling.getOrderByStatus(
      MedexOrderStatus.CUSTOM_APPROVAL_IN_PROGRESS,
      loggedInUser?.decodedTokenInfo?.facility?.facilityId
    );
    setGetOrders(customOrdersToBeApproved.data.ahllOrder);
    setOrderDataByFilter(customOrdersToBeApproved.data.ahllOrder)
    setLoading(false);
  };

  useEffect(() => {
    getOrdersData();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);

  const routeHandler = (order: any) => {
    Router.push({
      pathname: "../billing/customApproval",
      query: { orderId: order?.orderId },
    });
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

  const indexOfLastPost = currentPage * postPerPage;
  const indexOfFirstPost = indexOfLastPost - postPerPage;
  const currentPostInPage = orderDataByFilter.slice(
    indexOfFirstPost,
    indexOfLastPost
  );


  const filterOrderByName = (e: any) => {
    setPatientName(e.target.value);
    const usingFuse = new Fuse(getOrders, {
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
      result.length ? result : getOrders.length ? getOrders : null
    );
  };


  const clearFilter = () => {
    setOrderDataByFilter(getOrders);
    setPatientName("");
    setCurrentPage(1);
  };


  return (
    <div className="flex flex-col max-h-[51rem] overflow-y-auto">
      <div className="flex justify-between  p-4">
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
          <div className="">
            <Pagination
              postPerPage={postPerPage}
              totalPosts={getOrders.length}
              paginate={paginate}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              disablePrevious={disablePrevious}
              setDisablePrevious={setDisablePrevious}
              disableNext={disableNext}
              setDisableNext={setDisableNext}
            />
          </div>
        ) : null}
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
                {currentPostInPage.length
                  ? currentPostInPage.map((order: any, idx: any) => (
                    <tr>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {idx + 1}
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
                              MedexOrderStatus.CUSTOM_APPROVAL_IN_PROGRESS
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
                  )) : null}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomOrdersApproval;
