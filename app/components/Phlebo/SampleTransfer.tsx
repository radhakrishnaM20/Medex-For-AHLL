import { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import Router from "next/router";
import Loader from "../Billing/Loader";
import PaginationAndFilter from "../Billing/PaginationAndFilter";
import phleboservice from "../../services/phlebo.service";
import { dateNew } from "../Billing/ReUsableFunctions";


export const SampleTransfer = () => {
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  console.log("logged in user info", loggedInUser);
  const [getOrders, setGetOrders] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const postPerPage = 10;
  const [samplesDataByFilter, setSamplesDataByFilter] = useState([]);
  const [loading, setLoading] = useState(false);
  const [getSamples, setGetSamples] = useState([]);

  const labSampleCollection = async () => {
    setLoading(true);
    const labSampleCollection: any = await phleboservice.labSampleCollection();
    console.log(labSampleCollection, "labSampleCollectionAPI")
    setGetSamples(labSampleCollection?.data?.sampleCollectionItems);
    setSamplesDataByFilter(labSampleCollection?.data?.sampleCollectionItems)
    console.log(labSampleCollection?.data?.sampleCollectionItems, "getting lab samples data");
    setLoading(false);
  };

  console.log("get orders", getOrders);

  const routeHandler = (contest: any) => {
    Router.push({
      pathname: "./labSampleCollection",
      // query: {  },
    });
  };

  useEffect(() => {
    labSampleCollection();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);

  const indexOfLastPost = currentPage * postPerPage;
  const indexOfFirstPost = indexOfLastPost - postPerPage;
  const currentPostInPage = samplesDataByFilter.slice(
    indexOfFirstPost,
    indexOfLastPost
  );

  console.log("hhhhhhhh", currentPostInPage);

  return (
    
    <div className="flex flex-col max-h-[41.5rem]  overflow-y-auto">

<div>
            <div className="flex  justify-between  p-4">
                <div className="flex justify-start">
                    <div className="sm:mt-0 sm:col-span-1 sm:pr-5 font-bold">
                        Search By
                        <input
                            placeholder="Sample Id"
                            value=""
                            className="w-48 ml-3 focus:ring-indigo-500 cursor-pointer h-10 focus:border-indigo-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                            // onChange={(e) => filterOrderByName(e)}
                            type="text"
                        />
                    </div>
                    <div>
                        <button
                            // onClick={clearFilter}
                            className="bg-transparent hover:bg-blue-500 text-blue-700 font-normal hover:text-white py-1 px-4 border border-blue-500 hover:border-transparent rounded mt-1 ml-3"
                        >
                            Clear
                        </button>
                    </div>
                </div>
             
            </div></div>
      
          <div className="">
         
          <PaginationAndFilter
            getOrders={getSamples}
            orderDataByFilter={samplesDataByFilter}
            setOrderDataByFilter={setSamplesDataByFilter}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            postPerPage={postPerPage} />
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
                    Order Id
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

                {currentPostInPage.length ? (
                  currentPostInPage.map((contest: any, idx: any) => (
                    <tr key={idx}>
                      {console.log("aaaa", currentPostInPage)}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {(currentPage - 1) * postPerPage + (idx + 1)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {contest?.orderInfo?.orderDisplayId}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {contest?.customerInfo?.fullName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {contest?.customerInfo?.phone}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        --
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {dateNew(contest?.createdAt)}
                      </td>
                      <td
                        className="px-6 py-4 whitespace-nowrap text-sm text-gray-500"
                        onClick={() => {
                          routeHandler(contest);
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
    </div>
  );
};
