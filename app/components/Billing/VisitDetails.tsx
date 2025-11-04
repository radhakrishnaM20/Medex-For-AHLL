import { useState } from "react";
import { CheckCircleIcon } from "@heroicons/react/solid";
import { visitTypes, consultations } from '../../schemaFiles/consultation';
import { Sku_Type } from "../../models/MedexSku";
import iamService from "../../services/iam.service";
import scmService from "../../services/scm.service";
import { DISCOUNT_APPLICABLE_TYPE, DiscountApplyingAs, DiscountStatus, DiscountType, LineItemStatus, MedexOrderType } from "../../models/MedexOrder";
import { returnNumberInDecimal } from "./ReUsableFunctions";
import { useAppSelector } from "../../redux/hooks";
import appointmentScheduler from '../../services/appointmentScaduler.service';

const VisitDetails = ({
  open,
  setOpen,
  packageItemSelection,
  visitData,
  consultationData,
  selectedDoctorDetails,
  setSelectedDoctorDetails,
  bookAppointmentData,
  consultationDoctorData,
  setConsultationDoctorData,
  doctorSourcefrom,
  setVisitAction,
  tableItemData,
  setTableItemData,
  setApiSchemaData,
  apiSchemaData,
  setDiscountInfo,
  discountInfo, selectedAgreement, setOpenAlert
}: any) => {
  console.log(`apiSchemaData==>`, apiSchemaData)
  const [activeDoctorTariffPlan, setActiveDoctorTariffPlan] = useState([]);
  const [getVisitType, setGetVisitType] = useState("");
  const [rateCardIds, setRateCardIds] = useState();
  const [addtoRetail, setAddToRetail] = useState(apiSchemaData?.orderType ? true : false);
  const [allDocsFromConsultation, setAllDocsFromConsultation] = useState([]);
  const [disableButton, setDisableButton] = useState(false);
  const VisitType = { NEW_VISIT: "newVisit", REVIEW_VISIT: 'reviewVisit' }
  const [loading, setLoading] = useState(false);

  // const [consultationData, setConsultationData] = useState<any>({});
  const [parameters, setParameters] = useState<any>([]);
  const [attachmentInfo, setAttachementInfo] = useState<any>([]);
  const [titleDataValue, setTitleDatavalue] = useState("");
  // const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  const [checkOutButtonDisbale, setCheckOutButtonDisbale] = useState(false);

  const [isSelectedDiscretionaryDiscount, setIsSelectedDiscretionaryDisocunt] =
    useState(false);
  const [onlyRegFeeIsPresent, setOnlyRegFeeIsPresent] = useState(false);
  const [alertMessageForDiscount, setAlertMessageForDisocunt] = useState('');
  const [alertMessageStatusForDisocunt, setAlertMessageStatusForDisocunt] =
    useState(false);

  const selectReview = async () => {
    setDisableButton(() => true);
    setOpen(false);
    if (doctorSourcefrom === "newBookAppointment") {
      let tempItem: any = { ...consultationDoctorData };
      tempItem[0].typeOfVisit = visitTypes?.REVIEW; //"reviewVisit";
      tempItem[0].visitCharge = tempItem?.[0]?.reviewVisitTariff;
      tempItem[0].skuType = consultations?.CONSULTATION; //'consultation'
      tempItem[0].serviceType = tempItem?.[0]?.serviceType ? tempItem?.[0]?.serviceType : tempItem?.sku?.serviceType;

      tempItem[0].departmentInfo = {
        departmentId: bookAppointmentData?.doctorInfo?.specialityInfo?.specialityId,
        departmentName: bookAppointmentData?.doctorInfo?.specialityInfo?.specialityName
      }
      setConsultationDoctorData({ ...tempItem });
    }
    else {
      let tempItem: any = { ...selectedDoctorDetails };
      tempItem.typeOfVisit = visitTypes?.REVIEW; //"reviewVisit";
      tempItem.visitCharge = tempItem?.reviewVisitTariff;
      tempItem.skuType = consultations?.CONSULTATION;//'consultation'
      tempItem.serviceType = tempItem?.serviceType ? tempItem.serviceType : tempItem?.sku?.serviceType;
      tempItem.sampleTypeInfo = {
        sampleTypeId: consultationData?.sku?.sampleTypeInfo?.sampleTypeId,
        sampleTypeName: consultationData?.sku?.sampleTypeInfo?.sampleTypeName
      }
      tempItem.departmentInfo = {
        departmentId: consultationData?.sku?.departmentInfo?.departmentId,
        departmentName: consultationData?.sku?.departmentInfo?.departmentName
      }
      setSelectedDoctorDetails(tempItem);

      if (selectedAgreement?.discountPlans?.length === 1) {
        const planInfo = await iamService.getDiscountPlanInfo(
          selectedAgreement?.discountPlans?.[0]?.planId
        );
        let tempDiscountInfo: any = {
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
          discountRules: []
        };
        tempDiscountInfo.isApprovalRequired =
          planInfo?.data?.discountPlan?.isApprovalRequired;
        tempDiscountInfo.isDocumentsRequired =
          planInfo?.data?.discountPlan?.isDocumentsRequired;
        tempDiscountInfo.planCategory = planInfo?.data?.discountPlan?.planType;
        tempDiscountInfo.planId = planInfo?.data?.discountPlan?.planId;
        tempDiscountInfo.planName = planInfo?.data?.discountPlan?.planName;
        tempDiscountInfo.discountRules = planInfo?.data?.discountPlan?.discountRules;
        if (tempDiscountInfo?.isApprovalRequired === true) {
          tempDiscountInfo.discountStatus = DiscountStatus.pending;
        } else {
          tempDiscountInfo.discountStatus = DiscountStatus.canProceed;
        }

        setApiSchemaData((apiData: any) => ({ ...apiData, discountInfo: tempDiscountInfo }));

        setDiscountInfo({ ...planInfo?.data?.discountPlan });
      }

      onItemSelected(tempItem);
    }
    if (setVisitAction) {
      setVisitAction(() => true);
    }
    if (setOpenAlert) {
      setOpenAlert(() => true);
    }
    // setDisableButton(() => false);

  };

  const selectNew = async () => {
    setOpen(false);
    if (doctorSourcefrom === "newBookAppointment") {
      let tempItem: any = { ...consultationDoctorData };
      tempItem[0].typeOfVisit = visitTypes?.NEW; //visitTypes?.NEW_VISIT; //"newVisit";
      tempItem[0].visitCharge = tempItem?.[0]?.newVisitTariff;
      tempItem[0].skuType = consultations?.CONSULTATION;//'consultation'
      tempItem[0].serviceType = tempItem?.[0]?.serviceType ? tempItem?.[0]?.serviceType : tempItem?.sku?.serviceType;

      tempItem[0].departmentInfo = {
        departmentId: bookAppointmentData?.doctorInfo?.specialityInfo?.specialityId,
        departmentName: bookAppointmentData?.doctorInfo?.specialityInfo?.specialityName
      }

      setConsultationDoctorData({ ...tempItem });

      await appointmentScheduler.updateAppointmentStatusAfterOrder(bookAppointmentData?.bookAppointmentId);
      setOpen(false);

    } else {
      let tempItem: any = { ...selectedDoctorDetails };
      tempItem.typeOfVisit = visitTypes?.NEW; //"newVisit";
      tempItem.visitCharge = tempItem?.newVisitTariff;
      tempItem.skuType = consultations?.CONSULTATION;// 'consultation'
      tempItem.serviceType = tempItem?.serviceType ? tempItem.serviceType : tempItem?.sku?.serviceType;
      tempItem.sampleTypeInfo = {
        sampleTypeId: consultationData?.sku?.sampleTypeInfo?.sampleTypeId,
        sampleTypeName: consultationData?.sku?.sampleTypeInfo?.sampleTypeName
      }
      tempItem.departmentInfo = {
        departmentId: consultationData?.sku?.departmentInfo?.departmentId,
        departmentName: consultationData?.sku?.departmentInfo?.departmentName
      }
      setSelectedDoctorDetails(tempItem);
      if (addtoRetail) {
        onItemSelected(tempItem);
      } else {
        packageItemSelection(tempItem);
      }
    }
    if (setVisitAction) {
      setVisitAction(() => true);
    }
    if (setOpenAlert) {
      setOpenAlert(() => true);
    }

  };

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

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

    // console.log("selected Line Item retail", selectedAgreement, items)

    items.skuPrice = 0;
    let getSkuData: any;
    if (items?.sku?.skuId !== null && items?.sku?.skuId !== undefined) {
      getSkuData = await iamService.getSkuDetailsFromSkuIdAndRateCardId(
        items.rateCardId,
        items?.sku?.skuId
      );
      // console.log(getSkuData, "getSkuData-123");
      items.sku = getSkuData?.data?.ratecardSku?.sku;
    }
    let itemStatus: boolean = false;
    let compareId: any;

    if (items?.sku?.skuType === Sku_Type.SCM_PACKAGE) {
      let filters: any = {};
      filters["location_id"] =
        loggedInUser?.decodedTokenInfo?.facility?.facilityId;
      let scm_item_ids: any = [];
      items?.sku?.consumptionItems.map((scm: any) => {
        scm_item_ids.push(scm.item_variant_id);
      });
      if (scm_item_ids?.length > 0)
        filters["item_variant_id"] = scm_item_ids.toString();
      filters["departmentId"] = items?.sku?.departmentInfo?.departmentId
      // console.log(filters, `filtersfiltersfilters`)

      try {
        await scmService.availableQuantity(filters);
      } catch (error) {
        console.log(error)
      }
    }
    // debugger;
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

      if (!apiSchemaData?.discountInfo?.planId) {
      }
      const targetFacilityInfo = items?.targetFacilityInfo?.facilityId
        ? items?.targetFacilityInfo
        : {
          facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
          facilityName:
            loggedInUser?.decodedTokenInfo?.facility?.facilityName,
          facilityDisplayId: loggedInUser?.decodedTokenInfo?.facility?.facilityDisplayId,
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
              apiSchemaData?.orderType !== MedexOrderType.CUSTOM &&
              items?.visitCharge &&
              apiSchemaData?.orderType !== MedexOrderType.CUSTOM)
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
            !apiSchemaData?.discountInfo?.planId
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
              apiSchemaData?.orderType !== MedexOrderType.CUSTOM &&
              items?.visitCharge &&
              apiSchemaData?.orderType !== MedexOrderType.CUSTOM)
            ? items?.sku?.skuPrice
              ? items?.sku?.skuPrice
              : items?.visitCharge
            : items?.skuPrice,
        discountAmount: 0,
        sponsorshipInfo: {
          sponsorship: selectedAgreement?.sponsorshipPercent ? selectedAgreement?.sponsorshipPercent : 0,
        },
        packageCategory: items?.sku?.packageCategory ? items?.sku?.packageCategory : null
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

      selectedAgreement?.cntRateCards?.map((objRates: any) => {
        if (objRates?.doctorRateCardId === items?.rateCardId && objRates?.appliedType === 'increment' && objRates?.appliedValue) {
          lineItemsSchema.price = Number(lineItemsSchema?.price) + (Number(objRates?.appliedValue) / 100 * Number(lineItemsSchema?.price));
          lineItemsSchema.unitPrice = Number(lineItemsSchema?.unitPrice) + (Number(objRates?.appliedValue) / 100 * Number(lineItemsSchema?.unitPrice));
        }
        else if (objRates?.doctorRateCardId === items?.rateCardId && objRates?.appliedType === 'decrement' && objRates?.appliedValue) {
          lineItemsSchema.price = Number(lineItemsSchema?.price) - (Number(objRates?.appliedValue) / 100 * Number(lineItemsSchema?.price));
          lineItemsSchema.unitPrice = Number(lineItemsSchema?.unitPrice) - (Number(objRates?.appliedValue) / 100 * Number(lineItemsSchema?.unitPrice));
        }
      })

      let rateCardInfo = {
        rateCardName: items?.rateCardName,
        rateCardId: items?.rateCardId
      };

      setApiSchemaData((apiSchemaData: any) => ({ ...apiSchemaData, rateCardInfo: rateCardInfo }));
      tableItemData.push({ ...lineItemsSchema });
    }

    if (apiSchemaData?.agreementInfo?.sponsorshipPercent && apiSchemaData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {
      tableItemData?.map((objLineItems: any) => {
        objLineItems.totalAfterDiscount = ((100 - Number(apiSchemaData?.agreementInfo?.sponsorshipPercent?.sponsorshipPercent)) * (objLineItems?.unitPrice * objLineItems?.quantity)) / 100;
        objLineItems.priceAfterDiscount = ((100 - Number(apiSchemaData?.agreementInfo?.sponsorshipPercent?.sponsorshipPercent)) * (objLineItems?.unitPrice * objLineItems?.quantity)) / 100;
        objLineItems.discountAmount = Number((objLineItems?.unitPrice * objLineItems?.quantity)) - Number(objLineItems.totalAfterDiscount);
        objLineItems.sponsorshipAmount = Number((objLineItems?.unitPrice * objLineItems?.quantity)) * (Number(apiSchemaData?.agreementInfo?.sponsorshipPercent?.sponsorshipPercent));
      });
    }
    setTableItemData([...tableItemData]);

    // console.log(apiSchemaData?.discountInfo, tableItemData, "discountInfodiscountInfo")
    if (apiSchemaData?.discountInfo?.planCategory === DiscountApplyingAs.DiscretionaryDiscount) {
      console.log("applying disc disc")
      applyDiscountForDiscretionaryDiscount(apiSchemaData?.discountInfo, tableItemData)
    }
    else if ((discountInfo?.planId)) {
      // console.log("applying line item wise disc")
      // alert('Discount');
      applyDiscountPlan(discountInfo, tableItemData)
    }

    setLoading(() => false);
    setShown(() => true);
    return tableItemData;
  };


  const applyDiscountForDiscretionaryDiscount = async (discount: any, lineItems: any) => {

    let tempApiData = { ...apiSchemaData };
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

      }
      else {

        apiSchemaData.totalAfterDiscount = apiSchemaData?.totalAfterDiscount - (presentItem?.unitPrice * presentItem?.quantity)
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
    // console.log(apiSchemaData,"apiSchemaData.lineItemsapiSchemaData.lineItems");
    tempApiData.totalAfterDiscount = tempTotalAfterDiscount + registrationFee;
    // apiSchemaData.lineItems = updatedTableItemData
    setTableItemData([...updatedTableItemData]);
    setApiSchemaData({ ...tempApiData })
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

    // console.log(discountPlanInfo, lineItems, "input data while applying disc plan")
    let tempTableItemData = [...lineItems];
    setTableItemData([...lineItems]);
    if (discountPlanInfo?.planId !== undefined && discountPlanInfo?.planCategory !== DiscountApplyingAs?.DiscretionaryDiscount && discountPlanInfo?.planCategory !== DiscountApplyingAs?.ServiceWise_Discount) {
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
                consultationData?.map((rateCardItem: any) => {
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
            planCategory: discountPlanInfo?.planCategory ? discountPlanInfo?.planCategory : discountPlanInfo?.planName,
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
          apiSchemaData.discountInfo = tempDiscInfo
          // console.log("tempTableItemData999", tempTableItemData, apiSchemaData)
          setTableItemData([...tempTableItemData]);
          setApiSchemaData(apiSchemaData)
        }
        else if (priceOfItemLessThanDiscount) {
          setAlertMessageForDisocunt(
            "Discount not applicable for items which has less price than discount"
          );
          setAlertMessageStatusForDisocunt(true);
          setDiscountInfo({ ...{} });
        }
        setApiSchemaData({ ...apiSchemaData });
      }
      else {
        setDiscountInfo({})
        apiSchemaData.discountInfo = {}
        setApiSchemaData({ ...apiSchemaData })
        setAlertMessageForDisocunt("disocunt plan is not applicable to any of the items")
        setAlertMessageStatusForDisocunt(true);

      }
    }
    else {
      applyDiscountForDiscretionaryDiscount(discountPlanInfo, tempTableItemData);
    }
  }
  console.log(selectedDoctorDetails, selectedAgreement, "selectedDoctorDetailsselectedDoctorDetails");
  return (
    <div>
      {visitData?.visitDetails?.length ? (
        <div>
          <div>
            {/* <div>Reviews Used</div> */}
            {visitData?.visitDetails?.map((visits: any, count: number) => {
              {
                count++;
              }
              return (
                <div className="flex mt-4 ">
                  <CheckCircleIcon className="h-6 fill-lime-600" />

                  <div className="ml-3">
                    Visited on{" "}
                    <span className="font-bold">{visits?.displayDate} </span>
                    <span className="text-sm font-semibold inline-block py-1 px-2  rounded text-zinc-900 bg-zinc-100 uppercase last:mr-0 mr-1">
                      {count == 1 ? "Consultation Visit" : "Review Visit"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="overflow-hidden mt-4 bg-gray-50">
            <table className="min-w-full">
              <thead className="border-b">
                <tr>
                  <th
                    scope="col"
                    className="text-sm font-medium text-gray-900 px-6 py-4 text-left"
                  >
                    Review Used
                  </th>
                  <th
                    scope="col"
                    className="text-sm font-medium text-gray-900 px-6 py-4 text-left"
                  >
                    {" "}
                    Reviews Left
                  </th>
                  <th
                    scope="col"
                    className="text-sm font-medium text-gray-900 px-6 py-4 text-left"
                  >
                    Days Left
                  </th>
                  <th
                    scope="col"
                    className="text-sm font-medium text-gray-900 px-6 py-4 text-left"
                  >
                    Review Tariff
                  </th>
                  <th
                    scope="col"
                    className="text-sm font-medium text-gray-900 px-6 py-4 text-left"
                  >
                    Applicable Tariff
                  </th>
                </tr>
              </thead>
              <tbody>
                {
                  doctorSourcefrom === "newBookAppointment" ?
                    <tr className="border-b">
                      <td className="px-6 py-4  whitespace-nowrap text-sm font-medium text-gray-900">
                        {visitData.reviewUsed}
                      </td>
                      <td className="text-sm  text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                        {visitData.reviewsLeft}
                      </td>
                      <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                        {visitData?.reviewDaysLeft}
                      </td>
                      <td className="text-sm  text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                        ₹{consultationDoctorData[0]?.reviewVisitTariff}
                      </td>
                      <td className="text-sm  text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                        ₹{consultationDoctorData[0]?.reviewVisitTariff}
                      </td>
                    </tr> :
                    <tr className="border-b">
                      <td className="px-6 py-4  whitespace-nowrap text-sm font-medium text-gray-900">
                        {visitData?.reviewUsed}
                      </td>
                      <td className="text-sm  text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                        {visitData?.reviewsLeft}
                      </td>
                      <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                        {visitData?.reviewDaysLeft}
                      </td>
                      <td className="text-sm  text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                        ₹{(Number(selectedDoctorDetails?.reviewVisitTariff) || 0).toFixed(2)}
                      </td>
                      <td className="text-sm  text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                        ₹{
                          selectedAgreement?.cntRateCards?.length > 0
                            ? selectedAgreement?.cntRateCards?.map((objRates: any) => {

                              if (objRates?.doctorRateCardId === selectedDoctorDetails?.rateCardId) {
                                if (objRates?.appliedType === 'increment' && objRates?.appliedValue) {
                                  return (Number(selectedDoctorDetails?.reviewVisitTariff) + (Number(objRates?.appliedValue) / 100 * Number(selectedDoctorDetails?.reviewVisitTariff))).toFixed(2);
                                } else if (objRates?.appliedType === 'decrement' && objRates?.appliedValue) {
                                  return (Number(selectedDoctorDetails?.reviewVisitTariff) - (Number(objRates?.appliedValue) / 100 * Number(selectedDoctorDetails?.reviewVisitTariff))).toFixed(2);
                                }
                              }
                              return Number(selectedDoctorDetails?.reviewVisitTariff).toFixed(2);
                            })[0]
                            : (Number(selectedDoctorDetails?.reviewVisitTariff) || 0).toFixed(2)
                        }
                      </td>
                    </tr>
                }
              </tbody>
            </table>
          </div>
          {(visitData?.visitType === VisitType.REVIEW_VISIT || visitData?.visitType === visitTypes?.REVIEW) ? <div className="mt-3 flex justify-end">
            {disableButton === true ? null :
              <button
                onClick={(event) => {
                  if (!disableButton) {
                    setDisableButton(true)
                    selectReview()
                  }
                }
                }
                className="bg-blue-500 w-40 hover:bg-blue-400 text-white font-bold py-2 px-4 border-b-4 border-blue-700 hover:border-blue-500 rounded"
              >
                Review visit
              </button>}
          </div> : null}

        </div>
      ) : null}

      <div>
        {visitData?.visitDetails?.length ? <div>New Visit</div> : null}

        <div className="flex flex-col">
          <div className="overflow-x-auto sm:-mx-6 lg:-mx-8">
            <div className="py-2 inline-block min-w-full sm:px-6 lg:px-8">
              <div className="overflow-hidden bg-gray-50">
                <table className="min-w-full">
                  <thead className="border-b">
                    <tr>
                      <th
                        scope="col"
                        className="text-sm font-medium text-gray-900 px-6 py-4 text-left"
                      >
                        Review Days
                      </th>
                      <th
                        scope="col"
                        className="text-sm font-medium text-gray-900 px-6 py-4 text-left"
                      >
                        {" "}
                        Reviews Allowed
                      </th>
                      <th
                        scope="col"
                        className="text-sm font-medium text-gray-900 px-6 py-4 text-left"
                      >
                        Review Tariff
                      </th>
                      <th
                        scope="col"
                        className="text-sm font-medium text-gray-900 px-6 py-4 text-left"
                      >
                        New Tariff
                      </th>
                      <th
                        scope="col"
                        className="text-sm font-medium text-gray-900 px-6 py-4 text-left"
                      >
                        Applicable Tariff
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {doctorSourcefrom === "newBookAppointment" ?
                      <tr className="border-b">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {consultationDoctorData?.[0]?.numberOfReviewDays}
                        </td>
                        <td className="text-sm  text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                          {consultationDoctorData?.[0]?.numberOfReviewsAllowed}
                        </td>
                        <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                          ₹{(Number(selectedDoctorDetails?.reviewVisitTariff) || 0).toFixed(2)}
                        </td>
                        <td className="text-sm  text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                          ₹{(Number(selectedDoctorDetails?.newVisitTariff) || 0).toFixed(2)}
                        </td>
                        <td className="text-sm  text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                          ₹{(Number(selectedDoctorDetails?.newVisitTariff) || 0).toFixed(2)}
                        </td>
                      </tr> :
                      <tr className="border-b">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {selectedDoctorDetails?.numberOfReviewDays}
                        </td>
                        <td className="text-sm  text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                          {selectedDoctorDetails?.numberOfReviewsAllowed}
                        </td>
                        <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                          ₹{(Number(selectedDoctorDetails?.reviewVisitTariff) || 0).toFixed(2)}
                        </td>
                        <td className="text-sm  text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                          ₹{(Number(selectedDoctorDetails?.newVisitTariff) || 0).toFixed(2)}
                        </td>
                        <td className="text-sm  text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                          ₹{
                            selectedAgreement?.cntRateCards?.length > 0
                              ? selectedAgreement?.cntRateCards?.map((objRates: any) => {

                                if (objRates?.doctorRateCardId === selectedDoctorDetails?.rateCardId) {
                                  if (objRates?.appliedType === 'increment' && objRates?.appliedValue) {
                                    return (Number(selectedDoctorDetails?.newVisitTariff) + (Number(objRates?.appliedValue) / 100 * Number(selectedDoctorDetails?.newVisitTariff))).toFixed(2);
                                  } else if (objRates?.appliedType === 'decrement' && objRates?.appliedValue) {
                                    return (Number(selectedDoctorDetails?.newVisitTariff) - (Number(objRates?.appliedValue) / 100 * Number(selectedDoctorDetails?.newVisitTariff))).toFixed(2);
                                  }
                                }
                                return Number(selectedDoctorDetails?.newVisitTariff).toFixed(2);
                              })[0]
                              : (Number(selectedDoctorDetails?.newVisitTariff) || 0).toFixed(2)
                          }
                        </td>
                      </tr>
                    }

                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-3 flex justify-end ">
        {
          disableButton === true ? null : <button
            onClick={(event) => {
              if (!disableButton) {
                setDisableButton(true)
                selectNew()
              }
            }
            }
            className="bg-blue-500 w-40 hover:bg-blue-400 text-white font-bold py-2 px-4 border-b-4 border-blue-700 hover:border-blue-500 rounded"
          >
            New Visit
          </button>
        }

      </div>
    </div>
  );
};
export default VisitDetails;
