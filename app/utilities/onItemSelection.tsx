import moment from "moment";
import { useEffect } from "react";

// import { DiscountType, LineItemStatus, MedexOrderType } from "../models/MedexOrder";
// import { Sku_Type } from "../models/MedexSku";
// import iamService from "../services/iam.service";
// import scmService from "../services/scm.service";

// export const handleInputChange = (
//     event: React.ChangeEvent<HTMLInputElement>,
//     setState: React.Dispatch<React.SetStateAction<string>>
//   ) => {
//     setState(event.target.value);
//   };

  
//   export const onItemSelectionHadler = async(objItem:any,objTableItemData:[],setParameters:any,setAttachementInfo:any,parameters:any,attachmentInfo:any,apiSchemaData:any) => {
    
//     objItem.skuPrice = 0;
//     let getSkuData: any;
//     if (objItem?.sku?.skuId !== null && objItem?.sku?.skuId !== undefined) {
//       getSkuData = await iamService.getSkuDetailsFromSkuIdAndRateCardId(
//         objItem.rateCardId,
//         objItem?.sku?.skuId
//       );
//       console.log(getSkuData, "getSkuData-123");
//       objItem.sku = getSkuData?.data?.ratecardSku?.sku;
//     }
//     let itemStatus: boolean = false;
//     let compareId: any;

//     if (objItem?.sku?.skuType === Sku_Type.SCM_PACKAGE) {
//       let filters: any = {};
//       filters["location_id"] =
//         loggedInUser?.decodedTokenInfo?.facility?.facilityId;
//       let scm_item_ids: any = [];
//       objItem?.sku?.consumptionItems.map((scm: any) => {
//         scm_item_ids.push(scm.item_variant_id);
//       });
//       if (scm_item_ids?.length > 0)
//         filters["item_variant_id"] = scm_item_ids.toString();
//       filters["departmentId"] = objItem?.sku?.departmentInfo?.departmentId
//       console.log(filters, `filtersfiltersfilters`)

//       try {
//         await scmService.availableQuantity(filters);
//       } catch (error) {
//         console.log(error)
//       }
//     }

//     console.log("items?.sku?.isDiscountApplicable", objItem?.isDiscountApplicable)

//     let discountApplicableInfo = {
//       isDiscountApplicable: objItem?.sku?.isDiscountApplicable
//         ? objItem?.sku?.isDiscountApplicable
//         : objItem?.isDiscountApplicable ? objItem?.isDiscountApplicable : false,
//       discountType: DiscountType.PERCENTAGE,
//       discount: objItem?.sku?.discountPercent ? objItem?.sku?.discountPercent : 0,
//     };

//     itemStatus = objTableItemData?.some((obj: any) => obj?.itemId === objItem?.sku?.skuId && obj?.rateCardInfo?.rateCardId === objItem?.rateCardId);

//     if (!itemStatus) {
//       if (objItem?.sku?.parameters?.length > 0) {
//         objItem?.sku?.parameters?.map((params: any) => {
//           let objparamsSchema: any = {
//             parameterType: params,
//             parameterValue: "",
//           };
//           parameters.push(objparamsSchema);
//           objparamsSchema = {
//             parameterType: "",
//             parameterValue: "",
//           };
//         });
//         setParameters(parameters);
//       }

//       if (objItem?.sku?.attachments?.length > 0) {
//         objItem?.sku?.attachments?.map((params: any) => {
//           let objAttachsSchema = {
//             documentType: params,
//             documentUrl: "",
//           };
//           attachmentInfo.push(objAttachsSchema);
//           objAttachsSchema = {
//             documentType: "",
//             documentUrl: "",
//           };
//         });
//         setAttachementInfo(attachmentInfo);
//       }
//       const group: any = {
//         groupId: objItem?.skuGroup?.skuGroupId
//           ? objItem?.skuGroup?.skuGroupId
//           : objItem?.sku?.skuGroup?.skuGroupId,
//         groupName: objItem?.skuGroup?.skuGroupName
//           ? objItem?.skuGroup?.skuGroupName
//           : objItem?.sku?.skuGroup?.skuGroupName
//             ? objItem?.sku?.skuGroup?.skuGroupName
//             : "Consultation",
//         sacNumber: objItem?.sku?.skuGroup?.sacNumber,
//       };

