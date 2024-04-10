import { Fragment, useEffect, useRef, useState } from "react";
import Router from "next/router";
import { Dialog, Transition } from "@headlessui/react";
import PatientInfo from "./patientInfo";
import { dateNewr, dateNew, dateNewc } from "../Billing/ReUsableFunctions";
import SelectedDoctotVisitDetailPopUp from "../Billing/SelectedDoctorVisitDetailPopUp";
import iamService from "../../services/iam.service";
import { Sku_Type } from '../../models/MedexSku';
import { useAppSelector } from "../../redux/hooks";
import scmService from "../../services/scm.service";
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

import ordersService from "../../services/orders.service";

export default function BookAppointmentPopup({
  open,
  setOpen,
  bookAppointmentData,
  viewIndex,
  convertToOrder,
}: any) {
  // let orderId: any = router.query.orderId;
  const exchangeToken = localStorage.getItem("exchangeToken");
  const [isBrowser, setIsBrowser] = useState(false);
  const [openSelectDoctorPopUp, setOpenSelectDoctorPopUp] = useState(false)
  const [visitData, setVisitData] = useState({});
  const [parameters, setParameters] = useState([]);
  const [attachmentInfo, setAttachementInfo] = useState([]);
  const [tableItemData, setTableItemData] = useState([]);
  const [consultationData, setConsultationData] = useState({});
  const [selectedDoctorDetails, setSelectedDoctorDetails] = useState([]);
  let [apiSchemaData, setApiSchemaData] = useState<any>();


  apiSchemaData = {
    bookAppointmentId: '',
    bookAppointmentdisplayId: "",
    facilityInfo: '',
    customerInfo: {
      appUserDisplayId: '',
      title: '',
      firstName: '',
      middleName: '',
      lastName: '',
      age: 0,
      dobInEpoch: 0,
      phone: 0,
      email: '',
      uhid: ''
    },
    doctorInfo: {
      doctorId: '',
      doctorName: '',
      specialityInfo: ''
    },
    rateCardInfo: {
      rateCardId: '',
      rateCardName: ''
    },
    appointmentDate: new Date(),
    appointmentSlot: '',
    slotId: 0,
    appointmentStatus: ''
  }
console.log("bookAppointmentDatabookAppointmentData",bookAppointmentData)

  const checkVisitType = async () => {
    const visitData = await ordersService.getVisitType(
      bookAppointmentData?.customerInfo?.appUserDisplayId,
      loggedInUser?.clientId,
      bookAppointmentData?.selectedDoctorDetails?.doctorId,
      bookAppointmentData?.selectedDoctorDetails?.numberOfReviewDays,
      bookAppointmentData?.selectedDoctorDetails?.numberOfReviewsAllowed
    );
    // alert(`${JSON.stringify(visitData?.data?.visitData)}`);
    setVisitData({ ...visitData?.data?.visitData });

  };
console.log("visitData: " ,visitData)
  useEffect(() => {
    setSelectedDoctorDetails(bookAppointmentData?.selectedDoctorDetails)
    const fetchData = async () => {
      try {
        const getSkuData = await iamService.getSkuDetailsFromSkuIdAndRateCardId(
          bookAppointmentData?.rateCardInfo?.rateCardId,
          bookAppointmentData?.doctorInfo?.doctorId
        );
        console.log("getSkuData", getSkuData);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
    checkVisitType();
  }, [bookAppointmentData?.rateCardInfo?.rateCardId, bookAppointmentData?.doctorInfo?.doctorId]);
  console.log("selectedDoctorDetailsselectedDoctorDetails", selectedDoctorDetails)
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

console.log("loggedInUserloggedInUser",loggedInUser)

  const visitPopupHandler = () => {
    setOpenSelectDoctorPopUp(true);
  }

  const onItemSelected = async (items: any) => {
    console.log("selected Line Item retail", items)
    // alert(`${JSON.stringify(discountInfo)}`);
    items.skuPrice = 0;
    // const getSkuData = await iamService.getSkuDetailsFromSkuIdAndRateCardId(
    //   items.rateCardId,
    //   items?.sku?.skuId
    // ); //await axios.get(`${process.env.NEXT_PUBLIC_MEDEX_IAM}/${items.rateCardId}/sku/${items?.sku?.skuId}`)
    // console.log(getSkuData, "getSkuData-123");
     items.sku = items?.doctorId;
    let itemStatus: boolean = false;
    let compareId: any;

    // if (items?.sku?.skuType === Sku_Type.SCM_PACKAGE) {
    //   let filters: any = {};
    //   filters["location_id"] =
    //     loggedInUser?.decodedTokenInfo?.facility?.facilityId;
    //   let scm_item_ids: any = [];
    //   items?.sku?.consumptionItems.map((scm: any) => {
    //     scm_item_ids.push(scm.item_variant_id);
    //   });
    //   if (scm_item_ids?.length > 0)
    //     filters["item_variant_id"] = scm_item_ids.toString();
    //   filters["departmentId"] = items?.sku?.departmentInfo?.departmentId
    //   console.log(filters, `filtersfiltersfilters`)

    //   try {
    //     await scmService.availableQuantity(filters);
    //   } catch (error) {
    //     console.log(error)
    //   }
    // }

    // if (disco) isDiscountApplicable
    console.log("items?.sku?.isDiscountApplicable", items?.isDiscountApplicable)

    let discountApplicableInfo = {
      isDiscountApplicable: items?.sku?.isDiscountApplicable
        ? items?.sku?.isDiscountApplicable
        : items?.isDiscountApplicable ? items?.isDiscountApplicable : false,
      discountType: DiscountType.PERCENTAGE,
      discount: items?.sku?.discountPercent ? items?.sku?.discountPercent : 0,
    };

    itemStatus = tableItemData?.some((obj: any) =>  obj?.rateCardInfo?.rateCardId === items?.rateCardId);

    if (!itemStatus) {
      // if (items?.sku?.parameters?.length > 0) {
      //   items?.sku?.parameters?.map((params: any) => {
      //     let objparamsSchema: any = {
      //       parameterType: params,
      //       parameterValue: "",
      //     };
      //     // parameters.push({ ...objparamsSchema });
      //     //   objparamsSchema = {
      //     //     parameterType: "",
      //     //     parameterValue: "",
      //     //   };
      //   });
      //   setParameters(parameters);
      // }

      // if (items?.sku?.attachments?.length > 0) {
      //   items?.sku?.attachments?.map((params: any) => {
      //     let objAttachsSchema: any = {
      //       documentType: params,
      //       documentUrl: "",
      //     };
      //     // attachmentInfo.push({ ...objAttachsSchema });
      //     //   objAttachsSchema = {
      //     //     documentType: "",
      //     //     documentUrl: "",
      //     //   };
      //   });
      //   setAttachementInfo(attachmentInfo);
      // }
      // const group: any = {
      //   groupId: items?.skuGroup?.skuGroupId
      //     ? items?.skuGroup?.skuGroupId
      //     : items?.sku?.skuGroup?.skuGroupId,
      //   groupName: items?.skuGroup?.skuGroupName
      //     ? items?.skuGroup?.skuGroupName
      //     : items?.sku?.skuGroup?.skuGroupName
      //       ? items?.sku?.skuGroup?.skuGroupName
      //       : "Consultation",
      // };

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
      // const chargeHeadInfo = {
      //   chargeHeadId: items?.sku?.chargeHeadInfo?.chargeHeadId ? items?.sku?.chargeHeadInfo?.chargeHeadId : items?.chargeHeadInfo?.chargeHeadId,
      //   chargeHeadName: items?.sku?.chargeHeadInfo?.chargeHeadName ? items?.sku?.chargeHeadInfo?.chargeHeadName : items?.chargeHeadInfo?.chargeHeadName,
      // };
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
          rateCardId: bookAppointmentData?.rateCardInfo?.rateCardId,
          rateCardName: bookAppointmentData?.rateCardInfo?.rateCardName,
        },

        itemId: items?.doctorId,
        itemName:  items?.doctorName,
        // itemCode: items?.skuCode ? items?.skuCode : items?.sku?.skuCode,
        serviceType:items?.serviceType,
        // chargeHeadInfo: chargeHeadInfo,
        // sampleTypeInfo: {
        //   sampleTypeId: items?.sku?.sampleTypeInfo?.sampleTypeId
        //     ? items?.sku?.sampleTypeInfo?.sampleTypeId
        //     : items?.sampleTypeInfo?.sampleTypeId,
        //   sampleTypeName: items?.sku?.sampleTypeInfo?.sampleTypeName
        //     ? items?.sku?.sampleTypeInfo?.sampleTypeName
        //     : items?.sampleTypeInfo?.sampleTypeName,
        // },
        departmentInfo: {
          departmentId: items?.sku?.departmentInfo?.departmentId
            ? items?.sku?.departmentInfo?.departmentId
            : items?.departmentInfo?.departmentId,
          departmentName: items?.sku?.departmentInfo?.departmentName
            ? items?.sku?.departmentInfo?.departmentName
            : items?.departmentInfo?.departmentName,
        },
        // contrast: items?.sku?.contrast,
        // requiredFilms: items?.sku?.requiredFilms,
        // suggestedScmItems: items?.sku?.suggestedScmItems,
        // filmsUsed: items?.sku?.filmsUsed,
        // isHomeCollectionApplicable: items?.sku?.isHomeCollectionApplicable,
        // isConsentRequired: items?.sku?.isConsentRequired,
        // isCombinedTest: items?.sku?.isCombinedTest,
        careProviderInfo: careProviderInfo,
        status: LineItemStatus.CREATED,
        cancelRequestRaised: false,
        // parameters: parameters,
        // attachments: attachmentInfo,
        // inclusions: items?.sku?.inclusions
        //   ? items?.sku?.inclusions
        //   : items?.inclusions
        //     ? items?.inclusions
        //     : [],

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
        // quantity: items?.skuQuantity ? items?.sku?.itemQuantity : 1,
        // price:
        //   items?.skuPrice * (items?.quantity ? items?.quantity : 1)
        //     ? items?.skuPrice * (items?.quantity ? items?.quantity : 1)
        //     : items?.sku?.skuPrice
        //       ? items?.sku?.skuPrice *
        //       (items?.sku?.quantity ? items?.sku?.quantity : 1)
        //       : items?.visitCharge * 1
        //         ? items?.visitCharge * 1
        //         : items?.skuPrice,
        // group: group,
        subGroup: subGroup,
        // taxGroupInfo: {
        //   taxGroupId: items?.sku?.taxGroup?.taxGroupId
        //     ? items?.sku?.taxGroup?.taxGroupId
        //     : items?.taxGroup?.taxGroupId,
        //   taxGroupName: items?.sku?.taxGroup?.taxGroupName
        //     ? items?.sku?.taxGroup?.taxGroupName
        //     : items?.taxGroup?.taxGroupName,
        // },
        // priceAfterDiscount:
        //   items?.sku?.isDiscountApplicable &&
        //     items?.sku?.discountPercent &&
        //     !apiSchemaData?.discountInfo?.planId
        //     ? items?.sku?.skuPrice * items?.sku?.skuQuantity -
        //     (items?.sku?.skuPrice *
        //       items?.sku?.skuQuantity *
        //       items?.sku?.discountPercent) /
        //     100
        //     : items?.sku?.skuPrice
        //       ? items?.sku?.skuPrice
        //       : items?.visitCharge,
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
      // if (lineItemsSchema.isIncrementAllowed === true) {
      //   lineItemsSchema.minimumUnitPrice = lineItemsSchema?.unitPrice;
      // }
      // if (lineItemsSchema.isDecrementAllowed === true) {
      //   lineItemsSchema.maximumUnitPrice = lineItemsSchema?.unitPrice;
      // }
      // if (consultationData?.skuType === Sku_Type.CONSULTATION) {
          // lineItemsSchema.itemType = consultationData?.skuType;
          // lineItemsSchema.itemId = consultationData?.skuId;
          // lineItemsSchema.itemName = consultationData?.skuName;
      // }

      // if (items?.sku?.skuType === Sku_Type.PACKAGE) {
      //     let inclusions: any = [];
      //     for (let j = 0; j < items?.sku?.inclusions?.length; j++) {
      //         let objInclusionsSchema: any = {};

      //         objInclusionsSchema.itemId = items?.sku?.inclusions?.[j]?.skuId;
      //         objInclusionsSchema.itemName = items?.sku?.inclusions?.[j]?.skuName;
      //         objInclusionsSchema.itemCode = items?.sku?.inclusions?.[j]?.skuCode;
      //         objInclusionsSchema.isCombinedTest =
      //             items?.sku?.inclusions?.[j]?.isCombinedTest;
      //         objInclusionsSchema.isConsentRequired =
      //             items?.sku?.inclusions?.[j]?.isConsentRequired;
      //         objInclusionsSchema.chargeHeadInfo =
      //             items?.sku?.inclusions?.[j]?.chargeHeadInfo;
      //         objInclusionsSchema.itemDescription =
      //             items?.sku?.inclusions?.[j]?.skuDescription;
      //         objInclusionsSchema.itemType = items?.sku?.inclusions?.[j]?.skuType;
      //         objInclusionsSchema.status = LineItemStatus.CREATED;
      //         (objInclusionsSchema.cancelRequestRaised = false),
      //             (objInclusionsSchema.statusLog = []);
      //         objInclusionsSchema.unitPrice = items?.sku?.inclusions?.[j]?.skuPrice;
      //         objInclusionsSchema.quantity = items?.sku?.inclusions?.[j]?.quantity
      //             ? items?.sku?.inclusions?.[j]?.quantity
      //             : 1;
      //         objInclusionsSchema.price = items?.sku?.inclusions?.[j]?.skuPrice * 1;
      //         objInclusionsSchema.group = {
      //             groupId: items?.sku?.inclusions?.[j]?.skuGroup?.skuGroupId,
      //             groupName: items?.sku?.inclusions?.[j]?.skuGroup?.skuGroupName,
      //         };
      //         objInclusionsSchema.subGroup = {
      //             subGroupId: items?.sku?.inclusions?.[j]?.skuSubGroup?.skuSubGroupId,
      //             subGroupName:
      //                 items?.sku?.inclusions?.[j]?.skuSubGroup?.skuSubGroupName,
      //         };

      //         objInclusionsSchema.taxGroupInfo = items?.sku?.inclusions?.[j]
      //             .taxGroup
      //             ? items?.sku?.inclusions?.[j].taxGroup
      //             : "";
      //         (objInclusionsSchema.serviceType = items?.sku?.inclusions?.[j]
      //             ?.serviceType
      //             ? items?.sku?.inclusions?.[j]?.serviceType
      //             : items?.inclusions?.[j].serviceType),
      //             (objInclusionsSchema.sampleTypeInfo = {
      //                 sampleTypeId: items?.sku?.inclusions?.[j]?.sampleTypeInfo
      //                     ?.sampleTypeId
      //                     ? items?.sku?.inclusions?.[j]?.sampleTypeInfo?.sampleTypeId
      //                     : items?.inclusions?.[j].sampleTypeInfo?.sampleTypeId,
      //                 sampleTypeName: items?.sku?.inclusions?.[j]?.sampleTypeInfo
      //                     ?.sampleTypeName
      //                     ? items?.sku?.inclusions?.[j]?.sampleTypeInfo?.sampleTypeName
      //                     : items?.inclusions?.[j].sampleTypeInfo?.sampleTypeName,
      //             }),
      //             (objInclusionsSchema.departmentInfo = {
      //                 departmentId: items?.sku?.inclusions?.[j]?.departmentInfo
      //                     ?.departmentId
      //                     ? items?.sku?.inclusions?.[j]?.departmentInfo?.departmentId
      //                     : items?.inclusions?.[j].departmentInfo?.departmentId,
      //                 departmentName: items?.sku?.inclusions?.[j]?.departmentInfo
      //                     ?.departmentName
      //                     ? items?.sku?.inclusions?.[j]?.departmentInfo?.departmentName
      //                     : items?.inclusions?.[j].departmentInfo?.departmentName,
      //             }),
      //             (objInclusionsSchema.taxGroupInfo = items?.sku?.inclusions?.[j]
      //                 .taxGroup
      //                 ? items?.sku?.inclusions?.[j].taxGroup
      //                 : "");
      //         inclusions.push(objInclusionsSchema);
      //     }

      //     lineItemsSchema.inclusions = inclusions;
      // }
      setConsultationData({});

      apiSchemaData.rateCardInfo.rateCardName = items?.rateCardName;
      apiSchemaData.rateCardInfo.rateCardId = items?.rateCardId;

      setApiSchemaData({ ...apiSchemaData });
      // tableItemData.push({ ...lineItemsSchema });
    }
    setTableItemData([...tableItemData]);

    // console.log(apiSchemaData?.discountInfo, tableItemData, discountInfo, "discountInfodiscountInfo")
    // if (apiSchemaData?.discountInfo?.planCategory === DiscountApplyingAs.DiscretionaryDiscount) {
    //     console.log("applying disc disc")
    //     applyDiscountForDiscretionaryDiscount(apiSchemaData?.discountInfo, tableItemData)
    // }
    // else if ((discountInfo?.planId)) {
    //     console.log("applying line item wise disc",discountInfo)
    //     applyDiscountPlan(discountInfo, tableItemData)
    // }

    return tableItemData;
  };
  const cancelButtonRef = useRef(null);
  console.log(`bookAppointmentData`, bookAppointmentData)
  return (
    <Transition.Root show={open} as={Fragment}>
      <Dialog
        as="div"
        className="relative z-10"
        initialFocus={cancelButtonRef}
        onClose={setOpen}
      >
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
        </Transition.Child>

        <div className="fixed inset-0 z-10 overflow-y-auto">
          <div className="flex min-h-full items-end justify-center p-4 text-center md:items-center md:p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 md:translate-y-0 md:scale-95"
              enterTo="opacity-100 translate-y-0 md:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 md:scale-100"
              leaveTo="opacity-0 translate-y-4 md:translate-y-0 md:scale-95"
            >
              <Dialog.Panel className="relative transform overflow-hidden rounded-lg bg-white px-9 pt-5 pb-4 text-left shadow-xl transition-all w-8/12 h-3/4">
                <div className="p-4 bg-surface  text-lg font-bold text-gray-700 border rounded-lg">
                  Patient Details
                </div>
                <div>
                  <PatientInfo patientDetails={bookAppointmentData} />
                </div>
                <div className="">
                  <div className="py-6">
                    <div className="p-4 mb-5 bg-surface  text-lg font-bold text-gray-700 border rounded-lg">
                      Appointment Details
                    </div>
                    <div className="grid grid-cols-4 gap-1 bg-white border rounded-lg px-4 py-4">
                      <div className="text-start text-sm font-medium text-gray-500">
                        Appointment Date:-
                      </div>
                      <div className="text-start text-sm text-gray-900">
                        {bookAppointmentData?.appointmentDate ? new Date(bookAppointmentData.appointmentDate).toLocaleDateString('en-US') : "--"}
                      </div>
                      <div className="text-start text-sm font-medium text-gray-500">
                        Appointnment  Slot:-
                      </div>
                      <div className="text-start text-sm text-gray-900 underline inline-flex">
                        {
                          bookAppointmentData?.appointmentSlot ? bookAppointmentData?.appointmentSlot : "--"
                        }
                      </div>
                    </div>
                  </div>
                </div>
                <div className="">
                  <div className="py-6">
                    <div className="p-4 mb-5 bg-surface  text-lg font-bold text-gray-700 border rounded-lg">
                      Doctor Details
                    </div>
                    <div className="grid grid-cols-4 gap-4 bg-white border rounded-lg px-4 py-4">
                      <div className="text-start text-sm font-medium text-gray-500">Doctor Name:</div>
                      <div className="text-start text-sm text-gray-900">
                        {bookAppointmentData?.doctorInfo?.doctorName ? bookAppointmentData?.doctorInfo?.doctorName : "--"}
                      </div>
                      <div className="text-start text-sm font-medium text-gray-500">Doctor Speciality Name:- </div>
                      <div className="text-start text-sm text-gray-900 underline inline-flex">
                        {bookAppointmentData?.doctorInfo?.specialityInfo?.specialityName ? bookAppointmentData?.doctorInfo?.specialityInfo?.specialityName : "--"}
                      </div>
                    </div>
                    {bookAppointmentData?.appointmentStatus === "Booked" ?
                      <>
                        <button
                          onClick={() => convertToOrder(bookAppointmentData, bookAppointmentData?.customerInfo, bookAppointmentData?.bookAppointmentId)}
                          className="cursor:alias bg-trasnparent mt-2 hover:bg-primary-300 text-primary-500 hover:text-white font-normal font-sarif py-2 px-4 border border-primary-400 rounded w-18"
                        >
                          Create Order
                        </button>
                        <button
                          onClick={visitPopupHandler}
                          className="cursor-pointer bg-transparent mt-2 hover:bg-primary-300 text-primary-500 hover:text-white font-normal font-serif py-2 px-4 border border-primary-400 rounded w-18"
                        >
                          Visit Type
                        </button>
                      </>

                      : null}
                    {console.log(bookAppointmentData?.capAppointmentId, "bookAppointmentData")}

                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
          {bookAppointmentData?.doctorInfo?.doctorId ? (
            <SelectedDoctotVisitDetailPopUp
              open={openSelectDoctorPopUp}
              setOpen={setOpenSelectDoctorPopUp}
              visitData={visitData}
              selectedDoctorDetails={bookAppointmentData?.selectedDoctorDetails}
              setSelectedDoctorDetails={setSelectedDoctorDetails}
              consultationData={consultationData}
              onItemSelected={onItemSelected}
            />
          ) : null}
        </div>
      </Dialog>
    </Transition.Root>
  );
}
