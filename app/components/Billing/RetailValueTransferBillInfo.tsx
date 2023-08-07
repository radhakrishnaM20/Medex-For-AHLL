//@ts-noCheck

import React, { useEffect, useState } from "react";
import { PREFERENCE_TYPES } from "../../constants";
import {
  DiscountApplyingAs,
  DiscountStatus,
  DiscountType,
  LineItemStatus,
  ValueTransferItemStatus,
} from "../../models/MedexOrder";
import iamService from "../../services/iam.service";
import ratecardService from "../../services/ratecards.service";
import MedexCombobox from "../../utilities/combobox";
import { useAppSelector } from "../../redux/hooks";
import RetialValueTransferTable from "./RetialValueTransferTable";
import AlertMesseages from "./AlertMesseages";
import Loader from "./Loader";
import CustomPriceRemarks from "./CustomPriceRemarks";
import Message from "../Billing/Message";

function RetailValueTransferBillInfo({
  tableItemData,
  setTableItemData,
  apiData,
  setApiData,
  refundDetailsBank,
  setRefundDetailsBank,
}: any) {
  const [allSku, setAllSku] = useState([]);
  const [selectedItemForValueTransfer, setSelectedItemForValueTransfer] =
    useState([]);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [modifiedTableItemData, setModifiedTableItemData] = useState([]);
  const [loaderForPackage, setLoaderForPackage] = useState(true);
  const [collectRefundDetails, setCollectRefundDetails] = useState(false)

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  let getScopes: any = [];

  getScopes = useAppSelector((state: any) => state?.preferences);
  const getTaxAmount = (contest: any, taxGroups: any) => {
    const taxGroup = taxGroups.find(
      (group: any) => group?.taxGroupId === contest?.taxGroupInfo?.taxGroupId
    );
    let totalTaxPer = 0;
    taxGroup?.taxes?.forEach(
      (tax: any) =>
        (totalTaxPer = Number(totalTaxPer) + Number(tax?.taxPercentage))
    );
    return {
      taxAmount: contest?.price * (totalTaxPer / 100),
      taxGroup,
      taxAfterDiscount: Number(
        (
          Number(contest?.priceAfterDiscount) *
          (Number(totalTaxPer) / 100)
        ).toFixed(2)
      ),
    };
  };

  const getBankDetails = (e: any) => {
    const { name, value } = e.target;

    // Adding validations for each field
    let newValue = value;
    if (name === "accountName") {
      // Allow only alphabets and spaces
      newValue = value.replace(/[^a-zA-Z\s]/g, "");
    } else if (name === "accountNo") {
      // Allow only numbers
      newValue = value.replace(/\D/g, "");
    } else if (name === "ifsc") {
      // Allow only alphanumeric characters
      newValue = value.replace(/[^a-zA-Z0-9]/g, "");
    } else if (name === "bankName") {
      // Allow only alphabets and spaces
      newValue = value.replace(/[^a-zA-Z\s]/g, "");
    }

    setRefundDetailsBank({
      ...refundDetailsBank,
      [name]: newValue,
    });
  };

  const getItems = async () => {
    const collectRateCardId: any = [];
    if (getScopes?.length > 0) {
      const scopesFromPreference = getScopes?.filter(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.RATE_CARDS
      );
      scopesFromPreference?.[0]?.preferenceInfo?.rateCards?.map(
        (rateCardIds: any) => {
          collectRateCardId.push(rateCardIds.rateCardId);
        }
      );
    }
    const skuFromRateCards = await ratecardService.allRateCardSkus(
      collectRateCardId
    );

    const newSkuSchema = skuFromRateCards?.data?.rateCards?.flatMap(
      (item: any) =>
        item?.skus
          ?.filter((sku: any) => sku.skuType === "package")
          .map((sku: any) => ({
            clientId: item?.clientId,
            clientName: item?.clientName,
            effectiveFrom: item?.effectiveFrom,
            effectiveTo: item?.effectiveTo,
            isActive: item?.isActive,
            rateCardId: item?.rateCardId,
            rateCardName: item?.rateCardName,
            skuCode: sku.skuCode,
            skuId: sku.skuId,
            skuName: sku.skuName,
            skuType: sku.skuType,
            uniqueId: `${sku.skuId}${item?.rateCardId}`,
          }))
    );

    setAllSku(newSkuSchema);
    setLoaderForPackage(false);
  };

  const showRefundDetails = async (valueTransferTableData : any) => {
    let totalPackagesAmount = 0;
    let totalVTReqAmount = 0;

    tableItemData?.map((itemData: any) => {
      if (
        itemData?.valueTransfer ===
        ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED
      ) {
        totalPackagesAmount =
          totalPackagesAmount + itemData?.totalAfterDiscount;
      }
    });
    valueTransferTableData?.map((VTData) => {
      totalVTReqAmount = totalVTReqAmount + VTData?.totalAfterDiscount;
    });
    console.log(
      totalPackagesAmount,
      totalVTReqAmount,
      totalVTReqAmount > totalPackagesAmount,
      "value transfer raised itemsxx"
    );
    if (totalVTReqAmount < totalPackagesAmount && valueTransferTableData?.length > 0) {
      setCollectRefundDetails(true);
    }
    else {
      setCollectRefundDetails(false)
    }
  }

  const addValueTransferPackage = async (item: any) => {
    let abortFunction = false;
    let itemsAllowedForValueTransfer = 0;

    tableItemData?.filter((itemData: any) => {
      if (
        itemData?.valueTransfer ===
        ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED
      ) {
        itemsAllowedForValueTransfer = itemsAllowedForValueTransfer + 1;
      }
      if (itemData.itemId === item.skuId) {
        setAlertMessage("Package already exist in order");
        setAlertMessageStatus(true);
        abortFunction = true;
      }
    });

    if (modifiedTableItemData?.length >= itemsAllowedForValueTransfer) {
      setAlertMessage(
        `only ${itemsAllowedForValueTransfer} items are selected for value transfer`
      );
      setAlertMessageStatus(true);
      return;
    }
    if (modifiedTableItemData?.length) {
      modifiedTableItemData?.filter((itemData: any) => {
        if (itemData.itemId === item.skuId) {
          setAlertMessage("Package already exist in selected table");
          setAlertMessageStatus(true);
          abortFunction = true;
          return;
        }
      });
    }

    if (abortFunction) {
      return;
    }

    const getSku = await iamService.getSkuDetailsFromSkuIdAndRateCardId(
      item.rateCardId,
      item?.skuId
    );
    const skuItem = getSku?.data?.ratecardSku;

    const valueTransferTableData: any = [...modifiedTableItemData];

    let discountApplicableInfo = {
      isDiscountApplicable: skuItem?.sku?.isDiscountApplicable
        ? skuItem?.sku?.isDiscountApplicable
        : false,
      discountType: apiData?.discountInfo?.discountInfo?.discountType,
      discount: Number(apiData?.discountInfo?.discountInfo?.discountValue), //skuItem?.sku?.discountPercent ? skuItem?.sku?.discountPercent : 0,
    };

    let inclusions = [];
    for (let j = 0; j < skuItem?.sku?.inclusions?.length; j++) {
      let objInclusionsSchema: any = {};
      objInclusionsSchema.itemId = skuItem?.sku?.inclusions?.[j]?.skuId;
      objInclusionsSchema.itemName = skuItem?.sku?.inclusions?.[j]?.skuName;
      objInclusionsSchema.itemCode = skuItem?.sku?.inclusions?.[j]?.skuCode;
      objInclusionsSchema.isCombinedTest =
        skuItem?.sku?.inclusions?.[j]?.isCombinedTest;
      objInclusionsSchema.isConsentRequired =
        skuItem?.sku?.inclusions?.[j]?.isConsentRequired;

      objInclusionsSchema.itemDescription =
        skuItem?.sku?.inclusions?.[j]?.skuDescription;
      objInclusionsSchema.itemType = skuItem?.sku?.inclusions?.[j]?.skuType;
      objInclusionsSchema.status = LineItemStatus.CREATED;
      (objInclusionsSchema.cancelRequestRaised = false),
        (objInclusionsSchema.statusLog = []);
      objInclusionsSchema.unitPrice = Number(
        skuItem?.sku?.inclusions?.[j]?.skuPrice
      );
      objInclusionsSchema.quantity = Number(
        skuItem?.sku?.inclusions?.[j]?.quantity
      )
        ? skuItem?.sku?.inclusions?.[j]?.quantity
        : 1;
      objInclusionsSchema.price =
        Number(skuItem?.sku?.inclusions?.[j]?.skuPrice) * 1;
      objInclusionsSchema.group = {
        groupId: skuItem?.sku?.inclusions?.[j]?.skuGroup?.skuGroupId,
        groupName: skuItem?.sku?.inclusions?.[j]?.skuGroup?.skuGroupName,
      };
      objInclusionsSchema.subGroup = {
        subGroupId: skuItem?.sku?.inclusions?.[j]?.skuSubGroup?.skuSubGroupId,
        subGroupName:
          skuItem?.sku?.inclusions?.[j]?.skuSubGroup?.skuSubGroupName,
      };

      objInclusionsSchema.taxGroupInfo = skuItem?.sku?.inclusions?.[j].taxGroup
        ? skuItem?.sku?.inclusions?.[j].taxGroup
        : "";
      (objInclusionsSchema.serviceType =
        skuItem?.sku?.inclusions?.[j]?.serviceType),
        (objInclusionsSchema.sampleTypeInfo = {
          sampleTypeId:
            skuItem?.sku?.inclusions?.[j]?.sampleTypeInfo?.sampleTypeId,
          sampleTypeName:
            skuItem?.sku?.inclusions?.[j]?.sampleTypeInfo?.sampleTypeName,
        }),
        (objInclusionsSchema.departmentInfo = {
          departmentId:
            skuItem?.sku?.inclusions?.[j]?.departmentInfo?.departmentId,
          departmentName:
            skuItem?.sku?.inclusions?.[j]?.departmentInfo?.departmentName,
        }),
        (objInclusionsSchema.taxGroupInfo = skuItem?.sku?.inclusions?.[j]
          .taxGroup
          ? skuItem?.sku?.inclusions?.[j].taxGroup
          : "");

      inclusions.push(objInclusionsSchema);
    }

    let lineItemsSchema = {
      rateCardInfo: {
        rateCardId: skuItem?.rateCardId,
        rateCardName: skuItem?.rateCardName,
      },
      itemId: skuItem?.sku?.skuId,
      itemName: skuItem?.sku?.skuName,
      itemCode: skuItem?.sku?.skuCode,
      itemDescription: skuItem?.sku?.skuDescription,
      itemType: skuItem?.sku?.skuType,
      serviceType: skuItem?.sku?.serviceType,
      status: LineItemStatus.CREATED,
      cancelRequestRaised: false,
      inclusions: inclusions,
      parameters: skuItem?.sku?.parameters ? skuItem?.sku?.parameters : [],
      sampleTypeInfo: skuItem?.sku?.sampleTypeInfo
        ? skuItem?.sku?.sampleTypeInfo
        : {},
      isFullAmountApplicable: skuItem?.sku?.isFullAmountApplicable
        ? skuItem?.sku?.isFullAmountApplicable
        : false,
      quantity: Number(skuItem?.sku?.skuQuantity)
        ? Number(skuItem?.sku?.skuQuantity)
        : 1,
      group: skuItem?.sku?.skuGroup,
      subGroup: skuItem?.sku?.subGroup,
      taxGroupInfo: {
        taxGroupId: skuItem?.sku?.taxGroup?.taxGroupId,
        taxGroupName: skuItem?.sku?.taxGroup?.taxGroupName,
      },
      taxGroup: {},
      taxAmount: 0,
      taxAfterDiscount: 0,
      unitPrice: Number(skuItem?.sku?.skuPrice),
      price:
        Number(skuItem?.sku?.skuPrice) *
        (Number(skuItem?.sku?.skuQuantity)
          ? Number(skuItem?.sku?.skuQuantity)
          : 1),

      netValue:
        Number(skuItem?.sku?.skuPrice) *
          (Number(skuItem?.sku?.skuQuantity)
            ? Number(skuItem?.sku?.skuQuantity)
            : 1) +
        0,
      totalAmount:
        Number(skuItem?.sku?.skuPrice) *
          (Number(skuItem?.sku?.skuQuantity)
            ? Number(skuItem?.sku?.skuQuantity)
            : 1) +
        0,
      priceAfterDiscount:
        skuItem?.sku?.isDiscountApplicable === true
          ? discountApplicableInfo?.discountType === DiscountType?.PERCENTAGE
            ? (Number(skuItem?.sku?.skuPrice) *
                Number(skuItem?.sku?.skuQuantity) *
                (100 - Number(discountApplicableInfo?.discount))) /
              100
            : Number(skuItem?.sku?.skuPrice) * Number(skuItem?.sku?.skuQuantity)
          : Number(skuItem?.sku?.skuPrice) * Number(skuItem?.sku?.skuQuantity),
      // skuItem?.sku?.isDiscountApplicable === true &&
      //   skuItem?.sku?.discountPercent &&
      //   !apiData?.discountInfo?.planId
      //   ? skuItem?.sku?.skuPrice * skuItem?.sku?.skuQuantity -
      //   (skuItem?.sku?.skuPrice *
      //     skuItem?.sku?.skuQuantity *
      //     skuItem?.sku?.discountPercent) /
      //   100
      //   : skuItem?.sku?.skuPrice,
      totalAfterDiscount:
        skuItem?.sku?.isDiscountApplicable === true
          ? discountApplicableInfo?.discountType === DiscountType?.PERCENTAGE
            ? (Number(skuItem?.sku?.skuPrice) *
                Number(skuItem?.sku?.skuQuantity) *
                (100 - Number(discountApplicableInfo?.discount))) /
              100
            : Number(skuItem?.sku?.skuPrice) * Number(skuItem?.sku?.skuQuantity)
          : Number(skuItem?.sku?.skuPrice) * Number(skuItem?.sku?.skuQuantity),
      // (skuItem?.sku?.isDiscountApplicable === true &&
      //   skuItem?.sku?.discountPercent &&
      //   !apiData?.discountInfo?.planId
      //   ? skuItem?.sku?.skuPrice * skuItem?.sku?.skuQuantity -
      //   (skuItem?.sku?.skuPrice *
      //     skuItem?.sku?.skuQuantity *
      //     skuItem?.sku?.discountPercent) /
      //   100
      //   : skuItem?.sku?.skuPrice) + 0,
      isDiscountApplicable: skuItem?.sku?.isDiscountApplicable
        ? skuItem?.sku?.isDiscountApplicable
        : false,
      discountInfo: discountApplicableInfo,
      targetFacilityInfo: skuItem?.fulfillFacilityInfo,
      remarks: "",
    };

    (lineItemsSchema.priceAfterDiscount = Number(
      Number(lineItemsSchema?.priceAfterDiscount).toFixed(2)
    )),
      (lineItemsSchema.totalAfterDiscount = Number(
        Number(lineItemsSchema?.totalAfterDiscount).toFixed(2)
      ));

    const taxGroups = (await iamService.getTaxGroups())?.data?.taxGroups;
    const { taxAmount, taxGroup, taxAfterDiscount } = getTaxAmount(
      lineItemsSchema,
      taxGroups
    );
    // lineItemsSchema.taxGroupInfo=taxGroup

    if (
      Number(apiData?.discountInfo?.discountInfo?.discountValue) > 0 &&
      apiData?.discountInfo?.planCategory !==
        DiscountApplyingAs.DiscretionaryDiscount &&
      (apiData?.discountInfo?.discountStatus === DiscountStatus.approved ||
        apiData?.discountInfo?.discountStatus === DiscountStatus.canProceed)
    ) {
      let discount =
        lineItemsSchema?.isDiscountApplicable === true
          ? Number(apiData?.discountInfo?.discountInfo?.discountValue)
          : 0;
      let price = Number(lineItemsSchema?.price);
      let totalAmount = Number(lineItemsSchema?.totalAmount); //because need to update totalAfterDiscount with new discount
      let tempTotalAfterDiscount = 0;
      let tempPriceAfterDiscount = 0;
      lineItemsSchema.discountInfo.discount = discount;

      lineItemsSchema.discountInfo.discountType =
        apiData?.discountInfo?.discountInfo?.discountType;

      tempTotalAfterDiscount =
        lineItemsSchema?.isDiscountApplicable === true
          ? price - (price * discount) / 100
          : price;
      lineItemsSchema.priceAfterDiscount = Number(
        Number(tempTotalAfterDiscount).toFixed(2)
      );
      tempPriceAfterDiscount = lineItemsSchema?.isDiscountApplicable
        ? totalAmount - (totalAmount * discount) / 100
        : totalAmount;
      lineItemsSchema.totalAfterDiscount = Number(
        Number(tempPriceAfterDiscount).toFixed(2)
      );
    }

    if (taxAmount || taxAfterDiscount) {
      lineItemsSchema.taxAmount = Number(taxAmount);
      lineItemsSchema.taxAfterDiscount = Number(taxAfterDiscount);
      lineItemsSchema.totalAmount =
        skuItem?.sku?.skuPrice *
          (skuItem?.sku?.skuQuantity ? skuItem?.sku?.skuQuantity : 1) +
        taxAmount;
      lineItemsSchema.totalAmount = Number(
        Number(lineItemsSchema.totalAmount).toFixed(2)
      );
      lineItemsSchema.netValue =
        skuItem?.sku?.skuPrice *
          (skuItem?.sku?.skuQuantity ? skuItem?.sku?.skuQuantity : 1) +
        taxAmount;
      lineItemsSchema.netValue = Number(
        Number(lineItemsSchema?.netValue).toFixed(2)
      );
      let tempData =
        skuItem?.sku?.skuPrice * skuItem?.sku?.skuQuantity -
        (skuItem?.sku?.skuPrice *
          skuItem?.sku?.skuQuantity *
          skuItem?.sku?.discountPercent) /
          100;
      lineItemsSchema.totalAfterDiscount =
        Number(lineItemsSchema?.totalAfterDiscount) + Number(taxAfterDiscount);
      lineItemsSchema.totalAfterDiscount = Number(
        Number(lineItemsSchema?.totalAfterDiscount).toFixed(2)
      );
      // (skuItem?.sku?.isDiscountApplicable === true &&
      //   skuItem?.sku?.discountPercent &&
      //   !apiData?.discountInfo?.planId
      //   ? skuItem?.sku?.skuPrice * skuItem?.sku?.skuQuantity -
      //   (skuItem?.sku?.skuPrice *
      //     skuItem?.sku?.skuQuantity *
      //     skuItem?.sku?.discountPercent) /
      //   100
      //   : skuItem?.sku?.skuPrice) + taxAfterDiscount
      lineItemsSchema.taxGroup = taxGroup;
    }
    console.log("valuetransfer check vals", lineItemsSchema);
    let tempApiData = { ...apiData };
    valueTransferTableData.push(lineItemsSchema);
    setModifiedTableItemData(valueTransferTableData);

    const objValueTransfer = {
      lineItems: valueTransferTableData,
    };

    showRefundDetails(valueTransferTableData)

    tempApiData.valueTransferInfo = objValueTransfer;
    setApiData(tempApiData);
    return;
  };

  useEffect(() => {
    getItems();
  }, [getScopes?.length]);

  return (
    <div>
      <div className="w-full py-4 pb-10 h-full">
        <div className="border-t p-4 grid grid-cols-4 mb-24 ">
          <div className="col-span-4 sm:grid sm:grid-cols-6 sm:gap-4 sm:items-center  ">
            <label
              htmlFor="country"
              className="col-span-1  block text-md font-medium text-gray-700 sm:mt-px sm:pt-2 -ml-4 "
            >
              Add Package
            </label>
            <div className="sm:col-span-4 items-center text-sm text-gray-900 ml-7 w-full">
              <MedexCombobox
                array={allSku}
                idKey="uniqueId"
                nameKey="skuName"
                onSelect={addValueTransferPackage}
                content-align="left"
              />
            </div>
            <div className="sm:col-span-1 mr-16 mb-6 items-center text-sm text-gray-900  w-full">
              {loaderForPackage ? <Loader /> : null}
            </div>
          </div>
        </div>
        {apiData?.valueTransferInfo?.lineItems?.length ? (
          <RetialValueTransferTable
            itemData={modifiedTableItemData}
            setItemData={setModifiedTableItemData}
            apiData={apiData}
            setApiData={setApiData}
            showRefundDetails = {showRefundDetails}
          />
        ) : null}
        {collectRefundDetails ? (
          <div className = "pt-4">
           {console.log("collectRefundDetailscollectRefundDetails", collectRefundDetails)}
            <div className="text-left px-5">
              <label className="text-sm">
                Refund Mode <span className="text-red-600 pr-2">*</span>
              </label>
              <select
                id="refundMode"
                name="refundMode"
                value={refundDetailsBank?.refundMode}
                onChange={(e) => getBankDetails(e)}
              >
                <option value=""> Select </option>
                <option value="refundable">Refundable</option>
                <option value="nonRefundable">Non-Refundable</option>
              </select>
            </div>

            <Message
              ApiData={apiData}
              refundDetailsBank={refundDetailsBank}
              setRefundDetailsBank={setRefundDetailsBank}
              getBankDetails={getBankDetails}
            />
          </div>
        ) : null}
      </div>
      <AlertMesseages
        open={alertMessageStatus}
        setOpen={setAlertMessageStatus}
        message={alertMessage}
      />
    </div>
  );
}

export default RetailValueTransferBillInfo;
