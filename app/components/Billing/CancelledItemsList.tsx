import { useState, useEffect, useCallback } from "react";
import {
  DiscountType,
  LineItemStatus,
  MedexOrderStatus,
  MedexOrderType,
} from "../../models/MedexOrder";
import AlertMesseages from "./AlertMesseages";
import Slider from "./slider";
import TaxModal from "./TaxModal";
import { useAppSelector } from "../../redux/hooks";
import iamService from "../../services/iam.service";
import TrackApprovalsSlider from "./TrackApprovalsSlider";
import { Sku_Type } from "../../models/MedexSku";
import ordersService from "../../services/orders.service";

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
  cancelApproval,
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

  const openTaxModal = () => {
    setopen(true);
  };

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  useEffect(() => {
    let localSponshipAmount = 0;
    (async () => {
      if (tableItemData?.length > 0) {
        const taxGroups = (await iamService.getTaxGroups())?.data?.taxGroups;
        tableItemData?.map((data: any) => {
          if (data.itemType == "package") {
            let totalPackageTaxAmount = 0,
              totalPackageNetAmount = 0;

            data?.inclusions?.map((inc: any) => {
              const { taxAmount, taxGroup } = getTaxAmount(inc, taxGroups);
              totalPackageTaxAmount += taxAmount;
              // totalPackageNetAmount += taxAmount + inc.price;
              data.taxGroup = taxGroup;
              localSponshipAmount = data?.sponsorshipInfo?.sponsorship
                ? (Number(data?.sponsorshipInfo?.sponsorship) *
                  (taxAmount + inc.price)) /
                100
                : data?.employerToPay
                  ? data?.employerToPay
                  : 0;

              data.sponsorshipAmount = Number(localSponshipAmount.toFixed(2));
              //setCorporateTaxAmount(localSponshipAmount)
            });

            data.taxAmount = totalPackageTaxAmount;
            if (
              ApiData?.orderType === MedexOrderType.RETAIL ||
              ApiData?.orderType === MedexOrderType.CUSTOM
            ) {
              data.netValue = Number(data?.price * data?.quantity) + Number(data?.taxAfterDiscount);

            }
            if (ApiData?.orderType === MedexOrderType.CORPORATE_AGREEMENT) {
              data.sponsorshipAmount = Number(data?.sponsorshipInfo?.sponsorship) * Number(data?.price * data?.quantity) / 100
              data.netValue = Number(data?.price * data?.quantity) + Number(data?.taxAfterDiscount);
              data.totalAfterDiscount =
                data?.netValue - data?.sponsorshipAmount;
            }
          } else if (ApiData.orderType === MedexOrderType.RETAIL) {
            const { taxAmount, taxGroup, taxAfterDiscount } = getTaxAmount(
              data,
              taxGroups
            );
            const netValue =
              (taxAmount ? taxAmount : 0) + (data.price ? data.price : 0);
            const netValueAfterDiscount =
              (Number(taxAfterDiscount) ? Number(taxAfterDiscount) : 0) +
              (Number(data?.priceAfterDiscount) >= 0
                ? Number(data?.priceAfterDiscount)
                : Number(data?.price)
                  ? Number(data?.price)
                  : 0);
            // console.log({ taxAmount, netValue, netValueAfterDiscount }, `taxamount`);
            data.taxAmount = taxAmount;
            data.taxAfterDiscount = Number(taxAfterDiscount) ? Number(taxAfterDiscount).toFixed(2) : 0;
            data.netValue = netValue;
            data.taxGroup = taxGroup;
            data.totalAfterDiscount = netValueAfterDiscount;
          } else if (ApiData?.orderType === MedexOrderType.CUSTOM) {
            data.taxAmount = 0;
            data.taxAfterDiscount = 0;
            data.netValue = data?.price ? data?.price : 0;
            data.totalAfterDiscount = data?.netValue
              ? data?.netValue
              : data?.price;
          }
        });
        updateMappedItems();
      }
    })();
  }, [tableItemData?.length, cancelledItems?.length]);

  const updateMappedItems = useCallback(() => {
    setMappedItems([...tableItemData]);
  }, [tableItemData?.length, cancelledItems?.length]);

  const getTaxAmount = (contest: any, taxGroups: any) => {
    const taxGroup = taxGroups.find(
      (group: any) => group?.taxGroupId === contest?.taxGroupInfo?.taxGroupId
    );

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
                    {ApiData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT &&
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
                            {/* {contest?.netValue
                              ? isFloat(Number(contest?.netValue)) ? Number(contest?.netValue)?.toFixed(2) : Number(contest?.netValue) + '.00'
                              : "---"} */}
                            {
                              contest.totalAfterDiscount
                                ? isFloat(Number(contest.totalAfterDiscount))
                                  ? (Number(contest.totalAfterDiscount) - Number(contest.sponsorshipAmount)).toFixed(2)
                                  : Number(contest.totalAfterDiscount) - Number(contest.sponsorshipAmount) + '.00'
                                : (contest.netValue
                                  ? isFloat(Number(contest.netValue))
                                    ? Number(contest.netValue).toFixed(2)
                                    : Number(contest.netValue) + '.00'
                                  : "---")
                            }
                          </td>

                          {ApiData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT &&
                            ApiData?.status ===
                            MedexOrderStatus.CANCELLATION_IN_PROGRESS ? (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                              {isFloat(Number(contest?.totalAfterDiscount ? contest?.totalAfterDiscount : contest.netValue) - Number(contest?.sponsorshipAmount)) ?
                                (Number(contest?.totalAfterDiscount ? contest?.totalAfterDiscount : contest.netVAlue) - Number(contest?.sponsorshipAmount)).toFixed(2) :
                                (Number(contest?.totalAfterDiscount ? contest?.totalAfterDiscount : contest.netVAlue) - Number(contest?.sponsorshipAmount)) + '.00'}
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
                              contest.totalAfterDiscount
                                ? isFloat(Number(contest.totalAfterDiscount))
                                  ? Number(contest.totalAfterDiscount).toFixed(2)
                                  : Number(contest.totalAfterDiscount) + '.00'
                                : (contest.netValue
                                  ? isFloat(Number(contest.netValue))
                                    ? Number(contest.netValue).toFixed(2)
                                    : Number(contest.netValue) + '.00'
                                  : "---")
                            }
                            {/* {
                              isFloat(Number(contest?.netValue)) ? Number(contest?.netValue)?.toFixed(2) : contest?.netValue + '.00'
                            } */}



                            {/* {contest?.totalAfterDiscount >= 0
                              ? contest?.totalAfterDiscount > 0
                                ? Number(contest?.totalAfterDiscount?.toFixed(2))
                                : (
                                  Number(contest?.priceAfterDiscount?.toFixed(2)) *
                                  Number(contest?.quantity?.toFixed(2)) +
                                  Number(contest?.taxAfterDiscount?.toFixed(2))
                                )
                              : Number(contest?.netVAlue?.toFixed(2))} */}
                          </td>

                          {ApiData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT &&
                            ApiData?.status ===
                            MedexOrderStatus.CANCELLATION_IN_PROGRESS ? (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">

                              {isFloat(Number(contest?.totalAfterDiscount ? contest?.totalAfterDiscount : contest.netVAlue) - Number(contest?.sponsorshipAmount)) ?
                                (Number(contest?.totalAfterDiscount ? contest?.totalAfterDiscount : contest.netVAlue) - Number(contest?.sponsorshipAmount)).toFixed(2) :
                                (Number(contest?.totalAfterDiscount ? contest?.totalAfterDiscount : contest.netVAlue) - Number(contest?.sponsorshipAmount)) + '.00'}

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