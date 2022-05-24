/* @ts-ignore */
import React, { useState } from "react";
import Modal from "../Billing/Modal";
import ViewRateCardItems from "./viewRateCardItems";
import conetnt from "../../services/content.service";

import { useEffect } from "react";
import ViewItem from "./ViewItem";

const IsCorporate: any = ({
  orderId,

  setRateCardName,
  rateCard,
  isCorporateNames,
  setTableItemData,
  visitId,
  rateCardId,
  setRateCardId,
  // itemsOfSelectedRateCard,
  // setItemsOfSelectedRateCard,
  optionHandler,
  tableItemData,
}: any) => {
  const [corporateStatusFlag, setcorporateStatusFlag] = useState(true);
  const [isRetail, setIsRetail] = useState();
  const [employeeDocuments, setEmployeeDocuments] = useState({});
  const [showModel, setShowModel] = useState(false);
  const [itemsOfSelectedRateCard, setItemsOfSelectedRateCard] = useState("");

  const [rateCardItems, setRateCardItems] = useState();

  const rateCardHandler = (event: any) => {
    const optionsData = optionHandler(event);
    setRateCardName(optionsData[0]);
    setRateCardId(optionsData[1]);
    setTableItemData([]);
    console.log(optionsData, "options data value ");
  };
  console.log(rateCardId, "rate card id");

  console.log(rateCard, `orderId in c`);
  const fileHandler = async (event: any) => {
    const file = event.target.files;
    let reader = new FileReader();
    reader.readAsDataURL(file[0]);
    reader.onload = (e) => {
      const imageData = { file: e.target?.result };
      setEmployeeDocuments(imageData);
    };
  };

  const rateCardIdSchema = {
    rateCardId: rateCardId,
  };

  const getItemsOfRateCard = async () => {
    const getItems = await conetnt.getRateCardByFilter(rateCardIdSchema);
    setItemsOfSelectedRateCard(getItems?.data?.rateCard);
  };

  useEffect(() => {
    getItemsOfRateCard();
  }, [rateCardId]);

  console.log(
    rateCardId,
    itemsOfSelectedRateCard,
    "rate card id in is coprorate component"
  );
  const isCorporateNamesHandler = (event: any) => {
    let isCorporateNamesText =
      event.target.options[event.target.options.selectedIndex].text;
    let isCorporateNamesId = event.target.value;
  };

  console.log(isRetail, corporateStatusFlag, `retail`);

  const openModel = () => setShowModel(true);

  const checkedhandler = (e: any) => {
    let isChecked = e.target.checked;
    if (isChecked == true) {
      setcorporateStatusFlag(isChecked);
      setIsRetail(false);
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
    }
    if (isChecked == false) {
      setIsRetail(isChecked);
      setcorporateStatusFlag(true);
    }
  };
  return (
    <div className="corporate_div">
      <div className="grid grid-cols-2 p-5 ">
        <div className="flex mt-5 items-center">
          <div>
            <input
              id="comments"
              aria-describedby="comments-description"
              name="comments"
              type="checkbox"
              checked={corporateStatusFlag}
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
          <div className="justify-between	px-6">
            <input
              id="comments"
              aria-describedby="comments-description"
              name="comments"
              type="checkbox"
              defaultChecked={isRetail}
              checked={isRetail}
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
            {corporateStatusFlag ? (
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
          <div>
            <select
              id="serviceType"
              className=" block w-100 pl-3 mx-2 mb-3 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
              onChange={(e: any) => rateCardHandler(e)}
            >
              <option value="" hidden>
                {tableItemData[0]?.rateCard?.rateCardName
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
        <div className="flex justify-end">
          <button
            onClick={openModel}
            className="inline-flex h-8 items-center mt-8  px-1.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            View Items
          </button>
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
