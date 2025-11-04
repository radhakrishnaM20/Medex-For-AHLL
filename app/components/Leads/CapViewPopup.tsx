import { Fragment, useRef, useState, useEffect } from "react";
import Router from "next/router";
import { Dialog, Transition } from "@headlessui/react";
import PatientInfo from "./patientInfo";
import { dateNewr, dateNew, dateNewc } from "../Billing/ReUsableFunctions";
import ordersService from "../../services/orders.service";
import AlertMesseages from "../Billing/AlertMesseages";
import DailogBox from "../Billing/DailogBox";
import GoBackPopUp from "../GoBackUp";
import { LineItemStatus, MedexOrderStatus, MedexOrderType, OrderType } from "../../models/MedexOrder";
import iamService from "../../services/iam.service";
import sponsorsService from "../../services/sponsors.service";
import utilService from "../Utility/util_service";
import usersService from "../../services/users.service";
import moment from "moment";
import { useRouter } from "next/router";
import { useAppSelector } from "../../redux/hooks";
import { Sku_Type } from "../../models/MedexSku";
import SearchCommandPalette from "../Home/SearchCommandPalette";
import Model from "../Billing/model";
import { capOrdersSchema, ordersSchema } from "../../schemaFiles/orders";
import { RootState } from "../../redux/store";
import useDebounce from "../../hooks/useDebounce";
import { PREFERENCE_TYPES } from "../../constants";

