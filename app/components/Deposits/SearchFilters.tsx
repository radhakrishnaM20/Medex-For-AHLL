import React from "react";
import { useState } from "react";
import Fuse from "fuse.js";
import Pagination from "../Billing/Pagination";
import { DepositStatus } from "../../models/MedexOrder";
import { stat } from "fs/promises";
import { DatePicker, Button } from "antd";
import moment from "moment";
import { Combobox, Dialog, Transition } from "@headlessui/react";
import 'moment-timezone';


function SearchFilter({
  getOrders,
  orderDataByFilter,
  setOrderDataByFilter,
  currentPage,
  setCurrentPage,
  postPerPage,
  searchKeys,
}: any) {
  const { RangePicker } = DatePicker;
  const DEFAULT_DATE_RANGE: any = [
    moment.tz("Asia/Kolkata").startOf('day'),
    moment.tz("Asia/Kolkata").endOf('day')
  ];
  const [openCalendar, setOpenCalendar] = useState<boolean>(false);
  const [dateFilters, setDateFilters] = useState<any>({
    from: moment.tz(DEFAULT_DATE_RANGE[0], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").startOf('day').unix(),//DEFAULT_DATE_RANGE[0].unix(),
    to: moment.tz(DEFAULT_DATE_RANGE[1], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").endOf('day').unix(), //DEFAULT_DATE_RANGE[1].unix(),
  });
  console.log("dateFiltersdateFilters1",dateFilters)

  const [selectedDateRanges, setSelectedDateRanges] =
    useState<any>(DEFAULT_DATE_RANGE);
  const [patientName, setPatientName] = useState("");
  const [disablePrevious, setDisablePrevious] = useState(false);
  const [disableNext, setDisableNext] = useState(false);
  const [depositStatus, setDepositStatus] = useState('')
  const [depositeFilter, setDepositeFilter] = useState('')
  const [filterOrdersByStatus, setFilterOrderyByStatus] = useState([])
  const keys = [
    "customerInfo.fullName",
    "customerInfo.phone",
    "customerInfo.email",
  ];

  const filterOrderByName = (e: any) => {
    let tempOrdersArray = getOrders
    if (depositStatus.length && depositStatus !== 'Select All') {
      tempOrdersArray = filterOrdersByStatus
    }
    let filterSearchKeys = keys;
    if (searchKeys?.length) {
      filterSearchKeys = searchKeys;
    }
    setPatientName(e.target.value);

    const usingFuse = new Fuse(tempOrdersArray, {
      useExtendedSearch: true,
      keys: filterSearchKeys,
    });

    let result = usingFuse.search(`^${e.target.value}`).map((search) => search.item);
    paginate(1);
    setOrderDataByFilter(
      result.length ? result : getOrders.length ? getOrders : null
    );
  };



  // const filterOrderByName = (e: any) => {
  //   const usingFuse = new Fuse(getOrders, {
  //     keys: [
  //       "customerInfo.fullName",
  //       "customerInfo.phone",
  //       "customerInfo.email",
  //     ],
  //     includeScore: false,
  //   });
  //   let result = usingFuse
  //     .search(e.target.value)
  //     .map((search: any) => search?.item);

  //   setPatientName(e.target.value);
  //   // setOrderDataByFilter(
  //   //   result.length
  //   //     ? result
  //   //     : allDataFromStatus.length
  //   //     ? allDataFromStatus
  //   //     : storeAllData
  //   // );
  // };

  const clearFilter = () => {
    setOrderDataByFilter(getOrders);
    setDepositeFilter("")
    setPatientName("");
    setCurrentPage(1);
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

  const updateDataFromStatus = (status: any) => {
    setDepositeFilter(status)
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

  const onDateChange = (dates: any, dateStrings: any) => {
    console.log({ dates });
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
      // console.log({from : dates[0].startOf("day"), to: dates[1].endOf("day")})
      const dateFilters = {
        from: moment.unix(dates[0]).add(5, 'hours').add(30, 'minutes').unix(),//dates[0].startOf("day").unix(),
        to: moment.unix(dates[1]).add(5, 'hours').add(30, 'minutes').unix(),//dates[1].endOf("day").unix(),
      };
      setDateFilters(dateFilters);
    } else {
      setDateFilters({});
    }
    setOpenCalendar(false);
  };

  return (
    <div className="h-screen">

      <div className="p-4 pt-8 bg-surface">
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
              open={openCalendar}
              onChange={onDateChange}
              onOpenChange={(value: boolean) => {
                console.log({ value });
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
          <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-5">
            <label className="block text-gray-700 text-sm font-bold mb-2 pl-2">
              Filter By Status
            </label>
            <select
              className="max-w-sm ml-2 h-10 lg:w-48 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
              value={depositeFilter}
              onChange={(e) => updateDataFromStatus(e.target.value)}            >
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
                onChange={(e) => filterOrderByName(e)}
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
      <div className="mt-3">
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
        <br />
      </div>

    </div>
  );
}

export default SearchFilter;
