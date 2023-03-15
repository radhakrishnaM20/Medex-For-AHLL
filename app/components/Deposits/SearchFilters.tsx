import React from "react";
import { useState } from "react";
import Fuse from "fuse.js";
import Pagination from "../Billing/Pagination";
import { DatePicker, Button } from "antd";

const { RangePicker } = DatePicker;
const moment = require("moment");

function SearchFilters({
  getOrders,
  setOrderDataByFilter,
  orderDataByFilter,
  currentPage,
  setCurrentPage,
  postPerPage,
  searchKeys,
}: any) {
  const [patientName, setPatientName] = useState("");
  const [disablePrevious, setDisablePrevious] = useState(false);
  const [disableNext, setDisableNext] = useState(false);
  const DEFAULT_DATE_RANGE: any = [
    moment().subtract(0, "d").startOf("day"),
    moment().endOf("day"),
  ];
  const [dateFilters, setDateFilters] = useState<any>({
    from: DEFAULT_DATE_RANGE[0].unix(),
    to: DEFAULT_DATE_RANGE[1].unix(),
  });
  const [selectedDateRanges, setSelectedDateRanges] =
    useState<any>(DEFAULT_DATE_RANGE);
  const [openCalendar, setOpenCalendar] = useState<boolean>(false);

  const onDateChange = (dates: any, dateStrings: any) => {
    setSelectedDateRanges(dates);
    // remove filter and close calendar if there were no dates selected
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
    setPatientName(e.target.value);
    const usingFuse = new Fuse(getOrders, {
      keys: searchKeys,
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

            <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
              <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                Filter By Status
              </label>
              <select
                // onChange={(e) => filterOrderByStatus(e)}
                className="max-w-sm h-10 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                // value={orderStatus}
              >
                {" "}
                <option value="none">Select All</option>
                <option value="open">Open</option>
                <option value="pending">Pending</option>
                <option value="Cancellation_In_Progress">
                  Pending Cancellation 
                </option>
                <option value="emi_approval_in_progress">
                  EMI Approval
                </option>
                <option value="Cancellation_Request_Rejected">
                 Cancellation Rejected
                </option>
                <option value="Discount_In_Progress">
                Discount Pending
                </option>
                <option value="Value_Transfer_In_Progress">
                Value Transfer Pending
                </option>
                <option value="Cancellation_Request_Rejected">
                 Cancellation Rejected
                </option>
                <option value="cancelled">Cancelled</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-4">
              <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                Filter By User
              </label>
              <input
                placeholder="UHID/Bill No/Visit Id/Mobile No/Patient Name"
                value={patientName}
                className="max-w-sm w-80 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                onChange={(e) => filterOrderByName(e)}
                type="text"
              />
            </div>

            <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">
              {/* <label className="block text-gray-700 text-sm font-bold mb-2">Reset Filters</label> */}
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
          {orderDataByFilter?.length >= 10 ? (
            <div className="items-end ">
              <Pagination
                postPerPage={postPerPage}
                totalPosts={orderDataByFilter.length}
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
    </div>
    // <div>
    //   <div className="flex bg-surface justify-between  p-4">
    //     <div className="flex justify-start">
    //       <div className="sm:mt-0 sm:col-span-1 sm:pr-5 font-bold">
    //         Filter By
    //         <input
    //           placeholder="Name/PhoneNo/Email"
    //           value={patientName}
    //           className="w-48 ml-3 focus:ring-indigo-500 cursor-pointer h-10 focus:border-indigo-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
    //           onChange={(e) => filterOrderByName(e)}
    //           type="text"
    //         />
    //       </div>
    //       <div>
    //         <button
    //           onClick={clearFilter}
    //           className="bg-transparent hover:bg-blue-500 text-blue-700 font-normal hover:text-white py-1 px-4 border border-blue-500 hover:border-transparent rounded mt-1 ml-3"
    //         >
    //           Clear
    //         </button>
    //       </div>
    //     </div>

    //     <div className="">
    //       <Pagination
    //         postPerPage={postPerPage}
    //         totalPosts={getOrders.length}
    //         paginate={paginate}
    //         currentPage={currentPage}
    //         setCurrentPage={setCurrentPage}
    //         disablePrevious={disablePrevious}
    //         setDisablePrevious={setDisablePrevious}
    //         disableNext={disableNext}
    //         setDisableNext={setDisableNext}
    //       />
    //     </div>
    //   </div>
    // </div>
  );
}

export default SearchFilters;
