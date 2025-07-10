//@ts-nocheck
import { InformationCircleIcon, PaperClipIcon } from "@heroicons/react/outline";
import { Router, useRouter } from "next/router";
import { useAppSelector } from "../../redux/hooks";
import blobService from "../../services/blob.service";
import React, { useState, useEffect, useRef } from "react";
import { debounceTime, filter, retry, Subject } from "rxjs";
import { nanoid } from "nanoid";
import { MedexOrderStatus, LineItemStatus, MedexGenderType, DiscountType, DiscountApplyingAs, DISCOUNT_APPLICABLE_TYPE, DiscountStatus, DISCOUNT_TYPES } from "../../models/MedexOrder";
import Loader from "./Loader";
import MedexCombobox from "../../utilities/combobox";
import AgreementSlider from "./AgreementSlider";
import AlertMesseages from "./AlertMesseages";
import sponsorsService from "../../services/sponsors.service";
import ValueTransferItemList from "./ValueTransferItemList";
import Message from "./Message";
import { ValueTransferItemStatus } from "../../models/MedexOrder";
import iamService from "../../services/iam.service";
import BillAddItem from "./BillAddItem";
import { Sku_Type } from "../../models/MedexSku";
import ratecardService from "../../services/ratecards.service";
import InfiniteScroll from "react-infinite-scroll-component";
import { returnNumberInDecimal } from "./ReUsableFunctions";
import { returnPaymentType, snakeToCamelWithSpaces } from "../../utilities/commons";
import ordersService from "../../services/orders.service";
import { RootState } from "../../redux/store";
import { PREFERENCE_TYPES } from "../../constants";

export class SearchItemFrom {
  static SKU = "sku";
  static RATE_CARD = "ratecard";
}

