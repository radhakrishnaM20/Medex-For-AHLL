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
} from "../../models/MedexOrder";
import { InformationCircleIcon, PaperClipIcon } from "@heroicons/react/outline";
import Fuse from "fuse.js";
import { nanoid } from "nanoid";
import blobService from "../../services/blob.service";
import AlertMesseages from "./AlertMesseages";
import MedexCombobox from "../../utilities/combobox";
import DiscountCombobox from "../../utilities/discountCombobox";
import Loader from "./Loader";
import MedexDocuments from "../../utilities/documents";
import iamService from "../../services/iam.service";
import { Combobox } from "@headlessui/react";
import { PREFERENCE_TYPES } from "../../constants";
import ordersService from "../../services/orders.service";
import discretionaryDiscountService from '../../services/discretionaryDiscount.service'
import { Sku_Type } from "../../models/MedexSku";
import { useAppSelector } from "../../redux/hooks";
import { ordersSchema } from "../../schemaFiles/orders";

function ApplyDiscount({
  discountInfo,
  setDiscountInfo,
  applyDiscount,
  apiSchemaData,
  setApiSchemaData,
  tableItemData,
  setTableItemData,
  mappedItems,
  setMappedItems,
  disable,
  itemsFromRateCard,
  setAuthorityApproverForDiscretionary,
  setIsDiscountCleared,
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
  const [isSelectedDiscretionaryDiscount, setIsSelectedDiscretionaryDiscount] =
    useState(false);
  const [discretionaryDiscountApprovers, setDiscretionaryDiscountApprovers] =
    useState([]);
  const [discountApprover, setDiscountApprover] = useState();
  const [totalDiscretionaryDiscountGivenThisMonth, setTotalDiscretionaryDiscountGivenThisMonth] = useState(0)
  const [twoPercentOfRevenueForThisMonth, setTwoPercentOfRevenueForThisMonth] = useState(100000)
  const [discretionaryPercentage, setDiscretionaryPercentage] = useState<any>(0);
  const [discountDetails, setDiscountDetails] = useState({})
  const [selectedItem, setSelectedItem] = useState('')
  // const discretionaryDiscountApprovers=
  // [{name:'Nitesh',email:"niteshtagadghar3@gmail.com"},
  //  {name:'Ravi',email:"ravi@gmail.com"},
  //  {name:'RK',email:"radhaKrishna@gmail.com"}
  // ]

  const discretionaryPercentageRef = useRef(null)

  useEffect(() => {
    if (apiSchemaData?.discountInfo?.planCategory === DiscountApplyingAs.DiscretionaryDiscount) {
      setIsSelectedDiscretionaryDiscount(true)
      // getApproversForDiscretionaryDiscount()
    }
  }, [apiSchemaData])

  const getSelectedDiscretionaryDiscountApprover = (item: any) => {
    item.status = ApprovalStatus.PENDING
    setAuthorityApproverForDiscretionary(item)
    setDiscountApprover(item);
    console.log(item.email, 'selected discretionary discount approver')
  }



  function classNames(...classes: (string | boolean)[]) {
    return classes.filter(Boolean).join(" ");
  }

  let getScopes: any = [];

  getScopes = useAppSelector(
    (state: any) => state?.preferences
  );
  const callDiscountPlans = async () => {
    let discountPlans: any = [];
    if (getScopes?.length > 0) {
      const scopesFromPreference = getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.DISCOUNT_PLANS);
      console.log(scopesFromPreference, "app scopes from preference");
      discountPlans = scopesFromPreference?.[0]?.preferenceInfo?.plans ?? [];
    }
    console.log(discountPlans, "discount plans");
    setGetAllDiscountPlans(discountPlans);
    setFilterDiscountPlans(discountPlans);
  };




  const discretionaryPercentageHandler = (value) => {
    console.log(discretionaryPercentage, "discretionaryPercentagediscretionaryPercentage")


  }
  const onChangePercentageHandler = (event: any) => {
    setAuthorityApproverForDiscretionary('')
    setDiscountApprover('');
    setDiscretionaryDiscountApprovers([])
    const MAX_PERCENTAGE_VALUE = 100
    const MAX_PERCENTAGE_LENGTH = 3
    let { value } = event.target;
    if (Number(value) <= MAX_PERCENTAGE_VALUE) {
      if (Number(value) == MAX_PERCENTAGE_VALUE) { setDiscretionaryPercentage(MAX_PERCENTAGE_VALUE); return }
      var decimals = value.split('.')[1];

      if (decimals === '' || Number(decimals) >= 0) {
        if (Number(decimals) < MAX_PERCENTAGE_VALUE && decimals.length < MAX_PERCENTAGE_LENGTH) {
          setDiscretionaryPercentage(value)
        }
      } else {
        setDiscretionaryPercentage(Number(value))
      }
    } else {

    }
    if (apiSchemaData?.discountInfo?.discountInfo?.discountValue >= 0) {
      apiSchemaData.discountInfo.discountInfo.discountValue = Number(value) || 0
    }
  }
  console.log(discountApprover, 'discountApprover')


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
    console.log(result, `blobyrll`);
    setBlobUrl(result.data.data.blobUrl);
    let passUrlToMedex = [
      {
        documentName: result?.data?.data?.extraInfo?.fileOriginalName,
        url: result?.data?.data?.blobUrl,
      },
    ];
    setPassUrlForMedex(passUrlToMedex);

    apiSchemaData.discountInfo.documentsForDiscount = passUrlToMedex;
    setApiSchemaData(apiSchemaData);
    setLoading(false);
  };

  useEffect(() => {
    setPassUrlForMedex(apiSchemaData?.discountInfo?.documentsForDiscount);
  }, [apiSchemaData?.discountInfo?.documentsForDiscount]);

  console.log(passUrlForMedex, "pass url");
  console.log(itemsFromRateCard, "itemsFromRateCarditemsFromRateCard");
  const clearDiscount = () => {
    setIsDiscountCleared(true)
    setIsSelectedDiscretionaryDiscount(false);
    apiSchemaData.discountInfo = {};
    setDiscretionaryPercentage(0)
    setDiscountInfo({})
    let tempTableItemData = [...tableItemData];
    let tempMappedItemData = [...mappedItems];

    itemsFromRateCard?.map((rateCardItem) => {
      tempTableItemData?.map((tableItems) => {
        console.log(tableItems, "all ids getting");
        console.log(
          rateCardItem?.sku?.discountPercent
            ? rateCardItem?.sku?.skuPrice * rateCardItem?.sku?.skuQuantity -
            (rateCardItem?.sku?.skuPrice *
              rateCardItem?.sku?.skuQuantity *
              rateCardItem?.sku?.discountPercent) /
            100
            : rateCardItem?.sku?.skuPrice,
          "calculatin clrearsd"
        );

        if (
          rateCardItem?.sku?.skuId === tableItems?.itemId &&
          rateCardItem?.rateCardId === tableItems?.rateCardInfo?.rateCardId
        ) {
          tableItems.discountInfo.discount = rateCardItem?.sku?.discountPercent
            ? rateCardItem?.sku?.discountPercent
            : 0;
          tableItems.discountInfo.discountType = DiscountType.PERCENTAGE;
          tableItems.priceAfterDiscount = rateCardItem?.sku?.discountPercent
            ? rateCardItem?.sku?.skuPrice * tableItems?.quantity -
            (rateCardItem?.sku?.skuPrice *
              tableItems?.quantity *
              rateCardItem?.sku?.discountPercent) /
            100
            : rateCardItem?.sku?.skuPrice;
        }
      });
    });

    itemsFromRateCard?.map((rateCardItem) => {
      tempTableItemData?.map((tableItems) => {
        console.log(rateCardItem, "all ids getting");
        console.log(
          rateCardItem?.sku?.discountPercent
            ? rateCardItem?.sku?.skuPrice * rateCardItem?.sku?.skuQuantity -
            (rateCardItem?.sku?.skuPrice *
              rateCardItem?.sku?.skuQuantity *
              rateCardItem?.sku?.discountPercent) /
            100
            : rateCardItem?.sku?.skuPrice,
          "calculatin clrearsd"
        );
        if (
          rateCardItem?.sku?.skuId === tableItems?.itemId &&
          rateCardItem?.rateCardId === tableItems?.rateCardInfo?.rateCardId
        ) {
          tableItems.discountInfo.discount = rateCardItem?.sku?.discountPercent
            ? rateCardItem?.sku?.discountPercent
            : 0;
          tableItems.priceAfterDiscount = rateCardItem?.sku?.discountPercent
            ? rateCardItem?.sku?.skuPrice * rateCardItem?.sku?.skuQuantity -
            (rateCardItem?.sku?.skuPrice *
              rateCardItem?.sku?.skuQuantity *
              rateCardItem?.sku?.discountPercent) /
            100
            : rateCardItem?.sku?.skuPrice;
        }
      });
    });

    console.log(tempTableItemData, "temp data after delete");
    setTableItemData(tempTableItemData);

    setDiscountInfo([]);
    //  const passTempTableItemData= tempTableItemData?.map((item: any) => {
    //     if (Number(item?.discountInfo?.discount) > 0) {
    //       // item.discount = 0;
    //       item.priceAfterDiscount = item.price;
    //       item.totalAfterDiscount = item.netValue;
    //       item.taxAfterDiscount = item.taxAmount;
    //       item.discountInfo.discount=0
    //     }

    //     return item
    //   });

    // const passTempMappedTableItemData=  tempMappedItemData?.map((item: any) => {
    //     if (Number(item?.discountInfo?.discount) > 0) {
    //       // item.discount = 0;
    //       item.priceAfterDiscount = item.price;
    //       item.totalAfterDiscount = item.netValue;
    //       item.taxAfterDiscount = item.taxAmount;
    //       item.discountInfo.discount=0
    //     }
    //     return item
    //   });

    // apiSchemaData.totalAfterDiscount = apiSchemaData.totalAmount;

    // setTableItemData(passTempTableItemData);
    // setMappedItems(passTempMappedTableItemData);
    // setApiSchemaData(apiSchemaData);
    setSelectedItem("")
  };

  const viewRejectReason = () => {
    if (apiSchemaData?.discountInfo?.discountRejectReason?.length) {
      setOpen(true);
      setAlertMessage(apiSchemaData?.discountInfo?.discountRejectReason);
    } else {
      setOpen(true);
      setAlertMessage("Discount rejected from email ");

    }
  };



  const getDiscountPlan = async (item: any) => {

    console.log(apiSchemaData?.discountInfo, 'discount info on getDiscountPlan')
    setDiscretionaryPercentage(0)
    setDiscountInfo({})
    let tempDiscountInfo = {
      discountInfo: {
        discountType:
          '',
        discountValue:
          0,
      },
      discountStatus: '',
      isApprovalRequired: false,
      isDocumentsRequired: false,
      planId: '',
      planName: '',
      planCategory: '',
    }
    let tempApiData = { ...apiSchemaData }
    tempApiData.discountInfo = tempDiscountInfo
    setApiSchemaData(tempApiData)

    setIsDiscountCleared(false)
    let itemsInTable = false

    tableItemData?.map((item: any) => {
      if (item?.itemType !== Sku_Type.REGISTRATION) {
        itemsInTable = true
      }
    })

    if (!itemsInTable) {
      document.getElementsByName("randomComboBoxUnique")[0].value = "";
      setAlertMessage('No Items In Table')
      setSelectedItem('')

      setOpen(true)
      return
    }

    tableItemData?.map((items) => {
      console.log(items, "is It true111111")
      if (items?.discountInfo?.isDiscountApplicable) {
        setIsSelectedDiscretionaryDiscount(false);
      }
    });

    const getPlan = await iamService.getDiscountPlanInfo(item?.planId);
    if (!getPlan?.data?.discountPlan) {
      setAlertMessage('Discount not available ')
      setOpen(true)
    }
    console.log(getPlan?.data?.discountPlan, "discount info from preference");
    if (
      getPlan?.data?.discountPlan?.planCategory ==
      DiscountApplyingAs.DiscretionaryDiscount
    ) {

      const updatedTableItemData = [];

      for (let i = 0; i < tableItemData.length; i++) {
        const presentItem = tableItemData[i];

        if (presentItem.itemType !== Sku_Type.REGISTRATION) {
          const getSkuData = await iamService.getSkuDetailsFromSkuIdAndRateCardId(
            presentItem.rateCardInfo.rateCardId,
            presentItem.itemId
          );

          const updatedItem = getSkuData?.data?.ratecardSku;

          if (
            updatedItem?.sku?.isDiscountApplicable &&
            updatedItem?.sku?.discountPercent >= 0
          ) {
            presentItem.discountInfo.discountType = DiscountType.PERCENTAGE;
            presentItem.discountInfo.discount = updatedItem.sku.discountPercent;
            presentItem.priceAfterDiscount =
              presentItem.unitPrice * presentItem.quantity -
              (presentItem.unitPrice * presentItem.quantity * updatedItem.sku.discountPercent) /
              100;
            presentItem.totalAfterDiscount =
              presentItem.priceAfterDiscount + presentItem.taxAmount;

            presentItem.totalAfterDiscretionary =
              presentItem.totalAfterDiscount -
              (presentItem.totalAfterDiscount * (updatedItem.sku.discountPercent || 0)) /
              100;
          }
        }

        updatedTableItemData.push(presentItem);
      }

      setTableItemData(updatedTableItemData);


      setIsSelectedDiscretionaryDiscount(true)
      setDiscountDetails(getPlan?.data?.discountPlan)

      return
    }
    applyDiscount(getPlan?.data?.discountPlan);
  };

  console.log(apiSchemaData, 'djflsjdlf')

  const getApprovers = async () => {

    if (discretionaryPercentage <= 0) {
      setAlertMessage('Discount should be greater than zero')
      setOpen(true)
      return
    }
    //getting total discretionary discount applied in this month

    console.log(discountDetails, 'discountDetails')

    let tempDisocuntInfo = discountDetails

    let discountObj = {
      discountType: DiscountType?.PERCENTAGE,
      discountValue: discretionaryPercentage
    }

    tempDisocuntInfo.discountInfo = discountObj

    //  tempDisocuntInfo.discountInfo.discountType=DiscountType?.PERCENTAGE
    //  tempDisocuntInfo.discountInfo.discountValue=discretionaryPercentage

    setDiscountDetails(tempDisocuntInfo)

    const discountGivenThisMonth = await discretionaryDiscountService.getDiscountGivenForThisMonth()
    const totalDiscount = discountGivenThisMonth?.data?.getDiscretionaryDiscountRecordOfThisMonth?.[0]?.discount
    console.log(totalDiscount, twoPercentOfRevenueForThisMonth, 'compare discount')
    setTotalDiscretionaryDiscountGivenThisMonth(totalDiscount)

    // if(twoPercentOfRevenueForThisMonth<=totalDiscount){
    //   setAlertMessage('Limit exceeded for discretionary discount')
    //   setOpen(true)
    //   return
    // }

    const getApproverList = await iamService.getApprovalAuthorityList(
      apiSchemaData?.facilityInfo?.facilityId,
      ApprovalType.DISCRETIONARY_DISCOUNT,
      discretionaryPercentage
    );
    console.log(getApproverList, 'getApproverList')
    let tempApproverListWithCount =
      getApproverList?.data?.list?.hierarchyList;

    if (!tempApproverListWithCount?.length) {
      setAlertMessage('No approver for added discount, please add another discount')
      setOpen(true)
      // clearDiscount()
      return
    }

    console.log(tempApproverListWithCount?.[0], "tempApproverListWithCount");

    for (let i = 0; i < tempApproverListWithCount?.length; i++) {
      const getCount = await ordersService.isApproverAllowedToApprove(tempApproverListWithCount[i]?.email, tempApproverListWithCount[i]?.count)
      tempApproverListWithCount[i].countsUsed = getCount?.data?.result?.countUsed
      tempApproverListWithCount[i].countsRemaining = getCount?.data?.result?.countRemaining
      tempApproverListWithCount[i].isCapableToApprove = getCount?.data?.result?.isCapableToApprove
      console.log(getCount, 'count for approver')
    }

    setDiscretionaryDiscountApprovers(tempApproverListWithCount);
    applyDiscount(discountDetails)
  }

  const getApproversForDiscretionaryDiscount = async () => {
    setIsSelectedDiscretionaryDiscount(true);
    const getApproverList = await iamService.getApprovalAuthorityList(
      apiSchemaData?.facilityInfo?.facilityId,
      ApprovalType.DISCRETIONARY_DISCOUNT
    );
    console.log(getApproverList, 'getApproverList')
    let tempApproverListWithCount =
      getApproverList?.data?.list?.hierarchyList;

    if (!tempApproverListWithCount?.length) {
      setAlertMessage('No approver for selected discount, please select another discount')
      setOpen(true)
      // clearDiscount()
      return
    }

    console.log(tempApproverListWithCount?.[0], "tempApproverListWithCount");

    for (let i = 0; i < tempApproverListWithCount?.length; i++) {
      const getCount = await ordersService.isApproverAllowedToApprove(tempApproverListWithCount[i]?.email, tempApproverListWithCount[i]?.count)
      tempApproverListWithCount[i].countsUsed = getCount?.data?.result?.countUsed
      tempApproverListWithCount[i].countsRemaining = getCount?.data?.result?.countRemaining
      tempApproverListWithCount[i].isCapableToApprove = getCount?.data?.result?.isCapableToApprove
      console.log(getCount, 'count for approver')
    }

    setDiscretionaryDiscountApprovers(tempApproverListWithCount);
  }

  console.log(discountInfo, "employe documents");


  console.log(apiSchemaData, 'djflsjdlf   4')

  return (
    <div className="border-t bg-onPrimary">
      <div className="p-4 grid grid-cols-4">
        {(apiSchemaData?.status === MedexOrderStatus.OPEN ||
          apiSchemaData?.status === MedexOrderStatus.NEW) &&
          !disable &&
          apiSchemaData?.discountInfo?.discountStatus !==
          DiscountStatus.approved ? (
          <div className="col-span-1 flex justify-between">
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              Add Discount
            </h3>
          </div>
        ) : null}

        <div className="col-span-3 flex flex-col">
          <div className="flex flex-row justify-between  gap-x-8">
            {(apiSchemaData?.status === MedexOrderStatus.OPEN ||
              apiSchemaData?.status === MedexOrderStatus.NEW) &&
              apiSchemaData?.discountInfo?.discountStatus !==
              DiscountStatus.approved &&
              !disable ? (
              <DiscountCombobox
                array={getAllDiscountPlans}
                idKey="planId"
                nameKey="planName"
                onSelect={getDiscountPlan}
                selectedItem={selectedItem}
                setSelectedItem={setSelectedItem}
              />

            ) : null}
            {
              (apiSchemaData?.status === MedexOrderStatus.OPEN ||
                apiSchemaData?.status === MedexOrderStatus.NEW) &&
                isSelectedDiscretionaryDiscount &&
                apiSchemaData?.discountInfo?.discountStatus !==
                DiscountStatus.approved &&
                !disable ?
                <div className=" flex justify-center items-center">
                  <input onChange={onChangePercentageHandler} value={discretionaryPercentage} type="text" placeholder="Enter value" className="w-full mr-4 rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm capitalize" />
                  <div
                    className="relative before:z-10 before:absolute before:left-4/5 before:-top-3 before:w-max before:max-w-xs before:-translate-x-4/5 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/4 after:-top-3 after:h-0 after:w-0 after:-translate-x-4/5 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                    data-tip="Approvers"
                  >
                    <button onClick={getApprovers} className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" className="w-6 h-5">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.374 21c-2.331 0-4.512-.645-6.374-1.766z" />
                      </svg>

                    </button>
                  </div>
                </div> : null
            }
            <div className="mt-1">
              {(apiSchemaData?.status === MedexOrderStatus.OPEN ||
                apiSchemaData?.status === MedexOrderStatus.NEW) &&
                isSelectedDiscretionaryDiscount &&
                apiSchemaData?.discountInfo?.discountStatus !==
                DiscountStatus.approved && discretionaryDiscountApprovers?.length &&
                !disable ? (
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
                      className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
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
                          stroke-linecap="round"
                          strokeLinejoin="round"
                          stroke-width="2"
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
                                      {console.log(item, 'mappppp')}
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
              ) : null}
            </div>
            {(apiSchemaData?.status === MedexOrderStatus.OPEN ||
              apiSchemaData?.status === MedexOrderStatus.NEW) &&
              tableItemData?.length &&
              discountInfo?.planId &&
              discountInfo?.discountStatus !==
              DiscountStatus.approved ? (
              <div className="w-42 mt-3 mr-2" >

                <button onClick={clearDiscount} className=" inline-flex   items-center mx-2 px-3 py-1 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                  Clear Discount
                </button>
              </div>
            ) : null}
          </div>
          {console.log(
            discretionaryDiscountApprovers,
            "discretionaryDiscountApprovers"
          )}

          {discountInfo?.planName ? (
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
                      {discountInfo?.planName}
                    </p>
                  </div>
                  {console.log(
                    discountInfo,
                    "discount info in applyu discount"
                  )}
                  <div className="mt-2">
                    <p className="text-sm text-gray-500 capitalize">
                      Discount : {discountInfo?.discountInfo?.discountValue}
                      {discountInfo?.discountInfo?.discountType === "RUPEE"
                        ? "₹"
                        : "%"}
                    </p>
                  </div>
                  <div className="mt-2">
                    <p className="text-sm text-gray-500 capitalize">
                      {discountInfo?.discountStatus}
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
                    apiSchemaData?.status === MedexOrderStatus.NEW) &&
                  !disable ? (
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
                        Add Supporting Documents<span className="text-xl text-red-700">*</span>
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
        </div>
      </div>
      <AlertMesseages open={open} setOpen={setOpen} message={alertMessage} />
    </div>
  );
}

export default ApplyDiscount;