//       const subGroup = {
//         subGroupId: objItem?.skuSubGroup?.skuSubGroupId
//           ? objItem?.skuSubGroup?.skuSubGroupId
//           : objItem?.sku?.skuSubGroup?.skuSubGroupId,
//         subGroupName: objItem?.skuSubGroup?.skuSubGroupName
//           ? objItem?.skuSubGroup?.skuSubGroupName
//           : objItem?.sku?.skuSubGroup?.skuSubGroupName
//             ? objItem?.sku?.skuSubGroup?.skuSubGroupName
//             : objItem?.speciality,
//       };

//       if (!apiSchemaData?.discountInfo?.planId) {
//       }
//       const targetFacilityInfo = objItem?.targetFacilityInfo?.facilityId
//         ? objItem?.targetFacilityInfo
//         : {
//           facilityId: apiSchemaData?.facilityInfo?.facilityId,
//           facilityName:
//             apiSchemaData?.facilityInfo?.facilityName,
//         };
//       const chargeHeadInfo = {
//         chargeHeadId: objItem?.sku?.chargeHeadInfo?.chargeHeadId ? objItem?.sku?.chargeHeadInfo?.chargeHeadId : items?.chargeHeadInfo?.chargeHeadId,
//         chargeHeadName: objItem?.sku?.chargeHeadInfo?.chargeHeadName ? objItem?.sku?.chargeHeadInfo?.chargeHeadName : items?.chargeHeadInfo?.chargeHeadName,
//       };
//       const careProviderInfo = {
//         careProviderId: objItem?.doctorId,
//         careProviderName: objItem?.doctorName,
//         careProviderDisplayId: objItem?.doctorDisplayId,
//         specialityInfo: {
//           specialityId: objItem?.specialityInfo?.specialityId,
//           specialityName: objItem?.specialityInfo?.specialityName
//             ? objItem?.specialityInfo?.specialityName
//             : objItem?.speciality,
//         },
//         visitType: objItem?.typeOfVisit,
//       };

//       let lineItemsSchema: any = {
//         rateCardInfo: {
//           rateCardId: objItem?.rateCardId,
//           rateCardName: objItem?.rateCardName,
//         },

