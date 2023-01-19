import { useState, useEffect, useCallback } from "react";
import {
  DiscountStatus,
  DiscountType,
  LineItemStatus,
  MedexOrderStatus,
  MedexOrderType,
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
  setApprovalsList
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
  const [getDiscountMode, setDiscountMode] = useState(null);
  const [corporateTaxAmount, setCorporateTaxAmount] = useState<number>(0);
  const [customAttributes, setCustomAttributes] = useState("");
  const [retailPackageSlider,setRetailPackageSlider]=useState(false)
  const [retailPackageInclusion,setRetailPackageInclusion]=useState([]);
  const [retailPackageItemId,setRetailPackageItemId] = useState();
  const [isWaiveOffEnabled,setIsWaiveOffEnabled]=useState(false)
  const [approvalListOrders, setApprovalListOrders] = useState<any>();
  const openTaxModal = () => {
    setopen(true);
  };


  const getWaiveOffEnableStatus=async()=>{
    const waiveOffPreference=await iamService.getPreferenceByPreferenceType(PREFERENCE_TYPES.REGISTRATION_FEE_WAIVE_OFF)
    console.log(waiveOffPreference,'data for waive of')
    setIsWaiveOffEnabled(waiveOffPreference?.preferenceInfo?.isEnabled)
  }

  useEffect(()=>{
    getWaiveOffEnableStatus()
  },[])

  

  let isEditable =
    (ApiData?.orderType === MedexOrderType.RETAIL ||
      ApiData?.orderType === MedexOrderType.CUSTOM) &&
    (ApiData?.status === MedexOrderStatus.OPEN ||
      ApiData?.status === MedexOrderStatus.NEW) &&
    !disable;

  const deleteItems = async (itemId: any, e: any, rateCardId: any) => {
    e.preventDefault();

    if (tableItemData?.length > 1) {
      let newTableItemData = tableItemData?.filter((value: any) => {
        if (
          value.itemId !== itemId ||
          (value.rateCardInfo.rateCardId !== rateCardId &&
            value.itemId == itemId)
        ) {
          return value;
        }
      });
      setTableItemData(newTableItemData);
    } else {
      setAlertMessageStatus(true);
      setAlertMessage("you cannot delete all items...!");
    }
  };
  const waveOffRegistrationFee=(e:any,contest:any)=>{
    let tempTableItemData=[...tableItemData]
    if(e===true){
      tempTableItemData[0].isWaivedOff=true
      tempTableItemData[0].isDiscountApplicable=true
      tempTableItemData[0].discountInfo.discountType=DiscountType.PERCENTAGE
      tempTableItemData[0].discountInfo.discount=100
      tempTableItemData[0].priceAfterDiscount=0
      tempTableItemData[0].totalAfterDiscount=0
    }
    else{
      tempTableItemData[0].isWaivedOff=true
      tempTableItemData[0].isDiscountApplicable=false
      tempTableItemData[0].discountInfo.discountType=''
      tempTableItemData[0].discountInfo.discount=0
      tempTableItemData[0].priceAfterDiscount=contest.price
      tempTableItemData[0].totalAfterDiscount=contest.price
    }
    setTableItemData(tempTableItemData)

  }

  const quantityIncrementhanler = async (idx: any, itemId: any) => {
    if (itemId === tableItemData[idx]?.itemId) {
      tableItemData[idx].quantity = tableItemData[idx]?.quantity + 1;

      if (
        tableItemData[idx].discountInfo.discountType == DiscountType.PERCENTAGE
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
        tableItemData[idx].discountInfo.discountType == DiscountType.RUPEE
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

      // if (tableItemData[idx].discountInfo.discountType === "PERCENTAGE") {
      //   tableItemData[idx].priceAfterDiscount =
      //     tableItemData[idx].unitPrice * tableItemData[idx].quantity -
      //     (tableItemData[idx].unitPrice *
      //       tableItemData[idx].quantity *
      //       tableItemData[idx].discountInfo.discount) /
      //     100;

      //   tableItemData[idx].price =
      //     tableItemData[idx].unitPrice * tableItemData[idx].quantity;
      // } else if (tableItemData[idx].discountInfo.discountType === "RUPEE") {
      //   if(tableItemData[idx].discountInfo.discount>tableItemData[idx].unitPrice * tableItemData[idx].quantity){
      //     tableItemData[idx].priceAfterDiscount =0
      //   }else{

      //     tableItemData[idx].priceAfterDiscount =
      //       tableItemData[idx].unitPrice * tableItemData[idx].quantity -
      //       tableItemData[idx].discountInfo.discount;
      //     tableItemData[idx].price =
      //       tableItemData[idx].unitPrice * tableItemData[idx].quantity;
      //   }

      // } else {
      //   tableItemData[idx].price =
      //     tableItemData[idx]?.unitPrice * tableItemData[idx]?.quantity;

      // }
    }
    // setMappedItems([...mappedItems])
    setTableItemData([...tableItemData]);
  };
  const quantityDecrementhanler = async (idx: any) => {
    let tableData = [...tableItemData];
    if (tableData[idx].quantity > 1) {
      tableData[idx].quantity = tableData[idx]?.quantity - 1;
      if (tableData[idx].discountInfo.discountType == DiscountType.PERCENTAGE) {
        tableData[idx].priceAfterDiscount =
          tableData[idx].unitPrice * tableData[idx].quantity -
          (tableData[idx].unitPrice *
            tableData[idx].quantity *
            tableData[idx].discountInfo.discount) /
            100;

        tableData[idx].price =
          tableData[idx].unitPrice * tableData[idx].quantity;
      } else if (
        tableItemData[idx].discountInfo.discountType == DiscountType.RUPEE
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

      // if (tableData[idx].discountInfo.discountType === "PERCENTAGE") {
      //   tableData[idx].priceAfterDiscount =
      //     tableData[idx].unitPrice * tableData[idx].quantity -
      //     (tableData[idx].unitPrice *
      //       tableData[idx].quantity *
      //       tableData[idx].discountInfo.discount) /
      //     100;

      //   tableData[idx].price =
      //     tableData[idx].unitPrice * tableData[idx].quantity;

      //   // tableData[idx].price =
      //   //   tableData[idx].unitPrice * tableData[idx].quantity -
      //   //   tableData[idx].unitPrice * tableData[idx].quantity;
      // } else if (tableData[idx].discountInfo.discountType === "RUPEE") {
      //   if(tableData[idx].discountInfo.discount>tableData[idx].unitPrice * tableData[idx].quantity){
      //     tableData[idx].priceAfterDiscount =0
      //   }else{
      //     tableData[idx].priceAfterDiscount =
      //       tableData[idx].unitPrice * tableData[idx].quantity -
      //       tableData[idx].discountInfo.discount;
      //     tableData[idx].price =
      //       tableData[idx].unitPrice * tableData[idx].quantity;

      //   }
      //   //   tableData[idx].price =
      //   //     tableData[idx].unitPrice * tableData[idx].quantity;
      // } else {
      //   tableData[idx].price =
      //     tableData[idx].unitPrice * tableData[idx].quantity;
      // }
    }
    setTableItemData(tableData);
  };
  const checkBoxHandler = (e: any, context: any, idx: any) => {
    if (e.target.checked) {
      // if (
      //   cancelledItems?.some((items: any) => {
      //     items.itemId === context?.itemId;
      //   }).length === 0
      // ) {
      //   alert("12")
      //   cancelledItems.push(context);
      // } else if (cancelledItems.length === 0) {

      //   cancelledItems.push(context);
      //   setCancelledItems(cancelledItems)
      // }
      // const objcount = cancelledItems?.some((items: any) => {
      //   items.itemId === context?.itemId;
      // });

      if (
        cancelledItems?.some(
          (value: any) =>
            value.itemId === context?.itemId &&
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
          }
        });
      } else {
        context.status = LineItemStatus.CANCEL_REQUESTED;
        context.cancelRequestRaised = true;
        context.orderId = ApiData?.orderId;
        cancelledItems?.push(context);
        // setCancelledItems(cancelledItems);
      }

      // mappedItems?.map((cancelItem: any) => {
      //   if (cancelItem.itemId === context.itemId) {
      //     cancelItem.status = LineItemStatus.CANCEL_REQUESTED;
      //     cancelItem.cancelRequestRaised = true;
      //     cancelItem.orderId = ApiData?.orderId;
      //   }
      // });
      // setCancelledItems([...cancelledItems]);
    } else {
      cancelledItems.map((cancelItem: any) => {
        if (
          cancelItem?.itemId === context?.itemId &&
          cancelItem?.rateCardInfo?.rateCardId ===
            context?.rateCardInfo?.rateCardId
        ) {
          context.status = LineItemStatus.CREATED;
          context.cancelRequestRaised = false;
        }
      });
      // let newTableItemData = cancelledItems?.filter(
      //   (value: any) => value.itemId !== context?.itemId
      // );
      // setCancelledItems({ ...context, cancelRequestRaised: false, status: LineItemStatus.CREATED });
      // mappedItems?.map((cancelleditem: any) => {
      //   if (cancelleditem?.itemId === context?.itemId) {
      //     // alert('hello');
      //     cancelleditem.cancelRequestRaised = false;
      //     cancelleditem.status = LineItemStatus.CREATED;
      //   }
      // });
    }
    setCancelledItems([...cancelledItems]);

    // else if(e.target.checked && ApiData.status === MedexOrderStatus.CANCELLATION_IN_PROGRESS){
    //   tableItemData?.map((item: any) => {
    //     item.cancelRequestRaised = true;
    //     item.status === LineItemStatus.CANCEL_REQUESTED
    //     setTableItemData([...tableItemData])
    //   })

    // }

    // else if(e.target.unChecked && ApiData.status === MedexOrderStatus.CANCELLATION_IN_PROGRESS){
    //   alert("check")
    //   tableItemData?.map((item: any) => {
    //     item.cancelRequestRaised = true;
    //     item.status === LineItemStatus.CREATED
    //     setTableItemData([...tableItemData])
    //   })
    // }
  };

  const settingTotalAmount = (e: any, contest: any, idx: any) => {
    setPriceOfItemForCustom(e.target.value);
    if (e.target.value < 0) {
      e.target.value = 0;
    }

    // tableItemData?.forEach((items: any) => {
    //   if( items?.unitPrice >= items?.maxCustomPrice){
    // items.unitPrice =  Number(e.target.value) ? ((items?.unitPrice <= items?.maxCustomPrice) ? Number(e.target.value): items?.maxCustomPrice ) : 10;
    // items.price = items.quantity * items.unitPrice;
    // items.netValue = items.quantity * items.unitPrice
    // console.log(items, "item of changed price");
    //   return items?.unitPrice;
    //    }

    // });

    tableItemData?.forEach((items: any) => {
      if (items.itemId === contest.itemId) {
        if (items?.maxCustomPrice >= Number(e.target.value)) {
          setAlertMessage("enter amount less than Maximum ");
          // setopen(true);
          items.unitPrice = Number(e.target.value) ? Number(e.target.value) : 0;
          items.price = items.quantity * items.unitPrice;
          items.netValue = items.quantity * items.unitPrice;
        } else {
          setAlertMessageStatus(true);
          setAlertMessage("You can't enter more than maximum Unit Price");

          return items?.maxCustomPrice;
        }
      }
    });

    setTableItemData([...tableItemData]);
  };

  const showSlider = (contest: any) => {
    setShow(true);
    setSliderInclusions(contest);
  };
  const showTrackApprovalsSlider = async (e: any) => {
    const getApprovalsList = await ordersService.getApprovalLog(ApiData?.orderId).then((res) => 
    {console.log(res.data.approvalList, "approval list orders")
    setApprovalListOrders(res.data.approvalList.changeLog)
    }
    )
    console.log(approvalsList, "get approver details for order cancellation4")
    setShowApprovalsSlider(true);
  };
  const showRetailPackageSlider = (contest: any) => {
    setRetailPackageSlider(true);
    setRetailPackageInclusion(contest);
  };
  const showCustomSlider = (contest: any) => {
    setCustomShow(true);
    setCustomAttributes(contest);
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
  return (
    <>
      <div className="flex flex-col border p-4">
        {ApiData.status === MedexOrderStatus.CANCELLATION_IN_PROGRESS ||
        ApiData.status === MedexOrderStatus.EMI_APPROVAL_IN_PROGRESS ||
        ApiData.status === MedexOrderStatus.DISCOUNT_PENDING ? (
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
                <thead className="bg-background">
                  <tr>
                    <th
                      scope="col"
                      className="px-4 py-3 text-left text-xs font-medium  tracking-wider"
                    >
                      SL. NO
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

                    {/* {ApiData?.orderType === MedexOrderType.CUSTOM ? (
                      <th
                        scope="col"
                        className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                      >
                        Item Name
                      </th>
                    ) : null} */}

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
                    {ApiData?.orderType === MedexOrderType.CUSTOM ? (
                      <th
                        scope="col"
                        className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                      >
                        Maximum UnitPrice
                      </th>
                    ) : null}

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
                      Home Collection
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
                      Gross VALUE
                    </th>
                    {isDiscountEnabled ? (
                      <th
                        scope="col"
                        className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                      >
                        Discounted Gross Value
                      </th>
                    ) : null}

                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                    >
                      TAX AMOUNT
                    </th>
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
                <tbody className="bg-gray-100 divide-y divide-gray-200">
                  {mappedItems ? (
                    mappedItems?.map((contest: any, idx: any) => {
                      const message = "No items Added";
                      return (
                        <tr
                          key={idx}
                          // className={
                          //   (ApiData?.status === MedexOrderStatus.OPEN ||
                          //     ApiData?.status === MedexOrderStatus.NEW) &&
                          //   ApiData?.orderType !==
                          //     MedexOrderType?.CORPORATE_AGREEMENT
                          //     ? ""
                          //     : (
                          //         ApiData?.orderType ===
                          //           MedexOrderType?.CORPORATE_AGREEMENT ||
                          //         ApiData?.lineItems?.filter(
                          //           (items: any) =>
                          //             items.itemId === contest?.itemId &&
                          //             items.status ===
                          //               LineItemStatus.CANCEL_REQUESTED
                          //         )
                          //           ? true
                          //           : false
                          //       )
                          //     ? "bg-gray-100"
                          //     : ""
                          // }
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
                          {MedexOrderType.CUSTOM === ApiData?.orderType ? (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                              <div>
                                {contest.inclusions &&
                                contest?.customAttributes ? (
                                  <a
                                    onClick={(e) => showCustomSlider(contest)}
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
                          {ApiData?.orderType === MedexOrderType.RETAIL ? (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                              {contest.inclusions?.length  ? (
                                  <a
                                    onClick={(e) => {showRetailPackageSlider(contest),
                                    localStorage.setItem("retailPackageItemId",
                                    contest?.itemId
                                    ),
                                    setRetailPackageItemId(contest?.itemId)
                                  }}
                                    className="underline text-grey-700 mt-2 mr-2 cursor-pointer capitalize"
                                  >
                                    {contest?.itemName}
                                  </a>
                                ) : (
                                  contest?.itemName
                                )}
                            </td>
                          ) : null}
                          {/* {ApiData?.orderType ===
                          MedexOrderType.CORPORATE_AGREEMENT ? (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                              <div>
                                {contest?.item?.itemName
                                  ? contest?.item?.itemName
                                  : contest?.itemName}
                              </div>
                             
                            </td>
                          ) : null} */}

                          {ApiData?.orderType === MedexOrderType.RETAIL ? (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                              {contest?.rateCardInfo?.rateCardName}
                            </td>
                          ) : null}

                          {ApiData?.status != MedexOrderStatus.NEW &&
                          ApiData?.status != MedexOrderStatus.OPEN ? (
                            <td
                              className={
                                // contest?.status === LineItemStatus.CREATED &&
                                //   contest?.cancelRequestRaised === true
                                //   ? "px-2 py-4 whitespace-nowrap text-md text-yellow-500"
                                //   :
                                contest?.status === LineItemStatus.CANCELLED
                                  ? "px-2 py-4 whitespace-nowrap text-md text-red-500"
                                  : contest?.status === LineItemStatus.CREATED
                                  ? "px-2 py-4 whitespace-nowrap text-md text-green-600"
                                  : contest?.status === LineItemStatus.FULFILLED
                                  ? "px-2 py-4 whitespace-nowrap text-md text-blue-600"
                                  : "px-2 py-4 whitespace-nowrap text-md text-gray-500"
                              }
                              // "px- py-4 whitespace-nowrap text-sm text-gray-500 "
                            >
                              {contest?.status}
                            </td>
                          ) : (
                            <p className="text-left pl-4"> -- </p>
                          )}

                          {MedexOrderType.CUSTOM === ApiData?.orderType ? (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                              {contest?.maxCustomPrice}
                            </td>
                          ) : null}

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
                              contest?.item?.itemPrice
                            ) : (
                              contest?.unitPrice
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
                                // className="inline-flex items-center mx-2 px-1.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-primary-300 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                                className={`${
                                  contest?.itemName !== "Registration_Fee"
                                    ? "inline-flex items-center mx-2 px-1.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-primary-300 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                                    : " pointer-events-none  inline-flex items-center mx-2 px-1.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-gray-300 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                                }`}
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
                                // className="inline-flex items-center mx-2 px-1.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-primary-300 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                                className={`${
                                  contest?.itemName !== "Registration_Fee"
                                    ? "inline-flex items-center mx-2 px-1.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-primary-300 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                                    : " pointer-events-none  inline-flex items-center mx-2 px-1.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-gray-300 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                                }`}
                              >
                                +
                              </button>
                            )}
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
                                    ApiData.status == MedexOrderStatus.NEW
                                  )
                                }
                                defaultChecked={contest?.collectSampleFromHome}
                                className="w-4 h-4 text-blue-600 ml-4 rounded border-gray-300 focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                              />
                            </td>
                          ) : contest?.inclusions?.length ? (
                            <td>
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
                            </td>
                          ) : (
                            <td className="pl-4 text-left">--</td>
                          )}
                          {console.log(
                            contest?.discountInfo,
                            DiscountType.PERCENTAGE,
                            "DiscountType.PERCENTAGE"
                          )}

                          {isDiscountEnabled ? (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                              {contest?.discountInfo?.isDiscountApplicable || (contest?.discountInfo?.discount>0 && contest?.discountInfo?.discountType) ? (
                                <div className="flex">
                                  <p>
                                    {contest?.discountInfo?.discount}
                                    {contest?.discountInfo?.discountType ==
                                    DiscountType.PERCENTAGE
                                      ? "%"
                                      : "₹"}
                                  </p>

                                  <div>
                                    {/* <p>
                                      {contest?.discountInfo?.discountType ===
                                        DiscountType.percentage
                                        ? "%"
                                        : contest?.discountInfo
                                          ?.discountType ===
                                          DiscountType.rupee
                                          ? "₹"
                                          : "--"}
                                    </p> */}
                                  </div>
                                </div>
                              ) : (
                                "Not Applicable"
                              )}
                            </td>
                          ) : null}

                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {Number(contest?.unitPrice) *
                              Number(tableItemData?.[idx]?.quantity)}
                          </td>
                          {!isDiscountEnabled ? null : ApiData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? null : (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                              {contest?.discountInfo?.isDiscountApplicable || (contest?.discountInfo?.discount>0 && contest?.discountInfo?.discountType)
                                ? Number(
                                    contest?.priceAfterDiscount >= 0
                                      ? Math.round(contest?.priceAfterDiscount)
                                      : contest?.price
                                      ? Math.round(contest?.price)
                                      : 0
                                )
                                : "Not Applicable"}
                            </td>
                          )}

                          <td className="px-2  whitespace-nowrap text-sm mt-4 text-gray-500 flex">
                            {contest.taxAfterDiscount >= 0
                              ? Math.round(contest.taxAfterDiscount)
                              : contest.taxAmount
                              ? Math.round(contest.taxAmount)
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
                          {ApiData?.orderType ===
                          MedexOrderType.CORPORATE_AGREEMENT ? (
                            <td
                              scope="col"
                              className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                            >
                              {Math.round(contest?.sponsorshipAmount)}
                              <span>
                                ({contest?.sponsorshipInfo?.sponsorship}%)
                              </span>
                            </td>
                          ) : null}

                          {ApiData?.orderType ===
                          MedexOrderType.CORPORATE_AGREEMENT ? (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                              {contest?.netValue
                                ? Math.round(contest?.netValue)
                                : "---"}
                            </td>
                          ) : (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                              {contest?.totalAfterDiscount >= 0
                                ? Math.round(contest.totalAfterDiscount)
                                : contest?.netValue
                                ? Math.round(contest?.netValue)
                                : "---"}
                            </td>
                          )}

                          {(ApiData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT &&
                            ApiData?.status === MedexOrderStatus.OPEN) ||
                          (ApiData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT &&
                            ApiData?.status === MedexOrderStatus.NEW) ? (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                              {Math.round(
                                contest?.netValue
                                  ? contest?.netValue
                                  : contest.totalAfterDiscount
                              ) -
                                Math.round(
                                  contest?.sponsorshipAmount
                                    ? contest?.sponsorshipAmount
                                    : 0
                                )}
                            </td>
                          ) : null}
                              {console.log(contest,'contest data in item list')}
                          {isEditable || contest?.itemType===Sku_Type.REGISTRATION ?  (
                            <td
                              className="px-2 py-3 whitespace-nowrap  text-sm text-gray-600 "
                              colSpan={3}
                            >
                              {isEditable && ApiData?.orderType === MedexOrderType?.CUSTOM &&
                                ApiData?.status ==
                                MedexOrderStatus.OPEN ? null : (ApiData?.status ===
                                  MedexOrderStatus.OPEN &&
                                  contest?.itemName !== "Registration_Fee") ||
                                (ApiData?.status === MedexOrderStatus.NEW &&
                                  contest?.itemName !== "Registration_Fee") ? (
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
                              ) : 
                              contest?.itemType===Sku_Type.REGISTRATION && isWaiveOffEnabled ? 
                              <td>
                                <input className="form-check-input appearance-none h-4 w-4 border border-gray-300 rounded-sm bg-white checked:bg-blue-600 checked:border-blue-600 focus:outline-none transition duration-200 mt-1 align-top bg-no-repeat bg-center bg-contain float-left mr-2 cursor-pointer" 
                            type="checkbox"
                            disabled={!isEditable}
                            onChange={(e)=>waveOffRegistrationFee(e.target.checked,contest)}
                            defaultChecked={contest.isWaivedOff}
                            >
                            </input>
                              </td>
                              :
                              null}
                            </td>
                          ):null}
                        

                          {contest?.itemType === Sku_Type.REGISTRATION ? <td>
                            
                          </td> :
                           hidecancel === true ? (
                            ApiData?.status === MedexOrderStatus.PENDING ||
                            ApiData?.status === MedexOrderStatus.CLOSED ||
                            ApiData?.status ===
                              MedexOrderStatus.CANCELLATION_IN_PROGRESS ? (
                              ApiData?.lineItems?.some(
                                (items: any) => items.itemId === contest?.itemId
                              ) && contest?.cancelRequestRaised === true ? (
                                <td className="pr-4">
                                  <input
                                    type="checkbox"
                                    disabled={
                                      // contest?.cancelRequestRaised &&
                                      (ApiData?.status ===
                                        MedexOrderStatus?.CANCELLATION_IN_PROGRESS ||
                                        ApiData?.status ===
                                          MedexOrderStatus?.CLOSED ||
                                        ApiData?.status ===
                                          MedexOrderStatus?.CANCELLED) &&
                                      contest?.status ===
                                        LineItemStatus.CANCELLED
                                      // || 
                                      // contest?.status ===
                                      // LineItemStatus.CREATED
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
                                <td className="pr-4">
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
                            ApiData?.status === MedexOrderStatus.CLOSED ||
                            ApiData?.status ===
                              MedexOrderStatus.CANCELLATION_IN_PROGRESS ? (
                            ApiData?.lineItems?.some(
                              (items: any) => items.itemId === contest?.itemId
                            ) && contest?.cancelRequestRaised === true ? (
                              <td className="pr-4">
                                <input
                                  type="checkbox"
                                  disabled={
                                    // contest?.cancelRequestRaised &&
                                    (ApiData?.status ===
                                      MedexOrderStatus?.CANCELLATION_IN_PROGRESS ||
                                      ApiData?.status ===
                                        MedexOrderStatus?.CLOSED ||
                                      ApiData?.status ===
                                        MedexOrderStatus?.CANCELLED) &&
                                    contest?.status === LineItemStatus.CANCELLED
                                    // ||
                                    // contest?.status ===
                                    // LineItemStatus.CREATED
                                  }
                                  // checked={
                                  //   contest?.status !== LineItemStatus.CREATED
                                  //     ? true
                                  //     : false
                                  // }
                                  className="disabled: bg-gray-100 border-gray-100"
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
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td className="pl-5 pr-5 pb-5 text-end block text-md font-large text-gray-800 sm:mt-px sm:pt-4">
                        No Items Added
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
      <RetailPackageSlider
        show={retailPackageSlider}
        setShow={setRetailPackageSlider}
        inclusions={retailPackageInclusion}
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
        approvalsList={approvalsList}
        setApprovalsList={setApprovalsList}
        approvalListOrders={approvalListOrders}
      />
    </>
  );
};
export default RetailItemsList;
