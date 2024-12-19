import { useState, useEffect } from "react";
import { CheckIcon, SelectorIcon } from "@heroicons/react/solid";
import { Combobox } from "@headlessui/react";
import skuservice from "../../services/sku.service";
import Slider from "./slider";
import { debounceTime, filter, retry, Subject } from "rxjs";
import Fuse from "fuse.js";
import { useAppSelector } from "../../redux/hooks";
import { DISCOUNT_APPLICABLE_TYPE, DiscountApplyingAs, DiscountStatus, DiscountType, LineItemStatus, MedexOrderStatus, MedexOrderType, OrderType } from "../../models/MedexOrder";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import ratecardService from "../../services/ratecards.service";
import ordersService from "../../services/orders.service";
import VisitDetails from "./VisitDetails";
import SelectVisit from "./SelectVisit";
import ConsultationForm from "./ConsultationForm";
import SelectedDoctotVisitDetailPopUp from "./SelectedDoctorVisitDetailPopUp";
import AlertMesseages from "./AlertMesseages";
import loggedInUser from "../../redux/slices/loggedInUser";
import { Sku_Type } from "../../models/MedexSku";
import scmService from "../../services/scm.service";
import { returnNumberInDecimal } from "./ReUsableFunctions";

function classNames(...classes: (string | boolean)[]) {
  return classes.filter(Boolean).join(" ");
}

export class SearchItemFrom {
  static SKU = "sku";
  static RATE_CARD = "ratecard";
}

/**
 *
 *
 * searchFrom - SKUs, Rate Cards
 * rateCardId -
 *
 *
 * selectedSku
 * @param apiData
 * @param setApiSchemaData
 * @param tableItemData
 * @param setTableItemData
 * @constructor
 */

