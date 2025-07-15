//@ts-nocheck
import { InformationCircleIcon, PaperClipIcon } from "@heroicons/react/outline";
import { useRouter } from "next/router";
import { useAppSelector } from "../../redux/hooks";
import blobService from "../../services/blob.service";
import React, { useState, useEffect, useRef } from "react";
import { nanoid } from "nanoid";
import {
  MedexOrderStatus,
  LineItemStatus,
  MedexOrderType,
  DiscountStatus,
  DiscountType,
  DiscountApplyingAs,
  DISCOUNT_APPLICABLE_TYPE,
} from "../../models/MedexOrder";
import Loader from "./Loader";
import MedexCombobox from "../../utilities/combobox";
import AgreementSlider from "./AgreementSlider";
import AlertMesseages from "./AlertMesseages";
import sponsorsService from "../../services/sponsors.service";
import moment from "moment";
import iamService from "../../services/iam.service";
import { onItemSelectionHadler } from "../../utilities/onItemSelection";
import { Sku_Type } from "../../models/MedexSku";
import { returnNumberInDecimal } from "./ReUsableFunctions";
import { Tooltip } from "antd";

const BillInfo = ({
  apiData,
  setTableItemData,
  tableItemData,
  setApiSchemaData,
  setSelectedAgreement,
  selectedAgreement,
  disable,
  documentsRequired,
  setDocumentsRequired,
  setBillInstructions,
  billInstructions,
  setShown,
  setDiscountInfo,
}: any) => {
  const [show, setShow] = useState(false);
  const [employeeDocuments, setEmployeeDocuments] = useState({});
  const [corporateAgreements, setCorporateAgreements] = useState();
  const [blobUrl, setBlobUrl] = useState([]);
  const [agreementData, setAgreementData] = useState("");
  const [loading, setLoading] = useState(false);
  const [agreementPackages, setAgreementPackages] = useState([]);
  const [loader, setLoader] = useState(false);
  const fileInputRef = useRef(null);
  const [fileInputKey, setFileInputKey] = useState(Date.now());
  const [parameters, setParameters] = useState<any>([]);
  const [attachmentInfo, setAttachementInfo] = useState<any>([]);
  const [isSelectedDiscretionaryDiscount, setIsSelectedDiscretionaryDisocunt] =
    useState(false);
  const [alertMessageForDiscount, setAlertMessageForDisocunt] = useState("");
  const [onlyRegFeeIsPresent, setOnlyRegFeeIsPresent] = useState(false);
  const [alertMessageStatusForDisocunt, setAlertMessageStatusForDisocunt] =
    useState(false);

  const [selectedDiscInfo, setSelectedDiscInfo] = useState();

  const getItemsOfRateCard = async (employerId: any) => {
    // setBillInstructions();
    setCorporateAgreements((agreementPackages) => []);
    if (employerId) {
      const getItems = await sponsorsService.getAgreementBySponsorId(
        employerId
      );
      // console.log(getItems?.data?.agreements,"getItems?.data?.agreements");
      setCorporateAgreements(getItems?.data?.agreements);
    }
  };

  // console.log(billInstructions, corporateAgreements, agreementPackages, blobUrl, apiData?.employerInfo, "billInstructionsbillInstructions")

  useEffect(() => {
    getItemsOfRateCard(apiData?.employerInfo?.employerId);
    setDocumentsRequired(false);
  }, [apiData?.employerInfo?.employerId]);

  useEffect(() => {
    if (apiData?.agreementInfo?.agreementId) {
      getAgreementsAfterSaveAsDraft();
    }
  }, [apiData?.agreementInfo?.agreementId]);

  const getAgreementsAfterSaveAsDraft = async () => {
    setLoader(true);
    const agreement = apiData?.agreementInfo;

    if (
      agreementPackages.length < 1 &&
      apiData?.status == MedexOrderStatus.OPEN
    ) {
      const agreementData = await sponsorsService.getPackagesByAgreementId(
        agreement?.agreementId
      );
      setAgreementPackages(agreementData?.data?.agreement);
      setAgreementData(() => agreement);
      // alert('hi')
    }
    setLoader(false);
  };

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const router = useRouter();

  let objOrderId = router.query.orderId;

  const agreementSelectionhandler = async (agreement: any) => {
    setShown(() => false);
    // console.log(agreement, "agreementInfoagreementInfo");
    setLoader(true);
    setDocumentsRequired(false);
    setDiscountInfo({});

    // setAgreementData(agreementData => "");
    setBlobUrl((blobUrl) => []);
    setTableItemData(() => []);
    // setAgreementPackages([...[]]);
    setAgreementData({ ...agreement });
    // here we are checking the facility configuration in the agreement
    let objRateCardsByFacility: any = [];
    let objCntRateCardsByFacility: any = [];
    agreement?.rateCards?.map((objRate: any) => {
      if (
        objRate?.appliedFacilities?.filter(
          (objFac: any) =>
            objFac?.facilityId === apiData?.facilityInfo?.facilityId
        )?.length > 0
      ) {
        objRateCardsByFacility.push(objRate);
      }
    });
    agreement?.cntRateCards?.map((objRate: any) => {
      if (
        objRate?.appliedFacilities?.filter(
          (objFac: any) =>
            objFac?.facilityId === apiData?.facilityInfo?.facilityId
        )?.length > 0
      ) {
        objCntRateCardsByFacility.push(objRate);
      }
    });
    // upto here
    setSelectedAgreement({
      ...selectedAgreement,
      agreementId: agreement?.agreementId,
      agreementName: agreement?.agreementName,
      sponsorshipPercent: agreement?.from && agreement?.from === 'dependentCollection' ? agreement?.dependentAgreementPercentage : agreement?.sponsershipPercentage,
      effectiveFrom: agreement?.effectiveFrom,
      effectiveTo: agreement?.effectiveTo,
      supportingDocuments: agreement?.documents,
      instructionsForBilling: agreement?.instructionsForBilling,
      isActive: agreement?.isActive,
      isRetailBillApplied: agreement?.isRetailBillApplied,
      cntRateCards: objCntRateCardsByFacility, //agreement?.cntRateCards,
      discountPlans: agreement?.discountPlans,
      rateCards: objRateCardsByFacility, //agreement?.rateCards,
      isdiscretionaryDiscount: agreement?.isDiscretionaryDiscount,
    });
    setBillInstructions((billInstructions) =>
      agreement?.billingInstructions
        ? agreement?.billingInstructions
        : agreement?.instructionsForBilling
    );

    let agreementInfo = {
      agreementId: agreement?.agreementId,
      agreementName: agreement?.agreementName,
      effectiveFrom: agreement?.effectiveFrom,
      effectiveTo: agreement?.effectiveTo,
      instructionsForBilling: agreement?.instructionsForBilling,
      sponsorshipPercent: agreement?.from && agreement?.from === 'dependentCollection' ? agreement?.dependentAgreementPercentage : agreement?.sponsershipPercentage,
      supportingDocuments: agreement?.documents,
      isActive: agreement?.isActive,
      isRetailBillApplied: agreement?.isRetailBillApplied,
      cntRateCards: objCntRateCardsByFacility, //agreement?.cntRateCards,
      discountPlans: agreement?.discountPlans,
      rateCards: objRateCardsByFacility, // agreement?.rateCards
      isdiscretionaryDiscount: agreement?.isDiscretionaryDiscount,
    };
    let tempDiscountInfo = {
      discountInfo: {
        discountType: DiscountType?.PERCENTAGE,
        discount: 0,
      },
      discountStatus: "",
      isApprovalRequired: false,
      isDocumentsRequired: false,
      planId: "",
      planName: "",
      planCategory: "",
    };
    console.log(agreement?.discountPlans?.length, "agreementSelectionhandler");
    if (agreement?.discountPlans?.length === 1) {
      const planInfo = await iamService.getDiscountPlanInfo(
        agreement?.discountPlans?.[0]?.planId
      );

      console.log(planInfo?.data, "agreementSelectionhandler");
      tempDiscountInfo.isApprovalRequired =
        planInfo?.data?.discountPlan?.isApprovalRequired;
      tempDiscountInfo.isDocumentsRequired =
        planInfo?.data?.discountPlan?.isDocumentsRequired;
      tempDiscountInfo.planCategory = planInfo?.data?.discountPlan?.planCategory ? planInfo?.data?.discountPlan?.planCategory : planInfo?.data?.discountPlan?.planName;
      tempDiscountInfo.planId = planInfo?.data?.discountPlan?.planId;
      tempDiscountInfo.planName = planInfo?.data?.discountPlan?.planName;
      tempDiscountInfo.discountRules =
        planInfo?.data?.discountPlan?.discountRules;
      if (tempDiscountInfo?.isApprovalRequired === true) {
        tempDiscountInfo.discountStatus = DiscountStatus.pending;
      } else {
        tempDiscountInfo.discountStatus = DiscountStatus.canProceed;
      }

      setDiscountInfo({ ...planInfo?.data?.discountPlan });
      setSelectedDiscInfo({ ...planInfo?.data?.discountPlan });
    }

    setApiSchemaData((apiData) => ({
      ...apiData,
      agreementInfo: agreementInfo,
      discountInfo: tempDiscountInfo,
    }));

    const getPackages = await sponsorsService.getPackagesByAgreementId(
      agreement?.agreementId
    );
    setAgreementPackages([...getPackages?.data?.agreement]);
    setLoader(false);
  };

  console.log(
    apiData?.facilityInfo?.facilityId,
    selectedAgreement?.rateCards,
    "AAYUV TECHNOLOGIES EKNP10 EKPTA12 TO EKPTA25 HC CREDIT PAN INDIA OP AGREEMENT FY2425"
  );
  const packageSelectionhandler = async (selectedPackage: any) => {
    // let targetFacilityInfo = {
    //   facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
    //   facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
    // };
    // const skuSchema = {
    //   targetFacilityInfo: targetFacilityInfo,
    //   clientId: selectedPackage?.clientId,
    //   clientName: selectedPackage?.clientName,
    //   effectiveFrom: selectedPackage?.package?.effectiveFrom,
    //   effectiveTo: selectedPackage?.package?.effectiveTo,
    //   isActive: selectedPackage?.package?.isActive,
    //   sku: selectedPackage?.package
    // };
    // console.log(skuSchema?.sku, apiData, "packageSelectionhandler");

    // const objReturnTableData: any = await onItemSelectionHadler(skuSchema, tableItemData, setParameters, parameters, setAttachementInfo, attachmentInfo, apiData);
    // console.log(objReturnTableData, "objReturnTableDataobjReturnTableDataobjReturnTableData-111")
    // setTableItemData(() => objReturnTableData);
    isCorporateNamesHandler(selectedPackage);
  };

  const fileHandler = async (event: any, info: any) => {
    let fileInput = event?.target;
    const file = fileInput.files;
    setLoading(true);
    let reader = new FileReader();
    reader?.readAsDataURL(file[0]);
    reader.onload = (e) => {
      const imageData = { file: e.target?.result };
      setEmployeeDocuments((employeeDocuments) => imageData);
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
    const check = blobUrl.findIndex((e) => e.documentFor === info?.title);
    // console.log("blobUrl11111111", blobUrl)
    if (check > -1) {
      blobUrl.splice(check, 1);
    }
    if (blobUrl?.some((e) => e.documentFor === info?.title)) {
      blobUrl?.map((obj: any) => {
        if (obj?.documentFor === info?.title) {
          obj.url = result?.data?.data?.blobUrl;
          obj.documentName = result?.data?.data?.extraInfo?.fileOriginalName;
        }
      });
    } else {
      blobUrl.push({
        url: result?.data?.data?.blobUrl,
        documentName: result?.data?.data?.extraInfo?.fileOriginalName,
        documentFor: info?.title,
        createdAt: moment(new Date())?.unix(),
        createdBy: loggedInUser?.resourceId,
      });
    }

    setBlobUrl(() => blobUrl);
    setApiSchemaData((apiData) => ({
      ...apiData,
      supportedDocuments: blobUrl,
    }));
    setLoading(false);
    fileInput.value = null;
  };

  const [alertMessage, setAlertMessage] = useState("");
  const [open, setOpen] = useState(false);

  const isCorporateNamesHandler = (skuInclusion: any) => {
    setShown(() => false);
    const item = tableItemData?.find(
      (res: any) => res?.itemId === skuInclusion?.package?.skuId
    );
    if (item) {
      setAlertMessage("Item Already Exist..!");
      setOpen(true);
      return;
    }
    let targetFacilityInfo = {
      facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
    };

    if (skuInclusion?.package?.inclusions?.length === 0) {
      setAlertMessage(
        "Please Add Inclusions in this Package and try again once...!"
      );
      setOpen(true);
      return;
    }

    let agreementInfo = {
      aggrementId: apiData?.agreementInfo.agreementId,
      aggrementName: apiData?.agreementInfo.agreementName,
    };

    let inclusions: any = [];
    for (let j = 0; j < skuInclusion?.package?.inclusions?.length; j++) {
      let objInclusionsSchema = {};
      if (
        inclusions?.some(
          (objExist: any) =>
            objExist?.itemId === skuInclusion?.package?.inclusions?.[j]?.skuId
        )
      ) {
      } else {
        objInclusionsSchema.itemDisplayId =
          skuInclusion?.package?.inclusions?.[j]?.skuDisplayId;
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
        objInclusionsSchema.isCombinedTest =
          skuInclusion?.package?.inclusions?.[j]?.isCombinedTest;
        objInclusionsSchema.isConsentRequired =
          skuInclusion?.package?.inclusions?.[j]?.isConsentRequired;
        objInclusionsSchema.serviceType =
          skuInclusion?.package?.inclusions?.[j]?.serviceType;
        objInclusionsSchema.status = LineItemStatus.CREATED;
        (objInclusionsSchema.cancelRequestRaised = false),
          (objInclusionsSchema.statusLog = []);
        objInclusionsSchema.unitPrice = Number(
          skuInclusion?.package?.inclusions?.[j]?.skuPrice
        );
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
            skuInclusion?.package?.inclusions?.[j]?.skuSubGroup
              ?.skuSubGroupName,
        };

        (objInclusionsSchema.contrast =
          skuInclusion?.package?.inclusions?.[j]?.contrast),
          (objInclusionsSchema.requiredFilms =
            skuInclusion?.package?.inclusions?.[j]?.requiredFilms),
          (objInclusionsSchema.suggestedScmItems =
            skuInclusion?.package?.inclusions?.[j]?.suggestedScmItems),
          (objInclusionsSchema.filmsUsed =
            skuInclusion?.package?.inclusions?.[j]?.filmsUsed),
          (objInclusionsSchema.taxGroupInfo = skuInclusion?.package
            ?.inclusions?.[j].taxGroup
            ? skuInclusion?.package?.inclusions?.[j].taxGroup
            : "");
        inclusions.push({ ...objInclusionsSchema });
      }
    }

    let discountApplicableInfo = {
      isDiscountApplicable: skuInclusion?.package?.isDiscountApplicable
        ? skuInclusion?.package?.isDiscountApplicable
        : false,
      discountType: DiscountType.PERCENTAGE,
      discount: skuInclusion?.package?.discountPercent
        ? skuInclusion?.package?.discountPercent
        : 0,
    };

    let lineItemsSchema = {
      agreementInfo: agreementInfo,
      itemId: skuInclusion?.package?.skuId,
      itemDisplayId: skuInclusion?.package?.skuDisplayId,
      itemName: skuInclusion?.package?.skuName,
      itemCode: skuInclusion?.package?.skuCode,
      itemDescription: skuInclusion?.package?.skuDescription,
      itemType: skuInclusion?.package?.skuType,
      serviceType: skuInclusion?.package?.serviceType,
      packageCategory: skuInclusion?.package?.packageCategory,
      capAppointmentPackageId: skuInclusion?.package?.capAppointmentPackageId
        ? skuInclusion?.package?.capAppointmentPackageId
        : null,
      sponsorshipInfo: {
        sponsorship: agreementData?.from && agreementData?.from === 'dependentCollection' ? agreementData?.dependentAgreementPercentage : agreementData?.sponsershipPercentage,
      },
      chargeHeadInfo: {
        chargeHeadId: skuInclusion?.package?.chargeHeadInfo?.chargeHeadId,
        chargeHeadName: skuInclusion?.package?.chargeHeadInfo?.chargeHeadName,
      },
      departmentInfo: skuInclusion?.package?.departmentInfo,
      inclusions: inclusions,
      status: LineItemStatus.CREATED,
      cancelRequestRaised: false,
      statusLog: [],
      unitPrice: Number(skuInclusion?.package?.skuPrice),
      quantity: skuInclusion?.package?.quantity
        ? skuInclusion?.package?.quantity
        : 1,
      price: skuInclusion?.package?.skuPrice * 1,
      group: {
        groupId: skuInclusion?.package?.skuGroup?.skuGroupId,
        groupName: skuInclusion?.package?.skuGroup?.skuGroupName,
        sacNumber: skuInclusion?.package?.skuGroup?.sacNumber,
      },
      subGroup: {
        subGroupId: skuInclusion?.package?.skuSubGroup?.skuSubGroupId,
        subGroupName: skuInclusion?.package?.skuSubGroup?.skuSubGroupName,
      },
      netValue:
        skuInclusion?.package?.skuPrice *
        (skuInclusion?.package?.quantity ? skuInclusion?.package?.quantity : 1),
      targetFacilityInfo: targetFacilityInfo,
      taxGroupInfo: skuInclusion?.package?.taxGroup,
      discountInfo: discountApplicableInfo,
      customerAmount: 0,
      isDiscountApplicable: skuInclusion?.package?.isDiscountApplicable,
      discountRules:
        selectedAgreement?.discountPlan?.length === 1
          ? selectedAgreement?.discountPlan?.[0]?.discountRules
          : [],
      totalAfterDiscount: skuInclusion?.package?.skuPrice *
        (skuInclusion?.package?.quantity ? skuInclusion?.package?.quantity : 1),
      sponsorshipAmount: (skuInclusion?.package?.skuPrice *
        (skuInclusion?.package?.quantity ? skuInclusion?.package?.quantity : 1)) * ((100 - Number(apiData?.agreementInfo?.sponsorshipPercent)) / 100)
    };
    tableItemData.push({ ...lineItemsSchema });

    if (selectedAgreement?.discountPlans?.length === 1) {
      applyDiscountPlan(apiData?.discountInfo, tableItemData);
    } else {
      if (
        apiData?.discountInfo?.planCategory ===
        DiscountApplyingAs.DiscretionaryDiscount
      ) {
        console.log("applying disc disc");
        applyDiscountForDiscretionaryDiscount(
          apiData?.discountInfo,
          tableItemData
        );
      } else if (
        apiData?.discountInfo?.planCategory !==
        DiscountApplyingAs.DiscretionaryDiscount
      ) {
        applyDiscountPlan(apiData?.discountInfo, tableItemData);
      }
    }

    setTableItemData([...tableItemData]);
  };

  // console.log(tableItemData, "capAppontmentPackageChangeHandler");
  const applyDiscountForDiscretionaryDiscount = async (
    discount: any,
    lineItems: any
  ) => {
    let tempApiData = { ...apiData };
    const updatedTableItemData = [];
    let registrationFee = 0;
    let tempTotalAfterDiscount = 0;

    for (let presentItem of lineItems) {
      if (presentItem.itemType !== Sku_Type.REGISTRATION) {
        setIsSelectedDiscretionaryDisocunt(true);

        if (
          presentItem?.discountInfo &&
          presentItem?.discountInfo?.isDiscountApplicable === true
        ) {
          presentItem.priceAfterDiscount =
            Number(presentItem?.priceAfterDiscount) *
            (Number(100 - Number(presentItem?.discountInfo?.discount)) / 100);
          presentItem.totalAfterDiscount =
            Number(presentItem?.totalAfterDiscount) *
            (Number(100 - Number(presentItem?.discountInfo?.discount)) / 100);
          presentItem.sponsorshipAmount =
            Number(presentItem?.sponsorshipAmount) *
            (Number(100 - Number(presentItem?.discountInfo?.discount)) / 100);
          presentItem.customerToPay =
            (Number(presentItem?.customerToPay) *
              (100 - Number(presentItem?.discountInfo?.discount))) /
            100;
          presentItem.customerAmount =
            ((Number(presentItem?.customerAmount) *
              (100 - Number(presentItem?.discountInfo?.discount))) /
              100) *
            (Number(100 - Number(presentItem?.discountInfo?.discount)) / 100);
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
        presentItem.discountInfo.discount =
          discount?.discountInfo?.discountValue;
        presentItem.priceAfterDiscount =
          presentItem.unitPrice * presentItem.quantity -
          (presentItem.unitPrice *
            presentItem.quantity *
            discount?.discountInfo?.discountValue) /
          100;
        presentItem.totalAfterDiscount =
          presentItem?.priceAfterDiscount + presentItem?.taxAmount;

        // }

        tempTotalAfterDiscount =
          apiData?.totalAfterDiscount -
          (apiData?.totalAfterDiscount *
            discount?.discountInfo?.discountValue) /
          100;
        tempApiData.totalAfterDiscount = tempTotalAfterDiscount
          ? Number(tempTotalAfterDiscount.toFixed(2))
          : tempTotalAfterDiscount;
        tempApiData.discountInfo = discount;

        if (discount?.isApprovalRequired === true) {
          discount.discountStatus = DiscountStatus.pending;
          tempApiData.discountInfo.discountStatus = DiscountStatus.pending;
        } else {
          discount.discountStatus = DiscountStatus.canProceed;
          tempApiData.discountInfo.discountStatus = DiscountStatus.canProceed;
        }
        setDiscountInfo({ ...discount });
      } else {
        apiData.totalAfterDiscount =
          apiData?.totalAfterDiscount -
          presentItem?.unitPrice * presentItem?.quantity;
        presentItem.discountInfo =
          presentItem?.isDiscountApplicable === false
            ? {}
            : presentItem?.discountInfo;
        registrationFee =
          Number(presentItem?.unitPrice) * Number(presentItem?.quantity);
        presentItem.priceAfterDiscount = presentItem?.totalAfterDiscount;
      }
      // console.log("lineItems?.length === 1", registrationFee, presentItem?.totalAfterDiscount, lineItems?.length === 1)
      if (
        lineItems?.length === 1 &&
        presentItem.itemType === Sku_Type.REGISTRATION
      ) {
        setOnlyRegFeeIsPresent(true);
        tempApiData.discountInfo.discountStatus = DiscountStatus.canProceed;
      } else {
        setOnlyRegFeeIsPresent(false);
        tempApiData.discountInfo = discount;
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
    apiData.lineItems = updatedTableItemData;
    setTableItemData([...updatedTableItemData]);
    setApiSchemaData({ ...tempApiData });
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
      if (discObject?.length === j + 1) {
        // console.log(discountType, discountValue, discountRule, "adding item to open order with disc.")
        return {
          discountType: discountType,
          discountValue: discountValue,
          discountRule: discObject?.[j],
        };
      }
    }
  };

  console.log(apiData?.discountInfo, "input data while applying disc plan");

  const applyDiscountPlan = async (discountPlanInfo: any, lineItems: any) => {
    // debugger;
    let tempTableItemData = [...lineItems];
    setTableItemData([...lineItems]);
    if (
      apiData?.discountInfo?.planId !== undefined &&
      apiData?.discountInfo?.planCategory !==
      DiscountApplyingAs?.DiscretionaryDiscount
    ) {
      if (apiData?.discountInfo && apiData?.discountInfo?.planName) {
        for (const lineItem of tempTableItemData) {
          if (lineItem?.discountInfo?.isDiscountApplicable === true) {
            const { discountType, discountValue, discountRule }: any =
              await getDiscounntValue(
                lineItem,
                apiData?.discountInfo
                  ? apiData?.discountInfo
                  : selectedAgreement?.discountPlans?.[0]
              );
            lineItem.discountInfo.discountType = discountType
              ? discountType
              : DiscountType?.PERCENTAGE;
            lineItem.discountInfo.discount = discountValue ? discountValue : 0;
            lineItem.discountInfo.discountRule = discountRule;
          }
        }
      }
      let appliedDiscountRuleCount = 0;
      tempTableItemData.forEach((item: any) => {
        item?.discountInfo?.discountRule
          ? (appliedDiscountRuleCount = appliedDiscountRuleCount + 1)
          : (appliedDiscountRuleCount = appliedDiscountRuleCount);
      });

      if (appliedDiscountRuleCount) {
        let priceOfItemLessThanDiscount = false;
        tempTableItemData?.map((res) => {
          if (res?.discountInfo?.isDiscountApplicable) {
            if (res?.discountInfo?.discountType === DiscountType.PERCENTAGE) {
              res.priceAfterDiscount =
                res?.unitPrice * res?.quantity -
                (res?.unitPrice * res?.quantity * res?.discountInfo?.discount) /
                100;
              res.priceAfterDiscount = returnNumberInDecimal(
                res?.priceAfterDiscount
              );
            } else if (res?.discountInfo?.discountType === DiscountType.RUPEE) {
              let tempPriceAfterDiscount =
                res?.unitPrice * res?.quantity - res?.discountInfo?.discount;

              if (tempPriceAfterDiscount < 0) {
                itemsFromRateCard?.map((rateCardItem: any) => {
                  if (
                    rateCardItem?.sku?.skuId == res.itemId &&
                    rateCardItem?.rateCardId == res?.rateCardInfo?.rateCardId
                  ) {
                    res.discountInfo.discount =
                      rateCardItem?.sku?.discountPercent;
                    res.discountInfo.discountType = DiscountType.PERCENTAGE;
                    res.priceAfterDiscount = rateCardItem?.sku?.discountPercent
                      ? rateCardItem?.sku?.skuPrice *
                      rateCardItem?.sku?.skuQuantity -
                      (rateCardItem?.sku?.skuPrice *
                        rateCardItem?.sku?.skuQuantity *
                        rateCardItem?.sku?.discountPercent) /
                      100
                      : rateCardItem?.sku?.skuPrice;
                    res.priceAfterDiscount = returnNumberInDecimal(
                      res?.priceAfterDiscount
                    );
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
          apiData.discountInfo = tempDiscInfo;
          // console.log("tempTableItemData999", tempTableItemData, apiSchemaData)
          setTableItemData([...tempTableItemData]);
          setApiSchemaData(() => apiData);
        } else if (priceOfItemLessThanDiscount) {
          setAlertMessageForDisocunt(
            "Discount not applicable for items which has less price than discount"
          );
          setAlertMessageStatusForDisocunt(true);
          // setDiscountInfo({ ...{} });
        }
        setApiSchemaData({ ...apiData });
      } else {
        // setDiscountInfo({})
        // apiData.discountInfo = {}
        // setApiSchemaData({ ...apiData })
        setAlertMessageForDisocunt(
          "disocunt plan is not applicable to any of the items"
        );
        setAlertMessageStatusForDisocunt(true);
      }
    } else {
      applyDiscountForDiscretionaryDiscount(
        discountPlanInfo,
        tempTableItemData
      );
    }
  };

  const showSlider = (e) => {
    setShow(true);
  };

  const deleteDocs = async (uploadedFile) => {
    if (apiData.supportedDocuments?.length > 0) {
      apiData.supportedDocuments?.map((superDoc: any) => {
        if (superDoc?.documentFor === uploadedFile?.documentFor) {
          superDoc.url = null;
          superDoc.documentName = null;
        }
      });
      setBlobUrl([...apiData.supportedDocuments]);
    } else {
      const newBlobUrl = blobUrl?.filter(
        (value) => value?.documentFor !== uploadedFile.documentFor
      );
      setBlobUrl(() => newBlobUrl);
    }
  };
  // console.log(blobUrl, apiData?.supportedDocuments, "blobUrlblobUrlblobUrl")

  useEffect(() => {
    getAgreementName();
    if (apiData?.supportedDocuments?.length > 0) {
      setBlobUrl(() => apiData?.supportedDocuments);
      // console.log(apiData?.supportedDocuments, "apiData?.supportedDocuments1111")
    }
  }, [
    apiData?.agreementInfo?.agreementName,
    apiData?.supportedDocuments?.length,
    billInstructions?.length,
    blobUrl,
  ]);

  const getAgreementName = () => {
    if (
      apiData?.orderType === MedexOrderType.CORPORATE_AGREEMENT &&
      apiData?.status === MedexOrderStatus.OPEN &&
      (apiData?.discountInfo?.discountStatus !== DiscountStatus?.approved ||
        apiData?.discountInfo?.discountStatus === "")
    ) {
      document.getElementsByName("randomComboBoxUnique")[0].value =
        apiData?.agreementInfo?.agreementName;
    }
    if (
      apiData?.orderType == MedexOrderType.CORPORATE_AGREEMENT &&
      apiData?.status == MedexOrderStatus.NEW &&
      !apiData?.agreementInfo?.agreementName
    ) {
      document.getElementsByName("randomComboBoxUnique")[0].value = "";
    }
  };
  return (
    <>
      <div className="w-full py-2">
        <div className="px-2 grid grid-cols-4">
          <div className="col-span-1 text-base font-semibold flex items-center">
            Agreement
          </div>

          <div className="col-span-3 sm:grid sm:grid-cols-4 sm:gap-2 items-center">
            <label
              htmlFor="country"
              className="col-span-1 block text-sm font-medium text-secondary-700"
            >
              Agreement Name:
            </label>
            {(apiData.status === MedexOrderStatus.NEW ||
              apiData.status === MedexOrderStatus.OPEN) &&
              (apiData?.discountInfo?.discountStatus !==
                DiscountStatus?.approved ||
                apiData?.discountInfo?.discountStatus === "") ? (
              <div className="sm:col-span-3 w-[42rem] items-center text-sm text-secondary-900">
                <MedexCombobox
                  array={corporateAgreements}
                  idKey="agreementId"
                  nameKey="agreementName"
                  onSelect={agreementSelectionhandler}
                />
              </div>
            ) : (
              <label
                htmlFor="country"
                className="col-span-2 flex text-sm font-medium text-secondary-700 sm:mt-px sm:pt-2"
              >
                {apiData?.agreementInfo?.agreementName}
              </label>
            )}
          </div>
          {selectedAgreement ? (
            <div className="w-max">
              <button
                onClick={(e) => showSlider(e)}
                className="underline text-blue-800 cursor-pointer font-medium"
              >
                Agreement Details
              </button>
            </div>
          ) : null}
          {billInstructions?.length > 0 &&
            (apiData?.status === MedexOrderStatus?.NEW ||
              apiData?.status === MedexOrderStatus?.OPEN) ? (
            <div className="py-2 col-start-2 col-span-3">
              <div className="sm:flex space-between sm:items-start bg-background p-4 rounded-lg">
                <div className="flex items-center gap-2">
                  <Tooltip title="Instructions for Billing">
                    <div className="mx-auto flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-transparent sm:mx-0 sm:h-10 sm:w-10">
                      <InformationCircleIcon
                        className="h-6 w-6 text-primary-900"
                        aria-hidden="true"
                      />
                    </div>
                  </Tooltip>
                  {/* <div
                    as="h3"
                    className="text-lg font-medium leading-6 text-secondary-900"
                  >
                    Instructions for Billing
                  </div> */}
                </div>
                <div className="px-4 sm:px-6 lg:px-8">
                  <div className="sm:flex sm:items-center"></div>
                  <div className="mt-8 flex flex-col">
                    <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
                      <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
                        <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                          <table className="min-w-full divide-y divide-gray-300">
                            <tbody className="divide-y divide-gray-200 bg-onPrimary">
                              {billInstructions?.map((docsInfo: any) => (
                                <tr
                                  key={
                                    docsInfo?.name
                                      ? docsInfo?.name
                                      : docsInfo?.documentName
                                  }
                                >
                                  <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-secondary-900 sm:pl-6">
                                    {docsInfo?.title}
                                    {docsInfo?.isDocumentRequired === true ? (
                                      <span>*</span>
                                    ) : null}
                                  </td>

                                  <td className="w-4 px-3 py-4 text-sm text-secondary-500">
                                    {apiData?.supportedDocuments?.length
                                      ? apiData?.supportedDocuments?.map(
                                        (uploadedFile: any) => {
                                          if (
                                            docsInfo?.title ===
                                            uploadedFile?.documentFor ||
                                            (uploadedFile?.docsInfo
                                              ?.documentFor &&
                                              docsInfo?.docsInfo
                                                ?.documentFor &&
                                              uploadedFile?.docsInfo
                                                ?.documentFor ==
                                              docsInfo?.docsInfo
                                                ?.documentFor)
                                          ) {
                                            return uploadedFile?.url !==
                                              null ? (
                                              <div className="flex">
                                                <PaperClipIcon
                                                  className="flex-shrink-0 h-5 w-5 text-secondary-400 mr-1"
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
                                            ) : null;
                                          }
                                        }
                                      )
                                      : null}
                                  </td>
                                  <td className="whitespace-nowrap px-3 py-4 text-sm text-secondary-500"></td>
                                  <td className="whitespace-nowrap px-3 py-4 text-sm text-secondary-500">
                                    <label className="mt-3 inline-flex w-full justify-center rounded-md border border-gray-300 bg-onPrimary px-4 py-2 text-base font-medium text-secondary-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:mt-0 sm:w-auto sm:text-sm">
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
                                        ref={fileInputRef}
                                        disabled={
                                          apiData?.status ==
                                            MedexOrderStatus.OPEN ||
                                            apiData?.status ==
                                            MedexOrderStatus.NEW
                                            ? false
                                            : true
                                        }
                                        type="file"
                                        className="hidden"
                                        defaultFile={blobUrl}
                                        autoComplete="off"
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
        <div className="flex-col col-start-2 col-span-3">
          {apiData?.status === MedexOrderStatus.NEW ||
            apiData?.status === MedexOrderStatus.OPEN ? null : (
            <div className="ml-24 col-start-2 col-span-3">
              <div className="grid space-x-2 min-h-0 md:min-h-full grid-cols-3 ">
                {apiData?.supportedDocuments?.map((uploadedFile: any) => (
                  <div
                    key={uploadedFile?.documentName}
                    className="relative space-x-4 items-center  bg-onPrimary px-3 py-3  focus-within:ring-indigo-500 focus-within:ring-offset-2 hover:border-gray-400"
                  >
                    <div className="flex flex-shrink-0">
                      <PaperClipIcon
                        className="flex-shrink-0 h-5 w-5 text-gray-400 mr-1"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="min-w-5 flex-1">
                      <a
                        href={uploadedFile?.url}
                        target="_blank"
                        className="focus:outline-none"
                      >
                        <span className="absolute inset-0" aria-hidden="true" />
                        <p className="text-sm break-normal font-medium text-indigo-900">
                          {uploadedFile?.documentName}
                        </p>
                        {/* <p className="truncate text-sm text-gray-500">{person.role}</p> */}
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        {selectedAgreement?.agreementId &&
          (apiData.status === MedexOrderStatus.NEW ||
            apiData.status === MedexOrderStatus.OPEN) &&
          (apiData?.discountInfo?.discountStatus !== DiscountStatus?.approved ||
            apiData?.discountInfo?.discountStatus === "") ? (
          <div className="border-t p-2 grid grid-cols-4 items-center">
            <div className="col-span-1 text-base font-semibold">Package</div>
            <div className="col-span-3 sm:grid sm:grid-cols-6 sm:gap-4 sm:items-center">
              <label
                htmlFor="country"
                className="col-span-1 block text-sm font-medium text-secondary-700 sm:mt-px"
              >
                Add Package
              </label>
              {/*<dt className="text-sm font-medium text-gray-500">Select an Agreement</dt>*/}
              <div className="sm:col-span-5 w-full items-center text-sm text-secondary-900 ">
                <MedexCombobox
                  array={agreementPackages}
                  idKey="package.skuId"
                  nameKey="package.skuName"
                  onSelect={packageSelectionhandler}
                  clearOnSelection={true}
                />
              </div>
              {/* <div className="mb-6 mr-20">{loader ? <Loader /> : null}</div> */}
            </div>
          </div>
        ) : null}

        {/* <Slider show={show} setShow={setShow} tableItemData={tableItemData} /> */}
        <AgreementSlider
          apiData={apiData}
          show={show}
          setShow={setShow}
          agreementData={selectedAgreement}
        />
      </div>
      <div>
        <AlertMesseages
          message={alertMessage}
          open={open}
          setOpen={setOpen}
          apiSchemaData={apiData}
        />
      </div>
    </>
  );
};
export default BillInfo;
