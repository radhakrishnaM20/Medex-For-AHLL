import { Fragment, useEffect, useRef, useState } from "react";
import Router, { useRouter } from "next/router";
import { Dialog, Transition } from "@headlessui/react";
import PatientInfo from "./patientInfo";
import { dateNewr, dateNew, dateNewc } from "../Billing/ReUsableFunctions";
import SelectedDoctotVisitDetailPopUp from "../Billing/SelectedDoctorVisitDetailPopUp";
import iamService from "../../services/iam.service";
import { Sku_Type } from '../../models/MedexSku';
import { useAppSelector } from "../../redux/hooks";
import scmService from "../../services/scm.service";
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import GoBackPopUp from "../GoBackUp";
import { bookOrdersSchema, ordersSchema } from "../../schemaFiles/orders";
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
import moment from 'moment';
import ordersService from "../../services/orders.service";
import appointmentScheduler from '../../services/appointmentScaduler.service';
import Loader from "../Billing/Loader";
import AlertMesseages from "../Billing/AlertMesseages";
import ratecardService from "../../services/ratecards.service";
import CustomerInfo from "../Billing/CustomerInfo";
import SearchCommandPalette from "../../components/Home/SearchCommandPalette";
import usersService from "../../services/users.service";
import skuservice from "../../services/sku.service";
import { PREFERENCE_TYPES } from "../../constants";
import { v4 as uuidv4 } from "uuid";
import { BookStatus } from "../../models/Lead";
import sponsorsService from "../../services/sponsors.service";
import { async } from "rxjs";
import masterApprovalService from "../../services/master-approvals.service";

