import React from "react";
import { useState } from "react";
import Fuse from "fuse.js";
import Pagination from "../Billing/Pagination";
import "antd/dist/antd.css";
import { DatePicker, Button } from "antd";
import moment from "moment";
import { useEffect } from "react";
import { filter } from "rxjs";
import phleboservice from "../../services/phlebo.service";
import 'moment-timezone';

const { RangePicker } = DatePicker;

function PaginationAndFilter({
  getOrders,
  setGetOrders,
  orderDataByFilter,
  setLoading,
  setOrderDataByFilter,
  currentPage,
  setCurrentPage,
  postPerPage,
  searchKeys,
  //   labSampleCollection,
  filterStatus,
}: any) {
  const DEFAULT_DATE_RANGE: any = [
    moment.tz("Asia/Kolkata").startOf('day'),
    moment.tz("Asia/Kolkata").endOf('day')
    // moment().startOf("day"),
    // moment().endOf("day"),
  ];

  const [patientName, setPatientName] = useState("");
  const [disablePrevious, setDisablePrevious] = useState(false);
  const [disableNext, setDisableNext] = useState(false);
  const [openCalendar, setOpenCalendar] = useState<boolean>(false);
  const [departmentFilterBy, setDepartmentFilterBy] = useState("");
  const [totalNoOfTest, setTotalNoOfTest] = useState(0);
  const [uniqueDepartments, setUniqueDepartments] = useState([]);
  const [uniqueTestName, setUniqueTestName] = useState([]);
  const [testName, setTestName] = useState("");

  let filter: any = {};

  const [dateFilters, setDateFilters] = useState<any>({
    from: moment.tz(DEFAULT_DATE_RANGE[0], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").startOf('day').unix(),//DEFAULT_DATE_RANGE[0].unix(),
    to: moment.tz(DEFAULT_DATE_RANGE[1], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").endOf('day').unix(), //DEFAULT_DATE_RANGE[1].unix(),
  });
  const [selectedDateRanges, setSelectedDateRanges] =
    useState<any>(DEFAULT_DATE_RANGE);

  // console.log(dateFilters, { startDate: moment.tz("Asia/Kolkata").startOf('day').unix(), endDate: moment.tz("Asia/Kolkata").endOf('day').unix() }, "PaginationAndFilter")

  const keys = [
    "customerInfo.fullName",
    "customerInfo.phone",
    "customerInfo.email",
    "orderInfo.orderBillId",
    "orderInfo.visitDisplayId",
  ];

  const [storeAllData, setAllStoreData] = useState<any>();


  const labSampleCollection = async (filter: any) => {
    setGetOrders(() => []);
    setOrderDataByFilter(() => []);
    const objSampleObject: any = [];
    setLoading(true);
    //.add(5, 'hours').add(30, 'minutes').unix()
    filter.from = moment.unix(filter?.from).unix() //.add(5, 'hours').add(30, 'minutes').unix();
    filter.to = moment.unix(filter?.to).unix()//.add(5, 'hours').add(30, 'minutes').unix();

    const labSampleCollection: any = await phleboservice.labSampleCollection(
      filter
    );
    labSampleCollection?.data?.sampleCollectionItems?.map((items: any) => {
      // console.log(items, "schema")
      if (
        objSampleObject?.filter(
          (objsample: any) => objsample?.orderId === items?.orderInfo?.orderId
        )?.length > 0
      ) {
        let testCount = objSampleObject?.filter(
          (objsample: any) => objsample?.orderId === items?.orderInfo?.orderId
        );
        testCount[0].noOfTests = testCount[0].noOfTests + 1;
        setTotalNoOfTest(() => testCount[0].noOfTests)
      } else {
        let orderSchema = {
          orderBillId: items?.orderInfo?.orderBillId,
          visitDisplayId: items?.orderInfo?.visitDisplayId,
          orderId: items?.orderInfo?.orderId,
          orderDisplayId: items?.orderInfo?.orderDisplayId,
          customerName: items?.customerInfo?.fullName,
          mobileNo: items?.customerInfo?.phone,
          noOfTests: 1,
          createdAt: items?.orderInfo?.orderClosedAt > 0 ? items?.orderInfo?.orderClosedAt : items?.createdAt,
          uhid: items?.customerInfo?.appUserDisplayId,
          age: items?.customerInfo?.appUserInfo?.ageYear,
          collectedAt: items?.collectedAt,
          sampleId: items?.sampleId
        };
        objSampleObject.push({ ...orderSchema });
        // console.log(objSampleObject, "objSampleObjectobjSampleObject");
      }
    });
    // console.log(filter, labSampleCollection?.data?.sampleCollectionItems, "labSampleCollectionlabSampleCollection")
    setGetOrders(objSampleObject);
    setAllStoreData(labSampleCollection?.data?.sampleCollectionItems)
    setOrderDataByFilter(objSampleObject);
    let uniqueDepartmentsName: any
    if (labSampleCollection?.data?.sampleCollectionItems) {
      uniqueDepartmentsName = [...new Set(labSampleCollection?.data?.sampleCollectionItems?.map((department: any) => department?.department))];
      setUniqueDepartments(() => uniqueDepartmentsName);
    } else {
      setUniqueDepartments([]); // Set to an empty array if sampleCollectionItems is undefined or null
    }
    // console.log(uniqueDepartmentsName, "uniqueDepartmentsName");
    setLoading(false);
  };

  const onDateChange = (dates: any, dateStrings: any) => {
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

  // dates -> [Moment, Moment],  dateStrings: [string, string]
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

  const AllFilters = (departmentFilterBy: any, testName: any, filterByCommon: any) => {
    let tempOrdersArray = [...storeAllData]
    let result: any = tempOrdersArray;
    if (departmentFilterBy !== "none" && departmentFilterBy !== '') {
      tempOrdersArray = tempOrdersArray?.filter((objItem: any) => objItem?.department === departmentFilterBy);
      result = tempOrdersArray;
      // console.log("tempOrdersArraytempOrdersArray", tempOrdersArray)
    }
    if ((testName !== "none" && testName !== '')) {
      tempOrdersArray = tempOrdersArray?.filter((objItem: any) => objItem?.testName === testName);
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
    const objSampleObject: any = [];
    result?.map((items: any) => {
      // console.log(items, "schema")
      if (
        objSampleObject?.filter(
          (objsample: any) => objsample?.orderId === items?.orderInfo?.orderId
        )?.length > 0
      ) {
        let testCount = objSampleObject?.filter(
          (objsample: any) => objsample?.orderId === items?.orderInfo?.orderId
        );
        testCount[0].noOfTests = testCount[0].noOfTests + 1;
        setTotalNoOfTest(() => testCount[0].noOfTests)
      } else {
        let orderSchema = {
          orderBillId: items?.orderInfo?.orderBillId,
          visitDisplayId: items?.orderInfo?.visitDisplayId,
          orderId: items?.orderInfo?.orderId,
          orderDisplayId: items?.orderInfo?.orderDisplayId,
          customerName: items?.customerInfo?.fullName,
          mobileNo: items?.customerInfo?.phone,
          noOfTests: 1,
          createdAt: items?.orderInfo?.orderClosedAt,
          uhid: items?.customerInfo?.appUserDisplayId,
          age: items?.customerInfo?.appUserInfo?.ageYear,
          collectedAt: items?.collectedAt,
          sampleId: items?.sampleId
        };
        objSampleObject.push({ ...orderSchema });
        // console.log(objSampleObject, "objSampleObjectobjSampleObject");
      }
    });
    setOrderDataByFilter(
      () => objSampleObject);

  }

  const filterOrderByName = async (e: any) => {
    let SerchValue = e.target.value.split(' ').map((word: any) => word.trim()).join(' ');
    setPatientName(() => SerchValue);
    AllFilters(departmentFilterBy, testName, SerchValue);

    // let SerchValue = e.target.value.split(' ').map((word: any) => word.trim()).join(' ');
    // let tempOrdersArray: any = [...storeAllData];
    // console.log(e.target.value, e.target.value?.length, storeAllData, "FilterOrderByCustomer");

    // if (SerchValue?.length > 0) {

    //   const labSampleId: any = await phleboservice.labSampleId(
    //     SerchValue
    //   );
    //   console.log("labSampleIdlabSampleIdlabSampleId-123", labSampleId)
    //   if (labSampleId?.data?.sampleCollectionItems?.length > 0) {
    //     tempOrdersArray = [{
    //       orderBillId: labSampleId?.data?.sampleCollectionItems?.[0]?.orderInfo?.orderBillId,
    //       visitDisplayId: labSampleId?.data?.sampleCollectionItems?.[0]?.orderInfo?.visitDisplayId,
    //       orderId: labSampleId?.data?.sampleCollectionItems?.[0]?.orderInfo?.orderId,
    //       orderDisplayId: labSampleId?.data?.sampleCollectionItems?.[0]?.orderInfo?.orderDisplayId,
    //       customerName: labSampleId?.data?.sampleCollectionItems?.[0]?.customerInfo?.fullName,
    //       mobileNo: labSampleId?.data?.sampleCollectionItems?.[0]?.customerInfo?.phone,
    //       noOfTests: totalNoOfTest,
    //       createdAt: labSampleId?.data?.sampleCollectionItems?.[0]?.orderInfo?.orderClosedAt,
    //       uhid: labSampleId?.data?.sampleCollectionItems?.[0]?.customerInfo?.appUserDisplayId,
    //       age: labSampleId?.data?.sampleCollectionItems?.[0]?.customerInfo?.appUserInfo?.ageYear,
    //       collectedAt: labSampleId?.data?.sampleCollectionItems?.[0]?.collectedAt,
    //       sampleId: labSampleId?.data?.sampleCollectionItems?.[0]?.sampleId
    //     }];
    //     console.log("labSampleIdlabSampleIdlabSampleId", tempOrdersArray, labSampleId)
    //     console.log(tempOrdersArray, "tempOrdersArray");
    //     tempOrdersArray = tempOrdersArray?.filter((order: any) => order?.orderBillId === labSampleId?.data?.sampleCollectionItems?.[0]?.orderInfo?.orderBillId)

    //   } else {
    //     tempOrdersArray = tempOrdersArray?.filter((order: any) =>
    //       order?.uhid?.toLowerCase().trim().includes(SerchValue?.toLowerCase()) ||
    //       order?.customerName?.toLowerCase().trim().includes(SerchValue?.toLowerCase()) ||
    //       order?.mobileNo?.toLowerCase().includes(SerchValue?.toLowerCase()) ||
    //       order?.orderDisplayId?.toString().includes(SerchValue) ||
    //       order?.orderBillId?.toLowerCase().includes(SerchValue?.toLowerCase()) ||
    //       order?.visitDisplayId?.toLowerCase().includes(SerchValue?.toLowerCase()))
    //   }
    //   console.log("tempOrdersArraytempOrdersArraytempOrdersArray", tempOrdersArray)
    // }

    // paginate(1);

    // setPatientName(() => SerchValue);
    // setOrderDataByFilter(() => tempOrdersArray);

  };

  // const filterOrderByName = (e: any) => {
  //   // let filterSearchKeys = [
  //   //   "customerName",
  //   //   "mobileNo",
  //   //   "uhid",
  //   //   "orderDisplayId",
  //   //   "visitDisplayId",
  //   //   "orderBillId"

  //   // ];
  //   // setPatientName(e.target.value);
  //   // const usingFuse = new Fuse(getOrders, {
  //   //   // useExtendedSearch: true,
  //   //   keys: filterSearchKeys,
  //   // });

  //   // const result: any = usingFuse
  //   //   .search(`^${e.target.value}`)
  //   //   .map((search) => search.item);
  //   // setOrderDataByFilter(
  //   //   result.length ? result : getOrders.length ? getOrders : null
  //   // );
  //   // setGetOrders(result.length ? result : getOrders.length ? getOrders : null)

  // };


  const FilterByDepartment = (e: any) => {
    setDepartmentFilterBy(() => e.target.value);
    setTestName(() => 'none');
    const uniqueTestNames: any = [];
    // alert(e.target.value);
    if (e.target.value === 'none') {
      storeAllData?.forEach((item: any) => {
        if (!uniqueTestNames.includes(item?.testName)) {
          uniqueTestNames.push(item?.testName);
        }
      });
    } else {
      storeAllData?.forEach((item: any) => {
        if (item?.department === e.target.value && !uniqueTestNames.includes(item?.testName)) {
          uniqueTestNames.push(item?.testName);
        }
      });
    }
    setUniqueTestName(() => uniqueTestNames);
    AllFilters(e.target.value, 'none', patientName);
  }
  // console.log(uniqueTestName, "uniqueTestNameuniqueTestName")
  const FilterByTestName = (e: any) => {
    setTestName(() => e.target.value);
    AllFilters(departmentFilterBy, e.target.value, patientName);
  }

  const clearFilter = () => {
    setDateFilters({
      from: DEFAULT_DATE_RANGE[0].unix(),
      to: DEFAULT_DATE_RANGE[1].unix(),
    });
    setSelectedDateRanges(DEFAULT_DATE_RANGE);
    setOrderDataByFilter(getOrders);
    setPatientName("");
    setDepartmentFilterBy(() => "");
    setCurrentPage(1);
  };

  useEffect(() => {
    filter["from"] = dateFilters?.from;
    filter["to"] = dateFilters?.to;
    filter["status"] = filterStatus;
    labSampleCollection(filter);
  }, [dateFilters]);

  const paginate = (pageNumber: number) => {
    setCurrentPage(pageNumber),
      setDisablePrevious(false),
      setDisableNext(false),
      pageNumber * postPerPage >= orderDataByFilter.length
        ? setDisableNext(true)
        : setDisableNext(false),
      pageNumber <= 1 ? setDisablePrevious(true) : setDisablePrevious(false);
  };

  return (
    <div>
      <div className="p-4 pt-8 bg-surface pb-4">
        <div className="flex">
          <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Filter By Date
            </label>
            <RangePicker
              className="datepicker relative form-floating mb-3 xl:w-64 flex h-10"
              ranges={{
                Today: [moment.tz("Asia/Kolkata").startOf('day'),
                moment.tz("Asia/Kolkata").endOf('day')],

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
              disabledDate={(current) => current.isAfter(moment())}
              onChange={onDateChange}
              onOpenChange={(value: boolean) => {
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
              Filter By
            </label>
            <input
              placeholder="Name/PhoneNo/SampleID/OrderID/Test Name/Department"
              value={patientName}
              className="w-full max-w-lg focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500 shadow-sm sm:text-sm border-gray-300 rounded-md"
              onChange={(e) => filterOrderByName(e)}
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
      <div className="items-end mt-3 mb-3 ">
        <Pagination
          postPerPage={postPerPage}
          totalPosts={orderDataByFilter?.length}
          paginate={paginate}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          disablePrevious={disablePrevious}
          setDisablePrevious={setDisablePrevious}
          disableNext={disableNext}
          setDisableNext={setDisableNext}
        />
      </div>
    </div>
  );
}

export default PaginationAndFilter;
