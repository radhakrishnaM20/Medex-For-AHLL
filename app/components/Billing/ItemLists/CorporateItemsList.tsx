import { useState, useEffect, useCallback } from "react";
import {
  DiscountType,
  LineItemStatus,
  MedexOrderStatus,
  MedexOrderType,
  ValueTransferItemStatus,
} from "../../../models/MedexOrder";
import AlertMesseages from "../AlertMesseages";
import Slider from "../slider";
import TaxModal from "../TaxModal";
import { useAppSelector } from "../../../redux/hooks";
import { Printer } from "heroicons-react";
import CustomAttributes from "../customAtrributesSlider";
import TrackApprovalsSlider from "../TrackApprovalsSlider";
import ordersService from "../../../services/orders.service";
import Router from "next/router";
import router, { useRouter } from "next/router";
import { Sku_Type } from "../../../models/MedexSku";


let corpTaxAmountSum = 0;

const CorporateItemsList = ({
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
  const [packageItemId, setPackageItemId] = useState();
  const [getDiscountMode, setDiscountMode] = useState(null);
  const [corporateTaxAmount, setCorporateTaxAmount] = useState<number>(0);
  const [customAttributes, setCustomAttributes] = useState("");
  const [approvalListOrders, setApprovalListOrders] = useState<any>();
  const openTaxModal = () => {
    setopen(true);
  };

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  console.log(mappedItems, "mappedItems Item list");

  // useEffect(() => {
  //   let localSponshipAmount = 0;
  //   (async () => {
  //     if (tableItemData?.length > 0) {
  //       const taxGroups = (await taxGroupService.getTaxGroups())?.data
  //         ?.taxGroups;
  //       console.log("taxGroups: ", taxGroups);
  //       tableItemData?.map((data: any) => {
  //         console.log(data, "data from table")
  //         if (data.itemType == "package") {
  //           let totalPackageTaxAmount = 0,
  //             totalPackageNetAmount = 0;

  //           data?.inclusions?.map((inc: any) => {
  //             console.log(inc, "inc data for inclusion")
  //             const { taxAmount, taxGroup } = getTaxAmount(inc, taxGroups);
  //             console.log({ taxAmount, taxGroup }, `getTaxAmount`);
  //             totalPackageTaxAmount += taxAmount;
  //             totalPackageNetAmount += taxAmount + inc.price;

  //             data.taxGroup = taxGroup;
  //             console.log(
  //               "called length",
  //               tableItemData,
  //               totalPackageNetAmount
  //             );
  //             localSponshipAmount = data?.sponsorshipInfo?.sponsorship
  //               ? (Number(data?.sponsorshipInfo?.sponsorship) *
  //                 totalPackageNetAmount) /
  //               100
  //               : data?.employerToPay
  //                 ? data?.employerToPay
  //                 : 0;

  //             data.sponsorshipAmount = Math.round(localSponshipAmount);
  //             //setCorporateTaxAmount(localSponshipAmount)
  //             console.log(localSponshipAmount, `localSponshipAmount`);
  //           });

  //           data.taxAmount = totalPackageTaxAmount;
  //           if (ApiData?.orderType === MedexOrderType.RETAIL || ApiData?.orderType === MedexOrderType.CUSTOM) {
  //             data.netValue = totalPackageNetAmount ? totalPackageNetAmount : (data?.price)
  //           }
  //           if (ApiData?.orderType === MedexOrderType.CORPORATE_AGREEMENT) {
  //             data.netValue = totalPackageNetAmount ? totalPackageNetAmount : data?.price
  //             data.totalAfterDiscount = data?.netValue - data?.sponsorshipAmount;
  //             console.log("corporate totals ",
  //               totalPackageNetAmount,
  //               data?.price,
  //               data?.sponsorshipAmount,
  //               data.netValue)
  //             console.log("checkcheckcheck", data)
  //           }
  //         } else {
  //           const { taxAmount, taxGroup, taxAfterDiscount } = getTaxAmount(
  //             data,
  //             taxGroups
  //           );
  //           console.log(data?.price, `taxamount`);

  //           const netValue =
  //             (taxAmount ? taxAmount : 0) + (data.price ? data.price : 0);
  //           const netValueAfterDiscount =
  //             (taxAfterDiscount ? taxAfterDiscount : 0) +
  //             (data?.priceAfterDiscount
  //               ? data?.priceAfterDiscount
  //               : data?.price
  //                 ? data?.price
  //                 : 0);
  //           console.log({ taxAmount, netValue }, `taxamount`);
  //           data.taxAmount = taxAmount;
  //           data.taxAfterDiscount = taxAfterDiscount ? taxAfterDiscount : 0;
  //           data.netValue = netValue;
  //           data.taxGroup = taxGroup;
  //           data.totalAfterDiscount = netValueAfterDiscount;
  //         }
  //       });
  //       // setMappedItems(tableItemData);
  //       updateMappedItems();
  //     }
  //   })();
  // }, [tableItemData]);

  // const updateMappedItems = useCallback(() => {
  //   setMappedItems([...tableItemData]);
  // }, [tableItemData]);
  //  setTableItemData([...tableItemData])

  // const getTaxAmount = (contest: any, taxGroups: any) => {
  //   const taxGroup = taxGroups.find(
  //     (group: any) => group?.taxGroupId === contest?.taxGroupInfo?.taxGroupId
  //   );

  //   let totalTaxPer = 0;
  //   taxGroup?.taxes?.forEach(
  //     (tax: any) => (totalTaxPer = totalTaxPer + tax.taxPercentage)
  //   );
  //   console.log({ taxGroup });
  //   console.log(contest, "checking discount");
  //   console.log(
  //     contest?.priceAfterDiscount,
  //     //  * (totalTaxPer / 100)
  //     "getting tax amount"
  //   );
  //   return {
  //     taxAfterDiscount:
  //       (contest?.priceAfterDiscount
  //         ? contest?.priceAfterDiscount
  //         : contest?.price) *
  //       (totalTaxPer / 100),
  //     taxAmount: contest?.price * (totalTaxPer / 100),

  //     taxGroup,
  //   };
  // };

  let isEditable =
    (ApiData?.orderType === MedexOrderType.RETAIL ||
      ApiData?.orderType === MedexOrderType.CUSTOM ||
      ApiData?.orderType === MedexOrderType.CORPORATE_AGREEMENT) &&
    (ApiData?.status === MedexOrderStatus.OPEN ||
      ApiData?.status === MedexOrderStatus.NEW) &&
    !disable;

  const deleteItems = async (itemId: any, e: any) => {
    console.log(itemId, tableItemData);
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

  const returnRegStatus = (item: any) => {
    item?.itemName === "RegFee";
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
  console.log(tableItemData, "RetailApidData");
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
        cancelledItems?.some((value: any) => value.itemId === context?.itemId)
      ) {
        cancelledItems.map((cancelItem: any) => {
          if (cancelItem?.itemId === context?.itemId) {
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
        if (cancelItem?.itemId === context?.itemId) {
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

  // const settingTotalAmount = (e: any, contest: any, idx: any) => {
  //   setPriceOfItemForCustom(e.target.value);
  //   if (e.target.value < 0) {
  //     e.target.value = 0;
  //   }

  //   // tableItemData?.forEach((items: any) => {
  //   //   if( items?.unitPrice >= items?.maxCustomPrice){
  //   // items.unitPrice =  Number(e.target.value) ? ((items?.unitPrice <= items?.maxCustomPrice) ? Number(e.target.value): items?.maxCustomPrice ) : 10;
  //   // items.price = items.quantity * items.unitPrice;
  //   // items.netValue = items.quantity * items.unitPrice
  //   // console.log(items, "item of changed price");
  //   //   return items?.unitPrice;
  //   //    }

  //   // });

  //   tableItemData?.forEach((items: any) => {
  //     if (items.itemId === contest.itemId) {
  //       if (items?.maxCustomPrice >= Number(e.target.value)) {
  //         setAlertMessage("enter amount less than Maximum ");
  //         // setopen(true);
  //         items.unitPrice = Number(e.target.value) ? Number(e.target.value) : 0;
  //         items.price = items.quantity * items.unitPrice;
  //         items.netValue = items.quantity * items.unitPrice;
  //         console.log(e.target.value, "targeted unit price value");
  //       } else {
  //         setAlertMessageStatus(true);
  //         setAlertMessage("You can't enter more than maximum Unit Price");

  //         return items?.maxCustomPrice;
  //       }
  //     }
  //   });

  //   setTableItemData([...tableItemData]);
  // };
  // console.log(ApiData, "api data in setting total amount");

  const showSlider = (contest: any) => {
    setShow(true);
    setSliderInclusions(contest);
  };
  const showTrackApprovalsSlider = async (e: any) => {
    const getApprovalsList = await ordersService
      .getApprovalLog(ApiData?.orderId)
      .then((res) => {
        console.log(res.data.approvalList, "approval list orders");
        setApprovalListOrders(res?.data?.approvalList?.changeLog);
      });
    setShowApprovalsSlider(true);
  };
  const showCustomSlider = (contest: any) => {
    setCustomShow(true);
    setCustomAttributes(contest);
  };

  const getValueTransferredPackage = (e: any, contest: any) => {
    let tempTableItemData = [...mappedItems];
    if (e.target.checked) {
      tempTableItemData.map((item: any) => {
        if (item.itemId === contest.itemId) {
          item.valueTransfer = ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED;
        }
      });
    } if (!e.target.checked) {
      tempTableItemData.map((item: any) => {
        if (item.itemId === contest.itemId) {
          delete item.valueTransfer
        }
      });
    }
    setMappedItems(tempTableItemData);
    setItemSelectedForValueTransfer(true);
    console.log(tempTableItemData, "data in getValueTransferredPackage");
  };

  console.log(ApiData, "njndcjooo")

  const PrintAllPackages = () => {
    window.open(`/print/printAllPackagesCorporate?orderId=${ApiData?.orderId}`)
    router.replace({
      query: `orderId=${ApiData?.orderId}`,
    });
  }

  return (
    <>
      <div className="flex flex-col border p-4">
        {ApiData.status === MedexOrderStatus?.EMI_APPROVAL_IN_PROGRESS ||
          ApiData.status === MedexOrderStatus?.CANCELLATION_IN_PROGRESS ||
          ApiData.status === MedexOrderStatus.VALUE_TRANSFER_APPROVAL_PENDING ? (
          <div className="px-4 pb-2 flex justify-end">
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
                      S.NO
                    </th>

                    {ApiData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? (
                      <>
                        <th
                          scope="col"
                          className="px-2 py-3 flex mt-3 text-left text-xs font-medium  tracking-wider"
                        >
                          PACKAGE NAME
                          {ApiData?.status === MedexOrderStatus?.CLOSED &&
                            tableItemData?.some((items: any) => items?.itemType === Sku_Type?.PACKAGE) ?
                            <span className="flex">
                              <div
                                className="relative before:z-10 before:absolute before:left-4/5 before:-top-2 before:w-max before:max-w-xs before:-translate-x-4/5 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/4 after:-top-3 after:h-0 after:w-0 after:-translate-x-4/5 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                                data-tip="All Inclusions"
                              >
                                <Printer
                                  onClick={() => PrintAllPackages()}
                                ></Printer>
                              </div>
                            </span> : null}
                        </th>
                      </>
                    ) : null}
                    {ApiData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? null : (
                      <th
                        scope="col"
                        className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                      >
                        ITEM DETAILS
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
                    {ApiData?.orderType === MedexOrderType.CUSTOM ? (
                      <th
                        scope="col"
                        className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                      >
                        MAXIMUM UNITPRICE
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
                        DISCOUNTED GROSS VALUE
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
                        SPONSORED AMOUNT (%)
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
                    {hidecancel ? (
                      <th
                        scope="col"
                        className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                      >
                        Cancel
                      </th>
                    ) : null}
                    {(ApiData?.status === MedexOrderStatus.CLOSED ||
                      ApiData.status ===
                      MedexOrderStatus.VALUE_TRANSFER_APPROVAL_PENDING) &&
                      ApiData?.orderType ===
                      MedexOrderType?.CORPORATE_AGREEMENT &&
                      ApiData?.totalPaidAmount == "0" && !hidecancel ? (
                      <th
                        scope="col"
                        className="ml-6 py-3 text-left text-xs font-medium  tracking-wider"
                      >
                        VALUE TRANSFER
                      </th>
                    ) : null}
                    <th></th>
                  </tr>
                </thead>
                <tbody className="bg-onPrimary divide-y divide-gray-200">
                  {mappedItems ? (
                    mappedItems?.map((contest: any, idx: any) => {
                      console.log("mmm", contest);
                      const message = "No items Added";
                      console.log(
                        ApiData?.lineItems?.filter(
                          (items: any) =>
                            items.itemId === contest?.itemId &&
                            items.isCancelled === true
                        )
                          ? true
                          : false,
                        ApiData?.orderType ===
                        MedexOrderType?.CORPORATE_AGREEMENT,
                        "bgcolor"
                      );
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
                          <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                            {idx + 1}
                          </td>

                          {MedexOrderType.CORPORATE_AGREEMENT ===
                            ApiData?.orderType ? (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-secondary-500">
                              <div>
                                {contest.inclusions ? (
                                  <a
                                    onClick={(e) => {
                                      showSlider(contest),
                                        localStorage.setItem(
                                          "packageItemId",
                                          contest?.itemId
                                        ),
                                        setPackageItemId(contest?.itemId);
                                    }}
                                    className="underline text-secondary-700 mt-2 mr-2 cursor-pointer capitalize"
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
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-secondary-500">
                              <div>
                                {contest.inclusions &&
                                  contest?.customAttributes ? (
                                  <a
                                    onClick={(e) => showCustomSlider(contest)}
                                    className="underline text-secondary-700 mt-2 mr-2 cursor-pointer capitalize"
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
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-secondary-500">
                              {contest?.itemName}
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
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-secondary-500">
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
                            // "px-2 py-4 whitespace-nowrap text-sm text-gray-500"
                            >
                              {contest?.status}
                            </td>
                          ) : (
                            "--"
                          )}

                          {MedexOrderType.CUSTOM === ApiData?.orderType ? (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                              {Number(contest?.maxCustomPrice)?.toFixed(2)}
                            </td>
                          ) : null}

                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {
                              contest?.item?.itemPrice ?
                                isFloat(contest?.item?.itemPrice)
                                  ? Number(contest?.item?.itemPrice)?.toFixed(2)
                                  : contest?.item?.itemPrice + '.00' :
                                isFloat(contest?.unitPrice)
                                  ? Number(contest?.unitPrice)?.toFixed(2)
                                  : contest?.unitPrice + '.00'
                            }
                          </td>
                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {isEditable && (
                              <button
                                type="button"
                                disabled={
                                  ApiData?.orderType ===
                                    MedexOrderType?.CORPORATE_AGREEMENT
                                    ? true
                                    : false
                                }
                                onClick={() => quantityDecrementhanler(idx)}
                                // className="inline-flex items-center mx-2 px-1.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-primary-300 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                                className={`${contest?.itemName !== "USER_REGISTRATION_FEE"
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
                                    MedexOrderType?.CORPORATE_AGREEMENT
                                    ? true
                                    : false
                                }
                                onClick={() =>
                                  quantityIncrementhanler(idx, contest?.itemId)
                                }
                                // className="inline-flex items-center mx-2 px-1.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-primary-300 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                                className={`${contest?.itemName !== "USER_REGISTRATION_FEE"
                                  ? "inline-flex items-center mx-2 px-1.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-primary-300 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                                  : " pointer-events-none  inline-flex items-center mx-2 px-1.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-gray-300 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                                  }`}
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
                            {
                              isFloat((contest?.unitPrice) * tableItemData?.[idx]?.quantity)
                                ? Number((contest?.unitPrice) * tableItemData?.[idx]?.quantity)?.toFixed(2)
                                : (contest?.unitPrice) * tableItemData?.[idx]?.quantity + '.00'
                            }
                            {/* {Number(contest?.price)} */}
                          </td>
                          {/* {console.log(
                            ApiData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT,
                            isDiscountEnabled,
                            "getting validation"
                          )} */}
                          {!isDiscountEnabled ? null : ApiData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? null : (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                              {contest?.discountInfo?.isDiscountApplicable
                                ? (contest?.priceAfterDiscount ? isFloat(contest?.priceAfterDiscount)
                                  ? Number(contest?.priceAfterDiscount)?.toFixed(2)
                                  : contest?.priceAfterDiscount + '.00' :
                                  isFloat(contest?.price)
                                    ? contest?.price
                                    : contest?.price + '.00') : "Not Aplicable"
                              }
                            </td>
                          )}

                          <td className="px-2 py-4 whitespace-nowrap mt-1 text-sm text-gray-500 flex">
                            {/* {console.log(isFloat(contest?.taxAfterDiscount),(parseFloat(contest.taxAmount)),"contest.taxAmountcontest.taxAmount")} */}
                            {contest.taxAfterDiscount
                              ? (isFloat(contest?.taxAfterDiscount)
                                ? Number(contest?.taxAfterDiscount)?.toFixed(2)
                                : parseFloat(contest?.taxAfterDiscount) + '.00')
                              : contest.taxAmount
                                ? isFloat(contest?.taxAmount)
                                  ? Number(contest?.taxAmount)?.toFixed(2)
                                  : parseFloat(contest?.taxAmount) + '.00'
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
                          {ApiData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? (
                            <td
                              scope="col"
                              className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                            >
                              {
                                isFloat(contest?.sponsorshipAmount)
                                  ? Number(contest?.sponsorshipAmount)?.toFixed(2)
                                  : contest?.sponsorshipAmount + '.00'
                              }
                              <span>
                                ({contest?.sponsorshipInfo?.sponsorship}%)
                              </span>
                            </td>
                          ) : null}

                          {ApiData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {/* {console.log(parseFloat(contest.netValue),"contest.taxAmountcontest.taxAmount")} */}
                              {contest?.netValue
                                ? isFloat(contest?.netValue)
                                  ? Number(contest?.netValue)?.toFixed(2)
                                  : parseFloat(contest?.netValue) + '.00'
                                : "---"}
                            </td>
                          ) : (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                              {contest?.totalAfterDiscount
                                ? (isFloat(contest?.totalAfterDiscount)
                                  ? Number(contest?.totalAfterDiscount)?.toFixed(2)
                                  : parseFloat(contest?.totalAfterDiscount)+'.00')
                                : contest?.netValue
                                  ? (isFloat(contest?.netValue)
                                    ? Number(contest?.netValue)?.toFixed(2)
                                    : parseFloat(contest?.netValue) + '.00')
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
                              {
                                // isFloat((contest?.netValue
                                //   ? contest?.netValue
                                //   : contest.totalAfterDiscount) - (contest?.sponsorshipAmount
                                //     ? contest?.sponsorshipAmount
                                //     : 0))
                                //   ? ((contest?.netValue
                                //     ? contest?.netValue
                                //     : contest.totalAfterDiscount)?.toFixed(2) - (contest?.sponsorshipAmount
                                //       ? contest?.sponsorshipAmount
                                //       : 0)?.toFixed(2))
                                //   : parseFloat(((contest?.netValue
                                //     ? contest?.netValue
                                //     : contest.totalAfterDiscount) - (contest?.sponsorshipAmount
                                //       ? contest?.sponsorshipAmount
                                //       : 0)) + '.00')
                                (Number(contest?.totalAfterDiscount) - Number(contest?.sponsorshipAmount)).toFixed(2)
                              }
                            </td>
                          ) : null}

                          {isEditable && (
                            <td
                              className="px-2 py-3 whitespace-nowrap  text-sm text-gray-600 "
                              colSpan={3}
                            >
                              {ApiData?.orderType === MedexOrderType?.CUSTOM &&
                                ApiData?.status ==
                                MedexOrderStatus.OPEN ? null : (ApiData?.status ===
                                  MedexOrderStatus.OPEN &&
                                  contest?.itemName !== "Registration_Fee") ||
                                  (ApiData?.status === MedexOrderStatus.NEW &&
                                    contest?.itemName !==
                                    "USER_REGISTRATION_FEE") ? (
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
                              ) : (
                                ""
                              )}
                            </td>
                          )}

                          {hidecancel === true ? (
                            ApiData?.status === MedexOrderStatus.PENDING ||
                              ApiData?.status === MedexOrderStatus.CLOSED ||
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
                                      (ApiData?.status ===
                                        MedexOrderStatus?.CANCELLATION_IN_PROGRESS ||
                                        ApiData?.status ===
                                        MedexOrderStatus?.CLOSED ||
                                        ApiData?.status ===
                                        MedexOrderStatus?.CANCELLED) &&
                                      contest?.status ===
                                      LineItemStatus.CANCELLED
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
                                contest?.status === LineItemStatus.CREATED ?
                                  (<td className="ml-2  w-8">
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
                                  </td>) : null
                              )
                            ) : (
                              <div className=" bg-gray-100"></div>
                            )
                          ) : ApiData?.status === MedexOrderStatus.PENDING ||
                            ApiData?.status === MedexOrderStatus.CLOSED ||
                            ApiData?.status ===
                            MedexOrderStatus.CANCELLATION_IN_PROGRESS ? (
                            ApiData?.lineItems?.some(
                              (items: any) => items.itemId === contest?.itemId
                              // &&
                              // items.status === LineItemStatus.CANCEL_REQUESTED
                            ) &&
                              // hidecancel === false &&
                              contest?.cancelRequestRaised === true && contest?.status !== LineItemStatus.CANCELLED ? (
                              <td className="ml-2">
                                <input
                                  type="checkbox"
                                  disabled={
                                    // contest?.cancelRequestRaised
                                    // &&
                                    (ApiData?.status ===
                                      MedexOrderStatus?.CANCELLATION_IN_PROGRESS ||
                                      ApiData?.status ===
                                      MedexOrderStatus?.CLOSED ||
                                      ApiData?.status ===
                                      MedexOrderStatus?.CANCELLED) &&
                                    contest?.status === LineItemStatus.CANCELLED
                                    // || contest?.status === LineItemStatus.CREATED
                                  }
                                  // checked={
                                  //   contest?.status !== LineItemStatus.CREATED
                                  //     ? true
                                  //     : false
                                  //}
                                  className="diabled: bg-gray-100 border-gray-100"
                                  onClick={(e) =>
                                    checkBoxHandler(e, contest, idx)
                                  }
                                />
                              </td>
                            ) : (
                              null
                            )
                          ) : (
                            null
                          )}

                          {(ApiData?.status === MedexOrderStatus.CLOSED ||
                            ApiData.status ===
                            MedexOrderStatus.VALUE_TRANSFER_APPROVAL_PENDING) &&
                            ApiData?.orderType ===
                            MedexOrderType?.CORPORATE_AGREEMENT &&
                            contest?.status !== LineItemStatus.CANCELLED &&
                            !hidecancel ? (
                            <td className="w-8">

                              <input
                                // id="default-radio-1"
                                type="checkbox"
                                value=""
                                name="default-radio"
                                // className=" relative float-left -ml-[1.5rem] mr-[6px] mt-[0.15rem] h-[1.125rem] w-[1.125rem] appearance-none rounded-[0.25rem] border-[0.125rem] border-solid border-neutral-300 outline-none before:pointer-events-none before:absolute before:h-[0.875rem] before:w-[0.875rem] before:scale-0 before:rounded-full before:bg-transparent before:opacity-0 before:shadow-[0px_0px_0px_13px_transparent] before:content-[''] checked:border-primary checked:bg-primary checked:before:opacity-[0.16] checked:after:absolute checked:after:-mt-px checked:after:ml-[0.25rem] checked:after:block checked:after:h-[0.8125rem] checked:after:w-[0.375rem] checked:after:rotate-45 checked:after:border-[0.125rem] checked:after:border-l-0 checked:after:border-t-0 checked:after:border-solid checked:after:border-white checked:after:bg-transparent checked:after:content-[''] hover:cursor-pointer hover:before:opacity-[0.04] hover:before:shadow-[0px_0px_0px_13px_rgba(0,0,0,0.6)] focus:shadow-none focus:transition-[border-color_0.2s] focus:before:scale-100 focus:before:opacity-[0.12] focus:before:shadow-[0px_0px_0px_13px_rgba(0,0,0,0.6)] focus:before:transition-[box-shadow_0.2s,transform_0.2s] focus:after:absolute focus:after:z-[1] focus:after:block focus:after:h-[0.875rem] focus:after:w-[0.875rem] focus:after:rounded-[0.125rem] focus:after:content-[''] checked:focus:before:scale-100 checked:focus:before:shadow-[0px_0px_0px_13px_#3b71ca] checked:focus:before:transition-[box-shadow_0.2s,transform_0.2s] checked:focus:after:-mt-px checked:focus:after:ml-[0.25rem] checked:focus:after:h-[0.8125rem] checked:focus:after:w-[0.375rem] checked:focus:after:rotate-45 checked:focus:after:rounded-none checked:focus:after:border-[0.125rem] checked:focus:after:border-l-0 checked:focus:after:border-t-0 checked:focus:after:border-solid checked:focus:after:border-white checked:focus:after:bg-transparent dark:border-neutral-600 dark:checked:border-primary dark:checked:bg-primary dark:focus:before:shadow-[0px_0px_0px_13px_rgba(255,255,255,0.4)] dark:checked:focus:before:shadow-[0px_0px_0px_13px_#3b71ca]"
                                defaultChecked={
                                  contest.valueTransfer ===
                                  ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED
                                }
                                onChange={(e) =>
                                  getValueTransferredPackage(e, contest)
                                }
                                disabled={
                                  disable ||
                                  ApiData.status ===
                                  MedexOrderStatus.VALUE_TRANSFER_APPROVAL_PENDING
                                }
                              />
                            </td>
                          ) : null}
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
      {ApiData?.status === MedexOrderStatus.VALUE_TRANSFER_APPROVAL_PENDING ? (
        <div className="flex flex-col border p-4">
          <div className="overflow-x-auto sm:-mx-6 lg:-mx-8">
            <div className="align-middle inline-block min-w-full sm:px-6 lg:px-8">
              <div className="shadow overflow-hidden border-b border-gray-200 ">
                <h1 className="pl-5 pr-5 pb-5  block text-md font-large text-gray-800 sm:mt-px sm:pt-4">
                  Package requested for Value Transfer
                </h1>
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-background">
                    <tr>
                      <th
                        scope="col"
                        className="px-4 py-3 text-left text-xs font-medium  tracking-wider"
                      >
                        S. NO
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

                  <tbody className="bg-onPrimary divide-y divide-gray-200">
                    {console.log(
                      ApiData?.valueTransferInfo?.lineItems,
                      "ApiData?.valueTransferInfo?.lineItems"
                    )}
                    {ApiData?.valueTransferInfo?.lineItems?.length ? (
                      ApiData?.valueTransferInfo?.lineItems?.map(
                        (contest: any, idx: any) => {
                          console.log("mmm", contest);
                          const message = "No items Added";
                          console.log(
                            ApiData?.lineItems?.filter(
                              (items: any) =>
                                items.itemId === contest?.itemId &&
                                items.isCancelled === true
                            )
                              ? true
                              : false,
                            ApiData?.orderType ===
                            MedexOrderType?.CORPORATE_AGREEMENT,
                            "bgcolor"
                          );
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
                              {MedexOrderType.CUSTOM === ApiData?.orderType ? (
                                <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                  <div>
                                    {contest.inclusions &&
                                      contest?.customAttributes ? (
                                      <a
                                        onClick={(e) =>
                                          showCustomSlider(contest)
                                        }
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
                                  {contest?.itemName}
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
                                      : contest?.status ===
                                        LineItemStatus.CREATED
                                        ? "px-2 py-4 whitespace-nowrap text-md text-green-600"
                                        : contest?.status ===
                                          LineItemStatus.FULFILLED
                                          ? "px-2 py-4 whitespace-nowrap text-md text-blue-600"
                                          : "px-2 py-4 whitespace-nowrap text-md text-gray-500"
                                  }
                                // "px-2 py-4 whitespace-nowrap text-sm text-gray-500"
                                >
                                  {contest?.status}
                                </td>
                              ) : (
                                "--"
                              )}

                              {MedexOrderType.CUSTOM === ApiData?.orderType ? (
                                <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {
                                    isFloat(contest?.maxCustomPrice)
                                      ? Number(contest?.maxCustomPrice)?.toFixed(2)
                                      : contest?.maxCustomPrice + '.00'}
                                </td>
                              ) : null}

                              <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                {contest?.item?.itemPrice ? (
                                  isFloat(contest?.item?.itemPrice)
                                    ? Number(contest?.item?.itemPrice)?.toFixed(2)
                                    : contest?.item?.itemPrice + '.00'
                                ) : (
                                  isFloat(contest?.unitPrice)
                                    ? Number(contest?.unitPrice)?.toFixed(2)
                                    : contest?.unitPrice + '.00'
                                )}
                              </td>
                              <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                {isEditable && (
                                  <button
                                    type="button"
                                    disabled={
                                      ApiData?.orderType ===
                                        MedexOrderType?.CORPORATE_AGREEMENT
                                        ? true
                                        : false
                                    }
                                    onClick={() => quantityDecrementhanler(idx)}
                                    // className="inline-flex items-center mx-2 px-1.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-primary-300 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                                    className={`${contest?.itemName !==
                                      "USER_REGISTRATION_FEE"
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
                                        MedexOrderType?.CORPORATE_AGREEMENT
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
                                    className={`${contest?.itemName !==
                                      "USER_REGISTRATION_FEE"
                                      ? "inline-flex items-center mx-2 px-1.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-primary-300 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                                      : " pointer-events-none  inline-flex items-center mx-2 px-1.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-gray-300 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                                      }`}
                                  >
                                    +
                                  </button>
                                )}
                              </td>
                              {isDiscountEnabled ? (
                                <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {contest?.discountInfo
                                    ?.isDiscountApplicable ? (
                                    <div className="flex">
                                      <p>{contest?.discountInfo?.discount}</p>

                                      <div>
                                        <p>
                                          {contest?.discountInfo
                                            ?.discountType ===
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
                                {
                                  isFloat(contest?.unitPrice * tableItemData?.[idx]?.quantity)
                                    ? (contest?.unitPrice?.toFixed(2) * tableItemData?.[idx]?.quantity)
                                    : contest?.unitPrice * tableItemData?.[idx]?.quantity + '.00'
                                }
                                {/* {Number(contest?.price)} */}
                              </td>
                              {/* {console.log(
                            ApiData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT,
                            isDiscountEnabled,
                            "getting validation"
                          )} */}
                              {!isDiscountEnabled ? null : ApiData?.orderType ===
                                MedexOrderType.CORPORATE_AGREEMENT ? null : (
                                <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {contest?.discountInfo?.isDiscountApplicable
                                    ? (
                                      contest?.priceAfterDiscount
                                        ? (isFloat(contest?.priceAfterDiscount)
                                          ? (Number(contest?.priceAfterDiscount)?.toFixed(2))
                                          : contest?.priceAfterDiscount + '.00')

                                        : contest?.price
                                          ? (isFloat(contest?.price)
                                            ? (Number(contest?.price)?.toFixed(2))
                                            : contest?.price + '.00')
                                          : 0
                                    )
                                    : "Not Aplicable"}
                                </td>
                              )}

                              <td className="px-2 py-4 whitespace-nowrap text-sm mt-5 text-gray-500 flex">
                                {contest.taxAfterDiscount
                                  ? (isFloat(contest?.taxAfterDiscount)
                                  ? (Number(contest?.taxAfterDiscount)?.toFixed(2))
                                  : contest?.taxAfterDiscount + '.00')
                                  : contest.taxAmount
                                    ? (isFloat(contest?.taxAmount)
                                    ? (Number(contest?.taxAmount)?.toFixed(2))
                                    : contest?.taxAmount + '.00')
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
                              {ApiData?.orderType ===
                                MedexOrderType.CORPORATE_AGREEMENT ? (
                                <td
                                  scope="col"
                                  className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                                >
                                  {Number(contest?.unitPrice) *
                                    Number(tableItemData?.[idx]?.quantity)}
                                  <span>
                                    ({contest?.sponsorshipInfo?.sponsorship}%)
                                  </span>
                                </td>
                              ) : null}

                              {ApiData?.orderType ===
                                MedexOrderType.CORPORATE_AGREEMENT ? (
                                <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {contest?.netValue
                                    ? (isFloat(contest?.netValue)
                                    ? (Number(contest?.netValue)?.toFixed(2))
                                    : contest?.netValue + '.00')
                                    : "---"}
                                </td>
                              ) : (
                                <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {contest?.totalAfterDiscount
                                    ? (isFloat(contest?.totalAfterDiscount)
                                    ? (Number(contest?.totalAfterDiscount)?.toFixed(2))
                                    : contest?.totalAfterDiscount + '.00')
                                    : contest?.netValue
                                      ? (isFloat(contest?.netValue)
                                      ? (Number(contest?.netValue)?.toFixed(2))
                                      : contest?.netValue + '.00')
                                      : "---"}
                                </td>
                              )}

                              {/* {(ApiData?.orderType ===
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
                              ) : null} */}

                              {isEditable && (
                                <td
                                  className="px-2 py-3 whitespace-nowrap  text-sm text-gray-600 "
                                  colSpan={3}
                                >
                                  {ApiData?.orderType ===
                                    MedexOrderType?.CUSTOM &&
                                    ApiData?.status ==
                                    MedexOrderStatus.OPEN ? null : (ApiData?.status ===
                                      MedexOrderStatus.OPEN &&
                                      contest?.itemName !==
                                      "Registration_Fee") ||
                                      (ApiData?.status === MedexOrderStatus.NEW &&
                                        contest?.itemName !==
                                        "USER_REGISTRATION_FEE") ? (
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
                                  ) : (
                                    ""
                                  )}
                                </td>
                              )}

                              {hidecancel === true ? (
                                ApiData?.status === MedexOrderStatus.PENDING ||
                                  ApiData?.status === MedexOrderStatus.CLOSED ||
                                  ApiData?.status ===
                                  MedexOrderStatus.CANCELLATION_IN_PROGRESS ? (
                                  ApiData?.lineItems?.some(
                                    (items: any) =>
                                      items.itemId === contest?.itemId
                                    // &&
                                    // items.status === LineItemStatus.CANCEL_REQUESTED
                                  ) &&
                                    // hidecancel === false &&
                                    contest?.cancelRequestRaised === true ? (
                                    <td className="pr-4">
                                      <input
                                        type="checkbox"
                                        disabled={
                                          contest?.cancelRequestRaised &&
                                          (ApiData?.status ===
                                            MedexOrderStatus?.CANCELLATION_IN_PROGRESS ||
                                            ApiData?.status ===
                                            MedexOrderStatus?.CLOSED ||
                                            ApiData?.status ===
                                            MedexOrderStatus?.CANCELLED) &&
                                          contest?.status ===
                                          LineItemStatus.CANCELLED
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
                                    <td className="pr-4">
                                      <input
                                        type="checkbox"
                                        checked={
                                          cancelledItems?.filter(
                                            (cancelled: any) =>
                                              cancelled?.itemId ===
                                              contest?.itemId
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
                              ) : ApiData?.status ===
                                MedexOrderStatus.PENDING ||
                                ApiData?.status === MedexOrderStatus.CLOSED ||
                                ApiData?.status ===
                                MedexOrderStatus.CANCELLATION_IN_PROGRESS ? (
                                ApiData?.lineItems?.some(
                                  (items: any) =>
                                    items.itemId === contest?.itemId
                                  // &&
                                  // items.status === LineItemStatus.CANCEL_REQUESTED
                                ) &&
                                  // hidecancel === false &&
                                  contest?.cancelRequestRaised === true ? (
                                  <td className="pr-4">
                                    <input
                                      type="checkbox"
                                      disabled={
                                        // contest?.cancelRequestRaised
                                        // &&
                                        (ApiData?.status ===
                                          MedexOrderStatus?.CANCELLATION_IN_PROGRESS ||
                                          ApiData?.status ===
                                          MedexOrderStatus?.CLOSED ||
                                          ApiData?.status ===
                                          MedexOrderStatus?.CANCELLED) &&
                                        contest?.status ===
                                        LineItemStatus.CANCELLED
                                        // || contest?.status === LineItemStatus.CREATED
                                      }
                                      // checked={
                                      //   contest?.status !== LineItemStatus.CREATED
                                      //     ? true
                                      //     : false
                                      //}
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
                            </tr>
                          );
                        }
                      )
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
      ) : null}

      <Slider
        show={show}
        setShow={setShow}
        inclusions={sliderInclusions}
        tableItemData={tableItemData}
        apiData={ApiData}
        mappedItems={mappedItems}
      ></Slider>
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
export default CorporateItemsList;
function isFloat(num: number) {
  return typeof num === "number" && !Number.isInteger(num)
}