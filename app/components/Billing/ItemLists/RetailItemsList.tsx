//@ts-nocheck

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
  ValueTransferItemStatus,
  truncateToDecimals,
  truncateToFixed,
} from "../../../models/MedexOrder";
import AlertMesseages from "../AlertMesseages";
import Slider from "../slider";
import TaxModal from "../TaxModal";
import CustomAttributes from "../customAtrributesSlider";
import { Sku_Type } from "../../../models/MedexSku";
import RetailPackageSlider from "../RetailPackageSlider";
import TrackApprovalsSlider from "../TrackApprovalsSlider";
import iamService from "../../../services/iam.service";
import { PREFERENCE_TYPES } from "../../../constants";
import ordersService from "../../../services/orders.service";
import ParameterSlider from "../parameterSlider";
import { Printer } from "heroicons-react";
import router from "next/router";
import ScmPackageSlider from "../ScmPackageSlider";
import ValueTransferRequestedTable from "./ValueTransferRequestedTable";
import { useAppSelector } from "../../../redux/hooks";
import { returnNumberInDecimal } from "../ReUsableFunctions";
import moment from "moment";
import loggedInUser from "../../../redux/slices/loggedInUser";
import ChangeFacilitySlider from "../ChangeFacilitySlider";
import OrderStatus from "../OrdersStatus";

let corpTaxAmountSum = 0;

