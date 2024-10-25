import React, { useEffect, useState } from "react";
import router from "next/router";
import { useAppSelector } from "../../redux/hooks";
import moment from "moment";
import { PREFERENCE_TYPES } from "../../constants";
import ItemsList from "../Billing/ItemsList";
import BillTotal from "../Billing/BillTotal";
import PostBillDiscountDetails from "../Billing/PostBillDiscountDetails";
import BillAddDoctors from "../../components/Billing/BillAddDoctors";
import PrescribedDoctor from "../Billing/PrescribedDoctor";
import ConsultationForm from "../Billing/ConsultationForm";
import ApplyDiscount from "../Billing/ApplyDiscount";
import BillAddItem, { SearchItemFrom } from "../Billing/BillAddItem";
import { ordersSchema } from "../../schemaFiles/orders";
import {
    MedexOrderStatus,
    MedexOrderType,
    DiscountType,
    DiscountStatus,
    LineItemStatus,
    ApprovalType,
    ApprovalStatus,
    DiscountApplyingAs,
    TransactionSource,
    DISCOUNT_TYPES
} from "../../models/MedexOrder";
import { Sku_Type } from "../../models/MedexSku";
import iamService from "../../services/iam.service";
import { DISCOUNT_APPLICABLE_TYPE } from "../../models/MedexOrder";
import scmService from "../../services/scm.service";

