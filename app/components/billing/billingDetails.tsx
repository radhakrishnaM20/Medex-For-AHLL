import axios from "axios";
import React, { useState } from "react";
import { useEffect } from "react";
import autoComplete from "../../pages/";

import itemMaster from "../../services/content.service";
import { useAppSelector } from "../../redux/hooks";
import iam from "../../services/iam.service";

import "react-datepicker/dist/react-datepicker.css";
<<<<<<< Updated upstream
import BLOG from "../../services/blob.service";
=======
import conetnt from "../../services/content.service";
>>>>>>> Stashed changes

interface Props {
  disablePost?: boolean;
}

const BillingDetails = ({
  setRateCardId,
  rateCardId,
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
  setFinalizedDate,
<<<<<<< Updated upstream
  userInfo,
  setRateCardName,
  rateCard,
  setRateCardNameId,
  setRateCardData,
  isCorporateNames,
  setTableItemData,
=======
>>>>>>> Stashed changes
  visitId,
  tableItemData,
  stateForRateCard,
  setStateForRateCard,
}: any) => {
  const BillStatus = ApiData?.status;
  const [reOpenReason, setReOpenReason] = useState("");
  const [status, setStatus] = useState(BillStatus);
  const [data, setData] = useState([]);
  const arrayOfData: any = [];
  const [flag, setFlag] = useState(false);
  const [rateCard, setRateCard] = useState([]);
  const [rateCardName, setRateCardName] = useState("");

  const [loggedUserFacilityId, setLoggedUserFacilityId] = useState();
  // console.log(BillStatus, "bill status from api");
  // console.log(status, "bill status after change");
  // console.log(cancelReason, "reason for cancel");
  // console.log(reOpenReason, "reason for reOpen");
  console.log(rateCardId, "RateCard In BillDetails");
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  console.log(loggedInUser?.decodedTokenInfo?.facility?.facilityId, "LOG USER");

<<<<<<< Updated upstream
=======
  // const testAxios = async()=>{
  //   const dataGet = await iam.getFacilityByFacilityId(loggedInUser);
  //   console.log("getting User In Billing details", dataGet);
  // }

>>>>>>> Stashed changes
  let ts = ApiData?.paymentsv2Date;

  let ts_ms = ts * 1000;

  let date_ob = new Date(ts_ms);

  let year = date_ob.getFullYear();

  let month = ("0" + (date_ob.getMonth() + 1)).slice(-2);

  let date = ("0" + date_ob.getDate()).slice(-2);

  let dateg = year + "-" + month + "-" + date;

  const current = new Date();
<<<<<<< Updated upstream

  //*************RateCard Corporate Employee Schema and value and text Method Starts ************ */
  const rateCardCorporateEmployeeSchema = {
    corporateId: employeeCorporateId,
    corporateName: employeeCorporateName,
    uploadedFiles: setEmployeeDocuments,
  };
  const isCorporateHandler = (event: any) => {
    let isCorporateText =
      event.target.options[event.target.options.selectedIndex].text;
    let isCorporateId = event.target.value;
    setEmployeeCorporateName(isCorporateText);
    setEmployeeCorporateId(isCorporateId);
  };
  //*************RateCard Corporate Employee Schema and value and text Method Ends ************ */

  //*************Is Coporate Names Handler Function Starts ************ */
  const isCorporateNamesHandler = (event: any) => {
    let isCorporateNamesText =
      event.target.options[event.target.options.selectedIndex].text;
    let isCorporateNamesId = event.target.value;
    console.log(
      isCorporateNamesText,
      isCorporateNamesId,
      "IsCorporate handler"
    );
  };
  //*************Is Coporate Names Handler Function Ends ************ */

  //*************File Reader Function *************/
  const fileHandler = async (event: any) => {
    const file = event.target.files;
    let reader = new FileReader();
    reader.readAsDataURL(file[0]);
    reader.onload = (e) => {
      const imageData = { file: e.target?.result };
      setEmployeeDocuments(imageData);
      console.log(e.target?.result, "result Data ");
    };
  };
  //*************File Reader Function Ends *************/

  //*************Image Upload To blog Handler starts **************************//
  const imageUploadBloghandler = async () => {
    const imageResulationSchema = {
      file: employeeDocuments,
      photoid: 2,
      thumbnailWidth: "50px",
      thumbnailHeight: "50px",
    };
    const employeeDocumentSend: any = await BLOG.uploadBlob(
      imageResulationSchema
    ).then((res) => {
      if (res.status === 200 && res.statusText === "OK") {
        console.log("image Upload success !");
      } else {
        console.log("Fail to upload document");
      }
    });
  };
  //*************Image Upload To blog Handler Ends **************************//

  //************* Updating User starts ************ */

  const updateUserHandler = async () => {
    const postUser = await iam
      .updateUser(rateCardCorporateEmployeeSchema)
      .then((res) => {
        if (res.status === 200 && res.statusText === "OK") {
        }
      });
    console.log(postUser, "PostUser");
  };
  //************* Updating User Ends ************ */
=======
  // console.log(ApiData.status, "status in all components");
>>>>>>> Stashed changes

  let currentDate1 = ("0" + current.getDate()).slice(-2);
  let currentMonth = ("0" + (current.getMonth() + 1)).slice(-2);
  const currentDate = `${current.getFullYear()}-${currentMonth}-${currentDate1}`;
  setFinalizedDate(currentDate);

  // console.log(ApiData.status, "api status from cancelled ");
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

<<<<<<< Updated upstream
  console.log(rateCard, "rateCard in billDetails");

=======
>>>>>>> Stashed changes
  async function callItemMasterAPI() {
    const GettingAxios = await itemMaster.getItemsData();
    setData(GettingAxios.data.ahllItems);
    GettingAxios.data.ahllItems.map((doctors: any, i: any) => {
      // console.log(doctors?.itemDetails?.itemDetailsName, "doctor_search");
      let doctorName = doctors?.itemDetails?.itemDetailsName;
      // console.log(doctorName, "docName");
      arrayOfData.push(doctorName);
    });
  }
  console.log(arrayOfData, "Array of data ");
  const cardDataHandler = async () => {
    const facilityIdFromLoggedInUser = await iam.getFacilityByFacilityId(
      loggedInUser?.decodedTokenInfo?.facility?.facilityId
    );

<<<<<<< Updated upstream
=======
    // const cardDetails = await conetnt.getRateCard();
    setRateCard(facilityIdFromLoggedInUser?.data?.facility?.rateCards);
    // console.log(facilityIdFromLoggedInUser?.data?.facility?.rateCards, "getting rate Card in billing details ");
  };

>>>>>>> Stashed changes
  const rateCardHandler = (e: any) => {
    let cardTypeText = e.target.options[e.target.options.selectedIndex].text;
    let cardTypeValue = e.target.value;
    setRateCardId(cardTypeValue);
    setRateCardName(cardTypeText);
<<<<<<< Updated upstream
    setTableItemData([]);
    console.log(cardTypeText, cardTypeValue, "Card Options Values and text");
=======

    // console.log(cardTypeText , cardTypeValue , "Card Options Values and text")
>>>>>>> Stashed changes
  };
  //  console.log(rateCardId ,rateCardName,`ratecard...`)

  useEffect(() => {
    callItemMasterAPI();
    // testAxios();
  }, []);
  useEffect(() => {
<<<<<<< Updated upstream
    setGetStatus("open");
  }, [visitId]);

=======
    cardDataHandler();
  }, []);
  useEffect(() => {
    setGetStatus("open");
  }, [visitId]);

  // const getDoctorName = () => {
  //   // console.log(JSON.stringify(data), "doctor_search1")
  //   data.map((doctors: any, i: any) => {
  //     // console.log(doctors?.itemDetails?.itemDetailsName, "doctor_search");
  //     let doctorName = doctors?.itemDetails?.itemDetailsName;
  //     // console.log(doctorName, "docName");
  //     arrayOfData.push(doctorName);
  //     // console.log(arrayOfData, "Array of data ");
  //   });
  // };
