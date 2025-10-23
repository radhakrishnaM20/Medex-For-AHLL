import { useState, useEffect, useCallback } from "react";
import {
  DISCOUNT_APPLICABLE_TYPE,
  DISCOUNT_TYPES,
  DiscountApplyingAs,
  DiscountStatus,
  DiscountType,
  LineItemStatus,
  MedexOrderStatus,
  MedexOrderType,
  truncateToDecimals,
  truncateToFixed,
} from "../../models/MedexOrder";
import AlertMesseages from "./AlertMesseages";
import Slider from "./slider";
import TaxModal from "./TaxModal";
import { useAppSelector } from "../../redux/hooks";
import iamService from "../../services/iam.service";
import TrackApprovalsSlider from "./TrackApprovalsSlider";
import { Sku_Type } from "../../models/MedexSku";
import ordersService from "../../services/orders.service";
import { PREFERENCE_TYPES } from "../../constants";
import { NextRouter, useRouter } from "next/router";

let corpTaxAmountSum = 0;

const CancelledItemsList = ({
  tableItemData,
  setTableItemData,
  ApiData,
  setApiSchemaData,
  setHideCancel,
  hidecancel,
  mappedItems,
  setMappedItems,
  disable,
  isDiscountEnabled,
  cancelledItems,
  setCancelledItems,
  cancelApproval, setShown,
  serviceWiseDiscount,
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
  const [show, setShow] = useState(false);
  const [showApprovalsSlider, setShowApprovalsSlider] = useState(false);
  const [sliderInclusions, setSliderInclusions] = useState([]);
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [priceOfItemForCustom, setPriceOfItemForCustom] = useState<any>();
  const [open, setopen] = useState(false);
  const [selectedTaxGroup, setSelectedTaxGroup] = useState<any>();
  const [getDiscountMode, setDiscountMode] = useState(null);
  const [corporateTaxAmount, setCorporateTaxAmount] = useState<number>(0);
  const [approvalListOrders, setApprovalListOrders] = useState<any>();
  const router: NextRouter = useRouter();
  const openTaxModal = () => {
    setopen(true);
  };

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  let getScopes: any = [];
  getScopes = useAppSelector((state: any) => state?.preferences);


  useEffect(() => {

    (async () => {
      if (tableItemData?.length > 0 && (router.pathname.includes('quickEnquiry') || ApiData?.visitId)) {//&& ApiData?.visitId
        const taxGroups = (await iamService.getTaxGroups())?.data?.taxGroups;
        if (ApiData?.orderType === MedexOrderType?.RETAIL) {
          tableItemData = await retailItemsCalculation(tableItemData, taxGroups);
        }
        if (ApiData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {
          tableItemData = await corporateItemsCalculation(tableItemData, taxGroups);
        }

        updateMappedItems();
        setShown(() => true);
      }
    })();
  }, [tableItemData, ApiData?.discountInfo]);

  const retailItemsCalculation = async (tableData: any, taxGroups: any) => {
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

            let objDiscValue: number = Number((100 - Number(data?.discountInfo?.discount)).toFixed(10));
            data.taxAfterDiscount = Number(taxAmount) * objDiscValue;
            data.taxAfterDiscount = Number(data.taxAfterDiscount / 100);
            //Number((Number(taxAmount) * (100 - Number(data?.discountInfo?.discount))) / 100));
            data.priceAfterDiscount = Number(data?.priceAfterDiscount) * objDiscValue;
            data.priceAfterDiscount = Number(truncateToFixed(Number(data.priceAfterDiscount / 100), 2));
            // Number(Number(data?.priceAfterDiscount) * Number((100 - Number(data?.discountInfo?.discount)) / 100));
            data.totalAfterDiscount = Number(data?.totalAfterDiscount) * objDiscValue;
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
        return Number(accumulator) + Number(items?.serviceWiseAmount ? items?.serviceWiseAmount : 0);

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
        let objTotalAmt = Number(ApiData?.totalAmount) - Number(regWaive);
        let objTotalPercentage = (objServiceAmount / Number(truncateToDecimals(Number(objTotalAmt), 2))) * 100;

        console.log(regWaive, objServiceAmount, objTotalAmt, objTotalPercentage, "objTotalPercentageobjTotalPercentageobjTotalPercentage - 123");

        setDiscretionaryDiscountable(() => Number(objTotalPercentage));
        setDiscretionaryPercentage(() => Number(objTotalPercentage));
      }
    }

    if (serviceWiseDiscount?.serviceWiseType === DISCOUNT_TYPES?.DISCRETIONARY || ApiData?.discountInfo?.planCategory === DiscountApplyingAs.DiscretionaryDiscount) {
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
          // else if (data?.itemType === Sku_Type?.REGISTRATION && (data?.isWaivedOff === false || !data?.isWaivedOff)) {
          //   data.taxAfterDiscount = Number((Number(taxAmount))?.toFixed(4));
          //   data.priceAfterDiscount = Number((Number(data?.priceAfterDiscount) - Number(data.sponsorshipAmount))?.toFixed(4));
          //   data.totalAfterDiscount = Number((Number(data?.totalAfterDiscount))?.toFixed(4));
          //   data.customerAmount = Number((Number(data?.totalAfterDiscount) - Number(data.sponsorshipAmount))?.toFixed(4));
          //   data.sponsorshipAmount = Number(Number((Number(data?.sponsorshipAmount) * Number(data?.discountInfo?.discount / 100)))?.toFixed(4));
          // } 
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
            data.priceAfterDiscount = Number(truncateToDecimals(Number(data.priceAfterDiscount / 100), 2));
            data.totalAfterDiscount = Number(data?.totalAfterDiscount) * objDiscValue;
            data.totalAfterDiscount = Number(truncateToDecimals(Number(data.totalAfterDiscount / 100), 2));
            data.customerAmount = Number(data?.totalAfterDiscount);
            data.customerToPay = Number(data?.totalAfterDiscount);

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


  const updateMappedItems = useCallback(() => {
    setMappedItems([...tableItemData]);
  }, [tableItemData?.length, cancelledItems?.length]);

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

  let isEditable =
    (ApiData?.orderType === MedexOrderType.RETAIL ||
      ApiData?.orderType === MedexOrderType.CUSTOM ||
      ApiData?.orderType === MedexOrderType.CORPORATE_AGREEMENT) &&
    (ApiData?.status === MedexOrderStatus.OPEN ||
      ApiData?.status === MedexOrderStatus.NEW) &&
    !disable;

  const deleteItems = async (itemId: any, e: any) => {
    e.preventDefault();

    if (tableItemData?.length > 1) {
      let newTableItemData = tableItemData?.filter(
        (value: any) => value.itemId !== itemId
      );
      setTableItemData(newTableItemData);
    } else {
      setAlertMessageStatus(true);
      setAlertMessage("you cannot delete all items...!");
    }
  };

  const applyDiscount = (contest: any, e: any, idx: any) => {
    let tempTableItemData: any = [...tableItemData];
    tableItemData?.map((items: any) => {
      if (items?.itemId === contest?.itemId) {
        tempTableItemData[idx].discount = Number(e.target.value)
          ? Number(e.target.value)
          : 0;
        if (tableItemData[idx]?.discountType === "%") {
          if (
            Number(e.target.value) >
            Number(tableItemData[idx]?.discountInfo?.maxDiscountCap)
          ) {
            e.target.value = 0;
            tempTableItemData[idx].discount = 0;
            setAlertMessageStatus(true);
            setAlertMessage(
              `Maximum discount is ${tableItemData[idx]?.discountInfo?.maxDiscountCap}%`
            );
          } else {
            tempTableItemData[idx].priceAfterDiscount =
              tempTableItemData[idx].unitPrice *
              tempTableItemData[idx].quantity -
              (tempTableItemData[idx].unitPrice *
                tempTableItemData[idx].quantity *
                e.target.value) /
              100;
            setTableItemData(tempTableItemData);
          }
        }
        if (tableItemData[idx]?.discountType === "₹") {
          if (
            Number(e.target.value) >
            Number(tableItemData[idx]?.discountInfo?.maxDiscountCap)
          ) {
            e.target.value = 0;
            tempTableItemData[idx].discount = 0;
            setAlertMessageStatus(true);
            setAlertMessage(
              `Maximum discount is ${tableItemData[idx]?.discountInfo?.maxDiscountCap}₹`
            );
          }
          tempTableItemData[idx].priceAfterDiscount =
            tempTableItemData[idx].unitPrice * tempTableItemData[idx].quantity -
            e.target.value;
          setTableItemData(tempTableItemData);
        }
      }
    });
  };

  const discountMode = (e: any, contest: any, idx: any) => {
    let tempTableItemData: any = [...tableItemData];
    tableItemData?.map((item: any) => {
      if (item?.itemId === contest?.itemId) {
        tempTableItemData[idx].discount = 0;
        tempTableItemData[idx].discountType = e.target.value;
        setTableItemData(tempTableItemData);
      }
    });
    let g = { target: { value: 0 } };
    applyDiscount(contest, g, idx);
    setDiscountMode(e.target.value);
  };

  const quantityIncrementhanler = async (idx: any, itemId: any) => {
    if (itemId === tableItemData[idx]?.itemId) {
      tableItemData[idx].quantity = tableItemData[idx]?.quantity + 1;

      if (tableItemData[idx].discountType === "%") {
        tableItemData[idx].priceAfterDiscount =
          tableItemData[idx].unitPrice * tableItemData[idx].quantity -
          (tableItemData[idx].unitPrice *
            tableItemData[idx].quantity *
            tableItemData[idx].discount) /
          100;

        tableItemData[idx].price =
          tableItemData[idx].unitPrice * tableItemData[idx].quantity;
      } else if (tableItemData[idx].discountType === "₹") {
        tableItemData[idx].priceAfterDiscount =
          tableItemData[idx].unitPrice * tableItemData[idx].quantity -
          tableItemData[idx].discount;
        tableItemData[idx].price =
          tableItemData[idx].unitPrice * tableItemData[idx].quantity;
      } else {
        tableItemData[idx].price =
          tableItemData[idx]?.unitPrice * tableItemData[idx]?.quantity;
      }
    }
    // setMappedItems([...mappedItems])
    setTableItemData([...tableItemData]);
  };

  const quantityDecrementhanler = async (idx: any) => {
    let tableData = [...tableItemData];
    if (tableData[idx].quantity > 1) {
      tableData[idx].quantity = tableData[idx]?.quantity - 1;
      if (tableData[idx].discountType === "%") {
        tableData[idx].priceAfterDiscount =
          tableData[idx].unitPrice * tableData[idx].quantity -
          (tableData[idx].unitPrice *
            tableData[idx].quantity *
            tableData[idx].discount) /
          100;

        tableData[idx].price =
          tableData[idx].unitPrice * tableData[idx].quantity;

        // tableData[idx].price =
        //   tableData[idx].unitPrice * tableData[idx].quantity -
        //   tableData[idx].unitPrice * tableData[idx].quantity;
      } else if (tableData[idx].discountType === "₹") {
        tableData[idx].priceAfterDiscount =
          tableData[idx].unitPrice * tableData[idx].quantity -
          tableData[idx].discount;
        tableData[idx].price =
          tableData[idx].unitPrice * tableData[idx].quantity;
        //   tableData[idx].price =
        //     tableData[idx].unitPrice * tableData[idx].quantity;
      } else {
        tableData[idx].price =
          tableData[idx].unitPrice * tableData[idx].quantity;
      }
    }
    setTableItemData(tableData);
  };
  // const checkBoxHandler = (e: any, context: any, idx: any) => {
  //   if (e.target.checked) {
  //     if (
  //       cancelledItems?.some((items: any) => {
  //         items.itemId === context?.itemId;
  //       }).length === 0
  //     ) {
  //       cancelledItems.push(context);
  //     } else if (cancelledItems.length === 0) {
  //       cancelledItems.push(context);
  //     }
  //     const objcount = cancelledItems?.some((items: any) => {
  //       items.itemId === context?.itemId;
  //     });

  //     cancelledItems?.map((cancelItem: any) => {
  //       if (cancelItem.itemId === context.itemId) {
  //         cancelItem.status = LineItemStatus.CANCEL_REQUESTED;
  //         // cancelItem.cancelRequestRaised = true;
  //         cancelItem.orderId = ApiData?.orderId;
  //       }
  //     });

  //     tableItemData?.map((allItems: any) => {
  //       if (allItems?.itemId === context?.itemId) {
  //         allItems.status = LineItemStatus.CANCEL_REQUESTED;
  //       }
  //     });
  //   } else {
  //     cancelledItems?.map((cancelleditem: any) => {
  //       if (cancelleditem?.itemId === context?.itemId) {
  //         // alert('hello');
  //         //   cancelleditem.cancelRequestRaised = false;
  //         cancelleditem.status = LineItemStatus.CREATED;
  //       }
  //     });

  //     tableItemData?.map((allItems: any) => {
  //       if (allItems?.itemId === context?.itemId) {
  //         allItems.status = LineItemStatus.CREATED;
  //       }
  //     });

  //     // console.log(cancelledItems, "table item data out func");
  //   }
  //   // setCancelledItems([...cancelledItems]);

  //   setTableItemData([...tableItemData]);
  //   console.log("tableitem data check at cancel progress", tableItemData);

  //   // else if(e.target.checked && ApiData.status === MedexOrderStatus.CANCELLATION_IN_PROGRESS){
  //   //   tableItemData?.map((item: any) => {
  //   //     item.cancelRequestRaised = true;
  //   //     item.status === LineItemStatus.CANCEL_REQUESTED
  //   //     setTableItemData([...tableItemData])
  //   //   })

  //   // }

  //   // else if(e.target.unChecked && ApiData.status === MedexOrderStatus.CANCELLATION_IN_PROGRESS){
  //   //   alert("check")
  //   //   tableItemData?.map((item: any) => {
  //   //     item.cancelRequestRaised = true;
  //   //     item.status === LineItemStatus.CREATED
  //   //     setTableItemData([...tableItemData])
  //   //   })
  //   // }
  // };

  const settingTotalAmount = (e: any, contest: any, idx: any) => {
    setPriceOfItemForCustom(e.target.value);
    if (e.target.value < 0) {
      e.target.value = 0;
    }

    // tableItemData?.forEach((items: any) => {
    //   if (items.itemId === contest.itemId) {
    //     items.unitPrice = Number(e.target.value) ? Number(e.target.value) : 0;
    //     items.price = items.quantity * items.unitPrice;
    //     items.netValue = items.quantity * items.unitPrice;
    //     console.log(items, "item of changed price");
    //   }
    // });

    // setTableItemData([...tableItemData]);
  };

  const showSlider = (contest: any) => {
    setShow(true);
    setSliderInclusions(contest);
  };
  const showTrackApprovalsSlider = async (e: any) => {
    const getApprovalsList = await ordersService
      .getApprovalLog(ApiData?.orderId)
      .then((res) => {
        setApprovalListOrders(res.data.approvalList);
      });
    setShowApprovalsSlider(true);
  };
  return (
    <>
      <div className="flex flex-col border">
        <div className="p-2 flex justify-end">
          <button
            onClick={(e) => showTrackApprovalsSlider(e)}
            className="underline text-blue-800 cursor-pointer font-semibold"
          >
            Track Approval
          </button>
        </div>
        <div className="overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div className="align-middle inline-block min-w-full sm:px-6 lg:px-8">
            <div className="shadow overflow-hidden border-b border-gray-200 ">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-background">
                  <tr>
                    <th
                      scope="col"
                      className="px-4 py-3 text-left text-xs font-medium  tracking-wider"
                    >
                      S.NO
                    </th>

                    {ApiData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? (
                      <th
                        scope="col"
                        className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                      >
                        Package Name
                      </th>
                    ) : null}
                    {ApiData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? null : (
                      <th
                        scope="col"
                        className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                      >
                        ITEM Details
                      </th>
                    )}

                    {ApiData?.orderType === MedexOrderType.RETAIL ? (
                      <th
                        scope="col"
                        className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                      >
                        Rate Card
                      </th>
                    ) : null}

                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                    >
                      Item Status
                    </th>

                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                    >
                      UNIT PRICE
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                    >
                      QUANTITY
                    </th>
                    {isDiscountEnabled ? (
                      <th
                        scope="col"
                        className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                      >
                        DISCOUNT
                      </th>
                    ) : null}

                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                    >
                      GROSS VALUE
                    </th>
                    {isDiscountEnabled ? (
                      <th
                        scope="col"
                        className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                      >
                        Discounted Gross Value
                      </th>
                    ) : null}
                    {ApiData.orderType === MedexOrderType?.CUSTOM ? null : (
                      <th
                        scope="col"
                        className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                      >
                        TAX AMOUNT
                      </th>
                    )}

                    {ApiData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? (
                      <th
                        scope="col"
                        className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                      >
                        Sponsored Amount (Percent)
                      </th>
                    ) : null}

                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                    >
                      NET VALUE
                    </th>
                    {
                      ApiData?.status ===
                        MedexOrderStatus.CANCELLATION_IN_PROGRESS ? (
                        <th
                          scope="col"
                          className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                        >
                          To Pay
                        </th>
                      ) : null}
                    {isEditable && (
                      <th
                        colSpan={2}
                        scope="col"
                        className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                      >
                        Actions
                      </th>
                    )}
                    <th></th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {cancelledItems?.length ? (
                    cancelledItems?.map((contest: any, idx: any) => {
                      return (
                        <tr
                          key={idx}

                          className={
                            (ApiData?.status === MedexOrderStatus.OPEN ||
                              ApiData?.status === MedexOrderStatus.NEW) &&
                              ApiData?.orderType !==
                              MedexOrderType?.CORPORATE_AGREEMENT
                              ? ""
                              : (
                                ApiData?.orderType ===
                                  MedexOrderType?.CORPORATE_AGREEMENT ||
                                  ApiData?.lineItems?.filter(
                                    (items: any) =>
                                      items.itemId === contest?.itemId &&
                                      items.status ===
                                      LineItemStatus.CANCEL_REQUESTED
                                  )
                                  ? true
                                  : false
                              )
                                ? "bg-onPrimary"
                                : ""
                          }

                        >
                          <td className=" px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {idx + 1}
                          </td>

                          {MedexOrderType.CORPORATE_AGREEMENT ===
                            ApiData?.orderType ? (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                              <div>
                                {contest.inclusions ? (
                                  <a
                                    onClick={(e) => showSlider(contest)}
                                    className="underline text-grey-700 mt-2 mr-2 cursor-pointer capitalize"
                                  >
                                    {contest?.itemName}
                                  </a>
                                ) : (
                                  contest?.itemName
                                )}
                              </div>
                            </td>
                          ) : null}
                          {ApiData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? null : (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                              <div>
                                {contest?.item?.itemName
                                  ? contest?.item?.itemName
                                  : contest?.itemName}
                              </div>
                              <div>{contest?.group?.groupName}(Group )</div>

                              <div>
                                {contest?.subGroup?.subGroupName}(Sub-Group )
                              </div>
                            </td>
                          )}
                          {ApiData?.orderType === MedexOrderType.RETAIL ? (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                              {contest?.rateCardInfo?.rateCardName}
                            </td>
                          ) : null}
                          {/* display line item status here */}
                          <td
                            className={
                              contest?.status === LineItemStatus.CANCELLED
                                ? "px-2 py-4 whitespace-nowrap text-md text-red-500"
                                : contest?.status === LineItemStatus.CREATED
                                  ? "px-2 py-4 whitespace-nowrap text-md text-green-600"
                                  : contest?.status === LineItemStatus.FULFILLED
                                    ? "px-2 py-4 whitespace-nowrap text-md text-blue-600"
                                    : "px-2 py-4 whitespace-nowrap text-md text-gray-500"
                            }
                          >
                            {contest?.status}
                          </td>

                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {MedexOrderType.CUSTOM === ApiData?.orderType ? (
                              <input
                                type="text"
                                defaultValue={0}
                                value={contest?.unitPrice}
                                disabled={
                                  ApiData?.orderType ===
                                    MedexOrderType?.CUSTOM &&
                                    ApiData?.status == MedexOrderStatus.OPEN
                                    ? true
                                    : !isEditable
                                }
                                className="w-24 py-1 px-2 rounded-lg"
                                onChange={(e) => {
                                  settingTotalAmount(e, contest, idx);
                                }}
                              />
                            ) : (contest?.item?.itemPrice) ? (
                              isFloat(contest?.item?.itemPrice) ? Number(contest?.item?.itemPrice)?.toFixed(2) : Number(contest?.item?.itemPrice) + '.00'
                            ) : (
                              isFloat(contest?.unitPrice) ? Number(contest?.unitPrice)?.toFixed(2) : Number(contest?.unitPrice) + '.00'
                            )}
                          </td>
                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {isEditable && (
                              <button
                                type="button"
                                disabled={
                                  ApiData?.orderType ===
                                    MedexOrderType?.CUSTOM &&
                                    ApiData?.status == MedexOrderStatus.OPEN
                                    ? true
                                    : false
                                }
                                onClick={() => quantityDecrementhanler(idx)}
                                className="inline-flex items-center mx-2 px-1.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-primary-300 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                              >
                                -
                              </button>
                            )}
                            {tableItemData?.[idx]?.quantity}
                            {isEditable && (
                              <button
                                type="button"
                                disabled={
                                  ApiData?.orderType ===
                                    MedexOrderType?.CUSTOM &&
                                    ApiData?.status == MedexOrderStatus.OPEN
                                    ? true
                                    : false
                                }
                                onClick={() =>
                                  quantityIncrementhanler(idx, contest?.itemId)
                                }
                                className="inline-flex items-center mx-2 px-1.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-primary-300 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                              >
                                +
                              </button>
                            )}
                          </td>
                          {isDiscountEnabled ? (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                              {contest?.discountInfo?.isDiscountApplicable ? (
                                <div className="flex">
                                  <p>{contest?.discountInfo?.discount}</p>

                                  <div>
                                    <p>
                                      {contest?.discountInfo?.discountType ===
                                        DiscountType.PERCENTAGE
                                        ? "%"
                                        : contest?.discountInfo
                                          ?.discountType ===
                                          DiscountType.RUPEE
                                          ? "₹"
                                          : "--"}
                                    </p>
                                  </div>
                                </div>
                              ) : (
                                "Not Applicable"
                              )}
                            </td>
                          ) : null}

                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {isFloat(Number(contest?.unitPrice) *
                              Number(tableItemData?.[idx]?.quantity)) ? (Number(contest?.unitPrice) *
                                Number(tableItemData?.[idx]?.quantity))?.toFixed(2) : (Number(contest?.unitPrice) *
                                  Number(tableItemData?.[idx]?.quantity)) + '.00'}
                            {/* {Number(contest?.price)} */}
                          </td>
                          {!isDiscountEnabled ? null : (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                              {
                                isFloat(Number(contest?.customerAmount ? contest?.customerAmount : 0) + Number(contest?.sponsorshipAmount ? contest?.sponsorshipAmount : 0)) ? Number(Number(contest?.customerAmount ? contest?.customerAmount : 0) + Number(contest?.sponsorshipAmount ? contest?.sponsorshipAmount : 0))?.toFixed(2) : Number(contest?.customerAmount ? contest?.customerAmount : 0) + Number(contest?.sponsorshipAmount ? contest?.sponsorshipAmount : 0) + '.00'
                              }
                              {/* {contest?.discountInfo?.isDiscountApplicable
                                ? Number(
                                  contest?.customerAmount) >= 0
                                  ? isFloat(Number(contest?.priceAfterDiscount)) ? Number(contest?.priceAfterDiscount)?.toFixed(2) : Number(contest?.priceAfterDiscount) + '.00'
                                  : contest?.price
                                    ? isFloat(Number(contest?.price)) ? Number(contest?.price).toFixed(2) : Number(contest?.price) + '.00'
                                    : 0

                                : "Not Aplicable"} */}
                            </td>
                          )}
                          {ApiData.orderType ===
                            MedexOrderType.CUSTOM ? null : (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500 flex">
                              {contest?.taxAfterDiscount
                                ? isFloat(Number(contest?.taxAfterDiscount)) ? Number(contest?.taxAfterDiscount)?.toFixed(2) : Number(contest?.taxAfterDiscount) + '.00'
                                : contest?.taxAmount
                                  ? isFloat(Number(contest?.taxAmount)) ? Number(contest?.taxAmount)?.toFixed(2) : Number(contest?.taxAmount) + '.00'
                                  : "--"}

                              <div
                                className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                                data-tip="Open Tax"
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  className="h-3.5 w-3.5 ml-1"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  onClick={() => {
                                    openTaxModal();
                                    setSelectedTaxGroup(contest?.taxGroup);
                                  }}
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                  />
                                </svg>
                              </div>
                            </td>
                          )}

                          {ApiData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? (
                            <td
                              scope="col"
                              className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                            >
                              {isFloat(Number(contest?.sponsorshipAmount)) ? Number(contest?.sponsorshipAmount)?.toFixed(2) : Number(contest?.sponsorshipAmount) + '.00'}
                              <span>
                                ({contest?.sponsorshipInfo?.sponsorship}%)
                              </span>
                            </td>
                          ) : null}
                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">

                            {
                              truncateToFixed(Number(contest?.netValue), 2)
                            }
                          </td>

                          {
                            ApiData?.status ===
                              MedexOrderStatus.CANCELLATION_IN_PROGRESS ? (
                              <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                {truncateToFixed(Number(Number(contest?.totalAfterDiscount) - Number(contest?.sponsorshipAmount)), 2)}
                                {/* {
                                contest?.netValue
                                  ? Number(contest?.netValue.toFixed(2))
                                  : Number(contest.totalAfterDiscount.toFixed(2))
                                    -
                                    contest?.sponsorshipAmount
                                    ? Number(contest?.sponsorshipAmount?.toFixed(2))
                                    : 0
                              } */}
                              </td>
                            ) : null}

                          {isEditable && (
                            <td
                              className="px-2 py-3 whitespace-nowrap  text-sm text-gray-600 "
                              colSpan={3}
                            >
                              {ApiData?.orderType === MedexOrderType?.CUSTOM &&
                                ApiData?.status ==
                                MedexOrderStatus.OPEN ? null : ApiData?.status ===
                                  MedexOrderStatus.OPEN ||
                                  ApiData?.status === MedexOrderStatus.NEW ? (
                                <div
                                  className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                                  data-tip="Delete"
                                >
                                  <button
                                    onClick={(e) =>
                                      deleteItems(
                                        contest?.item?.itemId
                                          ? contest?.item?.itemId
                                          : contest?.itemId,
                                        e
                                      )
                                    }
                                    style={{
                                      pointerEvents: "initial",
                                    }}
                                  >
                                    <a href="#">
                                      <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="h-6 w-6 fill-error"
                                        viewBox="0 0 20 20"
                                      >
                                        <path
                                          fillRule="evenodd"
                                          d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                                          clipRule="evenodd"
                                        />
                                      </svg>
                                    </a>
                                  </button>
                                </div>
                              ) : (
                                ""
                              )}
                            </td>
                          )}
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan={100} // Ensures it spans the full table width
                        className="px-5 py-5 text-center text-md font-semibold text-gray-800"
                      >
                        <div className="flex flex-col items-center justify-center my-4">
                          <img
                            src="/icons/undraw_no-data.svg"
                            alt="Empty Icon"
                            width={100}
                            height={100}
                          />
                          <span className="font-semibold mt-2 text-gray-900">
                            No Items Added
                          </span>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
                <div className="m-2 h-8 w-36">
                  <h3 className="overflow-hidden"> Order Line Items: </h3>
                </div>
                <tbody className="bg-white divide-y divide-gray-200">
                  {tableItemData?.length ? (
                    tableItemData?.map((contest: any, idx: any) => {
                      return (
                        <tr
                          key={idx}
                          className={
                            (ApiData?.status === MedexOrderStatus.OPEN ||
                              ApiData?.status === MedexOrderStatus.NEW) &&
                              ApiData?.orderType !==
                              MedexOrderType?.CORPORATE_AGREEMENT
                              ? ""
                              : (
                                ApiData?.orderType ===
                                  MedexOrderType?.CORPORATE_AGREEMENT ||
                                  ApiData?.lineItems?.filter(
                                    (items: any) =>
                                      items.itemId === contest?.itemId &&
                                      items.status ===
                                      LineItemStatus.CANCEL_REQUESTED
                                  )
                                  ? true
                                  : false
                              )
                                ? "bg-onPrimary"
                                : ""
                          }
                        >
                          <td className=" px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {idx + 1}
                          </td>

                          {MedexOrderType.CORPORATE_AGREEMENT ===
                            ApiData?.orderType ? (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                              <div>
                                {contest.inclusions ? (
                                  <a
                                    onClick={(e) => showSlider(contest)}
                                    className="underline text-grey-700 mt-2 mr-2 cursor-pointer capitalize"
                                  >
                                    {contest?.itemName}
                                  </a>
                                ) : (
                                  contest?.itemName
                                )}
                              </div>
                            </td>
                          ) : null}
                          {ApiData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? null : (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                              <div>
                                {contest?.item?.itemName
                                  ? contest?.item?.itemName
                                  : contest?.itemName}
                              </div>
                              <div>{contest?.group?.groupName}(Group )</div>

                              <div>
                                {contest?.subGroup?.subGroupName}(Sub-Group )
                              </div>
                            </td>
                          )}
                          {ApiData?.orderType === MedexOrderType.RETAIL ? (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                              {contest?.rateCardInfo?.rateCardName}
                            </td>
                          ) : null}
                          <td
                            className={
                              contest?.status === LineItemStatus.CANCELLED
                                ? "px-2 py-4 whitespace-nowrap text-md text-red-500"
                                : contest?.status === LineItemStatus.CREATED
                                  ? "px-2 py-4 whitespace-nowrap text-md text-green-600"
                                  : contest?.status === LineItemStatus.FULFILLED
                                    ? "px-2 py-4 whitespace-nowrap text-md text-blue-600"
                                    : "px-2 py-4 whitespace-nowrap text-md text-gray-500"
                            }
                          >
                            {contest?.status}
                          </td>

                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {MedexOrderType.CUSTOM === ApiData?.orderType ? (
                              <input
                                type="text"
                                defaultValue={0}
                                value={contest?.unitPrice}
                                disabled={
                                  ApiData?.orderType ===
                                    MedexOrderType?.CUSTOM &&
                                    ApiData?.status == MedexOrderStatus.OPEN
                                    ? true
                                    : !isEditable
                                }
                                className="w-24 py-1 px-2 rounded-lg"
                                onChange={(e) => {
                                  settingTotalAmount(e, contest, idx);
                                }}
                              />
                            ) : contest?.item?.itemPrice ? (
                              isFloat(Number(contest?.item?.itemPrice)) ? Number(contest?.item?.itemPrice)?.toFixed(2) : Number(contest?.item?.itemPrice) + '.00'
                            ) : (
                              isFloat(Number(contest?.unitPrice)) ? Number(contest?.unitPrice)?.toFixed(2) : Number(contest?.unitPrice) + '.00'
                            )}
                          </td>
                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {tableItemData?.[idx]?.quantity}
                          </td>
                          {isDiscountEnabled ? (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                              {contest?.discountInfo?.isDiscountApplicable ? (
                                <div className="flex">
                                  <p>{contest?.discountInfo?.discount}</p>

                                  <div>
                                    <p>
                                      {contest?.discountInfo?.discountType ===
                                        DiscountType.PERCENTAGE
                                        ? "%"
                                        : contest?.discountInfo
                                          ?.discountType ===
                                          DiscountType.RUPEE
                                          ? "₹"
                                          : "--"}
                                    </p>
                                  </div>
                                </div>
                              ) : (
                                "Not Applicable"
                              )}
                            </td>
                          ) : null}

                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {isFloat(Number(contest?.unitPrice) *
                              Number(tableItemData?.[idx]?.quantity)) ? (Number(contest?.unitPrice) *
                                Number(tableItemData?.[idx]?.quantity))?.toFixed(2) : (Number(contest?.unitPrice) *
                                  Number(tableItemData?.[idx]?.quantity)) + '.00'}

                          </td>
                          {!isDiscountEnabled ? null : (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                              {/* {contest?.discountInfo?.isDiscountApplicable
                                ? Number(
                                  contest?.priceAfterDiscount) >= 0
                                  ? isFloat(Number(contest?.priceAfterDiscount)) ? Number(contest?.priceAfterDiscount)?.toFixed(2) : Number(contest?.priceAfterDiscount) + '.00'
                                  : contest?.price
                                    ? isFloat(Number(contest?.price)) ? Number(contest?.price)?.toFixed(2) : Number(contest?.price) + '.00'
                                    : 0

                                : "Not Aplicable"} */}
                                {
                                  isFloat(Number(contest?.customerAmount?contest?.customerAmount:0)+Number(contest?.sponsorshipAmount?contest?.sponsorshipAmount:0)) ? Number(Number(contest?.customerAmount?contest?.customerAmount:0)+Number(contest?.sponsorshipAmount?contest?.sponsorshipAmount:0))?.toFixed(2) : Number(Number(contest?.customerAmount?contest?.customerAmount:0)+Number(contest?.sponsorshipAmount?contest?.sponsorshipAmount:0)) + '.00'
                                }
                            </td>
                          )}
                          {ApiData.orderType ===
                            MedexOrderType.CUSTOM ? null : (
                            <td className="px-2 py-4 mt-5 whitespace-nowrap text-sm text-gray-500 flex">
                              {contest.taxAfterDiscount
                                ? isFloat(Number(contest?.taxAfterDiscount)) ? Number(contest?.taxAfterDiscount)?.toFixed(2) : Number(contest?.taxAfterDiscount) + '.00'
                                : contest?.taxAmount
                                  ? isFloat(Number(contest?.taxAmount)) ? Number(contest?.taxAmount)?.toFixed(2) : Number(contest?.taxAmount) + '.00'
                                  : "--"}
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-3.5 w-3.5 ml-1"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth="2"
                                onClick={() => {
                                  openTaxModal();
                                  setSelectedTaxGroup(contest?.taxGroup);
                                }}
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                              </svg>
                            </td>
                          )}

                          {ApiData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? (
                            <td
                              scope="col"
                              className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                            >
                              {isFloat(Number(contest?.sponsorshipAmount)) ? Number(contest?.sponsorshipAmount)?.toFixed(2) : Number(contest?.sponsorshipAmount) + '.00'}
                              <span>
                                ({contest?.sponsorshipInfo?.sponsorship}%)
                              </span>
                            </td>
                          ) : null}
                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {
                              truncateToFixed(Number(contest?.netValue), 2)
                            }

                          </td>

                          {
                            ApiData?.status ===
                              MedexOrderStatus.CANCELLATION_IN_PROGRESS ? (
                              <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                {
                                  truncateToFixed(Number(Number(contest.totalAfterDiscount) - Number(contest?.sponsorshipAmount)), 2)
                                }
                                {/* {isFloat(Number(contest?.netValue ? contest?.netValue : contest.totalAfterDiscount) - Number(contest?.sponsorshipAmount)) ?
                                  (Number(contest?.netValue ? contest?.netValue : contest.totalAfterDiscount) - Number(contest?.sponsorshipAmount)).toFixed(2) :
                                  (Number(contest?.netValue ? contest?.netValue : contest.totalAfterDiscount) - Number(contest?.sponsorshipAmount)) + '.00'} */}

                              </td>
                            ) : null}

                          {contest?.itemType === Sku_Type.REGISTRATION &&
                            contest?.isWaivedOff ? (
                            <td>
                              <input
                                className="form-check-input appearance-none h-4 w-4 border border-gray-300 rounded-sm bg-white checked:bg-blue-600 checked:border-blue-600 focus:outline-none transition duration-200 mt-1 align-top bg-no-repeat bg-center bg-contain float-left mr-2 cursor-pointer"
                                type="checkbox"
                                disabled={!isEditable}
                                autoComplete="off"
                                defaultChecked={contest.isWaivedOff}
                              ></input>
                            </td>
                          ) : null}

                          <td> </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan={100} // Ensures it spans the full table width
                        className="px-5 py-5 text-center text-md font-semibold text-gray-800"
                      >
                        <div className="flex flex-col items-center justify-center my-4">
                          <img
                            src="/icons/undraw_no-data.svg"
                            alt="Empty Icon"
                            width={100}
                            height={100}
                          />
                          <span className="font-semibold mt-2 text-gray-900">
                            No Items Added
                          </span>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      <Slider
        show={show}
        setShow={setShow}
        inclusions={sliderInclusions}
        tableItemData={tableItemData}
        apiData={ApiData}
      ></Slider>
      <TaxModal open={open} setOpen={setopen} taxGroup={selectedTaxGroup} />
      {alertMessageStatus ? (
        <AlertMesseages
          open={alertMessageStatus}
          setOpen={setAlertMessageStatus}
          message={alertMessage}
        />
      ) : null}
      <TrackApprovalsSlider
        show={showApprovalsSlider}
        setShow={setShowApprovalsSlider}
        approvalListOrders={approvalListOrders}
      />
    </>
  );
};
export default CancelledItemsList;
function isFloat(num: number) {
  return typeof num === "number" && !Number.isInteger(num)
}