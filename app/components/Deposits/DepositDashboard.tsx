import React, { useEffect, useState } from "react";
import depositservice from "../../services/deposit.service";
import { useRouter } from "next/router";
import { DepositStatus } from "../../models/MedexOrder";
import Loader from "../Billing/Loader";
import Pagination from "../Billing/Pagination";
import Fuse from "fuse.js";

function DepositDashboard() {
  const [getOrders, setGetOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [disablePrevious, setDisablePrevious] = useState(false);
  const [disableNext, setDisableNext] = useState(false);
  const postPerPage = 10;
  const [patientName, setPatientName] = useState("");
  const [orderDataByFilter, setOrderDataByFilter] = useState([]);
  const AllDeposits = async () => {
    setLoading(true);
    const getAllDeposits: any = await depositservice.getAllDeposits();
    setGetOrders(getAllDeposits?.data?.depositData);
    setOrderDataByFilter(getAllDeposits?.data?.depositData)
    console.log(getAllDeposits?.data?.depositData, "getting deposit data");
    setLoading(false);
  };
  const router = useRouter();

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


  useEffect(() => {
    AllDeposits();
  }, []);

  return (
    <>
      <div className="h-full w-full px-4 sm:px-8 lg:px-8">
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
        <div className="sm:flex sm:items-center">
          <div className="sm:flex-auto">
            <h1 className="text-xl m-4 font-semibold text-gray-900">
              Deposits Dashboard
            </h1>
            {loading && <Loader />}
          </div>

          <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
            {/* <button
            type="button"
            className="inline-flex items-center m-4 justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:w-auto"
          >
            Add Deposit
          </button> */}
          </div>
        </div>
        <div className="max-h-full w-full overflow-hidden">
          <div className="h-full px-2 py-5 sm:px-3">
            <div
              className="-my-2 overflow-x-auto"
              style={{ maxHeight: "76vh" }}
            >
              <div className="inline-block min-w-full py-2 align-middle md:px-1">
                <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-white">
                      <tr>
                        <th
                          scope="col"
                          className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          Sno
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          Deposit ID
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider "
                        >
                          Customer Name
                        </th>

                        {/* <th
                        scope="col"
                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Mobile Number
                      </th> */}

                        <th
                          scope="col"
                          className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          Amount
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          Deposited Amount
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          Quantity
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          Services Used
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          Deposit Status
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          Deposit
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          Create Order
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                      {currentPostInPage?.length
                        ? currentPostInPage.map((contest: any, idx: any) => (
                            <tr key={idx}>
                              <td className="px-6 py-4  text-center whitespace-nowrap text-sm text-gray-500">
                              {(currentPage - 1) * postPerPage + (idx + 1)}
                              </td>
                              <td className="whitespace-nowrap  text-center px-3 py-4 text-sm text-gray-500">
                                {contest?.depositId}
                              </td>
                              <td className="whitespace-nowrap  text-center px-3 py-4 text-sm text-gray-500">
                                {contest?.customerInfo?.fullName}
                              </td>
                              {/* <td className="whitespace-nowrap  text-center px-3 py-4 text-sm text-gray-500">
                              {contest?.customerInfo?.phone}
                            </td> */}
                              <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                                {contest?.serviceAmount}
                              </td>
                              <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                                {contest?.amount}
                              </td>
                              <td className="whitespace-nowrap  text-center  px-3 py-4 text-sm text-gray-500">
                                {contest?.skus?.[0]?.quantity}
                              </td>
                              <td className="whitespace-nowrap  text-center  px-3 py-4 text-sm text-gray-500">
                                {contest?.convertedInfo?.length
                                  ? contest?.convertedInfo?.length
                                  : "0"}
                              </td>
                              <td className="whitespace-nowrap  text-center  px-3 py-4 text-sm text-gray-500">
                                {/* className={
                            (contest?.depositStatus === DepositStatus.DEPOSITED )
                            ? "inline-flex items-center px-3 py-1.5 border border-transparent text-xs  shadow-sm text-black "
                            : ( contest?.depositStatus === DepositStatus.CONVERTED) 
                            ?  "inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-black bg-green-200 hover:bg-green-300  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500" 
                            : (contest?.depositStatus === DepositStatus.CANCELLATION_IN_PROGRESS || contest?.depositStatus === DepositStatus.CANCELLED) 
                            ?  "inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-black bg-red-200 hover:bg-red-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500" 
                            : "inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-black bg-blue-200 hover:bg-blue-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500" 
                            } */}

                                {contest?.depositStatus}
                              </td>

                              <td className="whitespace-nowrap  text-center  px-3 py-4 text-sm text-gray-500">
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
                                    className="h-6 w-6"
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path d="M20 4h1a1 1 0 00-1-1v1zm-1 12a1 1 0 102 0h-2zM8 3a1 1 0 000 2V3zM3.293 19.293a1 1 0 101.414 1.414l-1.414-1.414zM19 4v12h2V4h-2zm1-1H8v2h12V3zm-.707.293l-16 16 1.414 1.414 16-16-1.414-1.414z" />
                                  </svg>
                                </a>
                              </td>

                              <td className="whitespace-nowrap  text-center  px-3 py-4 text-sm text-gray-500">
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
                                      query: { depositId: contest?.depositId },
                                    })
                                  }
                                >
                                  Create Order
                                </button>
                              </td>
                            </tr>
                          ))
                        : ""}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
export default DepositDashboard;