//         itemId: objItem?.skuId
//           ? objItem?.skuId
//           : objItem?.sku?.skuId
//             ? objItem?.sku?.skuId
//             : objItem?.doctorId,
//         itemName: objItem?.skuName
//           ? objItem?.skuName
//           : objItem?.sku?.skuName
//             ? objItem?.sku?.skuName
//             : objItem?.doctorName,
//         itemCode: objItem?.skuCode ? objItem?.skuCode : objItem?.sku?.skuCode,
//         itemDisplayId: objItem?.doctorDisplayId ? objItem?.doctorDisplayId : objItem?.skuDisplayId ? objItem?.skuDisplayId : objItem?.sku?.skuDisplayId,
//         isIncrementAllowed: objItem?.isIncrementAllowed
//           ? objItem?.isIncrementAllowed
//           : objItem?.sku?.isIncrementAllowed,
//         isDecrementAllowed: objItem?.isDecrementAllowed
//           ? objItem?.isDecrementAllowed
//           : objItem?.sku?.isDecrementAllowed,
//         consumptionItems: objItem?.sku?.consumptionItems,
//         itemDescription: objItem?.skuDescription
//           ? objItem?.skuDescription
//           : objItem?.sku?.skuDescription,
//         itemType: objItem?.sku?.skuType ? objItem?.sku?.skuType : objItem?.skuType,
//         serviceType: objItem?.sku?.serviceType
//           ? objItem?.sku?.serviceType
//           : objItem?.serviceType,
//         chargeHeadInfo: chargeHeadInfo,
//         sampleTypeInfo: {
//           sampleTypeId: objItem?.sku?.sampleTypeInfo?.sampleTypeId
//             ? objItem?.sku?.sampleTypeInfo?.sampleTypeId
//             : objItem?.sampleTypeInfo?.sampleTypeId,
//           sampleTypeName: objItem?.sku?.sampleTypeInfo?.sampleTypeName
//             ? objItem?.sku?.sampleTypeInfo?.sampleTypeName
//             : objItem?.sampleTypeInfo?.sampleTypeName,
//         },
//         departmentInfo: {
//           departmentId: objItem?.sku?.departmentInfo?.departmentId
//             ? objItem?.sku?.departmentInfo?.departmentId
//             : objItem?.departmentInfo?.departmentId,
//           departmentName: objItem?.sku?.departmentInfo?.departmentName
//             ? objItem?.sku?.departmentInfo?.departmentName
//             : objItem?.departmentInfo?.departmentName,
//         },
//         contrast: objItem?.sku?.contrast,
//         requiredFilms: objItem?.sku?.requiredFilms,
//         suggestedScmItems: objItem?.sku?.suggestedScmItems,
//         filmsUsed: objItem?.sku?.filmsUsed,
//         isHomeCollectionApplicable: objItem?.sku?.isHomeCollectionApplicable,
//         isConsentRequired: objItem?.sku?.isConsentRequired,
//         isCombinedTest: objItem?.sku?.isCombinedTest,
//         careProviderInfo: careProviderInfo,
//         status: LineItemStatus.CREATED,
//         cancelRequestRaised: false,
//         parameters: parameters,
//         attachments: attachmentInfo,
//         inclusions: objItem?.sku?.inclusions
//           ? objItem?.sku?.inclusions
//           : objItem?.inclusions
//             ? objItem?.inclusions
//             : [],

//         unitPrice:
//         objItem?.sku?.skuPrice ||
//             (objItem?.newVisitTariff &&
//               objItem?.visitCharge &&
//               apiSchemaData?.orderType !== MedexOrderType.CUSTOM)
//             ? objItem?.sku?.skuPrice
//               ? objItem?.sku?.skuPrice
//               : objItem?.visitCharge
//             : objItem?.skuPrice,
//         quantity: objItem?.skuQuantity ? objItem?.sku?.itemQuantity : 1,
//         price:
//         objItem?.skuPrice * (objItem?.quantity ? objItem?.quantity : 1)
//             ? objItem?.skuPrice * (objItem?.quantity ? objItem?.quantity : 1)
//             : objItem?.sku?.skuPrice
//               ? objItem?.sku?.skuPrice *
//               (objItem?.sku?.quantity ? objItem?.sku?.quantity : 1)
//               : objItem?.visitCharge * 1
//                 ? objItem?.visitCharge * 1
//                 : objItem?.skuPrice,
//         group: group,
//         subGroup: subGroup,
//         taxGroupInfo: {
//           taxGroupId: objItem?.sku?.taxGroup?.taxGroupId
//             ? objItem?.sku?.taxGroup?.taxGroupId
//             : objItem?.taxGroup?.taxGroupId,
//           taxGroupName: objItem?.sku?.taxGroup?.taxGroupName
//             ? objItem?.sku?.taxGroup?.taxGroupName
//             : objItem?.taxGroup?.taxGroupName,
//         },
//         priceAfterDiscount:
//         objItem?.sku?.isDiscountApplicable &&
//         objItem?.sku?.discountPercent &&
//             !apiSchemaData?.discountInfo?.planId
//             ? objItem?.sku?.skuPrice * objItem?.sku?.skuQuantity -
//             (objItem?.sku?.skuPrice *
//                 objItem?.sku?.skuQuantity *
//                 objItem?.sku?.discountPercent) /
//             100
//             : objItem?.sku?.skuPrice
//               ? objItem?.sku?.skuPrice
//               : objItem?.visitCharge,
//         discountInfo: discountApplicableInfo,
//         targetFacilityInfo: targetFacilityInfo,
//         remarks: "",
//         isCancelledAfterPostBill: false,
//         taxAmount: 0,
//         taxAfterDiscount: 0,
//         sponsorshipAmount: 0,
//         baseUnitPrice:
//         objItem?.sku?.skuPrice ||
//             (objItem?.newVisitTariff &&
//               apiSchemaData?.orderType !== MedexOrderType.CUSTOM &&
//               objItem?.visitCharge &&
//               apiSchemaData?.orderType !== MedexOrderType.CUSTOM)
//             ? objItem?.sku?.skuPrice
//               ? objItem?.sku?.skuPrice
//               : objItem?.visitCharge
//             : objItem?.skuPrice,
//         discountAmount: 0,
//         sponsorshipInfo: {
//           sponsorship: selectedAgreement?.sponsershipPercentage ? selectedAgreement?.sponsershipPercentage : selectedAgreement?.sponsorshipPercent,
//         },
//         packageCategory: objItem?.sku?.packageCategory,
//         isZenApplicable: objItem?.sku?.isZenApplicable
//       };
//       if (lineItemsSchema.isIncrementAllowed === true) {
//         lineItemsSchema.minimumUnitPrice = lineItemsSchema?.unitPrice;
//       }
//       if (lineItemsSchema.isDecrementAllowed === true) {
//         lineItemsSchema.maximumUnitPrice = lineItemsSchema?.unitPrice;
//       }
//       if (consultationData?.sku?.skuType === Sku_Type.CONSULTATION) {
//         lineItemsSchema.itemType = consultationData?.sku?.skuType;
//         lineItemsSchema.itemId = consultationData?.sku?.skuId;
//         lineItemsSchema.itemName = consultationData?.sku?.skuName;
//       }

