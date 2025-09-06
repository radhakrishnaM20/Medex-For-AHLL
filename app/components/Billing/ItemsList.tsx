import { useState, useEffect, useCallback } from "react";
import { DISCOUNT_APPLICABLE_TYPE, DISCOUNT_TYPES, DiscountApplyingAs, DiscountStatus, DiscountType, MedexOrderType, truncateToDecimals, truncateToFixed } from "../../models/MedexOrder";
import { useAppSelector } from "../../redux/hooks";
import CorporateItemsList from "./ItemLists/CorporateItemsList";
import RetailItemsList from "./ItemLists/RetailItemsList";
import CustomItemsList from "./ItemLists/CustomItemsList";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import { Sku_Category, Sku_Type } from "../../models/MedexSku";
import { NextRouter, useRouter } from "next/router";
import { table } from "console";



let corpTaxAmountSum = 0;

const ItemsList = ({
  tableItemData,
  setTableItemData,
  ApiData,
  updateHandler,
  setApiSchemaData,
  setHideCancel,
  hidecancel,
  mappedItems,
  setMappedItems,
  disable,
  isDiscountEnabled,
  cancelledItems,
  setCancelledItems,
  setItemSelectedForValueTransfer,
  cancelApproval,
  approvalsList,
  setApprovalsList,
  setActionDisabled,
  actionDisabled,
  applyDiscountPlan,
  discountInfo,
  // applyDiscountForDiscretionaryDiscount,
  setCheckOutButtonDisbale,
  setLoading, setShown, serviceWiseDiscount,
  discretionaryPercentage,
  setDiscretionaryPercentage,
  discretionaryDiscountable,
  setDiscretionaryDiscountable,
  setAuthorityApproverForDiscretionary,
  discountApprover,
  setDiscountApprover,
  discretionaryDiscountApprovers,
  setDiscretionaryDiscountApprovers,
  setCleardiscountButtonDisbale
}: any) => {
  const router: NextRouter = useRouter();
  const [show, setShow] = useState(false);
  const [customShow, setCustomShow] = useState(false);
  const [sliderInclusions, setSliderInclusions] = useState([]);
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [priceOfItemForCustom, setPriceOfItemForCustom] = useState<any>();
  const [open, setopen] = useState(false);
  const [selectedTaxGroup, setSelectedTaxGroup] = useState<any>();
  const [getDiscountMode, setDiscountMode] = useState(null);
  const [corporateTaxAmount, setCorporateTaxAmount] = useState<number>(0);
  const [customAttributes, setCustomAttributes] = useState("");

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  let getScopes: any = [];
  getScopes = useAppSelector((state: any) => state?.preferences);


  useEffect(() => {

    (async () => {

      // debugger;
      if (tableItemData?.length > 0 && (router?.pathname?.includes('quickEnquiry') || ApiData?.visitId)) {//&& ApiData?.visitId
        const taxGroups = (await iamService.getTaxGroups())?.data?.taxGroups;
        // debugger;
        // console.log(serviceWiseDiscount, "serviceWiseDiscountserviceWiseDiscount");
        if (serviceWiseDiscount?.discountMode === DiscountType?.RUPEE && Number(truncateToFixed(Number(ApiData?.totalAmount), 2)) < Number(discretionaryDiscountable)) {
          setDiscretionaryPercentage(() => Number(0));
          setDiscretionaryDiscountable(() => 0);
          if (ApiData?.discountInfo?.discountInfo?.discountValue >= 0) {
            ApiData.discountInfo.discountInfo.discountValue = Number(0) || 0;
            ApiData.discountInfo.discountInfo.discountType = "";
          }
        }
        // debugger;
        if (ApiData?.orderType === MedexOrderType?.RETAIL) {
          tableItemData = await retailItemsCalculation(tableItemData, taxGroups);
        }
        else if (ApiData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {
          tableItemData = await corporateItemsCalculation(tableItemData, taxGroups);
        }

        updateMappedItems();
        setShown(() => true);
      }
    })();
  }, [tableItemData, ApiData?.discountInfo, ApiData?.totalAmount]);

  const retailItemsCalculation = async (tableData: any, taxGroups: any) => {
    // debugger;
    let taxTypes = getScopes?.find(
      (AllScopes: any) =>
        AllScopes?.preferenceType === PREFERENCE_TYPES?.TAX_TYPES
    )?.preferenceInfo?.taxTypes;

    for (const data of tableData) {
      if (data) {
        const { taxAmount, taxGroup, taxAfterDiscount, taxAmounts } =
          await getTaxAmount(data, taxGroups, taxTypes);

        const netValue = Number(
          (
            taxAmount
              ? truncateToDecimals(Number(taxAmount), 2)
              : 0) + (data?.price ? data.price : 0)
        );
        data.netValue = Number(netValue);
        data.taxAmount = Number(taxAmount);
        data.taxAfterDiscount = Number(taxAmount);
        data.priceAfterDiscount = Number(data?.price ? data.price : 0);
        data.totalAfterDiscount = Number(netValue);
        data.customerAmount = Number(netValue);

        if (data?.isWaivedOff) {
          data.priceAfterDiscount = 0;  //Number(data.priceAfterDiscount) - Number(data?.price ? Number(data.price) * Number(data?.discountInfo?.discount) / 100 : 0);
          data.totalAfterDiscount = 0; //Number(data.totalAfterDiscount) - Number(Number((Number(netValue) * Number(data?.discountInfo?.discount) / 100)));
        }
        data.customerAmount = Number(data?.totalAfterDiscount);

        // debugger;

        if (data?.discountInfo?.isDiscountApplicable === true && ApiData?.discountInfo?.planCategory?.length > 0 && ApiData?.discountInfo?.planCategory !== DiscountApplyingAs?.DiscretionaryDiscount && ApiData?.discountInfo?.planCategory !== DiscountApplyingAs?.ServiceWise_Discount && ApiData?.discountInfo?.discountStatus !== DiscountStatus?.rejected) {
          // debugger;
          if (data?.discountInfo?.discountType === DiscountType?.PERCENTAGE && data?.discountInfo?.discount > 0) {
            console.log(taxAmount, data?.sponsorTaxAmount, ApiData, data, "ApiData?.discountInfo?.planCategory - 122222");

            let objDiscValue: number = Number((100 - Number(data?.discountInfo?.discount)).toFixed(10));
            data.taxAfterDiscount = Number(Number(Number((Number(taxAmount)) * objDiscValue) / 100));
            data.sponsorTaxAmount = Number(Number((data?.sponsorTaxAmount * (data?.sponsorshipInfo?.sponsorship) || 0) / 100) * ((100 - Number(data?.discountInfo?.discount)) / 100));
            data.priceAfterDiscount = Number((Number(data?.priceAfterDiscount) * Number((objDiscValue) / 100)));
            data.totalAfterDiscount = Number(Number((Number(data?.totalAfterDiscount) * Number((objDiscValue) / 100))));
            data.sponsorshipAmount = Number(Number((Number(data?.totalAfterDiscount) * Number((data?.sponsorshipInfo?.sponsorship || 0) / 100))));
            data.customerAmount = Number((Number(data?.totalAfterDiscount) - Number(data?.sponsorshipAmount)));

          } else if (data?.discountInfo?.discountType === DiscountType?.RUPEE && data?.discountInfo?.discount > 0) {
            data.taxAfterDiscount = Number((Number(taxAmount) - Number(data?.discountInfo?.discount)) < 0 ? 0 : (Number(taxAfterDiscount) - Number(data?.discountInfo?.discount)));
            data.sponsorTaxAmount = Number(Number((taxAfterDiscount * data?.sponsorshipInfo?.sponsorship) / 100));
            data.priceAfterDiscount = Number(data?.priceAfterDiscount) - Number(data?.discountInfo?.discount) < 0 ? 0 : Number((Number(data?.priceAfterDiscount) - Number(data?.discountInfo?.discount)));
            data.totalAfterDiscount = Number(data?.totalAfterDiscount) - Number(data?.discountInfo?.discount) < 0 ? 0 : Number(Number(Number(data?.totalAfterDiscount) - Number(data?.discountInfo?.discount)));
            data.sponsorshipAmount = Number(Number((Number(data?.sponsorshipAmount) * Number(data?.discountInfo?.discount / 100))));
            data.customerAmount = Number((Number(data?.totalAfterDiscount) - Number((data?.sponsorshipAmount))));
          }
        }
        else if (ApiData?.discountInfo?.planCategory === DiscountApplyingAs?.DiscretionaryDiscount && ApiData?.discountInfo?.planName === DISCOUNT_TYPES?.DISCRETIONARY && ApiData?.discountInfo?.discountStatus !== DiscountStatus?.rejected) {
          console.log(data, "without discount plan");
          // debugger;
          if (data?.itemType === Sku_Type?.REGISTRATION && data?.isWaivedOff === true) {
            data.taxAfterDiscount = 0;
            data.priceAfterDiscount = 0;
            data.totalAfterDiscount = 0;
            data.customerAmount = 0;
          }
          else {
            data.taxAfterDiscount = Number(Number(Number((Number(taxAmount) * (100 - Number(ApiData?.discountInfo?.discountInfo?.discountValue))) / 100)));
            data.priceAfterDiscount = Number(Number((Number(data?.priceAfterDiscount) * Number((100 - ApiData?.discountInfo?.discountInfo?.discountValue) / 100))));
            let objdiscountAmount = (Number(ApiData?.discountInfo?.discountInfo?.discountValue) / 100);
            objdiscountAmount = Number(data?.totalAfterDiscount) * Number(objdiscountAmount);
            data.totalAfterDiscount = Number(Number((Number(data?.totalAfterDiscount) - Number(objdiscountAmount))));
            data.customerAmount = Number((Number(data?.totalAfterDiscount)));
          }
        }
        else if (ApiData?.discountInfo?.planCategory === DiscountApplyingAs?.ServiceWise_Discount && ApiData?.discountInfo?.planName === DISCOUNT_TYPES?.SERVICE_WISE && ApiData?.discountInfo?.discountStatus !== DiscountStatus?.rejected) {
          // debugger;
          console.log(ApiData?.discountInfo?.planCategory, data, "without discount plan");
          if (data?.itemType === Sku_Type?.REGISTRATION && data?.isWaivedOff === true) {
            data.serviceWiseAmount = 0;// data.netValue;
            data.taxAfterDiscount = 0;
            data.priceAfterDiscount = 0;
            data.totalAfterDiscount = 0;
            data.customerAmount = 0;

            let objCalculatePercentage = 100;

            let discountInfo: any = {
              isDiscountApplicable: true,
              discountType: DiscountType?.PERCENTAGE,
              discount: Number(objCalculatePercentage),
              discountRule: {
                applicableType: DISCOUNT_APPLICABLE_TYPE?.SKU,
                applicableToId: data?.itemId,
                applicableTo: data?.itemName,
                discountType: DiscountType?.PERCENTAGE,
                discountValue: Number(objCalculatePercentage),
                priority: 1
              }
            }

            data.discountInfo = discountInfo;

          } else {
            // debugger;
            console.log(data, ApiData?.discountInfo?.discountInfo?.discountValue, "without discount plan");

            let objDiscValue1: number = Number((100 - Number(data?.discountInfo?.discount)).toFixed(10));
            data.taxAfterDiscount = Number(taxAmount) * objDiscValue1;
            data.taxAfterDiscount = Number(data.taxAfterDiscount / 100);
            //Number((Number(taxAmount) * (100 - Number(data?.discountInfo?.discount))) / 100));
            data.priceAfterDiscount = Number(data?.priceAfterDiscount) * objDiscValue1;
            data.priceAfterDiscount = (Number(data.priceAfterDiscount / 100));
            // Number(Number(data?.priceAfterDiscount) * Number((100 - Number(data?.discountInfo?.discount)) / 100));
            data.totalAfterDiscount = Number(data?.totalAfterDiscount) * objDiscValue1;
            data.totalAfterDiscount = Number(truncateToFixed(Number(data.totalAfterDiscount / 100), 2));
            // Number((Number(data?.totalAfterDiscount) * Number((100 - Number(data?.discountInfo?.discount)) / 100)));
            data.customerAmount = Number(data?.totalAfterDiscount);

          }
        }
        else {
          data.taxAfterDiscount = Number(Number(Number((Number(taxAmount)))));
          data.priceAfterDiscount = Number((Number(data?.priceAfterDiscount)));
          data.totalAfterDiscount = Number(Number((Number(data?.totalAfterDiscount))));
          data.customerAmount = Number((Number(data?.totalAfterDiscount)));
        }
        data.discountAmount = Number((Number(data?.netValue) - Number(data?.totalAfterDiscount)));
        data.taxAmounts = taxAmounts;
        data.taxGroup = taxGroup;

        //#region 
        // if (((data?.discountInfo?.isDiscountApplicable === true && (ApiData?.discountInfo?.planCategory?.length > 0 && ApiData?.discountInfo?.planCategory !== DiscountApplyingAs?.DiscretionaryDiscount)) || (ApiData?.discountInfo?.planCategory === DiscountApplyingAs?.DiscretionaryDiscount && ApiData?.discountInfo?.discountStatus !== DiscountStatus?.rejected))) {
        //   if (data?.discountInfo?.discountType === DiscountType?.PERCENTAGE && data?.discountInfo?.discount > 0) {
        //     console.log(taxAmount, data?.sponsorTaxAmount, ApiData, data, "ApiData?.discountInfo?.planCategory");
        //     data.taxAfterDiscount = Number(Number(Number((Number(taxAmount)) * (100 - Number(data?.discountInfo?.discount))) / 100)?.toFixed(4));
        //     data.sponsorTaxAmount = Number(Number((data?.sponsorTaxAmount * (data?.sponsorshipInfo?.sponsorship) || 0) / 100) * ((100 - Number(data?.discountInfo?.discount)) / 100))?.toFixed(2);
        //     data.priceAfterDiscount = Number((Number(data?.priceAfterDiscount) * Number((100 - data?.discountInfo?.discount) / 100))?.toFixed(4));
        //     data.totalAfterDiscount = Number(Number((Number(data?.totalAfterDiscount) * Number((100 - data?.discountInfo?.discount) / 100)))?.toFixed(4));
        //     data.sponsorshipAmount = Number(Number((Number(data?.totalAfterDiscount) * Number((data?.sponsorshipInfo?.sponsorship || 0) / 100)))?.toFixed(4));
        //     data.customerAmount = Number((Number(data?.totalAfterDiscount) - Number(data?.sponsorshipAmount))?.toFixed(4));

        //   } else if (data?.discountInfo?.discountType === DiscountType?.RUPEE && data?.discountInfo?.discount > 0) {
        //     data.taxAfterDiscount = Number((Number(taxAmount) - Number(data?.discountInfo?.discount)) < 0 ? 0 : (Number(taxAfterDiscount) - Number(data?.discountInfo?.discount)));
        //     data.sponsorTaxAmount = Number(Number((taxAfterDiscount * data?.sponsorshipInfo?.sponsorship) / 100))?.toFixed(4);
        //     data.priceAfterDiscount = Number(data?.priceAfterDiscount) - Number(data?.discountInfo?.discount) < 0 ? 0 : Number((Number(data?.priceAfterDiscount) - Number(data?.discountInfo?.discount))?.toFixed(4));
        //     data.totalAfterDiscount = Number(data?.totalAfterDiscount) - Number(data?.discountInfo?.discount) < 0 ? 0 : Number(Number(Number(data?.totalAfterDiscount) - Number(data?.discountInfo?.discount))?.toFixed(4));
        //     data.sponsorshipAmount = Number(Number((Number(data?.sponsorshipAmount) * Number(data?.discountInfo?.discount / 100)))?.toFixed(4));
        //     data.customerAmount = Number((Number(data?.totalAfterDiscount) - Number((data?.sponsorshipAmount)))?.toFixed(4));
        //   }
        //   else if (ApiData?.discountInfo?.planCategory === DiscountApplyingAs?.DiscretionaryDiscount && ApiData?.discountInfo?.planName === DISCOUNT_TYPES?.DISCRETIONARY && ApiData?.discountInfo?.discountStatus !== DiscountStatus?.rejected && data.itemType !== Sku_Type.REGISTRATION) {
        //     console.log(data, "without discount plan");
        //     data.taxAfterDiscount = Number(Number(Number((Number(taxAmount) - Number(data?.sponsorTaxAmount ? data?.sponsorTaxAmount : 0)) * (100 - Number(ApiData?.discountInfo?.discountInfo?.discountValue))) / 100)?.toFixed(4));
        //     data.sponsorTaxAmount = Number(Number((taxAfterDiscount * data?.sponsorshipInfo?.sponsorship) / 100))?.toFixed(4);
        //     data.priceAfterDiscount = Number((Number(data?.priceAfterDiscount) * Number((100 - ApiData?.discountInfo?.discountInfo?.discountValue) / 100))?.toFixed(4));
        //     data.totalAfterDiscount = Number(Number((Number(data?.totalAfterDiscount) * Number((100 - ApiData?.discountInfo?.discountInfo?.discountValue) / 100)))?.toFixed(4));
        //     data.sponsorshipAmount = Number(Number((Number(data?.sponsorshipAmount) * Number(ApiData?.discountInfo?.discountInfo?.discountValue / 100)))?.toFixed(4));
        //     data.customerAmount = Number(Number((Number(data?.totalAfterDiscount) - Number(data?.sponsorshipAmount)))?.toFixed(4));
        //   }
        //   else {
        //     console.log(data, "without discount plan - 1111");
        //     data.taxAfterDiscount = Number(Number(Number((Number(taxAmount) - Number(data?.sponsorTaxAmount ? data?.sponsorTaxAmount : 0))))?.toFixed(4));
        //     data.sponsorTaxAmount = Number(Number((taxAfterDiscount * data?.sponsorshipInfo?.sponsorship || 0) / 100))?.toFixed(4);
        //     data.priceAfterDiscount = Number((Number(data?.priceAfterDiscount))?.toFixed(4));
        //     data.totalAfterDiscount = Number(Number((Number(data?.totalAfterDiscount)))?.toFixed(4));
        //     data.sponsorshipAmount = Number(Number((Number(data?.sponsorshipAmount)))?.toFixed(4));
        //     data.customerAmount = Number(Number((Number(data?.totalAfterDiscount) - Number(data?.sponsorshipAmount)))?.toFixed(4));
        //   }

        // } else {
        //   data.taxAfterDiscount = Number(Number(Number((Number(taxAmount) - Number(data?.sponsorTaxAmount ? data?.sponsorTaxAmount : 0))))?.toFixed(4));
        //   data.sponsorTaxAmount = Number(Number((taxAfterDiscount * data?.sponsorshipInfo?.sponsorship) / 100))?.toFixed(4);
        //   data.priceAfterDiscount = Number((Number(data?.priceAfterDiscount))?.toFixed(4));
        //   data.totalAfterDiscount = Number(Number((Number(data?.totalAfterDiscount)))?.toFixed(4));
        //   data.sponsorshipAmount = Number(Number((Number(data?.sponsorshipAmount)))?.toFixed(4));
        //   data.customerAmount = Number(Number((Number(data?.totalAfterDiscount) - Number(data?.sponsorshipAmount)))?.toFixed(4));
        // }
        // data.discountAmount = Number((Number(data?.netValue) - Number(data?.totalAfterDiscount))?.toFixed(4));
        // data.taxAmounts = taxAmounts;
        // data.taxGroup = taxGroup;
        //#endregion
      }
    }

    if (serviceWiseDiscount?.serviceWiseType === DISCOUNT_TYPES?.SERVICE_WISE || ApiData?.discountInfo?.planCategory === DiscountApplyingAs.ServiceWise_Discount) {
      // debugger;
      let objServiceAmount = tableItemData?.reduce((accumulator: any, items: any) => {
        return Number(accumulator) + Number(items?.serviceWiseAmount);

      }, 0);

      let objTotalAmount = tableItemData?.reduce((accumulator: any, items: any) => {
        return Number(accumulator) + Number(items?.netValue);

      }, 0);

      let regWaive = 0;
      let objReg = tableItemData?.filter((objReg: any) => objReg?.isWaivedOff === true && objReg?.itemType === Sku_Type?.REGISTRATION);
      if (objReg?.length > 0) {
        regWaive = objReg?.[0]?.netValue;
      }
      if (Number(ApiData?.totalAfterDiscount) === 0 && Number(regWaive) > 0) {
        setDiscretionaryDiscountable(() => Number(0));
        setDiscretionaryPercentage(() => Number(0));
      } else {
        objServiceAmount = Number(objServiceAmount);
        let objTotalAmt = Number(objTotalAmount) - Number(regWaive);
        let objTotalPercentage = (objServiceAmount / Number(truncateToDecimals(Number(objTotalAmt), 2))) * 100;
        if (objTotalPercentage > 100) {
          objTotalPercentage = 100;
        }
        console.log(regWaive, objServiceAmount, objTotalAmt, objTotalPercentage, "objTotalPercentageobjTotalPercentageobjTotalPercentage - 123");

        setDiscretionaryDiscountable(() => Number(objTotalPercentage));
        setDiscretionaryPercentage(() => Number(objTotalPercentage));
      }
    }

    if (serviceWiseDiscount?.serviceWiseType === DISCOUNT_TYPES?.DISCRETIONARY || ApiData?.discountInfo?.planCategory === DiscountApplyingAs.DiscretionaryDiscount) {
      // debugger;
      let regWaive = 0;
      let objReg = tableItemData?.filter((objReg: any) => objReg?.isWaivedOff === true && objReg?.itemType === Sku_Type?.REGISTRATION);
      if (objReg?.length > 0) {
        regWaive = objReg?.[0]?.netValue;
      }
      if ((Number(regWaive) > 0 && tableItemData?.length === 1)) {
        setDiscretionaryDiscountable(() => 0);
        setDiscretionaryPercentage(() => 0);
      }
    }


    return tableData;

  }
  const corporateItemsCalculation = async (tableData: any, taxGroups: any) => {
    // debugger;
    let taxTypes = getScopes?.find(
      (AllScopes: any) =>
        AllScopes?.preferenceType === PREFERENCE_TYPES?.TAX_TYPES
    )?.preferenceInfo?.taxTypes;
    for (const data of tableData) {

      if (data) {

        const { taxAmount, taxGroup, taxAfterDiscount, taxAmounts } =
          await getTaxAmount(data, taxGroups, taxTypes);

        const netValue = Number(
          (
            taxAmount
              ? Number(truncateToDecimals(Number(taxAmount), 2))
              : 0) + (data?.price ? data.price : 0)
        );
        // debugger;
        data.netValue = Number(netValue);
        data.taxAmount = Number(taxAmount);
        data.taxAfterDiscount = Number(taxAmount);
        data.priceAfterDiscount = Number(data?.price ? data.price : 0);
        data.totalAfterDiscount = Number(Number(netValue));
        data.customerAmount = Number(((100 - Number(data?.sponsorshipInfo?.sponsorship || 0)) / 100 * Number(Number(netValue))));
        data.sponsorTaxAmount = Number(Number(Number((taxAmount * (data?.sponsorshipInfo?.sponsorship || 0) / 100))));
        data.sponsorshipAmount = Number((netValue * (Number(data?.sponsorshipInfo?.sponsorship || 0) / 100)));
        data.discountAmount = Number((Number(data?.netValue) - Number(data?.totalAfterDiscount)));
        data.taxAmounts = taxAmounts;
        data.taxGroup = taxGroup;
        // debugger;
        if (data?.isWaivedOff) {
          data.priceAfterDiscount = 0; //Number(data.priceAfterDiscount) - Number(data?.price ? Number(data.price) * Number(data?.discountInfo?.discount) / 100 : 0);
          data.totalAfterDiscount = 0;//Number(data.totalAfterDiscount) - Number(Number((Number(netValue) * Number(data?.discountInfo?.discount) / 100)));
        }
        data.customerAmount = data?.totalAfterDiscount - (data?.sponsorshipAmount ? data?.sponsorshipAmount : 0);
        console.log(data.totalAfterDiscount, data.sponsorTaxAmount, ApiData?.discountInfo, "data.priceAfterDiscountdata.priceAfterDiscount-111");

        if (data?.discountInfo?.isDiscountApplicable === true && ApiData?.discountInfo?.planCategory?.length > 0 &&
          ApiData?.discountInfo?.planCategory !== DiscountApplyingAs?.DiscretionaryDiscount && ApiData?.discountInfo?.planCategory !== DiscountApplyingAs?.ServiceWise_Discount
          && ApiData?.discountInfo?.discountStatus !== DiscountStatus?.rejected) {
          // debugger;
          if (data?.discountInfo?.discountType === DiscountType?.PERCENTAGE && data?.discountInfo?.discount > 0) {
            console.log(taxAmount, data?.sponsorTaxAmount, ApiData, data, "ApiData?.discountInfo?.planCategory - 122222");

            let objDiscValue: number = Number((100 - Number(data?.discountInfo?.discount)).toFixed(10));

            data.taxAfterDiscount = Number(Number(Number((Number(taxAmount)) * objDiscValue) / 100));
            data.sponsorTaxAmount = Number(Number((data?.sponsorTaxAmount * (objDiscValue) || 0) / 100));
            data.priceAfterDiscount = Number((Number(data?.priceAfterDiscount) * Number((objDiscValue) / 100)));
            data.totalAfterDiscount = Number(Number((Number(data?.totalAfterDiscount) * Number((objDiscValue) / 100))));
            data.sponsorshipAmount = Number(Number((Number(data?.sponsorshipAmount) * Number((objDiscValue) / 100))));
            data.customerAmount = Number((Number(data?.totalAfterDiscount) - Number(data?.sponsorshipAmount)));
            data.customerToPay = Number((Number(data?.totalAfterDiscount) - Number(data?.sponsorshipAmount)));

          } else if (data?.discountInfo?.discountType === DiscountType?.RUPEE && Number(data?.discountInfo?.discount) > 0) {
            let objpercentage = Number(((Number(data?.discountInfo?.discount) / Number(data?.netValue)) * 100));
            data.taxAfterDiscount = Number(Number(Number((Number(taxAmount)) * (100 - Number(objpercentage))) / 100));
            data.sponsorTaxAmount = Number(Number((data?.sponsorTaxAmount * (objpercentage) || 0) / 100));
            data.priceAfterDiscount = Number((Number(data?.priceAfterDiscount) * Number((100 - objpercentage) / 100)));
            data.totalAfterDiscount = Number(Number((Number(data?.totalAfterDiscount) * Number((100 - objpercentage) / 100))));
            data.sponsorshipAmount = Number(Number((Number(data?.sponsorshipAmount) * Number((100 - (objpercentage || 0)) / 100))));
            data.customerAmount = Number((Number(data?.totalAfterDiscount) - Number(data?.sponsorshipAmount)));
            data.customerToPay = Number((Number(data?.totalAfterDiscount) - Number(data?.sponsorshipAmount)));
          }
        }
        else if (ApiData?.discountInfo?.planCategory === DiscountApplyingAs?.DiscretionaryDiscount && ApiData?.discountInfo?.planName === DISCOUNT_TYPES?.DISCRETIONARY && ApiData?.discountInfo?.discountStatus !== DiscountStatus?.rejected) {
          console.log(data, "without discount plan");
          // debugger;
          if (data?.itemType === Sku_Type?.REGISTRATION && data?.isWaivedOff === true) {
            data.taxAfterDiscount = 0;
            data.priceAfterDiscount = 0;
            data.totalAfterDiscount = 0;
            data.customerAmount = 0;
            data.sponsorshipAmount = Number(Number((Number(data?.sponsorshipAmount) * Number(data?.discountInfo?.discount / 100))));
          }
          else {
            // debugger;
            data.taxAfterDiscount = Number(Number((Number(taxAmount) * (100 - Number(ApiData?.discountInfo?.discountInfo?.discountValue))) / 100));
            data.sponsorTaxAmount = Number(Number((taxAmount * data?.sponsorshipInfo?.sponsorship) / 100));
            data.sponsorshipAmount = Number(Number((Number(data?.netValue) * Number(data?.sponsorshipInfo?.sponsorship / 100))));
            data.priceAfterDiscount = Number(((Number(data?.netValue)) * Number((100 - ApiData?.discountInfo?.discountInfo?.discountValue) / 100)));
            // data.priceAfterDiscount = Number(data.priceAfterDiscount) - Number(data.sponsorTaxAmount);
            data.totalAfterDiscount = (Number(data.priceAfterDiscount) * (100 - Number(data?.sponsorshipInfo?.sponsorship)) / 100) + Number(data?.sponsorshipAmount);
            data.customerAmount = Number((Number(data?.totalAfterDiscount) - Number(data?.sponsorshipAmount)));
            data.customerToPay = Number((Number(data?.totalAfterDiscount) - Number(data?.sponsorshipAmount)));
          }
        }
        else if (ApiData?.discountInfo?.planCategory === DiscountApplyingAs?.ServiceWise_Discount && ApiData?.discountInfo?.planName === DISCOUNT_TYPES?.SERVICE_WISE && data?.serviceWiseAmount > 0 && ApiData?.discountInfo?.discountStatus !== DiscountStatus?.rejected) {
          console.log(ApiData?.discountInfo?.planCategory, "without discount plan");
          // debugger;
          let sponsorPercentage = Number(100 - Number(data?.sponsorshipInfo?.sponsorship || 0));
          if (data?.itemType === Sku_Type?.REGISTRATION && data?.isWaivedOff === true) {
            data.taxAfterDiscount = 0;
            data.priceAfterDiscount = 0;
            data.totalAfterDiscount = 0;
            data.customerAmount = 0;
            data.sponsorshipAmount = Number(Number((Number(data?.sponsorshipAmount) * Number(data?.discountInfo?.discount / 100))));
          } else {
            let objDiscValue: number = Number((100 - Number(data?.discountInfo?.discount)).toFixed(10));

            console.log(data, ApiData?.discountInfo?.discountInfo?.discountValue, "without discount plan");
            data.taxAfterDiscount = Number(taxAmount) * objDiscValue;
            data.taxAfterDiscount = Number(data.taxAfterDiscount / 100);
            data.priceAfterDiscount = Number(data?.priceAfterDiscount) * objDiscValue;
            data.priceAfterDiscount = Number(truncateToFixed(Number(data.priceAfterDiscount / 100), 2));
            data.customerAmount = Number((Number(data?.totalAfterDiscount * sponsorPercentage) / 100) * (objDiscValue / 100));
            data.totalAfterDiscount = Number(truncateToFixed((Number(data.sponsorshipAmount) + Number(data.customerAmount)), 2));

            data.customerToPay = Number(data.customerAmount);

            // data.taxAfterDiscount = Number(Number(Number((Number(taxAmount)) * (100 - Number(data?.discountInfo?.discount))) / 100));
            // data.priceAfterDiscount = Number((Number(data?.priceAfterDiscount) * Number((100 - Number(data?.discountInfo?.discount)) / 100)));
            // data.totalAfterDiscount = Number(Number((Number(data?.totalAfterDiscount) * Number((100 - Number(data?.discountInfo?.discount)) / 100))));
            // data.customerAmount = Number((Number(data?.totalAfterDiscount)));
          }
        }
      }
    }
    return tableData;
  }

  const calculateCorporateLineItems = async (tableData: any, taxGroups: any) => {
    let localSponshipAmount = 0;
    for (const data of tableItemData) {

      if (data) {

        let taxTypes = getScopes?.find(
          (AllScopes: any) =>
            AllScopes?.preferenceType === PREFERENCE_TYPES?.TAX_TYPES
        )?.preferenceInfo?.taxTypes;

        const { taxAmount, taxGroup, taxAfterDiscount, taxAmounts } =
          await getTaxAmount(data, taxGroups, taxTypes);

        const netValue = Number(
          (
            taxAmount
              ? taxAmount
              : 0) + (data?.price ? data.price : 0)
        );

        data.netValue = Number(netValue?.toFixed(2));
        data.taxAmount = Number(taxAmount?.toFixed(2));

        localSponshipAmount = Number(data?.sponsorshipInfo?.sponsorship)
          ? netValue * (Number(data?.sponsorshipInfo?.sponsorship) / 100)
          : data?.employerToPay
            ? data?.employerToPay
            : 0;
        data.sponsorshipAmount = Number(localSponshipAmount?.toFixed(2))
          ? Number(localSponshipAmount?.toFixed(2))
          : localSponshipAmount;
        data.sponsorTaxAmount = Number(Number((taxAmount * data?.sponsorshipInfo?.sponsorship || 0) / 100))?.toFixed(2);
        data.taxAfterDiscount = Number(Number(Number(taxAmount))?.toFixed(2));
        data.priceAfterDiscount = Number((Number((data?.price ? data.price : 0)) * Number((100 - (data?.sponsorshipInfo?.sponsorship || 0)) / 100))?.toFixed(2));
        data.totalAfterDiscount = Number(Number(Number(netValue))?.toFixed(2));
        data.customerAmount = Number(data?.totalAfterDiscount) - Number(data?.sponsorshipAmount ? data?.sponsorshipAmount : 0);


        if ((data?.discountInfo?.isDiscountApplicable === true && ApiData?.discountInfo?.planCategory?.length > 0 && (ApiData?.discountInfo?.planCategory !== DiscountApplyingAs?.DiscretionaryDiscount && ApiData?.discountInfo?.planCategory !== DiscountApplyingAs?.ServiceWise_Discount))) {
          //  debugger;
          if (data?.discountInfo?.discountType === DiscountType?.PERCENTAGE && data?.discountInfo?.discount > 0) {
            console.log(taxAmount, data?.sponsorTaxAmount, ApiData, data, "ApiData?.discountInfo?.planCategory");
            data.taxAfterDiscount = Number(Number(Number((Number(taxAmount)) * (100 - Number(data?.discountInfo?.discount))) / 100)?.toFixed(2));
            data.sponsorTaxAmount = Number(Number((data?.sponsorTaxAmount * (data?.sponsorshipInfo?.sponsorship) || 0) / 100) * ((100 - Number(data?.discountInfo?.discount)) / 100))?.toFixed(2);
            data.priceAfterDiscount = Number((Number(data?.priceAfterDiscount) * Number((100 - data?.discountInfo?.discount) / 100))?.toFixed(2));
            data.totalAfterDiscount = Number(Number((Number(data?.totalAfterDiscount) * Number((100 - data?.discountInfo?.discount) / 100)))?.toFixed(2));
            data.sponsorshipAmount = Number(Number((Number(data?.totalAfterDiscount) * Number((data?.sponsorshipInfo?.sponsorship || 0) / 100)))?.toFixed(2));
            data.customerAmount = Number((Number(data?.totalAfterDiscount) - Number(data?.sponsorshipAmount))?.toFixed(2));

          } else if (data?.discountInfo?.discountType === DiscountType?.RUPEE && data?.discountInfo?.discount > 0) {
            data.taxAfterDiscount = Number((Number(taxAmount) - Number(data?.discountInfo?.discount)) < 0 ? 0 : (Number(taxAfterDiscount) - Number(data?.discountInfo?.discount)));
            data.sponsorTaxAmount = Number(Number((taxAfterDiscount * data?.sponsorshipInfo?.sponsorship) / 100))?.toFixed(2);
            data.priceAfterDiscount = Number(data?.priceAfterDiscount) - Number(data?.discountInfo?.discount) < 0 ? 0 : Number((Number(data?.priceAfterDiscount) - Number(data?.discountInfo?.discount))?.toFixed(2));
            data.totalAfterDiscount = Number(data?.totalAfterDiscount) - Number(data?.discountInfo?.discount) < 0 ? 0 : Number(Number(Number(data?.totalAfterDiscount) - Number(data?.discountInfo?.discount))?.toFixed(2));
            data.sponsorshipAmount = Number(Number((Number(data?.sponsorshipAmount) * Number(data?.discountInfo?.discount / 100)))?.toFixed(2));
            data.customerAmount = Number((Number(data?.totalAfterDiscount) - Number((data?.sponsorshipAmount)))?.toFixed(2));

          }

        } else if ((ApiData?.discountInfo?.planCategory === DiscountApplyingAs?.DiscretionaryDiscount || ApiData?.discountInfo?.planCategory === DiscountApplyingAs?.ServiceWise_Discount) && ApiData?.discountInfo?.discountStatus !== DiscountStatus?.rejected) {

          if (data?.discountInfo?.discountType === DiscountType?.PERCENTAGE && data?.discountInfo?.discount > 0) {
            console.log(taxAmount, data?.sponsorTaxAmount, ApiData, data, "ApiData?.discountInfo?.planCategory");
            data.taxAfterDiscount = Number(Number(Number((Number(taxAmount)) * (100 - Number(data?.discountInfo?.discount))) / 100)?.toFixed(2));
            data.priceAfterDiscount = Number((Number(data?.priceAfterDiscount) * Number((100 - data?.discountInfo?.discount) / 100))?.toFixed(2));
            data.totalAfterDiscount = Number(Number((Number(data?.totalAfterDiscount) * Number((100 - data?.discountInfo?.discount) / 100)))?.toFixed(2));
            data.customerAmount = Number((Number(data?.totalAfterDiscount) - Number(data?.sponsorshipAmount))?.toFixed(2));

          } else if (data?.discountInfo?.discountType === DiscountType?.RUPEE && data?.discountInfo?.discount > 0) {
            data.taxAfterDiscount = Number((Number(taxAmount) - Number(data?.discountInfo?.discount)) < 0 ? 0 : (Number(taxAfterDiscount) - Number(data?.discountInfo?.discount)));
            data.priceAfterDiscount = Number(data?.priceAfterDiscount) - Number(data?.discountInfo?.discount) < 0 ? 0 : Number((Number(data?.priceAfterDiscount) - Number(data?.discountInfo?.discount))?.toFixed(2));
            data.totalAfterDiscount = Number(data?.totalAfterDiscount) - Number(data?.discountInfo?.discount) < 0 ? 0 : Number(Number(Number(data?.totalAfterDiscount) - Number(data?.discountInfo?.discount))?.toFixed(2));
            data.customerAmount = Number((Number(data?.totalAfterDiscount) - Number((data?.sponsorshipAmount)))?.toFixed(2));

          }
        }
        else {
          data.taxAfterDiscount = Number(Number(Number((Number(taxAmount) - Number(data?.sponsorTaxAmount ? data?.sponsorTaxAmount : 0))))?.toFixed(2));
          data.sponsorTaxAmount = Number(Number((taxAfterDiscount * data?.sponsorshipInfo?.sponsorship) / 100))?.toFixed(2);
          data.priceAfterDiscount = Number((Number(data?.priceAfterDiscount))?.toFixed(2));
          data.totalAfterDiscount = Number(Number((Number(data?.totalAfterDiscount)))?.toFixed(2));
          data.sponsorshipAmount = Number(Number((Number(data?.sponsorshipAmount)))?.toFixed(2));
          data.customerAmount = Number(Number((Number(data?.totalAfterDiscount) - Number(data?.sponsorshipAmount)))?.toFixed(2));
        }
        data.discountAmount = Number((Number(data?.netValue) - Number(data?.totalAfterDiscount))?.toFixed(2));
        data.taxAmounts = taxAmounts;
        data.taxGroup = taxGroup;

      }
    }
    return tableData;

    //   // debugger;
    //   console.log(data.totalAfterDiscount, data.sponsorTaxAmount, ApiData?.discountInfo, "data.priceAfterDiscountdata.priceAfterDiscount-111");

    //   if (data?.discountInfo?.isDiscountApplicable === true && ApiData?.discountInfo?.planCategory?.length > 0 &&
    //     ApiData?.discountInfo?.planCategory !== DiscountApplyingAs?.DiscretionaryDiscount && ApiData?.discountInfo?.planCategory !== DiscountApplyingAs?.ServiceWise_Discount
    //     && ApiData?.discountInfo?.discountStatus !== DiscountStatus?.rejected) {
    //     if (data?.discountInfo?.discountType === DiscountType?.PERCENTAGE && data?.discountInfo?.discount > 0) {
    //       console.log(taxAmount, data?.sponsorTaxAmount, ApiData, data, "ApiData?.discountInfo?.planCategory - 122222");
    //       data.taxAfterDiscount = Number(Number(Number((Number(taxAmount)) * (100 - Number(data?.discountInfo?.discount))) / 100)?.toFixed(4));
    //       data.sponsorTaxAmount = Number(Number((data?.sponsorTaxAmount * (data?.discountInfo?.discount) || 0) / 100))?.toFixed(4);
    //       data.priceAfterDiscount = Number((Number(data?.priceAfterDiscount) * Number((100 - data?.discountInfo?.discount) / 100))?.toFixed(4));
    //       data.totalAfterDiscount = Number(Number((Number(data?.totalAfterDiscount) * Number((100 - data?.discountInfo?.discount) / 100)))?.toFixed(4));
    //       data.sponsorshipAmount = Number(Number((Number(data?.sponsorshipAmount) * Number((data?.discountInfo?.discount || 0) / 100)))?.toFixed(4));
    //       data.customerAmount = Number((Number(data?.totalAfterDiscount) - Number(data?.sponsorshipAmount))?.toFixed(4));

    //     } else if (data?.discountInfo?.discountType === DiscountType?.RUPEE && Number(data?.discountInfo?.discount) > 0) {
    //       let objpercentage = Number(((Number(data?.discountInfo?.discount) / Number(data?.netValue)) * 100)?.toFixed(4));
    //       data.taxAfterDiscount = Number(Number(Number((Number(taxAmount)) * (100 - Number(objpercentage))) / 100)?.toFixed(4));
    //       data.sponsorTaxAmount = Number(Number((data?.sponsorTaxAmount * (objpercentage) || 0) / 100))?.toFixed(4);
    //       data.priceAfterDiscount = Number((Number(data?.priceAfterDiscount) * Number((100 - objpercentage) / 100))?.toFixed(4));
    //       data.totalAfterDiscount = Number(Number((Number(data?.totalAfterDiscount) * Number((100 - objpercentage) / 100)))?.toFixed(4));
    //       data.sponsorshipAmount = Number(Number((Number(data?.sponsorshipAmount) * Number((objpercentage || 0) / 100)))?.toFixed(4));
    //       data.customerAmount = Number((Number(data?.totalAfterDiscount) - Number(data?.sponsorshipAmount))?.toFixed(4));
    //     }
    //   }
    //   else if (ApiData?.discountInfo?.planCategory === DiscountApplyingAs?.DiscretionaryDiscount && ApiData?.discountInfo?.planName === DISCOUNT_TYPES?.DISCRETIONARY && ApiData?.discountInfo?.discountStatus !== DiscountStatus?.rejected) {
    //     console.log(data, "without discount plan");
    //     if (data?.itemType === Sku_Type?.REGISTRATION && data?.isWaivedOff === true) {
    //       data.taxAfterDiscount = 0;
    //       data.priceAfterDiscount = 0;
    //       data.totalAfterDiscount = 0;
    //       data.customerAmount = 0;
    //       data.sponsorshipAmount = Number(Number((Number(data?.sponsorshipAmount) * Number(data?.discountInfo?.discount / 100)))?.toFixed(4));
    //     } else if (data?.itemType === Sku_Type?.REGISTRATION && (data?.isWaivedOff === false || !data?.isWaivedOff)) {
    //       data.taxAfterDiscount = Number((Number(taxAmount))?.toFixed(4));
    //       data.priceAfterDiscount = Number((Number(data?.priceAfterDiscount) - Number(data.sponsorshipAmount))?.toFixed(4));
    //       data.totalAfterDiscount = Number((Number(data?.totalAfterDiscount))?.toFixed(4));
    //       data.customerAmount = Number((Number(data?.totalAfterDiscount) - Number(data.sponsorshipAmount))?.toFixed(4));
    //       data.sponsorshipAmount = Number(Number((Number(data?.sponsorshipAmount) * Number(data?.discountInfo?.discount / 100)))?.toFixed(4));
    //     } else {
    //       // debugger;
    //       data.taxAfterDiscount = Number(Number((Number(taxAmount) * (100 - Number(ApiData?.discountInfo?.discountInfo?.discountValue))) / 100)?.toFixed(4));
    //       data.sponsorTaxAmount = Number(Number((taxAmount * data?.sponsorshipInfo?.sponsorship) / 100))?.toFixed(4);
    //       data.sponsorshipAmount = Number(Number((Number(data?.netValue) * Number(data?.sponsorshipInfo?.sponsorship / 100)))?.toFixed(4));
    //       data.priceAfterDiscount = Number(((Number(data?.netValue)) * Number((100 - ApiData?.discountInfo?.discountInfo?.discountValue) / 100))?.toFixed(4));
    //       data.totalAfterDiscount = (Number(data.priceAfterDiscount) * (100 - Number(data?.sponsorshipInfo?.sponsorship)) / 100) + Number(data?.taxAfterDiscount) + Number(data?.sponsorshipAmount);
    //       data.customerAmount = Number((Number(data?.totalAfterDiscount) - Number(data?.sponsorshipAmount))?.toFixed(4));
    //     }
    //   }
    //   else if (ApiData?.discountInfo?.planCategory === DiscountApplyingAs?.ServiceWise_Discount && ApiData?.discountInfo?.planName === DISCOUNT_TYPES?.SERVICE_WISE && data?.serviceWiseAmount > 0 && ApiData?.discountInfo?.discountStatus !== DiscountStatus?.rejected) {
    //     console.log(data, ApiData?.discountInfo?.discountInfo?.discountValue, "without discount plan");

    //     data.taxAfterDiscount = Number(Number(Number((Number(taxAmount)) * (100 - Number(data?.discountInfo?.discount))) / 100)?.toFixed(4));
    //     data.priceAfterDiscount = Number((Number(data?.priceAfterDiscount) * Number((100 - data?.discountInfo?.discount) / 100))?.toFixed(4));
    //     data.totalAfterDiscount = Number(Number((Number(data?.totalAfterDiscount) * Number((100 - data?.discountInfo?.discount) / 100)))?.toFixed(4));
    //     data.customerAmount = Number((Number(data?.totalAfterDiscount))?.toFixed(4));
    //   }

    // }
  }




  console.log(tableItemData, ApiData?.orderType, "updateMappedItemsupdateMappedItemsupdateMappedItems");
  const updateMappedItems = useCallback(() => {
    setMappedItems([...tableItemData]);
  }, [tableItemData]);

  const getTaxAmount = async (contest: any, taxGroups: any, taxTypes: any): Promise<any> => {

    let taxAmounts: any = []
    const taxGroup = taxGroups?.find(
      (group: any) => group?.taxGroupId === contest?.taxGroupInfo?.taxGroupId
    );

    if (taxTypes === null || taxTypes === undefined) {
      return {
        taxAfterDiscount: 0,
        taxAmount: 0,
        taxGroup,
        taxAmounts
      }
    }

    for (const taxType of taxTypes) {
      // debugger;
      let taxAmountSchema = {
        taxType: "",
        amount: 0
      }

      taxGroup?.taxes?.forEach(
        (tax: any) => {
          if (taxType === tax?.taxType) {
            taxAmountSchema.taxType = taxType,
              taxAmountSchema.amount = Number(tax?.taxPercentage) * Number(contest?.price) / 100  //* contest?.quantity
            taxAmounts?.push({ ...taxAmountSchema });
          }
        }
      );
    }

    let totalTaxPer = 0;
    taxGroup?.taxes?.forEach(
      (tax: any) => (totalTaxPer = totalTaxPer + tax.taxPercentage)
    );

    return {
      taxAfterDiscount:
        (contest?.priceAfterDiscount >= 0
          ? contest?.priceAfterDiscount
          : contest?.price) *
        (totalTaxPer / 100),
      taxAmount: contest?.price * (totalTaxPer / 100),

      taxGroup,
      taxAmounts
    };
  };

  const openTaxModal = () => {
    setopen(true);
  };
  return (
    <>
      {ApiData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT ? (
        <CorporateItemsList
          ApiData={ApiData}
          setApiSchemaData={setApiSchemaData}
          setTableItemData={setTableItemData}
          tableItemData={tableItemData}
          setHideCancel={setHideCancel}
          hidecancel={hidecancel}
          mappedItems={mappedItems}
          setMappedItems={setMappedItems}
          cancelledItems={cancelledItems}
          setCancelledItems={setCancelledItems}
          setItemSelectedForValueTransfer={setItemSelectedForValueTransfer}
          setCheckOutButtonDisbale={setCheckOutButtonDisbale}
          serviceWiseDiscount={serviceWiseDiscount}
          discretionaryPercentage={discretionaryPercentage}
          setDiscretionaryPercentage={setDiscretionaryPercentage}
          discretionaryDiscountable={discretionaryDiscountable}
          setDiscretionaryDiscountable={setDiscretionaryDiscountable}
          discountApprover={discountApprover}
          setDiscountApprover={setDiscountApprover}
          setAuthorityApproverForDiscretionary={setAuthorityApproverForDiscretionary}
          discretionaryDiscountApprovers={discretionaryDiscountApprovers}
          setDiscretionaryDiscountApprovers={setDiscretionaryDiscountApprovers}
          setCleardiscountButtonDisbale={setCleardiscountButtonDisbale}
        />
      ) : (
        ""
      )}

      {ApiData?.orderType === MedexOrderType?.RETAIL ? (
        <RetailItemsList
          ApiData={ApiData}
          setApiSchemaData={setApiSchemaData}
          setTableItemData={setTableItemData}
          tableItemData={tableItemData}
          setHideCancel={setHideCancel}
          hidecancel={hidecancel}
          mappedItems={mappedItems}
          setMappedItems={setMappedItems}
          isDiscountEnabled={isDiscountEnabled}
          cancelledItems={cancelledItems}
          setCancelledItems={setCancelledItems}
          cancelApproval={true}
          disable={disable}
          approvalsList={approvalsList}
          setApprovalsList={setApprovalsList}
          setActionDisabled={setActionDisabled}
          actionDisabled={actionDisabled}
          setItemSelectedForValueTransfer={setItemSelectedForValueTransfer}
          applyDiscountPlan={applyDiscountPlan}
          discountInfo={discountInfo}
          // applyDiscountForDiscretionaryDiscount={applyDiscountForDiscretionaryDiscount}
          setCheckOutButtonDisbale={setCheckOutButtonDisbale}
          setLoading={setLoading}
          serviceWiseDiscount={serviceWiseDiscount}
          discretionaryPercentage={discretionaryPercentage}
          setDiscretionaryPercentage={setDiscretionaryPercentage}
          discretionaryDiscountable={discretionaryDiscountable}
          setDiscretionaryDiscountable={setDiscretionaryDiscountable}
          discountApprover={discountApprover}
          setDiscountApprover={setDiscountApprover}
          setAuthorityApproverForDiscretionary={setAuthorityApproverForDiscretionary}
          discretionaryDiscountApprovers={discretionaryDiscountApprovers}
          setDiscretionaryDiscountApprovers={setDiscretionaryDiscountApprovers}
          setCleardiscountButtonDisbale={setCleardiscountButtonDisbale}
        />
      ) : (
        ""
      )}

      {ApiData?.orderType === MedexOrderType?.CUSTOM ? (
        <CustomItemsList
          ApiData={ApiData}
          setApiSchemaData={setApiSchemaData}
          setTableItemData={setTableItemData}
          tableItemData={tableItemData}
          setHideCancel={setHideCancel}
          hidecancel={hidecancel}
          mappedItems={mappedItems}
          setMappedItems={setMappedItems}
          updateHandler={updateHandler}
          cancelledItems={cancelledItems}
          setCancelledItems={setCancelledItems}
        />
      ) : (
        ""
      )}
    </>
  );
};
export default ItemsList;
