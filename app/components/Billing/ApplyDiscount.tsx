//@ts-noCheck
import React from "react";
import { useState, useEffect, useRef } from "react";
import {
  ApprovalStatus,
  ApprovalType,
  DiscountApplyingAs,
  DiscountStatus,
  DiscountType,
  MedexOrderStatus,
  DISCOUNT_TYPES,
  ahllServiceTypes,
  MedexOrderType,
  OrderType,
  LineItemStatus,
  truncateToFixed,
  truncateToDecimals
} from "../../models/MedexOrder";
import { InformationCircleIcon, PaperClipIcon } from "@heroicons/react/outline";
import Fuse from "fuse.js";
import { nanoid } from "nanoid";
import moment from "moment";
import blobService from "../../services/blob.service";
import AlertMesseages from "./AlertMesseages";
import DiscountCombobox from "../../utilities/discountCombobox";
import Loader from "./Loader";
import MedexDocuments from "../../utilities/documents";
import iamService from "../../services/iam.service";
import { Combobox } from "@headlessui/react";
import { PREFERENCE_TYPES } from "../../constants";
import ordersService from "../../services/orders.service";
import discretionaryDiscountService from "../../services/discretionaryDiscount.service";
import { Sku_Category, Sku_Type } from "../../models/MedexSku";
import { useAppSelector } from "../../redux/hooks";
import { returnNumberInDecimal } from "./ReUsableFunctions";
import { DISCOUNT_APPLICABLE_TYPE } from "../../models/MedexOrder";