export default function BookAppointmentPopup({
  viewPopupState,
  setViewPopupState,
  bookAppointmentData,
  viewIndex,
  // convertToOrder, 
  list,
  setConsultationDoctorData,
  consultationDoctorData
}: any) {
  // console.log(viewPopupState, setViewPopupState, "viewPopupStateviewPopupState");
  const router = useRouter();
  // let orderId: any = router.query.orderId;
  const exchangeToken = localStorage.getItem("exchangeToken");
  const [isBrowser, setIsBrowser] = useState(false);
  const [openSelectDoctorPopUp, setOpenSelectDoctorPopUp] = useState(false)
  const [visitData, setVisitData] = useState({});
  const [parameters, setParameters] = useState([]);
  const [attachmentInfo, setAttachementInfo] = useState([]);
  const [tableItemData, setTableItemData] = useState([]);
  // const [consultationData, setConsultationData] = useState({});
  const [selectedDoctorDetails, setSelectedDoctorDetails] = useState([]);
  const [appointmentAccessToken, setAppointmentAccessToken] = useState();
  const [showModel, setShowModel] = useState(false);
  const [appointmentDateSelected, setAppointmentDateSelected] = useState('');
  const [availableSlot, setAvailableSlot] = useState<any>();
  const [availableDocSlots, setAvailableDocSlots] = useState([]);
  const [resourcedetails, setResourceDetails] = useState<any>();
  const [appointmentToken, setAppointmentToken] = useState();
  const [apiTokenForConsultation, setApiTokenForConsultation] = useState();
  const [selectedSlots, setSelectedSlots] = useState<any>();
  const [loading, setLoading] = useState(false);
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [searchField, setSearchField] = useState(false);
  const [show, setShow] = useState(false);
  const [openAlert, setOpenAlert] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState();
  const [userUhid, setUserUhid] = useState();
  const [registrationType, setRegistrationType] = useState("");
  const [noUserFound, setNoUserFound] = useState(false);
  const [capID, setCapID] = useState();
  const [visitAction, setVisitAction] = useState(false);
  const [doctorSourcefrom, setDoctorSourceFrom] = useState('newBookAppointment');
  const [disableSubmit, setDisableSubmit] = useState(false);
  // const [bookAppointmentData, setBookAppointmentData] = useState("");
  const [primaryUser, setPrimaryUser] = useState<any>({
    medexUID: null,
    uhId: null,
    fullName: null,
  });
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  const [facilityInfo, setFacilityInfo] = useState<any>();

  const [consultationRatecards, setConsultationRatecards] = useState<any>([]);
  const [selectedRatecard, setSelectedRatecard] = useState<any>(bookAppointmentData?.rateCardInfo);

  const getAhllAppScopes = async () => {
    if (getScopes?.length > 0) {
      let userPreferences = getScopes?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      setOneHubUserPreferences(userPreferences);
      // debugger;
    }
  };
  useEffect(() => {
    if (bookAppointmentData) {
      // debugger;
      getConsultationRatecardsByOrderType();
    }
  }, [bookAppointmentData?.for])

  const getConsultationRatecardsByOrderType = async () => {
    let objSetOfRateCards: any = "";
    //below set of code finding the mapped consultation rate cards against facility or agreement
    // we are filtering the consultation ratecards along with provided doctor details to fetch exact ratecrds in UI
    // debugger;
    if (bookAppointmentData?.bookingFor !== 'corporate') {
      // it is for retail consultaion purpose
      const consultationPreference = getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.CONSULTATION_RATE_CARDS);
      if (consultationPreference?.[0]?.preferenceInfo?.rateCards?.length === 1) {
        let objRateCardInfo = {
          rateCardId: consultationPreference?.[0]?.preferenceInfo?.rateCards?.[0]?.doctorRateCardId,
          rateCardName: consultationPreference?.[0]?.preferenceInfo?.rateCards?.[0]?.doctorRateCardName
        }
        objSetOfRateCards = consultationPreference?.[0]?.preferenceInfo?.rateCards?.[0]?.doctorRateCardId;
        setSelectedRatecard(objRateCardInfo);
      } else {
        consultationPreference?.[0]?.preferenceInfo?.rateCards?.map((objRates: any) => {
          if (objSetOfRateCards === "") {
            objSetOfRateCards = objRates?.doctorRateCardId
          } else {
            objSetOfRateCards = objSetOfRateCards + "," + objRates?.doctorRateCardId
          }
        });
        consultationPreference?.[0]?.preferenceInfo?.rateCards?.[0]?.doctorRateCardId
        setConsultationRatecards(consultationPreference?.[0]?.preferenceInfo?.rateCards);
      }
    } else {
      // it is corporate consultation purpose
      if (bookAppointmentData?.bookingFor === 'corporate') {
        const objAgrementRatecards: any = [];
        const objAgreementsData: any = await sponsorsService.getAgreementBySponsorId(bookAppointmentData?.employerInfo?.employerId, bookAppointmentData?.agreementInfo?.agreementName);
        // debugger;
        if (objAgreementsData?.agreements?.length === 0) {
          setAlertMessage(`agreement details  are not matched against ${bookAppointmentData?.agreementInfo?.agreementName}...!`);
          setAlertMessageStatus(() => true);
          return;
        }
        const objAgreementInfo: any = objAgreementsData?.agreements?.filter((objAgree: any) => objAgree?.agreementId === bookAppointmentData?.agreementInfo?.agreementId && objAgree?.agreementName === bookAppointmentData?.agreementInfo?.agreementName);
        if (objAgreementInfo?.length) {
          if (objAgreementInfo?.[0]?.isRetailBillApplied === true && objAgreementInfo?.[0]?.cntRateCards?.length > 0) {
            // debugger;
            if (objAgreementInfo?.[0]?.cntRateCards?.filter((objCnt: any) => objCnt?.appliedFacilities?.some((objFac: any) => objFac?.facilityId === bookAppointmentData?.facilityInfo?.facilityId))) {

              let objRateCardsByFacility: any = [];
              let objCntRateCardsByFacility: any = [];
              // debugger;
              objAgreementInfo?.[0]?.rateCards?.map((objRate: any) => {
                if (
                  objRate?.appliedFacilities?.filter(
                    (objFac: any) =>
                      objFac?.facilityId === bookAppointmentData?.facilityInfo?.facilityId
                  )?.length > 0
                ) {
                  objRateCardsByFacility.push(objRate);
                }
              });
              objAgreementInfo?.[0]?.cntRateCards?.map((objRate: any) => {
                if (
                  objRate?.appliedFacilities?.filter(
                    (objFac: any) =>
                      objFac?.facilityId === bookAppointmentData?.facilityInfo?.facilityId
                  )?.length > 0
                ) {
                  objCntRateCardsByFacility.push(objRate);
                  if (objAgreementInfo?.[0]?.cntRateCards?.length === 1) {
                    setSelectedRatecard({ rateCardId: objCntRateCardsByFacility?.[0]?.doctorRateCardId, rateCardName: objCntRateCardsByFacility?.[0]?.doctorRateCardName });
                    if (objSetOfRateCards === "") {
                      objSetOfRateCards = objCntRateCardsByFacility?.[0]?.doctorRateCardId;
                    } else {
                      objSetOfRateCards = objSetOfRateCards + "," + objCntRateCardsByFacility?.[0]?.doctorRateCardId
                    }

                    setConsultationRatecards(() => []);
                  } else {
                    setSelectedRatecard(() => { });
                    objAgrementRatecards.push({
                      ...objAgrementRatecards,
                      doctorRateCardId: objRate?.doctorRateCardId,
                      doctorRateCardName: objRate?.doctorRateCardName,
                    });
                    if (objSetOfRateCards === "") {
                      objSetOfRateCards = objCntRateCardsByFacility?.[0]?.doctorRateCardId;
                    } else {
                      objSetOfRateCards = objSetOfRateCards + "," + objCntRateCardsByFacility?.[0]?.doctorRateCardId
                    }
                  }
                }
              });
              setConsultationRatecards([...objAgrementRatecards]);
              let objagreementInfo = {
                agreementId: objAgreementInfo?.[0]?.agreementId,
                agreementDisplayId: objAgreementInfo?.[0]?.agreementDisplayId,
                agreementName: objAgreementInfo?.[0]?.agreementName,
                sponsorshipPercent: objAgreementInfo?.[0]?.from && objAgreementInfo?.[0]?.from === 'dependentCollection' ? objAgreementInfo?.[0]?.dependentAgreementPercentage : objAgreementInfo?.[0]?.sponsershipPercentage,
                effectiveFrom: objAgreementInfo?.[0]?.effectiveFrom,
                effectiveTo: objAgreementInfo?.[0]?.effectiveTo,
                supportingDocuments: objAgreementInfo?.[0]?.documents,
                instructionsForBilling: objAgreementInfo?.[0]?.instructionsForBilling,
                isActive: objAgreementInfo?.[0]?.isActive,
                isRetailBillApplied: objAgreementInfo?.[0]?.isRetailBillApplied,
                cntRateCards: objCntRateCardsByFacility, //agreement?.cntRateCards,
                discountPlans: objAgreementInfo?.[0]?.discountPlans,
                rateCards: objRateCardsByFacility, //agreement?.rateCards,
                isdiscretionaryDiscount: objAgreementInfo?.[0]?.isDiscretionaryDiscount
              }
              bookAppointmentData.agreementInfo = objagreementInfo;
            } else {
              setAlertMessage(`consultation ratecards are not matched against ${bookAppointmentData?.facilityInfo?.facilityName}...!`);
              setAlertMessageStatus(() => true);
              return;
            }
          } else {
            setAlertMessage(`consultation ratecards are not matched against ${bookAppointmentData?.agreementInfo?.agreementName}...!`);
            setAlertMessageStatus(() => true);
            return;
          }
        }
        else {
          setAlertMessage(`No data found against ${bookAppointmentData?.agreementInfo?.agreementName}...!`);
          setAlertMessageStatus(() => true);
          return;
        }
      }
    }
    // debugger;
    const objconsultDocRateCards = await ratecardService.getDoctorsFromRatecardByText(
      objSetOfRateCards,
      null, null,
      bookAppointmentData?.doctorInfo?.resourceId
    );
    // debugger;
    if (objconsultDocRateCards?.data?.ratecards?.length) {
      let objData: any = [];
      objconsultDocRateCards?.data?.ratecards?.map((objCards: any) => {
        objData.push({
          doctorRateCardId: objCards?.doctorRateCardId,
          doctorRateCardName: objCards?.doctorRateCardName
        })
      })
      setConsultationRatecards(() => objData)
    } else {
      setConsultationRatecards(() => []);
    }
  }

  const consultationRatecardChangeHadler = async (event: any) => {
    let objRateCardInfo = {
      rateCardId: "",
      rateCardName: ""
    }
    if (event?.value !== "") {
      objRateCardInfo.rateCardId = event?.target?.value;
      objRateCardInfo.rateCardName = event.target.options[event.target.selectedIndex].text;
    }
    setSelectedRatecard(objRateCardInfo);
    console.log(event, "consultationRatecards-111");
  }

  let getScopes: any = [];
  getScopes = useAppSelector((state: any) => state?.preferences);

  const checkVisitType = async () => {
    // debugger;
    if (bookAppointmentData?.doctorInfo?.resourceId !== "undefined") {
      let getConsultationDetails: any = {}
      getConsultationDetails = await ratecardService.getConsultationDetailsByDoctorId(selectedRatecard?.rateCardId, loggedInUser?.clientId, bookAppointmentData?.doctorInfo?.resourceId);
      if (
        getConsultationDetails?.data?.ratecard?.length
      ) {
        const visitData = await ordersService.getVisitType(
          bookAppointmentData?.customerInfo?.appUserDisplayId,
          loggedInUser?.clientId,
          bookAppointmentData?.doctorInfo?.resourceId,
          getConsultationDetails?.data?.ratecard?.[0]?.numberOfReviewDays,
          getConsultationDetails?.data?.ratecard?.[0]?.numberOfReviewsAllowed
        );
        setVisitData({ ...visitData?.data?.visitData });
        setSelectedDoctorDetails({ ...getConsultationDetails?.data?.ratecard?.[0] });
        setConsultationDoctorData(() => getConsultationDetails?.data?.ratecard);
        setOpenSelectDoctorPopUp(true);
      }
      else {
        setAlertMessage(`Doctor details are not available in ${selectedRatecard?.rateCardName} ...!`);
        setAlertMessageStatus(() => true);
        setOpenSelectDoctorPopUp(false);
        return;
      }
    }
    else {
      setAlertMessage('Doctor details are not available yet...!');
      setAlertMessageStatus(() => true);
      setOpenSelectDoctorPopUp(false);
      return;
    }

  };

  // console.log("visitData: ", consultationDoctorData, visitData);

  // useEffect(() => {
  //   const fetchData = async () => {
  //     try {
  //       const getSkuData = await iamService.getSkuDetailsFromSkuIdAndRateCardId(
  //         bookAppointmentData?.rateCardInfo?.rateCardId,
  //         bookAppointmentData?.doctorInfo?.resourceId
  //       );
  //       // console.log("getSkuData", getSkuData);
  //     } catch (error) {
  //       console.error("Error fetching data:", error);
  //     }
  //     getAhllAppScopes();
  //   };

  //   fetchData();
  //   // checkVisitType();
  // }, [bookAppointmentData?.rateCardInfo?.rateCardId, bookAppointmentData?.doctorInfo?.resourceId]);

  useEffect(() => {
    getAhllAppScopes();
  }, [getScopes?.length, bookAppointmentData?.doctorInfo?.resourceId])

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );


  useEffect(() => {
    if (!loggedInUser?.decodedTokenInfo?.facility?.facilityId) return; // Don't call until userId is defined

    const fetchData = async () => {
      try {
        // debugger;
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
    };

    fetchData();
  }, [loggedInUser?.decodedTokenInfo]);

  const visitPopupHandler = async () => {
    // debugger
    if (!selectedRatecard?.rateCardId) {
      setAlertMessageStatus(() => true);
      setAlertMessage('Please Select RateCard');
      return;
    }
    await checkVisitType();
  }

  const handleDateChange = async (date: any) => {
    setLoading(() => true);
    getAvailableSlotsByDate(date);
  };

  const getAvailableSlotsByDate = async (date: any) => {
    setAppointmentDateSelected(() => date);
    const appointmentSchldrPreference = getScopes?.filter(
      (AllScopes: any) =>
        AllScopes?.preferenceType === PREFERENCE_TYPES?.APPOINTMENT_SCHEDULER
    );

    let objSchemaForToken = {
      username: appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentUserName,
      password: appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentPassword,
      grantType: appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentGrantType,
      fcmId: appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentFcmId,
      imeiNo: appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentImeiNo,
      source: appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentSource,
      mobile: appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentMobileNo,
      deviceInfo: appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentDeviceInfo
    }
    let getTokenForAppointment = await appointmentScheduler.createAppointmentToken(objSchemaForToken);
    // console.log(getTokenForAppointment, "getAvailableDoctorSlotsForDoctor");

    let objSchema = {
      hospitalId: bookAppointmentData?.hospitalId,
      doctorId: bookAppointmentData?.doctorInfo?.doctorId,
      specialityId: bookAppointmentData?.doctorInfo?.AppSpecialityId, //getSelectedDoctorName?.specialityInfo?.specialityId,
      appointmentDate: moment(date)?.format('DD-MM-YYYY'),
      isAllSessions: true,
      authToken: getTokenForAppointment?.data?.token?.access_token
    }

    let getAvailableDoctorSlotsForDoctor = await appointmentScheduler.getAvailableDoctorSlots(objSchema)
    setAvailableDocSlots(() => getAvailableDoctorSlotsForDoctor?.data?.slots?.doctorSlotsResponse)
    // console.log(getAvailableDoctorSlotsForDoctor?.data?.slots?.doctorSlotsResponse, getTokenForAppointment, "getAvailableDoctorSlotsForDoctor")
    setAppointmentToken(() => getAvailableDoctorSlotsForDoctor?.data?.slots?.appointmentToken);
    setApiTokenForConsultation(() => getTokenForAppointment?.data?.token?.access_token);
    setLoading(() => false);
  }


  const handleAvailableSlotChange = async (bookingSlot: any) => {
    setAvailableSlot(() => bookingSlot);
    setSelectedSlots(() => bookingSlot);
    // console.log(bookingSlot, "bookingSlotbookingSlot")
  };

  const appointmentCancel = async () => {

    let txtComments: any = document.getElementById('txtRemarks');
    if (txtComments?.value?.length === 0) {
      setAlertMessageStatus(() => true);
      setAlertMessage('Please Enter Remarks');
      setViewPopupState(() => true);
      // return;
    } else {
      setLoading(() => true);
      let appointment_AccessToken = "";
      if (!appointmentAccessToken) {
        const appointmentSchldrPreference = getScopes?.filter(
          (AllScopes: any) =>
            AllScopes?.preferenceType === PREFERENCE_TYPES?.APPOINTMENT_SCHEDULER
        );

        let objSchemaForToken = {
          username: appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentUserName,
          password: appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentPassword,
          grantType: appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentGrantType,
          fcmId: appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentFcmId,
          imeiNo: appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentImeiNo,
          source: appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentSource,
          mobile: appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentMobileNo,
          deviceInfo: appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentDeviceInfo
        }
        let getTokenForAppointment = await appointmentScheduler.createAppointmentToken(objSchemaForToken);
        setAppointmentAccessToken(() => getTokenForAppointment?.data?.token?.access_token);
        appointment_AccessToken = getTokenForAppointment?.data?.token?.access_token;
      }
      let getappointmentStatus: any = await appointmentScheduler.CancelAnAppointment(bookAppointmentData?.bookAppointmentId, { "appointmentId": bookAppointmentData?.refBookAppointmentId, "comments": txtComments?.value, authToken: appointmentAccessToken ? appointmentAccessToken : appointment_AccessToken });
      if (getappointmentStatus?.data?.warningMessage) {
        setAlertMessage(getappointmentStatus?.data?.warningMessage);
        setAlertMessageStatus(() => true);
      } else {
        setAlertMessage('Appointment cancelled successfully....!');
        setAlertMessageStatus(() => true);
        setViewPopupState(() => false);
        list("firstPage");
      }
      setLoading(() => false);
    }
  }

  const appointmentReshedule = async () => {
    setShowModel(() => true);
    setLoading(() => true);
    setDisableSubmit(() => false);
    getAvailableSlotsByDate(moment(new Date()));
  }

  const bookAnotherAppointmentHandler = async () => {
    if (bookAppointmentData?.customerInfo?.appUserDisplayId) {
      router.push({
        pathname: "/Registrations/bookAppointments",
        query: {
          uhid: bookAppointmentData?.customerInfo?.appUserDisplayId,
          registrationType: "newBookAppointment"
        },
      });
    }
    else {
      router.push({
        pathname: "/Registrations/bookAppointments",
        query: {
          bookAppId: bookAppointmentData?.bookAppointmentDisplayId,
          registrationType: "anotherBookAppointment"
        },
      });
    }
  }

  const confirmAlertHandler = () => {
    // console.log(selectedSlots, availableSlot, "selectedSlots");
    if (!availableSlot?.slotId || availableSlot === undefined) {
      setAlertMessageStatus(() => true);
      setAlertMessage('Please select slot before proceeding....!');
      // setShowModel(() => false);
      // setLoading(()=>false);
      return;
    } else if (availableSlot?.slotId === bookAppointmentData?.appointmentSlot?.slotId) {
      setAlertMessageStatus(() => true);
      setAlertMessage('Same slot not allowed to reshedule an appointment....!');
      return;
    }
    setOpenAlert(true);
  }

  const handleConfirm = async () => {
    // debugger;
    convertToOrder(bookAppointmentData, bookAppointmentData?.customerInfo, bookAppointmentData?.bookAppointmentId);
    setOpenAlert(false);
  }
  const handleSubmit = async () => {
    setLoading(() => true);
    setDisableSubmit(() => true)
    let appointment_AccessToken = "";
    if (!appointmentAccessToken) {
      const appointmentSchldrPreference = getScopes?.filter(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.APPOINTMENT_SCHEDULER
      );

      let objSchemaForToken = {
        username: appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentUserName,
        password: appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentPassword,
        grantType: appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentGrantType,
        fcmId: appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentFcmId,
        imeiNo: appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentImeiNo,
        source: appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentSource,
        mobile: appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentMobileNo,
        deviceInfo: appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentDeviceInfo
      }
      let getTokenForAppointment = await appointmentScheduler.createAppointmentToken(objSchemaForToken);
      setAppointmentAccessToken(() => getTokenForAppointment?.data?.token?.access_token);
      appointment_AccessToken = getTokenForAppointment?.data?.token?.access_token;
    }

    let getTokenForAppointment = await appointmentScheduler.ResheculeAnAppointment(bookAppointmentData?.bookAppointmentId, { "appointmentId": bookAppointmentData?.refBookAppointmentId, appointmentDate: moment(appointmentDateSelected)?.format('DD-MM-YYYY'), slotId: availableSlot?.slotId, slotTime: availableSlot?.time, authToken: appointmentAccessToken ? appointmentAccessToken : appointment_AccessToken });
    // console.log(getTokenForAppointment?.data?.token?.access_token, appointmentAccessToken, "getAvailableDoctorSlotsForDoctor");
    setLoading(() => false);
    if (getTokenForAppointment?.data?.status === "Success") {
      setAlertMessageStatus(() => true);
      setAlertMessage('Booking rescheduled successfully');
      setViewPopupState(() => false);
      setShowModel(() => false);

      // page reload after Reshcedule an appointment
      setTimeout(() => {
        // Reload the page
        const queryParams = "bookAppointment=true";
        const newUrl = `${window.location.pathname}?${new URLSearchParams(queryParams).toString()}`;
        window.location.href = newUrl;
      }, 2000); // 2 seconds delay

      return;
    } else {
      setDisableSubmit(() => false);
      setAlertMessageStatus(() => true);
      setAlertMessage(getTokenForAppointment?.data?.appointmentDetails ? getTokenForAppointment?.data?.appointmentDetails : getTokenForAppointment?.data?.message);
    }

  }
  const close = () => {
    setViewPopupState(false);
  };
  function newRegistrationwithAppIdHandler() {

    localStorage.setItem("userPhoneNumber", bookAppointmentData?.customerInfo?.phone);
    setShow(true);
    setViewPopupState(() => false)
    setPhoneNumber(bookAppointmentData?.customerInfo?.phone);
    setUserUhid(bookAppointmentData?.customerInfo?.phone);
    setRegistrationType("newBookAppointment");
    setCapID(bookAppointmentData?.bookAppointmentId)
  }

  const displayuserDetails = async () => {
  }
  const cancelButtonRef = useRef(null);
  // console.log(`bookAppointmentData`, bookAppointmentData)


  const convertToOrder = async (bookAppointmentData: any, customerDetails: any, bookAppointmentId: any) => {

    if (consultationDoctorData?.length === 0 || !consultationDoctorData?.[0]?.typeOfVisit || !selectedRatecard?.rateCardId) {
      setAlertMessage('Please select visit type before converting to order...!');
      setAlertMessageStatus(() => true);
      setViewPopupState(() => true);
      return;
    }

    if (!bookAppointmentData?.appointmentSlot?.slotId || !bookAppointmentData?.appointmentSlot?.time) {
      setAlertMessage('Please select slot before converting to order...!');
      setAlertMessageStatus(() => true);
      setViewPopupState(() => true);
      return;
    }

    setCapID(bookAppointmentId);
    // setViewPopupState(false)
    let OrderSchema: any = JSON.parse(JSON.stringify(bookOrdersSchema));

    try {
      setLoading(true);
      //Patient Info
      if (!customerDetails?.uhid) {
        localStorage.setItem("userPhoneNumber", customerDetails?.phone);
        setShow(true);
        setPhoneNumber(customerDetails?.phone);
        setUserUhid(customerDetails?.phone);
        setRegistrationType("newBookAppointment");
        setLoading(false);
        return;
      } else {
        const userUhidDetails = await usersService?.searchUserByUhid(
          customerDetails?.uhid, loggedInUser?.decodedTokenInfo?.facility?.facilityId
        );
        // console.log(`userUhidDetails`, userUhidDetails);

        if (userUhidDetails?.length > 0) {
          setShow(false);
          const userDetails = await usersService?.getUserByUHID(
            customerDetails?.uhid
          );
          // console.log(`userDetails`, userDetails);
          if (userDetails) {
            // debugger;
            if (isNaN(userDetails?.appUserInfo?.dobInEpoch) || userDetails?.appUserInfo?.dobInEpoch === null || userDetails?.appUserInfo?.dobInEpoch === 0) {
              setAlertMessage('Dob is not valid.Please check it once now');
              setAlertMessageStatus(() => true);
              setViewPopupState(() => true);
              return;
            }
            if (userDetails?.appUserInfo?.gender === "" || userDetails?.appUserInfo?.gender === " " || userDetails?.appUserInfo?.gender === undefined) {
              setAlertMessage('Gender is not valid.Please check it once now');
              setAlertMessageStatus(() => true);
              setViewPopupState(() => true);
              return;
            }
            if (userDetails?.appUserInfo?.mobileNumber === "" || userDetails?.appUserInfo?.mobileNumber === " " || userDetails?.appUserInfo?.mobileNumber === undefined || userDetails?.appUserInfo?.mobileNumber?.length < 6) {
              setAlertMessage('Mobile Number is not valid.Please check it once now');
              setAlertMessageStatus(() => true);
              setViewPopupState(() => true);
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
            OrderSchema.customerInfo.fullName = (userDetails?.appUserInfo?.title === undefined
              ? " "
              : userDetails?.appUserInfo?.title) +
              " " +
              (userDetails?.appUserInfo?.firstName === undefined
                ? " "
                : userDetails?.appUserInfo?.firstName) +
              " " +
              (userDetails?.appUserInfo?.middleName === undefined
                ? " "
                : userDetails?.appUserInfo?.middleName) +
              " " +
              (userDetails?.appUserInfo?.lastName === undefined
                ? " "
                : userDetails?.appUserInfo?.lastName),
              OrderSchema.customerInfo.gender = userDetails?.appUserInfo?.gender;
            OrderSchema.customerInfo.medexUID = userDetails?.medexUID;
            OrderSchema.customerInfo.phone =
              userDetails?.appUserInfo?.mobileNumber;
            OrderSchema.facilityInfo.facilityId =
              userDetails?.facilityInfo?.facilityId;
            OrderSchema.facilityInfo.facilityName =
              userDetails?.facilityInfo?.facilityName;
          } else {
            localStorage.setItem("userUhid", customerDetails?.uhid);
            setUserUhid(customerDetails?.uhid);
            setRegistrationType("newBookAppointment");
            setShow(true);
            setLoading(false);
            return;
          }
        } else {
          localStorage.setItem("userUhid", customerDetails?.uhid);
          setUserUhid(customerDetails?.uhid);
          setRegistrationType("newBookAppointment");
          setShow(true);
          setLoading(false);
          return;
        }
      }
      const medexUserData = await usersService.getMedexUser(OrderSchema?.customerInfo?.medexUID);

      let selectedItemData: any
      if (getScopes?.length > 0) {
        let preferneces = getScopes?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.USER_REGISTRATION_FEE)
        // console.log("prefernecespreferneces", preferneces?.preferenceInfo)
        selectedItemData = await skuservice.getRegistrationFeeInfo(preferneces?.preferenceInfo?.skuDisplayId)
        // console.log(selectedItemData, "selectedItemDataselectedItemDataselectedItemData")
      }

      OrderSchema.orderId = null;
      OrderSchema.orderBillId = null;
      OrderSchema.orderDisplayId = "";
      OrderSchema.visitDisplayId = null;
      OrderSchema.visitId = "";
      OrderSchema.bookAppointmentId = bookAppointmentData?.bookAppointmentId
      //Employer Details
      OrderSchema.employerInfo.employeeId =
        bookAppointmentData?.employerInfo?.employeeId;
      OrderSchema.employerInfo.employerId =
        bookAppointmentData?.employerInfo?.employerId;
      OrderSchema.employerInfo.employerName =
        bookAppointmentData?.employerInfo?.employerName;
      let billingObject: any = {
        patientId: OrderSchema.customerInfo?.appUserId,
        patientDetails: [
          {
            patientName: "", //medexUserData?.appUserInfo?.fullName,
            mobileNo: OrderSchema?.customerInfo?.phone,
            emailId: OrderSchema?.customerInfo?.email,
            dobInEpoch: OrderSchema?.customerInfo?.dobInEpoch,
            gender: OrderSchema?.customerInfo?.gender,
            address: OrderSchema?.customerInfo?.address,
            medexUID: OrderSchema?.customerInfo?.medexUID,
            appUserId: OrderSchema?.customerInfo?.appUserId,
            appUserDisplayId: OrderSchema?.customerInfo?.appUserdisplayId,
            appUserInfo: OrderSchema?.customerInfo?.appUserInfo,
          },
        ],
        orderType: bookAppointmentData?.bookingFor === "corporate" ? MedexOrderType?.CORPORATE_AGREEMENT : MedexOrderType?.RETAIL,
        employerInfo: OrderSchema?.employerInfo,

        facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        registrationInfo: {
          registrationFee: Number(medexUserData?.registrationInfo?.registrationFee),
          registrationFeeRequired: medexUserData?.registrationInfo?.registrationFeeRequired,
          registrationFeeStatus: medexUserData?.registrationInfo?.registrationFeeStatus,
        },
        chargeHeadInfo: selectedItemData?.data?.sku?.chargeHeadInfo,
        skuGroup: selectedItemData?.data?.sku?.skuGroup,
        skuSubGroup: selectedItemData?.data?.sku?.skuSubGroup,
      };
      if (bookAppointmentData?.bookingFor === "corporate") {
        OrderSchema.orderType = MedexOrderType?.CORPORATE_AGREEMENT;
        OrderSchema.employerInfo = bookAppointmentData?.employerInfo;
        OrderSchema.agreementInfo = bookAppointmentData?.agreementInfo;
        billingObject.registrationInfo = {
          registrationFee: 0,
          registrationFeeRequired: false,
          registrationFeeStatus: "NOT_REQUIRED",
        }
      }
      billingObject.patientDetails.map((details: any) => {
        if (details?.title === "Baby" && (details?.firstName === "" || details?.firstName)) {
          details.patientName = `Baby of ${medexUserData?.appUserInfo?.babyOf}}`
        }
        else {
          details.patientName = medexUserData?.appUserInfo?.middleName ? (medexUserData?.appUserInfo?.title + " " + medexUserData?.appUserInfo?.firstName + " " + medexUserData?.appUserInfo?.middleName + " " + medexUserData?.appUserInfo?.lastName) : medexUserData?.appUserInfo?.title + " " + medexUserData?.appUserInfo?.firstName + " " + medexUserData?.appUserInfo?.lastName
        }
      });
      const visitdetails = await ordersService.PatientNewVisit(billingObject);
      OrderSchema.visitId = visitdetails.data.ahllVisitId;
      OrderSchema.visitDisplayId = visitdetails.data.visitDisplayId;
      OrderSchema.facilityInfo.facilityId = bookAppointmentData?.facilityInfo?.facilityId ? bookAppointmentData?.facilityInfo?.facilityId : loggedInUser?.decodedTokenInfo?.facility?.facilityId;
      OrderSchema.facilityInfo.facilityName = bookAppointmentData?.facilityInfo?.facilityName ? bookAppointmentData?.facilityInfo?.facilityName : loggedInUser?.decodedTokenInfo?.facility?.facilityName;

      let targetFacilityInfo = {
        facilityId: bookAppointmentData?.facilityInfo?.facilityId ? bookAppointmentData?.facilityInfo?.facilityId : loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        facilityName: bookAppointmentData?.facilityInfo?.facilityName ? bookAppointmentData?.facilityInfo?.facilityName : loggedInUser?.decodedTokenInfo?.facility?.facilityName,
      };
      let totalAmount = 0;
      let customerToPay = 0;

      const taxGroups = (await iamService.getTaxGroups())?.data?.taxGroups;
      let localSponshipAmount = 0;

      const booklineItems: any = []

      let taxTypes = getScopes?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.TAX_TYPES
      )?.preferenceInfo?.taxTypes;


      const careProviderInfo = {
        careProviderId: bookAppointmentData?.doctorInfo?.resourceId,
        careProviderName: bookAppointmentData?.doctorInfo?.doctorName,
        careProviderDisplayId: bookAppointmentData?.doctorInfo?.doctorDisplayId,
        specialityInfo: {
          specialityId: bookAppointmentData?.doctorInfo?.specialityInfo?.specialityId,
          specialityName: bookAppointmentData?.doctorInfo?.specialityInfo?.specialityName
        },
        visitType: consultationDoctorData?.[0]?.typeOfVisit,
      };

      totalAmount = Number(totalAmount);

      let lineItemsSchema: any = {
        agreementInfo: bookAppointmentData?.agreementInfo ? { agreementId: bookAppointmentData?.agreementInfo?.agreementId, agreementName: bookAppointmentData?.agreementInfo?.agreementName } : {},
        registrationInfo: {},
        itemId: bookAppointmentData?.doctorInfo?.resourceId,
        itemName: bookAppointmentData?.doctorInfo?.doctorName,
        itemDisplayId: bookAppointmentData?.doctorInfo?.doctorDisplayId,
        itemCode: bookAppointmentData?.doctorInfo?.doctorCode,
        itemDescription: bookAppointmentData?.doctorInfo?.description,
        itemType: Sku_Type?.CONSULTATION,
        serviceType: consultationDoctorData?.[0]?.serviceType,
        rateCardInfo: bookAppointmentData?.rateCardInfo ? bookAppointmentData?.rateCardInfo : { ratecardId: selectedRatecard?.ratecardId, rateCardName: selectedRatecard?.rateCardName },
        chargeHeadInfo: {
          chargeHeadId: consultationDoctorData?.[0]?.chargeHeadInfo?.chargeHeadId,
          chargeHeadName: consultationDoctorData?.[0]?.chargeHeadInfo?.chargeHeadName,
        },
        departmentInfo: consultationDoctorData?.[0]?.departmentInfo,
        inclusions: [],
        status: LineItemStatus.CREATED,
        cancelRequestRaised: false,
        appointmentSlot: {
          slotId: bookAppointmentData?.appointmentSlot?.slotId,
          time: bookAppointmentData?.appointmentSlot?.time
        },
        appointmentDate: bookAppointmentData?.appointmentDate,
        // statusLog: [],
        unitPrice: Number(consultationDoctorData?.[0]?.visitCharge),
        quantity: 1,
        price: consultationDoctorData?.[0]?.visitCharge,
        group: {
          groupId: consultationDoctorData?.[0]?.skuGroup?.skuGroupId,
          groupName: consultationDoctorData?.[0]?.skuGroup?.skuGroupName,
          sacNumber: consultationDoctorData?.[0]?.skuGroup?.sacNumber,
        },
        subGroup: {
          subGroupId: consultationDoctorData?.[0]?.skuSubGroup?.skuSubGroupId,
          subGroupName: consultationDoctorData?.[0]?.skuSubGroup?.skuSubGroupName,
        },
        netValue:
          consultationDoctorData?.[0]?.visitCharge,
        targetFacilityInfo: targetFacilityInfo,

        totalAfterDiscount: consultationDoctorData?.[0]?.visitCharge,
        isDiscountApplicable: consultationDoctorData?.[0]?.isDiscountApplicable,
        taxAmounts: [],
        taxGroup: taxGroups,
        taxAfterDiscount: 0,
        taxAmount: 0,
        sponsorshipAmount: 0,
        priceAfterDiscount: Number(consultationDoctorData?.[0]?.visitCharge),
        careProviderInfo: careProviderInfo,
        discountInfo: {},
        taxGroupInfo: [],
        sponsorshipInfo: {
          sponsorship: bookAppointmentData?.agreementInfo?.sponsorshipPercent ? bookAppointmentData?.agreementInfo?.sponsorshipPercent : 0,
        },
      };

      if (consultationDoctorData?.[0]?.isDiscountApplicable) {
        let objDiscountInfo = {
          isDiscountApplicable: true,
          discountType: DiscountType?.PERCENTAGE,
          discount: 0
        }
        lineItemsSchema.discountInfo = objDiscountInfo;
      }

      // console.log("taxTypes", taxTypes)
      const { taxAmount, taxGroup, taxAfterDiscount, taxAmounts } =
        await getTaxAmount(lineItemsSchema, taxGroups, taxTypes);
      lineItemsSchema.taxAmounts = taxAmounts;

      const netValue = Number(
        (taxAfterDiscount
          ? taxAfterDiscount
          : taxAmount
            ? taxAmount
            : 0) + (consultationDoctorData?.[0]?.visitCharge ? consultationDoctorData?.[0]?.visitCharge : 0)
      );
      const netValueAfterDiscount =
        Number(taxAfterDiscount ? taxAfterDiscount : 0) + (consultationDoctorData?.[0]?.visitCharge === null ? 0 :
          Number(consultationDoctorData?.[0]?.visitCharge >= 0
            ? consultationDoctorData?.[0]?.visitCharge : 0));
      lineItemsSchema.taxAmount = Number(taxAmount?.toFixed(2));
      lineItemsSchema.taxAfterDiscount = taxAfterDiscount
        ? Number(taxAfterDiscount?.toFixed(2))
        : 0;
      lineItemsSchema.netValue = Number(netValue?.toFixed(2));
      lineItemsSchema.taxGroup = taxGroup;
      lineItemsSchema.totalAfterDiscount = Number(netValueAfterDiscount?.toFixed(2));
      lineItemsSchema.taxGroupInfo = taxGroup;
      customerToPay = Number(customerToPay) + Number(lineItemsSchema?.totalAfterDiscount);
      booklineItems.push({ ...lineItemsSchema });

      if (
        medexUserData?.registrationInfo?.registrationFeeRequired &&
        medexUserData?.registrationInfo?.registrationFeeStatus === "PENDING_PAYMENT" && bookAppointmentData?.bookingFor !== "corporate"
      ) {

        lineItemsSchema.cancelRequestRaised = false,
          lineItemsSchema.group = {
            groupId: medexUserData?.skuGroup?.skuGroupId ? medexUserData?.skuGroup?.skuGroupId
              : selectedItemData?.data?.sku?.skuGroup?.skuGroupId ? selectedItemData?.data?.sku?.skuGroup?.skuGroupId : "",
            groupName: medexUserData?.skuGroup?.skuGroupName ? medexUserData?.skuGroup?.skuGroupName : selectedItemData?.data?.sku?.skuGroup?.skuGroupName ? selectedItemData?.data?.sku?.skuGroup?.skuGroupName : "",
            sacNumber: ""
          };
        lineItemsSchema.inclusions = [];
        lineItemsSchema.itemCode = selectedItemData?.data?.sku?.skuCode,

          lineItemsSchema.registrationInfo = {
            registrationFee: Number(medexUserData?.registrationInfo?.registrationFee),
            registrationFeeRequired: medexUserData?.registrationInfo?.registrationFeeRequired,
            registrationFeeStatus: medexUserData?.registrationInfo?.registrationFeeStatus,
          };
        lineItemsSchema.departmentInfo = selectedItemData?.data?.sku?.departmentInfo,
          lineItemsSchema.chargeHeadInfo = selectedItemData?.data?.sku?.chargeHeadInfo;
        lineItemsSchema.group = selectedItemData?.data?.sku?.skuGroup;
        lineItemsSchema.subGroup = selectedItemData?.data?.sku?.skuSubGroup;

        lineItemsSchema.itemDescription = selectedItemData?.data?.sku?.skuDescription, //"Registration",
          lineItemsSchema.itemId = selectedItemData?.data?.sku?.skuName, //`regFee|${uuidv4()}`,
          lineItemsSchema.itemName = selectedItemData?.data?.sku?.skuName, //"Registration_Fee",
          lineItemsSchema.itemType = "Registration",// selectedItemData?.data?.sku?.skuType, //"Registration",

          lineItemsSchema.netValue = Number(
            medexUserData?.registrationInfo?.registrationFee
          );

        lineItemsSchema.price = Number(
          medexUserData?.registrationInfo?.registrationFee
        );
        lineItemsSchema.quantity = 1;
        lineItemsSchema.rateCardInfo = {
          rateCardId: "",
          rateCardName: "",
        };

        lineItemsSchema.status = LineItemStatus.CREATED,

          lineItemsSchema.subGroup = {
            subGroupId: medexUserData?.skuSubGroup?.skuSubGroupId ? medexUserData?.skuSubGroup?.skuSubGroupId : selectedItemData?.data?.sku?.skuSubGroup?.skuSubGroupId ? selectedItemData?.data?.sku?.skuSubGroup?.skuSubGroupId : "",
            subGroupName: medexUserData?.skuSubGroup?.skuSubGroupName ? medexUserData?.skuSubGroup?.skuSubGroupName : selectedItemData?.data?.sku?.skuSubGroup?.skuSubGroupName ? selectedItemData?.data?.sku?.skuSubGroup?.skuSubGroupName : "",
          };
        lineItemsSchema.targetFacilityInfo = {
          facilityId: "",
          facilityName: "",
        };
        lineItemsSchema.taxAfterDiscount = 0;
        lineItemsSchema.taxAmount = 0;

        lineItemsSchema.totalAfterDiscount = Number(
          medexUserData?.registrationInfo?.registrationFee
        );
        lineItemsSchema.priceAfterDiscount = Number(
          medexUserData?.registrationInfo?.registrationFee
        );
        lineItemsSchema.unitPrice = Number(
          medexUserData?.registrationInfo?.registrationFee
        );
        // lineItemsSchema.chargeHeadInfo = {
        //   chargeHeadId: medexUserData?.chargeHeadInfo?.chargeHeadId ? medexUserData?.chargeHeadInfo?.chargeHeadId : selectedItemData?.data?.sku?.chargeHeadInfo?.chargeHeadId ? selectedItemData?.data?.sku?.chargeHeadInfo?.chargeHeadId : "",
        //   chargeHeadName: medexUserData?.chargeHeadInfo?.chargeHeadName ? medexUserData?.chargeHeadInfo?.chargeHeadName : selectedItemData?.data?.sku?.chargeHeadInfo?.chargeHeadName ? selectedItemData?.data?.sku?.chargeHeadInfo?.chargeHeadName : "",
        // };
        lineItemsSchema.discountInfo = {},
          lineItemsSchema.taxGroupInfo = []

        // console.log("lineItemsSchema333", lineItemsSchema)

        const { taxAmount, taxGroup, taxAfterDiscount, taxAmounts } =
          await getTaxAmount(lineItemsSchema, taxGroups, taxTypes);
        lineItemsSchema.taxAmounts = taxAmounts;

        const netValue = Number(
          (taxAfterDiscount
            ? taxAfterDiscount
            : taxAmount
              ? taxAmount
              : 0) + (medexUserData?.registrationInfo?.registrationFee ? medexUserData?.registrationInfo?.registrationFee : 0)
        );
        const netValueAfterDiscount =
          Number(taxAfterDiscount ? taxAfterDiscount : 0) + (medexUserData?.registrationInfo?.registrationFee === null ? 0 :
            Number(medexUserData?.registrationInfo?.registrationFee >= 0
              ? medexUserData?.registrationInfo?.registrationFee : 0));
        lineItemsSchema.taxAmount = Number(taxAmount?.toFixed(2));
        lineItemsSchema.taxAfterDiscount = taxAfterDiscount
          ? Number(taxAfterDiscount?.toFixed(2))
          : 0;
        lineItemsSchema.netValue = Number(netValue?.toFixed(2));
        lineItemsSchema.taxGroup = taxGroup;
        lineItemsSchema.totalAfterDiscount = Number(netValueAfterDiscount?.toFixed(2));
        customerToPay = Number(customerToPay) + Number(lineItemsSchema?.totalAfterDiscount);
        lineItemsSchema.taxGroupInfo = taxGroup;
        booklineItems.push({ ...lineItemsSchema });
      }

      let changeLog = {
        status: MedexOrderStatus?.OPEN,
        updatedBy: loggedInUser?.appuserId,
        emailId: loggedInUser?.email,
        updatedAt: moment(new Date()).unix(),
      }
      OrderSchema.changelog = [changeLog];
      OrderSchema.lineItems = booklineItems;
      OrderSchema.orderType = bookAppointmentData?.bookingFor === "corporate" ? MedexOrderType?.CORPORATE_AGREEMENT : MedexOrderType?.RETAIL;
      OrderSchema.employerToPay = 0;
      OrderSchema.customerToPay = customerToPay;
      OrderSchema.dueAmount = customerToPay;
      OrderSchema.amountPaid = 0;
      OrderSchema.totalAfterDiscount = customerToPay;
      OrderSchema.totalAmount = OrderSchema.totalAfterDiscount = Number(OrderSchema?.employerToPay) + Number(OrderSchema?.customerToPay);
      OrderSchema.taxAfterDiscount = 0;
      OrderSchema.dueAmount = customerToPay;
      // console.log(`appointmentPackagesOrderSchema`, booklineItems, OrderSchema);
      OrderSchema.status = MedexOrderStatus.OPEN;

      try {
        const objExistingData = await ordersService.getOrderDetailsByBookAppointmentId(bookAppointmentData?.bookAppointmentId);
        if (objExistingData?.data?.orders?.orderId) {

          setAlertMessage(`this lead is already converted.Please check it once ${objExistingData?.data?.orders?.visitDisplayId}`);
          setAlertMessageStatus(() => true);
          setViewPopupState(() => true);
          return;
        }
        await ordersService
          .createOrdersData({ ...OrderSchema })
          .then(async (res: any) => {
            // let objOrderInfo: any = {
            //   orderBillId: res?.data?.orders?.orderBillId,
            //   orderId: res?.data?.orders?.orderId,
            //   visitDisplayId: res?.data?.orders?.visitDisplayId,
            //   orderDisplayId: res?.data?.orders?.orderDisplayId
            // }
            // await appointmentScheduler.updateAppointmentStatusAfterOrder(bookAppointmentId);
            if (OrderSchema?.orderType === MedexOrderType?.RETAIL) {
              router.push(
                `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}//billing/retailBill?orderId=${res?.data?.orderId}`
              );
            }
            if (OrderSchema?.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {
              router.push(
                `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}//billing/corporatebill?orderId=${res?.data?.orderId}`
              );
            }
          });
      } catch (e: any) {
        setAlertMessage(e?.message);
        setAlertMessageStatus(() => true);
        // alert(`something went wrong`);
      }
    } catch (e: any) {
      setAlertMessage(e?.message);
      setAlertMessageStatus(() => true);
      return e;
    }
    setLoading(false);
    setViewPopupState(() => false);
  };

  const getTaxAmount = async (contest: any, taxGroups: any, taxTypes: any) => {
    let taxAmounts: any = []
    const taxGroup = taxGroups.find(
      (group: any) => group?.taxGroupId === contest?.taxGroupInfo?.taxGroupId
    );
    // console.log("taxGroup", taxGroup, taxTypes)
    for (const taxType of taxTypes) {
      let taxAmountSchema = {
        taxType: "",
        amount: 0
      }
      // console.log("taxType00000", taxType)
      taxGroup?.taxes?.forEach(
        (tax: any) => {
          if (taxType === tax?.taxType) {
            taxAmountSchema.taxType = taxType,
              taxAmountSchema.amount = Number(tax.taxPercentage) * Number(contest?.priceAfterDiscount) / 100
            taxAmounts?.push(taxAmountSchema)
          }
        }
      );
    }
    // contest.taxAmounts = taxAmounts
    let totalTaxPer = 0;
    taxGroup?.taxes?.forEach(
      (tax: any) => (totalTaxPer = totalTaxPer + tax.taxPercentage)
    );
    // console.log("contest", contest, taxAmounts)
    return {
      taxAfterDiscount:
        (contest?.priceAfterDiscount >= 0
          ? contest?.priceAfterDiscount
          : contest?.price) *
        (totalTaxPer / 100),
      taxAmount: contest?.price * (totalTaxPer / 100),

      taxGroup,
      taxAmounts
    };
  };



  return (
    <>
      <AlertMesseages
        open={alertMessageStatus}
        setOpen={setAlertMessageStatus}
        message={alertMessage}
      />
      {phoneNumber || userUhid ? (
        <div>
          <SearchCommandPalette
            show={show}
            setShow={setShow}
            capPhoneNumber={phoneNumber}
            userUhid={userUhid}
            registrationType={registrationType}
            bookAppointmentData={bookAppointmentData}
            convertToOrder={convertToOrder}
            noUserFound={noUserFound}
            setNoUserFound={setNoUserFound}
            capID={capID}
          />
        </div>
      ) : null}
      <Transition.Root show={viewPopupState} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-10"
          initialFocus={cancelButtonRef}
          onClose={(e) => {
            // close();
          }}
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
                  <div className="flex h-full flex-col w-full overflow-y-scroll bg-white py-4">
                    <div className="bg-white py-4 px-4 sm:px-6">
                      <button
                        type="button"
                        className="btn-close box-content w-4 h-4 pl-4 text-black border-none rounded-none opacity-50 focus:shadow-none focus:outline-none focus:opacity-100 hover:text-black hover:opacity-75 hover:no-underline"
                        onClick={() => close()}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-6 w-6"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </button></div>
                    <div className="p-4 bg-surface  text-lg font-bold text-gray-700 border rounded-lg">
                      Patient Details
                    </div>
                    <div>
                      <PatientInfo patientDetails={bookAppointmentData} />
                    </div>
                    <div className="">
                      <div className="py-6">
                        <div className="p-4 mb-5 bg-surface  text-lg font-bold text-gray-700 border rounded-lg">
                          Doctor Appointment Details
                        </div>
                        <div className="grid grid-cols-4 gap-4 bg-white border rounded-lg px-4 py-4">
                          <div className="text-start text-sm font-medium text-gray-500">Doctor Name:</div>
                          <div className="text-start text-sm text-gray-900">
                            {bookAppointmentData?.doctorInfo?.doctorName ? bookAppointmentData?.doctorInfo?.doctorName : "--"}
                          </div>
                          <div className="text-start text-sm font-medium text-gray-500">Speciality Name: </div>
                          <div className="text-start text-sm text-gray-900  inline-flex">
                            {bookAppointmentData?.doctorInfo?.specialityInfo?.specialityName ? bookAppointmentData?.doctorInfo?.specialityInfo?.specialityName : "--"}
                          </div>
                          {/* </div> */}
                          {/* <div className="grid grid-cols-4 gap-1 bg-white border rounded-lg px-4 py-4"> */}
                          <div className="text-start text-sm font-medium text-gray-500">
                            Appointment Date:
                          </div>
                          <div className="text-start text-sm text-gray-900">
                            {bookAppointmentData?.appointmentDate ? moment(bookAppointmentData?.appointmentDate * 1000).format('DD-MM-YYYY') : bookAppointmentData?.preferedTime ? moment(bookAppointmentData?.preferedTime * 1000).format('DD-MM-YYYY') : "--"}
                          </div>
                          <div className="text-start text-sm font-medium text-gray-500">
                            Appointnment  Slot:
                          </div>
                          <div className="text-start text-sm text-gray-900  inline-flex">
                            {
                              bookAppointmentData?.appointmentSlot?.time ? bookAppointmentData?.appointmentSlot?.time : bookAppointmentData?.appointmentSlot ? bookAppointmentData?.appointmentSlot : "--"
                            }
                          </div>
                          <div className="text-start text-sm font-medium text-gray-500">
                            Appointment Ref.Id:
                          </div>
                          <div className="text-start text-sm text-gray-900">
                            {bookAppointmentData?.refBookAppointmentId ? bookAppointmentData?.refBookAppointmentId : bookAppointmentData?.hbOrderId ? bookAppointmentData?.hbOrderId : "--"}
                          </div>
                          {
                            consultationRatecards?.length ? <>
                              <div className="text-start text-sm font-medium text-gray-500">
                                Choose Ratecard:
                              </div>
                              <div className="text-start text-sm text-gray-900">

                                <select id="consRateCard" disabled={visitAction}
                                  value={selectedRatecard?.rateCardId} onChange={(e) => consultationRatecardChangeHadler(e)}
                                  className="z-10 w-48  cursor-pointer text-sm bg-white divide-y divide-gray-100 border-gray-300 rounded-lg shadow dark:bg-gray-700" >
                                  <option key={0} value="">
                                    Select RateCard
                                  </option>
                                  {consultationRatecards?.map((objCnt: any, idx: any) => (
                                    <option key={objCnt?.doctorRateCardId} value={objCnt?.doctorRateCardId}>
                                      {objCnt?.doctorRateCardName}
                                    </option>
                                  ))}
                                </select>
                              </div></> : null
                          }
                        </div>
                      </div>
                      {
                        bookAppointmentData?.agreementInfo ?
                          <>
                            <div className="py-6">
                              <div className="p-4 mb-5 bg-surface  text-lg font-bold text-gray-700 border rounded-lg">
                                Employer And Agreement Details
                              </div>
                              <div className="grid grid-cols-4 gap-4 bg-white border rounded-lg px-4 py-4">
                                <div className="text-start text-sm font-medium text-gray-500">Employer Id:</div>
                                <div className="text-start text-sm text-gray-900">
                                  {bookAppointmentData?.employerInfo?.employerDisplayId ? bookAppointmentData?.employerInfo?.employerDisplayId : "--"}
                                </div>
                                <div className="text-start text-sm font-medium text-gray-500">Employer Name: </div>
                                <div className="text-start text-sm text-gray-900  inline-flex">
                                  {bookAppointmentData?.employerInfo?.employerName ? bookAppointmentData?.employerInfo?.employerName : "--"}
                                </div>
                                {/* </div> */}
                                {/* <div className="grid grid-cols-4 gap-1 bg-white border rounded-lg px-4 py-4"> */}
                                <div className="text-start text-sm font-medium text-gray-500">
                                  Agreement Id:
                                </div>
                                <div className="text-start text-sm text-gray-900">
                                  {bookAppointmentData?.agreementInfo?.agreementDisplayId ? bookAppointmentData?.agreementInfo?.agreementDisplayId : "--"}
                                </div>
                                <div className="text-start text-sm font-medium text-gray-500">
                                  Agreement Name:
                                </div>
                                <div className="text-start text-sm text-gray-900  inline-flex">
                                  {
                                    bookAppointmentData?.agreementInfo?.agreementName ? bookAppointmentData?.agreementInfo?.agreementName : "--"
                                  }
                                </div>
                              </div>
                            </div>
                          </> : <></>
                      }
                    </div>
                    <div className="">
                      {loading ? (
                        <Loader loading={loading} />
                      ) :
                        <div className="py-6">
                          {bookAppointmentData?.appointmentStatus === BookStatus?.BOOKED || bookAppointmentData?.appointmentStatus === BookStatus?.CONFIRMED || bookAppointmentData?.appointmentStatus === BookStatus?.LEAD || !bookAppointmentData?.appointmentStatus || bookAppointmentData?.appointmentStatus === BookStatus?.RESCHADULE ?
                            <>
                              <div className="grid grid-cols-4 gap-4 bg-white border rounded-lg px-4 py-4">
                                <input type="text" id="txtRemarks" className="w-96" placeholder="Enter Remarks While Cancel" />
                              </div>
                              {
                                bookAppointmentData?.customerInfo?.appUserDisplayId ? (
                                  <>
                                    {/* visitAction === false && */}
                                    {(bookAppointmentData?.appointmentStatus !== BookStatus?.CONFIRMED || bookAppointmentData?.appointmentStatus !== BookStatus?.CANCELLED) ?
                                      <button
                                        disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true}
                                        onClick={visitPopupHandler}
                                        className={`cursor-pointer bg-transparent mx-4 px-4 py-2 ${visitAction
                                          ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                                          : "hover:bg-primary-300 text-primary-500 hover:text-white"
                                          } font-normal font-serif py-2 px-4 border border-primary-400 rounded w-18`}
                                      >
                                        Visit Type
                                      </button> : null
                                    }
                                    {/* {
                                      visitAction === true ?
                                        <button
                                          disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true}
                                          onClick={() => convertToOrder(bookAppointmentData, bookAppointmentData?.customerInfo, bookAppointmentData?.bookAppointmentId)}
                                          className="cursor:alias bg-trasnparent mx-4 px-4 py-2 hover:bg-primary-300 text-primary-500 hover:text-white font-normal font-sarif py-2 px-4 border border-primary-400 rounded w-18"
                                        >
                                          Create Order
                                        </button> : null
                                    } */}

                                  </>
                                ) : <>
                                  <button
                                    type="button"
                                    disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true}
                                    onClick={newRegistrationwithAppIdHandler}
                                    className="mt-6 inline-flex items-center px-2 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                                  >
                                    <svg
                                      className="-ml-1 mr-2 h-5 w-5"
                                      x-description="Heroicon name: solid/plus"
                                      xmlns="http://www.w3.org/2000/svg"
                                      viewBox="0 0 20 20"
                                      fill="currentColor"
                                      aria-hidden="true"
                                    >
                                      <path
                                        fillRule="evenodd"
                                        d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                                        clipRule="evenodd"
                                      ></path>
                                    </svg>
                                    Register New Customer
                                  </button>
                                </>
                              }
                              <button
                                disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true}
                                onClick={appointmentCancel} className="inline-flex items-center mx-4 px-4 py-2  border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                              >
                                Cancel
                              </button>
                              <button
                                disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true}
                                onClick={appointmentReshedule} className="inline-flex items-center mx-4 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                              >
                                Reschedule
                              </button>
                            </>
                            : null}
                          {
                            oneHubUserPreferences?.preferenceInfo
                              .customerDashboard.config
                              .isBookNewAppointmentEnable ?
                              <button
                                disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true}
                                type="button" onClick={bookAnotherAppointmentHandler}
                                className="ml-5 inline-flex items-center mx-4 px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                              >
                                <svg
                                  className="-ml-1 mr-2 h-5 w-5"
                                  x-description="Heroicon name: solid/plus"
                                  xmlns="http://www.w3.org/2000/svg"
                                  viewBox="0 0 20 20"
                                  fill="currentColor"
                                  aria-hidden="true"
                                >
                                  <path
                                    fillRule="evenodd"
                                    d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                                    clipRule="evenodd"
                                  ></path>
                                </svg>
                                Book Another Appointment
                              </button> : null
                          }
                        </div>
                      }

                      {showModel && (
                        <>
                          <Transition.Root show={showModel} as={Fragment}>
                            <Dialog
                              as="div"
                              className="fixed z-10 inset-0 overflow-y-auto"
                              onClose={setIsBrowser}
                            >
                              <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                                <Transition.Child
                                  as={Fragment}
                                  enter="ease-out duration-300"
                                  enterFrom="opacity-0"
                                  enterTo="opacity-100"
                                  leave="ease-in duration-200"
                                  leaveFrom="opacity-100"
                                  leaveTo="opacity-0"
                                >
                                  <Dialog.Overlay className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
                                </Transition.Child>

                                <span
                                  className="hidden sm:inline-block sm:align-middle sm:h-screen"
                                  aria-hidden="true"
                                >
                                  &#8203;
                                </span>
                                <Transition.Child
                                  as={Fragment}
                                  enter="ease-out duration-300"
                                  enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                                  enterTo="opacity-100 translate-y-0 sm:scale-100"
                                  leave="ease-in duration-200"
                                  leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                                  leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                                >
                                  <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle max-w-5xl sm:w-full sm:p-6">
                                    <div>
                                      <div className="mb-4">
                                        <p className='m-5 text-2xl text-center mb-16'>{bookAppointmentData?.doctorInfo?.doctorName}{" "}({bookAppointmentData?.doctorInfo?.specialityInfo?.specialityName})</p>
                                      </div>
                                      {bookAppointmentData?.doctorInfo?.doctorName && (
                                        <div className="flex flex-row">
                                          <div className="w-1/2 ml-16 w-80	h-80">
                                            {disableSubmit === false &&
                                              <Calendar
                                                onChange={handleDateChange}
                                                calendarType="US"
                                                className="rounded-lg shadow-lg border-none"
                                                tileClassName={({ date, view }) =>
                                                  view === 'month' && date.getDay() === 0 ? 'text-red-500' : ''
                                                }
                                                minDate={new Date()} // Disable past dates
                                              />
                                            }
                                          </div>

                                          <div className="w-2/3 ml-8">
                                            <p>
                                              <strong>Current Appointment Date & slot Time </strong>
                                              {moment(bookAppointmentData?.appointmentDate * 1000).format('DD-MM-YYYY')} & {bookAppointmentData?.appointmentSlot?.time}
                                            </p>
                                            <br />
                                            {loading ? (
                                              <Loader loading={loading} />
                                            ) :
                                              <>

                                                <strong>{moment(appointmentDateSelected)?.format("DD/MM/YYYY")}</strong><br />
                                                {availableDocSlots?.length ?
                                                  availableDocSlots?.map((slot: any, index: any) => (
                                                    <button
                                                      key={slot?.slotId}
                                                      className={`mt-2 py-2 px-4 mr-2 border border-primary-400 rounded w-18 ${selectedSlots?.slotId === slot?.slotId ? 'bg-primary-300 text-white' : 'bg-transparent text-primary-500'}`}
                                                      onClick={() => handleAvailableSlotChange(slot)}
                                                    >
                                                      {slot?.time}
                                                    </button>
                                                  )) : "No Slots Found For Selected Date"}</>}
                                          </div>


                                        </div>
                                      )}
                                    </div>

                                    <div className="flex flex-row justify-end">
                                      <div className="p-2 m-2 mt-5 sm:mt-6">
                                        {disableSubmit === false &&
                                          <button
                                            type="button"
                                            className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                                            onClick={() => {
                                              setShowModel(false);
                                            }}
                                          >
                                            Close
                                          </button>
                                        }
                                      </div>
                                      <div className="p-2 m-2 mt-5 sm:mt-6">
                                        {
                                          disableSubmit === false ? <button
                                            type="button"
                                            className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                                            onClick={confirmAlertHandler}
                                          >
                                            Submit
                                          </button> : null
                                        }
                                      </div>
                                    </div>
                                  </div>
                                </Transition.Child>
                              </div>

                            </Dialog>
                          </Transition.Root>
                        </>

                      )}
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
                bookAppointmentData={bookAppointmentData}
                selectedDoctorDetails={selectedDoctorDetails}
                setSelectedDoctorDetails={setSelectedDoctorDetails}
                consultationDoctorData={consultationDoctorData}
                setConsultationDoctorData={setConsultationDoctorData}
                doctorSourcefrom={doctorSourcefrom}
                // consultationData={consultationData}
                // onItemSelected={onItemSelected}
                setVisitAction={setVisitAction}
                setOpenAlert={setOpenAlert}
              />
            ) : null}
            {
              visitAction === false ? <>
                <GoBackPopUp open={openAlert} setOpen={setOpenAlert} handleSubmit={handleSubmit} contentMessage={"You want to reschedule an appointment."} />
              </> : <>
                <GoBackPopUp open={openAlert} setOpen={setOpenAlert} handleConfirm={handleConfirm} contentMessage={"Do you want to confirm this appointment."} />
              </>
            }

          </div>
        </Dialog>
      </Transition.Root>
    </>

  );
}