//       if (objItem?.sku?.skuType === Sku_Type.PACKAGE || objItem?.sku?.skuType === Sku_Type?.PROHEALTH_PACKAGE) {
//         let inclusions: any = [];
//         for (let j = 0; j < objItem?.sku?.inclusions?.length; j++) {
//           let objInclusionsSchema: any = {};
//           objInclusionsSchema.itemDisplayId = objItem?.sku?.inclusions?.[j]?.skuDisplayId;
//           objInclusionsSchema.itemId = objItem?.sku?.inclusions?.[j]?.skuId;
//           objInclusionsSchema.itemName = objItem?.sku?.inclusions?.[j]?.skuName;
//           objInclusionsSchema.itemCode = objItem?.sku?.inclusions?.[j]?.skuCode;
//           objInclusionsSchema.isCombinedTest =
//           objItem?.sku?.inclusions?.[j]?.isCombinedTest;
//           objInclusionsSchema.isConsentRequired =
//           objItem?.sku?.inclusions?.[j]?.isConsentRequired;
//           objInclusionsSchema.chargeHeadInfo =
//           objItem?.sku?.inclusions?.[j]?.chargeHeadInfo;
//           objInclusionsSchema.itemDescription =
//           objItem?.sku?.inclusions?.[j]?.skuDescription;
//           objInclusionsSchema.itemType = objItem?.sku?.inclusions?.[j]?.skuType;
//           objInclusionsSchema.status = LineItemStatus.CREATED;
//           (objInclusionsSchema.cancelRequestRaised = false),
//             (objInclusionsSchema.statusLog = []);
//           objInclusionsSchema.unitPrice = objItem?.sku?.inclusions?.[j]?.skuPrice;
//           objInclusionsSchema.quantity = objItem?.sku?.inclusions?.[j]?.quantity
//             ? objItem?.sku?.inclusions?.[j]?.quantity
//             : 1;
//           objInclusionsSchema.requiredFilms = objItem?.sku?.inclusions?.[j]?.requiredFilms,
//             objInclusionsSchema.suggestedScmItems = objItem?.sku?.inclusions?.[j]?.suggestedScmItems,
//             objInclusionsSchema.price = objItem?.sku?.inclusions?.[j]?.skuPrice * 1;
//           objInclusionsSchema.group = {
//             groupId: objItem?.sku?.inclusions?.[j]?.skuGroup?.skuGroupId,
//             groupName: objItem?.sku?.inclusions?.[j]?.skuGroup?.skuGroupName,
//           };
//           objInclusionsSchema.subGroup = {
//             subGroupId: objItem?.sku?.inclusions?.[j]?.skuSubGroup?.skuSubGroupId,
//             subGroupName:
//             objItem?.sku?.inclusions?.[j]?.skuSubGroup?.skuSubGroupName,
//           };