>>>>>>> Stashed changes
  const checkedhandler = (e: any) => {
    let isChecked = e.target.checked;
    setFlag(isChecked);
  };

  // console.log(arrayOfData,"arrayOfData")
  // console.log(doctorName ,"hello")
  const SuggestionsList = (props: any) => {
    const {
      suggestions,
      inputValue,
      onSelectSuggestion,
      displaySuggestions,
      selectedSuggestion,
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

    // const suggestions: any = ["google", "usegoogle"];

    // const newInputValue:any = []
    const onChange = (event: any) => {
      event.preventDefault();
      const value = event.target.value;
      setInputValue(value);

      // console.log(`arrayOfData :${JSON.stringify(data)}`);
      const filteredSuggestions: any = data
        .map((contest: any, idx: any) => contest.itemDetails?.itemDetailsName)
        .filter((suggestion: any) =>
          suggestion.toLowerCase().includes(value.toLowerCase())
        );
      setFilteredSuggestions(filteredSuggestions);
      setDisplaySuggestions(true);
      console.log(filteredSuggestions, "ilteredSuggestions");
    };
    // newInputValue.push(inputValue);
    // console.log(newInputValue,"new Value ")
    console.log(inputValue, "INPVALUE");
    const onSelectSuggestion = (index: any) => {
      setSelectedSuggestion(index);
      setInputValue(filteredSuggestions[index]);
      setFilteredSuggestions([]);
      setDisplaySuggestions(false);
    };

    return (
      <>
        {/* <form> */}
        <div className="search-ber">
          <input
            className="max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
            id="reset-this-parent"
            type="text"
            name="q"
            placeholder="Search the web..."
            onChange={(e: any) => onChange(e)}
            value={inputValue}
            autoComplete="off"
          />
        </div>
        {/* </form> */}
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

  return (
    <div>
      <div className="flex">
        <div className="relative w-full top-5 border border-gray-300 px-3 py-2 shadow-sm focus-within:ring-1 focus-within:ring-indigo-600 focus-within:border-indigo-600">
          <label
            htmlFor="name"
            className="absolute -top-2 left-2 -mt-px inline-block px-1 bg-white text-xs font-medium text-gray-900"
          >
            bill detalis
          </label>
          <div className="flex  justify-around">
            <div className=" inline-block">
              <div className="sm:grid sm:grid-cols-1 px-14  sm:items-start  sm:pt-4">
                <p className="block text-sm font-small text-gray-700 sm:mt-px sm:pt-2">
                  Bill No: <b>{ApiData?.orderId}(Bill Now)</b>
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
                    value={currentDate}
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
                      setStatus(e.target.value);
                      setGetStatus(e.target.value);
                    }}
                    disabled={disablePost}
                    id="billStatus"
                    name="billStatus"
                    autoComplete="billStatus"
                    // value={ApiData.status}
                    // placeholder={ApiData.status}
                    className="max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                  >
                    <option hidden>
                      {ApiData?.status ? ApiData?.status : "open"}
                    </option>
                    <option>open</option>
                    <option>closed</option>
                    <option>finalized</option>
                    <option>cancelled</option>
                  </select>
                </div>
              </div>
              {/* <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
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
                    <option hidden>
                      {ApiData?.paymentMode ? ApiData?.paymentMode : "unpaid"}
                    </option>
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
                      getRefferdIdName(e);
                    }}
                    disabled={disablePost}
                    id="payment"
                    name="payment"
                    autoComplete="payment-status"
                    className="max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                  >
                    <option value={1}>Self</option>
                    <option value={2}>Doctor</option>
                  </select>
                </div>
              </div> */}

              <div className="relative flex items-start mx-6 px-5 py-5 my-2 align-center">
                <div className="flex items-center h-5 mt-3">
                  <input
                    id="comments"
                    aria-describedby="comments-description"
                    name="comments"
                    type="checkbox"
                    onChange={(e) => checkedhandler(e)}
                    className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                  />
                </div>
                <div className="ml-2 text-sm flex justify-center">
                  <label
                    htmlFor="comments"
                    className="font-medium text-gray-700 mt-3"
                  >
                    Is Corporate:
                  </label>
                </div>
                {flag ? (
                  <div className="corporate">
                    <select
                      id="serviceType"
                      className=" m-2 block w-100 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                    >
                      <option value="">Select one</option>
                      <option value="12">ServiceType-1</option>
                      <option value="23">ServiceType-2</option>
                      <option value="34">ServiceType-3</option>
                    </select>
                  </div>
                ) : (
                  ""
                )}
              </div>
            </div>

            <div className="inline ">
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
                    <option hidden>
                      {ApiData ? ApiData?.planType?.planTypeId : "select one"}
                    </option>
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
                    <Autocomplete />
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
                    ></input>
                  </div>
                </div>
              )}
            </div>
          </div>
