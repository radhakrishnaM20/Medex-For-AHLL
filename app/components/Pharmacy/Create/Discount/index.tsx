import { useEffect, useReducer, useState } from "react";
import { Button, InputNumber, message, Popover, Select } from "antd";

import DebounceSelect from "../CustomerData/DebounceVirtualSelect";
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
import { InformationCircleIcon } from "@heroicons/react/outline";
import ordersService from "../../../../services/orders.service";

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
  const discountOptions = [
    { key: 1, label: "Discount Plans", value: "discount_plans" },
    {
      key: 2,
      label: "Discretionary Discount",
      value: "discretionary_discount",
    },
  ];
  const dispatch: AppDispatch = useAppDispatch();
  const getScopes = useAppSelector((state: RootState) => state?.preferences);
  const loggedInUser = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  const { activeDiscount, activeOrder } = useAppSelector(
    (state: RootState) => state.pharmacyOrders
  );
  const [discountState, discountDispatch] = useReducer(
    discountReducerFn,
    initialState
  );
  const [options, setOptions] = useState<any>([]);

  useEffect(() => {
    (async () => {
      if (getScopes?.length > 0) {
        const scopesFromPreference = getScopes?.filter(
          (AllScopes: any) =>
            AllScopes?.preferenceType === PREFERENCE_TYPES?.DISCOUNT_PLANS
        );
        let discountPlans =
          scopesFromPreference?.[0]?.preferenceInfo?.plans ?? [];
        discountPlans = discountPlans.map((item: any) => {
          return { label: item.planName, value: item.planId };
        });
        discountDispatch({ type: "plansList", value: discountPlans });
      }
    })();
  }, [getScopes]);

  useEffect(() => {
    if (activeDiscount && Object.keys(activeDiscount).length > 0) {
      discountDispatch({ type: "discountType", value:  activeDiscount.planName === "Discretionary Discount" ? "discretionary_discount" : "discount_plans" });
      discountDispatch({
        type: "approval",
        value: activeDiscount.isApprovalRequired,
      });
      if (activeDiscount.planName === "Discretionary Discount") {
        discountDispatch({ type: "percent", value: activeDiscount.discountInfo.discount });
        discountDispatch({ type: "discretionaryApprover", value: "abc" });
      } else {
        discountDispatch({
          type: "activePlan",
          value: { label: activeDiscount.planName, value: activeDiscount.planId },
        });
      }
    } else {
      discountDispatch({ type: "discountType", value: discountState.discountType !== null ? discountState.discountType : null });
      discountDispatch({ type: "activePlan", value: null });
    }

    if (activeOrder && Object.keys(activeOrder).length > 0) {
      let changeLog = activeDiscount.discountStatus === "Approved";
      if (changeLog) {
        discountDispatch({ type: "approval", value: false });
      }
    }
  }, [activeDiscount, activeOrder]);

  const handleChange = (e: any): any => {
    if (e.length > 2) {
      let filter = discountState.discountPlans.plansList.filter((item: any) =>
        item.label.toLowerCase().includes(e.toLowerCase())
      );
      return [...filter];
    }
    return [...discountState.discountPlans.plansList];
  };

  async function getDiscountPlanData(data: any): Promise<any> {
    const planInfo = await iamService.getDiscountPlanInfo(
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
              ((Number(item.unitPrice) *
                item.quantity *
                Number(item.batchInfo.gstPer)) /
                100) *
                ((100 - item.discountInfo.discount) / 100)
            ),
            totalAfterDiscount: roundToTwo(
              (Number(item.unitPrice) * item.quantity +
                (Number(item.unitPrice) *
                  item.quantity *
                  Number(item.batchInfo.gstPer)) /
                  100) *
                ((100 - item.discountInfo.discount) / 100)
            ),
            priceAfterDiscount: roundToTwo(
              (Number(item.unitPrice) * item.quantity) * ((100 - item.discountInfo.discount) / 100)
            ),
          };
        } else {
          return {
            ...item,
            priceAfterDiscount: roundToTwo(
              (Number(item.unitPrice) * item.quantity) - item.discountInfo.discount
            ),
            taxAfterDiscount: roundToTwo(
              (((Number(item.unitPrice) * item.quantity) - item.discountInfo.discount) * (Number(item.batchInfo.gstPer) / 100))
            ),
            totalAfterDiscount: roundToTwo(
              ((Number(item.unitPrice) * item.quantity) - item.discountInfo.discount) + 
              (((Number(item.unitPrice) * item.quantity) - item.discountInfo.discount) * (Number(item.batchInfo.gstPer) / 100))
            )
          };
          
        }
      } else {
        return { ...item };
      }
    });
    if (items.some((item: any) => item.priceAfterDiscount < 0)) {
      message.error("Discount not applicable for items which has less price than discount", 500);
      discountDispatch({ type: "activePlan", value: null });
      dispatch(addDiscountToOrder({}));
    } else {
      discountDispatch({ type: "approval", value: data.isApprovalRequired });
      dispatch(addDiscountToOrder({...data, discountStatus: DiscountStatus.pending}));
      dispatch(addProductsToOrder(items));
    }
  }

  async function getDiscretionayDiscountCheck(data: any) {
    const getApproverList: any = await iamService.getApprovalAuthorityList(
      loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      ApprovalType.PHARMACY_DISCRETIONARY_APPROVAL,
      parseFloat(data.target.value)
    );
    let tempApproverListWithCount = getApproverList?.data?.list?.hierarchyList;
    if (!tempApproverListWithCount?.length) {
      message.error(
        "No approver for added discount, please add another discount",
        500
      );
      discountDispatch({ 
        type: "discretionaryApprovers",
        value: []
      })
      return;
    } else {
      for (let i = 0; i < tempApproverListWithCount?.length; i++) {
        const getCount = await ordersService.isApproverAllowedToApprove(
          tempApproverListWithCount[i]?.email,
          tempApproverListWithCount[i]?.count
        );
        tempApproverListWithCount[i].countsUsed =
          getCount?.data?.result?.countUsed;
        tempApproverListWithCount[i].countsRemaining =
          getCount?.data?.result?.countRemaining;
        tempApproverListWithCount[i].isCapableToApprove =
          getCount?.data?.result?.isCapableToApprove;
      }
      discountDispatch({
        type: "discretionaryApprovers",
        value: tempApproverListWithCount,
      });
    }
  }

  async function handleDiscountChange(e: any, type: string) {
    switch (type) {
      case "plans":
        let result: any = await getDiscountPlanData(e);
        if (result.isValid) {
          discountDispatch({ type: "activePlan", value: e });
          addDiscountToLineItems(result.data);
        } else {
          discountDispatch({ type: "activePlan", value: null });
          message.error("Discount is not Applicable to Line Items", 500);
        }
        break;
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
          (item.unitPrice * item.quantity * Number(item.batchInfo.gstPer)) / 100
        ),
        totalAfterDiscount: roundToTwo(
          item.unitPrice * item.quantity +
            (item.unitPrice * item.quantity * Number(item.batchInfo.gstPer)) /
              100
        ),
        priceAfterDiscount: roundToTwo(
          item.unitPrice * item.quantity),
      };
    });
    discountDispatch({ type: null });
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
          ((item.unitPrice * item.quantity * Number(item.batchInfo.gstPer)) /
            100) *
            ((100 - discountInfo.discount) / 100)
        ),
        totalAfterDiscount: roundToTwo(
          (item.unitPrice * item.quantity +
            (item.unitPrice * item.quantity * Number(item.batchInfo.gstPer)) /
              100) *
            ((100 - discountInfo.discount) / 100)
        ),
        priceAfterDiscount: roundToTwo(
          (item.unitPrice * item.quantity) * ((100 - discountInfo.discount) / 100)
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

  return (
    <div className="pl-4 flex flex-col gap-2">
      <div className="text-base font">Add Discount</div>
      <div className="flex items-center gap-2">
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
        <>
          {discountState.discountType === null ? (
            <></>
          ) : (
            <>
              {discountState.discountType === "discount_plans" ? (
                <div>
                  { discountState.discountPlans.activePlan && Object.keys(discountState.discountPlans.activePlan).length >
                  0 ? (
                    <div className="p-2 font-semibold text-lg bg-background rounded-lg flex items-center">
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
                                {discountState.isApproverReqd
                                  ? (activeDiscount.discountStatus === "Approved" ? "Discount Approved" : (activeDiscount.discountStatus === "Discount_Rejected" ? "Discount Rejected" : "Discount Applied"))
                                  : (activeDiscount.discountStatus === "Approved" ? "Discount Approved" : (activeDiscount.discountStatus === "Discount_Rejected" ? "Discount Rejected" : "Discount Applied"))}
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
                            <InformationCircleIcon width={20} height={20} />
                          }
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
                        setOptions([...discountState.discountPlans.plansList]);
                        discountDispatch({ type: "activePlan", value: null });
                      }}
                      className="w-72"
                    />
                  )}
                </div>
              ) : (
                <div>
                  {discountState.discretionaryDiscount.approver !== null ? (
                    <div className="p-2 font-semibold text-lg bg-background rounded-lg flex items-center">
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
                            Discount percent: <span className="text-gray-900">{activeDiscount.discountInfo.discount}%</span>
                          </span>
                          <span className="pl-2 text-base font-normal text-gray-600">
                            Status:{" "}
                            <span className="text-gray-900">
                              {(activeDiscount.discountStatus === "Approved" ? "Discount Approved" : ( activeDiscount.discountStatus === "Discount_Rejected" ?  "Approval Rejected" : "Discount Pending"))}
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
                          <InformationCircleIcon width={20} height={20} />
                        }
                      ></Button>
                    </Popover>
                  </div>
                  ) : (
                    <div className="flex gap-2">
                      <InputNumber<number>
                        min={0}
                        max={100}
                        className="w-44 rounded-md"
                        precision={2}
                        value={discountState.discretionaryDiscount.percent}
                        placeholder="Enter Discount Percent"
                        formatter={(value) => `${value}`}
                        parser={(value) =>
                          value?.replace("%", "") as unknown as number
                        }
                        onBlur={(e: any) =>
                          handleDiscountChange(e, "discretion")
                        }
                        onChange={(e: any) =>
                          discountDispatch({ type: "percent", value: e })
                        }
                      />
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
                  )}
                </div>
              )}
            </>
          )}
        </>
        {discountState.discountType !== null && (
            <Button
              className="rounded-md bg-red-500 text-white border-none"
              disabled={ activeDiscount.discountStatus === "Approved" }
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
