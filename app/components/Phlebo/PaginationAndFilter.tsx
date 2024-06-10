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
  let filter: any = {};

  const [dateFilters, setDateFilters] = useState<any>({
    from: moment.tz(DEFAULT_DATE_RANGE[0], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").startOf('day').unix(),//DEFAULT_DATE_RANGE[0].unix(),
    to: moment.tz(DEFAULT_DATE_RANGE[1], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").endOf('day').unix(), //DEFAULT_DATE_RANGE[1].unix(),
  });
  const [selectedDateRanges, setSelectedDateRanges] =
    useState<any>(DEFAULT_DATE_RANGE);

    console.log(dateFilters,{ startDate: moment.tz("Asia/Kolkata").startOf('day').unix(), endDate: moment.tz("Asia/Kolkata").endOf('day').unix() }, "PaginationAndFilter")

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
    filter.from=moment.unix(filter?.from).add(5, 'hours').add(30, 'minutes').unix();
    filter.to=moment.unix(filter?.to).add(5, 'hours').add(30, 'minutes').unix();
    console.log(filter,"labSampleCollectionlabSampleCollection")
    const labSampleCollection: any = await phleboservice.labSampleCollection(
      filter
    );
    labSampleCollection?.data?.sampleCollectionItems?.map((items: any) => {
      console.log(items, "schema")
      if (
        objSampleObject?.filter(
          (objsample: any) => objsample?.orderId === items?.orderInfo?.orderId
        )?.length > 0
      ) {
        let testCount = objSampleObject?.filter(
          (objsample: any) => objsample?.orderId === items?.orderInfo?.orderId
        );
        testCount[0].noOfTests = testCount[0].noOfTests + 1;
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
        };
        objSampleObject.push({ ...orderSchema });
      }
    });
    setGetOrders(objSampleObject);
    setAllStoreData(objSampleObject)
    setOrderDataByFilter(objSampleObject);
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
        from: dates[0].startOf("day").unix(),
        to: dates[1].endOf("day").unix(),
      };
      setDateFilters(dateFilters);
    } else {
      setDateFilters({});
    }
    setOpenCalendar(false);
  };
  const filterOrderByName = (e: any) => {
    let SerchValue = e.target.value.trim()
    let tempOrdersArray = [...storeAllData];
    console.log(e.target.value, e.target.value?.length, storeAllData, "FilterOrderByCustomer");

    if (SerchValue?.length > 0) {
      console.log(tempOrdersArray, "tempOrdersArray");
      tempOrdersArray = tempOrdersArray?.filter((order: any) =>
        order?.uhid?.toLowerCase().trim().includes(SerchValue?.toLowerCase()) ||
        order?.customerName?.toLowerCase().trim().includes(SerchValue?.toLowerCase()) ||
        order?.mobileNo?.toLowerCase().includes(SerchValue?.toLowerCase()) ||
        order?.orderDisplayId?.toString().includes(SerchValue) ||
        order?.orderBillId?.toLowerCase().includes(SerchValue?.toLowerCase()) ||
        order?.visitDisplayId?.toLowerCase().includes(SerchValue?.toLowerCase())
      );
    }

    paginate(1);

    setPatientName(() => SerchValue);
    setOrderDataByFilter(() => tempOrdersArray);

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

  const clearFilter = () => {
    setDateFilters({
      from: DEFAULT_DATE_RANGE[0].unix(),
      to: DEFAULT_DATE_RANGE[1].unix(),
    });
    setSelectedDateRanges(DEFAULT_DATE_RANGE);
    setOrderDataByFilter(getOrders);
    setPatientName("");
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
                Today: [
                  moment().startOf("day").set({ hour: 0, minute: 0, second: 0 }),
                  moment().endOf("day").set({ hour: 23, minute: 59, second: 59 })
                ],
                "Last Week": [
                  moment().subtract(6, "days").startOf("day").set({ hour: 0, minute: 0, second: 0 }),
                  moment().endOf("day").set({ hour: 23, minute: 59, second: 59 })
                ],
                "This Month": [
                  moment().startOf("month").set({ hour: 0, minute: 0, second: 0 }),
                  moment().endOf("month").set({ hour: 23, minute: 59, second: 59 })
                ]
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

          <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-4">
            <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
              Filter By
            </label>
            <input
              placeholder="Name/PhoneNo/OrderID"
              value={patientName}
              className="max-w-sm w-52 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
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
