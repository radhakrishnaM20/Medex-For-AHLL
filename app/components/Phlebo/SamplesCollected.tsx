import { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import Router from "next/router";
import Loader from "../Billing/Loader";
import PaginationAndFilter from "./PaginationAndFilter";
import { dateNew } from "../Billing/ReUsableFunctions";
import moment from "moment";
import { PREFERENCE_TYPES } from "../../constants";
import NotAuthorized from "../NotAuthorized/notAuthorized";

export const SamplesCollected = () => {
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const [getOrders, setGetOrders] = useState<any>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const postPerPage = 10;
  const [samplesDataByFilter, setSamplesDataByFilter] = useState<any>([]);
  const [loading, setLoading] = useState<any>(false);
  const [getSamples, setGetSamples] = useState<any>([]);
  const [filterStatus, setFilterStatus] = useState<any>("sample collected");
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

  const routeHandler = (contest: any) => {
    Router.push({
      pathname: "./collectSample",
      query: { orderDisplayId: contest?.orderDisplayId },
    });
  };

  useEffect(() => {
    currentPostInPage;
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);

  const indexOfLastPost = currentPage * postPerPage;
  const indexOfFirstPost = indexOfLastPost - postPerPage;
  const currentPostInPage = samplesDataByFilter?.slice(
    indexOfFirstPost,
    indexOfLastPost
  );
  const searchKeys = [
    "customerInfo.fullName",
    "customerInfo.phone",
    "customerInfo.email",
    "customerInfo.appUserDisplayId",
    "orderDisplayId",
    "visitDisplayId",
    "orderBillId"
  ];

  return (
    <div className="-mt-6 h-screen">
      <div className="">
        <PaginationAndFilter
          getOrders={getSamples}
          setGetOrders={setGetSamples}
          orderDataByFilter={samplesDataByFilter}
          setOrderDataByFilter={setSamplesDataByFilter}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          postPerPage={postPerPage}
          searchKeys={searchKeys}
          setLoading={setLoading}
          filterStatus={filterStatus}
        />
      </div>
      {oneHubUserPreferences?.preferenceInfo.phlebo.phleboDashBoard
        .isPhleboDashBoardEnable ? (
        <div className="-my-2 sm:-mx-6 lg:-mx-8 pb-12 mb-3">
          <div className="py-2 align-middle sm:px-6 lg:px-8 mb-3">
            <div className="overflow-x-auto h[42rem] mb-10 border-b border-gray-200 sm:rounded-lg shadow-lg">
              <table className="w-full p-2 m-1 divide-gray-200">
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
                      Visit Id
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Bill No
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      UHID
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
                      No of Tests
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Created At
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

                  {currentPostInPage?.length ? (
                    currentPostInPage?.map((contest: any, idx: any) => (
                      <tr key={idx}>
                        {/* {console.log(currentPostInPage,"currentPostInPage")} */}
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {(currentPage - 1) * postPerPage + (idx + 1)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {contest?.visitDisplayId}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {contest?.orderBillId}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {contest?.uhid}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {contest?.customerName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {contest?.mobileNo}
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {contest?.noOfTests}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {contest?.createdAt > 0 ? dateNew(contest?.createdAt) : "--"}
                        </td>
                        <td
                          className="px-6 py-4 whitespace-nowrap text-sm text-gray-500"
                          onClick={() => {
                            routeHandler(contest);
                          }}
                        >
                          <div
                            className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                            data-tip="labSampleCollection"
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
                            </a>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <div className="items-center justify-between">
                      <h2 className="px-6 py-4 text-sm font-medium text-500 text-center">
                        No Data Found
                      </h2>
                    </div>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <NotAuthorized />
      )}
    </div>
  );
};
