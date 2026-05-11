//@ts-nocheck
import Pagination from "../Billing/Pagination";
import React, { useEffect, useState } from "react";
import { paginateIndex } from "../Billing/ReUsableFunctions";
import Loader from "../Billing/Loader";
import Fuse from "fuse.js";
import router from "next/router";
import radiologyService from "../../services/radiology.service";
import { useAppSelector } from "../../redux/hooks";
import {
  ahllServiceTypes,
  MedexDiagnosisStatus,
  medexDiagnosisStatusDisplayName,
  MedexDiagnosisStatusDisplayName,
} from "../../models/MedexOrder";
import { toast } from "react-toastify";
import "antd/dist/antd.css";
import { DatePicker, Button } from "antd";
import moment from "moment";
import { RadiologyStatus } from "../../models/MedexOrder";
import 'moment-timezone';
import Model from "../Billing/model";

const { RangePicker } = DatePicker;

function RadilogyDashboard({ isPacs }) {
  const DEFAULT_DATE_RANGE: any = [
    moment.tz("Asia/Kolkata").startOf('day'),
    moment.tz("Asia/Kolkata").endOf('day')
  ];
  const [dateFilters, setDateFilters] = useState<any>({
    from: moment.tz(DEFAULT_DATE_RANGE[0], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").startOf('day').unix(),//DEFAULT_DATE_RANGE[0].unix(),
    to: moment.tz(DEFAULT_DATE_RANGE[1], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").endOf('day').unix(), //DEFAULT_DATE_RANGE[1].unix(),
  });
  // console.log("dateFiltersdateFilters1", dateFilters)

  const [openCalendar, setOpenCalendar] = useState<boolean>(false);
  const [selectedDateRanges, setSelectedDateRanges] =
    useState<any>(DEFAULT_DATE_RANGE);

  const onDateChange = (dates: any, dateStrings: any) => {
    setDepartmentFilterBy("")
    setTestName("");
    setPatientName("")
    setSelectedDateRanges(dates);
    if (!dates) {
      setOpenCalendar(false);
      setDateFilters({});
    }
  };
  const onDaterangeCancel = () => {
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
      const dateFilters = {
        from: moment.unix(dates[0] / 1000).tz('Asia/Kolkata').startOf('day').unix(),
        to: moment.unix(dates[1] / 1000).tz('Asia/Kolkata').endOf('day').unix(),
      };
      setDateFilters(dateFilters);
    } else {
      setDateFilters({});
    }
    setOpenCalendar(false);
  };
  const [openModal, setOpenModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [postPerPage, setPostPerPage] = useState<number>(10);
  const [disablePrevious, setDisablePrevious] = useState(false);
  const [disableNext, setDisableNext] = useState(false);
  const [radiologyData, setRadiologyData] = useState([]);
  const [radiologyDataByFilter, setRadiologyDataByFilter] = useState([]);
  const [totalOrderscount, setTotalOrderCount] = useState(0);
  const [patientName, setPatientName] = useState("");
  const [labNumber, setLabNumber] = useState("");
  const [selectedItem, setSelectedItem] = useState<any>([]);
  const [testName, setTestName] = useState("");
  const [departmentFilterBy, setDepartmentFilterBy] = useState("");
  const [uniqueDepartments, setUniqueDepartments] = useState([]);
  const [uniqueTestName, setUniqueTestName] = useState([]);

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const currentPost = paginateIndex(currentPage, postPerPage, radiologyData);
  const paginate = (pageNumber: number) => {
    setCurrentPage(pageNumber),
      setDisablePrevious(false),
      setDisableNext(false),
      pageNumber * postPerPage >= totalOrderscount
        ? setDisableNext(true)
        : setDisableNext(false),
      pageNumber <= 1 ? setDisablePrevious(true) : setDisablePrevious(false);
  };

  let indexOfLastPost = currentPage * postPerPage;
  let indexOfFirstPost = indexOfLastPost - postPerPage;
  let currentPostInPage = radiologyDataByFilter?.slice(
    indexOfFirstPost,
    indexOfLastPost
  );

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

  const clearFilter = () => {
    setPatientName(() => "");
    setLabNumber(() => "");
    setDepartmentFilterBy(() => "");
    setTestName(() => "")
    setRadiologyDataByFilter(() => []);
    setDateFilters(
      {
        from: DEFAULT_DATE_RANGE[0].unix(),
        to: DEFAULT_DATE_RANGE[1].unix(),
      }
    )
    setSelectedDateRanges(
      DEFAULT_DATE_RANGE
    );
  };

  useEffect(() => {
    getDiagnosisItems();
  }, [loggedInUser, dateFilters]);

  const getDiagnosisItems = async () => {
    setOpenModal(() => true);
    let filters: any = {};
    filters["facilityId"] =
      loggedInUser?.decodedTokenInfo?.facility?.facilityId;
    // filters["serviceType"] = ahllServiceTypes.AHLL_RADIOLOGY_CONSULTATION;
    // filters[]
    if (dateFilters.from) {
      Object.assign(filters, dateFilters);
    }

    const getCollection = await radiologyService.radiologyTests(filters);
    // console.log(getCollection?.data?.data, "radiologyData");
    setRadiologyDataByFilter(getCollection?.data?.data);
    setRadiologyData(getCollection?.data?.data);
    let uniqueDepartmentsName = [...new Set(getCollection?.data?.data?.map(department => department?.departmentInfo?.departmentName))];
    setUniqueDepartments(() => uniqueDepartmentsName)
    setOpenModal(() => false);
    // let uniqueTestNameList = [...new Set(getCollection?.data?.data?.map(department => department?.testName))];
    // setUniqueTestName(() => uniqueTestNameList)
  };



  const routeToRadiology = (reportId: any) => {
    // router.query.reportId = reportId;
    router.push(`./radiology?reportId=${reportId}&isRequired=${isPacs}`);
  };


  const FilterByTestName = (e) => {
    setTestName(() => e.target.value);
    AllFilters(departmentFilterBy, e.target.value, patientName);
  }
  const FilterByDepartment = (e) => {
    setDepartmentFilterBy(() => e.target.value);

    const uniqueTestNames = [];

    // Iterate through each object in the 'data' array
    radiologyData?.forEach(item => {
      if (item.departmentInfo.departmentName === e.target.value && !uniqueTestNames.includes(item.testName)) {
        uniqueTestNames.push(item.testName);
      }
    });

    setUniqueTestName(() => uniqueTestNames);
    AllFilters(e.target.value, testName, patientName);
  }


  const FilterByCommon = (e) => {
    let SerchValue = e.target.value.split(' ').map(word => word.trim()).join(' ');
    setPatientName(() => SerchValue);
    AllFilters(departmentFilterBy, testName, SerchValue);
  }
  const AllFilters = (departmentFilterBy, testName, filterByCommon) => {
    let tempOrdersArray = [...radiologyData]
    let result: any = tempOrdersArray;
    if (departmentFilterBy !== "none" && departmentFilterBy !== '') {
      tempOrdersArray = tempOrdersArray?.filter((objItem: any) => objItem?.departmentInfo?.departmentName === departmentFilterBy);
      result = tempOrdersArray;
      // console.log("tempOrdersArraytempOrdersArray", tempOrdersArray)
    }
    if ((testName !== "none" && testName !== '') && departmentFilterBy) {
      tempOrdersArray = tempOrdersArray?.filter((objItem: any) => objItem?.testName === testName && objItem?.departmentInfo?.departmentName === departmentFilterBy);
      result = tempOrdersArray;
      // console.log("tempOrdersArraytempOrdersArray22222", tempOrdersArray)
    }
    // console.log(tempOrdersArray, "filterByCommon")
    if (filterByCommon && filterByCommon !== '') {
      var regex = /^[0-9]*$/;
      let isValid = regex.test(filterByCommon);
      if (isValid) {
        tempOrdersArray = tempOrdersArray?.filter((objItem: any) => Number(objItem?.customerInfo?.phone) === Number(filterByCommon));
        result = tempOrdersArray;
      }
      else {
        regex = /^[a-zA-Z ]*$/;
        isValid = regex.test(filterByCommon);
        // alert(filterByCommon)
        if (isValid) {
          if (tempOrdersArray?.length > 0) {
            result = tempOrdersArray?.filter((objItem: any) => {
              return objItem?.customerInfo?.fullName?.toLowerCase().includes(filterByCommon.toLowerCase())
            });
          }
        }
        else {
          tempOrdersArray = tempOrdersArray?.filter((objItem: any) => objItem?.orderInfo?.visitDisplayId?.toLowerCase() === filterByCommon?.toLowerCase() || objItem?.orderInfo?.orderDisplayId === filterByCommon || objItem?.orderInfo?.orderBillId?.toLowerCase() === filterByCommon?.toLowerCase() || objItem?.customerInfo?.appUserDisplayId?.toLowerCase() === filterByCommon?.toLowerCase());
          result = tempOrdersArray;
        }
      }
    }
    // console.log(result, departmentFilterBy, testName, filterByCommon, tempOrdersArray, "AllFilters123");
    paginate(1);
    setRadiologyDataByFilter(
      () => result);

  }


  return (
    <div className="p-1 pt-1 bg-background">
      <Model onClose={() => setOpenModal(false)} show={openModal} />
      <div className=" p-1 pt-1 bg-surface ">
        <h1 className="py-2 pb-2 pt-0 text-xl bg-surface">
          Radiology Dashboard
        </h1>
        <div className="flex">
          <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Filter By Date
            </label>
            <RangePicker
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
              disabledDate={(current) =>
                current.isAfter(moment())
              }
              open={openCalendar}
              onChange={onDateChange}
              onOpenChange={(value: boolean) => {
                // console.log({ value });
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


          <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
            <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
              Filter By Department
            </label>
            <select
              onChange={(e) => FilterByDepartment(e)}
              className="max-w-sm h-10 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
              value={departmentFilterBy}
            >
              <option value={"none"}>Select All</option>
              {uniqueDepartments?.map(department => (
                <option key={department} value={department}>
                  {department}
                </option>
              ))}

            </select>
          </div>
          <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
            <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
              Filter By TestName
            </label>
            <select

              onChange={(e) => FilterByTestName(e)}
              className="max-w-sm h-10 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
              value={testName}
            >
              <option value="none">Select All</option>
              {uniqueTestName?.map(testName => (
                <option key={testName} value={testName}>
                  {testName}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
            <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
              Filter By Customer
            </label>
            <input
              placeholder="Name/PhoneNo/VisitId/BillNo"
              value={patientName}
              className="max-w-sm w-52 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
              onChange={(e) => FilterByCommon(e)}
              type="text"
            />
          </div>

          <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">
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
        {radiologyDataByFilter?.length >= 10 ? (
          <div className="items-end ">
            <Pagination
              postPerPage={postPerPage}
              totalPosts={radiologyDataByFilter?.length}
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
      <div className="-my-2 sm:-mx-6 lg:-mx-8 pb-12">
        <div className="py-2 align-middle sm:px-6 lg:px-8">
          <div className="g:h-[48rem] overflow-x-scroll overflow-y-scroll border-b  border-gray-200 sm:rounded-lg shadow-lg">
            <table className="w-full p-2 m-1 divide-gray-200">
              <thead className="w-full bg-gray-100">
                <tr className="">
                  {/* <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Select
                  </th> */}
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    S.No
                  </th>

                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Visit Id
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Bill No
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    UHID
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Patient Name
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Test Name
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Referral Name
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Status
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="bg-onPrimary divide-y divide-gray-200">
                {loading && (
                  <tr>
                    <td>
                      <Loader />
                    </td>
                  </tr>
                )}

                {currentPostInPage?.length ?
                  currentPostInPage?.map((item: any, idx: any) => (
                    <tr key={idx}>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {(currentPage - 1) * postPerPage + (idx + 1)}
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item?.orderInfo?.visitDisplayId}
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item?.orderInfo?.orderBillId}
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item?.customerInfo?.appUserDisplayId}
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item?.customerInfo?.fullName}
                      </td>

                      <td className="text-left px-6 py-4 break-words w-96 text-sm text-gray-500">
                        {item?.testName}
                      </td>
                      <td className="text-left px-6 py-4 break-words w-96 text-sm text-gray-500">
                        {item?.referralInfo?.referralName || "--"}
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <span
                          className={
                            item?.status === RadiologyStatus.PENDING
                              ? "bg-green-100 text-green-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize"
                              : item?.status === RadiologyStatus.REPORT_CANCELLED || item?.status === RadiologyStatus.CANCEL
                                ? "bg-red-100 text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                                : item?.status === RadiologyStatus.PATIENT_ARRIVED
                                  ? "bg-yellow-100 text-yellow-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-yellow-200 dark:text-yellow-900 capitalize"
                                  : item?.status === RadiologyStatus.REPORT_DRAFTED
                                    ? "bg-blue-100 text-blue-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize"
                                    : item?.status ===
                                      RadiologyStatus.REPORT_SIGNED_OFF
                                      ? "bg-green-200 text-green-900 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize"
                                      : item?.status ===
                                        RadiologyStatus.REPORT_REVERTED_FOR_ADDENDUM ||
                                        item?.status ===
                                        RadiologyStatus.REPORT_REVERTED_FOR_AMENDMENT
                                        ? "bg-red-100 text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                                        : "bg-purple-100 text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
                          }
                        >
                          {item?.status === RadiologyStatus?.CANCEL ? RadiologyStatus?.REPORT_CANCELLED : item?.status}
                        </span>
                        {/* {item?.status} */}
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {
                          isPacs === false ? <div className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible ">
                            <button
                              onClick={() => routeToRadiology(item?.reportId)}
                              className="text-primary-600 hover:text-primary-900 transition duration-10 ease-in-out"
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
                            </button>
                          </div> :
                            <div className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible ">
                              <button
                                onClick={() => routeToRadiology(item?.reportId)}
                                className="text-primary-600 hover:text-primary-900 transition duration-10 ease-in-out"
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
                              </button>
                            </div>
                        }

                      </td>
                    </tr>
                  ))
                  :
                  <div className="items-center justify-between">
                    <h2 className="px-6 py-4 text-sm font-medium text-500 text-center">
                      No Data Found
                    </h2>
                  </div>}
              </tbody>
            </table>
          </div>
          {/* <div className="px-4 py-2">
            <button
              onClick={() => patientArrivedUpdate()}
              className="float inline-flex items-center mx-4 px-4 py-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              Patient Arrived
            </button>
          </div> */}
        </div>
      </div>
    </div>
  );
}

export default RadilogyDashboard;
