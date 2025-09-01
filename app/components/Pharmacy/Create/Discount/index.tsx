import { useEffect, useReducer, useState } from "react";
import { Button, Input, InputNumber, message, Popover, Select } from "antd";
import { InformationCircleIcon } from "@heroicons/react/outline";
import _ from "lodash";

import DebounceSelect from "../../../../common/DebounceSelect/DebounceSelect";
import { useAppDispatch, useAppSelector } from "../../../../redux/hooks";
import { AppDispatch, RootState } from "../../../../redux/store";
import { PREFERENCE_TYPES } from "../../../../constants";
import iamService from "../../../../services/iam.service";
import {
  ApprovalType,
  DiscountApplyingAs,
  DiscountStatus,
  DiscountType,
} from "../../../../models/MedexOrder";
import { roundToTwo } from "../../../../utilities/commons";
import {
  addDiscountToOrder,
  addProductsToOrder,
} from "../../../../redux/slices/pharmacyorders";
import ordersService from "../../../../services/orders.service";
import discretionaryDiscountService from "../../../../services/discretionaryDiscount.service";

import "antd/dist/antd.css";

type InitialStateType = {
  discountType: string | null;
  discretionaryDiscount: {
    approver: any;
    approvers: any[];
    percent: number;
  };
  discountPlans: {
    plansList: any[];
    activePlan: any | null;
    approver: any;
  };
  isApproverReqd: boolean;
};

const { Group } = Input;
const initialState: InitialStateType = {
  discountType: null,
  discretionaryDiscount: {
    approver: null,
    approvers: [],
    percent: 0,
  },
  discountPlans: {
    plansList: [],
    activePlan: null,
    approver: null,
  },
  isApproverReqd: false,
};

const discountReducerFn = (state: any, action: any) => {
  switch (action.type) {
    case "discountType":
      return { ...state, discountType: action.value };
    case "plansList":
      return {
        ...state,
        discountPlans: {
          ...state.discountPlans,
          [action.type]: [...action.value],
        },
      };
    case "activePlan":
      return {
        ...state,
        discountPlans: {
          ...state.discountPlans,
          activePlan: action.value,
        },
      };
    case "discretionaryApprovers":
      return {
        ...state,
        discretionaryDiscount: {
          ...state.discretionaryDiscount,
          approvers: action.value,
        },
      };
    case "discretionaryApprover":
      return {
        ...state,
        discretionaryDiscount: {
          ...state.discretionaryDiscount,
          approver: action.value,
        },
      };
    case "percent":
      return {
        ...state,
        discretionaryDiscount: {
          ...state.discretionaryDiscount,
          percent: action.value,
        },
      };
    case "approval":
      return { ...state, isApproverReqd: action.value };
    default:
      return {
        ...state,
        discountType: null,
        isApproverReqd: false,
        discretionaryDiscount: {
          ...state.discretionaryDiscount,
          approver: null,
          percent: 0,
        },
        discountPlans: {
          ...state.discountPlans,
          activePlan: null,
          approver: null,
        },
      };
  }
};

