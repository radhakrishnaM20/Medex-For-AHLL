import { useEffect, useState } from "react";
import { Button, Input, message, Popover, Select, Tooltip } from "antd";
import { InformationCircleIcon, UserGroupIcon } from "@heroicons/react/outline";
import _ from "lodash";

import {
  ApprovalType,
  DiscountApplyingAs,
  DiscountStatus,
  DiscountType,
} from "../../../../models/MedexOrder";
import {
  addDiscountToOrder,
  addProductsToOrder,
} from "../../../../redux/slices/pharmacyorders";
import discretionaryDiscountService from "../../../../services/discretionaryDiscount.service";
import DebounceSelect from "../../../../common/DebounceSelect/DebounceSelect";
import { useAppDispatch, useAppSelector } from "../../../../redux/hooks";
import { AppDispatch, RootState } from "../../../../redux/store";
import ordersService from "../../../../services/orders.service";
import { roundToTwo } from "../../../../utilities/commons";
import iamService from "../../../../services/iam.service";
import { PREFERENCE_TYPES } from "../../../../constants";

import "antd/dist/antd.css";

const ApplyDiscountOnOrder = (props: any) => {
  const { Group } = Input;
  const { Option } = Select;
  const {
    lineItems,
    discountState,
    discountDispatch,
    discountVals,
    discountErrors,
  } = props;
  // state variables
  const dispatch: AppDispatch = useAppDispatch();
  const getScopes = useAppSelector((state: RootState) => state?.preferences);
  const loggedInUser = useAppSelector(
    (state: RootState) => state.loggedInUserInfo,
  );
  const { activeDiscount, activeOrder } = useAppSelector(
    (state: RootState) => state.pharmacyOrders,
  );
  // component variables
  const [discountType, setDiscountType] = useState<any>({
    type: "percentage",
    value: 0,
  });
  const [discountError, setDiscountError] = useState<any>({
    show: false,
    disable: false,
    message: "Invalid Discount",
  });
  const discountOptions: { key: number; label: string; value: string }[] = [
    { key: 1, label: "Discount Plans", value: "discount_plans" },
    {
      key: 2,
      label: "Discretionary Discount",
      value: "discretionary_discount",
    },
  ];
  const discretionaryOptions: { key: number; label: string; value: string }[] =
    [
      { key: 1, label: "On Bill Wise", value: "bill_wise" },
      { key: 2, label: "On Line Item Wise", value: "service_wise" },
    ];

  // side - effects
  useEffect(() => {
    (async () => {
      if (getScopes?.length > 0) {
        const scopesFromPreference = getScopes?.filter(
          (AllScopes: any) =>
            AllScopes?.preferenceType === PREFERENCE_TYPES?.DISCOUNT_PLANS,
        );
        let discountPlans: any[] =
          scopesFromPreference?.[0]?.preferenceInfo?.plans ?? [];
        let allPharmacyPlans =
          await discretionaryDiscountService.getPharmacyDiscount();
        allPharmacyPlans = allPharmacyPlans.data.result;
        discountPlans = _.intersectionBy(
          allPharmacyPlans,
          discountPlans,
          "planId",
        );
        discountPlans = discountPlans.map((item: any) => {
          return { label: item.planName, value: item.planId };
        });
        discountDispatch({ type: "plansList", value: discountPlans });
      }
    })();
  }, [getScopes]);

  useEffect(() => {
    if (activeDiscount && Object.keys(activeDiscount).length > 0) {
      discountDispatch({
        type: "discountType",
        value:
          activeDiscount.planName === "Discretionary Discount"
            ? "discretionary_discount"
            : "discount_plans",
      });
      if (!activeDiscount.planType) {
        discountDispatch({ type: "subDiscountType", value: "bill_wise" });
      } else {
        discountDispatch({
          type: "subDiscountType",
          value: activeDiscount?.planType,
        });
      }
      discountDispatch({
        type: "approval",
        value: activeDiscount.isApprovalRequired,
      });
      if (activeDiscount.planName === "Discretionary Discount") {
        discountDispatch({
          type: "percent",
          value: activeDiscount.discountInfo.discount,
        });
        discountDispatch({ type: "discretionaryApprover", value: "abc" });
      } else {
        discountDispatch({
          type: "activePlan",
          value: {
            label: activeDiscount.planName,
            value: activeDiscount.planId,
          },
        });
      }
    } else {
      discountDispatch({
        type: "discountType",
        value:
          discountState.discountType !== null
            ? discountState.discountType
            : null,
      });
      discountDispatch({ type: "activePlan", value: null });
    }
    if (activeOrder && Object.keys(activeOrder).length > 0) {
      let changeLog = activeDiscount.discountStatus === "Approved";
      if (changeLog) {
        discountDispatch({ type: "approval", value: false });
      }
    }
  }, [activeDiscount, activeOrder]);

  const handleChange = async (e: any): Promise<any> => {
    let allPlans = [...discountState.discountPlans.plansList];
    if (
      activeOrder?.agreementInfo &&
      Object.keys(activeOrder?.agreementInfo).length > 0
    ) {
      let plans = activeOrder?.agreementInfo?.discountPlans;
      allPlans = plans.map((item: any) => {
        return { label: item.planName, value: item.planId };
      });
    }
    if (e.length > 2) {
      let filter = allPlans.filter((item: any) =>
        item.label.toLowerCase().includes(e.toLowerCase()),
      );
      return [...filter];
    }
    return [];
  };

  async function getDiscountPlanData(data: any): Promise<any> {
    const planInfo: any = await iamService.getDiscountPlanInfo(
      data?.value ? data?.value : data?.id,
    );
    let count: number = 0;
    lineItems.forEach((item: any) => {
      let check = planInfo.data.discountPlan.discountRules.filter(
        (child: any) => {
          if (
            child.applicableType === "PHARMACY" &&
            child.applicableToId === item.itemCode
          ) {
            return true;
          }
          return false;
        },
      );
      count += check.length;
    });
    return { isValid: count > 0, data: planInfo.data.discountPlan };
  }

  function addDiscountToLineItems(data: any) {
    let items: any = [...lineItems];
    items = items.map((item: any) => {
      if (item.discountInfo.isDiscountApplicable) {
        let planInfo = data.discountRules.find(
          (child: any) =>
            child.applicableType === "PHARMACY" &&
            child.applicableToId === item.itemCode,
        );
        if (planInfo && Object.keys(planInfo)?.length > 0) {
          return {
            ...item,
            discountInfo: {
              ...item.discountInfo,
              discountType: planInfo.discountType || DiscountType.PERCENTAGE,
              discount: planInfo.discountValue || 0,
              discountRule: [{ ...planInfo }],
            },
          };
        } else {
          return {
            ...item,
            discountInfo: {
              ...item.discountInfo,
              isDiscountApplicable: false,
            },
          };
        }
      } else {
        return { ...item };
      }
    });
    items = items.map((item: any) => {
      if (item.discountInfo.isDiscountApplicable) {
        if (item.discountInfo.discountType === "PERCENTAGE") {
          let discountTotal = Number(item.batchInfo.packMrp) * item.quantity;
          let afterDiscountTotal =
            discountTotal * ((100 - item.discountInfo.discount) / 100);
          return {
            ...item,
            taxAfterDiscount: roundToTwo(
              (afterDiscountTotal * Number(item.batchInfo.gstPer)) /
                (Number(item.batchInfo.gstPer) + 100),
            ),
            taxAmounts: [
              {
                type: "CGST",
                amount: roundToTwo(
                  (afterDiscountTotal * Number(item.batchInfo.gstPer)) /
                    (Number(item.batchInfo.gstPer) + 100) /
                    2,
                ),
              },
              {
                type: "SGST",
                amount: roundToTwo(
                  (afterDiscountTotal * Number(item.batchInfo.gstPer)) /
                    (Number(item.batchInfo.gstPer) + 100) /
                    2,
                ),
              },
            ],
            cgstAfterDiscount: roundToTwo(
              (afterDiscountTotal * Number(item.batchInfo.gstPer)) /
                (Number(item.batchInfo.gstPer) + 100) /
                2,
            ),
            sgstAfterDiscount: roundToTwo(
              (afterDiscountTotal * Number(item.batchInfo.gstPer)) /
                (Number(item.batchInfo.gstPer) + 100) /
                2,
            ),
            totalAfterDiscount: roundToTwo(
              Number(item.batchInfo.packMrp) *
                item.quantity *
                ((100 - item.discountInfo.discount) / 100),
            ),
            priceAfterDiscount: roundToTwo(
              Number(item.batchInfo.packMrp) *
                item.quantity *
                ((100 - item.discountInfo.discount) / 100),
            ),
          };
        } else {
          let totalAmount = Number(item.batchInfo.packMrp) * item.quantity;
          let afterDiscountTotal = totalAmount - item.discountInfo.discount;
          return {
            ...item,
            priceAfterDiscount: roundToTwo(
              Number(item.batchInfo.packMrp) * item.quantity -
                item.discountInfo.discount,
            ),
            taxAfterDiscount: roundToTwo(
              (afterDiscountTotal * Number(item.batchInfo.gstPer)) /
                (Number(item.batchInfo.gstPer) + 100),
            ),
            taxAmounts: [
              {
                type: "CGST",
                amount: roundToTwo(
                  (afterDiscountTotal * Number(item.batchInfo.gstPer)) /
                    (Number(item.batchInfo.gstPer) + 100) /
                    2,
                ),
              },
              {
                type: "SGST",
                amount: roundToTwo(
                  (afterDiscountTotal * Number(item.batchInfo.gstPer)) /
                    (Number(item.batchInfo.gstPer) + 100) /
                    2,
                ),
              },
            ],
            cgstAfterDiscount: roundToTwo(
              (afterDiscountTotal * Number(item.batchInfo.gstPer)) /
                (Number(item.batchInfo.gstPer) + 100) /
                2,
            ),
            sgstAfterDiscount: roundToTwo(
              (afterDiscountTotal * Number(item.batchInfo.gstPer)) /
                (Number(item.batchInfo.gstPer) + 100) /
                2,
            ),
            totalAfterDiscount: roundToTwo(
              Number(item.batchInfo.packMrp) * item.quantity -
                item.discountInfo.discount,
            ),
          };
        }
      } else {
        return { ...item };
      }
    });
    if (items.some((item: any) => item.priceAfterDiscount < 0)) {
      message.error(
        "Discount not applicable for items which has less price than discount",
        2,
      );
      discountDispatch({ type: "activePlan", value: null });
      dispatch(addDiscountToOrder({}));
    } else {
      discountDispatch({ type: "approval", value: data.isApprovalRequired });
      dispatch(
        addDiscountToOrder({
          ...data,
          discountStatus: data.isApprovalRequired
            ? DiscountStatus.pending
            : DiscountStatus.approved,
        }),
      );
      dispatch(addProductsToOrder(items));
    }
  }

  async function getDiscretionayDiscountCheck(data: any) {
    const objHierarchyList: any = [];
    const getApproverList: any = await iamService.getApprovalAuthorityList(
      loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      ApprovalType.PHARMACY_DISCRETIONARY_APPROVAL,
      parseFloat(data),
    );

    let tempApproverListWithCount = getApproverList?.data?.list;
    if (!tempApproverListWithCount?.length) {
      message.error(
        "No approver for added discount, please add another discount",
        2,
      );
      discountDispatch({
        type: "discretionaryApprovers",
        value: [],
      });
      return;
    } else {
      for (let i = 0; i < tempApproverListWithCount?.length; i++) {
        for (
          let j = 0;
          j < tempApproverListWithCount?.[i]?.hierarchyList?.length;
          j++
        ) {
          const getCount = await ordersService.isApproverAllowedToApprove(
            tempApproverListWithCount[i]?.hierarchyList[j]?.email,
            tempApproverListWithCount[i]?.hierarchyList[j]?.count,
          );

          tempApproverListWithCount[i].hierarchyList[j].countsUsed =
            getCount?.data?.result?.countUsed;
          tempApproverListWithCount[i].hierarchyList[j].countsRemaining =
            getCount?.data?.result?.countRemaining;
          tempApproverListWithCount[i].hierarchyList[j].isCapableToApprove =
            getCount?.data?.result?.isCapableToApprove;
          objHierarchyList.push({
            ...tempApproverListWithCount?.[i]?.hierarchyList[j],
          });
        }
      }
      discountDispatch({
        type: "discretionaryApprovers",
        value: objHierarchyList,
      });
    }
    return objHierarchyList;
  }

  async function handleDiscountChange(e: any, type: string) {
    switch (type) {
      case "plans": {
        let result: any = await getDiscountPlanData(e);
        if (result.isValid) {
          discountDispatch({ type: "activePlan", value: e });
          addDiscountToLineItems(result.data);
        } else {
          discountDispatch({ type: "activePlan", value: null });
          message.error("Discount is not Applicable to Line Items", 2);
        }
        break;
      }
      case "discretion":
        await getDiscretionayDiscountCheck(e);
        break;
      default:
        break;
    }
  }

  function handleClear() {
    let items: any = [...lineItems];
    items = items.map((item: any) => {
      let totalAmount = Number(item.batchInfo.packMrp) * item.quantity;
      return {
        ...item,
        discountInfo: {
          discount: 0,
          discountType: DiscountType?.PERCENTAGE,
          isDiscountApplicable: true,
          discountRule: [],
        },
        taxAfterDiscount: roundToTwo(
          (totalAmount * Number(item.batchInfo.gstPer)) /
            (Number(item.batchInfo.gstPer) + 100),
        ),
        taxAmounts: [
          {
            type: "CGST",
            amount: roundToTwo(
              (totalAmount * Number(item.batchInfo.gstPer)) /
                (Number(item.batchInfo.gstPer) + 100) /
                2,
            ),
          },
          {
            type: "SGST",
            amount: roundToTwo(
              (totalAmount * Number(item.batchInfo.gstPer)) /
                (Number(item.batchInfo.gstPer) + 100) /
                2,
            ),
          },
        ],
        cgstAfterDiscount: roundToTwo(
          (totalAmount * Number(item.batchInfo.gstPer)) /
            (Number(item.batchInfo.gstPer) + 100) /
            2,
        ),
        sgstAfterDiscount: roundToTwo(
          (totalAmount * Number(item.batchInfo.gstPer)) /
            (Number(item.batchInfo.gstPer) + 100) /
            2,
        ),
        totalAfterDiscount: roundToTwo(item.batchInfo.packMrp * item.quantity),
        priceAfterDiscount: roundToTwo(item.batchInfo.packMrp * item.quantity),
      };
    });
    discountDispatch({ type: null });
    setDiscountType({ type: "percentage", value: 0 });
    setDiscountError({ show: false, message: "" });
    dispatch(addProductsToOrder(items));
    dispatch(addDiscountToOrder(null));
  }

  function handleApproverForDiscretionary(data: any) {
    discountDispatch({ type: "discretionaryApprover", value: data });
    discountDispatch({ type: "approval", value: true });
    if (
      discountState.discretionaryDiscount.subDiscountType &&
      discountState.discretionaryDiscount.subDiscountType === "service_wise"
    ) {
      let items = [...lineItems];
      items = items.map((item: any) => {
        const discKey: string = `${item.itemCode}+${item.batchInfo.batchNo}+${item.batchInfo.expiryDate}+${item.batchInfo.unitCost}+${item.batchInfo.mrp}`;
        if (discountVals[discKey].value > 0) {
          let discountVal =
            discountVals[discKey].discountType === "percentage"
              ? discountVals[discKey].value
              : (discountVals[discKey].value /
                  (item.batchInfo.packMrp * item.quantity)) *
                100;
          let discountInfo = {
            isDiscountApplicable: true,
            discountType:
              discountVals[discKey].discountType === "percentage"
                ? DiscountType.PERCENTAGE
                : DiscountType.RUPEE,
            discountValue: discountVals[discKey].value,
            discount: discountVals[discKey].value,
            planId: "DISCRETIONARY_DISCOUNT",
            planName: "Discretionary Discount",
            planType: "service_wise",
            planCategory: "DISCRETIONARY_DISCOUNT",
          };
          let totalAmount = Number(item.batchInfo.packMrp) * item.quantity;
          let discountedTotal =
            discountVals[discKey].discountType === "percentage"
              ? totalAmount * ((100 - discountVal) / 100)
              : totalAmount - discountVals[discKey].value;
          return {
            ...item,
            discountInfo: { ...discountInfo },
            taxAfterDiscount: roundToTwo(
              (discountedTotal * Number(item.batchInfo.gstPer)) /
                (Number(item.batchInfo.gstPer) + 100),
            ),
            taxAmounts: [
              {
                type: "CGST",
                amount: roundToTwo(
                  (discountedTotal * Number(item.batchInfo.gstPer)) /
                    (Number(item.batchInfo.gstPer) + 100) /
                    2,
                ),
              },
              {
                type: "SGST",
                amount: roundToTwo(
                  (discountedTotal * Number(item.batchInfo.gstPer)) /
                    (Number(item.batchInfo.gstPer) + 100) /
                    2,
                ),
              },
            ],
            cgstAfterDiscount: roundToTwo(
              (discountedTotal * Number(item.batchInfo.gstPer)) /
                (Number(item.batchInfo.gstPer) + 100) /
                2,
            ),
            sgstAfterDiscount: roundToTwo(
              (discountedTotal * Number(item.batchInfo.gstPer)) /
                (Number(item.batchInfo.gstPer) + 100) /
                2,
            ),
            totalAfterDiscount: roundToTwo(
              item.batchInfo.packMrp *
                item.quantity *
                ((100 - discountVal) / 100),
            ),
            priceAfterDiscount: roundToTwo(
              item.batchInfo.packMrp *
                item.quantity *
                ((100 - discountVal) / 100),
            ),
          };
        }
        return { ...item };
      });
      dispatch(addProductsToOrder(items));
      let approver = discountState.discretionaryDiscount.approvers.find(
        (item: any) => item.name === data,
      );
      let tempDiscountInfo = {
        discountInfo: {
          discount: parseFloat(discountState.discretionaryDiscount.percent),
          discountType: DiscountType?.PERCENTAGE,
        },
        discountStatus: DiscountStatus.pending,
        isApprovalRequired: true,
        isDocumentsRequired: false,
        planId: DiscountApplyingAs.DiscretionaryDiscount,
        planName: "Discretionary Discount",
        planType: "service_wise",
        planCategory: DiscountApplyingAs.DiscretionaryDiscount,
        approverInfo: { ...approver },
      };
      dispatch(addDiscountToOrder(tempDiscountInfo));
    } else {
      let items = [...lineItems];
      items = items.map((item: any) => {
        let discountInfo = {
          isDiscountApplicable: true,
          discountType: DiscountType.PERCENTAGE,
          discount: discountState.discretionaryDiscount.percent,
        };
        let totalAmount = Number(item.batchInfo.packMrp) * item.quantity;
        let afterDiscountTotal =
          totalAmount * ((100 - discountInfo.discount) / 100);
        return {
          ...item,
          discountInfo: { ...discountInfo },
          taxAfterDiscount: roundToTwo(
            (afterDiscountTotal * Number(item.batchInfo.gstPer)) /
              (Number(item.batchInfo.gstPer) + 100),
          ),
          taxAmounts: [
            {
              type: "CGST",
              amount: roundToTwo(
                (afterDiscountTotal * Number(item.batchInfo.gstPer)) /
                  (Number(item.batchInfo.gstPer) + 100) /
                  2,
              ),
            },
            {
              type: "SGST",
              amount: roundToTwo(
                (afterDiscountTotal * Number(item.batchInfo.gstPer)) /
                  (Number(item.batchInfo.gstPer) + 100) /
                  2,
              ),
            },
          ],
          cgstAfterDiscount: roundToTwo(
            (afterDiscountTotal * Number(item.batchInfo.gstPer)) /
              (Number(item.batchInfo.gstPer) + 100) /
              2,
          ),
          sgstAfterDiscount: roundToTwo(
            (afterDiscountTotal * Number(item.batchInfo.gstPer)) /
              (Number(item.batchInfo.gstPer) + 100) /
              2,
          ),
          totalAfterDiscount: roundToTwo(
            item.batchInfo.packMrp *
              item.quantity *
              ((100 - discountInfo.discount) / 100),
          ),
          priceAfterDiscount: roundToTwo(
            item.batchInfo.packMrp *
              item.quantity *
              ((100 - discountInfo.discount) / 100),
          ),
        };
      });
      dispatch(addProductsToOrder(items));
      let approver = discountState.discretionaryDiscount.approvers.find(
        (item: any) => item.name === data,
      );
      let tempDiscountInfo = {
        discountInfo: {
          discount: parseFloat(discountState.discretionaryDiscount.percent),
          discountType: DiscountType?.PERCENTAGE,
        },
        discountStatus: DiscountStatus.pending,
        isApprovalRequired: true,
        isDocumentsRequired: false,
        planId: DiscountApplyingAs.DiscretionaryDiscount,
        planName: "Discretionary Discount",
        planType: "bill_wise",
        planCategory: DiscountApplyingAs.DiscretionaryDiscount,
        approverInfo: { ...approver },
      };
      dispatch(addDiscountToOrder(tempDiscountInfo));
    }
  }

  function handleDiscountValChange() {
    if (discountType.type === "percentage" && discountType.value > 0) {
      discountDispatch({
        type: "percent",
        value: roundToTwo(parseFloat(discountType.value)),
      });
      handleDiscountChange(discountType.value, "discretion");
      setDiscountError({ show: false, message: "" });
    } else {
      if (
        parseFloat(discountType.value) > activeOrder?.dueAmount ||
        parseFloat(discountType.value) < 0
      ) {
        discountDispatch({
          type: "discretionaryApprovers",
          value: [],
        });
        setDiscountError({
          show: true,
          message:
            parseFloat(discountType.value) > activeOrder?.dueAmount
              ? "Amount exceeds the due amount"
              : "Amount should be greater than 0",
        });
      } else {
        setDiscountError({ show: false, message: "" });
        const discountAmount = parseFloat(discountType.value);
        const base = activeOrder?.dueAmount || 1; // avoid divide by 0
        const rawPercent = (discountAmount * 100) / base;
        const percentageVal = roundToTwo(rawPercent);
        discountDispatch({ type: "percent", value: rawPercent });
        if (rawPercent > 0) {
          handleDiscountChange(percentageVal, "discretion");
        }
      }
    }
  }

  async function getApproversList() {
    const checkErrors: boolean = activeOrder.lineItems.some((lineItem: any) => {
      let key: string = `${lineItem.itemCode}+${lineItem.batchInfo.batchNo}+${lineItem.batchInfo.expiryDate}+${lineItem.batchInfo.unitCost}+${lineItem.batchInfo.mrp}`;
      if (discountErrors[key].show) return true;
      return false;
    });
    if (checkErrors) {
      message.error("Clear Errors to get Approvers.", 2);
    } else {
      const checkEmptiness: boolean = activeOrder.lineItems.every(
        (lineItem: any) => {
          let key: string = `${lineItem.itemCode}+${lineItem.batchInfo.batchNo}+${lineItem.batchInfo.expiryDate}+${lineItem.batchInfo.unitCost}+${lineItem.batchInfo.mrp}`;
          if (discountVals[key].value === 0) return true;
          return false;
        },
      );

      if (checkEmptiness) {
        message.error(
          "Enter Discount value greater than 0 to get Approvers.",
          2,
        );
      } else {
        let totalDiscount: number = 0;
        activeOrder.lineItems.forEach((lineItem: any) => {
          let key: string = `${lineItem.itemCode}+${lineItem.batchInfo.batchNo}+${lineItem.batchInfo.expiryDate}+${lineItem.batchInfo.unitCost}+${lineItem.batchInfo.mrp}`;
          if (discountVals[key].value > 0) {
            if (discountVals[key].discountType === "percentage") {
              let amount = lineItem.netValue * (discountVals[key].value / 100);
              totalDiscount += amount;
            } else {
              let amount = discountVals[key].value;
              totalDiscount += amount;
            }
          }
        });
        const totalPercentage: number =
          (totalDiscount / activeOrder.totalAmount) * 100;
        discountDispatch({
          type: "percent",
          value: totalPercentage,
        });
        let list = await getDiscretionayDiscountCheck(totalPercentage);
        if (list.length > 0) {
          message.success("Approvers fetched successfully.", 2);
        }
      }
    }
  }

  return (
    <div className="pl-4 flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <div className="flex flex-col gap-1">
          <label
            htmlFor="discountType"
            className="text-md text-gray-700 font-normal"
          >
            Select Discount Type
          </label>
          <Select
            id="discountType"
            className="w-48"
            placeholder="Select Discount Type"
            disabled={discountState.discountType !== null}
            value={discountState.discountType}
            onChange={(e: any) =>
              discountDispatch({ type: "discountType", value: e })
            }
            options={discountOptions}
          ></Select>
        </div>
        {discountState.discountType === null ? (
          <span></span>
        ) : (
          <>
            {discountState.discountType === "discount_plans" ? (
              <>
                {discountState.discountPlans.activePlan &&
                Object.keys(discountState.discountPlans.activePlan).length >
                  0 ? (
                  <div className="flex flex-col gap-1">
                    <label>&nbsp;</label>
                    <div className="px-2 font-semibold text-md bg-green-50 rounded-lg flex items-center text-green-700 border-1 border-green-700">
                      Discount Applied
                      <Popover
                        content={
                          <div className="flex flex-col">
                            <span className="pl-2 text-base font-normal text-gray-600">
                              Discount:{" "}
                              <span className="text-gray-900">
                                {discountState.discountPlans.activePlan?.label}
                              </span>
                            </span>
                            <span className="pl-2 text-base font-normal text-gray-600">
                              Status:{" "}
                              <span className="text-gray-900">
                                {activeDiscount.discountStatus === "Approved"
                                  ? "Discount Approved"
                                  : activeDiscount.discountStatus ===
                                      "Discount_Rejected"
                                    ? "Discount Rejected"
                                    : "Discount Applied"}
                              </span>
                            </span>
                          </div>
                        }
                        title={"Discount Info"}
                      >
                        <Button
                          type="text"
                          className="flex items-center justify-center"
                          icon={
                            <InformationCircleIcon
                              color="#17803D"
                              width={20}
                              height={20}
                            />
                          }
                        ></Button>
                      </Popover>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="discountPlan"
                      className="text-md text-gray-700 font-normal"
                    >
                      Select Discount Plan
                    </label>
                    <DebounceSelect
                      value={discountState.discountPlans.activePlan}
                      id="discountPlan"
                      placeholder={"Search and Select the Discount Plan"}
                      fetchOptions={handleChange}
                      debounceTimeout={500}
                      disabled={props.disabled}
                      onChange={(newValue) =>
                        discountDispatch({
                          type: "activePlan",
                          value: newValue,
                        })
                      }
                      onSelect={(newValue) =>
                        handleDiscountChange(newValue, "plans")
                      }
                      onClear={() => {
                        discountDispatch({ type: "activePlan", value: null });
                      }}
                      className="w-72"
                    />
                  </div>
                )}
              </>
            ) : (
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="discretionaryDiscountType"
                  className="text-md text-gray-700 font-normal"
                >
                  Select Discount Level
                </label>
                <Select
                  id="discretionaryDiscountType"
                  className="w-60"
                  placeholder="Select Discount Level"
                  disabled={
                    discountState.discretionaryDiscount.subDiscountType !== null
                  }
                  value={discountState.discretionaryDiscount.subDiscountType}
                  onChange={(e: any) =>
                    discountDispatch({ type: "subDiscountType", value: e })
                  }
                  options={discretionaryOptions}
                ></Select>
              </div>
            )}
          </>
        )}
        {discountState.discountType === "discretionary_discount" &&
          discountState.discretionaryDiscount.subDiscountType ===
            "bill_wise" && (
            <>
              {discountState.discretionaryDiscount.approver !== null ? (
                <div className="flex flex-col gap-1">
                  <label>&nbsp;</label>
                  <div className="px-2 font-semibold text-md bg-green-50 rounded-lg flex items-center text-green-700 border-1 border-green-700">
                    Discount Applied
                    <Popover
                      content={
                        <div className="flex flex-col">
                          <span className="pl-2 text-base font-normal text-gray-600">
                            Name:{" "}
                            <span className="text-gray-900">
                              Discretionary Discount
                            </span>
                          </span>
                          <span className="pl-2 text-base font-normal text-gray-600">
                            Discount percent:{" "}
                            <span className="text-gray-900">
                              {roundToTwo(activeDiscount.discountInfo.discount)}
                              %
                            </span>
                          </span>
                          <span className="pl-2 text-base font-normal text-gray-600">
                            Status:{" "}
                            <span className="text-gray-900">
                              {activeDiscount.discountStatus === "Approved"
                                ? "Discount Approved"
                                : activeDiscount.discountStatus ===
                                    "Discount_Rejected"
                                  ? "Approval Rejected"
                                  : "Discount Pending"}
                            </span>
                          </span>
                        </div>
                      }
                      title={"Discount Info"}
                    >
                      <Button
                        type="text"
                        className="flex items-center justify-center"
                        icon={
                          <InformationCircleIcon
                            color="#17803D"
                            width={20}
                            height={20}
                          />
                        }
                      ></Button>
                    </Popover>
                  </div>
                </div>
              ) : (
                <div className="flex gap-2">
                  <div
                    data-error={`${discountError.show ? "true" : "false"}`}
                    className={`discount-group-wrapper flex flex-col gap-1 relative ${
                      discountError.show ? "discount-group-error" : ""
                    }`}
                  >
                    <label
                      className="text-md text-gray-700 font-normal"
                      htmlFor="groupPercent"
                    >
                      Select and Enter Value
                    </label>
                    <Group compact style={{ width: 260 }}>
                      <Select
                        value={discountType.type}
                        id="groupPercent"
                        disabled={discountError.disable}
                        onChange={(value) => {
                          setDiscountType((prevVal: any) => ({
                            ...prevVal,
                            type: value,
                            value: 0,
                          }));
                          discountDispatch({
                            type: "discretionaryApprovers",
                            value: [],
                          });
                          discountDispatch({ type: "percent", value: 0 });
                        }}
                        style={{ width: 120 }}
                      >
                        <Select.Option value="percentage">
                          Percentage
                        </Select.Option>
                        <Select.Option value="amount">Amount</Select.Option>
                      </Select>
                      <Input
                        style={{ width: 140 }}
                        disabled={discountError.disable}
                        className="rounded-r-md"
                        placeholder={
                          discountType.type === "percentage"
                            ? "Enter %"
                            : "Enter amount"
                        }
                        suffix={discountType.type === "percentage" ? "%" : "₹"}
                        type="number"
                        value={discountType.value}
                        onChange={(e: any) =>
                          setDiscountType((prevVal: any) => ({
                            ...prevVal,
                            value: e.target.value,
                          }))
                        }
                        onBlur={(e: any) => handleDiscountValChange()}
                      />
                    </Group>
                    {discountError.show && (
                      <div className="discount-error-message absolute">
                        {discountError.message}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col gap-1">
                    <label
                      className="text-md text-gray-700 font-normal"
                      htmlFor="approver"
                    >
                      Select Approver
                    </label>
                    <Select
                      className="w-48"
                      id="approver"
                      placeholder="Select Approver"
                      value={discountState.discretionaryDiscount.approver}
                      optionLabelProp="label"
                      onChange={(e: any) => handleApproverForDiscretionary(e)}
                    >
                      {discountState.discretionaryDiscount.approvers.map(
                        (item: any) => (
                          <Option
                            key={item.name}
                            value={item.name}
                            label={item.name}
                          >
                            <div className="text-md">
                              <div className="text-gray-600">
                                Name:{" "}
                                <span className="text-gray-900">
                                  {item.name}
                                </span>
                              </div>
                              <div className="text-gray-600">
                                Role:{" "}
                                <span className="text-gray-900 capitalise">
                                  {item.role}
                                </span>
                              </div>
                              <div className="text-gray-600">
                                Request Allowed:{" "}
                                <span className="text-gray-900">
                                  {item.count}
                                </span>
                              </div>
                              <div className="text-gray-600">
                                Request Remaining:{" "}
                                <span className="text-gray-900">
                                  {item.countsRemaining}
                                </span>
                              </div>
                            </div>
                          </Option>
                        ),
                      )}
                    </Select>
                  </div>
                </div>
              )}
            </>
          )}

        {discountState.discountType === "discretionary_discount" &&
          discountState.discretionaryDiscount.subDiscountType ===
            "service_wise" && (
            <>
              {discountState.discretionaryDiscount.approver !== null ? (
                <div className="flex flex-col gap-1">
                  <label>&nbsp;</label>
                  <div className="px-2 font-semibold text-md bg-green-50 rounded-lg flex items-center text-green-700 border-1 border-green-700">
                    Discount Applied
                    <Popover
                      content={
                        <div className="flex flex-col">
                          <span className="pl-2 text-base font-normal text-gray-600">
                            Name:{" "}
                            <span className="text-gray-900">
                              Discretionary Discount
                            </span>
                          </span>
                          <span className="pl-2 text-base font-normal text-gray-600">
                            Discount percent:{" "}
                            <span className="text-gray-900">
                              {roundToTwo(activeDiscount.discountInfo.discount)}
                              %
                            </span>
                          </span>
                          <span className="pl-2 text-base font-normal text-gray-600">
                            Status:{" "}
                            <span className="text-gray-900">
                              {activeDiscount.discountStatus === "Approved"
                                ? "Discount Approved"
                                : activeDiscount.discountStatus ===
                                    "Discount_Rejected"
                                  ? "Approval Rejected"
                                  : "Discount Pending"}
                            </span>
                          </span>
                        </div>
                      }
                      title={"Discount Info"}
                    >
                      <Button
                        type="text"
                        className="flex items-center justify-center"
                        icon={
                          <InformationCircleIcon
                            color="#17803D"
                            width={20}
                            height={20}
                          />
                        }
                      ></Button>
                    </Popover>
                  </div>
                </div>
              ) : (
                <div className="flex gap-2">
                  {
                    <div className="flex flex-col gap-1">
                      <label>&nbsp;</label>
                      <Tooltip title="Get Approvers List">
                        <Button
                          onClick={() => getApproversList()}
                          className="flex justify-center border-none bg-blue-500 text-white items-center rounded-md"
                          icon={<UserGroupIcon width={18} height={18} />}
                        ></Button>
                      </Tooltip>
                    </div>
                  }
                  <div className="flex flex-col gap-1">
                    <label
                      className="text-md text-gray-700 font-normal"
                      htmlFor="approver"
                    >
                      Select Approver
                    </label>
                    <Select
                      className="w-48"
                      id="approver"
                      placeholder="Select Approver"
                      value={discountState.discretionaryDiscount.approver}
                      optionLabelProp="label"
                      onChange={(e: any) => handleApproverForDiscretionary(e)}
                    >
                      {discountState.discretionaryDiscount.approvers.map(
                        (item: any) => (
                          <Option
                            key={item.name}
                            value={item.name}
                            label={item.name}
                          >
                            <div className="text-md">
                              <div className="text-gray-600">
                                Name:{" "}
                                <span className="text-gray-900">
                                  {item.name}
                                </span>
                              </div>
                              <div className="text-gray-600">
                                Role:{" "}
                                <span className="text-gray-900 capitalise">
                                  {item.role}
                                </span>
                              </div>
                              <div className="text-gray-600">
                                Request Allowed:{" "}
                                <span className="text-gray-900">
                                  {item.count}
                                </span>
                              </div>
                              <div className="text-gray-600">
                                Request Remaining:{" "}
                                <span className="text-gray-900">
                                  {item.countsRemaining}
                                </span>
                              </div>
                            </div>
                          </Option>
                        ),
                      )}
                    </Select>
                  </div>
                </div>
              )}
            </>
          )}
        {discountState.discountType !== null && (
          <div className="flex flex-col gap-1">
            <label>&nbsp;</label>
            <Button
              className="rounded-md bg-red-500 text-white border-none"
              disabled={activeDiscount.discountStatus === "Approved"}
              onClick={() => handleClear()}
            >
              Clear Discount
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ApplyDiscountOnOrder;