const RetailItemsList = ({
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
  cancelApproval,
  approvalsList,
  setApprovalsList,
  setActionDisabled,
  setItemSelectedForValueTransfer,
  itemSelectedForValueTrnasfer,
  actionDisabled,
  applyDiscountPlan,
  discountInfo,
  // applyDiscountForDiscretionaryDiscount,
  setCheckOutButtonDisbale,
  setLoading,
  serviceWiseDiscount,
  discretionaryPercentage,
  setDiscretionaryPercentage,
  discretionaryDiscountable,
  setDiscretionaryDiscountable,
  discountApprover,
  setDiscountApprover,
  setAuthorityApproverForDiscretionary,
  discretionaryDiscountApprovers,
  setDiscretionaryDiscountApprovers,
  setCleardiscountButtonDisbale
}: any) => {
  const [show, setShow] = useState(false);
  const [showApprovalsSlider, setShowApprovalsSlider] = useState(false);
  const [customShow, setCustomShow] = useState(false);
  const [sliderInclusions, setSliderInclusions] = useState([]);
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [priceOfItemForCustom, setPriceOfItemForCustom] = useState<any>();
  const [open, setopen] = useState(false);
  const [selectedTaxGroup, setSelectedTaxGroup] = useState<any>();

  const [customAttributes, setCustomAttributes] = useState("");
  const [retailPackageSlider, setRetailPackageSlider] = useState(false);
  const [retailPackageInclusion, setRetailPackageInclusion] = useState([]);
  const [scmPackageSlider, setScmPackageSlider] = useState(false);
  const [scmPackageInclusion, setScmPackageInclusion] = useState([]);

  const [retailPackageItemId, setRetailPackageItemId] = useState();
  const [isWaiveOffEnabled, setIsWaiveOffEnabled] = useState(false);
  const [approvalListOrders, setApprovalListOrders] = useState<any>();
  const [parameterSlider, setParameterSlider] = useState(false);
  const [selectedParameters, setSelectedParameters] = useState([]);
  const [hideValueTransfer, setHideValueTransfer] = useState(false);

  const [facilityChangeSlider, setFacilityChangeSlider] = useState(false);
  const [facilityChange, setFacilityChange] = useState([]);

  const openTaxModal = () => {
    setopen(true);
  };

  let getScopes: any = [];

  getScopes = useAppSelector((state: any) => state?.preferences);
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const getWaiveOffEnableStatus = async () => {
    if (getScopes?.length > 0) {
      const scopesFromPreference = getScopes?.filter(
        (AllScopes: any) =>
          AllScopes?.preferenceType ===
          PREFERENCE_TYPES?.REGISTRATION_FEE_WAIVE_OFF
      );
      setIsWaiveOffEnabled(
        scopesFromPreference?.[0]?.preferenceInfo?.isEnabled
      );
    }
  };

  useEffect(() => {
    getWaiveOffEnableStatus();
  }, [getScopes?.length]);

  let isEditable =
    (ApiData?.orderType === MedexOrderType.RETAIL ||
      ApiData?.orderType === MedexOrderType.CUSTOM) &&
    (ApiData?.status === MedexOrderStatus.OPEN ||
      ApiData?.status === MedexOrderStatus.NEW) &&
    ApiData?.discountInfo?.discountStatus !== DiscountStatus?.approved &&
    !disable;

  //
  // console.log(isWaiveOffEnabled, isEditable, "isWaiveOffEnabledisWaiveOffEnabled")
  const deleteItems = async (itemId: any, e: any, rateCardId: any) => {
    e.preventDefault();

    if (tableItemData?.length > 1) {
      let newTableItemData = tableItemData?.filter((value: any) => {
        if (
          value.itemId !== itemId ||
          (value?.rateCardInfo?.rateCardId !== rateCardId &&
            value?.itemId === itemId)
        ) {
          return value;
        }
      });

      //here capturing deleted lineitems from open bills
      //#region
      if (
        ApiData?.status === MedexOrderStatus?.OPEN ||
        ApiData?.status === MedexOrderStatus?.NEW
      ) {
        tableItemData?.filter((value: any) => {
          if (
            value.itemId === itemId ||
            (value?.rateCardInfo?.rateCardId == rateCardId &&
              value.itemId === itemId)
          ) {
            if (
              !ApiData?.deletedLineItems?.some(
                (objitem: any) =>
                  value?.itemId === objitem?.itemId ||
                  (value?.rateCardInfo?.rateCardId ==
                    objitem?.rateCardInfo?.rateCardId &&
                    value?.itemId === objitem?.itemId)
              )
            ) {
              ApiData.deletedLineItems.push(value);
            }
            // return value;
          }
        });
      }
      //#endregion

      setTableItemData([...newTableItemData]);
      if (ApiData?.discountInfo?.planCategory ===
        DiscountApplyingAs.DiscretionaryDiscount || ApiData?.discountInfo?.planCategory ===
        DiscountApplyingAs.ServiceWise_Discount
      ) {
        tableItemData?.forEach((items: any) => {

          let objCalculatePercentage = Number(Number(items?.serviceWiseAmount ? items?.serviceWiseAmount : 0) / (Number(items?.unitPrice) + Number(items?.taxAmount))) * Number(100);

          let discountInfo: any = {
            isDiscountApplicable: items?.discountInfo?.isDiscountApplicable,
            discountType: DiscountType?.PERCENTAGE,
            discount: Number(objCalculatePercentage?.toFixed(4)),
            discountRule: {
              applicableType: DISCOUNT_APPLICABLE_TYPE?.SKU,
              applicableToId: items?.itemId,
              applicableTo: items?.itemName,
              discountType: DiscountType?.PERCENTAGE,
              discountValue: Number(objCalculatePercentage?.toFixed(4)),
              priority: 1
            }
          }
          items.discountInfo = discountInfo;
        });
        ApiData.discountInfo.approverInfo = {};
        setApiSchemaData(() => ApiData);
        setDiscretionaryDiscountApprovers(() => []);
        setDiscountApprover(() => { });
        setAuthorityApproverForDiscretionary((objAuth: any) => ({ ...objAuth, email: null }));
      }

      // else if (discountInfo?.planId) {
      //   // console.log("applying line item wise disc")
      //   applyDiscountPlan(discountInfo, newTableItemData);
      // }

    } else {
      setAlertMessageStatus(true);
      setAlertMessage("you cannot delete all items...!");
    }
    setCleardiscountButtonDisbale(() => false);
  };

  const waveOffRegistrationFee = (e: any, contest: any, idx: any) => {
    let tempTableItemData = [...tableItemData];
    if (e === true) {
      // debugger;
      if (serviceWiseDiscount?.serviceWiseType === DiscountApplyingAs?.ServiceWise_Discount) {

        let objCalculatePercentage = Number(Number(tempTableItemData[idx].totalAfterDiscount) / (Number(contest?.unitPrice) + Number(contest?.taxAmount))) * Number(100);

        let discountInfo: any = {
          isDiscountApplicable: contest?.discountInfo?.isDiscountApplicable,
          discountType: DiscountType?.PERCENTAGE,
          discount: Number(objCalculatePercentage),
          discountRule: {
            applicableType: DISCOUNT_APPLICABLE_TYPE?.SKU,
            applicableToId: contest?.itemId,
            applicableTo: contest?.itemName,
            discountType: DiscountType?.PERCENTAGE,
            discountValue: Number(objCalculatePercentage),
            priority: 1
          }
        }
        tempTableItemData[idx].serviceWiseAmount = 0;
        tempTableItemData[idx].discountInfo = discountInfo;
      }
      tempTableItemData[idx].isWaivedOff = true;
      tempTableItemData[idx].isDiscountApplicable = true;
      tempTableItemData[idx].discountInfo.discountType =
        DiscountType.PERCENTAGE;
      tempTableItemData[idx].discountInfo.discount = 100;
      tempTableItemData[idx].priceAfterDiscount = 0;
      tempTableItemData[idx].totalAfterDiscount = 0;
      tempTableItemData[idx].customerAmount = 0;
      tempTableItemData[idx].sponshipAmount = 0;
      tempTableItemData[idx].customerToPay = 0;

    } else {
      if (serviceWiseDiscount?.serviceWiseType === DiscountApplyingAs?.ServiceWise_Discount) {
        let discountInfo: any = {
          isDiscountApplicable: contest?.discountInfo?.isDiscountApplicable,
          discountType: DiscountType?.PERCENTAGE,
          discount: 0,
          discountRule: {
            applicableType: DISCOUNT_APPLICABLE_TYPE?.SKU,
            applicableToId: contest?.itemId,
            applicableTo: contest?.itemName,
            discountType: DiscountType?.PERCENTAGE,
            discountValue: 0,
            priority: 1
          }
        }
        tempTableItemData[idx].serviceWiseAmount = 0;
        tempTableItemData[idx].discountInfo = discountInfo;
        tempTableItemData[idx].isDiscountApplicable = true;
      }
      else if (serviceWiseDiscount?.serviceWiseType === DiscountApplyingAs?.DiscretionaryDiscount) {
        let discountInfo: any = {
          isDiscountApplicable: contest?.discountInfo?.isDiscountApplicable,
          discountType: DiscountType?.PERCENTAGE,
          discount: 0,
          discountRule: {
            applicableType: DISCOUNT_APPLICABLE_TYPE?.SKU,
            applicableToId: contest?.itemId,
            applicableTo: contest?.itemName,
            discountType: DiscountType?.PERCENTAGE,
            discountValue: 0,
            priority: 1
          }
        }
        tempTableItemData[idx].discountInfo = discountInfo;
        tempTableItemData[idx].isDiscountApplicable = true;
      } else {
        tempTableItemData[idx].isDiscountApplicable = false;
      }
      tempTableItemData[idx].isWaivedOff = false;

      tempTableItemData[idx].discountInfo.discountType = "";
      tempTableItemData[idx].discountInfo.discount = 0;
      tempTableItemData[idx].priceAfterDiscount = Number(
        contest?.price
      ).toFixed(2);
      tempTableItemData[idx].totalAfterDiscount = Number(
        contest?.price
      ).toFixed(2);
      tempTableItemData[idx].customerAmount = Number(
        contest?.price
      ).toFixed(2);
      tempTableItemData[idx].sponshipAmount = 0;
      tempTableItemData[idx].customerToPay = Number(tempTableItemData[idx]?.totalAfterDiscount) - Number(tempTableItemData[idx]?.sponshipAmount)
    }
    setTableItemData([...tempTableItemData]);
    setDiscretionaryDiscountApprovers(() => []);
  };

  console.log(discountApprover, "discountApproverdiscountApproverdiscountApprover");
  const quantityIncrementhanler = async (idx: any, itemId: any) => {
    if (itemId === tableItemData[idx]?.itemId) {
      // debugger;
      tableItemData[idx].quantity = tableItemData[idx]?.quantity + 1;

      if (
        tableItemData[idx]?.discountInfo?.discountType == DiscountType.PERCENTAGE
      ) {
        tableItemData[idx].priceAfterDiscount =
          tableItemData[idx].unitPrice * tableItemData[idx].quantity -
          (tableItemData[idx].unitPrice *
            tableItemData[idx].quantity *
            tableItemData[idx].discountInfo.discount) /
          100;
        tableItemData[idx].price =
          tableItemData[idx].unitPrice * tableItemData[idx].quantity;
      } else if (
        tableItemData[idx]?.discountInfo?.discountType == DiscountType.RUPEE
      ) {
        tableItemData[idx].price =
          tableItemData[idx]?.unitPrice * tableItemData[idx]?.quantity;
        tableItemData[idx].priceAfterDiscount =
          (tableItemData[idx]?.unitPrice -
            tableItemData[idx].discountInfo.discount) *
          tableItemData[idx]?.quantity;
      } else {
        tableItemData[idx].price =
          tableItemData[idx]?.unitPrice * tableItemData[idx]?.quantity;
        tableItemData[idx].priceAfterDiscount =
          tableItemData[idx]?.unitPrice * tableItemData[idx]?.quantity;
      }
      // debugger;
      if (serviceWiseDiscount?.serviceWiseType !== "" && serviceWiseDiscount?.serviceWiseType !== null && serviceWiseDiscount?.serviceWiseType !== undefined) {
        if (serviceWiseDiscount?.discountMode?.toLocaleLowerCase() === DiscountType?.PERCENTAGE?.toLocaleLowerCase()) {
          let objTaxAmount = tableItemData[idx].taxAmount / (tableItemData[idx].quantity - 1);
          tableItemData[idx].serviceWiseAmount = Number((Number(tableItemData[idx]?.discountInfo?.discount || 0) / 100) * ((Number(tableItemData[idx].unitPrice + Number(objTaxAmount)) * tableItemData[idx].quantity)));
        }
        if (serviceWiseDiscount?.discountMode?.toLocaleLowerCase() === DiscountType?.RUPEE?.toLocaleLowerCase()) {
          let objTaxAmount: number = tableItemData[idx].taxAmount / (tableItemData[idx].quantity - 1);
          let objCalculatePercentage: number = Number(Number(tableItemData[idx]?.serviceWiseAmount) / ((Number(tableItemData[idx]?.unitPrice) + Number(objTaxAmount)) * tableItemData[idx].quantity)) * Number(100);
          if (tableItemData[idx]?.discountInfo?.discount) {
            tableItemData[idx].discountInfo.discount = Number(objCalculatePercentage);
          }
          if (tableItemData[idx]?.discountInfo?.discountRule?.discountValue) {
            tableItemData[idx].discountInfo.discountRule.discountValue = Number(objCalculatePercentage);
          }
        }
      }
      console.log(serviceWiseDiscount, "serviceWiseDiscountserviceWiseDiscount")
    }
    setTableItemData([...tableItemData]);
    ApiData.discountInfo.approverInfo = {};
    setDiscountApprover(() => { });
    setDiscretionaryDiscountApprovers(() => []);
    setTableItemData([...tableItemData]);
    setApiSchemaData(() => ApiData);
  };

  const quantityDecrementhanler = async (idx: any) => {
    let tableData = [...tableItemData];
    // debugger;
    if (tableData[idx].quantity > 1) {
      tableData[idx].quantity = tableData[idx]?.quantity - 1;
      if (tableData[idx]?.discountInfo?.discountType == DiscountType.PERCENTAGE) {
        tableData[idx].priceAfterDiscount =
          tableData[idx].unitPrice * tableData[idx].quantity -
          (tableData[idx].unitPrice *
            tableData[idx].quantity *
            tableData[idx].discountInfo.discount) /
          100;

        tableData[idx].price =
          tableData[idx].unitPrice * tableData[idx].quantity;
      } else if (
        tableItemData[idx]?.discountInfo?.discountType == DiscountType.RUPEE
      ) {
        tableItemData[idx].price =
          tableItemData[idx]?.unitPrice * tableItemData[idx]?.quantity;
        tableItemData[idx].priceAfterDiscount =
          tableItemData[idx]?.unitPrice * tableItemData[idx]?.quantity -
          tableData[idx].discountInfo.discount;
      } else {
        tableData[idx].price =
          tableData[idx].unitPrice * tableData[idx].quantity;
        tableData[idx].priceAfterDiscount =
          tableData[idx].unitPrice * tableData[idx].quantity;
      }
      if (serviceWiseDiscount?.serviceWiseType !== "" && serviceWiseDiscount?.serviceWiseType !== null && serviceWiseDiscount?.serviceWiseType !== undefined) {
        if (serviceWiseDiscount?.discountMode?.toLocaleLowerCase() === DiscountType?.PERCENTAGE?.toLocaleLowerCase()) {
          let objTaxAmount = tableItemData[idx].taxAmount / (tableItemData[idx].quantity + 1);
          tableItemData[idx].serviceWiseAmount = Number((Number(tableItemData[idx]?.discountInfo?.discount || 0) / 100) * ((Number(tableItemData[idx].unitPrice + Number(objTaxAmount)) * tableItemData[idx].quantity)));
        }
        if (serviceWiseDiscount?.discountMode?.toLocaleLowerCase() === DiscountType?.RUPEE?.toLocaleLowerCase()) {
          let objTaxAmount: number = tableItemData[idx].taxAmount / (tableItemData[idx].quantity + 1);
          if (Number((Number(tableItemData[idx]?.unitPrice) + Number(objTaxAmount)) * tableItemData[idx].quantity) < tableItemData[idx]?.serviceWiseAmount) {
            tableItemData[idx].serviceWiseAmount = 0;
            if (tableItemData[idx]?.discountInfo?.discountRule?.discountValue) {

              tableItemData[idx].discountInfo.discountRule.discountValue = 0;
            }
            if (tableItemData[idx]?.discountInfo?.discount) {

              tableItemData[idx].discountInfo.discount = 0;
            }
          }
          else {
            let objCalculatePercentage: number = Number(Number(tableItemData[idx]?.serviceWiseAmount) / ((Number(tableItemData[idx]?.unitPrice) + Number(objTaxAmount)) * tableItemData[idx].quantity)) * Number(100);
            if (tableItemData[idx]?.discountInfo?.discount) {
              tableItemData[idx].discountInfo.discount = Number(objCalculatePercentage);
            }

            if (tableItemData[idx]?.discountInfo?.discountRule?.discountValue) {
              tableItemData[idx].discountInfo.discountRule.discountValue = Number(objCalculatePercentage);
            }
          }
        }
      }
      console.log(serviceWiseDiscount, "serviceWiseDiscountserviceWiseDiscount")
    }

    setTableItemData(tableData);
    ApiData.discountInfo.approverInfo = {};
    setDiscountApprover(() => { });
    setDiscretionaryDiscountApprovers(() => []);
    setTableItemData([...tableItemData]);
    setApiSchemaData(() => ApiData);
  };

  const checkBoxHandler = (e: any, context: any, idx: any) => {

    if (e.target.checked) {
      context.isCancelledAfterPostBill = false;

      if (
        Number(ApiData?.postBillDiscount?.refundOnPostBill) &&
        ApiData?.postBillDiscount?.discountStatus === DiscountStatus.approved
      ) {
        context.isCancelledAfterPostBill = true;
      }

      if (
        cancelledItems?.some(
          (value: any) =>
            value?.itemId === context?.itemId &&
            value?.rateCardInfo?.rateCardId ===
            context?.rateCardInfo?.rateCardId
        )
      ) {
        cancelledItems.map((cancelItem: any) => {
          if (
            cancelItem?.itemId === context?.itemId &&
            cancelItem?.rateCardInfo?.rateCardId ===
            context?.rateCardInfo?.rateCardId
          ) {
            context.status = LineItemStatus.CANCEL_REQUESTED;
            context.cancelRequestRaised = true;
            context.refundAmount = Number(context?.totalAfterDiscount).toFixed(
              2
            );
            context.cancelInfo = {
              cancelledAt: moment(new Date()).unix(),
              cancelledBy: loggedInUser?.email,
              cancelReason: "",
              description: "",
            };
            if (
              ApiData?.discountInfo?.planCategory ===
              DiscountApplyingAs.DiscretionaryDiscount
            ) {
              const tempRefundAmount =
                context.totalAfterDiscount -
                (context.totalAfterDiscount *
                  Number(ApiData?.discountInfo?.discountInfo?.discountValue)) /
                100;
              context.refundAmount = tempRefundAmount.toFixed(2);
              context.refundAmount = Number(context?.refundAmount);
            }

            if (
              Number(ApiData?.postBillDiscount?.discountInfo?.discountValue) &&
              ApiData?.postBillDiscount?.discountStatus !==
              DiscountStatus.rejected
            ) {
              if (
                ApiData?.postBillDiscount?.discountInfo?.discountType ===
                DiscountType.PERCENTAGE
              ) {
                const tempRefundAmount =
                  context.refundAmount -
                  (context.refundAmount *
                    Number(
                      ApiData?.postBillDiscount?.discountInfo?.discountValue
                    )) /
                  100;
                context.refundAmount = tempRefundAmount;
              }
              if (
                ApiData?.postBillDiscount?.discountInfo?.discountType ===
                DiscountType.RUPEE
              ) {
                const postBillFromRupeeToPercent =
                  (ApiData?.postBillDiscount?.discountInfo?.discountValue /
                    ApiData?.totalAfterDiscount) *
                  100;
                const tempRefundAmount =
                  context?.refundAmount -
                  (context?.refundAmount -
                    (context?.refundAmount * postBillFromRupeeToPercent) / 100);
                context.refundAmount =
                  Number(context?.totalAfterDiscount) -
                  Number(tempRefundAmount.toFixed(2));
              }
            }
          }
        });
      } else {
        context.status = LineItemStatus.CANCEL_REQUESTED;
        context.cancelRequestRaised = true;
        context.orderId = ApiData?.orderId;
        context.refundAmount = context?.totalAfterDiscount;
        if (ApiData?.status === MedexOrderStatus?.SELFCREDIT) {
          context.cancelledAtSelfCredit = true;
        }
        context.cancelInfo = {
          cancelledAt: moment(new Date()).unix(),
          cancelledBy: loggedInUser?.email,
          cancelReason: "",
          description: "",
        };
        if (
          ApiData?.discountInfo?.planCategory ===
          DiscountApplyingAs.DiscretionaryDiscount
        ) {
          const tempRefundAmount =
            context.totalAfterDiscount -
            (context.totalAfterDiscount *
              Number(ApiData?.discountInfo?.discountInfo?.discountValue)) /
            100;
          context.refundAmount = tempRefundAmount;
        }
        cancelledItems?.push(context);
        // setCancelledItems(cancelledItems);
        if (
          Number(ApiData?.postBillDiscount?.discountInfo?.discountValue) &&
          ApiData?.postBillDiscount?.discountStatus !== DiscountStatus.rejected
        ) {
          if (
            ApiData?.postBillDiscount?.discountInfo?.discountType ===
            DiscountType.PERCENTAGE
          ) {
            const tempRefundAmount =
              context.refundAmount -
              (context.refundAmount *
                Number(
                  ApiData?.postBillDiscount?.discountInfo?.discountValue
                )) /
              100;
            context.refundAmount = tempRefundAmount;
          }
          if (
            ApiData?.postBillDiscount?.discountInfo?.discountType ===
            DiscountType.RUPEE
          ) {
            const postBillFromRupeeToPercent: any =
              (ApiData?.postBillDiscount?.discountInfo?.discountValue /
                ApiData?.totalAfterDiscount) *
              100;

            const amount = context?.refundAmount; //amount = after deducting all discount if present any
            const percentage = postBillFromRupeeToPercent; //converted percentage of postBill from rupees
            const amountToRemove = amount * (percentage / 100);
            const tempRefundAmount = amount - amountToRemove;

            context.refundAmount = Number(tempRefundAmount);
          }
        }
      }
    } else {
      cancelledItems?.map((cancelItem: any) => {
        if (
          cancelItem?.itemId === context?.itemId &&
          cancelItem?.rateCardInfo?.rateCardId ===
          context?.rateCardInfo?.rateCardId
        ) {
          context.status = LineItemStatus.CREATED;
          context.refundAmount = 0;
          if (ApiData?.status === MedexOrderStatus?.SELFCREDIT) {
            context.cancelledAtSelfCredit = false;
          }
          context.cancelRequestRaised = false;
          context.cancelInfo = null;
        }
      });
    }
    // cancelledItems[idx]=context;

    setCancelledItems([...cancelledItems]);
  };

  const updatingDiscountInRupees = (e: any, contest: any, idx: any) => {
    // setAuthorityApproverForDiscretionary(()=>"");
    // debugger;
    const val = e.target.value
      .replace(/[^0-9.]/g, '')
      .replace(/(\..*?)\..*/g, '$1');
    const isValid = /^-?\d+(\.\d{0,2})?$/.test(val);

    if (isValid) {
      contest.serviceWiseAmount = val ? val : 0;
      if (val) {
        if (Number(val) > (Number(contest?.unitPrice) + Number(contest?.taxAmount)) * contest?.quantity) {
          setAlertMessage("value is exceeded then unit price");
          setAlertMessageStatus(true);
          contest.serviceWiseAmount = 0;
          let discountInfo: any = {
            isDiscountApplicable: contest?.discountInfo?.isDiscountApplicable,
            discountType: DiscountType?.PERCENTAGE,
            discount: 0,
            discountRule: {
              applicableType: DISCOUNT_APPLICABLE_TYPE?.SKU,
              applicableToId: contest?.itemId,
              applicableTo: contest?.itemName,
              discountType: DiscountType?.PERCENTAGE,
              discountValue: 0,
              priority: 1
            }
          }
          contest.discountInfo = discountInfo;


        } else {
          tableItemData?.forEach((items: any) => {
            if (
              items?.itemId === contest?.itemId &&
              items?.rateCardInfo?.rateCardId === contest?.rateCardInfo?.rateCardId
            ) {
              // debugger;
              if (items?.itemType === Sku_Type?.REGISTRATION) {
                if (items?.isWaivedOff === true) {
                  let objCalculatePercentage: number = 100;

                  let discountInfo: any = {
                    isDiscountApplicable: contest?.discountInfo?.isDiscountApplicable,
                    discountType: DiscountType?.PERCENTAGE,
                    discount: Number(truncateToDecimals(Number(objCalculatePercentage), 4)),
                    discountRule: {
                      applicableType: DISCOUNT_APPLICABLE_TYPE?.SKU,
                      applicableToId: contest?.itemId,
                      applicableTo: contest?.itemName,
                      discountType: DiscountType?.PERCENTAGE,
                      discountValue: Number(truncateToDecimals(Number(objCalculatePercentage), 4)),
                      priority: 1
                    }
                  }
                  items.serviceWiseAmount = 0;
                  items.discountInfo = discountInfo;
                }
                else {
                  let objCalculatePercentage: number = Number(Number(val) / (Number(truncateToDecimals(Number(contest?.unitPrice), 2)) + Number(truncateToDecimals(Number(contest?.taxAmount), 2)))) * Number(100);
                  if (objCalculatePercentage > 100) {
                    objCalculatePercentage = 100;
                  }
                  let discountInfo: any = {
                    isDiscountApplicable: contest?.discountInfo?.isDiscountApplicable,
                    discountType: DiscountType?.PERCENTAGE,
                    discount: Number(truncateToDecimals(Number(objCalculatePercentage), 10)),
                    discountRule: {
                      applicableType: DISCOUNT_APPLICABLE_TYPE?.SKU,
                      applicableToId: contest?.itemId,
                      applicableTo: contest?.itemName,
                      discountType: DiscountType?.PERCENTAGE,
                      discountValue: Number(truncateToDecimals(Number(objCalculatePercentage), 10)),
                      priority: 1
                    }
                  }
                  items.serviceWiseAmount = contest.serviceWiseAmount;
                  items.discountInfo = discountInfo;
                }
              }
              else {
                let objCalculatePercentage: number = Number(Number(val) / Number(contest?.netValue)) * Number(100);
                if (objCalculatePercentage > 100) {
                  objCalculatePercentage = 100;
                }
                let discountInfo: any = {
                  isDiscountApplicable: contest?.discountInfo?.isDiscountApplicable,
                  discountType: DiscountType?.PERCENTAGE,
                  discount: Number(truncateToDecimals(Number(objCalculatePercentage), 10)),
                  discountRule: {
                    applicableType: DISCOUNT_APPLICABLE_TYPE?.SKU,
                    applicableToId: contest?.itemId,
                    applicableTo: contest?.itemName,
                    discountType: DiscountType?.PERCENTAGE,
                    discountValue: Number(truncateToDecimals(Number(objCalculatePercentage), 10)),
                    priority: 1
                  }
                }
                items.serviceWiseAmount = contest.serviceWiseAmount;
                items.discountInfo = discountInfo;
              }
            }

          });
        }
      }
      else {
        tableItemData?.forEach((items: any) => {
          if (
            items?.itemId === contest?.itemId &&
            items?.rateCardInfo?.rateCardId === contest?.rateCardInfo?.rateCardId
          ) {
            if (items?.itemType === Sku_Type?.REGISTRATION) {
              if (items?.isWaivedOff === true) {
                let objCalculatePercentage = 100;

                let discountInfo: any = {
                  isDiscountApplicable: contest?.discountInfo?.isDiscountApplicable,
                  discountType: DiscountType?.PERCENTAGE,
                  discount: Number(truncateToDecimals(Number(objCalculatePercentage), 10)),
                  discountRule: {
                    applicableType: DISCOUNT_APPLICABLE_TYPE?.SKU,
                    applicableToId: contest?.itemId,
                    applicableTo: contest?.itemName,
                    discountType: DiscountType?.PERCENTAGE,
                    discountValue: Number(truncateToDecimals(Number(objCalculatePercentage), 10)),
                    priority: 1
                  }
                }
                items.serviceWiseAmount = items?.netValue;
                items.discountInfo = discountInfo;
              }
              else {

                let discountInfo: any = {
                  isDiscountApplicable: contest?.discountInfo?.isDiscountApplicable,
                  discountType: DiscountType?.PERCENTAGE,
                  discount: 0,
                  discountRule: {
                    applicableType: DISCOUNT_APPLICABLE_TYPE?.SKU,
                    applicableToId: contest?.itemId,
                    applicableTo: contest?.itemName,
                    discountType: DiscountType?.PERCENTAGE,
                    discountValue: 0,
                    priority: 1
                  }
                }
                items.serviceWiseAmount = 0;
                items.discountInfo = discountInfo;
              }
            }
            else {
              let discountInfo: any = {
                isDiscountApplicable: contest?.discountInfo?.isDiscountApplicable,
                discountType: DiscountType?.PERCENTAGE,
                discount: 0,
                discountRule: {
                  applicableType: DISCOUNT_APPLICABLE_TYPE?.SKU,
                  applicableToId: contest?.itemId,
                  applicableTo: contest?.itemName,
                  discountType: DiscountType?.PERCENTAGE,
                  discountValue: 0,
                  priority: 1
                }
              }
              items.serviceWiseAmount = 0;
              items.discountInfo = discountInfo;
            }
          }
        });
      }
    }
    else {
      tableItemData?.forEach((items: any) => {
        if (
          items?.itemId === contest?.itemId &&
          items?.rateCardInfo?.rateCardId === contest?.rateCardInfo?.rateCardId
        ) {
          if (items?.itemType === Sku_Type?.REGISTRATION) {
            if (items?.isWaivedOff === true) {
              let objCalculatePercentage = 100;

              let discountInfo: any = {
                isDiscountApplicable: contest?.discountInfo?.isDiscountApplicable,
                discountType: DiscountType?.PERCENTAGE,
                discount: Number(truncateToDecimals(Number(objCalculatePercentage), 10)),
                discountRule: {
                  applicableType: DISCOUNT_APPLICABLE_TYPE?.SKU,
                  applicableToId: contest?.itemId,
                  applicableTo: contest?.itemName,
                  discountType: DiscountType?.PERCENTAGE,
                  discountValue: Number(truncateToDecimals(Number(objCalculatePercentage), 10)),
                  priority: 1
                }
              }
              items.serviceWiseAmount = 0;
              items.discountInfo = discountInfo;
            }
            else {
              let objserviceWiseAmount = Number(Number(val) / Number(100)) * (Number(contest?.unitPrice) + Number(contest?.taxAmount));

              let discountInfo: any = {
                isDiscountApplicable: contest?.discountInfo?.isDiscountApplicable,
                discountType: DiscountType?.PERCENTAGE,
                discount: val,
                discountRule: {
                  applicableType: DISCOUNT_APPLICABLE_TYPE?.SKU,
                  applicableToId: contest?.itemId,
                  applicableTo: contest?.itemName,
                  discountType: DiscountType?.PERCENTAGE,
                  discountValue: val,
                  priority: 1
                }
              }
              items.serviceWiseAmount = Number(objserviceWiseAmount);
              items.discountInfo = discountInfo;
            }
          } else {
            let discountInfo: any = {
              isDiscountApplicable: contest?.discountInfo?.isDiscountApplicable,
              discountType: DiscountType?.PERCENTAGE,
              discount: 0,
              discountRule: {
                applicableType: DISCOUNT_APPLICABLE_TYPE?.SKU,
                applicableToId: contest?.itemId,
                applicableTo: contest?.itemName,
                discountType: DiscountType?.PERCENTAGE,
                discountValue: 0,
                priority: 1
              }
            }
            items.serviceWiseAmount = 0;
            items.discountInfo = discountInfo;
          }
        }
      });
    }
    ApiData.discountInfo.approverInfo = {};
    setDiscountApprover(() => { });
    setDiscretionaryDiscountApprovers(() => []);
    setTableItemData([...tableItemData]);
    setApiSchemaData(() => ApiData);
  }

  const updatingDiscountInPercentage = (e: any, contest: any, idx: any) => {

    let val = e.target.value
      .replace(/[^0-9.]/g, '')
      .replace(/(\..*?)\..*/g, '$1');
    val = val ? val : 0;
    // debugger;
    if (Number(val)) {
      if (Number(val) > 100) {
        setAlertMessage("value is exceeded then unit price");
        setAlertMessageStatus(true);
        setDiscretionaryDiscountApprovers(() => []);
        contest.serviceWiseAmount = 0;
        let discountInfo: any = {
          isDiscountApplicable: contest?.discountInfo?.isDiscountApplicable,
          discountType: DiscountType?.PERCENTAGE,
          discount: 0,
          discountRule: {
            applicableType: DISCOUNT_APPLICABLE_TYPE?.SKU,
            applicableToId: contest?.itemId,
            applicableTo: contest?.itemName,
            discountType: DiscountType?.PERCENTAGE,
            discountValue: 0,
            priority: 1
          }
        }

        contest.discountInfo = discountInfo;
        // return;

      } else {
        const isValid = /^-?\d+(\.\d{0,2})?$/.test(val);
        console.log(isValid);
        if (isValid) {
          tableItemData?.forEach((items: any) => {
            // debugger;
            if (
              items?.itemId === contest?.itemId &&
              items?.rateCardInfo?.rateCardId === contest?.rateCardInfo?.rateCardId
            ) {
              if (items?.itemType === Sku_Type?.REGISTRATION) {
                if (items?.isWaivedOff === true) {
                  let objCalculatePercentage = 100;

                  let discountInfo: any = {
                    isDiscountApplicable: contest?.discountInfo?.isDiscountApplicable,
                    discountType: DiscountType?.PERCENTAGE,
                    discount: Number(objCalculatePercentage?.toFixed(4)),
                    discountRule: {
                      applicableType: DISCOUNT_APPLICABLE_TYPE?.SKU,
                      applicableToId: contest?.itemId,
                      applicableTo: contest?.itemName,
                      discountType: DiscountType?.PERCENTAGE,
                      discountValue: Number(objCalculatePercentage?.toFixed(4)),
                      priority: 1
                    }
                  }
                  items.serviceWiseAmount = 0;
                  items.discountInfo = discountInfo;
                }
                else {
                  let objserviceWiseAmount = Number(Number(val) / Number(100)) * (Number(contest?.unitPrice) + Number(contest?.taxAmount));

                  let discountInfo: any = {
                    isDiscountApplicable: contest?.discountInfo?.isDiscountApplicable,
                    discountType: DiscountType?.PERCENTAGE,
                    discount: val,
                    discountRule: {
                      applicableType: DISCOUNT_APPLICABLE_TYPE?.SKU,
                      applicableToId: contest?.itemId,
                      applicableTo: contest?.itemName,
                      discountType: DiscountType?.PERCENTAGE,
                      discountValue: val,
                      priority: 1
                    }
                  }
                  items.serviceWiseAmount = Number(truncateToDecimals(Number(objserviceWiseAmount), 2));
                  items.discountInfo = discountInfo;
                }
              }
              else {
                // debugger;
                let objserviceWiseAmount = Number(Number(val) / Number(100)) * (Number(contest?.netValue));

                let discountInfo: any = {
                  isDiscountApplicable: contest?.discountInfo?.isDiscountApplicable,
                  discountType: DiscountType?.PERCENTAGE,
                  discount: val,
                  discountRule: {
                    applicableType: DISCOUNT_APPLICABLE_TYPE?.SKU,
                    applicableToId: contest?.itemId,
                    applicableTo: contest?.itemName,
                    discountType: DiscountType?.PERCENTAGE,
                    discountValue: val,
                    priority: 1
                  }
                }
                items.serviceWiseAmount = Number(truncateToDecimals(Number(objserviceWiseAmount), 2));
                items.discountInfo = discountInfo;
              }
            }
          });
        }
      }
    } else {
      tableItemData?.forEach((items: any) => {
        if (
          items?.itemId === contest?.itemId &&
          items?.rateCardInfo?.rateCardId === contest?.rateCardInfo?.rateCardId
        ) {
          if (items?.itemType === Sku_Type?.REGISTRATION) {
            if (items?.isWaivedOff === true) {
              let objCalculatePercentage = 100;

              let discountInfo: any = {
                isDiscountApplicable: contest?.discountInfo?.isDiscountApplicable,
                discountType: DiscountType?.PERCENTAGE,
                discount: Number(objCalculatePercentage),
                discountRule: {
                  applicableType: DISCOUNT_APPLICABLE_TYPE?.SKU,
                  applicableToId: contest?.itemId,
                  applicableTo: contest?.itemName,
                  discountType: DiscountType?.PERCENTAGE,
                  discountValue: Number(objCalculatePercentage),
                  priority: 1
                }
              }
              items.serviceWiseAmount = 0;
              items.discountInfo = discountInfo;
            }
            else {
              let objserviceWiseAmount = Number(Number(val) / Number(100)) * (Number(contest?.netValue));

              let discountInfo: any = {
                isDiscountApplicable: contest?.discountInfo?.isDiscountApplicable,
                discountType: DiscountType?.PERCENTAGE,
                discount: val,
                discountRule: {
                  applicableType: DISCOUNT_APPLICABLE_TYPE?.SKU,
                  applicableToId: contest?.itemId,
                  applicableTo: contest?.itemName,
                  discountType: DiscountType?.PERCENTAGE,
                  discountValue: val,
                  priority: 1
                }
              }
              items.serviceWiseAmount = items.serviceWiseAmount = Number(truncateToDecimals(Number(objserviceWiseAmount), 2));;
              items.discountInfo = discountInfo;
            }
          } else {
            let discountInfo: any = {
              isDiscountApplicable: contest?.discountInfo?.isDiscountApplicable,
              discountType: DiscountType?.PERCENTAGE,
              discount: 0,
              discountRule: {
                applicableType: DISCOUNT_APPLICABLE_TYPE?.SKU,
                applicableToId: contest?.itemId,
                applicableTo: contest?.itemName,
                discountType: DiscountType?.PERCENTAGE,
                discountValue: 0,
                priority: 1
              }
            }
            items.serviceWiseAmount = 0;
            items.discountInfo = discountInfo;
          }
        }
      });
    }
    ApiData.discountInfo.approverInfo = {};
    setDiscountApprover(() => { });
    setDiscretionaryDiscountApprovers(() => []);
    setTableItemData([...tableItemData]);
    setApiSchemaData(() => ApiData);
  }

  const settingTotalAmount = (e: any, contest: any, idx: any) => {
    if (e.target.value > 1000000) {
      setAlertMessage("max value exceeded");
      setAlertMessageStatus(true);
      return;
    }
    const isValid = /^-?\d+(\.\d{0,2})?$/.test(e.target.value);
    if (!isValid) {
      return;
    }
    setPriceOfItemForCustom(e.target.value);

    if (e.target.value < 0) {
      e.target.value = 0;
    } else {
      tableItemData?.forEach((items: any) => {
        // debugger;
        if (
          items?.itemId === contest?.itemId &&
          items?.rateCardInfo?.rateCardId === contest?.rateCardInfo?.rateCardId
        ) {
          // debugger;
          if (items?.discountInfo?.discountType == DiscountType?.PERCENTAGE) {
            items.unitPrice = Number(e.target.value)
              ? Number(e.target.value)
              : 0;
            items.price = Number(items?.quantity) * Number(items?.unitPrice);
            items.priceAfterDiscount =
              Number(items?.unitPrice) * Number(items?.quantity) -
              Number(items?.unitPrice) *
              Number(items?.quantity) *
              Number(
                items?.discountInfo?.discount
                  ? items?.discountInfo?.discount / 100
                  : 0
              );
            items.priceAfterDiscount = Number(items?.priceAfterDiscount);
            items.serviceWiseAmount = 0;
            if (items?.discountInfo?.discountInfo?.discountValue) {
              items.discountInfo.discountInfo.discountValue = 0;
            }
            if (items?.discountInfo?.discountRule) {
              items.discountInfo.discount = 0;
              items.discountInfo.discountRule.discountValue = 0;
            }

          } else if (items?.discountInfo?.discountType == DiscountType.RUPEE) {
            items.unitPrice = Number(e.target.value)
              ? Number(e.target.value)
              : 0;
            items.price = Number(items?.quantity) * Number(items?.unitPrice);

            items.priceAfterDiscount =
              Number(items?.unitPrice) * Number(items?.quantity) -
              (items?.discountInfo?.discount
                ? items?.discountInfo?.discount
                : 0);
            items.priceAfterDiscount = Number(items.priceAfterDiscount);
            items.serviceWiseAmount = 0;
            if (items?.discountInfo?.discountInfo?.discountValue) {
              items.discountInfo.discountInfo.discountValue = 0;
            }
            if (items?.discountInfo?.discount) {
              items.discountInfo.discount = 0;
              items.discountInfo.discountRule.discountValue = 0;
            }
          } else {
            items.unitPrice = Number(e.target.value)
              ? Number(e.target.value)
              : 0;
            items.price = Number(items?.quantity) * Number(items?.unitPrice);
            items.netValue = Number(items?.quantity) * Number(items?.unitPrice);
            items.serviceWiseAmount = 0;
            if (items?.discountInfo?.discountInfo?.discountValue) {
              items.discountInfo.discountInfo.discountValue = 0;
            }
            if (items?.discountInfo?.discount) {
              items.discountInfo.discount = 0;
              items.discountInfo.discountRule.discountValue = 0;
            }
            items.serviceWiseAmount = 0;
          }
          return Number(items?.maxCustomPrice);
        }
      });

      setTableItemData([...tableItemData]);
    }
    setDiscretionaryDiscountApprovers(() => []);
  };

  useEffect(() => {
    const disable = tableItemData?.filter((item: any) => {
      if (item?.isIncrementAllowed && item?.isDecrementAllowed) {
        return;
      }
      if (
        item?.isIncrementAllowed &&
        item?.minimumUnitPrice > item?.unitPrice
      ) {
        return item;
      } else if (
        item?.isDecrementAllowed &&
        item?.maximumUnitPrice < item?.unitPrice
      ) {
        return item;
      } else if (
        item?.itemType === Sku_Type?.CONSULTATION &&
        item?.baseUnitPrice > item?.unitPrice
      ) {
        return item;
      }
    });
    if (disable?.length > 0) {
      setActionDisabled ? setActionDisabled(true) : null;
    } else {
      setActionDisabled ? setActionDisabled(false) : null;
    }

  }, [tableItemData]);

  useEffect(() => {
    setCheckOutButtonDisbale(() => false);
  }, [mappedItems?.length]);

  // console.log(mappedItems, "mappedItemsmappedItemsmappedItemsmappedItemsmappedItems");

  useEffect(() => {
    tableItemData?.map((objItems: any) => {
      objItems.serviceWiseAmount = 0;
    });
  }, [serviceWiseDiscount])

  const showSlider = (contest: any) => {
    setShow(true);
    setSliderInclusions(contest);
  };

  const showTrackApprovalsSlider = async (e: any) => {
    const getApprovalsList = await ordersService
      .getApprovalLog(ApiData?.orderId)
      .then((res) => {
        setApprovalListOrders(res?.data?.approvalList); //changeLog
      });
    setShowApprovalsSlider(true);
  };
  const showRetailPackageSlider = (contest: any) => {
    setRetailPackageSlider(true);
    setRetailPackageInclusion(contest);
    // console.log(contest, "showRetailPackageSlider");
  };
  const showScmPackageSlider = (contest: any) => {
    setScmPackageSlider(true);
    setScmPackageInclusion(contest);
  };
  const showParameterSlider = (contest: any) => {
    setParameterSlider(true);
    setSelectedParameters(contest);
  };
  const showCustomSlider = (contest: any) => {
    setCustomShow(true);
    setCustomAttributes(contest);
  };

  const facilityChangeHandler = (contest: any) => {
    // console.log(contest, "facilityChangeHandler");
    setFacilityChangeSlider(() => true);
    setFacilityChange(() => contest);
  };

  const addHomeCollectionForIdDose = (e: any, contest: any) => {
    const tempTableItemData = [...tableItemData];
    tempTableItemData?.map((items: any) => {
      if (
        items.itemId == contest.itemId &&
        items.rateCardInfo.rateCardId === contest.rateCardInfo.rateCardId
      ) {
        if (e.target.checked === true) {
          items.collectSampleFromHome = true;
        } else if (e.target.checked === false) {
          items.collectSampleFromHome = false;
        }
      }
    });
    setTableItemData(tempTableItemData);
  };

  const PrintAllPackages = () => {
    window.open(`/print/printAllPackagesRetail?orderId=${ApiData?.orderId}`),
      router.replace({
        query: `orderId=${ApiData?.orderId}`,
      });
  };

  const getRetailValueTransferredPackage = (e: any, contest: any) => {
    let tempTableItemData = [...mappedItems];
    let isSelected = false;

    tempTableItemData?.forEach((item: any) => {
      if (
        item?.itemId === contest?.itemId &&
        item?.rateCardInfo?.rateCardId === contest?.rateCardInfo?.rateCardId
      ) {
        // console.log(item?.itemId, contest?.itemId, "contest?.itemId")
        delete item.valueTransfer;
        if (e.target.checked) {
          item.valueTransfer = ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED;
          isSelected = true;
        }
      }
    });

    setMappedItems(tempTableItemData);
    setItemSelectedForValueTransfer(() =>
      tempTableItemData?.some(
        (valueTransReq: any) =>
          valueTransReq?.valueTransfer ===
          ValueTransferItemStatus?.VALUE_TRANSFER_REQUESTED
      )
    );
  };

  // console.log(mappedItems, "mappedItems")

  // useEffect(() => {
  //   console.log("clling in use Effect");
  //   console.log(tableItemData, "table item data for check");
  //   const cancelledItems = tableItemData?.filter(
  //     (item: any) =>
  //       (item.status === LineItemStatus.CANCELLED ||
  //         item.status === LineItemStatus.CANCEL_REQUESTED) &&
  //       ApiData?.status !== MedexOrderStatus.CANCELLED_WITH_VALUE_TRANSFER
  //   );
  //   console.log(cancelledItems, "cancelledItems for value transfer");
  //   setHideValueTransfer(cancelledItems.length > 0);
  // }, [tableItemData, cancelledItems]);

  // Use useEffect to set loading to true after the rendering of the loop

  return (
    <>
      <div className="flex flex-col border rounded-md p-2">
        {ApiData.status === MedexOrderStatus.CANCELLATION_IN_PROGRESS ||
          ApiData.status === MedexOrderStatus.EMI_APPROVAL_IN_PROGRESS ||
          ApiData.status === MedexOrderStatus.DISCOUNT_PENDING ||
          ApiData.status === MedexOrderStatus.VALUE_TRANSFER_APPROVAL_PENDING ||
          ApiData?.postBillDiscount?.discountStatus === DiscountStatus.pending ? (
          <div className="px-1 pb-2 flex justify-end">
            <button
              onClick={(e) => showTrackApprovalsSlider(e)}
              className="underline text-blue-800 mr-2 cursor-pointer"
            >
              Track Approval
            </button>
          </div>
        ) : null}

        <div className="overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div className="align-middle inline-block min-w-full sm:px-6 lg:px-8">
            <div className="shadow overflow-hidden border-b border-gray-200 ">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-300">
                  <tr>
                    <th
                      scope="col"
                      className="px-4 py-3 text-left text-xs font-medium  tracking-wider"
                    >
                      S. NO
                    </th>
                    {ApiData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? null : (
                      <th
                        scope="col"
                        className="px-2 flex py-3 mt-4 text-left text-xs font-medium  tracking-wider"
                      >
                        ITEM DETAILS
                        {(ApiData?.status === MedexOrderStatus?.CLOSED || ApiData?.status === MedexOrderStatus?.PARTIALLY_CANCELLED) &&
                          tableItemData?.some(
                            (items: any) =>
                              items?.itemType === Sku_Type?.PACKAGE ||
                              items?.itemType === Sku_Type?.PROHEALTH_PACKAGE
                          ) ? (
                          <span className="flex">
                            <div
                              className="relative before:z-10 before:absolute before:left-4/5 before:-top-2 before:w-max before:max-w-xs before:-translate-x-4/5 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/4 after:-top-3 after:h-0 after:w-0 after:-translate-x-4/5 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                              data-tip="All Inclusions"
                            >
                              <Printer
                                onClick={() => PrintAllPackages()}
                              ></Printer>
                            </div>
                          </span>
                        ) : null}
                      </th>
                    )}

                    {ApiData?.orderType === MedexOrderType.RETAIL ? (
                      <th
                        scope="col"
                        className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                      >
                        RATE CARD
                      </th>
                    ) : null}
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                    >
                      ITEM STATUS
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
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                    >
                      HOME COLLECTION
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                    >
                      GROSS VALUE
                    </th>
                    {isDiscountEnabled && serviceWiseDiscount?.serviceWiseType === DISCOUNT_TYPES?.SERVICE_WISE && (serviceWiseDiscount?.discountMode?.toString()?.toUpperCase() === DiscountType?.RUPEE || serviceWiseDiscount?.discountMode?.toString()?.toUpperCase() === DiscountType?.PERCENTAGE) ? (
                      <th
                        scope="col"
                        className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                      >
                        DISCOUNT(&#8377;)
                      </th>
                    ) : null}
                    {isDiscountEnabled ? (
                      <th
                        scope="col"
                        className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                      >
                        DISCOUNT(%)
                      </th>
                    ) : null}


                    {isDiscountEnabled ? (
                      <th
                        scope="col"
                        className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                      >
                        DISCOUNTED GROSS VALUE
                      </th>
                    ) : null}

                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                    >
                      TAX AMOUNT
                    </th>

                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                    >
                      NET VALUE
                    </th>
                    {(ApiData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT &&
                      ApiData?.status === MedexOrderStatus.OPEN) ||
                      (ApiData?.orderType ===
                        MedexOrderType.CORPORATE_AGREEMENT &&
                        ApiData?.status === MedexOrderStatus.NEW) ? (
                      <th
                        scope="col"
                        className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                      >
                        TO PAY
                      </th>
                    ) : null}

                    {isEditable && (
                      <th
                        colSpan={2}
                        scope="col"
                        className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                      >
                        ACTIONS
                      </th>
                    )}
                    <th></th>
                    {(ApiData?.status === MedexOrderStatus.CLOSED || ApiData?.status === MedexOrderStatus?.PARTIALLY_CANCELLED ||
                      ApiData?.status ===
                      MedexOrderStatus.CANCELLED_WITH_VALUE_TRANSFER ||
                      ApiData?.status ===
                      MedexOrderStatus.VALUE_TRANSFER_APPROVAL_PENDING) &&
                      !hidecancel &&
                      !hideValueTransfer &&
                      !ApiData?.postBillDiscount?.discountInfo?.discountValue &&
                      (!ApiData?.valueTransferedOrderCount ||
                        ApiData?.valueTransferedOrderCount < 2) ? (
                      <th
                        colSpan={1}
                        scope="col"
                        className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                      >
                        Value Transfer
                      </th>
                    ) : null}
                  </tr>
                </thead>
                <tbody className="bg-gray-100 divide-y divide-gray-200">
                  {mappedItems?.length > 0 ? (
                    mappedItems?.map((contest: any, idx: any) => {

                      return (
                        <tr key={idx}>
                          <td className=" px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {idx + 1}
                          </td>

                          {ApiData?.orderType === MedexOrderType.RETAIL ? (
                            <td className="px-2 py-4 whitespace-nowrap w-96 break-words text-sm text-gray-500">
                              {contest?.consumptionItems?.length ? (
                                <a
                                  onClick={(e) => {
                                    showScmPackageSlider(contest);
                                  }}
                                  className="underline text-grey-700 mt-2 mr-2 cursor-pointer capitalize"
                                >
                                  {contest?.itemName}
                                </a>
                              ) : contest?.inclusions?.length ? (
                                <a
                                  onClick={(e) => {
                                    showRetailPackageSlider(contest),
                                      localStorage.setItem(
                                        "retailPackageItemId",
                                        contest?.itemId
                                      ),
                                      setRetailPackageItemId(contest?.itemId);
                                  }}
                                  className="underline text-grey-700 mt-2 mr-2 cursor-pointer capitalize"
                                >
                                  {contest?.itemName}
                                </a>
                              ) : contest?.parameters?.length > 0 ||
                                contest?.attachementInfo?.length > 0 ? (
                                <a
                                  onClick={(e) => {
                                    showParameterSlider(contest),
                                      localStorage.setItem(
                                        "retailPackageItemId",
                                        contest?.itemId
                                      ),
                                      setRetailPackageItemId(contest?.itemId);
                                  }}
                                  className="underline text-grey-700 mt-2 mr-2 cursor-pointer capitalize"
                                >
                                  {contest?.itemName}
                                </a>
                              ) : (
                                contest?.itemName
                              )}
                              <br />
                              {contest?.itemType === Sku_Type?.PACKAGE ||
                                contest?.itemType ===
                                Sku_Type?.PROHEALTH_PACKAGE ? (
                                <a
                                  title="Transfer Facility"
                                  onClick={() => facilityChangeHandler(contest)}
                                  className="underline text-grey-700 mt-2 mr-2 cursor-pointer capitalize"
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="32"
                                    height="24"
                                    enable-background="new 0 0 32 24"
                                    id="transfer"
                                  >
                                    <path
                                      fill="#4e4e50"
                                      d="M32 20H7.992v4L0 18l7.992-6v4H32zM0 8h24v4l8-6-8-6v4H0z"
                                    ></path>
                                  </svg>
                                </a>
                              ) : null}
                            </td>
                          ) : null}
                          {ApiData?.orderType === MedexOrderType.RETAIL ? (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                              {contest?.rateCardInfo?.rateCardName}
                            </td>
                          ) : null}

                          {ApiData?.status !== MedexOrderStatus.NEW &&
                            ApiData?.status !== MedexOrderStatus.OPEN ? (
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
                          ) : (
                            <p className="text-left pl-4"> -- </p>
                          )}

                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {(ApiData.status === MedexOrderStatus.NEW ||
                              ApiData.status === MedexOrderStatus.OPEN) &&
                              contest?.itemType === Sku_Type?.CONSULTATION ? (
                              <div>
                                <input
                                  type="number"
                                  // defaultValue={0}
                                  value={contest?.unitPrice}
                                  disabled={
                                    (ApiData?.discountInfo?.discountStatus ===
                                      DiscountStatus?.approved &&
                                      ApiData.status === MedexOrderStatus.OPEN) || (discountApprover && Object.keys(discountApprover).length > 0)
                                      ? true
                                      : false
                                  }
                                  className="w-24 py-1 px-2 rounded-lg"
                                  onChange={(e) => {
                                    settingTotalAmount(e, contest, idx);
                                  }}
                                />
                                {contest?.baseUnitPrice > contest?.unitPrice ? (
                                  <p className="text-xs py-1 text-red-600">
                                    enter price above {contest?.baseUnitPrice}
                                  </p>
                                ) : null}
                              </div>
                            ) : contest?.isIncrementAllowed === true ||
                              (contest?.isDecrementAllowed === true &&
                                (ApiData.status === MedexOrderStatus.NEW ||
                                  ApiData.status === MedexOrderStatus.OPEN)) ? (
                              <div>
                                <input
                                  type="number"
                                  // defaultValue={0}
                                  value={contest?.unitPrice}
                                  disabled={
                                    (ApiData?.orderType ===
                                      MedexOrderType?.CUSTOM &&
                                      ApiData?.status ==
                                      MedexOrderStatus.OPEN) ||
                                      (ApiData?.discountInfo?.discountStatus ===
                                        DiscountStatus?.approved &&
                                        ApiData.status === MedexOrderStatus.OPEN
                                        ? true
                                        : false) || (discountApprover && Object.keys(discountApprover).length > 0)
                                      ? true
                                      : !isEditable
                                  }
                                  className="w-24 py-1 px-2 rounded-lg"
                                  onChange={(e) => {
                                    settingTotalAmount(e, contest, idx);
                                  }}
                                />
                                {contest?.isIncrementAllowed === true &&
                                  contest?.isDecrementAllowed ===
                                  true ? null : contest?.isIncrementAllowed ===
                                    true &&
                                    contest?.minimumUnitPrice >
                                    contest?.unitPrice ? (
                                  <p className="text-xs py-1 text-red-600">
                                    enter price above{" "}
                                    {contest?.minimumUnitPrice}
                                  </p>
                                ) : contest?.isDecrementAllowed === true &&
                                  contest?.maximumUnitPrice <
                                  contest?.unitPrice ? (
                                  <p className="text-xs py-1 text-red-600">
                                    enter price below{" "}
                                    {contest?.maximumUnitPrice}
                                  </p>
                                ) : null}
                              </div>
                            ) : contest?.item?.itemPrice ? (
                              Number(contest?.item?.itemPrice).toFixed(2)
                            ) : (
                              Number(contest?.unitPrice).toFixed(2)
                            )}
                          </td>
                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contest?.itemType !== Sku_Type.SCM_PACKAGE
                              ? isEditable &&
                              !contest?.careProviderInfo?.careProviderId && (
                                <button
                                  type="button"
                                  disabled={
                                    (ApiData?.orderType ===
                                      MedexOrderType?.CUSTOM &&
                                      ApiData?.status ==
                                      MedexOrderStatus.OPEN) ||
                                      contest?.itemType ===
                                      Sku_Type.REGISTRATION ||
                                      contest?.itemType === Sku_Type.SCM_PACKAGE || (discountApprover && Object?.keys(discountApprover).length > 0)
                                      ? true
                                      : false
                                  }
                                  onClick={() => quantityDecrementhanler(idx)}
                                  className={`${contest?.itemType !== "Registration"
                                    ? "inline-flex items-center mx-2 px-1.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-primary-300 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                                    : " pointer-events-none  inline-flex items-center mx-2 px-1.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-gray-300 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                                    }`}
                                >
                                  -
                                </button>
                              )
                              : null}

                            {tableItemData?.[idx]?.quantity}

                            {contest?.itemType !== Sku_Type.SCM_PACKAGE
                              ? isEditable &&
                              !contest?.careProviderInfo?.careProviderId && (
                                <button
                                  type="button"
                                  disabled={
                                    (ApiData?.orderType ===
                                      MedexOrderType?.CUSTOM &&
                                      ApiData?.status ==
                                      MedexOrderStatus.OPEN) ||
                                      contest?.itemType ===
                                      Sku_Type.REGISTRATION || (discountApprover && Object?.keys(discountApprover).length > 0)
                                      ? true
                                      : false
                                  }
                                  onClick={() =>
                                    quantityIncrementhanler(
                                      idx,
                                      contest?.itemId
                                    )
                                  }
                                  // className="inline-flex items-center mx-2 px-1.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-primary-300 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                                  className={`${contest?.itemType !== "Registration"
                                    ? "inline-flex items-center mx-2 px-1.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-primary-300 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                                    : " pointer-events-none  inline-flex items-center mx-2 px-1.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-gray-300 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                                    }`}
                                >
                                  +
                                </button>
                              )
                              : null}
                          </td>
                          {contest?.isHomeCollectionApplicable ? (
                            <td className=" py-4 whitespace-nowrap text-left text-sm text-gray-500">
                              <input
                                onChange={(e) =>
                                  addHomeCollectionForIdDose(e, contest)
                                }
                                type="checkbox"
                                disabled={
                                  !contest?.isHomeCollectionApplicable ||
                                  !(
                                    ApiData.status == MedexOrderStatus.OPEN ||
                                    ApiData.status == MedexOrderStatus.NEW ||
                                    ApiData.status ===
                                    MedexOrderStatus.SELFCREDIT
                                  )
                                }
                                defaultChecked={contest?.collectSampleFromHome}
                                className="w-4 h-4 text-blue-600 ml-4 rounded border-gray-300 focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                              />
                            </td>
                          ) : contest?.inclusions?.length ? (
                            <td className="pl-4 text-left">
                              <a
                                onClick={(e) =>
                                  showRetailPackageSlider(contest)
                                }
                                className=" text-grey-700 mt-2 mr-2 cursor-pointer capitalize"
                              >
                                --
                              </a>
                            </td>
                          ) : (
                            <td className="pl-4 text-left">--</td>
                          )}
                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {
                              truncateToDecimals(Number(contest?.unitPrice *
                                tableItemData?.[idx]?.quantity), 2)
                            }

                          </td>

                          {
                            serviceWiseDiscount?.serviceWiseType === DISCOUNT_TYPES?.SERVICE_WISE && serviceWiseDiscount?.discountMode?.toString()?.toUpperCase() === DiscountType?.RUPEE ? <>
                              <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                {(
                                  contest?.discountInfo?.isDiscountApplicable === true ||
                                  (contest?.discountInfo?.discount > 0 && contest?.discountInfo?.discountType)
                                ) ? (
                                  <div className="flex">
                                    <input
                                      type="text"
                                      pattern="^\d*\.?\d*$"
                                      value={contest?.serviceWiseAmount}
                                      disabled={
                                        (ApiData?.orderType === MedexOrderType?.CUSTOM &&
                                          ApiData?.status == MedexOrderStatus.OPEN) ||
                                          (ApiData?.discountInfo?.discountStatus === DiscountStatus?.approved &&
                                            ApiData.status === MedexOrderStatus.OPEN)
                                          ? true
                                          : false
                                            || (discountApprover && Object.keys(discountApprover).length > 0)
                                            ? true
                                            : !isEditable
                                      }
                                      className="w-24 py-1 px-2 rounded-lg"
                                      onChange={(e) => updatingDiscountInRupees(e, contest, idx)}
                                    />
                                  </div>
                                ) : (
                                  "Not Applicable"
                                )}

                              </td>
                            </> : <>
                              {
                                serviceWiseDiscount?.serviceWiseType === DISCOUNT_TYPES?.SERVICE_WISE ?
                                  <>
                                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                      {contest?.discountInfo?.isDiscountApplicable ||
                                        (contest?.discountInfo?.discount > 0 &&
                                          contest?.discountInfo?.discountType) ? (
                                        <div className="flex">
                                          <p>
                                            {truncateToDecimals(Number(contest?.serviceWiseAmount ? contest?.serviceWiseAmount : 0), 2)}{"₹"}
                                          </p>
                                        </div>
                                      ) : (
                                        "Not Applicable"
                                      )}
                                    </td>
                                  </> : null
                              }
                            </>
                          }
                          {
                            serviceWiseDiscount?.serviceWiseType === DISCOUNT_TYPES?.SERVICE_WISE && serviceWiseDiscount?.discountMode?.toString()?.toUpperCase() === DiscountType?.PERCENTAGE ?
                              <>
                                <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {contest?.discountInfo?.isDiscountApplicable ||
                                    (contest?.discountInfo?.discount > 0 &&
                                      contest?.discountInfo?.discountType) ? (
                                    <div className="flex">
                                      <input
                                        type="text"
                                        value={contest?.discountInfo?.discount}
                                        disabled={
                                          (ApiData?.orderType ===
                                            MedexOrderType?.CUSTOM &&
                                            ApiData?.status ==
                                            MedexOrderStatus.OPEN) ||
                                            (ApiData?.discountInfo?.discountStatus ===
                                              DiscountStatus?.approved &&
                                              ApiData.status === MedexOrderStatus.OPEN
                                              ? true
                                              : false) || (discountApprover && Object.keys(discountApprover).length > 0)
                                            ? true
                                            : !isEditable
                                        }
                                        className="w-24 py-1 px-2 rounded-lg"
                                        onChange={(e) => {
                                          updatingDiscountInPercentage(e, contest, idx);
                                        }}
                                      />
                                    </div>
                                  ) : (
                                    "Not Applicable"
                                  )}
                                </td>
                              </> : <>
                                <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {contest?.discountInfo?.isDiscountApplicable ||
                                    (contest?.discountInfo?.discount > 0 &&
                                      contest?.discountInfo?.discountType) ? (
                                    <div className="flex">
                                      <p>
                                        {Number(contest?.discountInfo?.discount) ? truncateToDecimals(Number(contest?.discountInfo?.discount ? contest?.discountInfo?.discount : 0), 2) : 0}
                                        {contest?.discountInfo?.discountType ===
                                          DiscountType.PERCENTAGE
                                          ? "%"
                                          : contest?.discountInfo?.discountType ===
                                            DiscountType.RUPEE ? "₹" : ""}
                                      </p>
                                    </div>
                                  ) : (
                                    "Not Applicable"
                                  )}
                                </td>
                              </>
                          }

                          {!isDiscountEnabled ? null : ApiData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? null : (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                              {
                                contest?.discountInfo?.isDiscountApplicable ||
                                  (contest?.discountInfo?.discount > 0 &&
                                    contest?.discountInfo?.discountType)
                                  ?
                                  contest?.priceAfterDiscount >= 0
                                    ? truncateToDecimals(Number(contest?.priceAfterDiscount), 2)
                                    : truncateToDecimals(Number(contest?.price), 2)
                                  : "Not Applicable"}
                            </td>
                          )}

                          <td className="px-2  whitespace-nowrap text-sm mt-4 text-gray-500 flex">
                            {
                              truncateToDecimals(Number(contest?.taxAfterDiscount), 2)
                            }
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

                          {
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                              {
                                isFloat(Number(contest?.totalAfterDiscount))
                                  ? Number(contest?.totalAfterDiscount?.toFixed(2))
                                  : Number(contest?.totalAfterDiscount) + ".00"
                              }
                            </td>
                          }

                          {isEditable ||
                            contest?.itemType === Sku_Type.REGISTRATION ? (
                            <td
                              className="px-2 py-3 whitespace-nowrap  text-sm text-gray-600 "
                              colSpan={3}
                            >
                              {isEditable &&
                                ApiData?.orderType === MedexOrderType?.CUSTOM &&
                                ApiData?.status ==
                                MedexOrderStatus.OPEN ? null : (ApiData?.status ===
                                  MedexOrderStatus.OPEN &&
                                  contest?.itemType !==
                                  Sku_Type.REGISTRATION) ||
                                  (ApiData?.status === MedexOrderStatus.NEW &&
                                    contest?.itemType !==
                                    Sku_Type.REGISTRATION) ? (
                                <button
                                  onClick={(e) =>
                                    deleteItems(
                                      contest?.item?.itemId
                                        ? contest?.item?.itemId
                                        : contest?.itemId,
                                      e,
                                      contest?.rateCardInfo?.rateCardId
                                    )
                                  }
                                  style={{
                                    pointerEvents: "initial",
                                  }}
                                >
                                  <div className="space-x-3 space-y-3">
                                    <div
                                      className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                                      data-tip="Delete"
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
                                    </div>
                                  </div>
                                </button>
                              ) : contest?.itemType === Sku_Type.REGISTRATION &&
                                isWaiveOffEnabled !== true ? null : (
                                <div>
                                  <input
                                    className="form-check-input appearance-none h-4 w-4 border border-gray-300 rounded-sm bg-white checked:bg-blue-600 checked:border-blue-600 focus:outline-none transition duration-200 mt-1 align-top bg-no-repeat bg-center bg-contain float-left mr-2 cursor-pointer"
                                    type="checkbox"
                                    disabled={!isEditable || (discountApprover && Object.keys(discountApprover).length > 0)}
                                    onChange={(e) =>
                                      waveOffRegistrationFee(
                                        e.target.checked,
                                        contest,
                                        idx
                                      )
                                    }
                                    defaultChecked={
                                      contest?.isWaivedOff
                                        ? true
                                        : false
                                    } //contest?.isWaivedOff
                                  ></input>
                                </div>
                              )}
                            </td>
                          ) : null}

                          {contest?.itemType === Sku_Type.REGISTRATION ? (
                            <td></td>
                          ) : hidecancel === true ? (
                            ApiData?.status === MedexOrderStatus.PENDING ||
                              ApiData?.status === MedexOrderStatus.CLOSED || ApiData?.status === MedexOrderStatus?.PARTIALLY_CANCELLED ||
                              ApiData?.status === MedexOrderStatus.SELFCREDIT ||
                              ApiData?.status ===
                              MedexOrderStatus.CANCELLATION_IN_PROGRESS ? (
                              ApiData?.lineItems?.some(
                                (items: any) => items.itemId === contest?.itemId
                                // &&
                                // items.status === LineItemStatus.CANCEL_REQUESTED
                              ) &&
                                // hidecancel === false &&
                                contest?.cancelRequestRaised === true ? (
                                <td className="ml-2 ">
                                  <input
                                    type="checkbox"
                                    disabled={
                                      contest?.cancelRequestRaised &&
                                      contest?.status ===
                                      LineItemStatus.CANCELLED
                                      // &&
                                      // (ApiData?.status ===
                                      //   MedexOrderStatus?.CANCELLATION_IN_PROGRESS ||
                                      //   ApiData?.status ===
                                      //   MedexOrderStatus?.CLOSED ||
                                      //   ApiData?.status ===
                                      //   MedexOrderStatus?.CANCELLED)
                                      // || contest?.status === LineItemStatus.CREATED
                                    }
                                    // checked={
                                    //   contest?.status !== LineItemStatus.CREATED
                                    //     ? true
                                    //     : false
                                    // }
                                    // className="disabled: bg-gray-100 border-gray-100"
                                    onClick={(e) =>
                                      checkBoxHandler(e, contest, idx)
                                    }
                                  />
                                </td>
                              ) : (
                                <td className="ml-2">
                                  <input
                                    type="checkbox"
                                    checked={
                                      cancelledItems?.filter(
                                        (cancelled: any) =>
                                          cancelled?.itemId === contest?.itemId
                                      )?.cancelRequestRaised
                                    }
                                    onClick={(e) =>
                                      checkBoxHandler(e, contest, idx)
                                    }
                                  />
                                </td>
                              )
                            ) : (
                              <div className="bg-gray-100"></div>
                            )
                          ) : ApiData?.status === MedexOrderStatus.PENDING ||
                            ApiData?.status === MedexOrderStatus.CLOSED || ApiData?.status === MedexOrderStatus?.PARTIALLY_CANCELLED ||
                            ApiData?.status === MedexOrderStatus.SELFCREDIT ||
                            ApiData?.status ===
                            MedexOrderStatus.CANCELLATION_IN_PROGRESS ? (
                            ApiData?.lineItems?.some(
                              (items: any) => items.itemId === contest?.itemId
                              // &&
                              // items.status === LineItemStatus.CANCEL_REQUESTED
                            ) &&
                              // hidecancel === false &&
                              contest?.cancelRequestRaised === true ? (
                              <td className="ml-2">
                                <input
                                  type="checkbox"
                                  disabled={
                                    contest?.status === LineItemStatus.CANCELLED
                                    // || contest?.status === LineItemStatus.CREATED
                                  }
                                  className="diabled: bg-gray-100 border-gray-100"
                                  onClick={(e) =>
                                    checkBoxHandler(e, contest, idx)
                                  }
                                />
                              </td>
                            ) : (
                              <div className="bg-gray-100"></div>
                            )
                          ) : (
                            <div className="bg-gray-100"></div>
                          )}
                          {(ApiData?.status === MedexOrderStatus.CLOSED || ApiData?.status === MedexOrderStatus?.PARTIALLY_CANCELLED ||
                            ApiData?.status ===
                            MedexOrderStatus.CANCELLED_WITH_VALUE_TRANSFER ||
                            ApiData?.status ===
                            MedexOrderStatus.VALUE_TRANSFER_APPROVAL_PENDING) &&
                            !hidecancel &&
                            !hideValueTransfer &&
                            !ApiData?.postBillDiscount?.discountInfo
                              ?.discountValue &&
                            (!ApiData?.valueTransferedOrderCount ||
                              ApiData?.valueTransferedOrderCount < 2) &&
                            (contest?.itemType === Sku_Type?.PACKAGE ||
                              contest?.itemType ===
                              Sku_Type?.PROHEALTH_PACKAGE) &&
                            contest?.status == LineItemStatus.CREATED ? (
                            <td className="w-8 text-center ">
                              <input
                                type="checkbox"
                                onChange={(e) =>
                                  getRetailValueTransferredPackage(e, contest)
                                }
                                className={
                                  ApiData?.status ===
                                    MedexOrderStatus.CANCELLED_WITH_VALUE_TRANSFER ||
                                    ApiData?.status ===
                                    MedexOrderStatus.VALUE_TRANSFER_APPROVAL_PENDING
                                    ? "bg-slate-300 border-none"
                                    : ""
                                }
                                defaultChecked={
                                  contest.valueTransfer ===
                                  ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED
                                }
                                disabled={
                                  ApiData?.status ===
                                  MedexOrderStatus.CANCELLED_WITH_VALUE_TRANSFER ||
                                  ApiData?.status ===
                                  MedexOrderStatus.VALUE_TRANSFER_APPROVAL_PENDING ||
                                  contest?.status === LineItemStatus.CANCELLED
                                }
                              />
                            </td>
                          ) : ApiData?.status ===
                            MedexOrderStatus.CANCELLED_WITH_VALUE_TRANSFER ? (
                            <td className="w-8 text-center ">
                              <input
                                type="checkbox"
                                className={
                                  ApiData?.status ===
                                    MedexOrderStatus.CANCELLED_WITH_VALUE_TRANSFER
                                    ? "bg-slate-300 border-none"
                                    : ""
                                }
                                defaultChecked={
                                  contest.valueTransfer ===
                                  ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED
                                }
                                disabled={
                                  ApiData?.status ===
                                  MedexOrderStatus.CANCELLED_WITH_VALUE_TRANSFER ||
                                  ApiData?.status ===
                                  MedexOrderStatus.VALUE_TRANSFER_APPROVAL_PENDING ||
                                  contest?.status === LineItemStatus.CANCELLED
                                }
                              />
                            </td>
                          ) : (
                            <td></td>
                          )}
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan="100%" // Ensures it spans the full table width
                        className="px-5 py-5 text-center text-md font-semibold text-gray-800"
                      >
                        <div className="flex flex-col items-center justify-center my-4">
                          <img
                            src="/icons/emptystate.svg"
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
      {ApiData?.valueTransferInfo?.lineItems?.length ? (
        <ValueTransferRequestedTable ApiData={ApiData} />
      ) : null}
      <Slider
        show={show}
        setShow={setShow}
        inclusions={sliderInclusions}
        tableItemData={tableItemData}
        apiData={ApiData}
      ></Slider>
      <ChangeFacilitySlider
        show={facilityChangeSlider}
        setShow={setFacilityChangeSlider}
        facilityChange={facilityChange}
        tableItemData={tableItemData}
        apiData={ApiData}
        setTableItemData={setTableItemData}
      ></ChangeFacilitySlider>
      <RetailPackageSlider
        show={retailPackageSlider}
        setShow={setRetailPackageSlider}
        inclusions={retailPackageInclusion}
        tableItemData={tableItemData}
        setTableItemData={setTableItemData}
        ApiData={ApiData}
      />
      <ScmPackageSlider
        show={scmPackageSlider}
        setShow={setScmPackageSlider}
        inclusions={scmPackageInclusion}
      />

      <ParameterSlider
        show={parameterSlider}
        setShow={setParameterSlider}
        inclusions={selectedParameters}
        tableItemData={tableItemData}
        setTableItemData={setTableItemData}
        ApiData={ApiData}
      />
      <TaxModal open={open} setOpen={setopen} taxGroup={selectedTaxGroup} />
      {alertMessageStatus ? (
        <AlertMesseages
          open={alertMessageStatus}
          setOpen={setAlertMessageStatus}
          message={alertMessage}
        />
      ) : null}
      {customShow ? (
        <CustomAttributes
          show={customShow}
          setShow={setCustomShow}
          customAttributes={customAttributes}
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
export default RetailItemsList;
function isFloat(num: number) {
  return typeof num === "number" && !Number.isInteger(num);
}
