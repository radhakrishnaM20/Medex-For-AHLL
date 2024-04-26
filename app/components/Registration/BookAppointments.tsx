import React, { useState, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { format, isSameDay, isSameMonth } from 'date-fns';
import { Combobox } from '@headlessui/react';
import appointmentScheduler from '../../services/appointmentScaduler.service';
import ratecardService from "../../services/ratecards.service";
import ordersService from "../../services/orders.service";
import { PREFERENCE_TYPES } from "../../constants";
import { Sku_Type } from '../../models/MedexSku';
import { useAppSelector } from "../../redux/hooks";
import Select, { useStateManager } from 'react-select';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { Dialog, Transition } from "@headlessui/react";
import { Fragment } from "react";
import { Router, useRouter } from "next/router";
import usersService from "../../services/users.service";
import { dateNewr, dateNewc, dateNew } from "../Billing/ReUsableFunctions";
import iamService from "../../services/iam.service";
import AlertMesseages from "../Billing/AlertMesseages";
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

import scmService from "../../services/scm.service";

import SelectedDoctotVisitDetailPopUp from '../Billing/SelectedDoctorVisitDetailPopUp';
import moment from 'moment';
import Loader from "../Billing/Loader";

import { ordersSchema } from "../../schemaFiles/orders";
import { resourceLimits } from 'worker_threads';

function classNames(...classes: (string | boolean)[]) {
  return classes.filter(Boolean).join(" ");
}

const BookAppointments = () => {
  const [loading, setLoading] = useState(false);
  const router: any = useRouter();
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [salutionsTitles, setSalutionsTitles] = useState([]);
  const [selectedSalutions, setSelectedSalutions] = useState<any>();
  const [isBrowser, setIsBrowser] = useState(false);
  const [parameters, setParameters] = useState([]);
  const [attachmentInfo, setAttachementInfo] = useState([]);
  let [apiSchemaData, setApiSchemaData] = useState<any>();

  const [allDocsFromConsultation, setAllDocsFromConsultation] = useState([]);
  const [specialityName, setSpecialityName] = useState("");
  const [selectedDoctorDetails, setSelectedDoctorDetails] = useState<any>();
  const [query, setQuery] = useState("");
  const [visitData, setVisitData] = useState({});
  let getScopes: any = [];
  const [openSelectDoctorPopUp, setOpenSelectDoctorPopUp] = useState(false)
  const [rateCardIdsForDoctors, setRateCardIdsForDoctors] = useState();
  const [activeDoctorTariffPlan, setActiveDoctorTariffPlan] = useState([]);
  const [consultationData, setConsultationData] = useState({});

  const [showModel, setShowModel] = useState(false);
  const [getAuthToken, setAuthToken] = useState<any>();
  const [tableItemData, setTableItemData] = useState([]);

  const [searchQuery, setSearchQuery] = useState('');

  const [selectedSlots, setSelectedSlots] = useState<any>();


  const [getDocsFromSearch, setGetDocsFromSearch] = useState([]);
  const [getSelectedDoctorName, setSelectedDoctorName] = useState<any>();

  const [title, setTitle] = useState('')
  const [parentName, setParentName] = useState("")
  const [babyfield, setbabyfield] = useState(false);
  const [firstName, setFName] = useState("");
  const [lastName, setLName] = useState("");
  const [middleName, setMName] = useState("");
  const [email, setEmail] = useState('');
  const [mobileNo, setMobileNo] = useState(router?.query?.userPhoneNumber);
  const [age, setAge] = useState<any>();
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState('');
  const [dobEpoch, setDOBEpoch] = useState('');
  const [UHID, setUHID] = useState(() =>
    router?.query?.uhid
  );
  const [appointmentDateSelected, setAppointmentDateSelected] = useState('');
  const [availableSlot, setAvailableSlot] = useState<any>();
  const [availableDocSlots, setAvailableDocSlots] = useState([]);
  const [resourcedetails, setResourceDetails] = useState<any>();
  const [appointmentToken, setAppointmentToken] = useState();
  const [apiTokenForConsultation, setApiTokenForConsultation] = useState();
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [hospitalId, setHospitalId] = useState(0);
  const [doctorId, setDoctorId] = useState(0);
  const [appSpecialityId, setAppSpecialityId] = useState(0);
  const [submitDisbale, setSubmitDisbale] = useState(false);

  getScopes = useAppSelector(
    (state: any) => state?.preferences
  );
  let dateValue: any = 0;

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  console.log("loggedInUserloggedInUser", loggedInUser);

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

  const options = salutionsTitles?.map((title, idx) => ({
    value: title,
    label: title,
  }));

  const [errors, setErrors] = useState({
    title: '',
    firstName: '',
    lastName: '',
    email: '',
    age: '',
    dateOfBirth: '',
    gender: '',
    mobileNo: ''
  });

  const validateForm = () => {
    let valid = true;
    const newErrors = { ...errors };

    if (!firstName) {
      newErrors.firstName = 'First name is required';
      valid = false;
    } else {
      newErrors.firstName = '';
    }

    if (!lastName) {
      newErrors.lastName = 'Last name is required';
      valid = false;
    } else {
      newErrors.lastName = '';
    }

    if (!email) {
      newErrors.email = 'Email is required';
      valid = false;
    } else {
      newErrors.email = '';
    }

    if (!age) {
      newErrors.age = 'Age is required';
      valid = false;
    } else {
      newErrors.age = '';
    }

    if (!dateOfBirth) {
      newErrors.dateOfBirth = 'Date of birth is required';
      valid = false;
    } else {
      newErrors.dateOfBirth = '';
    }

    if (!gender) {
      newErrors.gender = 'Gender is required';
      valid = false;
    } else {
      newErrors.gender = '';
    }


    setErrors(newErrors);
    return valid;
  };

  const searchByUHIDData = async () => {
    if (router?.query?.uhid) {
      const medexUser = await usersService.getUserByUHID(router?.query?.uhid);
      setDOBEpoch(() => medexUser?.appUserInfo?.dobInEpoc)
      setUHID(() => medexUser?.appUserDisplayId)
      setTitle(() => medexUser?.appUserInfo?.title)
      setParentName(() => medexUser?.appUserInfo?.babyOf)
      setFName(() => medexUser?.appUserInfo?.firstName);
      setMName(() => medexUser?.appUserInfo?.middleName);
      setLName(() => medexUser?.appUserInfo?.lastName);
      setGender(() => medexUser?.appUserInfo?.gender);
      const epochMilliseconds = medexUser?.appUserInfo?.dobInEpoch * 1000;
      const formattedDate = moment(epochMilliseconds).format('DD/MM/YYYY');
      setDateOfBirth(() => formattedDate);
      setAge(() => medexUser?.appUserInfo?.age);
      setEmail(() => medexUser?.appUserInfo?.communication?.emailId);
      setMobileNo(() => medexUser?.appUserInfo?.mobileNumber);
    }
  }
  const getUserDetailsByBookAppId = async () => {
    if (router?.query?.bookAppId) {
      const queryParams: any = {
        bookAppId: router?.query?.bookAppId
      };
      const medexUser = await appointmentScheduler.getBookAppointmentDetailsBybookAppointmentId(loggedInUser?.decodedTokenInfo?.facility?.facilityId, queryParams);
      console.log(medexUser?.data?.appointmentDetails?.[0]?.customerInfo, "medexUsermedexUsermedexUser")
      setDOBEpoch(() => medexUser?.data?.appointmentDetails?.[0]?.customerInfo?.dobInEpoch);
      if (medexUser?.data?.appointmentDetails?.[0]?.customerInfo?.appUserDisplayId) {
        setUHID(() => medexUser?.data?.appointmentDetails?.[0]?.customerInfo?.appUserDisplayId)
      }
      setTitle(() => medexUser?.data?.appointmentDetails?.[0]?.customerInfo?.title)
      setParentName(() => medexUser?.data?.appointmentDetails?.[0]?.appointmentDetails?.[0]?.customerInfo?.babyOf)
      setFName(() => medexUser?.data?.appointmentDetails?.[0]?.customerInfo?.firstName);
      setMName(() => medexUser?.data?.appointmentDetails?.[0]?.customerInfo?.middleName);
      setLName(() => medexUser?.data?.appointmentDetails?.[0]?.customerInfo?.lastName);
      setGender(() => medexUser?.data?.appointmentDetails?.[0]?.customerInfo?.gender);
      const epochMilliseconds = medexUser?.data?.appointmentDetails?.[0]?.customerInfo?.dobInEpoch * 1000;
      const formattedDate = moment(epochMilliseconds).format('DD/MM/YYYY');
      setDateOfBirth(() => formattedDate);
      console.log(formattedDate, medexUser?.data?.appointmentDetails?.[0]?.customerInfo?.dobInEpoch, "formattedDate")
      setAge(() => medexUser?.data?.appointmentDetails?.[0]?.customerInfo?.age);
      setEmail(() => medexUser?.data?.appointmentDetails?.[0]?.customerInfo?.email);
      setMobileNo(() => medexUser?.data?.appointmentDetails?.[0]?.customerInfo?.phone);
    }
  }

  useEffect(() => {
    //booking from existing an appointment
    if (router?.query?.bookAppId) {
      getUserDetailsByBookAppId();
    }
  }, [router?.query?.bookAppId])

  useEffect(() => {
    //booking from existing an User
    if (UHID) {
      searchByUHIDData();
    }
  }, [UHID, router?.query?.uhid])

  useEffect(() => {
    if (getScopes?.length) {
      getConsultationRateCards();
    }
  }, [getScopes?.length]);

  const getConsultationRateCards = async () => {
    let passingRateCards: any;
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

    setRateCardIdsForDoctors(() => passingRateCards);
  };

  const fNameHandler = (e: any) => {
    console.log("fname1", e.target.value);
    setFName(e.target.value);
  }


  const parentNameHandler = (e: any) => {
    setParentName(e.target.value);
  }

  const MNameHandler = (e: any) => {
    console.log("fname2", e.target.value);
    setMName(e.target.value);
  }

  const lNameHandler = (e: any) => {
    console.log("fname3", e.target.value);
    setLName(e.target.value);
  }

  const emailHandler = (e: any) => {
    console.log("fname4", e.target.value);
    setEmail(e.target.value);
  };

  const mobileNoHandler = (e: any) => {
    console.log("fname6", e.target.value);
    if (router?.query?.userPhoneNumber) {
      setMobileNo(router?.query?.userPhoneNumber)
    } else {
      setMobileNo(e.target.value);
    }

  };

  const ageHandler = (e: any) => {
    console.log("fname7", age);
    let dob = dateNew(dateOfBirth);
    let monthAge: any;

    var currentDate = new Date(dob);
    if (dob == null || dob == "") {
      return false;
    } else {
      var diffYears = currentDate.getFullYear();
      var diffMonths = currentDate.getMonth();
      var diffDays = currentDate.getDate();

      var now = new Date();
      var currentYear = now.getFullYear();
      var currentMonth = now.getMonth();
      var currentDay = now.getDate();

      let yearAge = currentYear - diffYears;

      if (currentMonth >= diffMonths) monthAge = currentMonth - diffMonths;
      else {
        yearAge--;
        monthAge = 12 + currentMonth - diffMonths;
      }

      if (currentDay >= diffDays) var dateAge = currentDay - diffDays;
      else {
        monthAge--;
        var dateAge = 31 + currentDay - diffDays;

        if (monthAge < 0) {
          yearAge--;
        }
      }

      let age = `${yearAge > 0 ? yearAge + "Yrs" : ""}`
      setAge(age);
    }
  };

  const dateOfBirthHandler = (e: any) => {
    setDateOfBirth(e.target.value);
  };

  const genderHandler = (e: any) => {
    console.log("fname8", e.target.value);
    setGender(e.target.value);
  };

  const handleSelectDoctor = ({ item, doctorRateCardId }: any) => {
    console.log("handleSelectDoctor", item)
    setAvailableDocSlots(() => []);
    setSelectedSlots(() => null);
    setAvailableSlot(() => null);
    getDocsFromSearch?.map((doc: any) => {
      if (doc.doctorRateCardId === doctorRateCardId) {
        item['rateCardId'] = doc.doctorRateCardId;
        item['rateCardName'] = doc.doctorRateCardName;
      }
    });
    setSelectedDoctorName(() => item);
    setQuery(item);
    getResourceDetailsByResourceId(item?.doctorId);
  };

  const filterDoctor = async (e: any) => {
    e.preventDefault();
    setQuery(e.target.value);
    setSelectedDoctor(e.target.value);
    console.log(e.target.value, "filterDoctor");

    let tempDoctorList = activeDoctorTariffPlan;

    const doctorFromIam = await ratecardService.getDoctorsFromRatecardByText(
      rateCardIdsForDoctors,
      e.target.value,
      Sku_Type?.CONSULTATION
    );
    setGetDocsFromSearch(() => doctorFromIam?.data?.ratecards?.sort((a: any, b: any) => a?.doctorTariffs?.doctorName?.localeCompare(b?.doctorTariffs?.doctorName)));
  };

  console.log("Selected-----doctor", getDocsFromSearch, selectedDoctor);

  const handleDateChange = async (date: any) => {
    setLoading(() => true);
    setAvailableDocSlots(() => []);
    setSelectedSlots(() => null);
    setAvailableSlot(() => null);
    if (resourcedetails?.migratedfrom?.adbuthamResourceId) {
      getAvailableSlotsByDate(date, doctorId);
    }
    else {
      alert('hello');
      setAlertMessage("This doctor doesn't have an appointments yet.Please try another one.");
      setAlertMessageStatus(() => true);
      return;
    }
  };

  const getAvailableSlotsByDate = async (date: any, doctorId: any) => {
    setAppointmentDateSelected(() => date);
    let getTokenForAppointment: any;
    if (!apiTokenForConsultation) {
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
      getTokenForAppointment = await appointmentScheduler.createAppointmentToken(objSchemaForToken);
      console.log(getTokenForAppointment, apiTokenForConsultation, moment(date)?.format('DD-MM-YYYY'), "getAvailableDoctorSlotsForDoctor");
      setApiTokenForConsultation(() => getTokenForAppointment?.data?.token?.access_token);
    }

    let objSchema = {
      hospitalId: hospitalId ? hospitalId : 3,
      doctorId: doctorId, //resourcedetails?.doctorId,
      specialityId: 12, //getSelectedDoctorName?.specialityInfo?.specialityId,
      appointmentDate: moment(date)?.format('DD-MM-YYYY'),
      isAllSessions: true,
      authToken: getTokenForAppointment?.data?.token?.access_token ? getTokenForAppointment?.data?.token?.access_token : apiTokenForConsultation
    }

    let getAvailableDoctorSlotsForDoctor = await appointmentScheduler.getAvailableDoctorSlots(objSchema)
    setAvailableDocSlots(() => getAvailableDoctorSlotsForDoctor?.data?.slots?.doctorSlotsResponse)
    console.log(getAvailableDoctorSlotsForDoctor?.data?.slots?.doctorSlotsResponse, getTokenForAppointment, "getAvailableDoctorSlotsForDoctor")
    setAppointmentToken(() => getAvailableDoctorSlotsForDoctor?.data?.slots?.appointmentToken);
    setLoading(() => false);
  }


  const handleAvailableSlotChange = async (bookingSlot: any) => {
    setAvailableSlot(() => bookingSlot);
    setSelectedSlots(() => bookingSlot);
    console.log(bookingSlot, "bookingSlotbookingSlot")
  };

  const closeModal = () => {
    setShowModel(false);
  }


  const clearFields = () => {
    setUHID("")
    setFName("");
    setMName("");
    setLName("");
    setGender("");
    setDateOfBirth("");
    setAge(0);
    setEmail("");
    setMobileNo("");
    setQuery("");
    setGetDocsFromSearch([]);
    setShowModel(false);
    setSelectedDoctor("");
  };

  const handleSubmit = async () => {
    if (!availableSlot?.slotId) {
      setAlertMessageStatus(() => true);
      setAlertMessage('Please select slot before proceeding....!');
      return;
    }
    setLoading(() => true);
    setSubmitDisbale(() => true);
    // let objSubmit= document.getElementById('btnSubmit');
    // objSubmit?.style.display='none';

    const apiSchemaData = {
      facilityInfo: loggedInUser?.decodedTokenInfo?.facility,
      customerInfo: {
        appUserDisplayId: UHID,
        title: title,
        firstName: firstName,
        middleName: middleName,
        lastName: lastName,
        age: age,
        gender: gender,
        dobInEpoch: Math.floor(new Date(dateOfBirth).getTime() / 1000),
        phone: mobileNo,
        email: email,
        uhid: UHID
      },
      doctorInfo: {
        resourceId: resourcedetails?.resourceId,
        doctorId: doctorId,
        doctorName: resourcedetails?.user_metadata?.fullName,
        specialityInfo: getSelectedDoctorName?.specialityInfo,
        AppSpecialityId: appSpecialityId
      },
      rateCardInfo: {
        rateCardId: getSelectedDoctorName?.rateCardId,
        rateCardName: getSelectedDoctorName?.rateCardName
      },
      appointmentDate: moment(appointmentDateSelected)?.format('DD-MM-YYYY'),
      appointmentSlot: availableSlot,
      appointmentStatus: "Booked",
      hospitalId: hospitalId ? hospitalId : 3,
      apiTokenForConsultation: apiTokenForConsultation,
      appointmentToken: appointmentToken
    }

    let BookAppointment = await appointmentScheduler.createBookAnAppointment(apiSchemaData);
    if (BookAppointment?.data?.appointmentDetailsId) {
      console.log("BookAppointmentBookAppointment", BookAppointment)
      clearFields();
      router.push({
        pathname: "/leads/dashboard",
        query: { bookAppointment: true }
      });
    }
    else {
      setAlertMessageStatus(() => true);
      setAlertMessage(() => BookAppointment?.data?.warningMessage);
    }
    setLoading(() => false);
  };

  const getResourceDetailsByResourceId = async (objResourceId: any) => {
    const doctorFromIam = await iamService.getSignature(objResourceId);
    console.log(doctorFromIam?.data?.resource, getScopes, "doctorFromIam");
    setResourceDetails(() => doctorFromIam?.data?.resource);

    if (doctorFromIam?.data?.resource?.migratedfrom?.adbuthamResourceId) {
      let getTokenForAppointment: any;
      if (!apiTokenForConsultation) {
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
        getTokenForAppointment = await appointmentScheduler.createAppointmentToken(objSchemaForToken);
        console.log(getTokenForAppointment, apiTokenForConsultation, appointmentSchldrPreference, "getAvailableDoctorSlotsForDoctor");
        setApiTokenForConsultation(() => getTokenForAppointment?.data?.token?.access_token);
      }
      let objSchema = {
        hospitalId: hospitalId ? hospitalId : 3,
        doctoradbuthamRefId: doctorFromIam?.data?.resource?.migratedfrom?.adbuthamResourceId,
        authToken: getTokenForAppointment?.data?.token?.access_token ? getTokenForAppointment?.data?.token?.access_token : apiTokenForConsultation
      }

      let getAvailableDoctorSlotsForDoctor = await appointmentScheduler.GetAllDoctorDetails(objSchema);
      if (getAvailableDoctorSlotsForDoctor?.data?.doctors !== "No Data Found") {
        let objFilteredDoc = getAvailableDoctorSlotsForDoctor?.data?.doctors?.filter((objDoc: any) => objDoc?.doctoradbuthamRefId === doctorFromIam?.data?.resource?.migratedfrom?.adbuthamResourceId);
        setDoctorId(() => objFilteredDoc?.[0]?.doctorId);
        setAppSpecialityId(() => objFilteredDoc?.[0]?.specialityId)
        showModelHandler(objFilteredDoc?.length ? objFilteredDoc?.[0]?.doctorId : doctorFromIam?.data?.resource?.migratedfrom?.adbuthamResourceId);
      }
    } else {
      setDoctorId(() => 0);
      setAppSpecialityId(() => 0)
      setAlertMessage("This doctor doesn't have an appointments yet.Please try another one.");
      setAlertMessageStatus(() => true);
      return;
    }

  }
  console.log(selectedDoctor, query, selectedDoctorDetails, getSelectedDoctorName, resourcedetails, "selectedDoctorDetails")

  const getHospitalIdbyFacilityId = async () => {

    const appointmentSchldrPreference = getScopes?.filter(
      (AllScopes: any) =>
        AllScopes?.preferenceType === PREFERENCE_TYPES?.APPOINTMENT_SCHEDULER
    );

    let getTokenForAppointment: any;
    if (!apiTokenForConsultation) {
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
      getTokenForAppointment = await appointmentScheduler.createAppointmentToken(objSchemaForToken);
      console.log(getTokenForAppointment, apiTokenForConsultation, loggedInUser?.decodedTokenInfo?.facility, "getAvailableDoctorSlotsForDoctor");
      setApiTokenForConsultation(() => getTokenForAppointment?.data?.token?.access_token);
    }
    let objSchema = {
      HospitalTypeId: appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentHospitalTypeId ? appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentHospitalTypeId : 4,
      adbuthamRefId: loggedInUser?.decodedTokenInfo?.facility?.facilityDisplayId,
      authToken: getTokenForAppointment?.data?.token?.access_token ? getTokenForAppointment?.data?.token?.access_token : apiTokenForConsultation
    }

    let getAvailableDoctorSlotsForDoctor = await appointmentScheduler.GetAllHospitalDetails(objSchema);
    if (getAvailableDoctorSlotsForDoctor?.data?.doctors !== "No Data Found") {
      let objFilteredHospital = getAvailableDoctorSlotsForDoctor?.data?.doctors?.filter((objDoc: any) => objDoc?.adbuthamRefId === loggedInUser?.decodedTokenInfo?.facility?.facilityDisplayId);
      if (objFilteredHospital?.length) {
        setHospitalId(() => objFilteredHospital?.[0]?.adbuthamRefId);
      }
    }
  }

  useEffect(() => {
    getSalutationsFromPreference();
    getHospitalIdbyFacilityId();
  }, [])

  const showModelHandler = (doctorId: any) => {
    setShowModel(true);
    setLoading(() => true);
    getAvailableSlotsByDate(moment(new Date()), doctorId);
  }

  const calculateAgeOfBaby = (dob: any) => {
    const now: any = new Date();
    // const birthDate = new Date(dob);
    const birthDate: any = moment(dob, "DD/MM/YYYY").toDate();
    let monthsDiff = getDateDiffInMonths(birthDate, now);
    let years = Math.floor(monthsDiff / 12);
    let months = monthsDiff % 12;

    let days = now.getDate() - birthDate.getDate();
    if (days < 0) {
      const daysInLastMonth = new Date(
        now.getFullYear(),
        now.getMonth(),
        0
      ).getDate();
      days += daysInLastMonth;
      monthsDiff = monthsDiff;
    }

    if (monthsDiff <= 3 && days > 0) {
      days--;
    }

    switch (true) {
      case monthsDiff <= 3:
        var oneDay = 1000 * 60 * 60 * 24;
        var diffInMilliseconds = Math.abs(now - birthDate);
        var diffInDays = Math.floor(diffInMilliseconds / oneDay);
        if (diffInDays <= 90) {
          days = diffInDays;
          months = 0;
        }

        break;

      case monthsDiff > 3 && monthsDiff < 36:
        months = monthsDiff;
        years = 0;
        break;
      case monthsDiff > 36 && years <= 3:
        const totalDays = Math.floor((now - birthDate) / (1000 * 60 * 60 * 24));
        const yearsInDays = years * 365;
        const remainingDays = totalDays - yearsInDays;
        months = Math.floor(remainingDays / 30);
        days = remainingDays % 30;
        break;
      case monthsDiff > 36 && years > 3:
        break;
    }
    setAge(years);

  };

  function getDateDiffInMonths(date1: any, date2: any) {
    const monthsDiff =
      (date2.getFullYear() - date1.getFullYear()) * 12 +
      (date2.getMonth() - date1.getMonth());
    if (date2.getDate() < date1.getDate()) {
      return monthsDiff - 1;
    }
    return monthsDiff;
  }

  const getAge = (dob: any) => {
    dateOfBirth
    var currentDate = new Date(dob);

    if (dob == null || dob == "") {
      return;
    } else {
      if (babyfield) {
        calculateAgeOfBaby(dob);
      } else {
        const now = new Date();
        const birthDate: any = moment(dob, "DD/MM/YYYY").toDate();

        let monthsDiff = getDateDiffInMonths(birthDate, now);
        let years = Math.floor(monthsDiff / 12);
        let months = monthsDiff % 12;

        let days = now.getDate() - birthDate.getDate();
        if (days < 0) {
          const daysInLastMonth = new Date(
            now.getFullYear(),
            now.getMonth(),
            0
          ).getDate();
          days += daysInLastMonth;
          monthsDiff = monthsDiff - 1;
        }

        if (monthsDiff <= 3 && days > 0) {
          days--;
        }
        setAge(years);
        setDateOfBirth(dob);
      }
    }
  };
  var isShift = false;
  var seperator = "/";

  function ValidateDateFormat(input: any, keyCode: any) {
    var dateString = input.value;
    if (keyCode == 16) {
      isShift = false;
    }
    var regex = /(((0|1)[0-9]|2[0-9]|3[0-1])\/(0[1-9]|1[0-2])\/((19|20)\d\d))$/;

    //Check whether valid dd/MM/yyyy Date Format.
    if (regex.test(dateString) || dateString.length == 0) {
      ShowHideError(input, "none");
    } else {
      ShowHideError(input, "block");
    }
  }

  function ShowHideError(textbox: any, display: any) {
    var row = textbox.parentNode.parentNode;
    var errorMsg = row.getElementsByTagName("span")[0];
    if (errorMsg != null) {
      errorMsg.style.display = display;
    }
  }

  function ValidateDobFunction() {
    var tblForm = document.getElementById("tblForm");
    var inputs: any = document.querySelectorAll("input.date-format");

    if (!inputs) {
      return;
    }

    for (var i = 0; i < inputs.length; i++) {
      if (inputs[i].type == "text") {
        inputs[i].setAttribute("maxlength", 10);

        inputs[i].onkeydown = function (e: any) {
          return IsNumeric(this, e.keyCode);
        };

        inputs[i].onkeyup = function (e: any) {
          ValidateDateFormat(this, e.keyCode);
        };
      }
    }
  }



  function IsNumeric(input: any, keyCode: any) {
    if (keyCode == 16) {
      isShift = true;
    }
    if (
      ((keyCode >= 48 && keyCode <= 57) ||
        keyCode == 8 ||
        keyCode <= 37 ||
        keyCode <= 39 ||
        (keyCode >= 96 && keyCode <= 105)) &&
      isShift == false
    ) {
      if (
        (input.value.length == 2 || input.value.length == 5) &&
        keyCode != 8
      ) {
        input.value += seperator;
      }

      return true;
    } else {
      return false;
    }
  }

  const UHIDHandler = (e: any) => {

    setUHID(e.target.value);
  }

  const salutationHandler = (selectedOption: any) => {
    console.log("fname9", selectedOption.value);
    setSelectedSalutions(selectedOption.value);
    setTitle(selectedOption.value);
    var objGender: any = document.getElementById('drpdwnGender');
    if (selectedOption.value === "Mr" || selectedOption.value == "Master") {
      for (let i = 0; i < objGender.options.length; i++) {
        if (objGender.options[i].value === 'male') {
          break;
        }
      }
      setGender('male');
    }
    if (selectedOption.value == "Ms" || selectedOption.value == "Mrs") {
      for (let i = 0; i < objGender.options.length; i++) {
        if (objGender.options[i].value === 'female') {
          break;
        }
      }
      setGender('female');
    }
    if (selectedOption.value == "Mx") {
      for (let i = 0; i < objGender.options.length; i++) {
        if (objGender.options[i].value === 'mx') {
          break;
        }
      }
      setGender('other');
    }
    if (selectedOption.value == "Dr" || selectedOption.value == "Baby") {
      objGender?.options[0];
      setGender(() => '');
    }
    if (selectedOption.value === "Baby") {
      setbabyfield(true);
    } else {
      setbabyfield(false);
    }
  }

  const getSalutationsFromPreference = async () => {
    if (getScopes?.length > 0) {
      const scopesFromPreference = getScopes?.filter(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.SALUTATIONS
      );
      let objSort = scopesFromPreference?.[0]?.preferenceInfo?.salutations; //?.sort((a: any, b: any) => a?.localeCompare(b))
      setSalutionsTitles(objSort); //
    }
  };

  const handleCancelHandler = () => {
    setShowModel(false);
  };


  const calculateDOBByYear = async (e: any) => {
    var todayDate = new Date();
    let ageyear: any = todayDate.getFullYear();
    if (e.target.value?.length > 0) {
      ageyear = ageyear - e.target.value;

      if (
        Number(e.target.value) >= 15 &&
        title === "Baby"
      ) {
        setAge(0);
        // setTitleDatavalue("year(s) should not be more then 15"), setOpen(true);
      } else {
        if (Number(e.target.value) > 125) {

          // setTitleDatavalue("year(s) should not be more then 125"),
          // setOpen(true);
        }
      }
    }
  };

  console.log("getSelectedDoctorNamegetSelectedDoctorName", getSelectedDoctorName)
  return (
    <>
      <AlertMesseages
        open={alertMessageStatus}
        setOpen={setAlertMessageStatus}
        message={alertMessage}
      />
      <div className="py-4 pb-4 pt-3 ml-2">
        <div>
          <h1 className="py-4 pb-4 pt-3 bg-surface mt-5 text-bold text-center">
            Book Appointment
          </h1>
          <form onSubmit={handleSubmit}>
            <div className="w-full ml-5 mt-5">
              <div className="grid grid-cols-4 gap-4">
                {
                  router?.query?.userPhoneNumber ? null :
                    <div className="mb-3">
                      <label className="block mb-2 text-sm font-medium text-gray-600" htmlFor="title">
                        UHID
                      </label>
                      <input
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        type="text"
                        id="uhid"
                        name="uhid"
                        aria-label="UHID"
                        placeholder="Enter your UHID"
                        value={UHID}
                        disabled={UHID ? true : false}
                        onChange={UHIDHandler}
                        required
                      />
                    </div>
                }

                <div className="mb-3">
                  <label className="block mb-2 text-sm font-medium text-gray-600" htmlFor="title">
                    Title
                  </label>
                  <Select
                    id="title"
                    value={{ value: title ? title : selectedSalutions, label: title ? title : selectedSalutions }}
                    onChange={salutationHandler}
                    options={options}
                    isSearchable={false}

                  />
                </div>
                {
                  babyfield || title === "Baby" ?
                    <div className="mb-3">
                      <label className="block mb-2 text-sm font-medium text-gray-600" htmlFor="title">
                        Baby's Parent Name
                      </label>
                      <input
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        type="text"
                        id="fname"
                        name="fname"
                        aria-label="FName"
                        placeholder="Enter your parent name"
                        value={parentName}
                        onChange={parentNameHandler}
                        required
                      />
                    </div> : null
                }
                <div className="mb-3">
                  <label className="block mb-2 text-sm font-medium text-gray-600" htmlFor="name">
                    First Name
                  </label>
                  <input
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    type="text"
                    id="fname"
                    name="fname"
                    aria-label="FName"
                    placeholder="Enter your first name"
                    value={firstName}
                    onChange={fNameHandler}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="block mb-2 text-sm font-medium text-gray-600" htmlFor="name">
                    Middle Name
                  </label>
                  <input
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    type="text"
                    id="lname"
                    name="lname"
                    aria-label="LName"
                    placeholder="Enter your middle name"
                    value={middleName}
                    onChange={MNameHandler}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="block mb-2 text-sm font-medium text-gray-600" htmlFor="name">
                    Last Name
                  </label>
                  <input
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    type="text"
                    id="lname"
                    name="lname"
                    aria-label="LName"
                    placeholder="Enter your last name"
                    value={lastName}
                    onChange={lNameHandler}
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="block mb-2 text-sm font-medium text-gray-600" htmlFor="gender">
                    Gender
                  </label>
                  <select id="drpdwnGender"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    name="gender"
                    aria-label="Gender"
                    value={gender}
                    onChange={genderHandler}
                    required
                  >
                    {gender?.length > 0 ? <option value={gender}>{gender}</option> : ""}
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>


                <div className="mb-4">
                  <label className="block mb-2 text-sm font-medium text-gray-600" htmlFor="dob">
                    Date of Birth
                  </label>
                  <DatePicker
                    name="dobInEpoch"
                    placeholderText="DD/MM/YYYY"
                    maxDate={new Date()}
                    dateFormat="dd/MM/yyyy"
                    id="dateEnd"
                    onChange={(e) => {
                      getAge(e),
                        ValidateDobFunction()
                    }}
                    value={dateOfBirth ? dateOfBirth : moment(new Date())?.format("DD/MM/YYYY")}
                    // selected={moment(
                    //   dateOfBirth,
                    //   "DD/MM/YYYY"
                    // ).toDate()}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    showYearDropdown
                    showMonthDropdown
                    yearDropdownItemNumber={200}
                    scrollableYearDropdown
                  />
                </div>
                <div className="mb-4">
                  <label className="block mb-2 text-sm font-medium text-gray-600" htmlFor="age">
                    Age
                  </label>
                  <input

                    type="text"
                    name="age"
                    maxLength={3}
                    placeholder="Age is years"
                    id="age"
                    onChange={(e: any) => {
                      calculateDOBByYear(e),
                        ageHandler(e)
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    value={age}
                  />
                </div>
                <div className="mb-4">
                  <label className="block mb-2 text-sm font-medium text-gray-600" htmlFor="name">
                    Email
                  </label>
                  <input
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    type="email"
                    id="email"
                    name="email"
                    aria-label="Email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={emailHandler}
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="block mb-2 text-sm font-medium text-gray-600" htmlFor="mobileNo">
                    Mobile No
                  </label>
                  <input
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    type="tel"
                    id="mobileNo"
                    name="mobileNo"
                    aria-label="Mobile Number"
                    placeholder="Enter your mobile number"
                    value={mobileNo}
                    onChange={mobileNoHandler}
                    required
                  />
                </div>
              </div>
              <div className="py-3 px-4 grid grid-cols-4 content-center">
                <h3 className="pt-3 col-span-1 text-lg leading-6 font-medium text-secondary-900 items-center">
                  Search Doctor
                </h3>
                <div className="col-span-3 w-full items-center flex justify-between sm:grid-cols-3">
                  <Combobox
                    className="w-96"
                    as="div"
                    value={query}
                    onChange={(item) => handleSelectDoctor(item)}
                  >
                    <div className="w-full relative mt-1 sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm border-gray-300 rounded-md">
                      <Combobox.Input
                        placeholder="Search by doctor or speciality..."
                        className="border w-full rounded-md mt-1 border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                        onChange={(e) => {
                          filterDoctor(e);
                        }}
                        autoComplete="off"
                      />
                      <ul>
                        {getDocsFromSearch?.length > 0
                          ? getDocsFromSearch && (
                            <Combobox.Options className=" absolute z-10 break-words mt-1 max-h-60 w-full overflow-auto h-44 rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                              {getDocsFromSearch?.map((items: any, idx) =>
                                items?.doctorTariffs?.sort((a: any, b: any) => a?.doctorName?.localeCompare(b?.doctorName))?.map((item: any) => (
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
                                                {console.log(items, "item-consultation")}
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
                                            {/* <CheckIcon
                                            className="h-5 w-5"
                                            aria-hidden="true"
                                          /> */}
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
              {/* {getSelectedDoctorName && (
                <button
                  className="w-full px-4 py-2 text-white bg-blue-500 rounded-md hover:bg-blue-600 focus:outline-none focus:bg-blue-600"
                  type="button"
                  onClick={showModelHandler}
                >
                  Select Date and Time
                </button>
              )} */}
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
                                <p className='m-5 text-2xl text-center mb-16'>{getSelectedDoctorName?.doctorName}{" "}({getSelectedDoctorName?.specialityInfo?.specialityName})</p>
                              </div>
                              {getSelectedDoctorName?.doctorName && (
                                <div className="flex flex-row">
                                  <div className="w-1/2 ml-16 w-80	h-80">
                                    <Calendar
                                      onChange={handleDateChange}
                                      // value={appointmentDateSelected}
                                      calendarType="US"
                                      className="rounded-lg shadow-lg border-none"
                                      //  calendarClassName="bg-white p-4"
                                      tileClassName={({ date, view }) =>
                                        view === 'month' && date.getDay() === 0 ? 'text-red-500' : ''
                                      }
                                      minDate={new Date()} // Disable past dates
                                    />
                                  </div>
                                  <div className="w-2/3 ml-8">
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
                                <button
                                  type="button"
                                  className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                                  onClick={() => {
                                    setShowModel(false);
                                  }}
                                >
                                  Close
                                </button>
                              </div>
                              <div className="p-2 m-2 mt-5 sm:mt-6">
                                {
                                  submitDisbale === false ? <button id="btnSubmit"
                                    type="button"
                                    className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                                    onClick={handleSubmit}
                                  // disabled={valueTransferItem?.length > 0 ? true:false }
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

          </form>
        </div>
      </div>
    </>

  );
};

export default BookAppointments;
