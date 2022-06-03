/* @ts-ignore */
import React, { useState } from "react";
import Modal from "../Billing/Modal";
import ViewRateCardItems from "./ViewRateCardItems";
import conetnt from "../../services/content.service";
import employerSettings from "../../services/employer.service";
import facilityService from "../../services/facility.service";

import { useEffect } from "react";
import ViewItem from "./ViewItem";
import { useForm } from "react-hook-form";

const IsCorporate: any = ({
  orderId,
  loggedInUser,

  setRateCardName,
  isRetail,
  setIsRetail,
  rateCard,
  ApiData,
  isCorporateNames,
  setTableItemData,
  visitId,
  rateCardId,
  setRateCardId,
  itemsOfSelectedRateCard,
  setItemsOfSelectedRateCard,
  optionHandler,
  tableItemData,
  employerDetails,
  setSelectedEmployerDetails,
  selectedEmployerDetails,
  selectedEmployerSettings,
  setSelectedEmployerSettings,
}: any) => {
  const [corporateStatusFlag, setcorporateStatusFlag] = useState<boolean>();
  const [employeeDocuments, setEmployeeDocuments] = useState({});
  const [rateCards, setRateCards] = useState([]);
  const [selectemployerSettings, setSelectemployerSettings] = useState<any>([]);
  const [showModel, setShowModel] = useState(false);
  const [rateCardByRetail, setRateCardByRetail] = useState();

  // const [itemsOfSelectedRateCard, setItemsOfSelectedRateCard] = useState("");

  const [rateCardItems, setRateCardItems] = useState();
  console.log(isRetail, "ratails status");

  const rateCardHandler = (event: any) => {
    const optionsData = optionHandler(event);
    setRateCardName(optionsData[0]);
    setRateCardId(optionsData[1]);
    setTableItemData([]);

    // const selectedSettings = selectemployerSettings?.data?.aggrement.filter((obj) => {
    //   alert(obj)
    //   return obj?.rateCardInfo?.rateCardId === optionsData[1];
    // });
    let objSelect: any;
    const selectedSettings = selectemployerSettings?.data?.aggrement?.map(
      (card: any) => {
        if (
          card?.aggrementDetails?.rateCardInfo?.rateCardId === optionsData[1]
        ) {
          setSelectedEmployerSettings(card);
          return (objSelect = card);
        }
      }
    );
    console.log(optionsData, "options data value ");
    console.log(objSelect, "selectedSettings ");
  };

  console.log(ApiData, `orderId in c`);
  const fileHandler = async (event: any) => {
    const file = event.target.files;
    let reader = new FileReader();
    reader.readAsDataURL(file[0]);
    reader.onload = (e) => {
      const imageData = { file: e.target?.result };
      setEmployeeDocuments(imageData);
    };
  };

  console.log(corporateStatusFlag, "corporatestateflag");
  const getEmployerSettings = async () => {
    setRateCards([]);
    const EmployerSettings: any = await employerSettings.getEmployerSettings(
      selectedEmployerDetails.employeId
    );
    console.log(EmployerSettings, "EmployerSettings");
    let getRateCardFromCorporate: any = [];
    EmployerSettings?.data?.aggrement?.map((card: any) =>
      getRateCardFromCorporate.push(card?.aggrementDetails?.rateCardInfo)
    );
    setSelectemployerSettings(EmployerSettings);
    setRateCards(getRateCardFromCorporate);
    // setEmployerDetails()
  };
  const getRetailRateCard = async () => {
    setRateCards([]);
    let getRateCardFromCorporate: any = [];
    console.log(
      "retial function getting called",
      loggedInUser?.decodedTokenInfo?.facility?.facilityId
    );

    const getRateCardByRetail = await facilityService.getFacilityRateCardList(
      loggedInUser?.decodedTokenInfo?.facility?.facilityId
    );
    setRateCardByRetail(getRateCardByRetail?.data);
    getRateCardByRetail?.data?.facility[0]?.rateCardInfo?.map((card: any) =>
      getRateCardFromCorporate.push(card)
    );
    setRateCards(getRateCardFromCorporate);

    console.log(
      getRateCardByRetail?.data?.facility[0]?.rateCardInfo,
      loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      "calling get retail rate card"
    );
  };

  console.log(rateCards, "rate card from retails");
  const getItemsOfRateCard = async () => {
    const rateCardIdSchema = {
      rateCardId: rateCardId,
    };
    console.log(rateCardIdSchema, "rateCardIdSchema");
    if (rateCardId) {
      const getItems = await conetnt.getRateCardByFilter(rateCardIdSchema);
      setItemsOfSelectedRateCard(getItems?.data?.rateCard);
    }
  };
  // console.log(itemsOfSelectedRateCard,"items of ")

  // useEffect(() => {
  //   getEmployerSettings();
  //   //getItemsOfRateCard();
  // }, [selectedEmployerDetails.employeId]);
  console.log(corporateStatusFlag, "corporate flag");
  useEffect(() => {
    getItemsOfRateCard();
  }, [rateCardId]);

  useEffect(() => {
    if (corporateStatusFlag) {
      getEmployerSettings();
    } else {
      getRetailRateCard();
    }
  }, [
    corporateStatusFlag,
    selectedEmployerDetails.employeId,
    isRetail,
    loggedInUser?.decodedTokenInfo?.facility?.facilityId,
  ]);
  const isCorporateNamesHandler = (event: any) => {
    setRateCards([]);
    setItemsOfSelectedRateCard([]);
    setTableItemData([]);
    let isCorporateNamesText =
      event.target.options[event.target.options.selectedIndex].text;
    let isCorporateNamesId = event.target.value;
    setSelectedEmployerDetails({
      employeId: isCorporateNamesId,
      employeName: isCorporateNamesText,
    });
  };

  console.log(isRetail, `retail`);

  const openModel = () => {
    setShowModel(true);
  };

  const checkedhandler = (e: any) => {
    let isChecked = e.target.checked;
    if (isChecked == true) {
      setcorporateStatusFlag(isChecked);
      setIsRetail(false);
      setTableItemData([]);
    }
    if (isChecked == false) {
      setcorporateStatusFlag(isChecked);
      setIsRetail(true);
    }
  };
  // console.log(isRetail,corporateStatusFlag, `retail`)

  const retailcheckedhandler = (e: any) => {
    let isChecked = e.target.checked;
    if (isChecked == true) {
      setIsRetail(isChecked);
      setcorporateStatusFlag(false);
      setTableItemData([]);
    }
    if (isChecked == false) {
      setIsRetail(isChecked);
      setcorporateStatusFlag(true);
    }
  };
  console.log(rateCards, "rateCards1");
  console.log(employerDetails?.employerId, "employer details");
  return (
    <div className="corporate_div">
      <div className="grid grid-cols-2 p-5 ">
        <div className="flex mt-5 items-center">
          <div className="justify-between	px-6">
            <input
              disabled={orderId ? true : false}
              id="comments"
              aria-describedby="comments-description"
              name="comments"
              type="checkbox"
              defaultChecked={
                ApiData?.employerInfo?.employerId ? false : isRetail
              }
              checked={ApiData?.employerInfo?.employerId ? false : isRetail}
              onChange={(e) => retailcheckedhandler(e)}
              className="focus:ring-indigo-500 h-4 w-4 mr-1 s text-indigo-600 border-gray-300 rounded"
            />{" "}
            <label
              htmlFor="comments"
              className="font-medium text-gray-700 mt-3"
            >
              Is Retail:
            </label>
          </div>
          <div>
            <input
              id="comments"
              aria-describedby="comments-description"
              name="comments"
              type="checkbox"
              disabled={orderId ? true : false}
              checked={
                ApiData?.employerInfo?.employerId ? true : corporateStatusFlag
              }
              defaultChecked={corporateStatusFlag}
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
            {ApiData?.employerInfo?.employerId || corporateStatusFlag ? (
              <div className="corporate">
                <select
                  id="serviceType"
                  defaultChecked={true}
                  disabled={orderId ? true : false}
                  // value={userInfo?.user?.appUserInfo?.employment == true ? "checked" : "unchecked"}
                  onChange={(e) => isCorporateNamesHandler(e)}
                  className=" m-2 block w-100 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                >
                  <option value="" hidden>
                    {ApiData?.employerInfo?.employerName
                      ? ApiData?.employerInfo?.employerName
                      : "Select One"}
                  </option>
                  {employerDetails
                    ? employerDetails?.map((employer: any, idx: any) => (
                        <option value={employer?.employerId} key={idx}>
                          {employer?.employerName}
                        </option>
                      ))
                    : ""}
                </select>
              </div>
            ) : (
              ""
            )}
          </div>
        </div>
        {corporateStatusFlag ? (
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
            <label
              htmlFor="ServiceType"
              className="block text-sm font-medium text-gray-700 mt-2  align-baseline"
            >
              {" "}
              Item Rate Card <span className="text-red-500">*</span> :
            </label>
          </div>
          <div className="flex">
            {/* {rateCard || orderId ? null : (
              <div className="w-4 h-4 mt-3 ml-2 border-b-2 border-gray-900 rounded-full animate-spin"></div>
            )} */}

            <select
              id="serviceType"
              disabled={orderId ? true : false}
              className=" block w-100 pl-3 mx-2 mb-3 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
              onChange={(e: any) => rateCardHandler(e)}
            >
              <option value="" hidden>
                {ApiData?.rateCardInfo?.rateCardId
                  ? ApiData?.rateCardInfo?.rateCardName
                  : "Select One"}
              </option>
              {rateCards.length ? (
                rateCards.map((context: any, idx: any) => {
                  return (
                    <option value={context?.rateCardId} key={idx}>
                      {context?.rateCardName}
                    </option>
                  );
                })
              ) : (
                <option value="">no data found</option>
              )}
            </select>
            <a
              onClick={openModel}
              className="underline text-blue-800 mt-2 mr-2 cursor-pointer "
            >
              View Items
            </a>
          </div>
        </div>
      </div>

      <Modal
        title="AddItem"
        onClose={() => setShowModel(false)}
        show={showModel}
      >
        <ViewRateCardItems
          itemsOfSelectedRateCard={itemsOfSelectedRateCard}
          rateCardId={rateCardId}
        />
      </Modal>
    </div>
  );
};

export default IsCorporate;