<<<<<<< Updated upstream
        </div>
      </div>
      <div className="corporate_div">
        <div className="grid grid-cols-2 p-5 ">
          <div className="flex mt-5 items-center">
            <div>
              <input
                id="comments"
                aria-describedby="comments-description"
                name="comments"
                type="checkbox"
                // checked={userInfo}
                onChange={(e) => checkedhandler(e)}
                className="focus:ring-indigo-500 h-4 w-4 mr-1 s text-indigo-600 border-gray-300 rounded"
              />{" "}
              <label
                htmlFor="comments"
                className="font-medium text-gray-700 mt-3"
              >
                Is Corporate:
              </label>
            </div>
            <div>
              {flag ? (
                <div className="corporate">
                  <select
                    id="serviceType"
                    defaultChecked={true}
                    // value={userInfo?.user?.appUserInfo?.employment == true ? "checked" : "unchecked"}
                    onChange={(e) => isCorporateNamesHandler(e)}
                    className=" m-2 block w-100 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                  >
                    <option value="">Select one</option>
                    {isCorporateNames
                      ? isCorporateNames.map((corporateName: any, idx: any) => {
                          return (
                            <option value={idx} key={idx}>
                              {corporateName}
                            </option>
                          );
                        })
                      : ""}
                  </select>
                </div>
              ) : (
                ""
              )}
            </div>
          </div>
          {flag ? (
            <div className="flex mt-3 items-center">
              <div className="file_select">
                <div className="flex w-100  items-center justify-center bg-grey-lighter">
                  <label className="w-60 flex flex-col items-center px-3 py-4 bg-white text-blue rounded-lg shadow-lg tracking-wide uppercase border border-blue cursor-pointer ">
                    <svg
                      className="w-6 h-6"
                      fill="currentColor"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                    >
                      <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z" />
                    </svg>
                    <span className="mt-2 text-sm">Select a file</span>
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => fileHandler(e)}
                    />
                  </label>
                </div>
              </div>
              {/* <input type="file" name="select" id="select" className=" w-100 pl-1 mx-2 mb-3 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md" /> */}
            </div>
          ) : (
            ""
          )}
        </div>

        <div className="grid grid-cols-2 shadow-md p-5">
          <div className="flex mt-5 ml-4">
            <div>
