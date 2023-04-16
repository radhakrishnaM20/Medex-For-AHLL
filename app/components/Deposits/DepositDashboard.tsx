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
import { Combobox, Dialog, Transition } from "@headlessui/react";
import Fuse from "fuse.js";


function DepositDashboard() {
  const [getOrders, setGetOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [depositeFilter,setDepositStatus]=useState('')
  const [patientName, setPatientName] = useState("");
  const [filterOrdersByStatus,setFilterOrderyByStatus]=useState([])
  const [disablePrevious, setDisablePrevious] = useState(false);
  const [disableNext, setDisableNext] = useState(false);
  const postPerPage = 10;
  const [orderDataByFilter, setOrderDataByFilter] = useState([]);
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const AllDeposits = async () => {
    setLoading(true);
    const getAllDeposits: any = await depositservice.getAllDeposits(
      loggedInUser?.decodedTokenInfo?.facility?.facilityId
    );
    setGetOrders(getAllDeposits?.data?.depositData);
    setOrderDataByFilter(getAllDeposits?.data?.depositData);
    console.log(getAllDeposits?.data?.depositData, "getting deposit data");
    setLoading(false);
  };

  const router = useRouter();
  console.log("getorder", getOrders)
  const indexOfLastPost = currentPage * postPerPage;
  const indexOfFirstPost = indexOfLastPost - postPerPage;
  const currentPostInPage = orderDataByFilter.slice(
    indexOfFirstPost,
    indexOfLastPost
  );
  const servicesUsed = () => {
    currentPostInPage.map((items: any) => {
      console.log(items, "helloo");
      // items?.convertedInfo?.ConvertedOrder.map((services:any)=>{
      //   console.log(services?.length, "used services");
      // })
    });
  };

  useEffect(() => {
    AllDeposits();
    servicesUsed();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);

  const searchKeyForDeposit = [
    "customerInfo.fullName",
    "customerInfo.phone",
    "customerInfo.email",
    "customerInfo.appUserDisplayId",
    "depositDisplayId",
  ];

  const updateDataFromStatus = (status: any) => {
    setDepositStatus(status)
    if (status == 'Select All') {
      setOrderDataByFilter(getOrders)
    }
    let tempOrdersArray = getOrders
    if (patientName.length) {
      tempOrdersArray = orderDataByFilter
    }
    setDepositStatus(status)
    let tempData = getOrders?.filter((order: any) => order.depositStatus == status)

    setOrderDataByFilter(tempData)
    setFilterOrderyByStatus(tempData)
  }

    const filterOrderByName = (e: any) => {
    console.log(e.target.value,'searching deposits')
    let tempOrdersArray=getOrders
    if(depositeFilter.length && depositeFilter!=='Select All'){
        tempOrdersArray=filterOrdersByStatus
    }
    let filterSearchKeys:any = searchKeyForDeposit;
    if (searchKeyForDeposit?.length) {
      filterSearchKeys = searchKeyForDeposit;
    }
    setPatientName(e.target.value);

    const usingFuse = new Fuse(tempOrdersArray, {
        useExtendedSearch: true,
        keys: filterSearchKeys,
      });

      var result:any = usingFuse.search(`^${e.target.value}`).map((search:any) => search.item);
      paginate(1);
      console.log(result,'result from fuse')
    setOrderDataByFilter(
      result.length ? result : getOrders.length ? getOrders : null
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

  const clearFilter = () => {
    setDepositStatus("")
    setPatientName("")
 
  }

  return (
    <>
      <div className="w-full">
        {/* <div>
          <SearchFilter
            getOrders={getOrders}
            orderDataByFilter={orderDataByFilter}
            setOrderDataByFilter={setOrderDataByFilter}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            postPerPage={postPerPage}
            searchKeys={searchKeyForDeposit}
          />
        </div> */}
        <div className="p-4 pt-8 bg-surface">
          <div className="flex">
            <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-5">
              <label className="block text-gray-700 text-sm font-bold mb-2 pl-2">
                Filter By Status
              </label>
              <select
                onChange={(e) => updateDataFromStatus(e.target.value)}                // onChange={(e) => filterOrderByStatus(e)}
                className="max-w-sm ml-2 h-10 lg:w-48 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                value={depositeFilter}
              >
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
                Search by UHID
              </label>
              <Combobox>
                <Combobox.Input
                  className="max-w-sm ml-5 w-56 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                  placeholder="Enter UHID..."
                  value={patientName}
                  onChange={(e: any) => filterOrderByName(e)}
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
        {loading && (
          <tr>
            <td>
              <Loader />
            </td>
          </tr>
        )}
        <div className="inline-block min-w-full py-2 align-middle md:px-1">
          <div className="lg:h-[42rem] overflow-y-scroll">
            <table className="w-full p-2 border-gray-200 divide-slate-200 overflow-y-scroll">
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
                {currentPostInPage?.length > 0 &&
                  currentPostInPage?.map((contest: any, idx: any) => (
                    <tr key={idx}>
                      <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                        {(currentPage - 1) * postPerPage + (idx + 1)}
                      </td>
                      <td className="whitespace-nowrap  text-left px-3 py-4 text-sm text-gray-500">
                        {contest?.depositDisplayId}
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
                        {contest?.totalAmount}
                      </td>
                      <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
                        {contest?.paidAmount}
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
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
export default DepositDashboard;
