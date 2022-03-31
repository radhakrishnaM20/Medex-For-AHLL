import axios from "axios";
import React, { useEffect, useState } from "react";
import itemMaster from "../../services/content.service";

import "react-datepicker/dist/react-datepicker.css";
import { ArrowRight } from "heroicons-react";

interface Props {
  disablePost?: boolean;
}

const BillingDetails = ({
  disablePost,
  ApiData,
  setGetStatus,
  cancelReason,
  setPaymentMode,
  reOpenStatus,
  setPlanId,
  setPlanType,
  setRefferdId,
  setRefferdName,
  setRefferdDocorId,
  setRefferdDocor,
  refferdName,
  setPlanName,
  setPlanNameId,
}: any) => {
  const BillStatus = ApiData?.status;
  const [reOpenReason, setReOpenReason] = useState("");
  const [data, setData] = useState([]);
  const [dropDownData, setDropDownData] = useState([]);
  const [inputSearch, setInputSearch] = useState("");
  const [cardValue, setCardValue] = useState();
  const [status, setStatus] = useState(BillStatus);
  const [filterData, setFilterData] = useState(data);
  const [flag, setFlag] = useState('');
  const [doctorName, setDoctorName]=useState([])

  let ts = ApiData?.orderDate;

  let ts_ms = ts * 1000;

  let date_ob = new Date(ts_ms);

  let year = date_ob.getFullYear();

  let month = ("0" + (date_ob.getMonth() + 1)).slice(-2);

  let date = ("0" + date_ob.getDate()).slice(-2);

  let dateg = year + "-" + month + "-" + date;

  const current = new Date();

  // console.log(ApiData.status, "status in all components");

  let currentDate1 = ("0" + current.getDate()).slice(-2);
  let currentMonth = ("0" + (current.getMonth() + 1)).slice(-2);
  const currentDate = `${current.getFullYear()}-${currentMonth}-${currentDate1}`;


  //================Search Filter Function Starts ===============//

  useEffect(() => {
    async function callApi() {
      const GettingAxios = await itemMaster.getItemsData();
      setData(GettingAxios.data.ahllItems);
      console.log(GettingAxios.data.ahllItems, "Effet Data==");
    }
    callApi();
  }, [])
  const arrayOfData:any=[]

  
  const getDoctorName=()=>{
    data.map((doctors: any,i:any) => {
      console.log(doctors?.itemDetails?.itemDetailsName,"Doc");
      let doctorName=doctors?.itemDetails?.itemDetailsName;
      // setDoctorName(doctors?.[i]?.itemDetails?.itemDetailsName)
      console.log(doctorName,"docName")
      arrayOfData.push(doctorName);
      console.log(arrayOfData,"Array of data ")
    setDropDownData(doctors?.itemDetails?.itemDetailsName)
  })}
  useEffect(() => {
    getDoctorName()
  }, [data])
  console.log(arrayOfData,"arrayOfData")
  console.log(doctorName ,"hello")
  const SuggestionsList = (props: any) => {
    const {
      suggestions,
      inputValue,
      onSelectSuggestion,
      displaySuggestions,
      selectedSuggestion
    } = props;

    if (inputValue && displaySuggestions) {
      if (suggestions.length > 0) {
        return (
          <ul className="suggestions-list">
            {suggestions.map((suggestion: any, index: any) => {
              const isSelected = selectedSuggestion === index;
              const classname = `suggestion ${isSelected ? "selected" : ""}`;
              return (
                <li
                  key={index}
                  className={classname}
                  onClick={() => onSelectSuggestion(index)}
                >
                  {suggestion}
                </li>
              );
            })}
          </ul>
        );
      }
    }
    return <></>;
  };

  const Autocomplete = () => {
    const [inputValue, setInputValue] = React.useState("");
    const [filteredSuggestions, setFilteredSuggestions] = React.useState([]);
    const [selectedSuggestion, setSelectedSuggestion] = React.useState(0);
    const [displaySuggestions, setDisplaySuggestions] = React.useState(false);



    const suggestions: any = ["google","usegoogle"];

    console.log(dropDownData, "Data Console")

    const onChange = (event: any) => {
      const value = event.target.value;
      setInputValue(value);

      const filteredSuggestions: any = arrayOfData.filter((suggestion: any) =>
        suggestion.toLowerCase().includes(value.toLowerCase())
      );

      setFilteredSuggestions(filteredSuggestions);
      setDisplaySuggestions(true);
    };

    const onSelectSuggestion = (index: any) => {
      setSelectedSuggestion(index);
      setInputValue(filteredSuggestions[index]);
      setFilteredSuggestions([]);
      setDisplaySuggestions(false);
    };

    return (
      <>
        <form >
          <div className="search-ber">
            <input
              className="user-input"
              id="reset-this-parent"
              type="text"
              name="q"
              placeholder="Search the web..."
              onChange={onChange}
              value={inputValue}
              autoComplete="off"
            />
          </div>
        </form>
        <SuggestionsList
          inputValue={inputValue}
          selectedSuggestion={selectedSuggestion}
          onSelectSuggestion={onSelectSuggestion}
          displaySuggestions={displaySuggestions}
          suggestions={filteredSuggestions}
        />
      </>
    );
  };

  const getItemsData = async (e: any) => {
    const searchinp = (e.target.value).toLocaleLowerCase();
    setInputSearch(searchinp);

    if (e.target.value.length > 0) {
      const getFilterData = data.filter((context, idx) => {
        const items = context?.itemDetails;
        return items?.itemDetailsName.toLocaleLowerCase().includes(searchinp)
      });
      setFilterData(getFilterData);
    }
    else {
      setFilterData([]);
    }
  }

  const getinputSearchFilter = (e: any) => {
    const outerText = e.target.outerText;
    setCardValue(outerText);
    console.log(inputSearch, "INP search")
    setFilterData([]);

  }


  function clearInputhandler() {
    setFlag("");
    setInputSearch("");

  }

  const getPlanNameId = (e: any) => {
    let planName = e.target.options[e.target.options.selectedIndex].text;
    let planNameId = e.target.value;
    setPlanName(planName);
    setPlanNameId(planNameId);
  };
  const getPlanTypneId = (e: any) => {
    let planType = e.target.options[e.target.options.selectedIndex].text;
    let planId = e.target.value;
    setPlanType(planType);
    setPlanId(planId);
  };
  const getRefferdIdName = (e: any) => {
    let refferedName = e.target.options[e.target.options.selectedIndex].text;
    let refferedId = e.target.value;
    setRefferdName(refferedName);
    setRefferdId(refferedId);
  };
  const getDoctorIdName = (e: any) => {
    let Docotr = e.target.options[e.target.options.selectedIndex].text;
    let DoctorId = e.target.value;
    setRefferdDocor(Docotr);
    setRefferdDocorId(DoctorId);
  };
  console.log(refferdName, "Reff Name");
  console.log(cardValue, "Card Value");

  return (
    <div>
      <div className="flex">
        <div className="relative top-5 border border-gray-300 px-3 py-2 shadow-sm focus-within:ring-1 focus-within:ring-indigo-600 focus-within:border-indigo-600">
          <label
            htmlFor="name"
            className="absolute -top-2 left-2 -mt-px inline-block px-1 bg-white text-xs font-medium text-gray-900"
          >
            bill detalis
          </label>
          <div className="flex ">
            <div className=" inline-block">
              <div className="sm:grid sm:grid-cols-1  sm:items-start  sm:pt-4">
                <p className="block text-sm font-small text-gray-700 sm:mt-px sm:pt-2">
                  Bill No: <b>CKON-OCR-93421(Bill Now)</b>
                </p>
              </div>
              <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
                <label
                  htmlFor="orderDate"
                  className="block text-right text-sm font-small text-gray-700 sm:mt-px sm:pt-2"
                >
                  Order Date:
                </label>
                <div className=" sm:mt-0 sm:col-span-1 mr-2 sm:pr-2">
                  <input
                    disabled={disablePost}
                    type="date"
                    value={dateg}
                    className="max-w-sm focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                  />
                </div>
              </div>
              <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
                <label
                  htmlFor="payment status"
                  className="text-sm text-right font-small text-gray-700 sm:mt-px "
                >
                  payment status:
                </label>
                <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                  <select
                    onChange={(e) => {
                      setPaymentMode(e.target.value);
                    }}
                    disabled={disablePost}
                    id="payment"
                    name="payment"
                    autoComplete="payment-status"
                    className="max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                  >
                    <option hidden>{ApiData?.paymentMode}</option>
                    <option>unpaid</option>
                    <option>paid</option>
                  </select>
                </div>
              </div>


              <div className=" sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
                <label
                  htmlFor="payment status"
                  className="text-sm text-right font-small text-gray-700 sm:mt-px "
                >
                  Referred By:
                </label>
                <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                  <select
                    onChange={(e) => {
                      setPaymentMode(e.target.value);
                    }}
                    disabled={disablePost}
                    id="payment"
                    name="payment"
                    autoComplete="payment-status"
                    className="max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                  >
                    <option>Self</option>
                    <option>Doctor</option>
                  </select>
                </div>
              </div>

              <div className=" sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
                <label
                  htmlFor="payment status"
                  className="text-sm text-right font-small text-gray-700 sm:mt-px "
                >
                  Plan Name:
                </label>
                <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                  <select
                    onChange={(e) => {
                      getPlanNameId(e);
                    }}
                    disabled={disablePost}
                    id="payment"
                    name="payment"
                    autoComplete="payment-status"
                    className="max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                  >
                    <option value={1}>Plan Name</option>
                    <option value={2}>Plan Name2</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="inline">
              <br></br>
              <br></br>
              <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
                <label
                  htmlFor="country"
                  className="block text-right text-sm font-small text-gray-700 sm:mt-px sm:pt-2"
                >
                  Finalized Date:
                </label>
                <div className=" sm:mt-0 sm:col-span-1 mr-2 sm:pr-2">
                  <input
                    id="dateRequired"
                    defaultValue={currentDate}
                    disabled={disablePost}
                    type="date"
                    className="max-w-sm focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                  />
                </div>
              </div>

              <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
                <label
                  htmlFor="Bill status"
                  className="text-sm text-right font-small text-gray-700 sm:mt-px "
                >
                  Bill status:
                </label>
                <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                  <select
                    onChange={(e) => {
                      getRefferdIdName(e);
                    }}
                    disabled={disablePost}
                    id="billStatus"
                    name="billStatus"
                    autoComplete="billStatus"
                    // value={ApiData.status}
                    // placeholder={ApiData.status}
                    className="max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                  >
                    <option value={1}>Self</option>
                    <option value={2}>Doctor</option>
                  </select>
                </div>
              </div>
              <div className=" sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
                <label
                  htmlFor="payment status"
                  className="text-sm text-right font-small text-gray-700 sm:mt-px "
                >
                  Doctor :
                </label>
                <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                  <Autocomplete />
                  {/* <input 
                    onChange={(e: any) => getItemsData(e)}
                    onKeyUp={(e:any)=> setFlag(e.target.value)}
                    type="text"
                    value={cardValue}
                    className="form-control
        block
        w-full
        px-3
        py-1
        text-base
        font-normal
        text-gray-700
        bg-white bg-clip-padding
        border border-solid border-gray-300
        rounded
        transition
        ease-in-out
        my-0
        ml-0
        focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"

                  /> */}
                  {/* 
                  {filterData.length !== 0 &&
                    <div>
                      {
                        filterData?.map((context: any) => {
                          return <p key={context?.location?.locationId} className="col-span-1 bg-white rounded-lg p-3 my-2 cursor-pointer shadow divide-y divide-gray-200" onClick={(e: any) => getinputSearchFilter(e)}>{context?.itemDetails?.itemDetailsName}</p>
                        })
                      }
                    </div>
                  } */}
                </div>
                <button onClick={clearInputhandler}>Clear</button>
              </div>


              <div className=" sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
                <label
                  htmlFor="payment status"
                  className="text-sm text-right font-small text-gray-700 sm:mt-px "
                >
                  Plan Type:
                </label>
                <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                  <select
                    onChange={(e) => {
                      getPlanTypneId(e);
                    }}
                    disabled={disablePost}
                    id="payment"
                    name="payment"
                    autoComplete="payment-status"
                    className="max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                  >
                    <option>Cash</option>
                    <option>Credit</option>
                    <option>Partial</option>
                  </select>
                </div>
              </div>
              {refferdName === "Doctor" ? (
                <div className=" sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
                  <label
                    htmlFor="payment status"
                    className="text-sm text-right font-small text-gray-700 sm:mt-px "
                  >
                    Doctor :
                  </label>
                  <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                    <select
                      onChange={(e) => {
                        getDoctorIdName(e);
                      }}
                      disabled={disablePost}
                      id="payment"
                      name="payment"
                      autoComplete="payment-status"
                      className="max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                    >
                      <option value={1}>Doctor </option>
                      <option value={2}>Plan Name</option>
                      <option value={3}>Plan Name</option>
                    </select>
                  </div>
                </div>
              ) : (
                ""
              )}

              {status === "cancelled" ? (
                <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
                  <label
                    htmlFor="country"
                    className="block text-sm text-right font-small text-gray-700 sm:mt-px sm:pt-2"
                  >
                    Cancel Reason :
                  </label>
                  <div className=" sm:mt-0 sm:col-span-1 sm:pr-5">
                    <input
                      onChange={(e) => cancelReason(e.target.value)}
                      disabled={disablePost}
                      type="text"
                      id="country"
                      name=""
                      className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                    ></input>
                  </div>
                </div>
              ) : (
                ""
              )}
              {reOpenStatus == true ? (
                ""
              ) : (
                <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
                  <label
                    htmlFor="country"
                    className="block text-sm text-right font-small text-gray-700 sm:mt-px sm:pt-2"
                  >
                    Reopen Reason :
                  </label>
                  <div className=" sm:mt-0 sm:col-span-1 sm:pr-5">
                    <input
                      onChange={(e) => setReOpenReason(e.target.value)}
                      disabled={disablePost}
                      type="text"
                      id="country"
                      name=""
                      className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                    />

                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>


    </div>
  );
};

export default BillingDetails;

