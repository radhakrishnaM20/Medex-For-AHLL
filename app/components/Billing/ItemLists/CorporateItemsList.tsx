import { useState, useEffect, useCallback } from "react";
import {
  DiscountType,
  LineItemStatus,
  MedexOrderStatus,
  MedexOrderType,
  DISCOUNT_APPLICABLE_TYPE, DISCOUNT_TYPES,
  ValueTransferItemStatus, DiscountStatus, truncateToFixed, truncateToDecimals,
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
import { Sku_Category, Sku_Type } from "../../../models/MedexSku";
import moment from "moment";
import ChangeFacilitySlider from "../ChangeFacilitySlider";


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
  setLoading,
  serviceWiseDiscount,
  discretionaryPercentage,
  setDiscretionaryPercentage,
  discretionaryDiscountable,
  setDiscretionaryDiscountable,
  discretionaryDiscountApprovers,
  setDiscretionaryDiscountApprovers,
  setActionDisabled,
  discountApprover,
  setDiscountApprover,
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
  const [facilityChangeSlider, setFacilityChangeSlider] = useState(false);
  const [facilityChange, setFacilityChange] = useState([]);
  const [capAppPackageId, setCapAppPackageId] = useState({ text: "", index: -1 });
  const openTaxModal = () => {
    setopen(true);
  };

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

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
      setTableItemData([...newTableItemData]);

      //here capturing deleted lineitems from open bills
      //#region 
      if (ApiData?.status === MedexOrderStatus?.OPEN || ApiData?.status === MedexOrderStatus?.NEW) {
        tableItemData?.filter((value: any) => {
          if (value?.itemId === itemId) {
            if (!ApiData?.deletedLineItems?.some((objitem: any) => value?.itemId === objitem?.itemId)) {
              ApiData.deletedLineItems.push(value);
            }
          }
        });
        // alert('heeeeyyy');
        //  console.log(newTableItemData,"deleteItemsdeleteItemsdeleteItems");
        // if (newTableItemData?.filter((value: any) => value?.packageCategory !== Sku_Category?.CORPORATE_PACKAGE)?.length === 0) {
        //   setApiSchemaData((objApi: any) => ({ ...objApi, discountInfo: {} }));
        //   newTableItemData?.map((objItem: any) => {
        //     objItem.discountInfo = {};
        //   });
        // }
      }
      setDiscretionaryDiscountApprovers(() => []);
      //#endregion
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
            context.cancelInfo = {
              cancelledAt: moment(new Date()).unix(),
              cancelledBy: loggedInUser?.email,
              cancelReason: "",
              description: "",
            }
          }
        });
      } else {
        context.status = LineItemStatus.CANCEL_REQUESTED;
        context.cancelInfo = {
          cancelledAt: moment(new Date()).unix(),
          cancelledBy: loggedInUser?.email,
          cancelReason: "",
          description: "",
        }
        context.cancelRequestRaised = true;
        if (ApiData?.status === MedexOrderStatus?.SELFCREDIT) {
          context.cancelledAtSelfCredit = true;
        }
        context.orderId = ApiData?.orderId;
        cancelledItems?.push(context);
        // setCancelledItems(cancelledItems);
      }

    } else {
      cancelledItems.map((cancelItem: any) => {
        if (cancelItem?.itemId === context?.itemId) {
          context.status = LineItemStatus.CREATED;
          context.cancelRequestRaised = false;
          if (ApiData?.status === MedexOrderStatus?.SELFCREDIT) {
            context.cancelledAtSelfCredit = false;
          }
          delete context?.cancelInfo;
        }
      });

    }
    setCancelledItems([...cancelledItems]);

  };

  const facilityChangeHandler = (contest: any) => {
    // console.log(contest, "facilityChangeHandler");
    setFacilityChangeSlider(() => true);
    setFacilityChange(() => contest);
  };

  const showSlider = (contest: any) => {
    setShow(true);
    setSliderInclusions(contest);
  };
  const showTrackApprovalsSlider = async (e: any) => {
    const getApprovalsList = await ordersService
      .getApprovalLog(ApiData?.orderId)
      .then((res: any) => {
        setApprovalListOrders(res?.data?.approvalList);//changeLog
      });
    setShowApprovalsSlider(true);
  };
  const showCustomSlider = (contest: any) => {
    setCustomShow(true);
    setCustomAttributes(contest);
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
    if (serviceWiseDiscount?.serviceWiseType === DISCOUNT_TYPES?.SERVICE_WISE) {
      // debugger;
      let objTotalPercentage = tableItemData?.reduce((accumulator: any, items: any) => {
        return Number(accumulator) + Number(items?.serviceWiseAmount ? items?.serviceWiseAmount : 0);

      }, 0);
      console.log(ApiData.discountInfo, objTotalPercentage, tableItemData, "objTotalPercentageobjTotalPercentageobjTotalPercentage - 123");
      objTotalPercentage = (Number(objTotalPercentage) / (Number(ApiData?.totalAmount) - Number(ApiData?.employerToPay))) * 100;
      setDiscretionaryDiscountable(() => Number(objTotalPercentage?.toFixed(4)));
      setDiscretionaryPercentage(() => Number(objTotalPercentage?.toFixed(4)));
      if (ApiData?.discountInfo?.discountInfo?.discountValue) {
        ApiData.discountInfo.discountInfo.discountValue = Number(objTotalPercentage?.toFixed(4));
      }
    }
  }, [tableItemData]);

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
            // if (items?.discountInfo?.discountInfo?.discountValue) {
            //   items.discountInfo.discountInfo.discountValue = 0;
            // }
            // if (items?.discountInfo?.discountRule) {
            //   items.discountInfo.discount = 0;
            //   items.discountInfo.discountRule.discountValue = 0;
            // }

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

            // if (items?.discountInfo?.discountInfo?.discountValue) {
            //   items.discountInfo.discountInfo.discountValue = 0;
            // }
            // if (items?.discountInfo?.discount) {
            //   items.discountInfo.discount = 0;
            //   items.discountInfo.discountRule.discountValue = 0;
            // }
          } else {
            items.unitPrice = Number(e.target.value)
              ? Number(e.target.value)
              : 0;
            items.price = Number(items?.quantity) * Number(items?.unitPrice);
            items.netValue = Number(items?.quantity) * Number(items?.unitPrice);
            items.serviceWiseAmount = 0;

            // if (items?.discountInfo?.discountInfo?.discountValue) {
            //   items.discountInfo.discountInfo.discountValue = 0;
            // }
            // if (items?.discountInfo?.discount) {
            //   items.discountInfo.discount = 0;
            //   items.discountInfo.discountRule.discountValue = 0;
            // }

          }
          return Number(items?.maxCustomPrice);
        }
      });

      setTableItemData([...tableItemData]);
    }
    setDiscretionaryDiscountApprovers(() => []);
  };

  console.log(serviceWiseDiscount, ApiData?.discountInfo, "serviceWiseDiscountserviceWiseDiscount");

  const updatingDiscountInRupees = (e: any, contest: any, idx: any) => {

    const val = e.target.value
      .replace(/[^0-9.]/g, '')
      .replace(/(\..*?)\..*/g, '$1');

    contest.serviceWiseAmount = val ? val : 0;
    let sponsorPercentage = Number(100 - Number(contest?.sponsorshipInfo?.sponsorship || 0));
    let objcustomerAmount = Number(((Number(contest?.unitPrice) + Number(contest?.taxAmount)) * Number(sponsorPercentage)) / 100);
    if (val) {
      if (Number(val) > (Number(objcustomerAmount))) {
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
            let sponsorPercentage = Number(100 - Number(contest?.sponsorshipInfo?.sponsorship || 0));
            let objcustomerAmount = Number(((Number(contest?.unitPrice) + Number(contest?.taxAmount)) * Number(sponsorPercentage)) / 100);
            let objCalculatePercentage = Number(Number(val) / objcustomerAmount) * Number(100);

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
            items.serviceWiseAmount = contest.serviceWiseAmount;
            items.discountInfo = discountInfo;
          } else if (items?.itemId === contest?.itemId) {
            // debugger;
            let unitPrice = Number(contest?.unitPrice ?? 0);
            let taxAmount = Number(contest?.taxAmount ?? 0);
            let testValue = Number(val ?? 0);

            // let objTestAmt = unitPrice + taxAmount;

            let sponsorPercentage = Number(100 - Number(contest?.sponsorshipInfo?.sponsorship || 0));
            let objcustomerAmount = Number(((unitPrice + taxAmount) * Number(sponsorPercentage)) / 100);


            let objCalculatePercentage = 0;
            if (objcustomerAmount > 0) {
              objCalculatePercentage = Number(Number(val) / objcustomerAmount) * Number(100);
            }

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
            items.serviceWiseAmount = contest.serviceWiseAmount;
            items.discountInfo = discountInfo;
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
        else if (items?.itemId === contest?.itemId) {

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
      });
    }
    ApiData.discountInfo.approverInfo = {};
    setDiscountApprover(() => { });
    setDiscretionaryDiscountApprovers(() => []);
    setTableItemData([...tableItemData]);
    setApiSchemaData(() => ApiData);

  }

  const updatingDiscountInPercentage = (e: any, contest: any, idx: any) => {
    // setAuthorityApproverForDiscretionary(()=>"");
    let val = e.target.value
      .replace(/[^0-9.]/g, '')
      .replace(/(\..*?)\..*/g, '$1');
    val = val ? val : 0;

    if (Number(val)) {
      if (Number(val) > 100) {
        setAlertMessage("value is exceeded then unit price");
        setAlertMessageStatus(true);
        contest.serviceWiseAmount = 0;
        // return;
      } else {
        tableItemData?.forEach((items: any) => {
          if (
            items?.itemId === contest?.itemId &&
            items?.rateCardInfo?.rateCardId === contest?.rateCardInfo?.rateCardId
          ) {
            // debugger;
            let sponsorPercentage = Number(100 - Number(contest?.sponsorshipInfo?.sponsorship || 0));
            let objcustomerAmount = Number(((Number(contest?.unitPrice) + Number(contest?.taxAmount)) * Number(sponsorPercentage)) / 100);
            let objserviceWiseAmount = Number(Number(val) / Number(100)) * (Number(objcustomerAmount));

            let discountInfo: any = {
              isDiscountApplicable: contest?.discountInfo?.isDiscountApplicable,
              discountType: DiscountType?.PERCENTAGE,
              discount: val, //isNaN(Number(val)) ? 0 : Number(val),
              discountRule: {
                applicableType: DISCOUNT_APPLICABLE_TYPE?.SKU,
                applicableToId: contest?.itemId,
                applicableTo: contest?.itemName,
                discountType: DiscountType?.PERCENTAGE,
                discountValue: val, //isNaN(Number(val)) ? 0 : Number(val),
                priority: 1
              }
            }
            items.serviceWiseAmount = Number(objserviceWiseAmount?.toFixed(4));
            items.discountInfo = discountInfo;
          }
        });
      }
    } else {
      tableItemData?.forEach((items: any) => {
        if (
          items?.itemId === contest?.itemId &&
          items?.rateCardInfo?.rateCardId === contest?.rateCardInfo?.rateCardId
        ) {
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
      });
    }
    ApiData.discountInfo.approverInfo = {};
    setDiscountApprover(() => { });
    setDiscretionaryDiscountApprovers(() => []);
    setTableItemData([...tableItemData]);
    setApiSchemaData(() => ApiData);
  }

  const capAppontmentPackageChangeHandler = (text: any, index: any) => {
    var regex = /^[a-zA-Z0-9 -]*$/;
    let isValid = regex.test(text?.target?.value);
    if (isValid === true) {
      const newMappedItems = [...mappedItems];
      newMappedItems[index] = {
        ...newMappedItems[index],
        capAppointmentPackageId: text?.target?.value
      };
      setMappedItems(() => newMappedItems);

      const newTableItemData = [...tableItemData];
      newTableItemData[index] = {
        ...newTableItemData[index],
        capAppointmentPackageId: text?.target?.value
      };
      setTableItemData(() => newTableItemData);
    }
  }

  const handleKeyDown = (event: any) => {
    const key = event.key;

    // Allow only number keys (0-9) and control keys
    if (!/[a-zA-z0-9]/.test(key) && !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(key)) {
      event.preventDefault();
    }
  };


  const getValueTransferredPackage = (e: any, contest: any) => {
    let tempTableItemData = [...mappedItems];
    let isSelected = false;

    tempTableItemData.forEach((item: any) => {
      if (item.itemId === contest.itemId) {
        if (e.target.checked) {
          item.valueTransfer = ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED;
          isSelected = true;
        } else {
          delete item.valueTransfer;
        }
      }
    });

    setMappedItems(() => tempTableItemData);
    setItemSelectedForValueTransfer(tempTableItemData?.some((valueTransReq: any) => valueTransReq?.valueTransfer === ValueTransferItemStatus?.VALUE_TRANSFER_REQUESTED));
  };


  const PrintAllPackages = () => {
    window.open(`/print/printAllPackagesCorporate?orderId=${ApiData?.orderId}`)
    router.replace({
      query: `orderId=${ApiData?.orderId}`,
    });
  }

  return (
    <>
      <div className="flex flex-col border p-2 rounded-md">
        {ApiData.status === MedexOrderStatus.CANCELLATION_IN_PROGRESS ||
          ApiData.status === MedexOrderStatus.EMI_APPROVAL_IN_PROGRESS ||
          ApiData.status === MedexOrderStatus.DISCOUNT_PENDING ||
          ApiData.status === MedexOrderStatus.VALUE_TRANSFER_APPROVAL_PENDING ||
          ApiData?.postBillDiscount?.discountStatus === DiscountStatus.pending ? (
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
                          {(ApiData?.status === MedexOrderStatus?.CLOSED || ApiData?.status === MedexOrderStatus?.PARTIALLY_CANCELLED) &&
                            tableItemData?.some((items: any) => items?.itemType === Sku_Type?.PACKAGE || items?.itemType === Sku_Type?.PROHEALTH_PACKAGE) ?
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

                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                    >
                      CAP App.Package Id
                    </th>
                    {ApiData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? null : (
                      <th
                        scope="col"
                        className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                      >
                        ITEM DETAILS
                      </th>
                    )}
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                    >
                      RATE CARD
                    </th>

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
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                    >
                      DISCOUNT(₹)
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                    >
                      DISCOUNT(%)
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
                    {ApiData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? (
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
                    {(ApiData?.status === MedexOrderStatus.CLOSED || ApiData?.status === MedexOrderStatus?.PARTIALLY_CANCELLED ||
                      ApiData?.status ===
                      MedexOrderStatus.CANCELLED_WITH_VALUE_TRANSFER ||
                      ApiData.status ===
                      MedexOrderStatus.VALUE_TRANSFER_APPROVAL_PENDING) &&
                      ApiData?.orderType ===
                      MedexOrderType?.CORPORATE_AGREEMENT &&
                      !hidecancel && (!ApiData?.valueTransferedOrderCount || ApiData?.valueTransferedOrderCount < 2) ? (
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
                      const message = "No items Added";
                      return (
                        <tr
                          key={idx + 1}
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
                          <td className=" px-6 py-4 whitespace-nowrap mt-2 text-sm text-secondary-500">
                            {idx + 1}
                          </td>

                          {MedexOrderType.CORPORATE_AGREEMENT ===
                            ApiData?.orderType ? (
                            <td className="px-2 py-4 w-96 break-words mt-2 text-sm text-secondary-500">
                              <div>
                                {contest?.inclusions?.length > 0 ? (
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
                              {contest?.itemType === Sku_Type?.PACKAGE || contest?.itemType === Sku_Type?.PROHEALTH_PACKAGE ? (
                                <a title="Transfer Facility"
                                  onClick={() => facilityChangeHandler(contest)}
                                  className="underline text-grey-700 mt-2 mr-2 cursor-pointer capitalize"
                                >

                                  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="24" enable-background="new 0 0 32 24" id="transfer"><path fill="#4e4e50" d="M32 20H7.992v4L0 18l7.992-6v4H32zM0 8h24v4l8-6-8-6v4H0z"></path></svg>
                                </a>
                              ) : null}
                            </td>
                          ) : null}
                          {MedexOrderType.CUSTOM === ApiData?.orderType ? (
                            <td className="px-2 py-4 whitespace-nowrap mt-2 text-sm text-secondary-500">
                              <div>
                                {contest?.inclusions &&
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

                          <td className="px-2 py-4 whitespace-nowrap mt-2 text-sm text-secondary-500">
                            {
                              (contest?.itemType === Sku_Type?.PACKAGE && contest?.packageCategory === Sku_Category?.CORPORATE_PACKAGE) || contest?.itemType === Sku_Type?.PROHEALTH_PACKAGE ? <>
                                <input type="text" id="txtCapAppointmentPackageId" name="CapPackageId" value={contest?.capAppointmentPackageId} disabled={(ApiData?.status === MedexOrderStatus.OPEN ||
                                  ApiData?.status === MedexOrderStatus.NEW) ? false : true} maxLength={20} onChange={(e: any) => capAppontmentPackageChangeHandler(e, idx)} onKeyDown={handleKeyDown}
                                /></> : null
                            }
                          </td>
                          {ApiData?.orderType === MedexOrderType.RETAIL ? (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-secondary-500">
                              {contest?.itemName}
                            </td>
                          ) : null}

                          <td className="px-2 py-4 whitespace-nowrap mt-2 text-sm text-secondary-500">
                            {contest?.rateCardInfo?.rateCardName}
                          </td>


                          {ApiData?.status != MedexOrderStatus.NEW &&
                            ApiData?.status != MedexOrderStatus.OPEN ? (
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
                            "--"
                          )}

                          {MedexOrderType.CUSTOM === ApiData?.orderType ? (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                              {truncateToFixed(Number(contest?.maxCustomPrice), 2)}
                            </td>
                          ) : null}

                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {(ApiData.status === MedexOrderStatus.NEW ||
                              ApiData.status === MedexOrderStatus.OPEN) &&
                              contest?.item?.itemType === Sku_Type?.CONSULTATION ? (
                              <div>
                                <input
                                  type="number"
                                  // defaultValue={0}
                                  value={contest?.item?.unitPrice}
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
                            ) : contest?.itemPrice ? (
                              Number(contest?.itemPrice).toFixed(2)
                            ) : (
                              Number(contest?.unitPrice).toFixed(2)
                            )}
                          </td>

                          {/* <td className="px-2 py-4 whitespace-nowrap mt-2 text-sm text-gray-500">
                            {
                              contest?.item?.itemPrice ?
                                truncateToFixed(Number(contest?.item?.itemPrice), 2) :
                                truncateToFixed(Number(contest?.unitPrice), 2)
                            }
                          </td> */}
                          <td className="px-2 py-4 whitespace-nowrap mt-2 text-sm text-gray-500">
                            {isEditable && (
                              <button
                                type="button"
                                disabled={
                                  contest?.itemType === Sku_Type?.PACKAGE || contest?.itemType === Sku_Type?.PROHEALTH_PACKAGE ? true
                                    : false
                                }
                                onClick={() => quantityDecrementhanler(idx)}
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
                                  contest?.itemType === Sku_Type?.PACKAGE || contest?.itemType === Sku_Type?.PROHEALTH_PACKAGE ? true
                                    : false
                                }
                                onClick={() =>
                                  quantityIncrementhanler(idx, contest?.itemId)
                                }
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
                            <td className="px-2 py-4 whitespace-nowrap mt-2 text-sm text-gray-500">
                              {contest?.discountInfo?.isDiscountApplicable ? (
                                <div className="flex">
                                  <p>{truncateToFixed(Number(contest?.discountInfo?.discount || 0), 2)}</p>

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

                          <td className="px-2 py-4 whitespace-nowrap mt-2 text-sm text-gray-500">
                            {
                              isFloat((contest?.unitPrice) * tableItemData?.[idx]?.quantity)
                                ? Number((contest?.unitPrice) * tableItemData?.[idx]?.quantity)?.toFixed(2)
                                : (contest?.unitPrice) * tableItemData?.[idx]?.quantity + '.00'
                            }

                          </td>
                          {console.log(serviceWiseDiscount, contest?.discountInfo, "serviceWiseDiscountserviceWiseDiscount")}
                          {
                            serviceWiseDiscount?.serviceWiseType === DISCOUNT_TYPES?.SERVICE_WISE && serviceWiseDiscount?.discountMode?.toString()?.toUpperCase() === DiscountType?.RUPEE ? <>
                              <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                {contest?.discountInfo?.isDiscountApplicable ||
                                  (contest?.discountInfo?.discount > 0 &&
                                    contest?.discountInfo?.discountType) ? (
                                  <div className="flex">
                                    <input
                                      type="text"
                                      pattern="^\d*\.?\d*$"
                                      value={contest?.serviceWiseAmount}
                                      disabled={
                                        (ApiData?.orderType ===
                                          MedexOrderType?.CUSTOM &&
                                          ApiData?.status ==
                                          MedexOrderStatus.OPEN) ||
                                          (ApiData?.discountInfo?.discountStatus ===
                                            DiscountStatus?.approved &&
                                            ApiData.status === MedexOrderStatus.OPEN
                                            ? true
                                            : false) || (discountApprover && Object?.keys(discountApprover).length > 0)
                                          ? true
                                          : !isEditable
                                      }
                                      className="w-24 py-1 px-2 rounded-lg"
                                      onChange={(e) => {
                                        updatingDiscountInRupees(e, contest, idx);
                                      }}
                                    />

                                  </div>
                                ) : (
                                  "Not Applicable"
                                )}
                              </td>
                            </> : <>
                              {
                                serviceWiseDiscount?.serviceWiseType === DISCOUNT_TYPES?.SERVICE_WISE && serviceWiseDiscount?.discountMode?.toString()?.toUpperCase() === DiscountType?.PERCENTAGE ?
                                  <>
                                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                      {contest?.discountInfo?.isDiscountApplicable ||
                                        (contest?.discountInfo?.discount > 0 &&
                                          contest?.discountInfo?.discountType) ? (
                                        <div className="flex">
                                          <p>
                                            {contest?.serviceWiseAmount}{"₹"}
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
                                              : false) || (discountApprover && Object?.keys(discountApprover).length > 0)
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
                                        {truncateToFixed(Number(contest?.discountInfo?.discount || 0), 2)}
                                        {contest?.discountInfo?.discountType ===
                                          DiscountType.PERCENTAGE
                                          ? "%"
                                          : contest?.discountInfo?.discountType ===
                                          DiscountType.RUPEE ?? "₹"}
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
                              {contest?.discountInfo?.isDiscountApplicable
                                ? (contest?.priceAfterDiscount ?
                                  truncateToDecimals(Number(contest?.priceAfterDiscount), 2) :
                                  truncateToDecimals(Number(contest?.price), 2)
                                ) : "Not Aplicable"
                              }
                            </td>
                          )}

                          <td className="px-2 py-3 text-left text-xs font-medium text-gray-600 tracking-wider">
                            {
                              contest?.taxAfterDiscount
                                ? truncateToDecimals(Number(contest?.taxAfterDiscount), 2)
                                : contest?.taxAmount
                                  ? truncateToDecimals(Number(contest?.taxAmount), 2)
                                  : "--"
                            }
                            <div
                              className="mt-1 relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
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

                          <td
                            scope="col"
                            className="px-2 py-3 text-left text-xs font-medium text-gray-600 tracking-wider"
                          >
                            {
                              truncateToDecimals(Number(contest?.sponsorshipAmount), 2)
                              // isFloat(Number(contest?.sponsorshipAmount)) ? Number(contest?.sponsorshipAmount).toFixed(2) : Number(contest?.sponsorshipAmount) + '.00'
                            }
                            <span>
                              ({contest?.sponsorshipInfo?.sponsorship ? contest?.sponsorshipInfo?.sponsorship : 0}%)
                            </span>
                          </td>

                          {/* {console.log(`corporate item list`,contest)} */}
                          {/* {
                          ApiData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? ( */}

                          <td scope="col" className="px-2 py-3 text-left text-xs font-medium text-gray-600 tracking-wider">
                            {contest?.netValue
                              ?
                              truncateToDecimals(Number(contest?.netValue * (100 - Number(contest?.sponsorshipInfo?.sponsorship ? contest?.sponsorshipInfo?.sponsorship : 0)) / 100), 2)
                              // isFloat(contest?.netValue * (100 - Number(contest?.sponsorshipInfo?.sponsorship ? contest?.sponsorshipInfo?.sponsorship : 0)) / 100)
                              //   ? Number(contest?.netValue * (100 - Number(contest?.sponsorshipInfo?.sponsorship ? contest?.sponsorshipInfo?.sponsorship : 0)) / 100)?.toFixed(2)
                              //   : parseFloat((contest?.netValue * (100 - Number(contest?.sponsorshipInfo?.sponsorship ? contest?.sponsorshipInfo?.sponsorship : 0)) / 100)?.toString()) + '.00'
                              : "--"
                            }
                            (
                            {contest?.discountInfo?.isDiscountApplicable ||
                              (contest?.discountInfo?.discount > 0 &&
                                contest?.discountInfo?.discountType) ? (
                              <div className="flex">
                                <p>
                                  {truncateToFixed(Number(contest?.discountInfo?.discount ? contest?.discountInfo?.discount : 0), 2)}
                                  {contest?.discountInfo?.discountType ===
                                    DiscountType.PERCENTAGE
                                    ? "%"
                                    : contest?.discountInfo?.discountType ===
                                      DiscountType.RUPEE ? "₹" : ""}
                                </p>
                              </div>
                            )
                              : null
                            }
                            )


                          </td>
                          {/* ) 
                           : (
                             <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                               {contest?.totalAfterDiscount
                                ? (isFloat(contest?.totalAfterDiscount)
                                  ? Number(contest?.totalAfterDiscount)?.toFixed(2)
                                  : parseFloat(contest?.totalAfterDiscount) + '.00')
                                : contest?.netValue
                                  ? (isFloat(contest?.netValue)
                                    ? Number(contest?.netValue)?.toFixed(2)
                                    : parseFloat(contest?.netValue) + '.00')
                                  : "--"}
                            </td>
                          )
                          } */}

                          {ApiData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? (
                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                              {
                                truncateToFixed(Number(contest?.customerAmount), 2)
                                // isFloat(Number(contest?.customerAmount)) ? (Number(contest?.customerAmount)).toFixed(2) : (Number(contest?.customerAmount)) + '.00'
                              }
                            </td>
                          ) : null}

                          {isEditable && (
                            <td
                              className="px-2 py-3 whitespace-nowrap  text-sm text-gray-600 "
                              colSpan={3}
                            >
                              {
                                ApiData?.status ===
                                  MedexOrderStatus.OPEN || ApiData?.status ===
                                  MedexOrderStatus.NEW ?
                                  (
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
                                  ) : null}
                            </td>
                          )}

                          {hidecancel === true ? (
                            ApiData?.status === MedexOrderStatus.PENDING || ApiData?.status === MedexOrderStatus.SELFCREDIT ||
                              ApiData?.status === MedexOrderStatus.CLOSED || ApiData?.status === MedexOrderStatus?.PARTIALLY_CANCELLED ||
                              ApiData?.status ===
                              MedexOrderStatus.CANCELLATION_IN_PROGRESS ? (
                              ApiData?.lineItems?.some(
                                (items: any) => items.itemId === contest?.itemId
                              ) &&
                                contest?.cancelRequestRaised === true ? (
                                <td className="ml-2 ">
                                  <input
                                    type="checkbox"
                                    disabled={
                                      contest?.cancelRequestRaised &&
                                      contest?.status ===
                                      LineItemStatus.CANCELLED ||
                                      (ApiData?.status ===
                                        MedexOrderStatus?.CANCELLATION_IN_PROGRESS ||
                                        ApiData?.status ===
                                        MedexOrderStatus?.CANCELLED)
                                    }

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
                              <div className=" bg-gray-100">aa</div>
                            )
                          ) : ApiData?.status === MedexOrderStatus.PENDING || ApiData?.status === MedexOrderStatus.SELFCREDIT ||
                            ApiData?.status === MedexOrderStatus.CLOSED || ApiData?.status === MedexOrderStatus?.PARTIALLY_CANCELLED ||
                            ApiData?.status ===
                            MedexOrderStatus.CANCELLATION_IN_PROGRESS ? (
                            ApiData?.lineItems?.some(
                              (items: any) => items.itemId === contest?.itemId
                            ) &&

                              contest?.cancelRequestRaised === true && contest?.status !== LineItemStatus.CANCELLED ? (
                              <td className="ml-2">
                                <input
                                  type="checkbox"
                                  disabled={
                                    (ApiData?.status ===
                                      MedexOrderStatus?.CANCELLATION_IN_PROGRESS ||
                                      ApiData?.status ===
                                      MedexOrderStatus?.CANCELLED) ||
                                    contest?.status === LineItemStatus.CANCELLED
                                  }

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

                          {(ApiData?.status === MedexOrderStatus.CLOSED || ApiData?.status === MedexOrderStatus?.PARTIALLY_CANCELLED ||
                            ApiData.status ===
                            MedexOrderStatus.VALUE_TRANSFER_APPROVAL_PENDING) &&
                            ApiData?.orderType ===
                            MedexOrderType?.CORPORATE_AGREEMENT &&
                            contest?.status !== LineItemStatus.CANCELLED && (contest?.packageCategory === Sku_Category?.CORPORATE_PACKAGE || contest?.itemType === Sku_Type?.PACKAGE || contest?.itemType === Sku_Type?.PROHEALTH_PACKAGE) &&
                            !hidecancel && (!ApiData?.valueTransferedOrderCount || ApiData?.valueTransferedOrderCount < 2) ? (
                            <td className="w-8">
                              <input
                                type="checkbox"
                                value=""
                                name="default-radio"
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
                          ) :
                            ApiData.status ===
                              MedexOrderStatus.CANCELLED_WITH_VALUE_TRANSFER ? (
                              <td className="w-8">
                                <input
                                  type="checkbox"
                                  value=""
                                  className={
                                    ApiData?.status ===
                                      MedexOrderStatus.CANCELLED_WITH_VALUE_TRANSFER
                                      ? "bg-slate-300 border-none"
                                      : ""
                                  }
                                  name="default-radio"
                                  defaultChecked={
                                    contest.valueTransfer ===
                                    ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED
                                  }
                                  disabled={
                                    disable ||
                                    ApiData.status ===
                                    MedexOrderStatus.CANCELLED_WITH_VALUE_TRANSFER
                                  }
                                />
                              </td>
                            ) :
                              null}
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
      {ApiData?.valueTransferInfo?.lineItems?.length ? (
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
                      <th
                        scope="col"
                        className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                      >
                        CAP App.Package Id
                      </th>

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
                      <th
                        scope="col"
                        className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                      >
                        To Pay
                      </th>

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

                    {ApiData?.valueTransferInfo?.lineItems?.length ? (
                      ApiData?.valueTransferInfo?.lineItems?.map(
                        (contest: any, idx: any) => {
                          const message = "No items Added";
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
                                    {contest?.inclusions ? (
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
                              <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                {contest?.capAppointmentPackageId}
                              </td>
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

                              {ApiData?.orderType === MedexOrderType.RETAIL ? (
                                <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {contest?.rateCardInfo?.rateCardName}
                                </td>
                              ) : null}

                              {ApiData?.status != MedexOrderStatus.NEW &&
                                ApiData?.status != MedexOrderStatus.OPEN ? (
                                <td
                                  className={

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
                              </td>
                              <td className="px-2 py-4 whitespace-nowrap text-sm mt-5 text-gray-500 flex">
                                {contest.taxAfterDiscount
                                  ? truncateToFixed(Number(contest?.taxAfterDiscount), 2)
                                  : contest.taxAmount
                                    ? truncateToFixed(Number(contest?.taxAmount), 2)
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
                                    contest?.sponsorshipInfo?.sponsorship > 0 ? isFloat((Number(contest?.unitPrice) *
                                      Number(tableItemData?.[idx]?.quantity)) * (contest?.sponsorshipInfo?.sponsorship / 100)) ? (Number((Number(contest?.unitPrice) *
                                        Number(tableItemData?.[idx]?.quantity)) * (contest?.sponsorshipInfo?.sponsorship / 100))?.toFixed(2)) :
                                      ((Number(contest?.unitPrice) *
                                        Number(tableItemData?.[idx]?.quantity)) * (contest?.sponsorshipInfo?.sponsorship / 100)) + '.00' :
                                      isFloat(Number(contest?.unitPrice) *
                                        Number(tableItemData?.[idx]?.quantity)) ? (Number(contest?.unitPrice) *
                                          Number(tableItemData?.[idx]?.quantity))?.toFixed(2) : (Number(contest?.unitPrice) *
                                            Number(tableItemData?.[idx]?.quantity)) + '.00'}

                                  <span>
                                    ({contest?.sponsorshipInfo?.sponsorship}%)
                                  </span>
                                </td>
                              ) : null}


                              <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                {contest?.customerToPay
                                  ? truncateToFixed(Number(contest?.customerToPay), 2)
                                  : "---"}
                                ({contest?.discountInfo?.isDiscountApplicable ||
                                  (contest?.discountInfo?.discount > 0 &&
                                    contest?.discountInfo?.discountType) ? (
                                  <div className="flex">
                                    <p>
                                      {truncateToFixed(Number(contest?.discountInfo?.discount), 2)}
                                      {contest?.discountInfo?.discountType ===
                                        DiscountType.PERCENTAGE
                                        ? "%"
                                        : contest?.discountInfo?.discountType ===
                                          DiscountType.RUPEE ? "₹" : ""}
                                    </p>
                                  </div>
                                )
                                  : null
                                })
                              </td>


                              <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                {contest?.customerAmount
                                  ? truncateToFixed(Number(contest?.customerAmount), 2)
                                  : "---"}

                              </td>

                              {isEditable && (
                                <td
                                  className="px-2 py-3 whitespace-nowrap  text-sm text-gray-600 "
                                  colSpan={3}
                                >
                                  {
                                    ApiData?.status ===
                                      MedexOrderStatus.OPEN || ApiData?.status ===
                                      MedexOrderStatus.NEW ?
                                      (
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
                                      ) : null}
                                </td>
                              )}

                              {hidecancel === true ? (
                                ApiData?.status === MedexOrderStatus.PENDING || ApiData?.status === MedexOrderStatus.SELFCREDIT ||
                                  ApiData?.status === MedexOrderStatus.CLOSED || ApiData?.status === MedexOrderStatus?.PARTIALLY_CANCELLED ||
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
                                            MedexOrderStatus?.CLOSED || ApiData?.status === MedexOrderStatus?.PARTIALLY_CANCELLED || ApiData?.status === MedexOrderStatus?.PARTIALLY_CANCELLED ||
                                            ApiData?.status ===
                                            MedexOrderStatus?.CANCELLED) &&
                                          contest?.status ===
                                          LineItemStatus.CANCELLED
                                          // || contest?.status === LineItemStatus.CREATED
                                        }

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
                                MedexOrderStatus.PENDING || ApiData?.status === MedexOrderStatus.SELFCREDIT ||
                                ApiData?.status === MedexOrderStatus.CLOSED || ApiData?.status === MedexOrderStatus?.PARTIALLY_CANCELLED ||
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
                                          MedexOrderStatus?.CLOSED || ApiData?.status === MedexOrderStatus?.PARTIALLY_CANCELLED ||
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
      ) : null}

      <Slider
        show={show}
        setShow={setShow}
        inclusions={sliderInclusions}
        tableItemData={tableItemData}
        apiData={ApiData}
        mappedItems={mappedItems}
      ></Slider>
      <ChangeFacilitySlider
        show={facilityChangeSlider}
        setShow={setFacilityChangeSlider}
        facilityChange={facilityChange}
        tableItemData={tableItemData}
        apiData={ApiData}
        setTableItemData={setTableItemData}
      ></ChangeFacilitySlider>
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