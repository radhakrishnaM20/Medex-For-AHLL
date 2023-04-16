import React from "react";
import { useState } from "react";
import Fuse from "fuse.js";
import Pagination from "../Billing/Pagination";
import { DepositStatus } from "../../models/MedexOrder";
import { stat } from "fs/promises";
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
  const [depositStatus,setDepositStatus]=useState('')
  const [depositeFilter,setDepositeFilter]=useState('')
  const [filterOrdersByStatus,setFilterOrderyByStatus]=useState([])
  const keys = [
    "customerInfo.fullName",
    "customerInfo.phone",
    "customerInfo.email",
  ];

console.log("getOrders-----------",getOrders)


  // const filterOrderByName = (e: any) => {
  //   console.log(e.target.value,'searching deposits')
  //   let tempOrdersArray=getOrders
  //   if(depositStatus.length && depositStatus!=='Select All'){
  //       tempOrdersArray=filterOrdersByStatus
  //   }
  //   let filterSearchKeys = keys;
  //   if (searchKeys?.length) {
  //     filterSearchKeys = searchKeys;
  //   }
  //   setPatientName(e.target.value);

  //   const usingFuse = new Fuse(tempOrdersArray, {
  //       useExtendedSearch: true,
  //       keys: filterSearchKeys,
  //     });

  //     let result = usingFuse.search(`^${e.target.value}`).map((search) => search.item);
  //     paginate(1);
  //     console.log(result,'result from fuse')
  //   setOrderDataByFilter(
  //     result.length ? result : getOrders.length ? getOrders : null
  //   );
  // };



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

const filterOrderByName =(e:any)=>{
let filterData =  getOrders.filter((item:any) => item?.depositStatus === patientName || item?.customerInfo?.fullName === depositeFilter);

}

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

  const updateDataFromStatus=(status:any)=>{
    setDepositeFilter(status)
    if(status=='Select All'){
        setOrderDataByFilter(getOrders)
    }
    let tempOrdersArray=getOrders
    if(patientName.length){
        tempOrdersArray=orderDataByFilter
    }
    setDepositStatus(status)
    let tempData=getOrders?.filter((order:any)=>order.depositStatus==status)

    setOrderDataByFilter(tempData)
    setFilterOrderyByStatus(tempData)
  }

  return (
    <div>
      <div className="flex bg-surface justify-between  p-4">
        <div className="flex justify-start">
          <div className="sm:mt-0 sm:col-span-1 sm:pr-5 font-bold">
            <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
              Filter By
            </label>
            <div>
              <input
                placeholder="Name/PhoneNo/Email/UHID/DepositId"
                value={patientName}
                className="w-80   focus:ring-indigo-500 cursor-pointer h-10 focus:border-indigo-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                onChange={(e) => filterOrderByName(e)}
                type="text"
              />
            </div>
          </div>
          <div className="sm:mt-0 sm:col-span-1 sm:pr-5 font-bold">
            <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
              Filter By Status
            </label>
            <div>
              <select className="max-w-sm h-10  focus:ring-indigo-500 cursor-pointer focus:border-indigo-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                value={depositeFilter}
                onChange={(e)=>updateDataFromStatus(e.target.value)
                }
              >
                <option className="text-gray-400" hidden>
                  Select
                </option>
                <option>Select All</option>
                <option>{DepositStatus?.NEW}</option>
                <option>{DepositStatus?.DEPOSITED}</option>
                <option>{DepositStatus?.CONVERTED}</option>
                <option>{DepositStatus?.CLOSED}</option>
                <option>{DepositStatus?.CANCELLED}</option>
                <option>{DepositStatus?.CANCELLATION_IN_PROGRESS}</option>
                <option>Pending</option>
              </select>
            </div>
          </div>
          <div className="mt-7">
            <button
              onClick={clearFilter}
              className="bg-transparent hover:bg-blue-500 text-blue-700 font-normal hover:text-white py-1 px-4 border border-blue-500 hover:border-transparent rounded mt-1 ml-3"
            >
              Clear
            </button>
          </div>
        </div>
       
      </div>
      <div className="mt-3">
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
        <br/>
      </div>
    
  </div>
  );
}

export default SearchFilter;
