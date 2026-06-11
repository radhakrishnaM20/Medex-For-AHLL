//@ts-nocheck
import { NextRouter, useRouter } from "next/router";
import { useState, useEffect, useRef, useReducer } from "react";
import { Button, message, Tooltip } from "antd";
import { InformationCircleIcon, PaperClipIcon } from "@heroicons/react/outline";
import { nanoid } from "nanoid";
import moment from "moment";

import { useAppSelector } from "../../redux/hooks";
import blobService from "../../services/blob.service";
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
import iamService from "../../services/iam.service";
import { onItemSelectionHadler } from "../../utilities/onItemSelection";
import { Sku_Type } from "../../models/MedexSku";
import { returnNumberInDecimal } from "./ReUsableFunctions";
import DebounceSelect from "../../common/DebounceSelect/DebounceSelect";
import { RootState } from "../../redux/store";

import "antd/dist/antd.css";

type agreementsStateType = {
  agreementsList: any[];
  selectedAgreement: any;
  packagesList: any[];
  selectedPackage: any;
}

const agreementsReducer = (state: agreementsStateType, action: any) => {
  switch (action.type) {
    case "agreements-list":
      return { ...state, agreementsList: action.value };
    case "selected-agreement":
      return { ...state, selectedAgreement: action.value };
    case "packages-list":
      return { ...state, packagesList: action.value };
    case "selected-package":
      return { ...state, selectedPackage: action.value };
    default:
      return { ...state };
  }
}