const ApplyDiscountOnOrder = (props: any) => {
  const { Option } = Select;
  const { lineItems } = props;
  // state variables
  const dispatch: AppDispatch = useAppDispatch();
  const loggedInUser = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  const { activeDiscount, activeOrder } = useAppSelector(
    (state: RootState) => state.pharmacyOrders
  );
  const getScopes = useAppSelector((state: RootState) => state?.preferences);
  // component variables
  const [discountState, discountDispatch] = useReducer(
    discountReducerFn,
    initialState
  );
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

  // side - effects
  useEffect(() => {
    (async () => {
      if (getScopes?.length > 0) {
        const scopesFromPreference = getScopes?.filter(
          (AllScopes: any) =>
            AllScopes?.preferenceType === PREFERENCE_TYPES?.DISCOUNT_PLANS
        );
        let discountPlans: any[] =
          scopesFromPreference?.[0]?.preferenceInfo?.plans ?? [];
        let allPharmacyPlans =
          await discretionaryDiscountService.getPharmacyDiscount();
        allPharmacyPlans = allPharmacyPlans.data.result;
        discountPlans = _.intersectionBy(
          allPharmacyPlans,
          discountPlans,
          "planId"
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
      // let agreementPlans = await sponsorsService.
      let plans = activeOrder?.agreementInfo?.discountPlans;
      allPlans = plans.map((item: any) => {
        return { label: item.planName, value: item.planId };
      });
    }
    if (e.length > 2) {
      let filter = allPlans.filter((item: any) =>
        item.label.toLowerCase().includes(e.toLowerCase())
      );
      return [...filter];
    }
    return [];
  };

  async function getDiscountPlanData(data: any): Promise<any> {
    const planInfo: any = await iamService.getDiscountPlanInfo(
      data?.value ? data?.value : data?.id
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
        }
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
            child.applicableToId === item.itemCode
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
          return {
            ...item,
            taxAfterDiscount: roundToTwo(
              ((Number(item.mrp) *
                item.quantity *
                Number(item.batchInfo.gstPer)) /
                100) *
                ((100 - item.discountInfo.discount) / 100)
            ),
            taxAmounts: [
              {
                type: "CGST",
                amount: roundToTwo(
                  ((Number(item.mrp) *
                    item.quantity *
                    Number(item.batchInfo.cgst)) /
                    100) *
                    ((100 - item.discountInfo.discount) / 100)
                ),
              },
              {
                type: "SGST",
                amount: roundToTwo(
                  ((Number(item.mrp) *
                    item.quantity *
                    Number(item.batchInfo.sgst)) /
                    100) *
                    ((100 - item.discountInfo.discount) / 100)
                ),
              },
            ],
            cgstAfterDiscount: roundToTwo(
              ((Number(item.mrp) *
                item.quantity *
                Number(item.batchInfo.cgst)) /
                100) *
                ((100 - item.discountInfo.discount) / 100)
            ),
            sgstAfterDiscount: roundToTwo(
              ((Number(item.mrp) *
                item.quantity *
                Number(item.batchInfo.sgst)) /
                100) *
                ((100 - item.discountInfo.discount) / 100)
            ),
            totalAfterDiscount: roundToTwo(
              Number(item.mrp) *
                item.quantity *
                ((100 - item.discountInfo.discount) / 100)
            ),
            priceAfterDiscount: roundToTwo(
              Number(item.mrp) *
                item.quantity *
                ((100 - item.discountInfo.discount) / 100)
            ),
          };
        } else {
          return {
            ...item,
            priceAfterDiscount: roundToTwo(
              Number(item.mrp) * item.quantity - item.discountInfo.discount
            ),
            taxAfterDiscount: roundToTwo(
              (Number(item.mrp) * item.quantity - item.discountInfo.discount) *
                (Number(item.batchInfo.gstPer) / 100)
            ),
            taxAmounts: [
              {
                type: "CGST",
                amount: roundToTwo(
                  (Number(item.mrp) * item.quantity -
                    item.discountInfo.discount) *
                    (Number(item.batchInfo.cgst) / 100)
                ),
              },
              {
                type: "SGST",
                amount: roundToTwo(
                  (Number(item.mrp) * item.quantity -
                    item.discountInfo.discount) *
                    (Number(item.batchInfo.sgst) / 100)
                ),
              },
            ],
            cgstAfterDiscount: roundToTwo(
              (Number(item.mrp) * item.quantity - item.discountInfo.discount) *
                (Number(item.batchInfo.cgst) / 100)
            ),
            sgstAfterDiscount: roundToTwo(
              (Number(item.mrp) * item.quantity - item.discountInfo.discount) *
                (Number(item.batchInfo.sgst) / 100)
            ),
            totalAfterDiscount: roundToTwo(
              Number(item.mrp) * item.quantity - item.discountInfo.discount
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
        2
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
        })
      );
      dispatch(addProductsToOrder(items));
    }
  }

  async function getDiscretionayDiscountCheck(data: any) {
    const objHierarchyList: any = [];
    const getApproverList: any = await iamService.getApprovalAuthorityList(
      loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      ApprovalType.PHARMACY_DISCRETIONARY_APPROVAL,
      parseFloat(data)
    );

    let tempApproverListWithCount = getApproverList?.data?.list;
    if (!tempApproverListWithCount?.length) {
      message.error(
        "No approver for added discount, please add another discount",
        2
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
            tempApproverListWithCount[i]?.hierarchyList[j]?.count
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
        let checkAction: any = await getDiscretionayDiscountCheck(e);
        break;
      default:
        break;
    }
  }

  function handleClear() {
    let items: any = [...lineItems];
    items = items.map((item: any) => {
      return {
        ...item,
        discountInfo: {
          discount: 0,
          discountType: DiscountType?.PERCENTAGE,
          isDiscountApplicable: true,
          discountRule: [],
        },
        taxAfterDiscount: roundToTwo(
          (item.mrp * item.quantity * Number(item.batchInfo.gstPer)) / 100
        ),
        taxAmounts: [
          {
            type: "CGST",
            amount: roundToTwo(
              (item.mrp * item.quantity * Number(item.batchInfo.cgst)) / 100
            ),
          },
          {
            type: "SGST",
            amount: roundToTwo(
              (item.mrp * item.quantity * Number(item.batchInfo.sgst)) / 100
            ),
          },
        ],
        cgstAfterDiscount: roundToTwo(
          (item.mrp * item.quantity * Number(item.batchInfo.cgst)) / 100
        ),
        sgstAfterDiscount: roundToTwo(
          (item.mrp * item.quantity * Number(item.batchInfo.sgst)) / 100
        ),
        totalAfterDiscount: roundToTwo(item.mrp * item.quantity),
        priceAfterDiscount: roundToTwo(item.mrp * item.quantity),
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
    let items = [...lineItems];
    items = items.map((item: any) => {
      let discountInfo = {
        isDiscountApplicable: true,
        discountType: DiscountType.PERCENTAGE,
        discount: discountState.discretionaryDiscount.percent,
      };
      return {
        ...item,
        discountInfo: { ...discountInfo },
        taxAfterDiscount: roundToTwo(
          ((item.mrp * item.quantity * Number(item.batchInfo.gstPer)) / 100) *
            ((100 - discountInfo.discount) / 100)
        ),
        taxAmounts: [
          {
            type: "CGST",
            amount: roundToTwo(
              ((item.mrp * item.quantity * Number(item.batchInfo.cgst)) / 100) *
                ((100 - discountInfo.discount) / 100)
            ),
          },
          {
            type: "SGST",
            amount: roundToTwo(
              ((item.mrp * item.quantity * Number(item.batchInfo.sgst)) / 100) *
                ((100 - discountInfo.discount) / 100)
            ),
          },
        ],
        cgstAfterDiscount: roundToTwo(
          ((item.mrp * item.quantity * Number(item.batchInfo.cgst)) / 100) *
            ((100 - discountInfo.discount) / 100)
        ),
        sgstAfterDiscount: roundToTwo(
          ((item.mrp * item.quantity * Number(item.batchInfo.sgst)) / 100) *
            ((100 - discountInfo.discount) / 100)
        ),
        totalAfterDiscount: roundToTwo(
          item.mrp * item.quantity * ((100 - discountInfo.discount) / 100)
        ),
        priceAfterDiscount: roundToTwo(
          item.mrp * item.quantity * ((100 - discountInfo.discount) / 100)
        ),
      };
    });
    dispatch(addProductsToOrder(items));
    let approver = discountState.discretionaryDiscount.approvers.find(
      (item: any) => item.name === data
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
      planCategory: DiscountApplyingAs.DiscretionaryDiscount,
      approverInfo: { ...approver },
    };
    dispatch(addDiscountToOrder(tempDiscountInfo));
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

  return (
    <div className="pl-4 flex flex-col gap-2">
      <div className="text-base font">Add Discount</div>
      <div className="flex gap-2">
        <Select
          className="w-48"
          placeholder="Select Discount Type"
          disabled={discountState.discountType !== null}
          value={discountState.discountType}
          onChange={(e: any) =>
            discountDispatch({ type: "discountType", value: e })
          }
          options={discountOptions}
        ></Select>
        {discountState.discountType === null ? (
          <span></span>
        ) : (
          <>
            {discountState.discountType === "discount_plans" ? (
              <div>
                {discountState.discountPlans.activePlan &&
                Object.keys(discountState.discountPlans.activePlan).length >
                  0 ? (
                  <div className="px-2 font-semibold text-lg bg-background rounded-lg flex items-center">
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
                        icon={<InformationCircleIcon width={20} height={20} />}
                      ></Button>
                    </Popover>
                  </div>
                ) : (
                  <DebounceSelect
                    value={discountState.discountPlans.activePlan}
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
                )}
              </div>
            ) : (
              <div>
                {discountState.discretionaryDiscount.approver !== null ? (
                  <div className="px-2 font-semibold text-lg bg-background rounded-lg flex items-center">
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
                        icon={<InformationCircleIcon width={20} height={20} />}
                      ></Button>
                    </Popover>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <div
                      data-error={`${discountError.show ? "true" : "false"}`}
                      className={`discount-group-wrapper relative ${
                        discountError.show ? "discount-group-error" : ""
                      }`}
                    >
                      <Group compact style={{ width: 260 }}>
                        <Select
                          value={discountType.type}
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
                          suffix={
                            discountType.type === "percentage" ? "%" : "₹"
                          }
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
                    <div className="flex items-center gap-2">
                      <Select
                        className="w-48"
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
                          )
                        )}
                      </Select>
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
        {discountState.discountType !== null && (
          <Button
            className="rounded-md bg-red-500 text-white border-none"
            disabled={activeDiscount.discountStatus === "Approved"}
            onClick={() => handleClear()}
          >
            Clear Discount
          </Button>
        )}
      </div>
    </div>
  );
};

export default ApplyDiscountOnOrder;