function QuickEnquiry() {
    const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);
    const [facilityId, setFacilityId] = useState(
        loggedInUser?.decodedTokenInfo?.facility?.facilityId
    );
    const [checkOutButtonDisbale, setCheckOutButtonDisbale] = useState(false);
    const [cleardiscountButtonDisbale, setCleardiscountButtonDisbale] = useState(false);
    const [loading, setLoading] = useState(false);
    const apiSchemaFormat: any = ordersSchema;
    apiSchemaFormat.orderType = MedexOrderType?.RETAIL;
    apiSchemaFormat.status = MedexOrderStatus.OPEN;
    apiSchemaFormat.discountInfo = {};
    apiSchemaFormat.amountPaid = 0;
    apiSchemaFormat.orderId = null,
        apiSchemaFormat.status = MedexOrderStatus?.NEW;
    apiSchemaFormat.orderDisplayId = null;
    apiSchemaFormat.changelog = [];
    apiSchemaFormat.customerInfo.medexUID = null;
    apiSchemaFormat.customerInfo.appUserId = null;
    apiSchemaFormat.customerInfo.appUserDisplayId = null;
    apiSchemaFormat.customerInfo.fullName = null;
    apiSchemaFormat.customerInfo.phone = null;
    apiSchemaFormat.customerInfo.email = null;
    apiSchemaFormat.customerInfo.dobInEpoch = null;
    apiSchemaFormat.customerInfo.gender = null;
    apiSchemaFormat.customerInfo.address = null;
    apiSchemaFormat.customerInfo.appUserInfo = null;
    apiSchemaFormat.prescribedInfo.doctorId = "";
    apiSchemaFormat.prescribedInfo.doctorName = "";
    apiSchemaFormat.discountInfo = {};
    apiSchemaFormat.rateCardInfo.rateCardId = "";
    apiSchemaFormat.rateCardInfo.rateCardName = "";

    apiSchemaFormat.referralInfo.referralId = "";
    apiSchemaFormat.referralInfo.referralType = "";
    apiSchemaFormat.referralInfo.referralName = "";
    apiSchemaFormat.referralInfo.clientId = "";
    apiSchemaFormat.referralInfo.referralTypeId = "";
    apiSchemaFormat.referralInfo.contactInfo.address = "";
    apiSchemaFormat.referralInfo.contactInfo.email = "";
    apiSchemaFormat.referralInfo.contactInfo.phoneNumber = 0;

    apiSchemaFormat.genericDocumentsUpload = [];
    apiSchemaFormat.employerInfo = null;
    let refundInfoSchema = {
        accountName: "",
        accountNo: "",
        ifsc: "",
        bankName: "",
        accountType: "",
        refundMode: "",
        documents: [],
    };
    apiSchemaFormat.refundInfo = refundInfoSchema;
    apiSchemaFormat.employerInfo = {};

    let agreementSchema = {
        agreementId: "",
        agreementName: "",
        sponsorshipPercent: "",
    };
    apiSchemaFormat.agreementInfo = agreementSchema;

    apiSchemaFormat.lineItems = [];
    apiSchemaFormat.postBillDiscount = {};

    apiSchemaFormat.totalAmount = 0;
    apiSchemaFormat.employerToPay = 0;
    apiSchemaFormat.customerToPay = 0;
    apiSchemaFormat.amountPaid = 0;
    apiSchemaFormat.totalAfterDiscount = 0;
    apiSchemaFormat.totalPaidAmount = 0;
    apiSchemaFormat.dueAmount = 0;

    apiSchemaFormat.openInfo.openedAt = "";
    apiSchemaFormat.openInfo.openedBy = "";
    apiSchemaFormat.openInfo.description = "";

    apiSchemaFormat.closedInfo.closedAt = "";
    apiSchemaFormat.closedInfo.closedBy = "";
    apiSchemaFormat.closedInfo.description = "";
    apiSchemaFormat.sourceOfAwareness = {
        awarenessSourceName: "",
        awarenessSourceId: "",
    };
    apiSchemaFormat.cancelInfo.cancelledAt = "";
    apiSchemaFormat.cancelInfo.cancelledBy = "";
    apiSchemaFormat.cancelInfo.cancelReason = "";
    apiSchemaFormat.cancelInfo.description = "";
    apiSchemaFormat.checkoutId = null;
    apiSchemaFormat.payments = [];
    apiSchemaFormat.supportedDocuments = [];
    apiSchemaFormat.orderBillId = null;
    apiSchemaFormat.valueTransferInfo = {
        lineItems: [],
        rejectInfo: {
            rejectedAt: 0,
            rejectedBy: "",
            rejectedReason: "",
            description: "",
        },
    };
    apiSchemaFormat.visitDisplayId = null;
    apiSchemaFormat.invoiceInfo = null;
    apiSchemaFormat.refundPatientDepositInfo = [];
    apiSchemaFormat.valueTransferRefundedAmount = 0;
    apiSchemaFormat.refundAmount = 0;
    apiSchemaFormat.valueTransferedOrderCount = 0;
    apiSchemaFormat.valueTransferOrderId = null;
    apiSchemaFormat.valueTransferredOrderId = null;
    apiSchemaFormat.invoiceBlobUrl = "";
    apiSchemaFormat.billType = '';
    apiSchemaFormat.visitId = null;
    const [discountApprover, setDiscountApprover] = useState();
    const [apiSchemaData, setApiSchemaData] = useState(apiSchemaFormat);
    const [itemsFromRateCard, setItemsFromRateCard] = useState([]);
    const [tableItemData, setTableItemData] = useState<any>([]);
    const [consultationData, setConsultationData] = useState<any>({});
    const [openConsultation, setOpenConsultation] = useState(false);
    const [mappedItems, setMappedItems] = useState<any>();
    const [getDiscountStatus, setGetDiscountStatus] = useState(true);
    const [cancelledItems, setCancelledItems] = useState<any>([]);
    const [actionDisabled, setActionDisabled] = useState(false);
    const [isSelectedDiscretionaryDiscount, setIsSelectedDiscretionaryDisocunt] =
        useState(false);
    const [alertMessageForDiscount, setAlertMessageForDisocunt] = useState("");
    const [parameters, setParameters] = useState<any>([]);
    const [attachmentInfo, setAttachementInfo] = useState<any>([]);
    const [discountInfo, setDiscountInfo] = useState<any>({});
    const [isDiscountCleared, setIsDiscountCleared] = useState(false);
    const [totalAmount, setTotalAmount] = useState();
    const [dueAmountForEmail, setDueAmountForEmail] = useState(0.00);
    const [totalAfterDiscountForEmail, setTotalAfterDiscountForEmail] =
        useState(0);
    const [amountPaidForEmail, setAmountPaidForEmail] = useState(0.00);
    const [totalAmountForEmail, setTotalAmountForEmail] = useState(0.00);
    const [alertMessageStatusForDisocunt, setAlertMessageStatusForDisocunt] =
        useState(false);

    const applyDiscountForDiscretionaryDiscount = async (discount: any, lineItems: any) => {

        let tempApiData = { ...apiSchemaData };
        const updatedTableItemData: any = [];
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

            updatedTableItemData.push({ ...presentItem });
        }
        tempApiData.totalAfterDiscount = tempTotalAfterDiscount + registrationFee;
        apiSchemaData.lineItems = updatedTableItemData
        setTableItemData(() => updatedTableItemData);
        setApiSchemaData({ ...tempApiData })
    };
    const [checkoutHide, setCheckoutHide] = useState(false);
    const [totalRefundableAmount, setTotalRefundableAmount] = useState(0.00);
    const [totalRefundedAmount, setTotalRefundedAmount] = useState(0.00);
    const [refundableAmountForEmail, setRefundableAmountForEmail] = useState(0.00);
    const [
        authorityApproverForDiscretionary,
        setAuthorityApproverForDiscretionary,
    ] = useState("");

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
            } else if (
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

        setGetDiscountStatus(() => true);

        // console.log(discountPlanInfo, lineItems, "input data while applying disc plan")
        let tempTableItemData: any = [...lineItems];
        setTableItemData(() => lineItems);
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
                tempTableItemData?.map((res: any) => {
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
                                res.unitPrice * res.quantity - res?.discountInfo?.discount;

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
                    apiSchemaData.discountInfo = tempDiscInfo
                    // console.log("tempTableItemData999", tempTableItemData, apiSchemaData)
                    setTableItemData(() => tempTableItemData);
                    setApiSchemaData({ ...apiSchemaData })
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
            applyDiscountForDiscretionaryDiscount(discountPlanInfo, lineItems);
        }
    }

    const onItemSelected = async (items: any) => {
        // console.log("selected Line Item retail", items)
        // alert(`${JSON.stringify(discountInfo)}`);
        items.skuPrice = 0;
        const getSkuData = await iamService.getSkuDetailsFromSkuIdAndRateCardId(
            items.rateCardId,
            items?.sku?.skuId
        ); //await axios.get(`${process.env.NEXT_PUBLIC_MEDEX_IAM}/${items.rateCardId}/sku/${items?.sku?.skuId}`)
        // console.log(getSkuData, "getSkuData-123");
        items.sku = getSkuData?.data?.ratecardSku?.sku;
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

        // if (disco) isDiscountApplicable
        // console.log("items?.sku?.isDiscountApplicable", items?.isDiscountApplicable)

        let discountApplicableInfo = {
            isDiscountApplicable: items?.sku?.isDiscountApplicable
                ? items?.sku?.isDiscountApplicable
                : items?.isDiscountApplicable ? items?.isDiscountApplicable : false,
            discountType: DiscountType.PERCENTAGE,
            discount: items?.sku?.discountPercent ? items?.sku?.discountPercent : 0,
        };

        itemStatus = tableItemData?.some((obj: any) => obj.itemId === items?.sku?.skuId && obj?.rateCardInfo?.rateCardId === items?.rateCardId);

        if (!itemStatus) {
            if (items?.sku?.parameters?.length > 0) {
                items?.sku?.parameters?.map((params: any) => {
                    let objparamsSchema: any = {
                        parameterType: params,
                        parameterValue: "",
                    };
                    parameters.push({ ...objparamsSchema });
                    //   objparamsSchema = {
                    //     parameterType: "",
                    //     parameterValue: "",
                    //   };
                });
                setParameters(parameters);
            }

            if (items?.sku?.attachments?.length > 0) {
                items?.sku?.attachments?.map((params: any) => {
                    let objAttachsSchema: any = {
                        documentType: params,
                        documentUrl: "",
                    };
                    attachmentInfo.push({ ...objAttachsSchema });
                    //   objAttachsSchema = {
                    //     documentType: "",
                    //     documentUrl: "",
                    //   };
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
                };
            const chargeHeadInfo = {
                chargeHeadId: items?.sku?.chargeHeadInfo?.chargeHeadId ? items?.sku?.chargeHeadInfo?.chargeHeadId : items?.chargeHeadInfo?.chargeHeadId,
                chargeHeadName: items?.sku?.chargeHeadInfo?.chargeHeadName ? items?.sku?.chargeHeadInfo?.chargeHeadName : items?.chargeHeadInfo?.chargeHeadName,
            };
            const careProviderInfo = {
                careProviderId: items?.doctorId,
                careProviderName: items?.doctorName,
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
                minimumUnitPrice: 0,
                maximumUnitPrice: 0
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

            if (items?.sku?.skuType === Sku_Type.PACKAGE) {
                let inclusions: any = [];
                for (let j = 0; j < items?.sku?.inclusions?.length; j++) {
                    let objInclusionsSchema: any = {};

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

            apiSchemaData.rateCardInfo.rateCardName = items?.rateCardName;
            apiSchemaData.rateCardInfo.rateCardId = items?.rateCardId;

            setApiSchemaData({ ...apiSchemaData });
            tableItemData.push({ ...lineItemsSchema });
        }
        setTableItemData([...tableItemData]);

        // console.log(apiSchemaData?.discountInfo, tableItemData, discountInfo, "discountInfodiscountInfo")
        if (apiSchemaData?.discountInfo?.planCategory === DiscountApplyingAs.DiscretionaryDiscount) {
            // console.log("applying disc disc")
            applyDiscountForDiscretionaryDiscount(apiSchemaData?.discountInfo, tableItemData)
        }
        else if ((discountInfo?.planId)) {
            // console.log("applying line item wise disc", discountInfo)
            applyDiscountPlan(discountInfo, tableItemData)
        }

        return tableItemData;
    };
    // console.log(discountInfo, apiSchemaData, "disocuntInfoooooo");
    const refreshEnquiry = async () => {
        setTableItemData(() => []);
        setMappedItems(() => []);
        setIsDiscountCleared(() => true);
        setIsSelectedDiscretionaryDisocunt(() => false);
        setDiscountInfo(() => { });
        // setGetDiscountStatus(() =>false);
        apiSchemaData.discountInfo = {}
    };

    return (
        <div>
            <div className="col-span-1 flex justify-between">
                <h3 className="text-lg leading-6 font-medium text-gray-900 mt-2 ml-3">
                    Quick Enquiry
                </h3>
            </div>
            <div className="flex flex-col h-screen">
                <div>
                    {
                        <BillAddItem
                            searchItemFrom={SearchItemFrom.RATE_CARD}
                            rateCardId={apiSchemaData?.rateCardInfo?.rateCardId}
                            onItemSelected={onItemSelected}
                            orderType={MedexOrderType?.RETAIL}
                            itemsFromRateCard={itemsFromRateCard}
                            setItemsFromRateCard={setItemsFromRateCard}
                            tableItemData={tableItemData}
                            setTableItemData={setTableItemData}

                        />
                    }
                </div>
                <div>
                    {
                        <BillAddDoctors
                            searchItemFrom={SearchItemFrom.RATE_CARD}
                            rateCardId={apiSchemaData?.rateCardInfo?.rateCardId}
                            onItemSelected={onItemSelected}
                            consultationData={consultationData}
                            orderType={MedexOrderType?.RETAIL}
                            itemsFromRateCard={itemsFromRateCard}
                            setItemsFromRateCard={setItemsFromRateCard}
                            open={openConsultation}
                            setOpen={setOpenConsultation}
                            tableItemData={tableItemData}
                        />
                    }
                    <div className="flex justify-between pl-2 pb-2 border-t">
                        <div
                            className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                            data-tip="Reload"
                        >
                            <button
                                type="submit"
                                onClick={(e) => refreshEnquiry()}
                                className={
                                    "inline-flex items-center px-4 py-2 mr-6 mt-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                                }
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth="1.5"
                                    stroke="currentColor"
                                    className="w-6 h-6"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
                                    />
                                </svg>
                            </button>
                        </div></div>
                    <ItemsList
                        ApiData={apiSchemaData}
                        setTableItemData={setTableItemData}
                        tableItemData={tableItemData}
                        mappedItems={mappedItems}
                        setMappedItems={setMappedItems}
                        isDiscountEnabled={getDiscountStatus}
                        cancelledItems={cancelledItems}
                        setCancelledItems={setCancelledItems}
                        cancelApproval={true}
                        setActionDisabled={setActionDisabled}
                        actionDisabled={actionDisabled}
                        applyDiscountPlan={applyDiscountPlan}
                        discountInfo={discountInfo}
                        applyDiscountForDiscretionaryDiscount={applyDiscountForDiscretionaryDiscount}
                        setCheckOutButtonDisbale={setCheckOutButtonDisbale}
                        setLoading={setLoading}
                    />
                    {
                        tableItemData?.length > 0 && <ApplyDiscount
                            // applyDiscount={applyDiscount}
                            discountInfo={discountInfo}
                            setDiscountInfo={setDiscountInfo}
                            apiSchemaData={apiSchemaData}
                            setApiSchemaData={setApiSchemaData}
                            tableItemData={tableItemData}
                            setTableItemData={setTableItemData}
                            itemsFromRateCard={itemsFromRateCard}
                            setItemsFromRateCard={setItemsFromRateCard}
                            setIsDiscountCleared={setIsDiscountCleared}
                            applyDiscountForDiscretionaryDiscount={applyDiscountForDiscretionaryDiscount}
                            isSelectedDiscretionaryDiscount={isSelectedDiscretionaryDiscount}
                            setIsSelectedDiscretionaryDisocunt={setIsSelectedDiscretionaryDisocunt}
                            discountApprover={discountApprover}
                            setDiscountApprover={setDiscountApprover}
                            setAuthorityApproverForDiscretionary={setAuthorityApproverForDiscretionary}
                            setCheckOutButtonDisbale={setCheckOutButtonDisbale}
                            setCleardiscountButtonDisbale={setCleardiscountButtonDisbale}
                            cleardiscountButtonDisbale={cleardiscountButtonDisbale}
                        />
                    }
                    {
                        tableItemData?.length > 0 ? (

                            <BillTotal
                                apiSchemaData={apiSchemaData}
                                setApiSchemaData={setApiSchemaData}
                                tableItemData={tableItemData}
                                setTotalAmount={setTotalAmount}
                                mappedItems={mappedItems}
                                isDiscountEnabled={getDiscountStatus}
                                setCheckoutHide={setCheckoutHide}
                                isSelectedDiscretionaryDiscount={isSelectedDiscretionaryDiscount}
                                setDueAmountForEmail={setDueAmountForEmail}
                                dueAmountForEmail={dueAmountForEmail}
                                setTotalAfterDiscountForEmail={setTotalAfterDiscountForEmail}
                                setAmountPaidForEmail={setAmountPaidForEmail}
                                setTotalAmountForEmail={setTotalAmountForEmail}
                                discountInfo={discountInfo}
                                setTotalRefundableAmount={setTotalRefundableAmount}
                                totalRefundableAmount={totalRefundableAmount}
                                totalRefundedAmount={totalRefundedAmount}
                                setTotalRefundedAmount={setTotalRefundedAmount}
                                setRefundableAmountForEmail={setRefundableAmountForEmail}
                            />
                        ) : null
                    }

                    <ConsultationForm
                        open={openConsultation}
                        setOpen={setOpenConsultation}
                        consultationData={consultationData}
                        onItemSelected={onItemSelected}
                        ApiData={apiSchemaData}
                    />
                </div>
            </div>
        </div>
    );
}
export default QuickEnquiry;

export const isFloat = (number: any) => {
    return Number(number) === number && number % 1 !== 0;
}

export const returnNumberInDecimal = (number: any) => {
    if (number && number >= 0) {
        if (isFloat(number)) {
            return Number(number.toFixed(2))
        } else {
            return Number(number + '.00')
        }
    }
    else if (number && number < 0) {
        number = - Number(number)
        if (isFloat(number)) {
            return Number(number.toFixed(2))
        } else {
            return Number(number + '.00')
        }
    }
    else {
        return Number(0.00)
    }

}