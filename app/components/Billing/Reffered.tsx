import React from "react";
import { useState } from "react";
import { useEffect } from "react";
import { optionHandler } from "./ReUsableFunctions";
import itemMaster from "../../services/content.service";

function Reffered({
  disablePost,
  setRefferdId,
  setRefferdName,
  setRefferdDocorId,
  refferdName,
  setRefferdDocor,
  refferdDoctor,
}: any) {
  const [filteredData, setFilteredData] = useState([]);
  const [searchedValue, setSearchedValue] = useState("");
  const [data, setData] = useState([]);
  const arrayOfData: any = [];

  async function callItemMasterAPI() {
    const GettingAxios = await itemMaster.getItemsData();
    setData(GettingAxios.data.ahllItems);
    GettingAxios.data.ahllItems.map((doctors: any, i: any) => {
      let doctorName = doctors?.itemDetails?.itemDetailsName;
      arrayOfData.push(doctorName);
    });
  }

  useEffect(() => {
    callItemMasterAPI();
  }, []);
  const getRefferdBy = (e: any) => {
    const optionsData = optionHandler(e);
    setRefferdName(optionsData[0]);
    setRefferdId(optionsData[1]);
    setRefferdDocor();
    setSearchedValue("");
  };
  const doctroSearchHandler = (e: any) => {
    setSearchedValue(e.target.value);
    if (e.target.value.length == 0) {
      setFilteredData([]);
      return;
    }
    const result: any = data.filter((res: any) =>
      res.itemDetails.itemDetailsName
        .toLowerCase()
        .includes(searchedValue.toLowerCase())
    );
    setFilteredData(result);
  };

  console.log(data,`check`)
  const doctorResulthandler = (context: any) => {
    setSearchedValue(context?.itemDetails?.itemDetailsName);
    setRefferdDocor(context?.itemDetails?.itemDetailsName);
    setRefferdDocorId(context?.itemDetails?.itemDetailsId);
    setFilteredData([]);
  };
  const getDoctorIdName = (e: any) => {
    const optionsData = optionHandler(e);
    setRefferdDocor(optionsData[0]);
    setRefferdDocorId(optionsData[1]);
  };
  return (
    <div>
      <div className="flex  relative w-full top-5 border border-gray-300 px-3 py-2 shadow-sm focus-within:ring-1 focus-within:ring-indigo-600 focus-within:border-indigo-600">
        <div className=" sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5 ">
          <label
            htmlFor="payment status"
            className="block text-right text-sm font-small text-gray-700 sm:mt-px sm:pt-2"
          >
            Referred By:
          </label>
          <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
            <select
              onChange={(e) => {
                getRefferdBy(e);
              }}
              disabled={disablePost}
              id="payment"
              name="payment"
              autoComplete="payment-status"
              className="max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
            >
              <option value={101}>Self</option>
              <option value={102}>Doctor</option>
            </select>
          </div>
        </div>
        {refferdName === "Doctor" ? (
          <div className=" sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
            <label
              htmlFor="payment status"
              className="block text-right text-sm font-small text-gray-700 sm:mt-px sm:pt-2 "
            >
              Doctor :
            </label>
            <div className="sm:mt-0 sm:col-span-1 sm:pr-5 relative">
              <input
                type="text"
                value={searchedValue}
                onChange={(e: any) => doctroSearchHandler(e)}
                className="bg-white relative w-full border border-gray-300 rounded-md shadow-sm pl-3 pr-10 py-2 text-left  focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                aria-haspopup="listbox"
                aria-expanded="true"
                aria-labelledby="listbox-label"
              />
              {filteredData.length > 0 && (
                <ul className="divide-y divide-gray-200 absolute bg-slate-50 z-0 px-4 py-4 w-52 overflow-y-scroll  h-40 ">
                  {filteredData.map((context: any, idx: any) => {
                    return (
                      <li
                        key={idx}
                        className="cursor-pointer px-4 py-4 sm:px-0"
                        value={context?.itemDetails?.itemDetailsId}
                        onClick={(e) => doctorResulthandler(context)}
                      >
                        {context?.itemDetails?.itemDetailsName}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default Reffered;