=======
          <div className=" px-5  ml-48 border-b border-gray-200 sm:px-6">
            <div className="flex   ">
>>>>>>> Stashed changes
              <label
                htmlFor="ServiceType"
                className="block text-sm font-medium text-gray-700 mt-2  align-baseline"
              >
                {" "}
                Rate Card <span className="text-red-500">*</span> :
              </label>
<<<<<<< Updated upstream
            </div>
            <div>
              <select
                id="serviceType"
                className=" block w-100 pl-3 mx-2 mb-3 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                onChange={(e: any) => rateCardHandler(e)}
              >
                <option value="" hidden>
                  {tableItemData
                    ? tableItemData[0]?.rateCard?.rateCardName
                    : "Select One"}
                </option>
                {rateCard
                  ? rateCard.map((context: any, idx: any) => {
                      return (
                        <option value={context?.rateCardId} key={idx}>
                          {context?.rateCardName}
                        </option>
                      );
                    })
                  : ""}
              </select>
            </div>
          </div>
          <div className="flex mt-5">
            <div>
              <label
                htmlFor="ServiceType"
                className="block text-sm font-medium text-gray-700 mt-2  align-baseline"
              >
                {" "}
                Doctor Rate Card <span className="text-red-500">*</span> :
              </label>
            </div>
            <div>
=======

>>>>>>> Stashed changes
              <select
                id="serviceType"
                className=" block w-100 pl-3 mx-2 mb-3 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                onChange={(e: any) => rateCardHandler(e)}
              >
                <option value="" hidden>
                  SelectOne
                </option>
                {rateCard
                  ? rateCard.map((context: any, idx: any) => {
                      return (
                        <option value={context?.rateCardId} key={idx}>
                          {context?.rateCardName}
                        </option>
                      );
                    })
                  : ""}
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BillingDetails;
// onChange={(e) => {
//   getDoctorIdName(e);
// }}
// disabled={disablePost}
// id="payment"
// name="payment"
// autoComplete="payment-status"
