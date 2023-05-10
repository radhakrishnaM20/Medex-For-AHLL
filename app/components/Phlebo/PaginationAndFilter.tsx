import React from "react";
import { useState } from "react";
import Fuse from "fuse.js";
import Pagination from "../Billing/Pagination";
import "antd/dist/antd.css";
import { DatePicker, Button } from "antd";
import moment from "moment";
import { useEffect } from "react";
import { filter } from "rxjs";

const { RangePicker } = DatePicker;

function PaginationAndFilter({
  getOrders,
  orderDataByFilter,
  setOrderDataByFilter,
  currentPage,
  setCurrentPage,
  postPerPage,
  searchKeys,
  labSampleCollection,
  filterStatus,
}: any) {
  const DEFAULT_DATE_RANGE: any = [
    moment().startOf("day"),
    moment().endOf("day"),
  ];


  const [patientName, setPatientName] = useState("");
  const [disablePrevious, setDisablePrevious] = useState(false);
  const [disableNext, setDisableNext] = useState(false);
  const [openCalendar, setOpenCalendar] = useState<boolean>(false);
  let filter: any = {};

  const [dateFilters, setDateFilters] = useState<any>({
    from: DEFAULT_DATE_RANGE[0].unix(),
    to: DEFAULT_DATE_RANGE[1].unix(),
  });
  const [selectedDateRanges, setSelectedDateRanges] =
    useState<any>(DEFAULT_DATE_RANGE);

  const keys = [
    "customerInfo.fullName",
    "customerInfo.phone",
    "customerInfo.email",
  ];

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

  // dates -> [Moment, Moment],  dateStrings: [string, string]
  const addDateFilter = () => {
    const dates = selectedDateRanges;
    if (dates && dates.length === 2) {
      // console.log({from : dates[0].startOf("day"), to: dates[1].endOf("day")})
      const dateFilters = {
        from: dates[0].startOf("day").unix(),
        to: dates[1].endOf("day").unix(),
      };
      setDateFilters(dateFilters);
    } else {
      console.log("Daterange filter removed");
      setDateFilters({});
    }
    setOpenCalendar(false);
  };

  const filterOrderByName = (e: any) => {
    let filterSearchKeys = keys;
    if (searchKeys?.length) {
      filterSearchKeys = searchKeys;
    }
    setPatientName(e.target.value);
    const usingFuse = new Fuse(getOrders, {
      keys: filterSearchKeys,
      includeScore: false,
    });
    let result: any = usingFuse
      .search(`^${e.target.value}`)
      .map((search) => search.item);
    setOrderDataByFilter(
      result.length ? result : getOrders.length ? getOrders : null
    );
  };

  const clearFilter = () => {
    console.log(getOrders, "getOrdersgetOrders33")
    setOrderDataByFilter(getOrders);
    setPatientName("");
    // setCurrentPage(1);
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
      pageNumber * postPerPage >= getOrders.length
        ? setDisableNext(true)
        : setDisableNext(false),
      pageNumber <= 1 ? setDisablePrevious(true) : setDisablePrevious(false);
  };

  return (
    <div>
      <div className="flex bg-surface justify-between  p-4">
        <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
          <label className="block ml-1 text-gray-700 text-sm font-bold mb-2">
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
            disabledDate={(current) =>
              current.isAfter(moment().subtract(1, "day"))
            }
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
        <div className="flex">
          <div className="sm:mt-0 sm:col-span-1 sm:pr-5 font-bold">
          <label className="block ml-4 text-gray-700 text-sm font-bold mb-2">
            Filter By 
          </label>
            <input
              placeholder="Name/PhoneNo/Email"
              value={patientName}
              className="w-48 ml-3 focus:ring-indigo-500 cursor-pointer h-10 focus:border-indigo-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
              onChange={(e) => filterOrderByName(e)}
              type="text"
            />
          </div>
          <div>
            <button
              onClick={clearFilter}
              className="bg-transparent hover:bg-blue-500 text-blue-700 mt-8 font-normal hover:text-white py-1 px-4 border border-blue-500 hover:border-transparent rounded mt-1 ml-3"
            >
              Reset Filters
            </button>
          </div>
        </div>

        <div className="mt-8">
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
      </div>
    </div>
  );
}

export default PaginationAndFilter;
