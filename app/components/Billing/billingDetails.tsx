import React, { useState } from "react";
import { useEffect } from "react";

import { useAppSelector } from "../../redux/hooks";
import iam from "../../services/iam.service";

import "react-datepicker/dist/react-datepicker.css";
import BLOG from "../../services/blob.service";
import { optionHandler, dateHandlerfunction } from "./ReUsableFunctions";
import { orderByOrderId } from "../../pages/billing";
import IsCorporate from "./isCorporate";
import { getDatasetAtEvent } from "react-chartjs-2";

interface Props {
  disablePost?: boolean;
}

const BillingDetails = ({
  loggedInUser,
  rateCardId,
  setRateCardId,
  disablePost,
  ApiData,
  getStatus,
  setGetStatus,
  cancelReason,
  setPaymentMode,
  reOpenStatus,
  setPlanId,
  setPlanType,
  itemsOfSelectedRateCard,
  setItemsOfSelectedRateCard,
  isRetail,
  setIsRetail,
  unixTimestamp,
  refferdName,
  setPlanName,
  getPlanType,
  setPlanNameId,
  finalizedDate,
  setFinalizedDate,
  // userInfo,
  setRateCardName,
  rateCard,
  isCorporateNames,
  setTableItemData,
  visitId,
  orderId,
  tableItemData,
  employerDetails,
  setEmployerDetails,
  setSelectedEmployerDetails,
  selectedEmployerDetails,
  selectedEmployerSettings,
  setSelectedEmployerSettings,
  agreementLineItems,
  corporateStatusFlag,
  setcorporateStatusFlag,
  setAgreementLineItems,
  currentDate,
  setItemPrice,
}: any) => {
  console.log(orderId, `orderId1`);

  const current = new Date();
  const BillStatus: any = ApiData?.status;
  const [reOpenReason, setReOpenReason] = useState("");
  const [status, setStatus] = useState(BillStatus);
  const [flag, setFlag] = useState(false);
  const [employeeCorporateId, setEmployeeCorporateId] = useState();
  const [employeeCorporateName, setEmployeeCorporateName] = useState();
  const [employeeDocuments, setEmployeeDocuments] = useState({});
  const [unixToDate, setUnixToDate] = useState("");

  //*************RateCard Corporate Employee Schema and value and text Method Starts ************ */
  const rateCardCorporateEmployeeSchema = {
    corporateId: employeeCorporateId,
    corporateName: employeeCorporateName,
    uploadedFiles: setEmployeeDocuments,
  };
  //*************Corporate Rate Card Employee Schema Ends  ************ */

  //*************RateCard Corporate Employee Schema and value and text Method Starts ************ */

  const isCorporateHandler = (e: any) => {
    const optionsData = optionHandler(e);
    setEmployeeCorporateName(optionsData[0]);
    setEmployeeCorporateId(optionsData[1]);
  };
  //*************RateCard Corporate Employee Schema and value and text Method Ends ************ */

  //*************Is Coporate Names Handler Function Starts ************ */
  const isCorporateNamesHandler = (event: any) => {
    let isCorporateNamesText =
      event.target.options[event.target.options.selectedIndex].text;
    let isCorporateNamesId = event.target.value;
  };
  //*************Is Coporate Names Handler Function Ends ************ */

  //*************File Reader Function *************/
  const fileHandler = async (event: any) => {
    const file = event.target.files;
    let reader = new FileReader();
    reader.readAsDataURL(file[0]);
    reader.onload = (e) => {
      const imageData = { file: e.target?.result };
      // console.log(e.target?.result," Image Result");
      setEmployeeDocuments(imageData);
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
        console.log("image Uploded success !");
      } else {
        console.log("Fail to uploaded document");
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
  };
  //************* Updating User Ends ************ */

  const getPlanNameId = (e: any) => {
    const optionsData = optionHandler(e);
    setPlanName(optionsData[0]);
    setPlanNameId(optionsData[1]);
  };
  const getPlanTypneId = (e: any) => {
    const optionsData = optionHandler(e);
    setPlanType(optionsData[0]);
    setPlanId(optionsData[1]);
  };

  const rateCardHandler = (event: any) => {
    const optionsData = optionHandler(event);
    setRateCardName(optionsData[0]);
    setRateCardId(optionsData[1]);
    setTableItemData([]);
  };

  useEffect(() => {
    setGetStatus("open");
  }, [visitId]);

  const checkedhandler = (e: any) => {
    let isChecked = e.target.checked;
    setFlag(isChecked);
  };

  const getDataFromApi = () => {
    const getDate = dateHandlerfunction(ApiData).then((res) => {
      console.log(res?.[0], "date from api converted");
      setUnixToDate(res?.[0]);
    });
  };

  useEffect(() => {
    getDataFromApi();
  }, [ApiData?.openInfo?.openedAt]);
  return (
    <div>
      <div className="flex">
        <div className="relative w-full top-5 border border-gray-300 px-3 py-2 shadow-sm focus-within:ring-1 focus-within:ring-indigo-600 focus-within:border-indigo-600">
          <label
            htmlFor="name"
            className="absolute -top-2 left-2 -mt-px inline-block px-1 bg-white text-xs font-medium text-gray-900"
          >
            Bill Detalis
          </label>
          <div className="flex  justify-around">
            <div className=" inline-block">
              <div className="sm:grid sm:grid-cols-1 px-14  sm:items-start  sm:pt-4">
                <p className="block text-sm font-small text-gray-700 sm:mt-px sm:pt-2">
                  Current Bill Status:{" "}
                  <b>{ApiData?.status ? ApiData?.status : "Open"}</b>
                </p>
                <p className="block text-sm font-small text-gray-700 sm:mt-px sm:pt-2">
                  Bill No: <b>{ApiData?.orderId}(Bill Now)</b>
                </p>
              </div>
              <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
                <label
                  htmlFor="Bill status"
                  className="block text-right text-sm font-small text-gray-700 sm:mt-px sm:pt-2"
                >
                  Bill status:
                </label>
                <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                  <select
                    onChange={(e) => {
                      setStatus(e.target.value);
                      setGetStatus(e.target.value);
                    }}
                    disabled={disablePost || visitId}
                    id="billStatus"
                    name="billStatus"
                    autoComplete="billStatus"
                    //value={ApiData.status}
                    // placeholder={ApiData.status}
                    className="max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                  >
                    <option hidden>
                      {ApiData?.status ? "Select One" : "open"}
                    </option>
                    <option>closed</option>
                    <option>cancelled</option>
                    {/* <option>open</option> */}

                    {/* <option>finalized</option> */}
                  </select>
                </div>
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
                    disabled={true}
                    defaultValue={visitId ? currentDate : unixToDate}
                    type="date"
                    className="max-w-sm focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                  />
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
              </div> */}
            </div>

            <div className="inline ">
              <br></br>
              <br></br>
              {/* <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
                <label
                  htmlFor="country"
                  className="block text-right text-sm font-small text-gray-700 sm:mt-px sm:pt-2"
                >
                  Finalized Date:
                </label>
                <div className=" sm:mt-0 sm:col-span-1 mr-2 sm:pr-2">
                  <input
                    disabled={disablePost}
                    defaultValue={finalizedDate}
                    type="date"
                    onChange={(e) => setFinalizedDate(e.target.value)}
                    className="max-w-sm focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                  />
                </div>
              </div> */}

              <div className=" sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
                <label
                  htmlFor="payment status"
                  className="block text-right text-sm font-small text-gray-700 sm:mt-px sm:pt-2"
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
                      {ApiData?.planType?.planNameId
                        ? ApiData?.planType?.planNameId
                        : "select one"}
                    </option>
                    <option value={101}>Cash</option>
                    <option value={102}>Credit</option>
                    <option value={103}>Partial</option>
                  </select>
                </div>
              </div>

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
                      className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                    ></input>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <IsCorporate
        setRateCardName={setRateCardName}
        loggedInUser={loggedInUser}
        ApiData={ApiData}
        rateCard={rateCard}
        isCorporateNames={isCorporateNames}
        setTableItemData={setTableItemData}
        visitId={visitId}
        rateCardId={rateCardId}
        setRateCardId={setRateCardId}
        optionHandler={optionHandler}
        tableItemData={tableItemData}
        orderId={orderId}
        itemsOfSelectedRateCard={itemsOfSelectedRateCard}
        setItemsOfSelectedRateCard={setItemsOfSelectedRateCard}
        employerDetails={employerDetails}
        setEmployerDetails={setEmployerDetails}
        setSelectedEmployerDetails={setSelectedEmployerDetails}
        selectedEmployerSettings={selectedEmployerSettings}
        selectedEmployerDetails={selectedEmployerDetails}
        setSelectedEmployerSettings={setSelectedEmployerSettings}
        isRetail={isRetail}
        setIsRetail={setIsRetail}
        agreementLineItems={agreementLineItems}
        setAgreementLineItems={setAgreementLineItems}
        corporateStatusFlag={corporateStatusFlag}
        setcorporateStatusFlag={setcorporateStatusFlag}
        setItemPrice={setItemPrice}
      />
    </div>
  );
};

export default BillingDetails;