const BillAddDoctors = ({
  searchItemFrom,
  rateCardId,
  consultationData,
  setConsultationData,
  // onItemSelected,
  orderType,
  setOpen,
  open,
  ApiData,
  tableItemData,
  itemsFromRateCard,
  setItemsFromRateCard,
  setTableItemData,
  setApiData,
  setDiscountInfo,
  discountInfo,
  selectedAgreement,
  setIsSelectedDiscretionaryDisocunt
}: any) => {
  const [allRateCardForFilter, setAllRateCardForFilter] = useState([]);
  const [show, setShow] = useState(false);
  const [itemsOfAllRateCards, setItemsOfAllRateCards] = useState([]);
  const [selectedItem, setSelectedItem] = useState();
  const [viewAllItems, setViewAllItems] = useState<any[]>([]);
  const [selectedDoctorDetails, setSelectedDoctorDetails] = useState<any>();
  const [getDocsFromSearch, setGetDocsFromSearch] = useState([]);
  const [allDocsFromConsultation, setAllDocsFromConsultation] = useState([]);
  const [rateCardIdsForDoctors, setRateCardIdsForDoctors] = useState();
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [query, setQuery] = useState("");
  const [specialityName, setSpecialityName] = useState("");
  const [activeDoctorTariffPlan, setActiveDoctorTariffPlan] = useState([]);
  const [visitData, setVisitData] = useState({});
  const [openSelectDoctorPopUp, setOpenSelectDoctorPopUp] = useState(false)
  const [alertMessage, setAlertMessage] = useState("");
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [openVisit, setOpenVisit] = useState(false);
  const [alertMessageForDiscount, setAlertMessageForDisocunt] = useState('');
  const [alertMessageStatusForDisocunt, setAlertMessageStatusForDisocunt] =
    useState(false);
    const [checkOutButtonDisbale, setCheckOutButtonDisbale] = useState(false);
    const [shown, setShown] = useState(false);
    const [titleDataValue, setTitleDatavalue] = useState("");
    const [parameters, setParameters] = useState<any>([]);
    const [attachmentInfo, setAttachementInfo] = useState<any>([]);
    const [loading, setLoading] = useState(false);
    const [onlyRegFeeIsPresent, setOnlyRegFeeIsPresent] = useState(false);
  let getScopes: any = [];

  getScopes = useAppSelector(
    (state: any) => state?.preferences
  );
  useEffect(() => {
    setSelectedDoctorDetails("");
    getConsultationRateCards();
  }, [getScopes?.length,selectedAgreement?.cntRateCards,ApiData?.agreementInfo?.cntRateCards]);

  const getConsultationRateCards = async () => {
    let passingRateCards: any;

    if (ApiData?.orderType === OrderType?.CORPORATE_AGREEMENT) {

      console.log(selectedAgreement, "selectedAgreementselectedAgreementselectedAgreement");
      const objCntRateCards = selectedAgreement?.cntRateCards ? [...selectedAgreement?.cntRateCards] : ApiData?.agreementInfo?.cntRateCards;
      if (objCntRateCards?.length > 0) {
        objCntRateCards?.map((id: any) => {
          passingRateCards = id?.doctorRateCardId
            ? passingRateCards?.length
              ? passingRateCards + "," + id?.doctorRateCardId
              : id?.doctorRateCardId
            : passingRateCards?.length
              ? passingRateCards + "," + id?.rateCardId
              : id?.rateCardId;
        })
      }
    }
    else {
      if (getScopes?.length > 0) {
        const scopesFromPreference = getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.CONSULTATION_RATE_CARDS);
        scopesFromPreference?.[0]?.preferenceInfo?.rateCards?.map((id: any) => {
          passingRateCards = id?.doctorRateCardId
            ? passingRateCards?.length
              ? passingRateCards + "," + id?.doctorRateCardId
              : id?.doctorRateCardId
            : passingRateCards?.length
              ? passingRateCards + "," + id?.rateCardId
              : id?.rateCardId;
        });
      }
    }
    const doctorFromIam = await ratecardService.getDoctorsFromRatecardByText(
      passingRateCards,
      "",
      consultationData?.sku
        ? consultationData?.sku?.serviceType
        : consultationData?.itemInfo?.serviceType
    );
    setGetDocsFromSearch(doctorFromIam?.data?.ratecards?.sort((a: any, b: any) => a?.doctorTariffs?.doctorName?.localeCompare(b?.doctorTariffs?.doctorName)));
    setAllDocsFromConsultation(doctorFromIam?.data?.ratecards);
    setRateCardIdsForDoctors(passingRateCards);
  };

  const filterDoctor = async (e: any) => {
    e.preventDefault();
    setSelectedDoctor(e.target.value);
    let tempDoctorList = activeDoctorTariffPlan;

    const doctorFromIam = await ratecardService.getDoctorsFromRatecardByText(
      rateCardIdsForDoctors,
      e.target.value
    );

    setGetDocsFromSearch(() => doctorFromIam?.data?.ratecards?.sort((a: any, b: any) => a?.doctorTariffs?.doctorName?.localeCompare(b?.doctorTariffs?.doctorName)));
    // setGetDocsFromSearch(doctorFromIam?.data?.ratecards);
  };
  //   const addDoctorDetails = (item: any, getDocsFromSearch: any) => {
  // console.log(item,"itemememeemmeme")
  //     let bookingAppointmentTwice = false

  //     tableItemData?.map((tableItem: any) => {
  //       if (tableItem.itemId === item?.doctorId && tableItem?.careProviderInfo?.specialityInfo?.specialityId === item?.specialityInfo?.specialityId) {
  //         bookingAppointmentTwice = true
  //       }
  //     })

  //     if (bookingAppointmentTwice) {
  //       setQuery('')
  //       setAlertMessage('cannot book same appointment twice with same doctor')
  //       setAlertMessageStatus(true)
  //       return;
  //     }

  //     item.rateCardId = getDocsFromSearch?.[0]?.doctorRateCardId;
  //     item.rateCardName = getDocsFromSearch?.[0]?.doctorRateCardName;

  //     allDocsFromConsultation?.map((doc: any) => {
  //       doc?.doctorTariffs?.map((docId: any) => {
  //         if (docId?.doctorId === item?.doctorId) {
  //           item.rateCardId = getDocsFromSearch?.doctorRateCardId;
  //           item.rateCardName = getDocsFromSearch?.doctorRateCardName;
  //           item.serviceType = doc?.serviceType;
  //           item.skuType = docId?.speciality
  //             ? docId?.speciality
  //             : docId?.specialityInfo?.specialityName;
  //         }
  //       });
  //     });


  //     setSpecialityName(
  //       item?.speciality ? item?.speciality : item?.specialityInfo?.specialityName
  //     );
  //     setSelectedDoctorDetails(item);
  //     setQuery('')
  //     checkVisitType(item);
  //     setOpenSelectDoctorPopUp(true)
  //   };

  const addDoctorDetails = ({ item, doctorRateCardId }: any, getDocsFromSearch: any) => {
    // console.log('item-1', item, doctorRateCardId, getDocsFromSearch)
    let bookingAppointmentTwice = false;
    tableItemData?.map((tableItem: any) => {
      if (tableItem.itemId === item?.doctorId && tableItem?.careProviderInfo?.specialityInfo?.specialityId === item?.specialityInfo?.specialityId) {
        bookingAppointmentTwice = true
      }
    });

    if (bookingAppointmentTwice) {
      setQuery('')
      setAlertMessage('cannot book same appointment twice with same doctor')
      setAlertMessageStatus(true)
      return;
    }

    getDocsFromSearch?.map((doc: any) => {
      if (doc.doctorRateCardId === doctorRateCardId) {
        item.rateCardId = doc.doctorRateCardId;
        item.rateCardName = doc?.doctorRateCardName;

        let objDocTariffs = doc?.doctorTariffs?.filter((docId: any) => docId?.doctorId === item?.doctorId);

        if (objDocTariffs?.length > 0) {
          item.serviceType = objDocTariffs?.[0]?.serviceType;
          item.skuType = objDocTariffs?.[0]?.speciality
            ? objDocTariffs?.[0]?.speciality
            : objDocTariffs?.[0]?.specialityInfo?.specialityName;
        }
      }
    });
    setSpecialityName(
      item?.speciality ? item?.speciality : item?.specialityInfo?.specialityName
    );

    setSelectedDoctorDetails({ ...item });
    setQuery('')
    checkVisitType(item);
    setOpenSelectDoctorPopUp(true)
  };

  const checkVisitType = async (selectedDoc: any) => {
    const visitData = await ordersService.getVisitType(
      ApiData?.customerInfo?.appUserDisplayId,
      ApiData?.clientId,
      selectedDoc?.doctorId,
      selectedDoc?.numberOfReviewDays,
      selectedDoc?.numberOfReviewsAllowed
    );
    setVisitData(visitData?.data?.visitData);
    if (selectedAgreement?.discountPlans?.length === 1) {
      const planInfo = await iamService.getDiscountPlanInfo(
        selectedAgreement?.discountPlans?.[0]?.planId
      );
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
      tempDiscountInfo.isApprovalRequired =
        planInfo?.data?.discountPlan?.isApprovalRequired;
      tempDiscountInfo.isDocumentsRequired =
        planInfo?.data?.discountPlan?.isDocumentsRequired;
      tempDiscountInfo.planCategory = planInfo?.data?.discountPlan?.planType;
      tempDiscountInfo.planId = planInfo?.data?.discountPlan?.planId;
      tempDiscountInfo.planName = planInfo?.data?.discountPlan?.planName;

      if (tempDiscountInfo?.isApprovalRequired === true) {
        tempDiscountInfo.discountStatus = DiscountStatus.pending;
      } else {
        tempDiscountInfo.discountStatus = DiscountStatus.canProceed;
      }

      setApiData((apiData:any) => ({ ...apiData, discountInfo: tempDiscountInfo }));
      
      setDiscountInfo({ ...planInfo?.data?.discountPlan });
    }
  };


  const onItemSelected = async (items: any) => {
    setCheckOutButtonDisbale(() => true)
    setShown(() => false);
    let serviceValidate = false;
    if (items?.sku?.skuType === Sku_Type?.PACKAGE || items?.sku?.skuType === Sku_Type?.PROHEALTH_PACKAGE) {

      if (items?.sku?.inclusions?.some((objItems: any) => objItems?.skuType === Sku_Type?.CONSULTATION && (!objItems?.serviceType || objItems?.serviceType === '' || objItems?.serviceType === undefined || objItems?.serviceType === null))) {
        serviceValidate = true;
      }
    }
    else if (items?.skuType === Sku_Type?.CONSULTATION && (!items?.serviceType || items?.serviceType === '' || items?.serviceType === undefined || items?.serviceType === null)) {
      serviceValidate = true;
    }
    if (serviceValidate === true) {
      setTitleDatavalue('Please configure the service type to consultation');
      setOpen(true);
      return;
    }
    console.log(ApiData, "onItemSelectedonItemSelectedonItemSelected");

    //#region 

    items.skuPrice = 0;
    let getSkuData: any;
    if (items?.sku?.skuId !== null && items?.sku?.skuId !== undefined) {
      getSkuData = await iamService.getSkuDetailsFromSkuIdAndRateCardId(
        items.rateCardId,
        items?.sku?.skuId
      );
      items.sku = getSkuData?.data?.ratecardSku?.sku;
    }
    let itemStatus: boolean = false;
    let compareId: any;

    let discountApplicableInfo = {
      isDiscountApplicable: items?.sku?.isDiscountApplicable
        ? items?.sku?.isDiscountApplicable
        : items?.isDiscountApplicable ? items?.isDiscountApplicable : false,
      discountType: DiscountType.PERCENTAGE,
      discount: items?.sku?.discountPercent ? items?.sku?.discountPercent : 0,
    };

    itemStatus = tableItemData?.some((obj: any) => obj?.itemId === items?.sku?.skuId && obj?.rateCardInfo?.rateCardId === items?.rateCardId);

    if (!itemStatus) {
      if (items?.sku?.parameters?.length > 0) {
        items?.sku?.parameters?.map((params: any) => {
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

      if (items?.sku?.attachments?.length > 0) {
        items?.sku?.attachments?.map((params: any) => {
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
          : items?.sku?.skuGroup?.skuGroupId,
        groupName: items?.skuGroup?.skuGroupName
          ? items?.skuGroup?.skuGroupName
          : items?.sku?.skuGroup?.skuGroupName
            ? items?.sku?.skuGroup?.skuGroupName
            : "Consultation",
        sacNumber: items?.sku?.skuGroup?.sacNumber,
      };

      const subGroup = {
        subGroupId: items?.skuSubGroup?.skuSubGroupId
          ? items?.skuSubGroup?.skuSubGroupId
          : items?.sku?.skuSubGroup?.skuSubGroupId,
        subGroupName: items?.skuSubGroup?.skuSubGroupName
          ? items?.skuSubGroup?.skuSubGroupName
          : items?.sku?.skuSubGroup?.skuSubGroupName
            ? items?.sku?.skuSubGroup?.skuSubGroupName
            : items?.speciality,
      };

      if (!ApiData?.discountInfo?.planId) {
      }
      const targetFacilityInfo = items?.targetFacilityInfo?.facilityId
        ? items?.targetFacilityInfo
        : {
          facilityId: ApiData?.facilityInfo?.facilityId,
          facilityName:
          ApiData?.facilityInfo?.facilityName,
        };
      const chargeHeadInfo = {
        chargeHeadId: items?.sku?.chargeHeadInfo?.chargeHeadId ? items?.sku?.chargeHeadInfo?.chargeHeadId : items?.chargeHeadInfo?.chargeHeadId,
        chargeHeadName: items?.sku?.chargeHeadInfo?.chargeHeadName ? items?.sku?.chargeHeadInfo?.chargeHeadName : items?.chargeHeadInfo?.chargeHeadName,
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
        isIncrementAllowed: items?.isIncrementAllowed
          ? items?.isIncrementAllowed
          : items?.sku?.isIncrementAllowed,
        isDecrementAllowed: items?.isDecrementAllowed
          ? items?.isDecrementAllowed
          : items?.sku?.isDecrementAllowed,
        consumptionItems: items?.sku?.consumptionItems,
        itemDescription: items?.skuDescription
          ? items?.skuDescription
          : items?.sku?.skuDescription,
        itemType: items?.sku?.skuType ? items?.sku?.skuType : items?.skuType,
        serviceType: items?.sku?.serviceType
          ? items?.sku?.serviceType
          : items?.serviceType,
        chargeHeadInfo: chargeHeadInfo,
        sampleTypeInfo: {
          sampleTypeId: items?.sku?.sampleTypeInfo?.sampleTypeId
            ? items?.sku?.sampleTypeInfo?.sampleTypeId
            : items?.sampleTypeInfo?.sampleTypeId,
          sampleTypeName: items?.sku?.sampleTypeInfo?.sampleTypeName
            ? items?.sku?.sampleTypeInfo?.sampleTypeName
            : items?.sampleTypeInfo?.sampleTypeName,
        },
        departmentInfo: {
          departmentId: items?.sku?.departmentInfo?.departmentId
            ? items?.sku?.departmentInfo?.departmentId
            : items?.departmentInfo?.departmentId,
          departmentName: items?.sku?.departmentInfo?.departmentName
            ? items?.sku?.departmentInfo?.departmentName
            : items?.departmentInfo?.departmentName,
        },
        contrast: items?.sku?.contrast,
        requiredFilms: items?.sku?.requiredFilms,
        suggestedScmItems: items?.sku?.suggestedScmItems,
        filmsUsed: items?.sku?.filmsUsed,
        isHomeCollectionApplicable: items?.sku?.isHomeCollectionApplicable,
        isConsentRequired: items?.sku?.isConsentRequired,
        isCombinedTest: items?.sku?.isCombinedTest,
        careProviderInfo: careProviderInfo,
        status: LineItemStatus.CREATED,
        cancelRequestRaised: false,
        parameters: parameters,
        attachments: attachmentInfo,
        inclusions: items?.sku?.inclusions
          ? items?.sku?.inclusions
          : items?.inclusions
            ? items?.inclusions
            : [],

        unitPrice:
          items?.sku?.skuPrice ||
            (items?.newVisitTariff &&
              ApiData?.orderType !== MedexOrderType.CUSTOM &&
              items?.visitCharge &&
              ApiData?.orderType !== MedexOrderType.CUSTOM)
            ? items?.sku?.skuPrice
              ? items?.sku?.skuPrice
              : items?.visitCharge
            : items?.skuPrice,
        quantity: items?.skuQuantity ? items?.sku?.itemQuantity : 1,
        price:
          items?.skuPrice * (items?.quantity ? items?.quantity : 1)
            ? items?.skuPrice * (items?.quantity ? items?.quantity : 1)
            : items?.sku?.skuPrice
              ? items?.sku?.skuPrice *
              (items?.sku?.quantity ? items?.sku?.quantity : 1)
              : items?.visitCharge * 1
                ? items?.visitCharge * 1
                : items?.skuPrice,
        group: group,
        subGroup: subGroup,
        taxGroupInfo: {
          taxGroupId: items?.sku?.taxGroup?.taxGroupId
            ? items?.sku?.taxGroup?.taxGroupId
            : items?.taxGroup?.taxGroupId,
          taxGroupName: items?.sku?.taxGroup?.taxGroupName
            ? items?.sku?.taxGroup?.taxGroupName
            : items?.taxGroup?.taxGroupName,
        },
        priceAfterDiscount:
          items?.sku?.isDiscountApplicable &&
            items?.sku?.discountPercent &&
            !ApiData?.discountInfo?.planId
            ? items?.sku?.skuPrice * items?.sku?.skuQuantity -
            (items?.sku?.skuPrice *
              items?.sku?.skuQuantity *
              items?.sku?.discountPercent) /
            100
            : items?.sku?.skuPrice
              ? items?.sku?.skuPrice
              : items?.visitCharge,
        discountInfo: discountApplicableInfo,
        targetFacilityInfo: targetFacilityInfo,
        remarks: "",
        isCancelledAfterPostBill: false,
        taxAmount: 0,
        taxAfterDiscount: 0,
        sponsorshipAmount: 0,
        baseUnitPrice:
          items?.sku?.skuPrice ||
            (items?.newVisitTariff &&
              ApiData?.orderType !== MedexOrderType.CUSTOM &&
              items?.visitCharge &&
              ApiData?.orderType !== MedexOrderType.CUSTOM)
            ? items?.sku?.skuPrice
              ? items?.sku?.skuPrice
              : items?.visitCharge
            : items?.skuPrice,
        discountAmount: 0,
        sponsorshipInfo: {
          sponsorship: selectedAgreement?.sponsershipPercentage ? selectedAgreement?.sponsershipPercentage : selectedAgreement?.sponsorshipPercent,
        },
        packageCategory: items?.sku?.packageCategory,
        isZenApplicable: items?.sku?.isZenApplicable
      };
      if (lineItemsSchema.isIncrementAllowed === true) {
        lineItemsSchema.minimumUnitPrice = lineItemsSchema?.unitPrice;
      }
      if (lineItemsSchema.isDecrementAllowed === true) {
        lineItemsSchema.maximumUnitPrice = lineItemsSchema?.unitPrice;
      }
      if (consultationData?.sku?.skuType === Sku_Type.CONSULTATION) {
        lineItemsSchema.itemType = consultationData?.sku?.skuType;
        lineItemsSchema.itemId = consultationData?.sku?.skuId;
        lineItemsSchema.itemName = consultationData?.sku?.skuName;
      }

      selectedAgreement?.rateCards?.map((objRates: any) => {
        if (objRates?.rateCardId === items?.rateCardId && objRates?.appliedType === 'increment') {
          lineItemsSchema.price = Number(lineItemsSchema?.price) + (Number(objRates?.appliedValue) / 100 * Number(lineItemsSchema?.price));
          lineItemsSchema.unitPrice = Number(lineItemsSchema?.unitPrice) + (Number(objRates?.appliedValue) / 100 * Number(lineItemsSchema?.unitPrice));
        }
        else if (objRates?.rateCardId === items?.rateCardId && objRates?.appliedType === 'decrement') {
          lineItemsSchema.price = Number(lineItemsSchema?.price) - (Number(objRates?.appliedValue) / 100 * Number(lineItemsSchema?.price));
          lineItemsSchema.unitPrice = Number(lineItemsSchema?.unitPrice) - (Number(objRates?.appliedValue) / 100 * Number(lineItemsSchema?.unitPrice));
        }
      });

      if (items?.sku?.skuType === Sku_Type.PACKAGE || items?.sku?.skuType === Sku_Type?.PROHEALTH_PACKAGE) {
        let inclusions: any = [];
        for (let j = 0; j < items?.sku?.inclusions?.length; j++) {
          let objInclusionsSchema: any = {};
          objInclusionsSchema.itemDisplayId = items?.sku?.inclusions?.[j]?.skuDisplayId;
          objInclusionsSchema.itemId = items?.sku?.inclusions?.[j]?.skuId;
          objInclusionsSchema.itemName = items?.sku?.inclusions?.[j]?.skuName;
          objInclusionsSchema.itemCode = items?.sku?.inclusions?.[j]?.skuCode;
          objInclusionsSchema.isCombinedTest =
            items?.sku?.inclusions?.[j]?.isCombinedTest;
          objInclusionsSchema.isConsentRequired =
            items?.sku?.inclusions?.[j]?.isConsentRequired;
          objInclusionsSchema.chargeHeadInfo =
            items?.sku?.inclusions?.[j]?.chargeHeadInfo;
          objInclusionsSchema.itemDescription =
            items?.sku?.inclusions?.[j]?.skuDescription;
          objInclusionsSchema.itemType = items?.sku?.inclusions?.[j]?.skuType;
          objInclusionsSchema.status = LineItemStatus.CREATED;
          (objInclusionsSchema.cancelRequestRaised = false),
            (objInclusionsSchema.statusLog = []);
          objInclusionsSchema.unitPrice = items?.sku?.inclusions?.[j]?.skuPrice;
          objInclusionsSchema.quantity = items?.sku?.inclusions?.[j]?.quantity
            ? items?.sku?.inclusions?.[j]?.quantity
            : 1;
          objInclusionsSchema.requiredFilms = items?.sku?.inclusions?.[j]?.requiredFilms,
            objInclusionsSchema.suggestedScmItems = items?.sku?.inclusions?.[j]?.suggestedScmItems,
            objInclusionsSchema.price = items?.sku?.inclusions?.[j]?.skuPrice * 1;
          objInclusionsSchema.group = {
            groupId: items?.sku?.inclusions?.[j]?.skuGroup?.skuGroupId,
            groupName: items?.sku?.inclusions?.[j]?.skuGroup?.skuGroupName,
          };
          objInclusionsSchema.subGroup = {
            subGroupId: items?.sku?.inclusions?.[j]?.skuSubGroup?.skuSubGroupId,
            subGroupName:
              items?.sku?.inclusions?.[j]?.skuSubGroup?.skuSubGroupName,
          };

          objInclusionsSchema.taxGroupInfo = items?.sku?.inclusions?.[j]
            .taxGroup
            ? items?.sku?.inclusions?.[j].taxGroup
            : "";
          (objInclusionsSchema.serviceType = items?.sku?.inclusions?.[j]
            ?.serviceType
            ? items?.sku?.inclusions?.[j]?.serviceType
            : items?.inclusions?.[j].serviceType),
            (objInclusionsSchema.sampleTypeInfo = {
              sampleTypeId: items?.sku?.inclusions?.[j]?.sampleTypeInfo
                ?.sampleTypeId
                ? items?.sku?.inclusions?.[j]?.sampleTypeInfo?.sampleTypeId
                : items?.inclusions?.[j].sampleTypeInfo?.sampleTypeId,
              sampleTypeName: items?.sku?.inclusions?.[j]?.sampleTypeInfo
                ?.sampleTypeName
                ? items?.sku?.inclusions?.[j]?.sampleTypeInfo?.sampleTypeName
                : items?.inclusions?.[j].sampleTypeInfo?.sampleTypeName,
            }),
            (objInclusionsSchema.departmentInfo = {
              departmentId: items?.sku?.inclusions?.[j]?.departmentInfo
                ?.departmentId
                ? items?.sku?.inclusions?.[j]?.departmentInfo?.departmentId
                : items?.inclusions?.[j].departmentInfo?.departmentId,
              departmentName: items?.sku?.inclusions?.[j]?.departmentInfo
                ?.departmentName
                ? items?.sku?.inclusions?.[j]?.departmentInfo?.departmentName
                : items?.inclusions?.[j].departmentInfo?.departmentName,
            }),
            (objInclusionsSchema.taxGroupInfo = items?.sku?.inclusions?.[j]
              .taxGroup
              ? items?.sku?.inclusions?.[j].taxGroup
              : "");
          inclusions.push(objInclusionsSchema);
        }

        lineItemsSchema.inclusions = inclusions;
      }

      setConsultationData({});

      let rateCardInfo = {
        rateCardName: items?.rateCardName,
        rateCardId: items?.rateCardId
      };

      setApiData((apiSchemaData: any) => ({ ...apiSchemaData, rateCardInfo: rateCardInfo }));
      tableItemData.push({ ...lineItemsSchema });
    }

    if (selectedAgreement?.sponsorshipPercent && ApiData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {
      tableItemData?.map((objLineItems: any) => {
        objLineItems.totalAfterDiscount = ((100 - Number(selectedAgreement?.sponsorshipPercent)) * (objLineItems?.unitPrice * objLineItems?.quantity)) / 100;
        objLineItems.priceAfterDiscount = ((100 - Number(selectedAgreement?.sponsorshipPercent)) * (objLineItems?.unitPrice * objLineItems?.quantity)) / 100;
        objLineItems.discountAmount = Number((objLineItems?.unitPrice * objLineItems?.quantity)) - Number(objLineItems.totalAfterDiscount);
        objLineItems.sponsorshipAmount = Number((objLineItems?.unitPrice * objLineItems?.quantity)) * (Number(selectedAgreement?.sponsorshipPercent));
      });
    }

    if (ApiData?.discountInfo?.planCategory === DiscountApplyingAs.DiscretionaryDiscount) {
      console.log("applying disc disc")
      applyDiscountForDiscretionaryDiscount(ApiData?.discountInfo, tableItemData)
    }
    else if (discountInfo?.planId) {
      applyDiscountPlan(discountInfo, tableItemData)
    }
    //#endregion

    setTableItemData([...tableItemData]);
    setLoading(() => false);
    setShown(() => true);
    return tableItemData;
  };

  const applyDiscountForDiscretionaryDiscount = async (discount: any, lineItems: any) => {

    let tempApiData = { ...ApiData };
    const updatedTableItemData = [];
    let registrationFee = 0;
    let tempTotalAfterDiscount = 0

    for (let presentItem of lineItems) {

      if (presentItem.itemType !== Sku_Type.REGISTRATION) {
        setIsSelectedDiscretionaryDisocunt(true);
        const getSkuData = await iamService.getSkuDetailsFromSkuIdAndRateCardId(
          presentItem?.rateCardInfo?.rateCardId,
          presentItem?.itemId
        );

        const updatedItem = getSkuData?.data?.ratecardSku;

        if (
          updatedItem?.sku?.isDiscountApplicable &&
          updatedItem?.sku?.discountPercent >= 0
        ) {
          presentItem.discountInfo.discountType = DiscountType.PERCENTAGE;
          presentItem.discountInfo.discount = updatedItem.sku.discountPercent;
          presentItem.priceAfterDiscount =
            (presentItem.unitPrice * presentItem.quantity) -
            ((presentItem.unitPrice *
              presentItem.quantity *
              updatedItem.sku.discountPercent) /
              100);
          presentItem.totalAfterDiscount =
            presentItem?.priceAfterDiscount + presentItem?.taxAmount;

        }

        tempTotalAfterDiscount =
        ApiData?.totalAfterDiscount -
          (ApiData?.totalAfterDiscount *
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

        ApiData.totalAfterDiscount = ApiData?.totalAfterDiscount - (presentItem?.unitPrice * presentItem?.quantity)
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
    ApiData.lineItems = updatedTableItemData
    setTableItemData([...updatedTableItemData]);
    setApiData({ ...tempApiData })
  };


  const getDiscounntValue = (itemData: any, item: any) => {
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

      } else if (
        discObject?.[j]?.applicableType ===
        DISCOUNT_APPLICABLE_TYPE.SKU_GROUP &&
        itemData?.group?.groupId === discObject?.[j]?.applicableToId
      ) {
        discountValue = discObject?.[j]?.discountValue;
        discountType = discObject?.[j]?.discountType;
        discountRule = discObject?.[j];

      }
      else if (
        discObject?.[j]?.applicableType ===
        DISCOUNT_APPLICABLE_TYPE.SKU_SUB_GROUP &&
        itemData?.subGroup?.subGroupId === discObject?.[j]?.applicableToId
      ) {
        discountValue = discObject?.[j]?.discountValue;
        discountType = discObject?.[j]?.discountType;
        discountRule = discObject?.[j];

      }
      else if (
        discObject?.[j]?.applicableType === DISCOUNT_APPLICABLE_TYPE.SKU &&
        itemData?.itemId === discObject?.[j]?.applicableToId
      ) {
        discountValue = discObject?.[j]?.discountValue;
        discountType = discObject?.[j]?.discountType;
        discountRule = discObject?.[j];

      }
      if (discObject?.length === j + 1) {
       
        return {
          discountType: discountType,
          discountValue: discountValue,
          discountRule: discObject?.[j]
        };
      }
    }
  };

  const applyDiscountPlan = async (discountPlanInfo: any, lineItems: any) => {
    console.log(discountPlanInfo, lineItems, "input data while applying disc plan");
    let tempTableItemData = [...lineItems];
    setTableItemData([...lineItems]);
    if (discountPlanInfo?.planId !== undefined && discountPlanInfo?.planCategory !== DiscountApplyingAs?.DiscretionaryDiscount) {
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
          };
          if (discountPlanInfo?.isApprovalRequired === true) {
            tempDiscInfo.discountStatus = DiscountStatus.pending;
          } else {
            tempDiscInfo.discountStatus = DiscountStatus.canProceed;
          }
          ApiData.discountInfo = tempDiscInfo
          // console.log("tempTableItemData999", tempTableItemData, apiSchemaData)
          setTableItemData([...tempTableItemData]);
          setApiData(ApiData)
        }
        else if (priceOfItemLessThanDiscount) {
          setAlertMessageForDisocunt(
            "Discount not applicable for items which has less price than discount"
          );
          setAlertMessageStatusForDisocunt(true);
          setDiscountInfo({ ...{} });
        }
        setApiData({ ...ApiData });
      }
      else {
        setDiscountInfo({})
        ApiData.discountInfo = {}
        setApiData({ ...ApiData })
        setAlertMessageForDisocunt("disocunt plan is not applicable to any of the items")
        setAlertMessageStatusForDisocunt(true);

      }
    }
    else {
      applyDiscountForDiscretionaryDiscount(discountPlanInfo, tempTableItemData);
    }
  }

  return (
    <>
      <div className="border-t bg-onPrimary">
        <div className="py-3 px-4 grid grid-cols-4 content-center">
          <h3 className="pt-3 col-span-1 text-lg leading-6 font-medium text-secondary-900 items-center">
            Search Doctor
          </h3>
          <div className="col-span-3 w-full items-center flex justify-between sm:grid-cols-3">
            <Combobox
              className="w-80"
              as="div"
              value={
                query
              }
              onChange={(item: any) => {
                addDoctorDetails(item, getDocsFromSearch);
              }}
            >
              <div className="w-100 relative mt-1 sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm border-gray-300 rounded-md">
                <Combobox.Input
                  placeholder="Search by doctor or speciality..."
                  className="border w-full rounded-md mt-1  border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                  onChange={(e) => {
                    setQuery(e.target.value);
                    //setChangePlaceholder(placeholderData)
                    filterDoctor(e);
                  }}
                  autoComplete="off"
                  defaultValue={selectedDoctorDetails?.doctorName}
                />
                <ul>
                  {getDocsFromSearch?.length > 0
                    ? getDocsFromSearch && (
                      <Combobox.Options className=" absolute z-10 mt-1 max-h-60 w-full overflow-auto h-44 rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                        {getDocsFromSearch?.map((items: any, idx) =>
                          items?.doctorTariffs?.filter((obj: any) => obj?.newVisitTariff > 0)?.sort((a: any, b: any) => a?.doctorName?.localeCompare(b?.doctorName))?.map((item: any) => (
                            <Combobox.Option
                              key={idx}
                              value={{ item, doctorRateCardId: items?.doctorRateCardId }}
                              className={({ active }) =>
                                classNames(
                                  "relative cursor-default select-none py-2 pl-3 pr-9",
                                  active
                                    ? "bg-indigo-600 text-white"
                                    : "text-gray-900"
                                )
                              }
                            >
                              {({ active, selected }) => (
                                <>
                                  <li>
                                    <div className="flex overflow-auto">
                                      <span
                                        className={classNames(
                                          "hyphens-auto",
                                          selected && "font-semibold"
                                        )}
                                      >
                                        <div className="text-sm">
                                          {item?.doctorName} -
                                          <span className="text-xs">{" "}
                                            {item?.speciality
                                              ? item?.speciality
                                              : item?.specialityInfo
                                                ?.specialityName} ({items?.doctorRateCardName})
                                          </span>
                                        </div>
                                      </span>
                                    </div>
                                  </li>
                                  {selected && (
                                    <span
                                      className={classNames(
                                        "absolute inset-y-0 right-0 flex items-center pr-4",
                                        active
                                          ? "text-white"
                                          : "text-indigo-600"
                                      )}
                                    >
                                      <CheckIcon
                                        className="h-5 w-5"
                                        aria-hidden="true"
                                      />
                                    </span>
                                  )}
                                </>
                              )}
                            </Combobox.Option>

                          ))
                        )}
                      </Combobox.Options>
                    )
                    : null}
                </ul>
              </div>
            </Combobox>
          </div>

        </div>
        <Slider
          show={show}
          setShow={setShow}
          retailRateCard={viewAllItems} //{itemsOfAllRateCards}
          searchItemFrom={searchItemFrom}
        // rateCardName={selectedRateCard?.rateCardName}
        />
        {selectedDoctorDetails?.doctorId ? (
          <SelectedDoctotVisitDetailPopUp
            open={openSelectDoctorPopUp}
            setOpen={setOpenSelectDoctorPopUp}
            visitData={visitData}
            selectedDoctorDetails={selectedDoctorDetails}
            setSelectedDoctorDetails={setSelectedDoctorDetails}
            consultationData={consultationData}
            onItemSelected={onItemSelected}
            setTableItemData={setTableItemData}
            setApiData={setApiData}
            apiData={ApiData}
            tableItemData={tableItemData}
            setDiscountInfo={setDiscountInfo}
            discountInfo={discountInfo}
            selectedAgreement={selectedAgreement}
          />
        ) : null}
      </div>
      <AlertMesseages
        open={alertMessageStatus} setOpen={setAlertMessageStatus} message={alertMessage}
      />
    </>
  );
};
export default BillAddDoctors;
