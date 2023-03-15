import React from "react";
import { useState } from "react";
import Fuse from "fuse.js";
import Pagination from "../Billing/Pagination";
function SearchFilter({
  getOrders,
  orderDataByFilter,
  setOrderDataByFilter,
  currentPage,
  setCurrentPage,
  postPerPage,
  searchKeys,
}: any) {
  const [patientName, setPatientName] = useState("");
  const [disablePrevious, setDisablePrevious] = useState(false);
  const [disableNext, setDisableNext] = useState(false);
  const keys = [
    "customerInfo.fullName",
    "customerInfo.phone",
    "customerInfo.email",
  ];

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
      .search(e.target.value)
      .map((search) => search.item);
    setOrderDataByFilter(
      result.length ? result : getOrders.length ? getOrders : null
    );
  };

  const clearFilter = () => {
    setOrderDataByFilter(getOrders);
    setPatientName("");
    // setCurrentPage(1);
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
      <div className="flex bg-surface justify-between  p-4">
        <div className="flex justify-start">
          <div className="sm:mt-0 sm:col-span-1 sm:pr-5 font-bold">
            Filter By
            <input
              placeholder="Name/PhoneNo/Email/UHID/DepositId"
              value={patientName}
              className="w-80 ml-3 focus:ring-indigo-500 cursor-pointer h-10 focus:border-indigo-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
              onChange={(e) => filterOrderByName(e)}
              type="text"
            />
          </div>
          <div>
            <button
              onClick={clearFilter}
              className="bg-transparent hover:bg-blue-500 text-blue-700 font-normal hover:text-white py-1 px-4 border border-blue-500 hover:border-transparent rounded mt-1 ml-3"
            >
              Clear
            </button>
          </div>
        </div>

        {orderDataByFilter?.length > 10 ? (
          <div className="">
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
        ) : null}
      </div>
    </div>
  );
}

export default SearchFilter;
