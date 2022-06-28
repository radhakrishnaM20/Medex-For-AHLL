//@ts-nocheck
import style from "./Billing.module.css";
// import AppUserId from "../../services/getAppUserId.service";
import { useRouter } from "next/router";
import { useAppSelector } from "../../redux/hooks";
import { PaperClipIcon, PencilIcon } from "@heroicons/react/outline";
import { Pencil } from "heroicons-react";
import conetnt from "../../services/content.service";

import React, { useState, useEffect } from "react";
import employerSettings from "../../services/employer.service";
import Slider from "./slider";
import { MedexOrderStatus } from "../../models/MedexOrder";

const BillInfo = ({ apiData,
  setItemsOfSelectedRateCard,
  setTableItemData,
  setSelectedEmployerDetails,
  tableItemData,
  toggleReview
}: any) => {
  const [corporateAgreements, setCorporateAgreements] = useState()
  const [rateCards, setRateCards] = useState([]);
  const [show, setShow] = useState(false)


  console.log(apiData, `apiData`)
  const agreementsList = async () => {
    const res = await employerSettings.getEmployersList()
    console.log(res?.data?.agreement, `agreementList`)
    setCorporateAgreements(res?.data?.agreement)
  }

  useEffect(() => {
    agreementsList()
  }, [])

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const router = useRouter();

  let objOrderId = router.query.orderId;

  console.log(
    loggedInUser?.decodedTokenInfo?.facility?.facilityId,
    objOrderId,
    "logged in user id in billInfo"
  );

  const getItemsOfRateCard = async (rateCardId: any) => {
    const rateCardIdSchema = {
      rateCardId: rateCardId,
    };
    if (rateCardId) {
      const getItems = await conetnt.getRateCardByFilter(rateCardIdSchema);
      // setItemsOfSelectedRateCard(getItems?.data?.rateCard);
      // setAgreementLineItems(getItems?.data?.rateCard);
      console.log(getItems?.data?.rateCard, ` itemsList `)

    }

  };
  console.log(tableItemData, `tableitemdata`)

  const isCorporateNamesHandler = (event: any) => {
    let lineItems = {
      itemId: "",
      itemName: "",
      itemCode: "string",
      itemDescription: "",
      itemType: "",
      inclusions: [],
      status: "",
      statusLog: [],
      unitPrice: "",
      price: 0,
      quantity: 1,
      group: {
        groupId: "",
        groupName: "",
      },
      subGroup: {
        subGroupId: "",
        subGroupName: "",
      },
      remarks: "string",
    };
    let lineItemsArray: any = [];


    // getEmployerSettings();
    setRateCards([]);
    setTableItemData([]);
    let isCorporateNamesText =
      event.target.options[event.target.options.selectedIndex].text;
    let isCorporateNamesId = event.target.value;
    getItemsOfRateCard(isCorporateNamesId);
    setSelectedEmployerDetails({
      employeId: isCorporateNamesId,
      employeName: isCorporateNamesText,
    });
    corporateAgreements.map((agreements: any) => {

      if (agreements?.agreementId == isCorporateNamesId) {
        console.log(agreements?.skus, `itemdetails`)
        // setSkuItems(agreements?.skus)
        for (let lopa = 0; lopa < agreements?.skus.length; lopa++) {
          lineItems = {
            itemId: agreements?.skus?.[lopa]?.skuId,
            itemName: agreements?.skus?.[lopa]?.skuName,
            itemCode: agreements?.skus?.[lopa]?.skuCode,
            itemDescription: agreements?.skus?.[lopa]?.skuDescription,
            itemType: agreements?.skus?.[lopa]?.skuType,
            inclusions: agreements?.skus?.[lopa]?.inclusions ? agreements?.skus?.[lopa]?.inclusions : [],
            status: "", // will be added in fulfillments
            statusLog: [], // will be added in fulfillments
            unitPrice: agreements?.skus?.[lopa]?.skuPrice,
            quantity: agreements?.skus?.[lopa]?.quantity ? agreements?.skus?.[lopa]?.quantity : 1,
            price:
              agreements?.skus?.[lopa]?.skuPrice *
              (agreements?.skus?.[lopa]?.quantity ? agreements?.skus?.[lopa]?.quantity : 1),
            group: {
              groupId: agreements?.skus?.[lopa]?.skuGroup?.skuGroupId,
              groupName: agreements?.skus?.[lopa]?.skuGroup?.skuGroupName,
            },
            subGroup: {
              subGroupId: agreements?.skus?.[lopa]?.skuSubGroup?.skuSubGroupId,
              subGroupName: agreements?.skus?.[lopa]?.skuSubGroup?.skuSubGroupName,
            },
            remarks: "string",
          };
          lineItemsArray.push(lineItems)

        }







      }


    })
    console.log(lineItemsArray, `lineItems`)
    setTableItemData(lineItemsArray)
  };
  const showSlider = (e) => {
    setShow(true)
  }
  console.log(status, `sta`)

  return (
    <>

      <div className="p-4 sm:grid sm:grid-cols-8 sm:gap-4 sm:items-start sm:border-t sm:border-gray-200 sm:pt-5">
        <label htmlFor="agreement" className="block text-sm font-medium text-gray-700 sm:mt-px sm:pt-2">
          Coorporate Package
        </label>
        <div className="mt-1 sm:mt-0 sm:col-span-7 inline-flex items-center">
          <select
            id="agreement"
            name="agreement"
            autoComplete="agreement-name"
            defaultValue={apiData?.agreementInfo?.agreementId}
            onChange={(e) => isCorporateNamesHandler(e)}
            disabled={apiData.status == MedexOrderStatus.CLOSED}

            className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
          >{corporateAgreements ? corporateAgreements.map((context: any) => {
            return <option value={context?.agreementId}>{context.agreementName}</option>
          }) : null}

          </select>
          <div className="px-4">
            <button
              onClick={() => showSlider(true)}
              disabled={apiData.status == MedexOrderStatus.CLOSED}

              className={apiData.status == MedexOrderStatus.CLOSED ? "underline text-gray-500 mt-2 mr-2 cursor-pointer" : "underline text-blue-800 mt-2 mr-2 cursor-pointer"}>              View Items
            </button>
          </div>
        </div>

      </div>

      <Slider
        show={show} setShow={setShow} tableItemData={tableItemData} />
    </>
  );
};

export default BillInfo;
