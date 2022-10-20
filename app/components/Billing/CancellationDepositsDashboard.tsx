import { useEffect, useState } from "react";
import { DepositStatus } from "../../models/MedexOrder";
import depositservice from "../../services/deposit.service";
import { useAppSelector } from "../../redux/hooks";
import { MedexOrderStatus } from "../../models/MedexOrder";
import Router from "next/router";
import Loader from "./Loader";

export const CancellationDepositsDashboard = () => {
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  console.log("logged in user info", loggedInUser);
  const [depositData, setDepositData] = useState([]);
  const routeHandler = (deposit: any) => {
    Router.push({
      pathname: "../Deposits/depositCancelProgress/",
      query: { depositId: deposit?.depositId },
    });
  }


  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getDepositsData();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);

  const getDepositsData = async () => {
    setLoading(true);
    const depositsToBeCancelled = await depositservice.getDepositsByStatus(
      DepositStatus.CANCELLATION_IN_PROGRESS,
      loggedInUser?.decodedTokenInfo?.facility?.facilityId
    );
    setDepositData(depositsToBeCancelled?.data?.depositData);
    setLoading(false);
  };
  console.log("deposistsdataa", depositData);

  return (
    <div>
      {/* <div className="flex justify-between m-4">
            <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ">
              Filter By
              <input
                placeholder="Name/PhoneNo/Email"
                value={patientName}
                className="
            max-w-sm ml-2 focus:ring-indigo-500 cursor-pointer h-10 focus:border-indigo-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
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
          </div> */}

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
                    Customer Name
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Mobile Number
                  </th>

                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Service Amount
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Balance Deposit Amount
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Deposit Status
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
                {/* {depositsToBeCancelled?.data?.depositData?.map((deposists : any, idx : any)) => ( */}
                {depositData.map((deposit: any, idx: any) => (
                  <tr>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {idx + 1}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {deposit?.customerInfo?.fullName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {deposit?.customerInfo?.phone}
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {deposit?.serviceAmount}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {deposit?.amount}
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <p
                        className={
                          deposit?.depositStatus ===
                            MedexOrderStatus.CANCELLATION_IN_PROGRESS
                            ? "bg-red-100 text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                            : "flex-shrink-0 px-3 py-1 text-green-800 text-md text-base bg-green-100 rounded-full"
                        }
                      >
                        {deposit?.depositStatus}
                      </p>{" "}
                    </td>
                    <td
                      className="px-6 py-4 whitespace-nowrap text-sm text-gray-500"
                      onClick={() => {
                        routeHandler(deposit)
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
};