//           objInclusionsSchema.taxGroupInfo = objItem?.sku?.inclusions?.[j]
//             .taxGroup
//             ? objItem?.sku?.inclusions?.[j].taxGroup
//             : "";
//           (objInclusionsSchema.serviceType = objItem?.sku?.inclusions?.[j]
//             ?.serviceType
//             ? objItem?.sku?.inclusions?.[j]?.serviceType
//             : objItem?.inclusions?.[j].serviceType),
//             (objInclusionsSchema.sampleTypeInfo = {
//               sampleTypeId: objItem?.sku?.inclusions?.[j]?.sampleTypeInfo
//                 ?.sampleTypeId
//                 ? objItem?.sku?.inclusions?.[j]?.sampleTypeInfo?.sampleTypeId
//                 : objItem?.inclusions?.[j].sampleTypeInfo?.sampleTypeId,
//               sampleTypeName: objItem?.sku?.inclusions?.[j]?.sampleTypeInfo
//                 ?.sampleTypeName
//                 ? objItem?.sku?.inclusions?.[j]?.sampleTypeInfo?.sampleTypeName
//                 : objItem?.inclusions?.[j].sampleTypeInfo?.sampleTypeName,
//             }),
//             (objInclusionsSchema.departmentInfo = {
//               departmentId: objItem?.sku?.inclusions?.[j]?.departmentInfo
//                 ?.departmentId
//                 ? objItem?.sku?.inclusions?.[j]?.departmentInfo?.departmentId
//                 : objItem?.inclusions?.[j].departmentInfo?.departmentId,
//               departmentName: objItem?.sku?.inclusions?.[j]?.departmentInfo
//                 ?.departmentName
//                 ? objItem?.sku?.inclusions?.[j]?.departmentInfo?.departmentName
//                 : objItem?.inclusions?.[j].departmentInfo?.departmentName,
//             }),
//             (objInclusionsSchema.taxGroupInfo = objItem?.sku?.inclusions?.[j]
//               .taxGroup
//               ? objItem?.sku?.inclusions?.[j].taxGroup
//               : "");
//           inclusions.push(objInclusionsSchema);
//         }

//         lineItemsSchema.inclusions = inclusions;
//       }

//       setConsultationData({});

//       let rateCardInfo = {
//         rateCardName: objItem?.rateCardName,
//         rateCardId: objItem?.rateCardId
//       };

//       setApiSchemaData((apiSchemaData: any) => ({ ...apiSchemaData, rateCardInfo: rateCardInfo }));
//       objTableItemData.push({ ...lineItemsSchema });
//     }

//     if (selectedAgreement?.sponsorshipPercent && apiSchemaData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {
//       objTableItemData?.map((objLineItems: any) => {
//         objLineItems.totalAfterDiscount = ((100 - Number(selectedAgreement?.sponsorshipPercent)) * (objLineItems?.unitPrice * objLineItems?.quantity)) / 100;
//         objLineItems.priceAfterDiscount = ((100 - Number(selectedAgreement?.sponsorshipPercent)) * (objLineItems?.unitPrice * objLineItems?.quantity)) / 100;
//         objLineItems.discountAmount = Number((objLineItems?.unitPrice * objLineItems?.quantity)) - Number(objLineItems.totalAfterDiscount);
//         objLineItems.sponsorshipAmount = Number((objLineItems?.unitPrice * objLineItems?.quantity)) * (Number(selectedAgreement?.sponsorshipPercent));
//       });

//     }
//   };