const ValueTransferBillInfo = ({
  apiData,
  setTableItemData,
  tableItemData,
  setApiSchemaData,
  // setSelectedAgreement,
  selectedAgreement,
  disable,
  documentsRequired,
  setDocumentsRequired,
  setBillInstructions,
  billInstructions,
  refundDetailsBank,
  setRefundDetailsBank,
  collectRefundDetails,
  setCollectRefundDetails,
  setDiscountInfo,
  discountInfo,
  itemsFromRateCard,
  setItemsFromRateCard
}: any) => {
  const router: Router = useRouter();
  const { decodedTokenInfo } = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  let getScopes: any = [];

  getScopes = useAppSelector((state: any) => state?.preferences);
  const [show, setShow] = useState(false);
  const [employeeDocuments, setEmployeeDocuments] = useState({});
  const [corporateAgreements, setCorporateAgreements] = useState();
  const [blobUrl, setBlobUrl] = useState([]);
  const [agreementData, setAgreementData] = useState("");
  const [loading, setLoading] = useState(false);
  const [agreementPackages, setAgreementPackages] = useState();
  const [modifiedTableItemData, setModifiedTableItemData] = useState([]);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [loaderForPackage, setLoaderForPackage] = useState(false);
  const [selectedItemForValueTransfer, setSelectedItemForValueTransfer] =
    useState([]);
  const [parameters, setParameters] = useState<any>([]);
  const [attachmentInfo, setAttachementInfo] = useState<any>([]);
  const [viewAllItems, setViewAllItems] = useState<any[]>([]);
  const [filterData, setFilterData] = useState([]);
  const [subFilterData, setSubFilterData] = useState<any>([]);
  const [lastId, setLastId] = useState({ lastIndex: 0 });
  const [tempId, setTempId] = useState({ tempIndex: 0 });
  const [searchKey, setSearchKey] = useState("");
  const [limit, setLimit] = useState(8);
  const [cursor, setCursor] = useState<number>(0);
  let divRef: any = useRef(null);
  let listRef: any = useRef(null);
  const [allSkuFromRateCards, setAllSkuFromRateCards] = useState([]);
  const [alertMessageForDiscount, setAlertMessageForDisocunt] = useState('');
  const [onlyRegFeeIsPresent, setOnlyRegFeeIsPresent] = useState(false);
  const [alertMessageStatusForDisocunt, setAlertMessageStatusForDisocunt] =
    useState(false);
  const [paymentModes, setPaymentModes] = useState<any[]>([]);
  const [selectedPaymentMode, setSelectedPaymentMode] = useState<any>(null);
  const [showPaymentMode, setShowPaymentMode] = useState<boolean>(false);
  const [isSelectedDiscretionaryDiscount, setIsSelectedDiscretionaryDisocunt] =
    useState(false);

  const getItemsOfRateCard = async (employerId: any) => {
    setBillInstructions();
    setCorporateAgreements();
    if (apiData?.employerInfo?.employerId) {
      const getItems = await sponsorsService.getAgreementBySponsorId(
        employerId
      );
      let allAgreements = getItems?.data?.agreements;
      let agreement: any = {};
      allAgreements?.filter((agg: any) => {
        if (agg.agreementId === apiData?.agreementInfo?.agreementId && agg.agreementName === apiData?.agreementInfo?.agreementName) {
          agreement = agg;
          return;
        }
      });
      // console.log(agreement, "agreementagreementagreementagreement");
      agreementSelectionhandler(agreement);
      allSkusFromRateCards(agreement?.rateCards)
      setCorporateAgreements(getItems?.data?.agreements);
    }
  };

  async function handlePaymentModes() {
    if (router.query.orderId) {
      let getOrderInfo: any = await ordersService.getOrderByOrderId(
        router.query.orderId,
        decodedTokenInfo?.facility?.facilityId
      );
      let paymentPreferences: any[] = getScopes.filter(
        (preferences: any) =>
          preferences.preferenceType === PREFERENCE_TYPES?.PAYMENT_MODES
      );
      let availableModes: any[] =
        paymentPreferences[0]?.preferenceInfo?.gateways.filter(
          (item: any) => item.isEnabled
        );
      let paymentModesList: any[] = getOrderInfo?.data?.order?.payments.map(
        (item: any) => {
          return item?.paymentGateway;
        }
      );
      let selectedVal = availableModes?.find((item: any) =>
        paymentModesList.includes(returnPaymentType(item?.gatewayName))
      );
      setPaymentModes(availableModes);
      setSelectedPaymentMode({ gatewayName: apiData?.refundInfo?.paymentMode || selectedVal?.gatewayName });
      setRefundDetailsBank({
        ...apiData?.refundInfo,
        paymentMode: apiData?.refundInfo?.paymentMode || selectedVal?.gatewayName,
      });
    }
  }

  useEffect(() => {
    if (getScopes?.length > 0) {
      let oneHubScopes = getScopes?.filter(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      let paymentModeScope = oneHubScopes[0]?.preferenceInfo?.billing?.billingPage?.config?.isRefundPayModeEnable;
      if (paymentModeScope) {
        handlePaymentModes();
        setShowPaymentMode(true);
      }
    }
  }, [router.query, getScopes]);

  const allSkusFromRateCards = async (getRateCardIds: any) => {
    const collectRateCardId: any = [];
    getRateCardIds?.map((rateCardIds: any) => {
      collectRateCardId.push(rateCardIds.rateCardId);
    });
    const skuFromRateCards = await ratecardService.allRateCardSkus(
      collectRateCardId
    );
    setAllSkuFromRateCards(skuFromRateCards?.data?.rateCards);
    const newSkuSchema: any = [];
    let transFormedGender = apiData?.customerInfo?.gender?.toLowerCase();
    if (transFormedGender === 'other') transFormedGender = transFormedGender.concat('s');
    skuFromRateCards?.data?.rateCards?.map((item: any) => {
      item?.skus?.map((sku: any) => {
        if (sku?.skuType === Sku_Type?.PACKAGE || sku?.skuType === Sku_Type?.PROHEALTH_PACKAGE) {
          if (!sku?.hasOwnProperty("applicableFor")) {
            sku["applicableFor"] = MedexGenderType?.ALL;
          }
          if (sku?.hasOwnProperty("ageRange")) {
            if (sku?.ageRange?.to === 0 || sku?.ageRange?.to === null || sku?.ageRange?.to === undefined || sku?.ageRange === null || sku?.ageRange === undefined) {
              let objAgeRange = {
                from: 0,
                to: 125
              };
              sku["ageRange"] = objAgeRange;
            }
          }
          if (!sku?.hasOwnProperty("ageRange")) {
            let objAgeRange = {
              from: 0,
              to: 125
            };
            sku["ageRange"] = objAgeRange;;
          }
          if (apiData?.customerInfo?.appUserInfo?.age === undefined || apiData?.customerInfo?.appUserInfo?.age === null) {
            const skuSchema = {
              targetFacilityInfo: item?.fulfillFacilityInfo,
              clientId: item?.clientId,
              clientName: item?.clientName,
              effectiveFrom: item?.effectiveFrom,
              effectiveTo: item?.effectiveTo,
              isActive: item?.isActive,
              rateCardId: item?.rateCardId,
              rateCardName: item?.rateCardName,
              sku: sku,
            };
            newSkuSchema.push({ ...skuSchema });
          }
          else if ((sku?.applicableFor === transFormedGender && ((sku?.ageRange?.from <= Number(apiData?.customerInfo?.appUserInfo?.age) && sku?.ageRange?.to >= Number(apiData?.customerInfo?.appUserInfo?.age)))) || (sku?.applicableFor === MedexGenderType?.ALL && ((sku?.ageRange?.from <= Number(apiData?.customerInfo?.appUserInfo?.age) && sku?.ageRange?.to >= Number(apiData?.customerInfo?.appUserInfo?.age))))) {
            const skuSchema = {
              targetFacilityInfo: item?.fulfillFacilityInfo,
              clientId: item?.clientId,
              clientName: item?.clientName,
              effectiveFrom: item?.effectiveFrom,
              effectiveTo: item?.effectiveTo,
              isActive: item?.isActive,
              rateCardId: item?.rateCardId,
              rateCardName: item?.rateCardName,
              sku: sku,
            };
            newSkuSchema.push({ ...skuSchema });
          }
        }
      });
    });

    setSubFilterData(newSkuSchema?.sort((a: any, b: any) => a?.sku?.skuName.localeCompare(b?.sku?.skuName))?.slice(0, (limit ? limit : 20)))
    setTempId({ ...tempId, tempIndex: (limit ? limit : 20) });
    setFilterData(() => newSkuSchema);
    setItemsFromRateCard(() => newSkuSchema);
    setViewAllItems(() => newSkuSchema);
  };

  const searchTextSubject = new Subject<string>();
  searchTextSubject.pipe(debounceTime(500)).subscribe((text: string) => {
    if (text.length > 0) {
      searchItems(text);
    }
  });

  const searchItems = async (e: any) => {
    setSubFilterData(() => []);
    setCursor(0)
    if (e.length) {
      let result = itemsFromRateCard?.filter((objItems: any) => objItems?.sku?.skuCode?.toLowerCase()?.includes(e?.toLowerCase()) || objItems?.sku?.skuName?.toLowerCase()?.includes(e?.toLowerCase()))
      setFilterData(() => result);
      setSubFilterData(() => result?.slice(0, (limit ? limit : 20)));
    }
    else {
      setFilterData(() => itemsFromRateCard);
    }
    setTempId({ ...tempId, tempIndex: limit ? limit : 20 });
  };

  const saerchingSkuFromSearchBar = (e: any) => {
    if (e.target.value) {
      callingRateCardsAndSkuList(e, e.target.value)
    }
    setSearchKey(() => e.target.value)
  }
  const onSearchItemKeyDownFunction = (event: any) => {
    const listItems = listRef?.current?.querySelectorAll(`tr`);
    const list = [...listItems || []];
    const currentItem = list?.find((row: any) => {
      return row.id == cursor
    });
    const previousItem = list?.find((row: any) => {
      return row.id == cursor - 1;
    });
    if (!currentItem || !divRef.current) {
      return;
    }
    if (event.keyCode === 38 && cursor > 0) {
      divRef.current.scrollTop = currentItem.offsetTop - previousItem?.offsetHeight;
      setCursor(cursor - 1)
    } else if (event.keyCode === 40 && cursor < subFilterData?.length - 1) {
      divRef.current.scrollTop = currentItem.offsetTop + currentItem?.offsetHeight;;
      setCursor(cursor + 1)
    }

    if (event.keyCode === 13) {
      addItemToItemList(subFilterData[cursor]);
    }
  }


  const addItemToItemList = async (items: any) => {

    const getSkuData = await iamService.getSkuDetailsFromSkuIdAndRateCardId(items?.rateCardId, items?.sku?.skuId);

    if (items?.sku?.skuType === Sku_Type?.PROHEALTH_PACKAGE && process.env.NEXT_PUBLIC_IS_PROHEALTH_ENABLED === "0") {
      setAlertMessageForProHealth('Pro Health Package Service is not configured.Please try it once again...!');
      setAlertMessageStatusForProHealth(true);
      return;
    }
    if ((getSkuData?.data?.ratecardSku?.sku?.skuType === Sku_Type?.PACKAGE || getSkuData?.data?.ratecardSku?.sku?.skuType === Sku_Type?.PROHEALTH_PACKAGE) && getSkuData?.data?.ratecardSku?.sku?.inclusions?.length === 0) {
      setAlertMessageForProHealth('inclusions are not added in packages.Please try it once again...!');
      setAlertMessageStatusForProHealth(true);
      return;
    }

    const skuSchema = {
      targetFacilityInfo: getSkuData?.data?.ratecardSku?.fulfillFacilityInfo,
      clientId: getSkuData?.data?.ratecardSku?.clientId,
      clientName: getSkuData?.data?.ratecardSku?.clientName,
      effectiveFrom: getSkuData?.data?.ratecardSku?.effectiveFrom,
      effectiveTo: getSkuData?.data?.ratecardSku?.effectiveTo,
      isActive: getSkuData?.data?.ratecardSku?.isActive,
      rateCardId: getSkuData?.data?.ratecardSku?.rateCardId,
      rateCardName: getSkuData?.data?.ratecardSku?.rateCardName,
      sku: getSkuData?.data?.ratecardSku?.sku
    };

    let skuItem = getSkuData?.data?.ratecardSku?.sku;

    console.log(skuItem, items, "skuItemskuItemskuItemskuItemskuItem");

    let isAddingSamePackage = false;
    let itemsAllowedForValueTransfer = 0;

    tableItemData?.map((item: any) => {
      if (
        item.valueTransfer === ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED
      ) {
        itemsAllowedForValueTransfer = itemsAllowedForValueTransfer + 1;
      }
    });
    if (selectedItemForValueTransfer?.length >= itemsAllowedForValueTransfer) {
      setAlertMessage(
        `only ${itemsAllowedForValueTransfer} packages selected for value transfer`
      );
      setAlertMessageStatus(true);
      isAddingSamePackage = true;
      return;
    }

    if (
      tableItemData?.some(
        (items: any) => items?.itemId === skuItem?.skuId
      )
    ) {
      setAlertMessage("Package Already Exists In The Order");
      setAlertMessageStatus(true);
      isAddingSamePackage = true;
      return;
    }

    if (selectedItemForValueTransfer?.length) {
      if (
        selectedItemForValueTransfer?.some(
          (selectedItems: any) =>
            selectedItems?.itemId === skuItem?.skuId
        )
      ) {
        setAlertMessage("Package Already Added");
        setAlertMessageStatus(true);
        isAddingSamePackage = true;
        return;
      }
    }

    if (isAddingSamePackage) {
      apiData.valueTransferInfo = {};
      setApiSchemaData(apiData);
      setModifiedTableItemData([]);
      return;
    }

    const item = tableItemData?.find(
      (res: any) => res?.itemId === skuItem?.skuId
    );
    if (item) {
      setAlertMessage("Item Already Exist..!");
      setAlertMessageStatus(true);
      return;
    }

    let targetFacilityInfo = {
      facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
    };

    let inclusions: any = [];
    let objInclusionsSchema = {};


    for (let j = 0; j < skuItem?.inclusions?.length; j++) {
      objInclusionsSchema.itemId =
        skuItem?.inclusions?.[j]?.skuId;
      objInclusionsSchema.itemName =
        skuItem?.inclusions?.[j]?.skuName;
      objInclusionsSchema.itemCode =
        skuItem?.inclusions?.[j]?.skuCode;
      objInclusionsSchema.departmentInfo =
        skuItem?.inclusions?.[j]?.departmentInfo,
        objInclusionsSchema.sampleTypeInfo =
        skuItem?.inclusions?.[j]?.sampleTypeInfo;
      objInclusionsSchema.itemDescription =
        skuItem?.inclusions?.[j]?.skuDescription;
      objInclusionsSchema.itemType =
        skuItem?.inclusions?.[j]?.skuType;
      objInclusionsSchema.serviceType =
        skuItem?.inclusions?.[j]?.serviceType;
      objInclusionsSchema.status = LineItemStatus.CREATED;
      objInclusionsSchema.cancelRequestRaised = false,
        objInclusionsSchema.statusLog = [];
      objInclusionsSchema.unitPrice =
        skuItem?.inclusions?.[j]?.skuPrice;
      objInclusionsSchema.quantity = skuItem?.inclusions?.[j]
        ?.quantity
        ? skuItem?.inclusions?.[j]?.quantity
        : 1;
      objInclusionsSchema.price =
        skuItem?.inclusions?.[j]?.skuPrice * 1;
      objInclusionsSchema.group = {
        groupId: skuItem?.inclusions?.[j]?.skuGroup?.skuGroupId,
        groupName:
          skuItem?.inclusions?.[j]?.skuGroup?.skuGroupName,
      };
      objInclusionsSchema.subGroup = {
        subGroupId:
          skuItem?.inclusions?.[j]?.skuSubGroup?.skuSubGroupId,
        subGroupName:
          skuItem?.inclusions?.[j]?.skuSubGroup?.skuSubGroupName,
      };

      objInclusionsSchema.contrast =
        skuItem?.inclusions?.[j]?.contrast,
        objInclusionsSchema.filmsRequired =
        skuItem?.inclusions?.[j]?.filmsRequired,
        objInclusionsSchema.filmsUsed =
        skuItem?.inclusions?.[j]?.filmsUsed,
        objInclusionsSchema.taxGroupInfo = skuItem?.inclusions?.[
          j
        ].taxGroup
          ? skuItem?.inclusions?.[j].taxGroup
          : "";
      inclusions.push({ ...objInclusionsSchema });
    }

    if (skuItem?.parameters?.length > 0) {
      skuItem?.parameters?.map((params: any) => {
        let objparamsSchema: any = {
          parameterType: params,
          parameterValue: "",
        };
        parameters.push(objparamsSchema);
        objparamsSchema = {
          parameterType: "",
          parameterValue: "",
        };
      });
      setParameters(parameters);
    }

    if (skuItem?.attachments?.length > 0) {
      skuItem?.attachments?.map((params: any) => {
        let objAttachsSchema = {
          documentType: params,
          documentUrl: "",
        };
        attachmentInfo.push(objAttachsSchema);
        objAttachsSchema = {
          documentType: "",
          documentUrl: "",
        };
      });
      setAttachementInfo(attachmentInfo);
    }

    const group: any = {
      groupId: items?.skuGroup?.skuGroupId
        ? items?.skuGroup?.skuGroupId
        : skuItem?.skuGroup?.skuGroupId,
      groupName: items?.skuGroup?.skuGroupName
        ? items?.skuGroup?.skuGroupName
        : skuItem?.skuGroup?.skuGroupName
          ? skuItem?.skuGroup?.skuGroupName
          : "Consultation",
      sacNumber: skuItem?.skuGroup?.sacNumber,
    };

    const subGroup = {
      subGroupId: items?.skuSubGroup?.skuSubGroupId
        ? items?.skuSubGroup?.skuSubGroupId
        : skuItem?.skuSubGroup?.skuSubGroupId,
      subGroupName: items?.skuSubGroup?.skuSubGroupName
        ? items?.skuSubGroup?.skuSubGroupName
        : skuItem?.skuSubGroup?.skuSubGroupName
          ? skuItem?.skuSubGroup?.skuSubGroupName
          : items?.speciality,
    };
    let discountApplicableInfo = {
      isDiscountApplicable: skuItem?.isDiscountApplicable
        ? skuItem?.isDiscountApplicable : false,
      discountType: DiscountType.PERCENTAGE,
      discount: skuItem?.discountPercent ? skuItem?.discountPercent : 0,
    };
    const chargeHeadInfo = {
      chargeHeadId: skuItem?.chargeHeadInfo?.chargeHeadId ? skuItem?.chargeHeadInfo?.chargeHeadId : items?.chargeHeadInfo?.chargeHeadId,
      chargeHeadName: skuItem?.chargeHeadInfo?.chargeHeadName ? skuItem?.chargeHeadInfo?.chargeHeadName : items?.chargeHeadInfo?.chargeHeadName,
    };
    const careProviderInfo = {
      careProviderId: items?.doctorId,
      careProviderName: items?.doctorName,
      careProviderDisplayId: items?.doctorDisplayId,
      specialityInfo: {
        specialityId: items?.specialityInfo?.specialityId,
        specialityName: items?.specialityInfo?.specialityName
          ? items?.specialityInfo?.specialityName
          : items?.speciality,
      },
      visitType: items?.typeOfVisit,
    };

    let lineItemsSchema: any = {
      agreementInfo: selectedAgreement,
      rateCardInfo: {
        rateCardId: items?.rateCardId,
        rateCardName: items?.rateCardName,
      },

      itemId: items?.skuId
        ? items?.skuId
        : items?.sku?.skuId
          ? items?.sku?.skuId
          : items?.doctorId,
      itemName: items?.skuName
        ? items?.skuName
        : items?.sku?.skuName
          ? items?.sku?.skuName
          : items?.doctorName,
      itemCode: items?.skuCode ? items?.skuCode : items?.sku?.skuCode,
      itemDisplayId: items?.doctorDisplayId ? items?.doctorDisplayId : items?.skuDisplayId ? items?.skuDisplayId : items?.sku?.skuDisplayId,
      isIncrementAllowed: skuItem?.isIncrementAllowed
        ? skuItem?.isIncrementAllowed
        : skuItem?.sku?.isIncrementAllowed,
      isDecrementAllowed: skuItem?.isDecrementAllowed
        ? skuItem?.isDecrementAllowed
        : skuItem?.sku?.isDecrementAllowed,
      consumptionItems: skuItem?.consumptionItems,
      itemDescription: skuItem?.skuDescription
        ? skuItem?.skuDescription
        : items?.sku?.skuDescription,
      itemType: skuItem?.skuType ? skuItem?.skuType : items?.sku?.skuType,
      serviceType: skuItem?.serviceType
        ? skuItem?.serviceType
        : items?.sku?.serviceType,
      chargeHeadInfo: chargeHeadInfo,
      sampleTypeInfo: {
        sampleTypeId: items?.sku?.sampleTypeInfo?.sampleTypeId
          ? items?.sku?.sampleTypeInfo?.sampleTypeId
          : skuItem?.sampleTypeInfo?.sampleTypeId,
        sampleTypeName: items?.sku?.sampleTypeInfo?.sampleTypeName
          ? items?.sku?.sampleTypeInfo?.sampleTypeName
          : skuItem?.sampleTypeInfo?.sampleTypeName,
      },
      departmentInfo: {
        departmentId: items?.sku?.departmentInfo?.departmentId
          ? items?.sku?.departmentInfo?.departmentId
          : skuItem?.departmentInfo?.departmentId,
        departmentName: items?.sku?.departmentInfo?.departmentName
          ? items?.sku?.departmentInfo?.departmentName
          : skuItem?.departmentInfo?.departmentName,
      },
      contrast: items?.sku?.contrast ? items?.sku?.contrast : skuItem?.contrast,
      requiredFilms: items?.sku?.requiredFilms ? items?.sku?.requiredFilms : skuItem?.requiredFilms,
      suggestedScmItems: items?.sku?.suggestedScmItems ? items?.sku?.suggestedScmItems : skuItem?.suggestedScmItems,
      filmsUsed: items?.sku?.filmsUsed ? items?.sku?.filmsUsed : skuItem?.filmsUsed,
      isHomeCollectionApplicable: items?.sku?.isHomeCollectionApplicable ? items?.sku?.isHomeCollectionApplicable : skuItem?.isHomeCollectionApplicable,
      isConsentRequired: items?.sku?.isConsentRequired ? items?.sku?.isConsentRequired : skuItem?.isConsentRequired,
      isCombinedTest: items?.sku?.isCombinedTest ? items?.sku?.isCombinedTest : skuItem?.isCombinedTest,
      careProviderInfo: careProviderInfo,
      status: LineItemStatus.CREATED,
      cancelRequestRaised: false,
      parameters: parameters,
      attachments: attachmentInfo,
      inclusions: items?.sku?.inclusions
        ? items?.sku?.inclusions
        : skuItem?.inclusions
          ? skuItem?.inclusions
          : [],

      unitPrice:
        items?.sku?.skuPrice ? items?.sku?.skuPrice : skuItem?.skuPrice,
      quantity: skuItem?.skuQuantity ? skuItem?.itemQuantity : 1,
      price:
        skuItem?.skuPrice * (skuItem?.quantity ? skuItem?.quantity : 1),
      group: group,
      subGroup: subGroup,
      taxGroupInfo: {
        taxGroupId: skuItem?.taxGroup?.taxGroupId
          ? skuItem?.taxGroup?.taxGroupId
          : items?.sku?.taxGroup?.taxGroupId,
        taxGroupName: items?.sku?.taxGroup?.taxGroupName
          ? items?.sku?.taxGroup?.taxGroupName
          : skuItem?.taxGroup?.taxGroupName,
      },
      priceAfterDiscount:
        skuItem?.isDiscountApplicable &&
          skuItem?.discountPercent &&
          !apiSchemaData?.discountInfo?.planId
          ? skuItem?.skuPrice * skuItem?.skuQuantity -
          (skuItem?.skuPrice *
            skuItem?.skuQuantity *
            skuItem?.discountPercent) /
          100
          : skuItem?.skuPrice
            ? skuItem?.skuPrice
            : items?.visitCharge,
      discountInfo: discountApplicableInfo,
      targetFacilityInfo: targetFacilityInfo,
      remarks: "",
      isCancelledAfterPostBill: false,
      taxAmount: 0,
      taxAfterDiscount: 0,
      sponsorshipAmount: 0,
      baseUnitPrice: skuItem?.skuPrice,
      discountAmount: 0,
      sponsorshipInfo: {
        sponsorship: selectedAgreement?.sponsershipPercentage ? selectedAgreement?.sponsershipPercentage : selectedAgreement?.sponsorshipPercent,
      },
      packageCategory: skuItem?.packageCategory,
      isZenApplicable: skuItem?.isZenApplicable,
      netValue:
        Number(skuItem?.skuPrice) * (skuItem?.quantity ? Number(skuItem?.quantity) : 1),
    };

    let taxTypes = getScopes?.find(
      (AllScopes: any) =>
        AllScopes?.preferenceType === PREFERENCE_TYPES?.TAX_TYPES
    )?.preferenceInfo?.taxTypes;

    const taxGroups = (await iamService.getTaxGroups())?.data?.taxGroups;
    // debugger;
    const { taxAmount, taxGroup, taxAfterDiscount, taxAmounts } =
      await getTaxAmount(item, taxGroups, taxTypes);

    lineItemsSchema.taxAmounts = taxAmounts;
    lineItemsSchema.taxGroup = taxGroup;

    if (apiData?.discountInfo?.planCategory === DiscountApplyingAs?.DiscretionaryDiscount && apiData?.discountInfo?.planName === DISCOUNT_TYPES?.DISCRETIONARY && apiData?.discountInfo?.discountStatus !== DiscountStatus?.rejected) {
      lineItemsSchema.taxAfterDiscount = Number(Number((Number(taxAmount) * (100 - Number(apiData?.discountInfo?.discountInfo?.discountValue))) / 100));
      lineItemsSchema.sponsorTaxAmount = Number(Number((taxAmount * lineItemsSchema?.sponsorshipInfo?.sponsorship) / 100));
      lineItemsSchema.sponsorshipAmount = Number(Number((Number(lineItemsSchema?.netValue) * Number(lineItemsSchema?.sponsorshipInfo?.sponsorship / 100))));
      lineItemsSchema.priceAfterDiscount = Number(((Number(lineItemsSchema?.netValue)) * Number((100 - apiData?.discountInfo?.discountInfo?.discountValue) / 100)));

      lineItemsSchema.totalAfterDiscount = (Number(lineItemsSchema.priceAfterDiscount) * (100 - Number(lineItemsSchema?.sponsorshipInfo?.sponsorship)) / 100) + Number(lineItemsSchema?.sponsorshipAmount);
      lineItemsSchema.customerAmount = Number((Number(lineItemsSchema?.totalAfterDiscount) - Number(lineItemsSchema?.sponsorshipAmount)));
    }
    else if (apiData?.discountInfo?.planCategory === DiscountApplyingAs?.ServiceWise_Discount && apiData?.discountInfo?.planName === DISCOUNT_TYPES?.SERVICE_WISE && apiData?.discountInfo?.discountStatus !== DiscountStatus?.rejected) {
      console.log(apiData?.discountInfo?.planCategory, "without discount plan");

      console.log(lineItemsSchema, apiData?.discountInfo?.discountInfo?.discountValue, "without discount plan");
      lineItemsSchema.taxAfterDiscount = Number(Number(Number((Number(taxAmount)) * (100 - Number(lineItemsSchema?.discountInfo?.discount))) / 100));
      lineItemsSchema.priceAfterDiscount = Number((Number(lineItemsSchema?.priceAfterDiscount) * Number((100 - Number(lineItemsSchema?.discountInfo?.discount)) / 100)));
      lineItemsSchema.totalAfterDiscount = Number(Number((Number(lineItemsSchema?.totalAfterDiscount) * Number((100 - Number(lineItemsSchema?.discountInfo?.discount)) / 100))));
      lineItemsSchema.customerAmount = Number((Number(lineItemsSchema?.totalAfterDiscount)));
    }

    setModifiedTableItemData([]);

    let allItemsForValueTransfer = [];

    if (apiData?.valueTransferInfo?.lineItems) {
      allItemsForValueTransfer = apiData?.valueTransferInfo.lineItems;
    }

    allItemsForValueTransfer.push({ ...lineItemsSchema });
    setModifiedTableItemData([...allItemsForValueTransfer]);
    setSelectedItemForValueTransfer(allItemsForValueTransfer);
    showRefundDetails(allItemsForValueTransfer);

    const objValueTransfer = {
      lineItems: allItemsForValueTransfer,
    };

    apiData.valueTransferInfo = objValueTransfer;

    setApiSchemaData({ ...apiData });

    setSubFilterData([]);
    setFilterData([]);
    setSearchKey('');
    setCursor(0);

  }

  const callingRateCardsAndSkuList = async (e: any, skuName: any) => {
    setLoading(true);
    setSubFilterData([]);
    setFilterData([]);
    setCursor(0)
    e.preventDefault();
    skuName?.length >= 2 ?
      await searchTextSubject.next(skuName) : null;
    setLoading(false);
  };

  const fetchMore = () => {
    setLastId({ ...lastId, lastIndex: tempId?.tempIndex + (limit ? limit : 20) });

    setTimeout(() => {
      setSubFilterData(
        subFilterData.concat(
          filterData?.slice(tempId?.tempIndex, tempId?.tempIndex + (limit ? limit : 20))
        )
      );
    }, 300);

    setTempId({ ...tempId, tempIndex: tempId?.tempIndex + (limit ? limit : 20) });
  };

  const getTaxAmount = (contest: any, taxGroups: any) => {
    const taxGroup = taxGroups.find(
      (group: any) => group?.taxGroupId === contest?.taxGroupInfo?.taxGroupId
    );
    let totalTaxPer = 0;
    taxGroup?.taxes?.forEach(
      (tax: any) =>
        (totalTaxPer = Number(totalTaxPer) + Number(tax?.taxPercentage))
    );
    return {
      taxAmount: contest?.price * (totalTaxPer / 100),
      taxGroup,
      taxAfterDiscount: Number(
        (Number(contest?.netValue) * (Number(totalTaxPer) / 100)).toFixed(2)
      ),
    };
  };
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
  };
  useEffect(async () => {
    getItemsOfRateCard(apiData?.employerInfo?.employerId);
    setDocumentsRequired(false);

    if (selectedAgreement?.discountPlans?.length === 1) {

      const planInfo = await iamService.getDiscountPlanInfo(
        selectedAgreement?.discountPlans?.[0]?.planId
      );
      console.log(planInfo?.data?.discountPlan?.discountRules, "tempDiscountInfotempDiscountInfotempDiscountInfotempDiscountInfo - 111");
      tempDiscountInfo.isApprovalRequired =
        planInfo?.data?.discountPlan?.isApprovalRequired;
      tempDiscountInfo.isDocumentsRequired =
        planInfo?.data?.discountPlan?.isDocumentsRequired;
      tempDiscountInfo.planCategory = planInfo?.data?.discountPlan?.planType ? planInfo?.data?.discountPlan?.planType : planInfo?.data?.discountPlan?.planName;
      tempDiscountInfo.planId = planInfo?.data?.discountPlan?.planId;
      tempDiscountInfo.planName = planInfo?.data?.discountPlan?.planName;
      tempDiscountInfo.discountRules = planInfo?.data?.discountPlan?.discountRules;
      if (tempDiscountInfo?.isApprovalRequired === true) {
        tempDiscountInfo.discountStatus = DiscountStatus.pending;
      } else {
        tempDiscountInfo.discountStatus = DiscountStatus.canProceed;
      }

      setDiscountInfo({ ...planInfo?.data?.discountPlan });
    }

    setApiSchemaData((apiData) => ({ ...apiData, discountInfo: tempDiscountInfo }));

  }, [apiData?.employerInfo?.employerId]);
  console.log(tempDiscountInfo, apiData?.discountInfo, "tempDiscountInfotempDiscountInfotempDiscountInfotempDiscountInfo");
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const getBankDetails = (e: any) => {
    const { name, value } = e.target;
    // Adding validations for each field
    let newValue = value;
    switch (name) {
      case "bankName":
      case "accountName":
        newValue = value.replace(/[^a-zA-Z\s]/g, ""); // Allow only alphabets and spaces
        break;
      case "accountNo":
        newValue = value.replace(/\D/g, ""); // Allow only numbers
        break;
      case "ifsc":
      case "referenceNo":
        newValue = value.replace(/[^a-zA-Z0-9]/g, ""); // Allow only alphanumeric characters
        break;
      default:
        break;
    }

    if (refundDetailsBank.paymentMode) {
      setRefundDetailsBank({
        ...refundDetailsBank,
        [name]: newValue,
      });
    } else {
      setRefundDetailsBank({
        ...refundDetailsBank,
        paymentMode: refundDetailsBank?.paymentMode || paymentModes[0]?.gatewayName,
        [name]: newValue,
      });
    }
  };

  const agreementSelectionhandler = async (agreement: any) => {
    setSelectedItemForValueTransfer(() => []);
    apiData.valueTransferInfo = {};
    setDocumentsRequired(false);
    setLoaderForPackage(true);
    setAgreementData("");
    setBlobUrl([]);
    setAgreementData(agreement);

    setBillInstructions(
      agreement?.billingInstructions
        ? agreement?.billingInstructions
        : agreement?.instructionsForBilling
    );
    const getPackages = await sponsorsService.getPackagesByAgreementId(
      agreement?.agreementId
    );

    setAgreementPackages(getPackages?.data?.agreement);
    setLoaderForPackage(false);
  };

  const packageSelectionhandler = (context: any) => {
    isCorporateNamesHandler(context);
  };

  const fileHandler = async (event: any, info: any) => {
    const file = event.target.files;
    setLoading(true);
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
    blobUrl.push({
      url: result?.data?.data?.blobUrl,
      documentName: result?.data?.data?.extraInfo?.fileOriginalName,
      documentFor: info?.title,
    });
    setBlobUrl(blobUrl);
    apiData.supportedDocuments = blobUrl;
    setApiSchemaData(apiData);
    setLoading(false);
  };

  const showRefundDetails = async (valueTransferTableData: any) => {
    let totalPackagesAmount = 0;
    let totalVTReqAmount = 0;

    tableItemData?.map((itemData: any) => {
      if (itemData?.valueTransfer === ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED) {
        totalPackagesAmount = totalPackagesAmount + (Number(itemData?.totalAfterDiscount));//- Number(itemData?.sponsorshipAmount)
      }
    });
    valueTransferTableData?.map((VTData: any) => {
      totalVTReqAmount = totalVTReqAmount + (VTData?.totalAfterDiscount);//- VTData?.sponsorshipAmount
    });
    if (
      totalVTReqAmount < totalPackagesAmount && valueTransferTableData?.length > 0
    ) {
      setCollectRefundDetails(true);
    } else {
      setCollectRefundDetails(false);
    }
  };

  const isCorporateNamesHandler = async (skuInclusion: any) => {
    // debugger;
    let isAddingSamePackage = false;
    let itemsAllowedForValueTransfer = 0;

    tableItemData?.map((item: any) => {
      if (
        item.valueTransfer === ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED
      ) {
        itemsAllowedForValueTransfer = itemsAllowedForValueTransfer + 1;
      }
    });
    if (selectedItemForValueTransfer?.length >= itemsAllowedForValueTransfer) {
      setAlertMessage(
        `only ${itemsAllowedForValueTransfer} packages selected for value transfer`
      );
      setAlertMessageStatus(true);
      isAddingSamePackage = true;
      return;
    }

    if (
      tableItemData?.some(
        (items: any) => items?.itemId === skuInclusion?.package?.skuId
      )
    ) {
      setAlertMessage("Package Already Exists In The Order");
      setAlertMessageStatus(true);
      isAddingSamePackage = true;
      return;
    }

    if (selectedItemForValueTransfer?.length) {
      if (
        selectedItemForValueTransfer?.some(
          (selectedItems: any) =>
            selectedItems?.itemId === skuInclusion?.package?.skuId
        )
      ) {
        setAlertMessage("Package Already Added");
        setAlertMessageStatus(true);
        isAddingSamePackage = true;
        return;
      }
    }

    if (isAddingSamePackage) {
      apiData.valueTransferInfo = {};
      setApiSchemaData(apiData);
      setModifiedTableItemData([]);
      return;
    }

    const item = tableItemData?.find(
      (res: any) => res?.itemId === skuInclusion?.packageId
    );
    if (item) {
      setAlertMessage("Item Already Exist..!");
      setAlertMessageStatus(true);
      return;
    }

    let targetFacilityInfo = {
      facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
    };

    let inclusions: any = [];
    let objInclusionsSchema = {};

    let discountApplicableInfo = {
      isDiscountApplicable: skuInclusion?.package?.isDiscountApplicable
        ? skuInclusion?.package?.isDiscountApplicable : false,
      discountType: DiscountType.PERCENTAGE,
      discount: skuInclusion?.package?.discountPercent ? skuInclusion?.package?.discountPercent : 0,
    };

    for (let j = 0; j < skuInclusion?.package?.inclusions?.length; j++) {
      objInclusionsSchema.itemId =
        skuInclusion?.package?.inclusions?.[j]?.skuId;
      objInclusionsSchema.itemName =
        skuInclusion?.package?.inclusions?.[j]?.skuName;
      objInclusionsSchema.itemCode =
        skuInclusion?.package?.inclusions?.[j]?.skuCode;
      (objInclusionsSchema.departmentInfo =
        skuInclusion?.package?.inclusions?.[j]?.departmentInfo),
        (objInclusionsSchema.sampleTypeInfo =
          skuInclusion?.package?.inclusions?.[j]?.sampleTypeInfo);
      objInclusionsSchema.itemDescription =
        skuInclusion?.package?.inclusions?.[j]?.skuDescription;
      objInclusionsSchema.itemType =
        skuInclusion?.package?.inclusions?.[j]?.skuType;
      objInclusionsSchema.serviceType =
        skuInclusion?.package?.inclusions?.[j]?.serviceType;
      objInclusionsSchema.status = LineItemStatus.CREATED;
      (objInclusionsSchema.cancelRequestRaised = false),
        (objInclusionsSchema.statusLog = []);
      objInclusionsSchema.unitPrice =
        skuInclusion?.package?.inclusions?.[j]?.skuPrice;
      objInclusionsSchema.quantity = skuInclusion?.package?.inclusions?.[j]
        ?.quantity
        ? skuInclusion?.package?.inclusions?.[j]?.quantity
        : 1;
      objInclusionsSchema.price =
        skuInclusion?.package?.inclusions?.[j]?.skuPrice * 1;
      objInclusionsSchema.group = {
        groupId: skuInclusion?.package?.inclusions?.[j]?.skuGroup?.skuGroupId,
        groupName:
          skuInclusion?.package?.inclusions?.[j]?.skuGroup?.skuGroupName,
      };
      objInclusionsSchema.subGroup = {
        subGroupId:
          skuInclusion?.package?.inclusions?.[j]?.skuSubGroup?.skuSubGroupId,
        subGroupName:
          skuInclusion?.package?.inclusions?.[j]?.skuSubGroup?.skuSubGroupName,
      };

      (objInclusionsSchema.contrast =
        skuInclusion?.package?.inclusions?.[j]?.contrast),
        (objInclusionsSchema.filmsRequired =
          skuInclusion?.package?.inclusions?.[j]?.filmsRequired),
        (objInclusionsSchema.filmsUsed =
          skuInclusion?.package?.inclusions?.[j]?.filmsUsed),
        (objInclusionsSchema.taxGroupInfo = skuInclusion?.package?.inclusions?.[
          j
        ].taxGroup
          ? skuInclusion?.package?.inclusions?.[j].taxGroup
          : "");
      inclusions.push({ ...objInclusionsSchema });
    }
    // debugger;
    let lineItemsSchema = {
      agreementInfo: selectedAgreement, //apiData?.agreementInfo,
      itemId: skuInclusion?.package?.skuId,
      itemName: skuInclusion?.package?.skuName,
      itemCode: skuInclusion?.package?.skuCode,
      itemDescription: skuInclusion?.package?.skuDescription,
      itemType: skuInclusion?.package?.skuType,
      serviceType: skuInclusion?.package?.serviceType,
      capAppointmentPackageId: skuInclusion?.package?.capAppointmentPackageId,
      sponsorshipInfo: {
        sponsorship: agreementData?.sponsershipPercentage,
      },
      inclusions: inclusions,
      status: LineItemStatus.CREATED,
      cancelRequestRaised: false,
      statusLog: [],
      unitPrice: Number(skuInclusion?.package?.skuPrice),
      quantity: skuInclusion?.quantity ? Number(skuInclusion?.quantity) : 1,
      price: skuInclusion?.quantity
        ? Number(skuInclusion?.quantity) *
        Number(skuInclusion?.package?.skuPrice)
        : Number(skuInclusion?.package?.skuPrice),
      customerToPay: 0,
      group: {
        groupId: skuInclusion?.package?.skuGroup?.skuGroupId,
        groupName: skuInclusion?.package?.skuGroup?.skuGroupName,
      },
      chargeHeadInfo: {
        chargeHeadId: skuInclusion?.package?.chargeHeadInfo?.chargeHeadId,
        chargeHeadName: skuInclusion?.package?.chargeHeadInfo?.chargeHeadName,
      },
      subGroup: {
        subGroupId: skuInclusion?.package?.skuSubGroup?.skuSubGroupId,
        subGroupName: skuInclusion?.package?.skuSubGroup?.skuSubGroupName,
      },
      targetFacilityInfo: targetFacilityInfo,
      netValue:
        Number(skuInclusion?.package?.skuPrice) * (skuInclusion?.package?.quantity ? Number(skuInclusion?.package?.quantity)
          : 1),
      sponsorshipAmount: 0,
      totalAfterDiscount: Number(skuInclusion?.package?.skuPrice) * (skuInclusion?.package?.quantity ? Number(skuInclusion?.package?.quantity)
        : 1),
      taxGroupInfo: {
        taxGroupId: skuInclusion?.package?.taxGroup?.taxGroupId,
        taxGroupName: skuInclusion?.package?.taxGroup?.taxGroupName,
      },
      taxGroup: {},
      taxAmount: 0,
      taxAfterDiscount: 0,
      discountInfo: discountApplicableInfo,
      customerAmount: 0,
      // discountRules: selectedAgreement?.discountPlan?.length === 1 ? selectedAgreement?.discountPlan?.[0]?.discountRules : []
    };

    lineItemsSchema.sponsorshipAmount = (Number(lineItemsSchema?.netValue) *
      Number(agreementData?.sponsershipPercentage)) / 100;
    // debugger;
    const taxGroups = (await iamService.getTaxGroups())?.data?.taxGroups;
    const { taxAmount, taxGroup, taxAfterDiscount } = getTaxAmount(
      lineItemsSchema,
      taxGroups
    );
    // debugger;
    if (taxAmount || taxAfterDiscount) {
      lineItemsSchema.taxAmount = Number(taxAmount.toFixed(2));
      lineItemsSchema.taxAfterDiscount = Number(taxAfterDiscount.toFixed(2));
      lineItemsSchema.totalAmount =
        skuInclusion?.package?.skuPrice *
        (skuInclusion?.package?.skuQuantity
          ? skuInclusion?.package?.skuQuantity
          : 1) +
        taxAmount;
      lineItemsSchema.totalAmount = Number(lineItemsSchema.totalAmount.toFixed(2));
      lineItemsSchema.netValue = lineItemsSchema?.price + taxAmount;
      lineItemsSchema.netValue = Number(
        Number(lineItemsSchema?.netValue).toFixed(2)
      );

      lineItemsSchema.sponsorshipAmount =
        Number(agreementData?.sponsershipPercentage) === 100
          ? Number(lineItemsSchema?.netValue)
          : (Number(lineItemsSchema?.netValue) *
            Number(agreementData?.sponsershipPercentage)) /
          100;
      lineItemsSchema.totalAfterDiscount =
        Number(lineItemsSchema?.totalAfterDiscount) + Number(taxAfterDiscount);
      lineItemsSchema.totalAfterDiscount = Number(
        lineItemsSchema?.totalAfterDiscount.toFixed(2)
      );

      lineItemsSchema.taxGroup = taxGroup;
    }

    lineItemsSchema.sponsorshipAmount = Number(
      (lineItemsSchema?.sponsorshipAmount).toFixed(2)
    );

    lineItemsSchema.customerToPay = Number(
      (
        Number(lineItemsSchema?.netValue) -
        Number(lineItemsSchema?.sponsorshipAmount)
      ).toFixed(2)
    );
    lineItemsSchema.customerAmount = Number(
      (
        Number(lineItemsSchema?.netValue) -
        Number(lineItemsSchema?.sponsorshipAmount)
      ).toFixed(2)
    );

    setModifiedTableItemData([]);

    let allItemsForValueTransfer = [];

    if (apiData?.valueTransferInfo?.lineItems) {
      allItemsForValueTransfer = apiData?.valueTransferInfo.lineItems;
    }

    allItemsForValueTransfer.push(lineItemsSchema);

    if (selectedAgreement?.discountPlans?.length === 1) {
      applyDiscountPlan(discountInfo, allItemsForValueTransfer);
    } else {
      if (apiData?.discountInfo?.planCategory === DiscountApplyingAs.DiscretionaryDiscount) {
        console.log("applying disc disc")
        applyDiscountForDiscretionaryDiscount(discountInfo, allItemsForValueTransfer)
      }
      else if (apiData?.discountInfo?.planCategory != "" && apiData?.discountInfo?.planCategory !== DiscountApplyingAs.DiscretionaryDiscount) {
        applyDiscountPlan(discountInfo, allItemsForValueTransfer)
      }
    }

    // setModifiedTableItemData([...allItemsForValueTransfer]);
    setSelectedItemForValueTransfer(() => allItemsForValueTransfer);
    showRefundDetails(allItemsForValueTransfer);

    const objValueTransfer = {
      lineItems: allItemsForValueTransfer,
    };

    apiData.valueTransferInfo = objValueTransfer;

    setApiSchemaData({ ...apiData });
  };

  const calculateDiscount = async (allItemsForValueTransfer: any) => {
    // debugger;
    allItemsForValueTransfer?.map((objItem: any) => {
      if (objItem?.discountInfo && objItem?.discountInfo?.isDiscountApplicable === true) {
        // debugger;
        objItem.priceAfterDiscount = Number(objItem?.price) * (Number(100 - Number(objItem?.discountInfo?.discount)) / 100);
        objItem.totalAfterDiscount = Number(objItem?.netValue) * (Number(100 - Number(objItem?.discountInfo?.discount)) / 100);
        objItem.sponsorshipAmount = Number(objItem?.sponsorshipAmount) * (Number(100 - Number(objItem?.discountInfo?.discount)) / 100);
        objItem.customerToPay = (Number(objItem?.netValue) * (100 - Number(objItem?.sponsorshipInfo?.sponsorship)) / 100);
        objItem.customerAmount = (Number(objItem?.netValue) * (100 - Number(objItem?.sponsorshipInfo?.sponsorship)) / 100) * (Number(100 - Number(objItem?.discountInfo?.discount)) / 100);
      }
    });
    setModifiedTableItemData([...allItemsForValueTransfer]);
    setSelectedItemForValueTransfer(() => allItemsForValueTransfer);
  }

  const applyDiscountForDiscretionaryDiscount = async (discount: any, lineItems: any) => {

    let tempApiData = { ...apiData };
    const updatedTableItemData = [];
    let registrationFee = 0;
    let tempTotalAfterDiscount = 0

    for (let presentItem of lineItems) {

      if (presentItem.itemType !== Sku_Type.REGISTRATION) {
        setIsSelectedDiscretionaryDisocunt(true);

        if (presentItem?.discountInfo && presentItem?.discountInfo?.isDiscountApplicable === true) {
          presentItem.priceAfterDiscount = Number(presentItem?.priceAfterDiscount) * (Number(100 - Number(presentItem?.discountInfo?.discount)) / 100);
          presentItem.totalAfterDiscount = Number(presentItem?.totalAfterDiscount) * (Number(100 - Number(presentItem?.discountInfo?.discount)) / 100);
          presentItem.sponsorshipAmount = Number(presentItem?.sponsorshipAmount) * (Number(100 - Number(presentItem?.discountInfo?.discount)) / 100);
          presentItem.customerToPay = (Number(presentItem?.customerToPay) * (100 - Number(presentItem?.discountInfo?.discount)) / 100);
          presentItem.customerAmount = (Number(presentItem?.customerAmount) * (100 - Number(presentItem?.discountInfo?.discount)) / 100) * (Number(100 - Number(presentItem?.discountInfo?.discount)) / 100);
        }

        // const getSkuData = await iamService.getSkuDetailsFromSkuIdAndRateCardId(
        //   presentItem?.rateCardInfo?.rateCardId,
        //   presentItem?.itemId
        // );

        // const updatedItem = getSkuData?.data?.ratecardSku;

        // if (
        //   updatedItem?.sku?.isDiscountApplicable &&
        //   updatedItem?.sku?.discountPercent >= 0
        // ) {
        presentItem.discountInfo.discountType = DiscountType.PERCENTAGE;
        presentItem.discountInfo.discount = discount?.discountInfo?.discountValue;
        presentItem.priceAfterDiscount =
          (presentItem.unitPrice * presentItem.quantity) -
          ((presentItem.unitPrice *
            presentItem.quantity *
            discount?.discountInfo?.discountValue) /
            100);
        presentItem.totalAfterDiscount =
          presentItem?.priceAfterDiscount + presentItem?.taxAmount;

        // }

        tempTotalAfterDiscount =
          apiData?.totalAfterDiscount -
          (apiData?.totalAfterDiscount *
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

      }
      else {

        apiData.totalAfterDiscount = apiData?.totalAfterDiscount - (presentItem?.unitPrice * presentItem?.quantity)
        presentItem.discountInfo = presentItem?.isDiscountApplicable === false ? {} : presentItem?.discountInfo;
        registrationFee = Number(presentItem?.unitPrice) * Number(presentItem?.quantity);
        presentItem.priceAfterDiscount = presentItem?.totalAfterDiscount;
      }
      // console.log("lineItems?.length === 1", registrationFee, presentItem?.totalAfterDiscount, lineItems?.length === 1)
      if (lineItems?.length === 1 && presentItem.itemType === Sku_Type.REGISTRATION) {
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
      updatedTableItemData.push({ ...presentItem });
    }
    tempApiData.totalAfterDiscount = tempTotalAfterDiscount + registrationFee;
    apiData.lineItems = updatedTableItemData
    setModifiedTableItemData([...updatedTableItemData]);
    setSelectedItemForValueTransfer(updatedTableItemData);
    setApiSchemaData({ ...tempApiData })
  };


  const getDiscounntValue = (itemData: any, item: any) => {
    // debugger;
    // console.log("updating lineitem disc info acc to rules",itemData, item )
    const sortedDiscountRules = item?.discountRules?.sort(
      (a: any, b: any) => b?.priority - a?.priority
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
      ?.sort((a: any, b: any) => b?.priority - a?.priority);

    if (discObject?.length === 0) {
      return {
        discountType: DiscountType?.PERCENTAGE,
        discountValue: 0,
      };
    }
    for (let j = 0; j < discObject?.length; j++) {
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
      }
      else if (
        discObject?.[j]?.applicableType ===
        DISCOUNT_APPLICABLE_TYPE.SKU_SUB_GROUP &&
        itemData?.subGroup?.subGroupId === discObject?.[j]?.applicableToId
      ) {
        discountValue = discObject?.[j]?.discountValue;
        discountType = discObject?.[j]?.discountType;
        discountRule = discObject?.[j];

        // console.log("item-SkuSubGroup", discObject?.[j]);
      }
      else if (
        discObject?.[j]?.applicableType === DISCOUNT_APPLICABLE_TYPE.SKU &&
        itemData?.itemId === discObject?.[j]?.applicableToId
      ) {
        discountValue = discObject?.[j]?.discountValue;
        discountType = discObject?.[j]?.discountType;
        discountRule = discObject?.[j];

        // console.log("item-SKU", discObject?.[j]);
      }
      if (discObject?.length === j + 1) {
        // console.log(discountType, discountValue, discountRule, "adding item to open order with disc.")
        return {
          discountType: discountType,
          discountValue: discountValue,
          discountRule: discObject?.[j]
        };
      }
    }
  };

  const applyDiscountPlan = async (discountPlanInfo: any, lineItems: any) => {
    // debugger;
    console.log(discountPlanInfo, lineItems, selectedAgreement, "input data while applying disc plan");
    let tempTableItemData = [...lineItems];
    setModifiedTableItemData([...lineItems]);
    setSelectedItemForValueTransfer(lineItems);
    if (discountPlanInfo?.planId !== undefined && discountPlanInfo?.planId !== "" && discountPlanInfo?.planCategory !== DiscountApplyingAs?.DiscretionaryDiscount && discountPlanInfo?.planCategory !== "") {
      for (const lineItem of tempTableItemData) {
        if (lineItem?.discountInfo?.isDiscountApplicable === true) {
          const { discountType, discountValue, discountRule }: any = await getDiscounntValue(
            lineItem,
            discountInfo
          );

          lineItem.discountInfo.discountType = discountType
            ? discountType
            : DiscountType?.PERCENTAGE;
          lineItem.discountInfo.discount = discountValue ? discountValue : 0;
          lineItem.discountInfo.discountRule = discountRule
        }
      }
      let appliedDiscountRuleCount = 0
      tempTableItemData.forEach((item: any) => {
        item?.discountInfo?.discountRule ? appliedDiscountRuleCount = appliedDiscountRuleCount + 1 : appliedDiscountRuleCount = appliedDiscountRuleCount
      })


      if (appliedDiscountRuleCount) {
        let priceOfItemLessThanDiscount = false;
        tempTableItemData?.map((res) => {
          if (res?.discountInfo?.isDiscountApplicable) {
            if (res?.discountInfo?.discountType === DiscountType.PERCENTAGE) {
              res.priceAfterDiscount =
                (res?.unitPrice * res?.quantity) -
                ((res?.unitPrice * res?.quantity) * res?.discountInfo?.discount) /
                100;
              res.priceAfterDiscount = returnNumberInDecimal(
                res?.priceAfterDiscount
              );
            } else if (res?.discountInfo?.discountType === DiscountType.RUPEE) {
              let tempPriceAfterDiscount =
                (res?.unitPrice * res?.quantity) - res?.discountInfo?.discount;

              if (tempPriceAfterDiscount < 0) {
                itemsFromRateCard?.map((rateCardItem: any) => {
                  if (
                    rateCardItem?.sku?.skuId == res.itemId &&
                    rateCardItem?.rateCardId == res?.rateCardInfo?.rateCardId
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
                      : rateCardItem?.sku?.skuPrice;
                    res.priceAfterDiscount = returnNumberInDecimal(res?.priceAfterDiscount)
                    // res.totalAfterDisocunt = returnNumberInDecimal(res?.priceAfterDiscount)
                  }
                });
                priceOfItemLessThanDiscount = true;
              } else {
                priceOfItemLessThanDiscount = false;
              }
            }
          }
        });

        if (!priceOfItemLessThanDiscount) {
          let tempDiscInfo: any = {
            planId: discountPlanInfo?.planId,
            planCategory: discountPlanInfo?.planCategory,
            planName: discountPlanInfo?.planName,
            isApprovalRequired: discountPlanInfo?.isApprovalRequired,
            isDocumentsRequired: discountPlanInfo?.isDocumentsRequired,
            discountRules: discountPlanInfo?.discountRules,
          };
          if (discountPlanInfo?.isApprovalRequired === true) {
            tempDiscInfo.discountStatus = DiscountStatus.pending;
          } else {
            tempDiscInfo.discountStatus = DiscountStatus.canProceed;
          }
          apiData.discountInfo = tempDiscInfo
          // console.log("tempTableItemData999", tempTableItemData, apiSchemaData)
          setModifiedTableItemData([...tempTableItemData]);
          setSelectedItemForValueTransfer(tempTableItemData);
          setApiSchemaData(() => apiData);
        }
        else if (priceOfItemLessThanDiscount) {
          setAlertMessageForDisocunt(
            "Discount not applicable for items which has less price than discount"
          );
          setAlertMessageStatusForDisocunt(true);
          // setDiscountInfo({ ...{} });
        }
        setApiSchemaData({ ...apiData });
      }
      else {
        // setDiscountInfo({})
        // apiData.discountInfo = {}
        // setApiSchemaData({ ...apiData })
        setAlertMessageForDisocunt("disocunt plan is not applicable to any of the items")
        setAlertMessageStatusForDisocunt(true);

      }
    }
    else if (discountPlanInfo?.planCategory !== DiscountApplyingAs?.DiscretionaryDiscount) {
      applyDiscountForDiscretionaryDiscount(discountPlanInfo, tempTableItemData);
    }
    calculateDiscount(tempTableItemData);
  }
  const showSlider = (e) => {
    setShow(true);
  };
  const deleteDocs = async (uploadedFile: any) => {
    // alert('hi');

    for (let i = 0; i < blobUrl?.length; i++) {
      if (blobUrl?.[i]?.documentFor === uploadedFile?.documentFor) {
        blobUrl?.splice(i, 1);
        break;
      }
    }
    // let newBlobUrl = blobUrl?.filter(
    //   (value: any) => value.url !== uploadedFile.url
    // );
    setBlobUrl([...blobUrl]);
    // console.log("apiSchemaaa333", blobUrl, apiData, uploadedFile);
    apiData.supportedDocuments = blobUrl;
  };

  function handlePaymentModeChange(e: any): void {
    let val: string = e.target.value;
    let selectedVal = paymentModes.find(
      (item: any) => item?.gatewayName === val
    );
    setSelectedPaymentMode(selectedVal);
    getBankDetails(e);
  }

  return (
    <>
      <div className="w-full py-6">
        <div className="grid grid-cols-4 gap-4 mb-4">
          <div className="col-span-1 text-lg w-16 pl-4">Agreement</div>
          <div className="col-span-3 sm:grid sm:grid-cols-5 sm:gap-5 sm:items-center -mt-3 -ml-20">
            <label
              htmlFor="country"
              className="col-span-1 block text-sm font-medium text-gray-700 sm:mt-px sm:pt-2"
            >
              Agreement Name:
            </label>
            <div className="sm:col-span-3 items-center text-sm text-gray-500 w-4/5 pt-4 text-left font-bold ">
              {apiData?.agreementInfo?.agreementName}
            </div>

            {selectedAgreement ? (
              <div className="col-span-1 w-40 -mt-1 -ml-10">
                <button
                  onClick={(e) => showSlider(e)}
                  className="underline text-blue-800 mr-1 cursor-pointer"
                >
                  Agreement Details
                </button>
              </div>
            ) : null}
          </div>

          {billInstructions?.length > 0 ? (
            <div className="py-4 col-start-2 col-span-3">
              <div className="sm:flex space-between sm:items-start bg-background p-4 rounded-lg">
                <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-primary-100 sm:mx-0 sm:h-10 sm:w-10">
                  <InformationCircleIcon
                    className="h-6 w-6 text-primary-900"
                    aria-hidden="true"
                  />
                </div>
                <div
                  as="h3"
                  className="text-lg font-medium leading-6 text-gray-900"
                >
                  Instructions for Billing
                </div>
                <div className="px-4 sm:px-6 lg:px-8">
                  <div className="sm:flex sm:items-center"></div>
                  <div className="mt-8 flex flex-col">
                    <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
                      <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
                        <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                          <table className="min-w-full divide-y divide-gray-300">
                            <tbody className="divide-y divide-gray-200 bg-white">
                              {billInstructions.map((docsInfo: any) => (
                                <tr key={docsInfo?.name}>
                                  <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                                    {docsInfo?.title}
                                    {docsInfo?.isDocumentRequired === true ? (
                                      <span>*</span>
                                    ) : null}
                                  </td>
                                  <td className="w-4 px-3 py-4 text-sm text-gray-500">
                                    {apiData?.supportedDocuments?.length
                                      ? apiData?.supportedDocuments?.map(
                                        (uploadedFile: any) => {
                                          if (
                                            uploadedFile?.documentFor ===
                                            docsInfo?.title
                                          ) {
                                            return (
                                              <div className="flex">
                                                <PaperClipIcon
                                                  className="flex-shrink-0 h-5 w-5 text-gray-400 mr-1"
                                                  aria-hidden="true"
                                                />
                                                <a
                                                  target="_blank"
                                                  href={uploadedFile?.url}
                                                >
                                                  <p className="text-ellipsis overflow-hidden">
                                                    {
                                                      uploadedFile?.documentName
                                                    }
                                                  </p>
                                                </a>
                                                <button
                                                  onClick={(e) =>
                                                    deleteDocs(uploadedFile)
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
                                            );
                                          }
                                        }
                                      )
                                      : null}
                                  </td>
                                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500"></td>
                                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                    <label className="mt-3 inline-flex w-full justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-base font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:mt-0 sm:w-auto sm:text-sm">
                                      <svg
                                        className="w-6 h-6"
                                        fill="currentColor"
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 20 20"
                                      >
                                        <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z" />
                                      </svg>
                                      <span className="px-3 text-sm">
                                        Supporting Documents
                                      </span>
                                      <input
                                        type="file"
                                        className="hidden"
                                        defaultFile={blobUrl}
                                        onChange={(e) =>
                                          fileHandler(e, docsInfo)
                                        }
                                      />
                                    </label>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {loading ? (
                <div className="mb-8 ml-4">
                  <Loader />
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
        {selectedAgreement?.agreementId ? (
          <>
            {loaderForPackage ? <Loader /> : null}
            <div className="border-t p-4 grid grid-cols-5 mb-2">

              <div className="col-span-1 text-lg w-40 mt-2">Sponsor Package</div>

              <div className="col-span-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:items-left ">

                <div className="sm:col-span-3 items-center text-sm text-gray-900 ml-7 w-full">
                  <MedexCombobox
                    array={agreementPackages}
                    idKey="packageId"
                    nameKey="package.skuName"
                    onSelect={packageSelectionhandler}
                  />
                </div>
              </div>

            </div>
            {
              selectedAgreement?.isRetailBillApplied === true ?
                <div className="border-t p-2 grid grid-cols-5 mb-2">

                  <div className="col-span-1 text-lg w-40 mt-2">Retail Package</div>

                  <div className="col-span-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:items-left ">

                    <div className="sm:col-span-3 items-center text-sm text-gray-900 ml-7 w-full">
                      <form onSubmit={(e) => callingRateCardsAndSkuList(e, searchKey)}>
                        <input
                          type="text" placeholder="Search by items..."
                          className="w-full rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm capitalize"
                          onChange={(e: any) => saerchingSkuFromSearchBar(e)}
                          onKeyDown={(e: any) => onSearchItemKeyDownFunction(e)}
                          value={searchKey}
                          autoComplete="off"
                          id="searchBox"
                        />
                      </form>
                      {loading ? <Loader loading={loading} /> : null}
                      {subFilterData?.length && searchKey?.length > 0 ?
                        <div id="divScroller" ref={divRef} style={{ height: 150, wordWrap: 'break-word' }} className="absolute break-words z-10 inset-30 m-auto overflow-y-scroll w-96" >
                          <InfiniteScroll
                            dataLength={subFilterData?.length}
                            next={fetchMore}
                            hasMore={true}
                            endMessage={subFilterData?.length === filterData?.length ? <p style={{ textAlign: "center" }}>
                              <b>Yay! You have seen it all</b>
                            </p> : null}
                            loader={
                              <h4 className="text-black bg-slate-50">
                                {subFilterData?.length >= filterData?.length ? <p style={{ textAlign: "center" }}>
                                  <b>Yay! You have seen it all</b>
                                </p> : <p className="color: #9b2c2c;">Loading... more</p>}
                              </h4>
                            }
                            scrollableTarget="divScroller"
                          >
                            <table className="table  is-striped is-bordered is-full rounded-md  w-96 mt-2 " >
                              <thead>
                              </thead>
                              <tbody ref={listRef} className="border-gray-300 bg-slate-50 rounded-md shadow-2xl">
                                {subFilterData?.map((user: any, index: any) => (
                                  <tr id={index} key={index} onClick={() => addItemToItemList(user)}
                                    className={cursor === index ? "py-8 p-4 w-full sm:text-sm font-semibold hover:bg-indigo-500 cursor-pointer text-gray-900 hover:text-white hover:border-indigo-500  active bg-indigo-500 border-indigo-50 text-white" : "py-8 p-4 w-full sm:text-sm font-semibold hover:bg-indigo-500 cursor-pointer text-gray-900 hover:text-white hover:border-indigo-500 "}
                                  >
                                    <td className="pb-2 ml-4 pl-4 ">
                                      <div >
                                        <p >
                                          {user?.sku?.skuName ? user?.sku?.skuName : user?.skuName}
                                        </p>
                                        <p>
                                          {user?.rateCardName ? user?.rateCardName : null}
                                        </p>
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </InfiniteScroll>
                        </div>
                        : null

                      }
                    </div>
                  </div>

                </div>
                : null
            }
          </>

        ) : null}

        {
          <ValueTransferItemList
            apiData={apiData}
            setApiData={setApiSchemaData}
            itemData={selectedItemForValueTransfer}
            setItemData={setSelectedItemForValueTransfer}
            showRefundDetails={showRefundDetails}
          />
        }
        {collectRefundDetails ? (
          <div className="mt-4">
            <div className="text-left px-5">
              <label className="text-sm">
                Refund Mode <span className="text-red-600 pr-2">*</span>
              </label>
              <select
                id="refundMode"
                name="refundMode"
                value={refundDetailsBank?.refundMode}
                onChange={(e) => getBankDetails(e)}
              >
                <option value=""> Select </option>
                <option value="refundable">Refundable</option>
                <option value="nonRefundable">Non-Refundable</option>
              </select>
            </div>
            {(refundDetailsBank?.refundMode === "refundable" && showPaymentMode) ? (
              <div className="flex flex-col gap-1">
                <label htmlFor="paymentMode">
                  Payment Mode <span className="text-red-500">*</span>
                </label>
                <select
                  onChange={(e: any) => handlePaymentModeChange(e)}
                  value={selectedPaymentMode?.gatewayName || "neft"}
                  name="paymentMode"
                  placeholder="Select Payment Mode"
                  className="w-full p-2 border rounded-md"
                  id="paymentMode"
                >
                  <option value="">Select Payment Mode</option>
                  {paymentModes.map((item: any) => (
                    <option
                      key={`${item?.gatewayName}`}
                      value={item?.gatewayName}
                    >
                      {snakeToCamelWithSpaces(item?.gatewayName)}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div></div>
            )}
            <Message
              ApiData={apiData}
              refundDetailsBank={refundDetailsBank}
              setRefundDetailsBank={setRefundDetailsBank}
              getBankDetails={getBankDetails}
            />
          </div>
        ) : null}

        <AgreementSlider
          apiData={apiData}
          show={show}
          setShow={setShow}
          agreementData={selectedAgreement}
        />
      </div>
      <div>
        <AlertMesseages
          open={alertMessageStatus}
          setOpen={setAlertMessageStatus}
          message={alertMessage}
        />
      </div>
    </>
  );
};
export default ValueTransferBillInfo;