const initialAgreementState = { agreementsList: [], selectedAgreement: null, packagesList: [], selectedPackage: null };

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
  // state variables
  const loggedInUser = useAppSelector((state: RootState) => state.loggedInUserInfo);
  // component variables
  const router: NextRouter = useRouter();
  const fileInputRef = useRef<any>(null);
  const [agreementsState, agreementsDispatch] = useReducer(agreementsReducer, initialAgreementState);
  const [show, setShow] = useState<boolean>(false);
  const [blobUrl, setBlobUrl] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [employeeDocuments, setEmployeeDocuments] = useState<any>({});


  const getAgreementsAfterSaveAsDraft = async () => {
    // debugger;
    const agreement = apiData?.agreementInfo;
    if (
      // agreementPackages.length < 1 &&
      apiData?.status == MedexOrderStatus.OPEN
    ) {
      agreementsDispatch({ type: "agreements-list", value: [{ ...agreement, label: agreement?.agreementName, value: agreement?.agreementId }] });
      agreementsDispatch({ type: "selected-agreement", value: { label: agreement?.agreementName, value: agreement?.agreementId } });
    }
  };



  const agreementSelectionhandler = async (agreement: any) => {
    setShown(false);
    setDocumentsRequired(false);
    setDiscountInfo({});
    setBlobUrl([]);
    setTableItemData([]);

    const facilityId = apiData?.facilityInfo?.facilityId;

    /* ---------- Filter Rate Cards By Facility ---------- */
    const filterByFacility = (cards: any[] = []) =>
      cards.filter((card: any) =>
        card?.appliedFacilities?.some(
          (fac: any) => fac?.facilityId === facilityId
        )
      );

    const objRateCardsByFacility = filterByFacility(agreement?.rateCards);
    const objCntRateCardsByFacility = filterByFacility(agreement?.cntRateCards);

    /* ---------- Sponsorship Percent ---------- */
    const sponsorshipPercent =
      agreement?.from === "dependentCollection"
        ? agreement?.dependentAgreementPercentage
        : agreement?.sponsershipPercentage;

    /* ---------- Agreement Info ---------- */
    const agreementInfo = {
      agreementId: agreement?.agreementId,
      agreementName: agreement?.agreementName,
      sponsorshipPercent: sponsorshipPercent || agreement?.sponsershipPercentage,
      effectiveFrom: agreement?.effectiveFrom,
      effectiveTo: agreement?.effectiveTo,
      supportingDocuments: agreement?.documents,
      instructionsForBilling: agreement?.instructionsForBilling,
      isActive: agreement?.isActive,
      isRetailBillApplied: agreement?.isRetailBillApplied,
      cntRateCards: objCntRateCardsByFacility,
      discountPlans: agreement?.discountPlans,
      rateCards: objRateCardsByFacility,
      isdiscretionaryDiscount: agreement?.isDiscretionaryDiscount,
    };

    /* ---------- Set Agreement State ---------- */
    setSelectedAgreement({ ...agreementInfo });

    setBillInstructions(
      agreement?.billingInstructions || agreement?.instructionsForBilling
    );

    /* ---------- Default Discount Info ---------- */
    let tempDiscountInfo: any = {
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
      discCategoryType: "",
    };

    /* ---------- Fetch Discount Plan Info ---------- */
    if (agreement?.discountPlans?.length === 1) {
      const planId = agreement?.discountPlans?.[0]?.planId;

      const planInfo = await iamService.getDiscountPlanInfo(planId);
      const discountPlan = planInfo?.data?.discountPlan;

      const planCategory =
        discountPlan?.planCategory || discountPlan?.planName;

      tempDiscountInfo = {
        ...tempDiscountInfo,
        isApprovalRequired: discountPlan?.isApprovalRequired,
        isDocumentsRequired: discountPlan?.isDocumentsRequired,
        planCategory,
        planId: discountPlan?.planId,
        planName: discountPlan?.planName,
        discountRules: discountPlan?.discountRules,
        discountStatus: discountPlan?.isApprovalRequired
          ? DiscountStatus.pending
          : DiscountStatus.canProceed,
        discCategoryType: planCategory,
      };

      setDiscountInfo({ ...discountPlan });
    }

    /* ---------- Update API Schema ---------- */
    setApiSchemaData((prev: any) => ({
      ...prev,
      agreementInfo,
      discountInfo: tempDiscountInfo,
    }));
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

  const isCorporateNamesHandler = (skuInclusion: any) => {
    setShown(false);

    const pkg = skuInclusion?.package;
    const facility = loggedInUser?.decodedTokenInfo?.facility;

    if (tableItemData?.some((res: any) => res?.itemId === pkg?.skuId)) {
      message.error(`Item Already Exist..!`, 5);
      return;
    }

    if (!pkg?.inclusions?.length) {
      setAlertMessage(
        "Please Add Inclusions in this Package and try again once...!"
      );
      setOpen(true);
      return;
    }

    const targetFacilityInfo = {
      facilityId: facility?.facilityId,
      facilityName: facility?.facilityName,
      facilityDisplayId: facility?.facilityDisplayId,
      facilityCode: facility?.facilityCode,
    };

    const agreementInfo = {
      agreementId: apiData?.agreementInfo?.agreementId,
      agreementName: apiData?.agreementInfo?.agreementName,
    };

    const quantity = pkg?.quantity || 1;
    const price = Number(pkg?.skuPrice) * quantity;

    /* ---------------- Inclusions ---------------- */

    const inclusions = [
      ...new Map(
        (pkg?.inclusions || []).map((inc: any) => [
          inc?.skuId,
          {
            itemDisplayId: inc?.skuDisplayId,
            itemId: inc?.skuId,
            itemName: inc?.skuName,
            itemCode: inc?.skuCode,
            departmentInfo: inc?.departmentInfo,
            sampleTypeInfo: inc?.sampleTypeInfo,
            itemDescription: inc?.skuDescription,
            itemType: inc?.skuType,
            isCombinedTest: inc?.isCombinedTest,
            isConsentRequired: inc?.isConsentRequired,
            serviceType: inc?.serviceType,
            status: LineItemStatus.CREATED,
            cancelRequestRaised: false,
            statusLog: [],
            unitPrice: Number(inc?.skuPrice),
            quantity: inc?.quantity || 1,
            price: Number(inc?.skuPrice),
            group: {
              groupId: inc?.skuGroup?.skuGroupId,
              groupName: inc?.skuGroup?.skuGroupName,
            },
            subGroup: {
              subGroupId: inc?.skuSubGroup?.skuSubGroupId,
              subGroupName: inc?.skuSubGroup?.skuSubGroupName,
            },
            contrast: inc?.contrast,
            requiredFilms: inc?.requiredFilms,
            suggestedScmItems: inc?.suggestedScmItems,
            filmsUsed: inc?.filmsUsed,
            taxGroupInfo: inc?.taxGroup || "",
          },
        ])
      ).values(),
    ];

    /* ---------------- Discount ---------------- */

    const discountApplicableInfo = {
      isDiscountApplicable: pkg?.isDiscountApplicable || false,
      discountType: DiscountType.PERCENTAGE,
      discount: pkg?.discountPercent || 0,
    };

    /* ---------------- Agreement Data ---------------- */

    const selectedAgreementValue =
      agreementsState?.selectedAgreement?.value?.split("~") || [];

    const agreementData = agreementsState?.agreementsList?.find(
      (item: any) =>
        item?.agreementId === selectedAgreementValue?.[0] &&
        item?.agreementName === selectedAgreementValue?.[1]
    );

    const sponsorshipPercent =
      agreementData?.from === "dependentCollection"
        ? agreementData?.dependentAgreementPercentage
        : agreementData?.sponsershipPercentage ||
        apiData?.agreementInfo?.sponsorshipPercent;

    /* ---------------- Line Item Schema ---------------- */

    const lineItemsSchema = {
      agreementInfo,
      itemId: pkg?.skuId,
      itemDisplayId: pkg?.skuDisplayId,
      itemName: pkg?.skuName,
      itemCode: pkg?.skuCode,
      itemDescription: pkg?.skuDescription,
      itemType: pkg?.skuType,
      serviceType: pkg?.serviceType,
      packageCategory: pkg?.packageCategory,
      capAppointmentPackageId: pkg?.capAppointmentPackageId || null,

      sponsorshipInfo: { sponsorship: sponsorshipPercent },

      chargeHeadInfo: {
        chargeHeadId: pkg?.chargeHeadInfo?.chargeHeadId,
        chargeHeadName: pkg?.chargeHeadInfo?.chargeHeadName,
      },

      departmentInfo: pkg?.departmentInfo,
      inclusions,

      status: LineItemStatus.CREATED,
      cancelRequestRaised: false,
      statusLog: [],

      unitPrice: Number(pkg?.skuPrice),
      quantity,
      price,

      group: {
        groupId: pkg?.skuGroup?.skuGroupId,
        groupName: pkg?.skuGroup?.skuGroupName,
        sacNumber: pkg?.skuGroup?.sacNumber,
      },

      subGroup: {
        subGroupId: pkg?.skuSubGroup?.skuSubGroupId,
        subGroupName: pkg?.skuSubGroup?.skuSubGroupName,
      },

      netValue: price,
      targetFacilityInfo,
      taxGroupInfo: pkg?.taxGroup,

      discountInfo: discountApplicableInfo,
      customerAmount: 0,

      isDiscountApplicable: pkg?.isDiscountApplicable,

      discountRules:
        selectedAgreement?.discountPlan?.length === 1
          ? selectedAgreement?.discountPlan?.[0]?.discountRules
          : [],

      totalAfterDiscount: price,

      sponsorshipAmount:
        Number(apiData?.agreementInfo?.sponsorshipPercent) === 100
          ? price
          : price *
          ((100 - Number(apiData?.agreementInfo?.sponsorshipPercent)) / 100),
    };

    /* ---------------- Update Table ---------------- */

    const updatedTable = [...tableItemData, lineItemsSchema];

    /* ---------------- Apply Discount ---------------- */

    if (selectedAgreement?.discountPlans?.length === 1) {
      applyDiscountPlan(apiData?.discountInfo, updatedTable);
    } else if (
      apiData?.discountInfo?.planCategory ===
      DiscountApplyingAs.DiscretionaryDiscount
    ) {
      applyDiscountForDiscretionaryDiscount(
        apiData?.discountInfo,
        updatedTable
      );
    } else {
      applyDiscountPlan(apiData?.discountInfo, updatedTable);
    }

    setTableItemData(updatedTable);
  };

  const applyDiscountForDiscretionaryDiscount = async (
    discount: any,
    lineItems: any
  ) => {
    let tempApiData = { ...apiData };
    let registrationFee = 0;
    let tempTotalAfterDiscount = 0;

    const discountValue = Number(discount?.discountInfo?.discountValue);

    const updatedTableItemData = lineItems.map((item: any) => {

      if (item.itemType !== Sku_Type.REGISTRATION) {
        item = applyExistingDiscount(item);
        item = applyDiscretionaryDiscount(item, discountValue);

        tempTotalAfterDiscount =
          apiData?.totalAfterDiscount -
          (apiData?.totalAfterDiscount * discountValue) / 100;

        tempApiData.totalAfterDiscount = tempTotalAfterDiscount
          ? Number(tempTotalAfterDiscount.toFixed(2))
          : tempTotalAfterDiscount;

      } else {
        const result = handleRegistrationItem(item);
        item = result.item;
        registrationFee = result.registrationFee;
      }

      updateDiscountStatus(discount, tempApiData, lineItems, item);

      return { ...item };
    });

    tempApiData.totalAfterDiscount = tempTotalAfterDiscount + registrationFee;

    apiData.lineItems = updatedTableItemData;

    setTableItemData(updatedTableItemData);
    setApiSchemaData(tempApiData);
    setDiscountInfo({ ...discount });
  };

  const getDiscounntValue = (itemData: any, item: any) => {

    const sortedDiscountRules =
      item?.discountRules?.sort((a: any, b: any) => b?.priority - a?.priority) || [];

    const discObject = sortedDiscountRules.filter((obj: any) =>
      obj.applicableToId === itemData?.chargeHeadInfo?.chargeHeadId ||
      obj.applicableToId === itemData?.group?.groupId ||
      obj.applicableToId === itemData?.subGroup?.subGroupId ||
      obj.applicableToId === itemData?.itemId
    );

    if (!discObject.length) {
      return {
        discountType: DiscountType?.PERCENTAGE,
        discountValue: 0,
      };
    }

    const matchedRule = discObject.find((rule: any) => {

      if (
        rule?.applicableType === DISCOUNT_APPLICABLE_TYPE.CHARGEHEAD &&
        itemData?.chargeHeadInfo?.chargeHeadId === rule?.applicableToId
      ) return true;

      if (
        rule?.applicableType === DISCOUNT_APPLICABLE_TYPE.SKU_GROUP &&
        itemData?.group?.groupId === rule?.applicableToId
      ) return true;

      if (
        rule?.applicableType === DISCOUNT_APPLICABLE_TYPE.SKU_SUB_GROUP &&
        itemData?.subGroup?.subGroupId === rule?.applicableToId
      ) return true;

      if (
        rule?.applicableType === DISCOUNT_APPLICABLE_TYPE.SKU &&
        itemData?.itemId === rule?.applicableToId
      ) return true;

      return false;
    });

    return {
      discountType: matchedRule?.discountType,
      discountValue: matchedRule?.discountValue,
      discountRule: matchedRule,
    };
  };

  const applyDiscountPlan = async (discountPlanInfo: any, lineItems: any) => {

    let tempTableItemData = [...lineItems];
    setTableItemData([...lineItems]);

    if (
      apiData?.discountInfo?.planId !== undefined &&
      apiData?.discountInfo?.planCategory !== DiscountApplyingAs?.DiscretionaryDiscount
    ) {

      if (apiData?.discountInfo?.planName) {

        for (const lineItem of tempTableItemData) {

          if (lineItem?.discountInfo?.isDiscountApplicable === true) {

            const { discountType, discountValue, discountRule }: any =
              await getDiscounntValue(
                lineItem,
                apiData?.discountInfo || selectedAgreement?.discountPlans?.[0]
              );

            lineItem.discountInfo.discountType =
              discountType || DiscountType?.PERCENTAGE;

            lineItem.discountInfo.discount =
              discountValue || 0;

            lineItem.discountInfo.discountRule = discountRule;
          }
        }
      }

      let appliedDiscountRuleCount = 0;

      tempTableItemData.forEach((item: any) => {
        if (item?.discountInfo?.discountRule) {
          appliedDiscountRuleCount++;
        }
      });

      if (appliedDiscountRuleCount) {

        let priceOfItemLessThanDiscount = false;

        tempTableItemData.forEach((res: any) => {

          if (!res?.discountInfo?.isDiscountApplicable) return;

          const itemTotal = res?.unitPrice * res?.quantity;

          if (res?.discountInfo?.discountType === DiscountType.PERCENTAGE) {

            res.priceAfterDiscount =
              itemTotal -
              (itemTotal * res?.discountInfo?.discount) / 100;

            res.priceAfterDiscount =
              returnNumberInDecimal(res?.priceAfterDiscount);

          } else if (res?.discountInfo?.discountType === DiscountType.RUPEE) {

            let tempPriceAfterDiscount =
              itemTotal - res?.discountInfo?.discount;

            if (tempPriceAfterDiscount < 0) {

              itemsFromRateCard?.forEach((rateCardItem: any) => {

                if (
                  rateCardItem?.sku?.skuId == res.itemId &&
                  rateCardItem?.rateCardId == res?.rateCardInfo?.rateCardId
                ) {

                  res.discountInfo.discount =
                    rateCardItem?.sku?.discountPercent;

                  res.discountInfo.discountType =
                    DiscountType.PERCENTAGE;

                  res.priceAfterDiscount =
                    rateCardItem?.sku?.discountPercent
                      ? rateCardItem?.sku?.skuPrice *
                      rateCardItem?.sku?.skuQuantity -
                      (rateCardItem?.sku?.skuPrice *
                        rateCardItem?.sku?.skuQuantity *
                        rateCardItem?.sku?.discountPercent) /
                      100
                      : rateCardItem?.sku?.skuPrice;

                  res.priceAfterDiscount =
                    returnNumberInDecimal(res?.priceAfterDiscount);
                }
              });

              priceOfItemLessThanDiscount = true;

            } else {
              priceOfItemLessThanDiscount = false;
            }
          }
        });

        if (!priceOfItemLessThanDiscount) {

          let tempDiscInfo: any = {
            planId: discountPlanInfo?.planId,
            planCategory:
              discountPlanInfo?.planCategory || discountPlanInfo?.planName,
            planName: discountPlanInfo?.planName,
            isApprovalRequired: discountPlanInfo?.isApprovalRequired,
            isDocumentsRequired: discountPlanInfo?.isDocumentsRequired,
            discountRules: discountPlanInfo?.discountRules,
          };

          tempDiscInfo.discountStatus =
            discountPlanInfo?.isApprovalRequired
              ? DiscountStatus.pending
              : DiscountStatus.canProceed;

          apiData.discountInfo = tempDiscInfo;

          setTableItemData([...tempTableItemData]);
          setApiSchemaData({ ...apiData });

        } else {

          message.error(
            `Discount not applicable for items which has less price than discount.`,
            5
          );
        }

      } else {

        message.warning(
          `Discount plan is not applicable to any of the items.`,
          5
        );
      }

    } else {

      applyDiscountForDiscretionaryDiscount(
        discountPlanInfo,
        tempTableItemData
      );
    }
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

  useEffect(() => {
    if (apiData?.supportedDocuments?.length > 0) {
      setBlobUrl(() => apiData?.supportedDocuments);
    }
    if (apiData?.agreementInfo?.agreementId) {
      getAgreementsAfterSaveAsDraft();
    }
  }, [
    apiData?.agreementInfo?.agreementName,
    apiData?.supportedDocuments?.length,
    billInstructions?.length,
    blobUrl,
  ]);

  
  async function handleAgreementName(val: any): Promise<any[]> {
    if (val && val?.length >= 3) {
      const response = await sponsorsService.getAgreementBySponsorId(apiData?.employerInfo?.employerId, val);
      agreementsDispatch({ type: "agreements-list", value: response?.agreements });
      // debugger;
      const agreements = response?.agreements.map((item: any) => { return { label: item.agreementName, value: `${item.agreementId}~${item?.agreementName}` } });
      return [...agreements];
    } else {
      agreementsDispatch({ type: "agreements-list", value: [] });
      return [];
    }
  }

  async function handleAgreementSelection(val: any) {
    try {
      agreementsDispatch({ type: "selected-agreement", value: val ? val : null });
      if (val) {
        // debugger;
        const selectedAg = agreementsState?.agreementsList?.find((item: any) => item.agreementId === val?.value?.split('~')[0] && item?.agreementName === val?.value?.split('~')[1]);

        const selectedAgForRetail = agreementsState?.agreementsList?.find((item: any) => ((item?.cntRateCards?.length > 0 || item?.discountPlans?.length > 0 || item?.rateCards?.length > 0) && item.agreementId === val?.value?.split('~')[0]));

        if (selectedAgForRetail) {
          selectedAg.cntRateCards = selectedAgForRetail?.cntRateCards;
          selectedAg.rateCards = selectedAgForRetail?.rateCards;
          selectedAg.discountPlans = selectedAgForRetail?.discountPlans;
          selectedAg.isRetailBillApplied = true;
        }
        console.log(selectedAg, "selectedAgselectedAgselectedAg");
        setSelectedAgreement(selectedAg);
        await agreementSelectionhandler(selectedAg);
        setBillInstructions((billInstructions: any) =>
          selectedAg?.billingInstructions
            ? selectedAg?.billingInstructions
            : selectedAg?.instructionsForBilling
        );
      } else {
        setDiscountInfo({});
        setBlobUrl((blobUrl) => []);
        setTableItemData(() => []);
        setSelectedAgreement(null);
      }
    } catch (error: any) {
      console.error(error);
    }
  }

  async function handlePackageSearch(val: any) {
    // debugger;
    if (val && val?.length >= 3) {
      let packageRes: any = await sponsorsService.getPackagesByAgreementId(agreementsState.selectedAgreement.value?.split('~')[0], null, val);
      agreementsDispatch({ type: "packages-list", value: packageRes?.data?.agreement });
      let list: any = packageRes?.data?.agreement.map((item: any) => { return { label: item?.package?.skuName, value: item?.packageId } });
      return [...list];
    } else {
      agreementsDispatch({ type: "packages-list", value: [] });
      return [];
    }
  }

  function handlePackageSelection(val: any) {
    agreementsDispatch({ type: "selected-package", value: val ? val : null });
    if (val) {
      let selectedPackage = agreementsState.packagesList.find((item: any) => item.packageId === val.value);
      isCorporateNamesHandler(selectedPackage);
    }
  }

  console.log(apiData, "apidata-agreement details");

  return (
    <>
      <div className="w-full">
        <div className="pb-2 flex flex-col gap-1">
          <div className="text-base font-semibold">
            Agreement Details:
          </div>
          <div className="flex gap-1 items-end gap-4 w-full">
            <div className="flex flex-col gap-1 w-2/3">
              <label htmlFor="agreementName" className="text-md font-semibold">Agreement Name</label>
              {
                (apiData.status === MedexOrderStatus.NEW ||
                  apiData.status === MedexOrderStatus.OPEN) &&
                  (apiData?.discountInfo?.discountStatus !==
                    DiscountStatus?.approved ||
                    apiData?.discountInfo?.discountStatus === "" ||
                    !apiData?.discountInfo?.discountStatus) ?
                  <DebounceSelect value={agreementsState.selectedAgreement} allowClear onChange={handleAgreementSelection} placeholder="Search and Select Agreement" noFoundContent={"No Agreements Found"} className="w-full" id="agreementName" fetchOptions={handleAgreementName} /> : <div className="mb-2 w-full text-md font-semibold italic">{apiData?.agreementInfo?.agreementName}</div>
              }

            </div>
            {selectedAgreement?.agreementName ? (
              <div className="w-max">
                <Button
                  onClick={() => setShow(true)}
                  className="rounded-md bg-primary-300 border-primary-300 text-white font-semibold"
                >
                  View Agreement Info
                </Button>
              </div>
            ) : null}
          </div>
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
          <div className="py-2 flex flex-col gap-1">
            <div className="text-base font-semibold">Package Details:</div>
            <div className="flex flex-col gap-1">
              <label
                htmlFor="package"
                className="text-md font-semibold"
              >
                Package Name
              </label>
              <DebounceSelect id="package" value={null} className="w-1/2" fetchOptions={handlePackageSearch} onChange={handlePackageSelection} allowClear placeholder="Search and Select the Package" />
            </div>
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
        {/* <AlertMesseages
          message={alertMessage}
          open={open}
          setOpen={setOpen}
          apiSchemaData={apiData}
        /> */}
      </div>
    </>
  );
};
export default BillInfo;