function ApplyDiscount({
  discountInfo,
  setDiscountInfo,
  // applyDiscount,
  apiSchemaData,
  setApiSchemaData,
  tableItemData,
  setTableItemData,
  disable,
  itemsFromRateCard,
  setItemsFromRateCard,
  setAuthorityApproverForDiscretionary,
  setIsDiscountCleared,
  // applyDiscountForDiscretionaryDiscount,
  isSelectedDiscretionaryDiscount,
  setIsSelectedDiscretionaryDisocunt,
  discountApprover,
  setDiscountApprover,
  setCheckOutButtonDisbale,
  cleardiscountButtonDisbale,
  setCleardiscountButtonDisbale,
  selectedAgreement,
  setServiceWiseDiscount, serviceWiseDiscount,
  discretionaryPercentage, setDiscretionaryPercentage,
  discretionaryDiscountable, setDiscretionaryDiscountable,
  discretionaryDiscountApprovers,
  setDiscretionaryDiscountApprovers
}: any) {
  const [getAllDiscountPlans, setGetAllDiscountPlans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [passUrlForMedex, setPassUrlForMedex] = useState(
    apiSchemaData?.discountInfo?.documentsForDiscount
  );
  const [filterDiscountPlans, setFilterDiscountPlans] = useState([]);
  const [alertMessage, setAlertMessage] = useState("");
  const [open, setOpen] = useState(false);
  const [showDocuments, setShowDocuments] = useState(false);
  const [employeeDocuments, setEmployeeDocuments] = useState({});
  const [blobUrl, setBlobUrl] = useState({});
  // const [isSelectedDiscretionaryDiscount, setIsSelectedDiscretionaryDiscount] =
  //   useState(false);


  const [
    totalDiscretionaryDiscountGivenThisMonth,
    setTotalDiscretionaryDiscountGivenThisMonth,
  ] = useState(0);
  const [twoPercentOfRevenueForThisMonth, setTwoPercentOfRevenueForThisMonth] =
    useState(100000);
  // const [discretionaryPercentage, setDiscretionaryPercentage] =
  //   useState<any>(0);

  const [discountDetails, setDiscountDetails] = useState({});
  const [selectedItem, setSelectedItem] = useState("");
  const [selectedDiscountType, setSelectedDiscountType] = useState("");
  const [selectedDiscountPercentageType, setSelectedDiscountPercentageType] = useState("");
  const [onlyRegFeeIsPresent, setOnlyRegFeeIsPresent] = useState(false);
  const [selectedDiscCategoryType, setSelectedDiscCategoryType] = useState("");
  const [discCategoryType, setDiscCategoryType] = useState([]);

  // const discretionaryPercentageRef = useRef(null);

  const discountPercentages = [
    {
      discountType: "Amount",
      discountTypeId: "rupee"
    }, {
      discountType: "Percentage",
      discountTypeId: "percentage"
    }
  ]

  const discountTypes = [
    {
      discountName: "Discount Plans", //Line Item Wise Discount
      discountId: DISCOUNT_TYPES.DISCOUNT_PLANS
    }
  ]
  if ((apiSchemaData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT && Number(apiSchemaData?.agreementInfo?.sponsorshipPercent) < 100) || apiSchemaData?.orderType === MedexOrderType?.RETAIL) {
    let objService1 = {
      discountName: "Discretionary Bill Wise", //"Discretionary Discount",
      discountId: DISCOUNT_TYPES.DISCRETIONARY
    }
    if (!discountTypes?.some((objDisc: any) => objDisc?.discountName === objService1?.discountName)) {
      // alert(apiSchemaData?.orderType);
      discountTypes.push(objService1);
    }

    let objService = {
      discountName: "Discretionary Service Wise",
      discountId: DISCOUNT_TYPES.SERVICE_WISE
    }
    if (!discountTypes?.some((objDisc: any) => objDisc?.discountName === objService?.discountName)) {
      // alert(apiSchemaData?.orderType);
      discountTypes.push(objService);
    }
  }

  useEffect(() => {
    // debugger;
    let regWaive = 0;
    let objReg = tableItemData?.filter((objReg: any) => objReg?.isWaivedOff === true && objReg?.itemType === Sku_Type?.REGISTRATION);
    if (objReg?.length > 0) {
      regWaive = objReg?.[0]?.netValue;
    }
    if ((Number(regWaive) > 0 && tableItemData?.length === 1)) {
      clearDiscount(true);
      setIsDiscountCleared(() => false);
    }
  }, [apiSchemaData?.discountInfo?.planCategory, apiSchemaData?.discountInfo?.discountInfo?.discountValue, serviceWiseDiscount?.serviceWiseType, discretionaryPercentage, discretionaryDiscountable])

  console.log(apiSchemaData?.discountInfo, discretionaryDiscountable, selectedDiscountType, "apiSchemaData?.discountInfo1111-111");

  useEffect(() => {
    // debugger;
    setSelectedDiscountType(() => selectedDiscountType ? selectedDiscountType : apiSchemaData?.discountInfo?.planCategory);
    setDiscretionaryPercentage(() => Number(apiSchemaData?.discountInfo?.discountInfo?.discountValue ? apiSchemaData?.discountInfo?.discountInfo?.discountValue : discretionaryPercentage));
    if (apiSchemaData?.discountInfo?.approverInfo) {
      setAuthorityApproverForDiscretionary(() => apiSchemaData?.discountInfo?.approverInfo);
      setDiscountApprover(() => apiSchemaData?.discountInfo?.approverInfo);
      setIsSelectedDiscretionaryDisocunt(() => true);
    }
  }, [apiSchemaData?.discountInfo?.planCategory, selectedDiscountType, discountInfo, discountApprover]);

  useEffect(() => {
    // debugger;
    if (discretionaryPercentage > 0 && apiSchemaData?.status !== MedexOrderStatus?.CANCELLED && apiSchemaData?.status !== MedexOrderStatus?.CLOSED && apiSchemaData?.status !== MedexOrderStatus?.NEW && apiSchemaData?.status !== MedexOrderStatus?.DISCOUNT_PENDING && apiSchemaData?.discountInfo?.approverInfo && apiSchemaData?.discountInfo?.discountStatus === DiscountStatus?.pending) {
      (async () => {
        let prefernece = getScopes?.find(
          (AllScopes: any) =>
            AllScopes?.preferenceType === PREFERENCE_TYPES?.DISCOUNT_PLAN_CATEGORIES
        );
        console.log(prefernece?.preferenceInfo?.categories, "prefernece?.preferenceInfo?.categories");
        setDiscCategoryType(() => prefernece?.preferenceInfo?.categories);
        getApprovers();
      })();
    }
  }, [apiSchemaData?.discountInfo?.planCategory, selectedDiscountType])

  const discountCategoryType = (e) => {
    setSelectedDiscCategoryType(() => e.target.value);
    if (apiSchemaData?.discountInfo) {
      // debugger;
      apiSchemaData.discountInfo.discCategoryType = e.target.value;
      setApiSchemaData((objData: any) => ({ ...objData, "discountInfo.discCategoryType": e.target.value }));
    }
  }

  const discountPercentageType = (e) => {
    // debugger;
    setSelectedDiscountPercentageType(() => e.target.value)
    setDiscretionaryDiscountable(() => 0);
    apiSchemaData.discountInfo.discountInfo = {
      discountValue: 0
    };
    clearDiscount(false)
    setDiscountInfo({});
    setDiscretionaryPercentage(() => 0)
    setDiscountApprover()
    setDiscretionaryDiscountApprovers(() => []);
    setSelectedItem("")

    setCleardiscountButtonDisbale(() => false);
    setApiSchemaData(() => apiSchemaData)

    setServiceWiseDiscount((objDisc: any) => ({ ...objDisc, serviceWiseType: selectedDiscountType, discountMode: e.target.value }));

  }

  const discountChangeHandler = (e) => {
    // debugger;
    apiSchemaData.discountInfo = {};
    setDiscretionaryPercentage(0);
    setDiscountInfo({});
    if (Number(apiSchemaData?.totalAfterDiscount) === 0) {
      setOpen(true);
      setAlertMessage("Discount not applicable if there is no due amount ");
      clearDiscount(true);
      setIsDiscountCleared(() => false);
      return;
    }
    if (e.target.value != "") {
      if (e.target.value === DiscountApplyingAs.DiscretionaryDiscount || e.target.value === DiscountApplyingAs.ServiceWise_Discount) {
        if (apiSchemaData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {
          if (selectedAgreement?.isdiscretionaryDiscount === true) {
            setIsSelectedDiscretionaryDisocunt(true);
          }
          else {
            setOpen(true);
            setAlertMessage("It is not configured yet.Please check with administrator and try again...!!! ");
            return;
          }
        } else {
          setIsSelectedDiscretionaryDisocunt(true);
        }
        // debugger;
        let prefernece = getScopes?.find(
          (AllScopes: any) =>
            AllScopes?.preferenceType === PREFERENCE_TYPES?.DISCOUNT_PLAN_CATEGORIES
        );
        console.log(prefernece?.preferenceInfo?.categories, "prefernece?.preferenceInfo?.categories");
        setDiscCategoryType(() => prefernece?.preferenceInfo?.categories);
        setSelectedDiscountType(() => "");
      }
      else {
        setDiscCategoryType(() => []);
        setSelectedDiscountType(() => "");
        setIsSelectedDiscretionaryDisocunt(false)
      }
      clearDiscount(false)
      setDiscountApprover()
      setSelectedItem("")
      setDiscountInfo({})
      setApiSchemaData(() => apiSchemaData)
      setSelectedDiscountType(() => e.target.value);
      setSelectedDiscountPercentageType(() => "");
      setDiscretionaryDiscountable(0);
      setDiscretionaryPercentage(0);
      apiSchemaData.discountInfo.discountInfo = {
        discountType: ""
      }
      setServiceWiseDiscount((objDisc: any) => ({ ...objDisc, serviceWiseType: e.target.value, discountMode: "" }));
    }
    else {
      setServiceWiseDiscount((objDisc: any) => ({ ...objDisc, serviceWiseType: e.target.value, discountMode: "" }));
      apiSchemaData.discountInfo.discountInfo = {
        discountType: ""
      }
      setSelectedDiscountPercentageType(() => "");
      setSelectedDiscountType("");
      setDiscretionaryDiscountable(0);
      setDiscretionaryPercentage(0);
    }
  }

  console.log(selectedDiscountType, selectedDiscountPercentageType, apiSchemaData.discountInfo, "selectedDiscountTypeselectedDiscountType")

  const getSelectedDiscretionaryDiscountApprover = (item: any) => {
    // console.log("selected discretionary approver", item)
    item.status = ApprovalStatus.PENDING;
    apiSchemaData.discountInfo.approverInfo = item;
    setApiSchemaData(() => apiSchemaData);
    setAuthorityApproverForDiscretionary({ ...item });
    setDiscountApprover({ ...item });

  };

  function classNames(...classes: (string | boolean)[]) {
    return classes.filter(Boolean).join(" ");
  }

  let getScopes: any = [];

  getScopes = useAppSelector((state: any) => state?.preferences);

  const callDiscountPlans = async () => {
    let discountPlans: any = [];
    if (apiSchemaData?.orderType === OrderType?.CORPORATE_AGREEMENT) {
      console.log(selectedAgreement, "selectedAgreementselectedAgreementselectedAgreement");
      discountPlans = selectedAgreement?.discountPlans ? [...selectedAgreement?.discountPlans] : apiSchemaData?.agreementInfo?.discountPlans;
    } else {
      if (getScopes?.length > 0) {
        const scopesFromPreference = getScopes?.filter(
          (AllScopes: any) =>
            AllScopes?.preferenceType === PREFERENCE_TYPES?.DISCOUNT_PLANS
        );
        discountPlans = scopesFromPreference?.[0]?.preferenceInfo?.plans ?? [];
      }
    }

    setGetAllDiscountPlans(discountPlans);
    setFilterDiscountPlans(discountPlans);
    if (discountPlans?.length === 0) {
      let objDiscountTypes = {
        discountName: "Discretionary Discount",
        discountId: DISCOUNT_TYPES.DISCRETIONARY
      }
      discountTypes.push({ ...objDiscountTypes });
    }
  };

  const onChangePercentageHandler = (event: any) => {

    setAuthorityApproverForDiscretionary(() => "");
    setDiscountApprover(() => "");
    setDiscretionaryDiscountApprovers(() => []);
    if (apiSchemaData?.discountInfo?.approverInfo) {
      apiSchemaData.discountInfo.approverInfo = {};
    }
    const MAX_PERCENTAGE_VALUE = 100;
    const MAX_PERCENTAGE_LENGTH = 3;

    let value = event.target.value
      .replace(/[^0-9.]/g, '')
      .replace(/(\..*?)\..*/g, '$1');
    value = value ? value : 0;
    //debugger;
    if (selectedDiscountPercentageType?.toString().toLocaleUpperCase() === DiscountType?.RUPEE) {
      const isValid = /^-?\d+(\.\d{0,2})?$/.test(event.target.value);
      if (!isValid) {
        setDiscretionaryDiscountable(() => 0);
        if (apiSchemaData?.discountInfo?.discountInfo?.discountValue) {
          apiSchemaData.discountInfo.discountInfo.discountValue = 0
        }
        return;
      }
      if (Number(value)) {
        console.log(Number(value), "Number(value)");
        let activeLineItemsRegSum = tableItemData?.reduce(
          (accumulator: number, item: any) => {
            return item?.itemType === Sku_Type?.REGISTRATION ? Number(item?.netValue || 0) : 0;
          },
          0
        );
        // debugger;
        if (Number(truncateToFixed(Number(apiSchemaData?.totalAmount), 2)) >= Number(value)) {
          let objPerntg = Number(Number(value) / Number(apiSchemaData?.totalAmount)) * 100;
          setDiscretionaryPercentage(() => Number(objPerntg));
          setDiscretionaryDiscountable(() => value);
          if (apiSchemaData?.discountInfo?.discountInfo?.discountValue >= 0) {
            apiSchemaData.discountInfo.discountInfo.discountValue = Number(objPerntg) || 0;
          }
        }
        else {
          setOpen(true);
          setAlertMessage("discount amount is exceeded then total amount of the bill");
          setDiscretionaryPercentage(() => 0)
          setDiscretionaryDiscountable(() => 0);
          if (apiSchemaData?.discountInfo?.discountInfo?.discountValue >= 0) {
            apiSchemaData.discountInfo.discountInfo.discountValue = 0

          }
          return;
        }
      } else {
        setDiscretionaryPercentage(() => 0)
        setDiscretionaryDiscountable(() => 0);
        if (apiSchemaData?.discountInfo?.discountInfo?.discountValue >= 0) {
          apiSchemaData.discountInfo.discountInfo.discountValue = 0;
        }
      }

    }
    if (selectedDiscountPercentageType?.toString().toLocaleUpperCase() === DiscountType?.PERCENTAGE) {
      // debugger;
      if (Number(value) <= MAX_PERCENTAGE_VALUE) {
        if (Number(value) === MAX_PERCENTAGE_VALUE) {
          setDiscretionaryPercentage(() => MAX_PERCENTAGE_VALUE);
          setDiscretionaryDiscountable(() => MAX_PERCENTAGE_VALUE);
          return;
        }
        var decimals = value?.toString()?.split(".")?.length > 1 ? value : value?.toString()?.split(".")[1];

        if (decimals === "" || Number(decimals) >= 0) {
          if (
            Number(decimals) < MAX_PERCENTAGE_VALUE &&
            decimals?.length < MAX_PERCENTAGE_LENGTH
          ) {
            setDiscretionaryPercentage(() => value);
            setDiscretionaryDiscountable(() => value);
            if (apiSchemaData?.discountInfo?.discountInfo?.discountValue >= 0) {
              apiSchemaData.discountInfo.discountInfo.discountValue =
                Number(value) || 0;
            }
          }
        } else {
          setDiscretionaryPercentage(() => Number(value));
          setDiscretionaryDiscountable(() => Number(value));
          if (apiSchemaData?.discountInfo?.discountInfo?.discountValue >= 0) {
            apiSchemaData.discountInfo.discountInfo.discountValue =
              Number(value) || 0;
          }
        }
      }
    }
  };

  const filterDiscount = (e: any) => {
    const usingFuse = new Fuse(getAllDiscountPlans, {
      keys: ["planCatagory", "planName"],
      includeScore: false,
    });
    let result = usingFuse.search(e.target.value).map((search) => search.item);
    setFilterDiscountPlans(result.length ? result : getAllDiscountPlans);
  };

  useEffect(() => {
    callDiscountPlans();
  }, [getScopes?.length]);

  const uploadDocuments = async (event: any) => {
    setLoading(true);
    const file = event.target.files;
    let reader = new FileReader();
    reader.readAsDataURL(file[0]);
    reader.onload = (e) => {
      const imageData = { file: e.target?.result };
      setEmployeeDocuments(imageData);
    };
    const formData = new FormData();
    formData.append("file", file[0]);
    const photoid = nanoid();
    const data = {
      photoid: photoid,
      thumbnailWidth: 65,
      thumbnailHeight: 65,
      file: formData,
    };
    const uploadResult = await blobService.uploadBlob(data);
    const result = JSON.parse(JSON.stringify(uploadResult));
    setBlobUrl(result.data.data.blobUrl);
    let passUrlToMedex = [
      {
        documentName: result?.data?.data?.extraInfo?.fileOriginalName,
        url: result?.data?.data?.blobUrl,
      },
    ];
    setPassUrlForMedex(passUrlToMedex);

    apiSchemaData.discountInfo.documentsForDiscount = passUrlToMedex;
    setApiSchemaData({ ...apiSchemaData });
    setLoading(false);
  };

  useEffect(() => {
    setPassUrlForMedex(apiSchemaData?.discountInfo?.documentsForDiscount);
  }, [apiSchemaData?.discountInfo?.documentsForDiscount]);

  const getDiscounntValue = async (itemData: any, item: any) => {
    const sortedDiscountRules = item?.discountRules?.sort(
      (a, b) => b?.priority - a?.priority
    );
    let discountType: any;
    let discountValue = 0;
    let discountRule = {};
    const discObject = sortedDiscountRules
      ?.filter(
        (obj: any) =>
          obj.applicableToId === itemData?.chargeHeadInfo?.chargeHeadId ||
          obj.applicableToId === itemData?.group?.groupId ||
          obj.applicableToId === itemData?.subGroup?.subGroupId ||
          obj.applicableToId === itemData?.itemId
      )
      ?.sort((a, b) => b?.priority - a?.priority);
// debugger;
    if (discObject?.length === 0 || !discObject) {
      return {
        discountType: DiscountType.PERCENTAGE,
        discountValue: 0,
      };
    }
    if (discObject?.length > 0) {
      for (let j = 0; j < discObject?.length; j++) {
        // debugger;
        if (
          discObject?.[j]?.applicableType ===
          DISCOUNT_APPLICABLE_TYPE.CHARGEHEAD &&
          itemData?.chargeHeadInfo?.chargeHeadId ===
          discObject?.[j]?.applicableToId
        ) {
          discountValue = discObject?.[j]?.discountValue;
          discountType = discObject?.[j]?.discountType;
          discountRule = discObject?.[j];

          // console.log("item-ChargeHead", discObject?.[j]);
        } else if (
          discObject?.[j]?.applicableType ===
          DISCOUNT_APPLICABLE_TYPE.SKU_GROUP &&
          itemData?.group?.groupId === discObject?.[j]?.applicableToId
        ) {
          discountValue = discObject?.[j]?.discountValue;
          discountType = discObject?.[j]?.discountType;
          discountRule = discObject?.[j];

          // console.log("item-SkuGroup", discObject?.[j]);
        } else if (
          discObject?.[j]?.applicableType ===
          DISCOUNT_APPLICABLE_TYPE.SKU_SUB_GROUP &&
          itemData?.subGroup?.subGroupId === discObject?.[j]?.applicableToId
        ) {
          discountValue = discObject?.[j]?.discountValue;
          discountType = discObject?.[j]?.discountType;
          discountRule = discObject?.[j];

          // console.log("item-SkuSubGroup", discObject?.[j]);
        } else if (
          discObject?.[j]?.applicableType === DISCOUNT_APPLICABLE_TYPE.SKU &&
          itemData?.itemId === discObject?.[j]?.applicableToId
        ) {
          discountValue = discObject?.[j]?.discountValue;
          discountType = discObject?.[j]?.discountType;
          discountRule = discObject?.[j];

          // console.log("item-SKU", discObject?.[j]);
        }
        // based on pharmacy
        else if (
          discObject?.[j]?.applicableType === DISCOUNT_APPLICABLE_TYPE.PHARMACY
        ) {
          discountValue = discObject?.[j]?.discountValue;
          discountType = discObject?.[j]?.discountType;
          discountRule = discObject?.[j];
        }
        if (discObject?.length === j + 1) {
          // console.log(
          //   discountType,
          //   discountValue,
          //   discObject?.[j],
          //   "discountValuediscountValuediscountValuediscountValue-2222"
          // );
          return {
            discountType: discountType,
            discountValue: discountValue,
            discountRule: discObject?.[j],
          };
        }
      }
    }
  };

  const clearDiscount = (clearType: any) => {
    // debugger;
    setIsDiscountCleared(() => true);
    setIsSelectedDiscretionaryDisocunt(() => false);
    apiSchemaData.discountInfo = {};
    setDiscretionaryPercentage(0);
    setDiscountInfo({});
    if (clearType === true) {
      setSelectedDiscountType(() => "");
      setDiscCategoryType(() => []);
      setServiceWiseDiscount((serviceWiseDiscount: any) => ({ ...serviceWiseDiscount, serviceWiseType: "", discountMode: "" }))
    }

    setDiscountApprover()
    let tempTableItemData = [...tableItemData];

    // itemsFromRateCard?.map((rateCardItem) => {
    tempTableItemData?.map((tableItems) => {
      // debugger;
      const objItemsFromRC = itemsFromRateCard?.filter((rateCardItem) => rateCardItem?.sku?.skuId === tableItems?.itemId && rateCardItem?.rateCardId === tableItems?.rateCardInfo?.rateCardId);
      if (objItemsFromRC?.length > 0) {
        if (
          objItemsFromRC?.[0]?.sku?.skuId === tableItems?.itemId &&
          objItemsFromRC?.[0]?.rateCardId === tableItems?.rateCardInfo?.rateCardId
        ) {

          tableItems.discountInfo.isDiscountApplicable = objItemsFromRC?.[0]?.sku?.isDiscountApplicable,
            tableItems.discountInfo.discount = objItemsFromRC?.[0]?.sku?.discountPercent
              ? objItemsFromRC?.[0]?.discountPercent
              : 0;
          tableItems.discountInfo.discountType = DiscountType.PERCENTAGE;

          tableItems.priceAfterDiscount = objItemsFromRC?.[0]?.sku?.discountPercent
            ? objItemsFromRC?.[0]?.sku?.skuPrice * tableItems?.quantity -
            (objItemsFromRC?.[0]?.sku?.skuPrice *
              tableItems?.quantity *
              objItemsFromRC?.[0]?.sku?.discountPercent) /
            100
            : objItemsFromRC?.[0]?.sku?.skuPrice ? (objItemsFromRC?.[0]?.sku?.skuPrice * tableItems?.quantity) : (tableItems?.unitPrice * tableItems?.quantity);
        }
        if (tableItems?.serviceType === ahllServiceTypes.AHLL_OP_GP_CONSULTATION
          // && clearType
        ) {
          tableItems.discountInfo.discount = 0;
          tableItems.discountInfo.discountType = DiscountType.PERCENTAGE;
          tableItems.priceAfterDiscount = tableItems?.sponsorshipInfo?.sponsorship ? ((100 - Number(tableItems?.sponsorshipInfo?.sponsorship)) * Number(tableItems?.unitPrice) * Number(tableItems?.quantity)) / 100 : Number(tableItems?.unitPrice) * Number(tableItems?.quantity)
          tableItems.taxAfterDiscount = tableItems?.sponsorshipInfo?.sponsorship ? ((100 - Number(tableItems?.sponsorshipInfo?.sponsorship)) * Number(tableItems.taxAmount)) / 100 : Number(tableItems.taxAmount)
          tableItems.totalAfterDiscount = Number(tableItems.priceAfterDiscount) + Number(tableItems.taxAmount)
        }
        if (tableItems?.itemType === Sku_Type.REGISTRATION && tableItems?.isWaivedOff === true) {
          tableItems.isDiscountApplicable = true;
          tableItems.discountInfo.discountType = DiscountType.PERCENTAGE;
          tableItems.discountInfo.discount = 100;
          tableItems.priceAfterDiscount = 0;
          tableItems.totalAfterDiscount = 0;
        }
      }
      else if (tableItems?.itemType === Sku_Type.REGISTRATION && tableItems?.isWaivedOff === true) {
        tableItems.isDiscountApplicable = true;
        tableItems.discountInfo.discountType = DiscountType.PERCENTAGE;
        tableItems.discountInfo.discount = 100;
        tableItems.priceAfterDiscount = 0;
        tableItems.totalAfterDiscount = 0;
      } else {
        tableItems.discountInfo.discount = 0;
      }
      if (tableItems?.itemType === Sku_Type?.CONSULTATION) {
        tableItems.discountInfo.discount = 0;
      }
      tableItems.serviceWiseAmount = 0;
    });
    // });

    tempTableItemData?.map((tableItems: any) => {
      if (tableItems?.packageCategory === Sku_Category?.CORPORATE_PACKAGE) {
        if (tableItems?.discountInfo) {
          tableItems.discountInfo.discount = 0;
          tableItems.discountInfo.discountType = DiscountType.PERCENTAGE;
        }
        tableItems.priceAfterDiscount = tableItems?.sponsorshipInfo?.sponsorship ? ((100 - Number(tableItems?.sponsorshipInfo?.sponsorship)) * Number(tableItems?.unitPrice) * Number(tableItems?.quantity)) / 100 : Number(tableItems?.unitPrice) * Number(tableItems?.quantity)
        tableItems.taxAfterDiscount = tableItems?.sponsorshipInfo?.sponsorship ? ((100 - Number(tableItems?.sponsorshipInfo?.sponsorship)) * Number(tableItems.taxAmount)) / 100 : Number(tableItems.taxAmount)
        tableItems.totalAfterDiscount = Number(tableItems.priceAfterDiscount) + Number(tableItems.taxAmount)
        tableItems.serviceWiseAmount = 0;
      }
    });

    setCheckOutButtonDisbale(() => false);
    // console.log("tempTableItemData33", tempTableItemData)
    setSelectedItem(() => "");
    setApiSchemaData({ ...apiSchemaData });
    setTableItemData([...tempTableItemData]);
  };

  const viewRejectReason = () => {
    // alert(`${JSON.stringify(apiSchemaData?.discountInfo)}`);
    if (apiSchemaData?.discountInfo?.discountRejectReason?.length) {
      setOpen(true);
      setAlertMessage(apiSchemaData?.discountInfo?.discountRejectReason);
    } else {
      setOpen(true);
      setAlertMessage("Discount rejected from email ");
    }
  };

  const getDiscountPlan = async (item: any) => {
    // debugger;
    setCheckOutButtonDisbale(() => true);
    let tempDiscountInfo = {
      discountInfo: {
        discountType: DiscountType?.PERCENTAGE,
        discount: 0
      },
      discountStatus: "",
      isApprovalRequired: false,
      isDocumentsRequired: false,
      planId: "",
      planName: "",
      planCategory: "",
      discCategoryType: ""
    };

    let tempApiData = { ...apiSchemaData };

    const planInfo = await iamService.getDiscountPlanInfo(
      item?.planId ? item?.planId : item?.id
    );
    let objtoday = moment().tz('Asia/Kolkata').unix();
    // debugger;
    if (Number(planInfo?.data?.discountPlan?.effectiveFrom) <= Number(objtoday) && Number(planInfo?.data?.discountPlan?.effectiveTo) >= Number(objtoday)) {

      tempDiscountInfo.isApprovalRequired =
        planInfo?.data?.discountPlan?.isApprovalRequired;
      tempDiscountInfo.isDocumentsRequired =
        planInfo?.data?.discountPlan?.isDocumentsRequired;
      tempDiscountInfo.planCategory = planInfo?.data?.discountPlan?.planCategory ? planInfo?.data?.discountPlan?.planCategory : planInfo?.data?.discountPlan?.planName;
      tempDiscountInfo.planId = planInfo?.data?.discountPlan?.planId;
      tempDiscountInfo.planName = planInfo?.data?.discountPlan?.planName;
      // tempDiscountInfo.planCategory = planInfo?.data?.discountPlan?.planName;
      tempDiscountInfo.discountRules = planInfo?.data?.discountPlan?.discountRules;
      if (tempDiscountInfo?.isApprovalRequired === true) {
        tempDiscountInfo.discountStatus = DiscountStatus.pending;
      } else {
        tempDiscountInfo.discountStatus = DiscountStatus.canProceed;
      }
      tempDiscountInfo.discCategoryType = planInfo?.data?.discountPlan?.planCategory ? planInfo?.data?.discountPlan?.planCategory : planInfo?.data?.discountPlan?.planName;
      tempApiData.discountInfo = tempDiscountInfo;

      setDiscountInfo({ ...planInfo?.data?.discountPlan });
      // debugger;
      for (const lineItem of tableItemData) {

        if (lineItem?.discountInfo?.isDiscountApplicable === true) {
          const { discountType, discountValue, discountRule } =
            await getDiscounntValue(lineItem, planInfo?.data?.discountPlan);
// debugger;
          lineItem.discountInfo.discountType = discountType
            ? discountType
            : DiscountType?.PERCENTAGE;
          lineItem.discountInfo.discount = discountValue ? discountValue : 0;
          lineItem.discountInfo.discountRule = discountRule;
          tempDiscountInfo.discountInfo.discount = discountValue ? discountValue : 0;
        }

      }
      // debugger;
      let tempTableItemData = [...tableItemData];
      let appliedDiscountRuleCount = 0
      tempTableItemData?.forEach((item: any) => {
        item?.discountInfo?.discountRule ? appliedDiscountRuleCount = appliedDiscountRuleCount + 1 : appliedDiscountRuleCount = appliedDiscountRuleCount
      })

      if (appliedDiscountRuleCount) {
        let priceOfItemLessThanDiscount = false;

        tableItemData?.map((res: any) => {
          if (res?.itemType == Sku_Type.REGISTRATION && res?.isWaivedOff === true) {
            res.isDiscountApplicable = true;
            res.discountInfo.discountType = DiscountType.PERCENTAGE;
            res.discountInfo.discount = 100;
            res.priceAfterDiscount = 0;
            res.totalAfterDiscount = 0;
          }
          else if (res?.discountInfo?.isDiscountApplicable) {

            if (res?.discountInfo?.discountType === DiscountType.PERCENTAGE) {
              res.priceAfterDiscount =
                res?.totalAfterDiscount -
                (res?.totalAfterDiscount * res?.discountInfo?.discount) /
                100;
              res.priceAfterDiscount = returnNumberInDecimal(
                res?.priceAfterDiscount
              );
            }
            else if (res?.discountInfo?.discountType === DiscountType.RUPEE) {

              let tempPriceAfterDiscount =
                res.totalAfterDiscount - res?.discountInfo?.discount;
              // console.log("amount discount", tempPriceAfterDiscount)
              if (tempPriceAfterDiscount < 0) {
                itemsFromRateCard?.map((rateCardItem: any) => {
                  if (
                    rateCardItem?.sku?.skuId === res.itemId &&
                    rateCardItem?.rateCardId === res?.rateCardInfo?.rateCardId
                  ) {
                    res.discountInfo.discount = rateCardItem?.sku?.discountPercent;
                    res.discountInfo.discountType = DiscountType.PERCENTAGE;
                    res.priceAfterDiscount = rateCardItem?.sku?.discountPercent
                      ? rateCardItem?.sku?.skuPrice *
                      rateCardItem?.sku?.skuQuantity -
                      (rateCardItem?.sku?.skuPrice *
                        rateCardItem?.sku?.skuQuantity *
                        rateCardItem?.sku?.discountPercent) /
                      100
                      : apiSchemaData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT ? res?.totalAfterDiscount : rateCardItem?.sku?.skuPrice;
                    res.priceAfterDiscount = returnNumberInDecimal(res?.priceAfterDiscount);
                  }
                });
                priceOfItemLessThanDiscount = true;
              } else {
                res.priceAfterDiscount = returnNumberInDecimal(tempPriceAfterDiscount);
                priceOfItemLessThanDiscount = false;
              }

              if (!priceOfItemLessThanDiscount) {
                apiSchemaData.discountInfo = {
                  planId: item?.planId,
                  planCategory: item?.planCategory ? item?.planCategory : item?.planName,
                  planName: item?.planName,
                  discountInfo: {
                    discountType: item?.discountInfo?.discountType,
                    discountValue: item?.discountInfo?.discountValue,
                  },
                  isApprovalRequired: item?.isApprovalRequired,
                  isDocumentsRequired: item?.isDocumentsRequired,
                  discCategoryType: item?.planCategory
                };
                setDiscountInfo({ ...item });
              }

              if (priceOfItemLessThanDiscount) {
                setAlertMessageStatusForDisocunt(true);
                setDiscountInfo({});
                apiSchemaData.discountInfo = {};
                setAlertMessageForDisocunt(
                  "Discount not applicable for items which has less price than discount"
                );
              }
            }
          }
        });
        // debugger;
        // console.log(tempApiData, "approvalLog discounts-123");
        setApiSchemaData({ ...tempApiData });
        setTableItemData([...tableItemData]);
      }
      else {
        setSelectedItem("")
        setDiscountInfo({});
        apiSchemaData.discountInfo = {};
        setApiSchemaData({ ...apiSchemaData })
        setAlertMessage(
          "Discount plan not applicable for any of the line items."
        );
        setCheckOutButtonDisbale(() => false);
        setOpen(true);
      }
      setCheckOutButtonDisbale(() => false);
    } else {
      setAlertMessage("Discount Plan is expired or not valid.....!!!");
      setOpen(true);
      setSelectedItem(() => null);
    }
  };

  function isNullOrEmpty(value?: string | null): boolean {
    return value === null || value === undefined || value.trim() === "";
  }

  const getApprovers = async (objBoolean: boolean) => {

    setIsDiscountCleared(() => false)
    setDiscountApprover(() => { });
    await discretionaryDiscountService.getDiscountGivenForThisMonth().then((res: any) => {
      res?.data?.getDiscretionaryDiscountRecordOfThisMonth?.[0]?.discount > 0 ?
        setTotalDiscretionaryDiscountGivenThisMonth(returnNumberInDecimal(res?.data?.getDiscretionaryDiscountRecordOfThisMonth?.[0]?.discount)) : setTotalDiscretionaryDiscountGivenThisMonth(0)
    });
    // debugger;
    let objPerntg = 0;
    if ((serviceWiseDiscount?.serviceWiseType === DiscountApplyingAs?.DiscretionaryDiscount && serviceWiseDiscount?.discountMode?.toLocaleLowerCase() === DiscountType?.RUPEE?.toLocaleLowerCase())
      || (apiSchemaData?.discountInfo?.planCategory === DiscountApplyingAs?.DiscretionaryDiscount && apiSchemaData?.discountInfo?.discountInfo?.discountType?.toLocaleLowerCase() === DiscountType?.RUPEE?.toLocaleLowerCase())) {
      // debugger;
      if (apiSchemaData?.orderType === MedexOrderType?.RETAIL) {

        // if (apiSchemaData?.discountInfo?.discountInfo?.discountValue) {
        //   setDiscretionaryPercentage(() => Number(apiSchemaData?.discountInfo?.discountInfo?.discountValue));
        //   setDiscretionaryDiscountable(() => Number(apiSchemaData?.discountInfo?.discountInfo?.discountValue));
        // } else {

        let activeLineItemsSum = tableItemData?.reduce(function (
          accumulator: number,
          item: any
        ) {
          return accumulator + (Number(item?.netValue || 0));
        }, 0);

        let regWaive = 0;
        let isRegWaveOff = false;
        let objReg = tableItemData?.filter((objReg: any) => objReg?.isWaivedOff === true && objReg?.itemType === Sku_Type?.REGISTRATION);
        if (objReg?.length > 0) {
          regWaive = objReg?.[0]?.netValue;
          isRegWaveOff = true;
        }
        let objValue = Number(activeLineItemsSum) - (isRegWaveOff === true ? Number(regWaive) : 0);
        console.log(objValue, Number(truncateToFixed(Number(activeLineItemsSum), 4)), (isRegWaveOff === true ? Number(regWaive) : 0), Number(discretionaryDiscountable), "Number(discretionaryDiscountable)Number(discretionaryDiscountable)")
        if (apiSchemaData?.discountInfo?.discountInfo?.discountType === DiscountType?.PERCENTAGE && objBoolean !== true) {
          setDiscretionaryPercentage(() => Number(apiSchemaData?.discountInfo?.discountInfo?.discountValue));
          setDiscretionaryDiscountable(() => Number(apiSchemaData?.discountInfo?.discountInfo?.discountValue));
        } else {
          if (Number(truncateToFixed(Number(objValue), 4)) >= Number(discretionaryDiscountable)) {

            objPerntg = Number(Number(discretionaryDiscountable) / Number(truncateToFixed(Number(objValue), 2)) * 100);
            if (Number(objPerntg) > 100) {
              objPerntg = 100;
            }
            setDiscretionaryPercentage(() => Number(objPerntg));
            setDiscretionaryDiscountable(() => Number(discretionaryDiscountable));
          } else {
            tableItemData?.map((objItems: any) => {
              objItems.discountInfo.discount = 0;
            })
            setDiscretionaryDiscountApprovers([]);
            setCleardiscountButtonDisbale(() => false);
            setTableItemData([...tableItemData]);
            setAlertMessage(
              "Discount is not valid....!!!"
            );
            setOpen(true);
            setDiscretionaryPercentage(() => 0);
            setDiscretionaryDiscountable(() => 0);
            apiSchemaData.discountInfo.discountInfo = {
              discountValue: 0
            };
            setApiSchemaData(() => apiSchemaData);
            return;
          }
        }
      }
      if (apiSchemaData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {
        // debugger;
        console.log(truncateToFixed(Number((100 - Number(apiSchemaData?.agreementInfo?.sponsorshipPercent)) / 100 * (Number(apiSchemaData?.totalAmount))), 2), "(100 - Number(apiSchemaData?.agreementInfo?.sponsorshipPercent)) / 100 * (Number(apiSchemaData?.totalAmount))");
        // if (apiSchemaData?.discountInfo?.discountInfo?.discountValue) {
        //   setDiscretionaryPercentage(() => Number(apiSchemaData?.discountInfo?.discountInfo?.discountValue));
        //   setDiscretionaryDiscountable(() => Number(apiSchemaData?.discountInfo?.discountInfo?.discountValue));
        // }
        // else {

        if (Number(truncateToFixed(Number((100 - Number(apiSchemaData?.agreementInfo?.sponsorshipPercent)) / 100 * (Number(apiSchemaData?.totalAmount))), 4)) >= Number(discretionaryDiscountable)) {

          objPerntg = Number(Number(discretionaryDiscountable) / Number(truncateToFixed(Number((100 - Number(apiSchemaData?.agreementInfo?.sponsorshipPercent)) / 100 * (Number(apiSchemaData?.totalAmount))), 4))) * 100;
          if (Number(objPerntg) > 100) {
            objPerntg = 100;
          }
          setDiscretionaryPercentage(() => Number(objPerntg));
          setDiscretionaryDiscountable(() => Number(discretionaryDiscountable));
        } else {
          tableItemData?.map((objItems: any) => {
            objItems.discountInfo.discount = 0;
          })
          setDiscretionaryDiscountApprovers([]);
          setCleardiscountButtonDisbale(() => false);
          setTableItemData([...tableItemData]);
          setAlertMessage(
            "Discount is not valid....!!!"
          );
          setOpen(true);
          setDiscretionaryPercentage(() => 0);
          setDiscretionaryDiscountable(() => 0);
          apiSchemaData.discountInfo.discountInfo = {
            discountValue: 0
          };
          setApiSchemaData(() => apiSchemaData);
          return;
        }
        // }

      }
    } else if ((serviceWiseDiscount?.serviceWiseType === DiscountApplyingAs?.DiscretionaryDiscount && serviceWiseDiscount?.discountMode?.toLocaleLowerCase() === DiscountType?.PERCENTAGE?.toLocaleLowerCase())
      || (apiSchemaData?.discountInfo?.planCategory === DiscountApplyingAs?.DiscretionaryDiscount && apiSchemaData?.discountInfo?.discountInfo?.discountType?.toLocaleLowerCase() === DiscountType?.PERCENTAGE?.toLocaleLowerCase())) {
      // if (Number(apiSchemaData?.totalAfterDiscount) === 0) {
      //   setDiscretionaryDiscountApprovers([]);
      //   setCleardiscountButtonDisbale(() => false);
      //   setAlertMessage(
      //     "Discount is not valid....!!!"
      //   );
      //   setOpen(true);
      //   setDiscretionaryPercentage(() => 0);
      //   setDiscretionaryDiscountable(() => 0);
      //   apiSchemaData.discountInfo.discountInfo = {
      //     discountValue: 0
      //   };
      //   return;
      // }
      // debugger;
      setDiscretionaryPercentage(() => Number(discretionaryDiscountable));
      setDiscretionaryDiscountable(() => Number(discretionaryDiscountable));
    }
    else if ((serviceWiseDiscount?.serviceWiseType === DiscountApplyingAs?.ServiceWise_Discount && serviceWiseDiscount?.discountMode?.toLocaleLowerCase() === DiscountType?.RUPEE?.toLocaleLowerCase()
      || (apiSchemaData?.discountInfo?.planCategory === DiscountApplyingAs?.ServiceWise_Discount && apiSchemaData?.discountInfo?.discountInfo?.discountType?.toLocaleLowerCase() === DiscountType?.RUPEE?.toLocaleLowerCase()))) {
      // debugger;
      if (serviceWiseDiscount?.serviceWiseType === DISCOUNT_TYPES?.SERVICE_WISE || apiSchemaData?.discountInfo?.planCategory === DiscountApplyingAs.ServiceWise_Discount) {

        let objServiceAmount = tableItemData?.reduce((accumulator: any, items: any) => {
          return Number(accumulator) + Number(Number(items?.serviceWiseAmount) > 0 ? Number(items?.serviceWiseAmount) : 0);

        }, 0);
        let regWaive = 0;
        let objReg = tableItemData?.filter((objReg: any) => objReg?.isWaivedOff === true && objReg?.itemType === Sku_Type?.REGISTRATION);
        if (objReg?.length > 0) {
          regWaive = objReg?.[0]?.netValue;
        }

        objServiceAmount = Number(objServiceAmount);
        let objTotalAmt = Number(apiSchemaData?.totalAmount) - Number(apiSchemaData?.employerToPay) - Number(regWaive);
        let objTotalPercentage = (objServiceAmount / Number(truncateToDecimals(Number(objTotalAmt), 2))) * 100;

        console.log(regWaive, objServiceAmount, objTotalPercentage, tableItemData, "getApproverssssssss - 123");
        if (Number(objTotalPercentage) > 100) {
          objTotalPercentage = 100;
        }
        setDiscretionaryDiscountable(() => Number(objTotalPercentage));
        setDiscretionaryPercentage(() => Number(objTotalPercentage));
      }
      //#region 
      // let objServiceWiseItemsSum = tableItemData?.reduce(function (
      //   accumulator: any,
      //   item: any,
      // ) {
      //   return Number(accumulator) +
      //     Number(item?.serviceWiseAmount ? item?.serviceWiseAmount : 0)
      // },
      //   0)
      // let regWaive = 0;
      // let objReg = tableItemData?.filter((objReg: any) => objReg?.isWaivedOff === true && objReg?.itemType === Sku_Type?.REGISTRATION);
      // if (objReg?.length > 0) {
      //   regWaive = objReg?.[0]?.netValue;
      // }

      // objPerntg = Number((Number(objServiceWiseItemsSum) - Number(regWaive)) / ((Number(apiSchemaData?.totalAmount) - Number(regWaive)))) * 100;
      // console.log(tableItemData, objPerntg, objServiceWiseItemsSum, apiSchemaData?.totalAmount, discretionaryPercentage, discretionaryDiscountable, "discretionaryDiscountablediscretionaryDiscountable");
      // setDiscretionaryPercentage(() => Number(objPerntg?.toFixed(4)));
      // setDiscretionaryDiscountable(() => Number(objPerntg?.toFixed(4)));
      //#endregion
    } else if ((serviceWiseDiscount?.serviceWiseType === DiscountApplyingAs?.ServiceWise_Discount && serviceWiseDiscount?.discountMode?.toLocaleLowerCase() === DiscountType?.PERCENTAGE?.toLocaleLowerCase())
      || (apiSchemaData?.discountInfo?.planCategory === DiscountApplyingAs?.ServiceWise_Discount && apiSchemaData?.discountInfo?.discountInfo?.discountType?.toLocaleLowerCase() === DiscountType?.PERCENTAGE?.toLocaleLowerCase())) {

      let objServiceWiseItemsSum = tableItemData?.reduce(function (
        accumulator: any,
        item: any,
      ) {
        return Number(accumulator) +
          Number(item?.serviceWiseAmount ? item?.serviceWiseAmount : 0)
      },
        0)

      objPerntg = Number(Number(objServiceWiseItemsSum) / (Number(apiSchemaData?.totalAmount) - Number(apiSchemaData?.employerToPay))) * 100;
      setDiscretionaryPercentage(() => Number(objPerntg));
      setDiscretionaryDiscountable(() => Number(objPerntg));
    }

    let tempApproverListWithCount: any = [];
    const objApprovalList = await iamService.getApprovalAuthorityList(
      apiSchemaData?.facilityInfo?.facilityId,
      ApprovalType.DISCRETIONARY_DISCOUNT,
      objPerntg > 0 ? Number(truncateToDecimals(objPerntg, 2)) : Number(truncateToDecimals(discretionaryPercentage, 2))
    )

    tempApproverListWithCount = objApprovalList?.data?.list;
    const objHierarchyList: any = [];
    if (!tempApproverListWithCount?.length) {
      setAlertMessage(
        "No approver for added discount, please add another discount"
      );
      setOpen(true);
      return;
    }
    else {
      for (let i = 0; i < tempApproverListWithCount?.length; i++) {
        // debugger;
        for (let j = 0; j < tempApproverListWithCount?.[i]?.hierarchyList?.length; j++) {
          const getCount = await ordersService.isApproverAllowedToApprove(
            tempApproverListWithCount?.[i]?.hierarchyList[j]?.email,
            tempApproverListWithCount?.[i]?.hierarchyList[j]?.count
          );
          tempApproverListWithCount[i].hierarchyList[j].countsUsed =
            getCount?.data?.result?.countUsed;
          tempApproverListWithCount[i].hierarchyList[j].countsRemaining =
            getCount?.data?.result?.countRemaining;
          tempApproverListWithCount[i].hierarchyList[j].isCapableToApprove =
            getCount?.data?.result?.isCapableToApprove;
          objHierarchyList.push({ ...tempApproverListWithCount?.[i]?.hierarchyList[j] });
        }
      }
      if (apiSchemaData?.discountInfo?.discountStatus === DiscountStatus?.approved || apiSchemaData?.discountInfo?.discountStatus === DiscountStatus?.rejected) {

      }
      else {
        let tempDiscountInfo = {
          discountInfo: {
            discountValue: objPerntg > 0 ? objPerntg : discretionaryPercentage,
            discountType: DiscountType?.PERCENTAGE
          },
          discountStatus: DiscountStatus.pending,
          isApprovalRequired: true,
          isDocumentsRequired: false,
          planId: serviceWiseDiscount?.serviceWiseType === DISCOUNT_TYPES?.SERVICE_WISE ? DiscountApplyingAs.ServiceWise_Discount : DiscountApplyingAs.DiscretionaryDiscount,
          planName: serviceWiseDiscount?.serviceWiseType, //"Discretionary Discount",
          planCategory: serviceWiseDiscount?.serviceWiseType === DISCOUNT_TYPES?.SERVICE_WISE ? DiscountApplyingAs.ServiceWise_Discount : DiscountApplyingAs.DiscretionaryDiscount,//DiscountApplyingAs.DiscretionaryDiscount,
          approverInfo: discountApprover,
          discCategoryType: isNullOrEmpty(selectedDiscCategoryType) ? apiSchemaData?.discountInfo?.discCategoryType : selectedDiscCategoryType
        };
        // debugger;
        apiSchemaData.discountInfo = tempDiscountInfo;
        setDiscretionaryDiscountApprovers([...objHierarchyList]);//tempApproverListWithCount
        // if (!apiSchemaData?.discountInfo?.planCategory) {
        //   apiSchemaData.discountInfo = tempDiscountInfo;
        // }
        setApiSchemaData({ ...apiSchemaData })
        // setIsSelectedDiscretionaryDisocunt(()=>true);
        // console.log("disc info discr disco", tempDiscountInfo)

        if (serviceWiseDiscount?.serviceWiseType === DISCOUNT_TYPES?.DISCRETIONARY) {
          applyDiscountForDiscretionaryDiscount(tempDiscountInfo, tableItemData)
        }
        else if (serviceWiseDiscount?.serviceWiseType === DISCOUNT_TYPES?.SERVICE_WISE) {
          setDiscountInfo({ ...tempDiscountInfo });
          apiSchemaData.discountInfo = tempDiscountInfo;
          setApiSchemaData({ ...apiSchemaData });
        }

      }
    }
  };


  const applyDiscountForDiscretionaryDiscount = async (discount: any, lineItems: any) => {

    let tempApiData = { ...apiSchemaData };
    const updatedTableItemData = [];
    let registrationFee = 0;
    let tempTotalAfterDiscount = 0
    console.log(lineItems, "lineItemslineItemslineItemslineItems");
    // debugger;
    setIsSelectedDiscretionaryDisocunt(true);
    for (let presentItem of lineItems) {

      if (presentItem?.isWaivedOff === true) {
        presentItem.priceAfterDiscount = 0;
        presentItem.totalAfterDiscount = 0;
        presentItem.sponsorshipAmount = 0;
        presentItem.customerToPay = 0;
        presentItem.customerAmount = 0;
      }
      else if (presentItem?.isWaivedOff === false || !presentItem?.isWaivedOff) {
        presentItem.priceAfterDiscount = presentItem.priceAfterDiscount;
        presentItem.totalAfterDiscount = presentItem.totalAfterDiscount;
        presentItem.sponsorshipAmount = presentItem.sponsorshipAmount;
        presentItem.customerToPay = presentItem.customerToPay;
        presentItem.customerAmount = presentItem.customerAmount;
        presentItem.discountInfo.discountType = DiscountType.PERCENTAGE;
        presentItem.discountInfo.discount = discount?.discountInfo?.discountValue;
      } else {
        presentItem.priceAfterDiscount = Number(presentItem?.priceAfterDiscount) * (Number(100 - Number(presentItem?.discountInfo?.discount)) / 100);
        // presentItem.sponsorshipAmount = Number(presentItem?.sponsorshipAmount) * (Number(100 - Number(presentItem?.discountInfo?.discount)) / 100);
        presentItem.customerToPay = (Number(presentItem?.customerToPay) * (100 - Number(presentItem?.discountInfo?.discount)) / 100);
        presentItem.customerAmount = (Number(presentItem?.customerAmount) * (100 - Number(presentItem?.discountInfo?.discount)) / 100) * (Number(100 - Number(presentItem?.discountInfo?.discount)) / 100);

        presentItem.discountInfo.discountType = DiscountType.PERCENTAGE;
        presentItem.discountInfo.discount = discount?.discountInfo?.discountValue; //updatedItem.sku.discountPercent;

        presentItem.totalAfterDiscount =
          presentItem?.priceAfterDiscount + presentItem?.taxAmount;
      }
      // }
      // else {
      //   apiSchemaData.totalAfterDiscount = apiSchemaData?.totalAfterDiscount - (presentItem?.unitPrice * presentItem?.quantity)
      //   presentItem.discountInfo = presentItem?.isDiscountApplicable === false ? {} : presentItem?.discountInfo;
      //   registrationFee = Number(presentItem?.unitPrice) * Number(presentItem?.quantity);
      //   presentItem.priceAfterDiscount = presentItem?.totalAfterDiscount;
      // }
      // console.log("lineItems?.length === 1", registrationFee, presentItem?.totalAfterDiscount, lineItems?.length === 1)

      updatedTableItemData.push({ ...presentItem });

    }



    // }

    tempTotalAfterDiscount =
      apiSchemaData?.totalAfterDiscount -
      (apiSchemaData?.totalAfterDiscount *
        discount?.discountInfo?.discountValue) /
      100;
    tempApiData.totalAfterDiscount = tempTotalAfterDiscount ? Number(tempTotalAfterDiscount.toFixed(2)) : tempTotalAfterDiscount;
    tempApiData.discountInfo = discount;

    if (discount?.isApprovalRequired === true) {
      discount.discountStatus = DiscountStatus.pending;
      tempApiData.discountInfo.discountStatus = DiscountStatus.pending;
    } else {
      discount.discountStatus = DiscountStatus.canProceed;
      tempApiData.discountInfo.discountStatus = DiscountStatus.canProceed;
    }
    setDiscountInfo({ ...discount });
    if (lineItems?.length === 1 && lineItems?.filter((objItem: any) => objItem?.itemType === Sku_Type.REGISTRATION)?.length > 0) {
      setOnlyRegFeeIsPresent(true)
      tempApiData.discountInfo.discountStatus = DiscountStatus.canProceed
    }
    else {
      setOnlyRegFeeIsPresent(false)
      tempApiData.discountInfo = discount
      if (discount?.isApprovalRequired === true) {
        discount.discountStatus = DiscountStatus.pending;
        tempApiData.discountInfo.discountStatus = DiscountStatus.pending;
      } else {
        discount.discountStatus = DiscountStatus.canProceed;
        tempApiData.discountInfo.discountStatus = DiscountStatus.canProceed;
      }
    }
    tempApiData.totalAfterDiscount = tempTotalAfterDiscount + registrationFee;

    apiSchemaData.lineItems = updatedTableItemData
    setTableItemData([...updatedTableItemData]);
    setApiSchemaData({ ...tempApiData })
  };


  // const getApproversForDiscretionaryDiscount = async () => {
  //   setIsSelectedDiscretionaryDisocunt(true);
  //   const getApproverList = await iamService.getApprovalAuthorityList(
  //     apiSchemaData?.facilityInfo?.facilityId,
  //     ApprovalType.DISCRETIONARY_DISCOUNT
  //   );
  //   let tempApproverListWithCount = getApproverList?.data?.list?.hierarchyList;

  //   if (!tempApproverListWithCount?.length) {
  //     setAlertMessage(
  //       "No approver for selected discount, please select another discount"
  //     );
  //     setOpen(true);
  //     // clearDiscount()
  //     return;
  //   }

  //   for (let i = 0; i < tempApproverListWithCount?.length; i++) {
  //     const getCount = await ordersService.isApproverAllowedToApprove(
  //       tempApproverListWithCount[i]?.email,
  //       tempApproverListWithCount[i]?.count
  //     );
  //     tempApproverListWithCount[i].countsUsed =
  //       getCount?.data?.result?.countUsed;
  //     tempApproverListWithCount[i].countsRemaining =
  //       getCount?.data?.result?.countRemaining;
  //     tempApproverListWithCount[i].isCapableToApprove =
  //       getCount?.data?.result?.isCapableToApprove;
  //   }

  //   setDiscretionaryDiscountApprovers(tempApproverListWithCount);
  // };

  return (
    <div className="bg-onPrimary ml-2">
      <div>
        {(apiSchemaData?.status === MedexOrderStatus.OPEN ||
          apiSchemaData?.status === MedexOrderStatus.NEW) &&
          // !disable &&
          apiSchemaData?.discountInfo?.discountStatus !==
          DiscountStatus.approved ? (
          <div className="col-span-1 flex justify-between">
            <h3 className="text-medium leading-6 font-medium text-gray-900 mt-2 ml-3">
              Add Discount
            </h3>
          </div>
        ) : null}
      </div>
      <div className="p-2 grid grid-cols-6 flex">

        {((apiSchemaData?.status === MedexOrderStatus.OPEN ||
          apiSchemaData?.status === MedexOrderStatus.NEW) &&
          // !disable &&
          apiSchemaData?.discountInfo?.discountStatus !==
          DiscountStatus.approved) ? <div>
          <div className="col-span-1 align-middle">
            <label htmlFor="email" className="block text-sm font-medium leading-6 text-gray-900 ml-1">
              Select Discount Category
            </label>
            <select
              onChange={(e: any) => discountChangeHandler(e)}
              value={selectedDiscountType}
              className="sm:col-span-1 max-w-sm w-40 mt-1 mr-2 focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md "
            >
              <option selected value="" > Select Discount Type </option>
              {discountTypes?.map((discountType: any) => {
                return <option
                  key={discountType?.discountId}
                  value={discountType?.discountId}> {discountType?.discountName} </option>
              })}
            </select>
          </div>

        </div> : null}
        {
          ((apiSchemaData?.status === MedexOrderStatus.OPEN ||
            apiSchemaData?.status === MedexOrderStatus.NEW) && (!apiSchemaData?.discountInfo?.discountStatus || apiSchemaData?.discountInfo?.discountStatus === DiscountStatus?.pending || apiSchemaData?.discountInfo?.discountStatus === DiscountStatus?.canProceed) && (selectedDiscountType === DISCOUNT_TYPES?.DISCRETIONARY || selectedDiscountType === DISCOUNT_TYPES?.SERVICE_WISE)) ? <>
            <div className="col-span-1 align-middle">
              <label htmlFor="email" className="block text-sm font-medium leading-6 text-gray-900 ml-1">
                Select Category Type
              </label>
              <select
                onChange={(e: any) => discountCategoryType(e)}
                value={selectedDiscCategoryType ? selectedDiscCategoryType : apiSchemaData?.discountInfo?.discCategoryType}

                className="sm:col-span-1 max-w-sm w-40 mt-1 mr-2 focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md "
              >
                <option selected value="" > Select Category Type </option>
                {discCategoryType?.map((discountType: any) => {
                  return <option
                    key={discountType}
                    value={discountType}> {discountType} </option>
                })}
              </select>
            </div>
          </> : null
        }
        {
          ((apiSchemaData?.status === MedexOrderStatus.OPEN ||
            apiSchemaData?.status === MedexOrderStatus.NEW) && (!apiSchemaData?.discountInfo?.discountStatus || apiSchemaData?.discountInfo?.discountStatus === DiscountStatus?.pending || apiSchemaData?.discountInfo?.discountStatus === DiscountStatus?.canProceed) && (selectedDiscountType === DISCOUNT_TYPES?.DISCRETIONARY || selectedDiscountType === DISCOUNT_TYPES?.SERVICE_WISE)) ? <>
            <div className="col-span-1 align-middle">
              <label htmlFor="email" className="block text-sm font-medium leading-6 text-gray-900 ml-1">
                Select Discount
              </label>
              <select
                onChange={(e: any) => discountPercentageType(e)}
                value={selectedDiscountPercentageType ? selectedDiscountPercentageType : apiSchemaData?.discountInfo?.discountInfo?.discountType === DiscountType?.PERCENTAGE ? "percentage" : selectedDiscountPercentageType}

                className="sm:col-span-1 max-w-sm w-40 mt-1 mr-2 focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md "
              >
                <option selected value="" > Select Discount </option>
                {discountPercentages?.map((discountType: any) => {
                  return <option
                    key={discountType?.discountTypeId}
                    value={discountType?.discountTypeId}> {discountType?.discountType} </option>
                })}
              </select>
            </div>
          </> : null
        }

        <div className="col-span-3 flex flex-col">
          <div className="flex flex-row gap-x-4 ml-5">
            {
              console.log(selectedDiscountType, (apiSchemaData?.status === MedexOrderStatus.OPEN ||
                apiSchemaData?.status === MedexOrderStatus.NEW),
                apiSchemaData?.discountInfo?.discountStatus !==
                DiscountStatus.approved, "selectedDiscountType ,(apiSchemaData?.status === MedexOrderStatus.OPEN ||")
            }
            {selectedDiscountType === DISCOUNT_TYPES.DISCOUNT_PLANS && (apiSchemaData?.status === MedexOrderStatus.OPEN ||
              apiSchemaData?.status === MedexOrderStatus.NEW) &&
              apiSchemaData?.discountInfo?.discountStatus !==
              DiscountStatus.approved
              // && !disable
              ? <div>
                <label htmlFor="email" className="block text-sm font-medium leading-6 text-gray-900 ml-5">
                  Select Discount Plan
                </label>

                <DiscountCombobox
                  array={getAllDiscountPlans}
                  idKey="planId"
                  nameKey="planName"
                  onSelect={getDiscountPlan}
                  // onSelect = {addDiscountPlan}
                  selectedItem={selectedItem}
                  setSelectedItem={setSelectedItem}
                />
              </div>
              : null}


            {/* discretionary starts */}
            {(apiSchemaData?.status === MedexOrderStatus.OPEN ||
              apiSchemaData?.status === MedexOrderStatus.NEW) &&
              ((selectedDiscountType === DISCOUNT_TYPES.DISCRETIONARY || selectedDiscountType === DISCOUNT_TYPES.SERVICE_WISE) && (selectedDiscountPercentageType ? selectedDiscountPercentageType : apiSchemaData?.discountInfo?.discountInfo?.discountType === DiscountType?.PERCENTAGE ? "percentage" : selectedDiscountPercentageType)) &&
              !(
                apiSchemaData?.discountInfo?.discountStatus ===
                DiscountStatus.approved ||
                apiSchemaData?.discountInfo?.discountStatus ===
                DiscountStatus.rejected
              )
              // && !disable 
              ? (
                <div className=" flex justify-center items-center">
                  {/* <p>Enter Discount Percent</p> */}
                  <div className="mr-1">
                    <label htmlFor="email" className="block text-sm font-medium leading-6 text-gray-900 ml-1">
                      Enter Discount
                    </label>
                    {/* {console.log(discretionaryDiscountable, apiSchemaData?.discountInfo?.discountInfo?.discountValue, "discretionaryDiscountablediscretionaryDiscountable-111111")} */}
                    <input
                      onChange={(e: any) => onChangePercentageHandler(e)}
                      value={discretionaryDiscountable ? Number(truncateToDecimals(Number(discretionaryDiscountable), 2)) : apiSchemaData?.discountInfo?.discountInfo?.discountValue ? Number(truncateToDecimals(Number(apiSchemaData?.discountInfo?.discountInfo?.discountValue), 2)) : 0}
                      disabled={serviceWiseDiscount?.serviceWiseType === DISCOUNT_TYPES?.SERVICE_WISE}
                      type="text"
                      placeholder="Enter Discount Percentage"
                      className="w-40 mt-1 mr-4 rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm capitalize"
                    />
                  </div>
                  {console.log(discretionaryPercentage, "discretionaryPercentagediscretionaryPercentagediscretionaryPercentage")}
                  {Number(discretionaryPercentage) > 0 ? <div
                    className="mt-6 relative before:z-10 before:absolute before:left-4/5 before:-top-3 before:w-max before:max-w-xs before:-translate-x-4/5 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/4 after:-top-3 after:h-0 after:w-0 after:-translate-x-4/5 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                    data-tip="Select Approvers"
                  >
                    <button
                      onClick={() => getApprovers(true)}
                      className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth="1.5"
                        stroke="currentColor"
                        className="w-6 h-5"
                      >
                        <path
                          strokeLinecap="round"
                          stroke-linejoin="round"
                          d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.374 21c-2.331 0-4.512-.645-6.374-1.766z"
                        />
                      </svg>
                    </button>
                  </div> : null}

                </div>
              ) : null}
            <div className="">
              {(apiSchemaData?.status === MedexOrderStatus.OPEN ||
                apiSchemaData?.status === MedexOrderStatus.NEW) &&
                (selectedDiscountType === DISCOUNT_TYPES.DISCRETIONARY || selectedDiscountType === DISCOUNT_TYPES.SERVICE_WISE) &&
                (apiSchemaData?.discountInfo?.discountStatus !==
                  DiscountStatus.approved) &&
                discretionaryDiscountApprovers?.length
                // && !disable 
                ? (
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium leading-6 text-gray-900 ml-1">
                      Select Approver
                    </label>
                    <div className="w-auto relative rounded-md h-10  border col-span-6 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                      <Combobox
                        onChange={(item: any) => {
                          getSelectedDiscretionaryDiscountApprover(item);
                        }}
                        value={discountApprover?.name}
                      >
                        <Combobox.Input
                          type="text"
                          placeholder="Select Approver"
                          className="block w-50 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                        />
                        <Combobox.Button className="absolute inset-y-0 right-0 flex items-center rounded-r-md px-2 focus:outline-none">
                          <svg
                            className="ml-2 w-4 h-4"
                            aria-hidden="true"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M19 9l-7 7-7-7"
                            ></path>
                          </svg>
                        </Combobox.Button>
                        <Combobox.Options className="overflow-y-auto h-80">
                          {discretionaryDiscountApprovers?.map(
                            (item: any, idx: any) => (
                              <Combobox.Option
                                key={idx}
                                value={item}
                                disabled={!item?.isCapableToApprove}
                                className={
                                  (({ active }) =>
                                    classNames(
                                      "relative cursor-default select-none py-2 pl-3 pr-9 bg-white rounded-md z-50",
                                      active
                                        ? "bg-indigo-600 text-white"
                                        : "text-gray-900"
                                    ),
                                    classNames(
                                      "relative cursor-default select-none py-2 pl-3 pr-9 bg-white rounded-md z-50",
                                      !item?.isCapableToApprove
                                        ? "bg-gray-200 text-gray-700"
                                        : "text-gray-900 hover:bg-indigo-600 hover:text-white"
                                    ))
                                }
                              >
                                {({ active, selected }) => (
                                  <>
                                    <li>
                                      <div className="flex overflow-x-auto">
                                        <span
                                          className={classNames(
                                            "truncate",
                                            selected && "font-semibold"
                                          )}
                                        >
                                          <div className="text-sm pl-2 pt-2">
                                            {item?.role}:{" "}
                                            <span className="text-sm">
                                              {item?.name}
                                            </span>
                                          </div>
                                        </span>
                                      </div>
                                    </li>
                                    <li>
                                      <div className="flex overflow-x-auto ">
                                        <span
                                          className={classNames(
                                            "truncate",
                                            selected && "font-semibold"
                                          )}
                                        >
                                          <div className="text-sm pl-2 pt-2">
                                            Request Allowed:{" "}
                                            <span className="text-md  font-bold ">
                                              {item?.count}
                                            </span>
                                          </div>
                                        </span>
                                      </div>
                                    </li>
                                    <li>
                                      <div className="flex overflow-x-auto ">
                                        <span
                                          className={classNames(
                                            "truncate",
                                            selected && "font-semibold"
                                          )}
                                        >
                                          <div className="text-sm pl-2 pt-2">
                                            Request Remaining:{" "}
                                            <span className="text-md font-bold">
                                              {item?.countsRemaining}
                                            </span>
                                          </div>
                                        </span>
                                      </div>
                                    </li>
                                    {selected && (
                                      <span
                                        className={classNames(
                                          "absolute inset-y-0 right-0 flex items-center pr-4",
                                          active ? "text-white" : "text-indigo-600"
                                        )}
                                      ></span>
                                    )}
                                  </>
                                )}
                              </Combobox.Option>
                            )
                          )}
                        </Combobox.Options>
                      </Combobox>
                    </div>
                  </div>
                ) : null}
            </div>
            {/* discretionary ends                         */}
            {/* {console.log("clear disc condition", (apiSchemaData?.status === MedexOrderStatus.OPEN ||
            apiSchemaData?.status === MedexOrderStatus.NEW) ,
            tableItemData?.length > 0 ,
          (discountInfo?.planId || discretionaryPercentage > 0 || apiSchemaData?.discountInfo?.discountInfo?.discountValue) ,
          discountInfo?.discountStatus ? discountInfo?.discountStatus !== DiscountStatus.approved : apiSchemaData?.discountInfo?.discountStatus !== DiscountStatus.approved)
          } */}
            {(apiSchemaData?.status === MedexOrderStatus.OPEN ||
              apiSchemaData?.status === MedexOrderStatus.NEW) &&
              (tableItemData?.length) &&
              (discountInfo?.planId && (discretionaryPercentage >= 0 || apiSchemaData?.discountInfo?.discountInfo?.discountValue)) &&
              (discountInfo?.discountStatus ? discountInfo?.discountStatus !== DiscountStatus.approved : apiSchemaData?.discountInfo?.discountStatus !== DiscountStatus.approved) ? (
              <div className="w-42 mt-3 mr-2">
                <button
                  disabled={cleardiscountButtonDisbale}
                  onClick={(e) => clearDiscount(true)}
                  className=" inline-flex   items-center mx-2 px-3 py-1 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Clear Discount
                </button>
              </div>
            ) : null}
          </div>

        </div>

      </div>
      {discountInfo?.planName || apiSchemaData?.discountInfo?.planName || discretionaryPercentage > 0 ? (
        <div className="py-4 col-start-2 col-span-3 mr-4">
          <div className="sm:flex space-between sm:items-start bg-background p-4 rounded-lg">
            <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-primary-100 sm:mx-0 sm:h-10 sm:w-10">
              <InformationCircleIcon
                className="h-6 w-6 text-primary-900"
                aria-hidden="true"
              />
            </div>
            <div className="flex-1 mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
              <div
                as="h3"
                className="text-lg font-medium leading-6 text-gray-900"
              >
                Discount Applied
              </div>
              <div className="mt-2">
                <p className="text-sm text-gray-500 capitalize">
                  {apiSchemaData?.discountInfo?.planName ? apiSchemaData?.discountInfo?.planName : apiSchemaData?.discountInfo?.planCategory ? apiSchemaData?.discountInfo?.planCategory : (discountInfo?.planName ? discountInfo?.planName : discountInfo?.planCategory)}
                </p>
              </div>
              {apiSchemaData?.discountInfo?.planCategory ===
                DiscountApplyingAs.DiscretionaryDiscount || apiSchemaData?.discountInfo?.planCategory ===
                DiscountApplyingAs.ServiceWise_Discount || discretionaryPercentage > 0 ? (
                <div className="mt-2">
                  {
                    console.log(apiSchemaData?.discountInfo, discretionaryPercentage, "discretionaryPercentagediscretionaryPercentage")
                  }
                  <p className="text-sm text-gray-500 capitalize">
                    Discount : {discretionaryPercentage > 0 ? truncateToDecimals(Number(discretionaryPercentage), 2) : truncateToDecimals(Number(apiSchemaData?.discountInfo?.discountInfo?.discountValue), 2)}%
                  </p>
                </div>
              ) : null}
              {
                console.log(apiSchemaData?.discountInfo?.discCategoryType, "apiSchemaData?.discountInfo?.discCategoryType")
              }
              {apiSchemaData?.discountInfo?.discCategoryType ? (
                <div className="mt-2">

                  <p className="text-sm text-gray-500 capitalize">
                    Discount Category Type : {apiSchemaData?.discountInfo?.discCategoryType}
                  </p>
                </div>
              ) : null}

              <div className="mt-2">
                <p className="text-sm text-gray-500 capitalize">
                  {apiSchemaData?.discountInfo?.discountStatus ? apiSchemaData?.discountInfo?.discountStatus : discountInfo?.discountStatus}
                </p>
              </div>

              <div className="flex mt-2">
                {apiSchemaData?.discountInfo?.discountStatus ===
                  DiscountStatus?.rejected ? (
                  <div
                    className="mr-24 flex cursor-pointer "
                    onClick={() => viewRejectReason()}
                  >
                    <button className="text-md">View Reason</button>

                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="w-6 h-6 mt-2 ml-1"
                    >
                      <path
                        fillRule="evenodd"
                        d="M4.848 2.771A49.144 49.144 0 0112 2.25c2.43 0 4.817.178 7.152.52 1.978.292 3.348 2.024 3.348 3.97v6.02c0 1.946-1.37 3.678-3.348 3.97a48.901 48.901 0 01-3.476.383.39.39 0 00-.297.17l-2.755 4.133a.75.75 0 01-1.248 0l-2.755-4.133a.39.39 0 00-.297-.17 48.9 48.9 0 01-3.476-.384c-1.978-.29-3.348-2.024-3.348-3.97V6.741c0-1.946 1.37-3.68 3.348-3.97zM6.75 8.25a.75.75 0 01.75-.75h9a.75.75 0 010 1.5h-9a.75.75 0 01-.75-.75zm.75 2.25a.75.75 0 000 1.5H12a.75.75 0 000-1.5H7.5z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                ) : null}
              </div>
            </div>

            {discountInfo?.isDocumentsRequired &&
              apiSchemaData?.discountInfo?.discountStatus !==
              DiscountStatus.approved &&
              (apiSchemaData?.status === MedexOrderStatus.OPEN ||
                apiSchemaData?.status === MedexOrderStatus.NEW)
              // && !disable 
              ? (
                <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex">
                  <label className="mt-3 inline-flex w-full justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-base font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:mt-0 sm:w-auto sm:text-sm">
                    <svg
                      className="w-6 h-6"
                      fill="currentColor"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                    >
                      <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z" />
                    </svg>
                    <span className="px-4 text-sm">
                      Add Supporting Documents
                      <span className="text-xl text-red-700">*</span>
                    </span>
                    <input
                      disabled={
                        apiSchemaData?.status == MedexOrderStatus.OPEN ||
                          apiSchemaData?.status == MedexOrderStatus.NEW
                          ? false
                          : true
                      }
                      type="file"
                      className="hidden"
                      defaultFile={blobUrl}
                      onChange={(e) => uploadDocuments(e)}
                    />
                  </label>
                </dd>
              ) : null}
          </div>

          {loading ? (
            <div className="mb-8 ml-4">
              <Loader />
            </div>
          ) : null}
        </div>
      ) : null}

      {apiSchemaData?.discountInfo?.documentsForDiscount ? (
        <div className="py-4 col-start-2 col-span-3 mr-4">
          <dt className="text-sm font-medium text-gray-500">
            Selected Documents
          </dt>
          <MedexDocuments
            array={passUrlForMedex}
            nameKey={"documentName"}
            urlKey={"url"}
          />
        </div>
      ) : null}
      <AlertMesseages open={open} setOpen={setOpen} message={alertMessage} />
    </div>
  );
}

export default ApplyDiscount;