export default function CapViewPopup({
  open,
  setOpen,
  capAppointmentData,
  viewIndex,
  // setCapAppointmentData,
  // convertToOrder,
}: any) {
  // let orderId: any = router.query.orderId;
  const router = useRouter();
  const exchangeToken = localStorage.getItem("exchangeToken");
  const [isBrowser, setIsBrowser] = useState(false);
  const [searchOrderId, setSearchOrderId] = useState<any>();
  const [viewPopupState, setViewPopupState] = useState(false);
  const [titleDataValue, setTitleDataValue] = useState("");
  const [tagBillNoVisible, setTagBillNoVisible] = useState(false);
  const [openAlert, setOpenAlert] = useState(false);
  const [show, setShow] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState();
  const [userUhid, setUserUhid] = useState();
  const [loading, setLoading] = useState(false);
  const [noUserFound, setNoUserFound] = useState(false);
  const [capID, setCapID] = useState();
  const [registrationType, setRegistrationType] = useState("");
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const cancelButtonRef = useRef(null);
  // console.log(`capAppointmentData`, capAppointmentData)
  const [openModal, setOpenModal] = useState(false);
  const [createOrderButton, setCreateOrderButton] = useState(false);
  const [facilityInfo, setFacilityInfo] = useState<any>();
  const confirmAlertHandler = () => {
    setOpenAlert(true);
  }
  useEffect(() => {
    setCreateOrderButton(() => false);
  }, [open])

  const handleSearchButtonClick = async () => {
    let updateCapApppoiuntmentData = await ordersService.updateOrderDetailsToCap(searchOrderId, capAppointmentData?.capAppointmentId)
    // console.log(updateCapApppoiuntmentData?.data, "updateCapApppoiuntmentData")
    setAlertMessage(updateCapApppoiuntmentData?.data?.data)
    setAlertMessageStatus(true)

  }
  const TagBillNoHandler = async () => {
    setTagBillNoVisible(true);
  }
  const handleCancelClick = async () => {
    setSearchOrderId(() => '');
    setTagBillNoVisible(false);
  }
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  // state variables
  const userPreferences = useAppSelector((state: RootState) => state.preferences);

  // side-effects
  useEffect(() => {
    (async () => {
      setLoading(true);
      debouncedFetchProducts();
    })();

    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences]);
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>(null);
  async function getAhllAppScopes() {
    if (userPreferences?.length > 0) {
      const preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS);
      setOneHubUserPreferences(preferneces);
    }
  }
  const debouncedFetchProducts = useDebounce<any>(fetchProducts, 300);

  async function fetchProducts(): Promise<void> {
    try {
      let facilityId: any = loggedInUser?.decodedTokenInfo?.facility?.facilityId;
      const objFacility = await iamService
        .getFacilityBasedOnId(facilityId, loggedInUser?.decodedTokenInfo?.authToken);
      if (objFacility) {
        setFacilityInfo(objFacility?.data?.facility);
      } else {
        console.log(`facility is not found against the - ${facilityId}`);
      }
    } catch (err) {
      console.error('Error fetching user data:', err);
    }
  }


  // useEffect(() => {
  //   if (!loggedInUser?.decodedTokenInfo?.facility?.facilityId) return; // Don't call until userId is defined

  //   const fetchData = async () => {
  //     try {
  //       // debugger;
  //       let facilityId: any = loggedInUser?.decodedTokenInfo?.facility?.facilityId;
  //       const objFacility = await iamService
  //         .getFacilityBasedOnId(facilityId, loggedInUser?.decodedTokenInfo?.authToken);
  //       if (objFacility) {
  //         setFacilityInfo(objFacility?.data?.facility);
  //       } else {
  //         console.log(`facility is not found against the - ${facilityId}`);
  //       }
  //     } catch (err) {
  //       console.error('Error fetching user data:', err);
  //     }
  //   };

  //   fetchData();
  // }, [loggedInUser?.decodedTokenInfo]);

  const convertToOrder = async (capAppointment: any, customerDetails: any) => {
    setCreateOrderButton(() => true);
    setOpenModal(() => true);
    setCapID(() => capAppointment?.capAppointmentId);
    setViewPopupState(false)
    const OrderSchema = JSON.parse(JSON.stringify(capOrdersSchema));

    // console.log(`OrderSchema-1111`, capAppointment, customerDetails);
    // debugger;
    try {
      setLoading(true);
      //Patient Info
      if (customerDetails !== null) {
        if (!customerDetails?.uhid) {
          localStorage.setItem("userPhoneNumber", customerDetails?.mobileNumber);
          setShow(true);
          setPhoneNumber(customerDetails?.mobileNumber);
          setUserUhid(customerDetails?.mobileNumber);
          setRegistrationType("capAppointment");
          setLoading(false);
          setOpenModal(() => false);
          // alert('Hello');
          return;
        }
      }
      else if (!capAppointment?.customerInfo?.uhid) {
        localStorage.setItem("userPhoneNumber", capAppointment?.customerInfo?.phone);
        setShow(true);
        setPhoneNumber(capAppointment?.customerInfo?.phone);
        setUserUhid(capAppointment?.customerInfo?.phone);
        setRegistrationType("capAppointment");
        setLoading(false);
        setOpenModal(() => false);
        return;
      }
      //  else {
      // alert('Hello');
      const userDetails = await usersService?.getUserByUHID(
        customerDetails !== null ? customerDetails?.uhid : capAppointment?.customerInfo?.uhid
      );
      // console.log(`userDetails`, userDetails);

      if (userDetails) {
        let years = 0; let months = 0; let days = 0
        if (userDetails?.appUserInfo?.dobInEpoch < 0) {
          const timestamp1 = userDetails?.appUserInfo?.dobInEpoch;
          const timestamp2 = moment().unix();
          const date2 = moment.unix(timestamp2);
          const duration = moment.duration(date2.diff(timestamp1));
          years = duration.years();
          months = duration?.months();
          days = duration?.days();
        } else {
          const timestamp1 = userDetails?.appUserInfo?.dobInEpoch;
          const timestamp2 = moment().unix();

          const date2 = moment.unix(timestamp2);

          // Calculate the difference in milliseconds
          const duration = moment.duration(date2.diff(timestamp1));
          years = duration.years();
          months = duration?.months();
          days = duration?.days();
        }

        if (years > 125 || (years === 125 && (months > 0 || days > 0))) {
          setAlertMessage('Age should not be more then 125 years.Please check it once again ...!');
          setAlertMessageStatus(() => true);
          setCreateOrderButton(() => false);
          setOpenModal(() => false);
          return;
        }

        if (userDetails?.appUserInfo?.temporaryAddress?.address === undefined || userDetails?.appUserInfo?.temporaryAddress?.address === null || userDetails?.appUserInfo?.temporaryAddress?.address === "undefined"
          || userDetails?.appUserInfo?.temporaryAddress?.address === "" || userDetails?.appUserInfo?.gender === "" || userDetails?.appUserInfo?.gender === "undefined"
          || userDetails?.appUserInfo?.gender === undefined || userDetails?.appUserInfo?.gender === null
          || userDetails?.appUserInfo?.title === null || userDetails?.appUserInfo?.title === undefined || userDetails?.appUserInfo?.title === "undefined"
          || userDetails?.appUserInfo?.title === "" || userDetails?.appUserInfo?.title === "undefined." || userDetails?.appUserInfo?.title === "null."
          || capAppointment?.employerInfo?.employerId === null || capAppointment?.employerInfo?.employerId === undefined || capAppointment?.employerInfo?.employerId === "" || capAppointment?.employerInfo?.employerId === "undefined"
          || capAppointment?.employerInfo?.employerName === null || capAppointment?.employerInfo?.employerName === undefined || capAppointment?.employerInfo?.employerName === "" || capAppointment?.employerInfo?.employerName === "undefined"
          || userDetails?.employerInfo?.employerId === null || userDetails?.employerInfo?.employerId === undefined || userDetails?.employerInfo?.employerId === "undefined" || userDetails?.employerInfo?.employerId === ""
          || userDetails?.employerInfo?.employerName === null || userDetails?.employerInfo?.employerName === undefined || userDetails?.employerInfo?.employerName === "undefined" || userDetails?.employerInfo?.employerName === "" || !userDetails?.employerInfo

        ) {
          // alert('hello');
          setAlertMessage('Please update mandatory fields in registration page and try again...!');
          setAlertMessageStatus(() => true);
          if (userDetails?.appUserDisplayId) {
            router.push({
              pathname: `/Registrations/registrationDashboard`,
              query: {
                prismUHId: userDetails?.appUserDisplayId,
                editStatus: true,
                registrationType: 'CAP',
                capID: capAppointment?.capAppointmentId
              },
            })
          }
          setOpenModal(() => false);
          return;
        }

        OrderSchema.customerInfo.appUserInfo = userDetails?.appUserInfo;
        OrderSchema.customerInfo.address =
          userDetails?.appUserInfo?.temporaryAddress?.address;
        OrderSchema.customerInfo.appUserDisplayId =
          userDetails?.appUserDisplayId;
        OrderSchema.customerInfo.appUserId = userDetails?.appUserId;
        OrderSchema.customerInfo.dobInEpoch =
          userDetails?.appUserInfo?.dobInEpoch;
        OrderSchema.customerInfo.email =
          userDetails?.appUserInfo?.communication?.emailId;
        OrderSchema.customerInfo.fullName = utilService.getDisplayName(
          userDetails?.appUserInfo?.title,
          userDetails?.appUserInfo?.fullName,
          userDetails?.appUserInfo?.firstName,
          userDetails?.appUserInfo?.middleName,
          userDetails?.appUserInfo?.lastName,
          userDetails?.appUserInfo.babyOf
        )

        OrderSchema.customerInfo.gender = userDetails?.appUserInfo?.gender;
        OrderSchema.customerInfo.medexUID = userDetails?.medexUID;
        OrderSchema.customerInfo.phone =
          userDetails?.appUserInfo?.mobileNumber;
        OrderSchema.facilityInfo.facilityId =
          userDetails?.facilityInfo?.facilityId;
        OrderSchema.facilityInfo.facilityName =
          userDetails?.facilityInfo?.facilityName;
      } else {
        localStorage.setItem("userUhid", customerDetails !== null ? customerDetails?.uhid : capAppointment?.customerInfo?.uhid);
        setUserUhid(customerDetails !== null ? customerDetails?.uhid : capAppointment?.customerInfo?.uhid);
        setRegistrationType("capAppointment");
        setShow(true);
        setLoading(false);
        return;
      }

      // } // end here else part

      OrderSchema.orderId = null;
      OrderSchema.orderBillId = null;
      OrderSchema.orderDisplayId = "";
      OrderSchema.visitDisplayId = null;
      OrderSchema.visitId = "";
      OrderSchema.capAppointmentId = capAppointment?.capAppointmentId
      //Employer Details
      OrderSchema.employerInfo.employeeId =
        capAppointment?.employerInfo?.employeeId;
      OrderSchema.employerInfo.employerId =
        capAppointment?.employerInfo?.employerId;
      OrderSchema.employerInfo.employerName =
        capAppointment?.employerInfo?.employerName;
      let billingObject = {
        patientId: OrderSchema.customerInfo?.appUserId,
        patientDetails: [
          OrderSchema?.customerInfo
        ],
        orderType: OrderType?.CORPORATE_AGREEMENT,
        employerInfo: OrderSchema.employerInfo,
        facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      };

      //Aggrement Data
      let allAgreements: any = [];
      allAgreements = await sponsorsService.getAgreementBEmployerIdAndAgreementId(
        capAppointment?.employerInfo?.employerId,
        capAppointment?.agreementInfo?.agreementId,
        capAppointment?.agreementInfo?.agreementName
      );
      // console.log(`allAgreements`, allAgreements?.data?.agreements?.length, capAppointment?.agreementInfo?.agreementId);

      if (allAgreements?.data?.agreements?.length > 0) {
        OrderSchema.agreementInfo.agreementId = allAgreements?.data?.agreements?.[0]?.agreementId;
        OrderSchema.agreementInfo.agreementName = allAgreements?.data?.agreements?.[0].agreementName;
        OrderSchema.agreementInfo.effectiveFrom = allAgreements?.data?.agreements?.[0].effectiveFrom;
        OrderSchema.agreementInfo.effectiveTo = allAgreements?.data?.agreements?.[0].effectiveTo;
        OrderSchema.agreementInfo.instructionsForBilling =
          allAgreements?.data?.agreements?.[0].instructionsForBilling;
        OrderSchema.agreementInfo.isActive = allAgreements?.data?.agreements?.[0].isActive;
        OrderSchema.agreementInfo.sponsorshipPercent =
          allAgreements?.data?.agreements?.[0].sponsershipPercentage;
        OrderSchema.agreementInfo.supportingDocuments =
          allAgreements?.data?.agreements?.[0].supportingDocuments;
        OrderSchema.facilityInfo.facilityId = loggedInUser?.decodedTokenInfo?.facility?.facilityId;
        OrderSchema.facilityInfo.facilityName = loggedInUser?.decodedTokenInfo?.facility?.facilityName;

        let objCapPackages: any = [];
        capAppointment?.packages?.map((e: any) => {
          if (e?.packageId) {
            objCapPackages.push(e?.packageId);
          }
        });
        let objAgreementPackages: any;
        if (objCapPackages?.length > 0) {
          objAgreementPackages = await sponsorsService.getPackagesByAgreementIdAndPackageIds(
            allAgreements?.data?.agreements?.[0]?.agreementId, objCapPackages
          );

        } else {
          setAlertMessage('Packages are not available in agreement.Please try again once...!');
          setAlertMessageStatus(true);
          setCreateOrderButton(() => false);
          setLoading(false);
          setOpenModal(() => false);
          return;
        }
        // console.log(objAgreementPackages?.data?.agreementPackages, "objAgreementPackages?.agreement")
        if (objAgreementPackages?.data?.agreementPackages?.length) {
          let caplineItems: any = [];
          // console.log(`appointmentPackages`, objAgreementPackages?.data?.agreementPackages);
          let targetFacilityInfo = {
            facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
            facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
          };
          let totalAmount = 0;
          let customerToPay = 0;
          let agreementInfo = {
            aggrementId: OrderSchema?.agreementInfo?.agreementId,
            aggrementName: OrderSchema?.agreementInfo?.agreementName,
          };

          let inclusions: any = [];
          const taxGroups = (await iamService.getTaxGroups())?.data?.taxGroups;
          let localSponshipAmount = 0;

          objAgreementPackages?.data?.agreementPackages?.forEach((skuInclusion: any) => {
            inclusions = [];
            for (let j = 0; j < skuInclusion?.package?.inclusions?.length; j++) {
              let objInclusionsSchema: any = {};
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
              objInclusionsSchema.quantity = skuInclusion?.package?.inclusions?.[
                j
              ]?.quantity
                ? skuInclusion?.package?.inclusions?.[j]?.quantity
                : 1;
              objInclusionsSchema.price =
                skuInclusion?.package?.inclusions?.[j]?.skuPrice * 1;
              objInclusionsSchema.group = {
                groupId:
                  skuInclusion?.package?.inclusions?.[j]?.skuGroup?.skuGroupId,
                groupName:
                  skuInclusion?.package?.inclusions?.[j]?.skuGroup?.skuGroupName,
              };
              objInclusionsSchema.subGroup = {
                subGroupId:
                  skuInclusion?.package?.inclusions?.[j]?.skuSubGroup
                    ?.skuSubGroupId,
                subGroupName:
                  skuInclusion?.package?.inclusions?.[j]?.skuSubGroup
                    ?.skuSubGroupName,
              };

              (objInclusionsSchema.contrast =
                skuInclusion?.package?.inclusions?.[j]?.contrast),
                (objInclusionsSchema.filmsRequired =
                  skuInclusion?.package?.inclusions?.[j]?.filmsRequired),
                (objInclusionsSchema.filmsUsed =
                  skuInclusion?.package?.inclusions?.[j]?.filmsUsed),
                (objInclusionsSchema.taxGroupInfo = skuInclusion?.package
                  ?.inclusions?.[j].taxGroup
                  ? skuInclusion?.package?.inclusions?.[j].taxGroup
                  : "");
              inclusions.push({ ...objInclusionsSchema });
            }
            totalAmount = Number(totalAmount) + Number(skuInclusion?.package?.skuPrice);
            // console.log(skuInclusion, "agreementData-123456")
            const objPackage = capAppointment?.packages?.filter((objPack: any) => objPack?.packageId === skuInclusion?.package?.skuId);
            let lineItemsSchema: any = {
              agreementInfo: agreementInfo,
              itemId: skuInclusion?.package?.skuId,
              itemName: skuInclusion?.package?.skuName,
              itemCode: skuInclusion?.package?.skuCode,
              itemDescription: skuInclusion?.package?.skuDescription,
              itemType: skuInclusion?.package?.skuType,
              serviceType: skuInclusion?.package?.serviceType,
              sponsorshipInfo: {
                sponsorship: OrderSchema?.agreementInfo?.sponsorshipPercent,
              },
              chargeHeadInfo: {
                chargeHeadId: skuInclusion?.package?.chargeHeadInfo?.chargeHeadId,
                chargeHeadName:
                  skuInclusion?.package?.chargeHeadInfo?.chargeHeadName,
              },
              capAppointmentPackageId: objPackage?.length > 0 ? objPackage?.[0]?.refAppointmentId : null,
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
                (skuInclusion?.package?.quantity
                  ? skuInclusion?.package?.quantity
                  : 1),
              targetFacilityInfo: targetFacilityInfo,
              taxGroupInfo: skuInclusion?.package?.taxGroup,
              totalAfterDiscount: (Number(100 - OrderSchema?.agreementInfo?.sponsorshipPercent) / 100) * (skuInclusion?.package?.skuPrice *
                (skuInclusion?.package?.quantity
                  ? skuInclusion?.package?.quantity
                  : 1)),
              taxAmounts: [],
              taxGroup: taxGroups,
              taxAfterDiscount: 0,
              taxAmount: 0,
              sponsorshipAmount: 0,
            };
            customerToPay = Number(customerToPay) + Number(lineItemsSchema?.totalAfterDiscount);
            caplineItems.push({ ...lineItemsSchema });
          });

          OrderSchema.lineItems = caplineItems;
          OrderSchema.orderType = MedexOrderType.CORPORATE_AGREEMENT;
          OrderSchema.employerToPay = Number(totalAmount) - Number(customerToPay);
          OrderSchema.customerToPay = customerToPay;
          OrderSchema.totalAmount = OrderSchema.totalAfterDiscount = Number(OrderSchema.employerToPay) + Number(OrderSchema.customerToPay);
          OrderSchema.taxAfterDiscount = 0;
          OrderSchema.dueAmount = customerToPay;
          // console.log(`appointmentPackagesOrderSchema`, caplineItems, OrderSchema);
          OrderSchema.status = MedexOrderStatus.OPEN;

          try {
            if (caplineItems?.some((objitems: any) => (objitems?.group?.groupId === null || objitems?.group?.groupId === undefined || objitems?.group?.groupId === "" || objitems?.subGroup?.subGroupId === "" || objitems?.subGroup?.subGroupId === null || objitems?.subGroup?.subGroupId === undefined || objitems?.chargeHeadInfo?.chargeHeadId === "" || objitems?.chargeHeadInfo?.chargeHeadId === null || objitems?.chargeHeadInfo?.chargeHeadId === undefined) || (objitems?.itemType === Sku_Type?.PACKAGE && objitems?.inclusions?.length === 0))) {
              setAlertMessage('Please update mandatory fields in sku and try again...!');
              setAlertMessageStatus(() => true);
              setCreateOrderButton(() => false);
              setLoading(false);
              setOpenModal(() => false);
              return;
            }
            const visitdetails = await ordersService.PatientNewVisit(billingObject);
            OrderSchema.visitId = visitdetails.data.ahllVisitId
            await ordersService
              .createOrdersData({ ...OrderSchema })
              .then((res: any) => {
                // console.log(res?.data, "cap Appointment conversion");
                if (res?.data?.orderId) {
                  // console.log(`capordersService`, res);
                  router.push(
                    `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/corporatebill?orderId=${res?.data?.orderId}`
                  );
                } else {
                  setAlertMessage(res?.data?.result);
                  setAlertMessageStatus(true);
                  setCreateOrderButton(() => false);
                  setLoading(false);
                  setOpenModal(() => false);
                  return;
                }
              });
          } catch (e: any) {
            setAlertMessage(`something went wrong-${e?.message}`);
            setAlertMessageStatus(true);
            setCreateOrderButton(() => false);
            setLoading(false);
            setOpenModal(() => false);
            return;
          }
        }
        else {
          // debugger;
          setAlertMessage('Agreement and Package details are not matched.Please try again once...!');
          setAlertMessageStatus(true);
          setCreateOrderButton(() => false);
          setLoading(false);
          setOpenModal(() => false);
          return;
        }
        // console.log(`appointmentPackagesa`, objAgreementPackages?.data?.agreement);

      } else {
        // debugger;
        setAlertMessage('Agreement is not available.Please try again once...!');
        setAlertMessageStatus(true);
        setCreateOrderButton(() => false);
        setLoading(false);
        setOpenModal(() => false);
        return;
      }
    } catch (e: any) {
      setAlertMessage(`something went wrong-${e?.message}`);
      setAlertMessageStatus(true);
      setCreateOrderButton(() => false);
      setLoading(false);
      setOpenModal(() => false);
      return;

    }
    setCreateOrderButton(() => false);
    setLoading(false);
  };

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
                  Cap Appointment Details:-
                </div>
                <div>
                  <PatientInfo patientDetails={capAppointmentData} />
                </div>
                <div className="">
                  <div className="">
                    <div className="bg-white border rounded-lg px-4 py-4">
                      <div className="flex">
                        <div className="text-start text-sm font-medium text-gray-500 w-40">
                          Preferred Time:
                        </div>
                        <div className="text-start text-sm text-gray-900">
                          {dateNew(capAppointmentData?.preferedTime)}
                        </div>
                      </div>
                      <div className="flex mt-2">
                        <div className="text-start text-sm font-medium text-gray-500 w-40">
                          Employer Info:
                        </div>
                        <div className="text-start text-sm text-gray-900 underline inline-flex">
                          {capAppointmentData?.employerInfo?.employerName}{" "}
                          ({capAppointmentData?.employerInfo?.employerDisplayId || "N/A"})
                        </div>
                      </div>
                      <div className="flex mt-2">
                        <div className="text-start text-sm font-medium text-gray-500 w-40">
                          Agreement Info:
                        </div>
                        <div className="text-start text-sm text-gray-900">
                          <div>{capAppointmentData?.agreementInfo?.agreementName}</div>
                          <div>
                            {capAppointmentData?.agreementInfo?.agreementDisplayId
                              ? `(${capAppointmentData?.agreementInfo?.agreementDisplayId})`
                              : "(N/A)"}
                          </div>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>
                <div className="">
                  <div className="py-6">
                    <div className="grid  gap-2 bg-white border rounded-lg px-4 py-4">
                      <table className=" min-w-full divide-y divide-gray-300">
                        <thead className="bg-gray-100">
                          <tr>
                            <th
                              scope="col"
                              className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
                            >
                              Package
                            </th>
                          </tr>
                        </thead>
                        <tbody className=" divide-y divide-gray-200 bg-onPrimary">
                          {capAppointmentData?.packages?.map(
                            (item: any, idx: any) => (
                              <tr key={idx}>
                                <td className="whitespace-nowrap divide-y divide-gray-200 text-left py-4 pl-4 pr-3 text-sm font-medium text-gray-700 sm:pl-6">
                                  <span className="font-bold text-md">
                                    {idx + 1}
                                  </span>
                                  ){item?.packageName} {<>{" ("}{item?.packageDisplayId ? item?.packageDisplayId : "N/A"}{") "}</>}
                                </td>
                              </tr>
                            )
                          )}
                        </tbody>
                      </table>
                    </div>
                    {/* {capAppointmentData?.status === "CREATED" ?
                      <>
                        <button
                          onClick={() => convertToOrder(capAppointmentData, capAppointmentData?.customerInfo, capAppointmentData?.capAppointmentId)}
                          className="cursor:alias bg-trasnparent mt-2 hover:bg-primary-300 text-primary-500 hover:text-white font-normal font-sarif py-2 px-4 border border-primary-400 rounded w-18"
                        >
                          Create Order
                        </button>
                        <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-4">
                          <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                            Filter By Customer
                          </label>
                          <input
                            placeholder="Appointment Id, Name, UHID, Phone No."
                            // value={patientName}
                            className="max-w-sm w-52 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                            // onChange={(e) => FilterOrderByCustomer(e)}
                            type="text"
                          />
                          <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">
                            <button
                              // onClick={clearFilter}
                              className="bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
                            >
                              Reset Filters
                            </button>
                          </div>
                        </div>
                      </> */}
                    {capAppointmentData?.status === "CREATED" ? (
                      <div className="flex items-center space-x-4">
                        <button
                          disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || createOrderButton}

                          onClick={() => convertToOrder(capAppointmentData, null)}  //,capAppointmentData?.customerInfo, capAppointmentData?.capAppointmentId
                          className="mt-4 cursor-alias bg-transparent mt-2 hover:bg-primary-300 text-primary-500 hover:text-white font-normal font-serif py-2 px-4 border border-primary-400 rounded"
                        >
                          Create Order
                        </button>
                        {
                          tagBillNoVisible === false ? (
                            <button
                              disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true}
                              onClick={() => TagBillNoHandler()}
                              className="mt-4 cursor-alias bg-transparent mt-2 hover:bg-primary-300 text-primary-500 hover:text-white font-normal font-serif py-2 px-4 border border-primary-400 rounded"
                            >
                              Tag Bill No
                            </button>
                          ) : null
                        }
                        {
                          tagBillNoVisible === true ?
                            <>
                              <div className="flex items-center">
                                <label className="mt-4 ml-1 block text-secondary-700 text-sm font-bold mb-2">
                                  Tag Bill No
                                </label>
                                <input
                                  placeholder="Enter Bill No"
                                  value={searchOrderId}
                                  onChange={(e) => setSearchOrderId(e.target.value)}
                                  className="mt-4 max-w-sm w-52 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md ml-2"
                                  type="text"
                                />
                              </div>
                              {searchOrderId?.length > 0 ?
                                <button
                                  className="bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-3 ml-2"
                                  onClick={confirmAlertHandler}
                                >
                                  Update Bill No
                                </button> : null}
                              <button
                                className="bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-3 ml-2"
                                onClick={handleCancelClick}
                              >
                                Cancel
                              </button>
                            </> : null
                        }

                      </div>
                    ) : null}

                    {/* {console.log(capAppointmentData?.capAppointmentId, "capAppointmentData")} */}

                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
          {/* <div>
            <DailogBox
              open={alertMessageStatus}
              setOpen={setAlertMessageStatus}
              titleDataValue={titleDataValue}
            />
          </div> */}
          <div>
            <GoBackPopUp open={openAlert} setOpen={setOpenAlert} handleSubmit={handleSearchButtonClick} contentMessage={`Are you sure want to update Bill No ${searchOrderId}`} />
          </div>
          {phoneNumber || userUhid ? (
            <div>
              <SearchCommandPalette
                show={show}
                setShow={setShow}
                capPhoneNumber={phoneNumber}
                userUhid={userUhid}
                registrationType={registrationType}
                capAppointmentData={capAppointmentData}
                convertToOrder={convertToOrder}
                noUserFound={noUserFound}
                setNoUserFound={setNoUserFound}
                capID={capID}
              // setCapAppointmentData={setCapAppointmentData}
              />

            </div>
          ) : null}
        </div>
        <Model onClose={() => setOpenModal(false)} show={openModal} />
        <AlertMesseages
          open={alertMessageStatus}
          setOpen={setAlertMessageStatus}
          message={alertMessage}
        />
      </Dialog>
    </Transition.Root>
  );
}
