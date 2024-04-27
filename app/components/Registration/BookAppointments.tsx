import React, { useState, useEffect, ReactElement } from 'react';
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
import { useForm, Controller } from "react-hook-form";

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
  const {
    control,
    getValues,
    reset,
    formState: { errors },
  } = useForm();
  const [disabled, setDisabled] = useState()
  const [loading, setLoading] = useState(false);
  const router: any = useRouter();
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [salutionsTitles, setSalutionsTitles] = useState([]);
  const [selectedSalutions, setSelectedSalutions] = useState<any>();
  const [isBrowser, setIsBrowser] = useState(false);
  const [parameters, setParameters] = useState([]);
  const [attachmentInfo, setAttachementInfo] = useState([]);
  let [apiSchemaData, setApiSchemaData] = useState<any>();
  const [disableGenderRadioButtons, setDisableGenderRadioButtons] =
    useState(false);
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
  const [authenticatedDOB, setAuthenticatedDOB] = useState(false);
  const [
    alternateNumberValidationMessage,
    setAlternateNumberValidationMessage,
  ] = useState<any>();
  const [babyNameField, setBabyNameField] = useState();
  const [genderField, setGenderField] = useState("");
  const [isComingFromEditAsBaby, setIsComingFromEditAsBaby] = useState(false);
  const [dobValidation, setDobValidation] = useState(false);
  const [emailValidationMessage, setEmailValidationMessage] = useState("");
  const [startDate, setStartDate] = useState(
    moment(new Date())?.format("DD/MM/YYYY")
  );
  const [validateEmail, setValidateEmail] = useState(true);

  const genders = ["male", "female", "other"];
  const [userGender, setGender] = useState("");

  var birthDate: any;
  const [showModel, setShowModel] = useState(false);
  const [getAuthToken, setAuthToken] = useState<any>();
  const [tableItemData, setTableItemData] = useState([]);

  const [searchQuery, setSearchQuery] = useState('');

  const [selectedSlots, setSelectedSlots] = useState<any>();

  const [genderFieldReq, setGenderFieldReq] = useState(false);

  const [getDocsFromSearch, setGetDocsFromSearch] = useState([]);
  const [getSelectedDoctorName, setSelectedDoctorName] = useState<any>();

  const [title, setTitle] = useState('')
  const [parentName, setParentName] = useState("")
  const [babyfield, setbabyfield] = useState(false);
  const [newDateSelected, setNewDateSelected] = useState(false);

  const [firstName, setFName] = useState("");
  const [lastName, setLName] = useState("");
  const [middleName, setMName] = useState("");
  const [email, setEmail] = useState('');
  const [mobileNo, setMobileNo] = useState(router?.query?.userPhoneNumber);
  const [age, setAge] = useState<any>();
  const [dateOfBirth, setDateOfBirth] = useState('');
  // const [gender, setGender] = useState('');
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
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [open, setOpen] = useState(false);

  const [ageDay, setAgeDay] = useState<any>();
  const [ageMonth, setAgeMonth] = useState<any>();
  const [ageYear, setAgeYear] = useState<any>();
  const [inputDisabledGender, setInputDisabledGender] = useState(false);
  const [editStatus] = useState(router.query?.editStatus);


  const [fNameValidationMessage, setFNameValidationMessage] = useState<any>();
  const [mNameValidationMessage, setMNameValidationMessage] = useState<any>();
  const [lNameValidationMessage, setLNameValidationMessage] = useState<any>();
  const [babyNameValidation, setBabyNameValidation] = useState<any>();
  const [babyNameMessage, setBabyNameMessage] = useState<any>();
  const [isDateAuthentic, setIsDateAuthentic] = useState(false);

  getScopes = useAppSelector(
    (state: any) => state?.preferences
  );
  let dateValue: any = moment(new Date())?.format("DD/MM/YYYY");

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  console.log("loggedInUserloggedInUser", loggedInUser);

  const CalculateDOBForBaby = (year: any, month: any, day: any) => {
    birthDate = moment()
      .subtract(year || 0, "years")
      .subtract(month || 0, "month")
      .subtract(day || 0, "days");
    setApiSchemaData({
      ...apiSchemaData,
      dob: birthDate,
      dobInEpoch: moment(birthDate).unix(),
      ahllDobInEpoch: moment(birthDate).unix(),
    });
    dateValue = moment(birthDate).format("DD/MM/YYYY");
    // apiSchemaData?.ahllDobInEpoch
    //   ? moment(apiSchemaData?.ahllDobInEpoch * 1000).format("DD/MM/YYYY")
    //   : moment(apiSchemaData?.dobInEpoch * 1000).format("DD/MM/YYYY");
    // dateValue = moment(date).format("DD/MM/YYYY");
  };




  const ValidationForGender = () => {
    if (
      userGender === undefined ||
      userGender === "" ||
      userGender === null
    ) {
      setAlertMessage("Please fill the mandatory fields");
      setAlertMessageStatus(true);
      setGenderFieldReq(true);
      setGenderField("Gender is required");
      return;
    }
    else {
      setAlertMessageStatus(false);
      setGenderFieldReq(false);
      setGenderField("");
      return;
    }
  }

  const ValidationFunForBabyName = () => {
    if (apiSchemaData?.appUserInfo?.title == "Baby") {
      if (babyNameField ? babyNameField === undefined || babyNameField === "" || babyNameField === null : apiSchemaData?.customerInfo?.babyOf === undefined || apiSchemaData?.appUserInfo?.babyOf === "" || apiSchemaData?.appUserInfo?.babyOf === null) {
        setBabyNameMessage(true);
        return;
      }
      else {
        setBabyNameMessage(false);
        return;
      }
    }
  }

  const ValidationFun = () => {
    ValidationsForDobFeilds();
    ValidationForGender();
    ValidationFunForBabyName()
  };


  const ValidationsForDobFeilds = () => {
    if (
      !(apiSchemaData?.custumerInfo?.dobInEpoch
        ? apiSchemaData?.custumerInfo?.dobInEpoch
        : apiSchemaData?.custumerInfo?.dobInEpoch) ||
      !(ageYear || ageMonth || ageDay)
    ) {
      setDobValidation(true);
      setAlertMessage("Please fill the mandatory fields");
      setAlertMessageStatus(true);
      return;
    } else {
      setAlertMessageStatus(false);
      setDobValidation(false);
      return;
    }
  };

  const CalculateDOB = () => {
    birthDate = moment()
      .subtract(ageYear || 0, "years")
      .subtract(ageMonth || 0, "month")
      .subtract(ageDay || 0, "days");
    setApiSchemaData({
      ...apiSchemaData,
      dob: birthDate,
      dobInEpoch: moment(birthDate).unix(),
    });
    dateValue = moment(birthDate).format("DD/MM/YYYY");

    // apiSchemaData?.ahllDobInEpoch
    //   ? moment(apiSchemaData?.ahllDobInEpoch * 1000).format("DD/MM/YYYY")
    //   : moment(apiSchemaData?.dobInEpoch * 1000).format("DD/MM/YYYY");
    // dateValue = moment(date).format("DD/MM/YYYY");
  };


  useEffect(() => {
    if ((ageYear?.length || ageMonth?.length || ageDay?.length) && babyfield) {
      CalculateDOBForBaby(ageYear, ageMonth, ageDay);
    } else if (ageYear?.length || ageMonth?.length || ageDay?.length) {
      setNewDateSelected(true);
      CalculateDOB();
      setAuthenticatedDOB(false);
    } else {
      setAuthenticatedDOB(true);
    }
  }, [ageYear, ageMonth, ageDay]);


  const dateAuthentic = () => {
    setIsDateAuthentic(!isDateAuthentic);
    setAgeYear(0), setAgeMonth(0), setAgeDay(0);
  };

  const getValidMobileNumber = () => {
    var regex = /^[0-9]*$/;
    let isValid = regex.test(
      router?.query?.userPhoneNumber
        ? router?.query?.userPhoneNumber
        : apiSchemaData?.appUserInfo?.mobileNumber
    );
    if (isValid === true) {
      return router?.query?.userPhoneNumber
        ? router?.query?.userPhoneNumber
        : apiSchemaData?.appUserInfo?.mobileNumber;
    } else {
      getValidUHIDNumber();
    }
  };

  const getValidUHIDNumber = () => {
    var regex = /^[a-zA-Z0-9.]*$/;
    let isValid = regex.test(
      router?.query?.prismUhid
        ? router?.query?.prismUhid
        : apiSchemaData?.prismUhid
    );
    if (isValid === true) {
      return router?.query?.prismUhid
        ? router?.query?.prismUhid
        : apiSchemaData?.UHID;
    }
  };


  const AgeValidationFunForMonth = (e: any) => {
    setOpen(false);
    if (e.target.value <= 11) {
      setAgeMonth(e.target.value);
      calculateDOBByMonth(e);
      if (ageYear <= 124 && e.target.value <= 12 && ageDay <= 31) {
        ageYear <= 124 && e.target.value <= 12 && ageDay <= 31
          ? ageMonth
          : (setTitleDatavalue(
            "All Combination of Year Month and Day should not excced 125 Year"
          ),
            setOpen(true));
      } else if (ageYear >= 124 && e.target.value >= 12) {
        // setAgeMonth(0)
        setAgeDay(0);
        setTitleDatavalue("You cannot enter days value");
        setOpen(true);
      } else if (ageYear <= 125 && ageDay >= 0) {
        setAgeMonth(0);
        setAgeDay(0);
        setTitleDatavalue("You cannot enter day value");
        setOpen(true);
      }
      if (ageYear <= 124 && ageDay >= 31 && e.target.value >= 11) {
        // setAgeMonth(e.target.value)
        // setAgeDay(0)
        setTitleDatavalue(
          "All Combination of Year Month and Day should not excced 125 Year"
        );
        setOpen(true);
      }
    } else {
      setTitleDatavalue("Months should not be more then 11"), setOpen(true);
    }
    if (!ageYear && e.target.value?.length <= 0 && !ageDay) {
      setApiSchemaData({
        ...apiSchemaData,
        dob: moment(new Date()).format("DD/MM/YYYY"),
        dobInEpoch: moment(moment(new Date()).format("DD/MM/YYYY")).unix(),
        ahllDobInEpoch: moment(moment(new Date()).format("DD/MM/YYYY")).unix(),
      });
      const date = apiSchemaData?.customerInfo?.ahllDobInEpoch
        ? moment(apiSchemaData?.customerInfo?.ahllDobInEpoch * 1000).format("DD/MM/YYYY")
        : moment(apiSchemaData?.customerInfo?.dobInEpoch * 1000).format("DD/MM/YYYY");
      dateValue = moment(date).format("DD/MM/YYYY");
    }
  };


  const MobileNumberValidation = (e: any) => {
    const regex = /^[0-9\b]+$/;
    if (e.target.value === "" || regex.test(e.target.value)) {
      setAlternateNumberValidationMessage("");
    } else {
      setAlternateNumberValidationMessage("Please Enter only Numbers");
    }
  };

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




  const FNameValidation = (e: any) => {
    //const regex = /^[A-Za-z\s.]+$/;
    const regex = /^(?:[A-Za-z]+(?:[\s.']|$))*[A-Za-z]+$/;
    if (e.target.value === "" || regex.test(e.target.value)) {
      setFNameValidationMessage("");
    } else {
      setFNameValidationMessage("Numbers,special characters Not Allowed");
    }
  };
  const LNameValidation = (e: any) => {
    const regex = /^(?:[A-Za-z]+(?:[\s.']|$))*[A-Za-z]+$/;

    if (e.target.value === "" || regex.test(e.target.value)) {
      setLNameValidationMessage("");
    } else {
      setLNameValidationMessage("Numbers,special characters Not Allowed");
    }
  };
  const MNameValidation = (e: any) => {
    const regex = /^(?:[A-Za-z]+(?:[\s.']|$))*[A-Za-z]+$/;

    if (e.target.value === "" || regex.test(e.target.value)) {
      setMNameValidationMessage("");
    } else {
      setMNameValidationMessage("Numbers,special characters Not Allowed");
    }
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

    // if (
    //   !(e.dobInEpoch ? e.dobInEpoch : apiSchemaData?.customerInfo?.dobInEpoch) ||
    //   !(ageYear || ageMonth || ageDay)
    // ) {
    //   setDobValidation(true);
    //   setAlertMessage("Please fill the mandatory fields");
    //   setAlertMessageStatus(true);
    //   return;
    // }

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
        gender: genderField,
        dobInEpoch: dateValue,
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

  const emailValidation = (e: any) => {
    const emailValidationText = e.target.value;
    const emailRegex =
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\.[a-zA-Z]{2,})?$/;

    if (emailRegex.test(emailValidationText)) {
      const domain = emailValidationText.split("@")[1];

      const allowedDomains = /\.(com|in|org)$/;

      if (allowedDomains.test(domain)) {
        setValidateEmail(true);
        setEmailValidationMessage("Valid Email Format and Domain");
      } else {
        setValidateEmail(false);
        setEmailValidationMessage("Invalid Domain");
      }
    } else {
      setValidateEmail(false);
      setEmailValidationMessage("Invalid Email Format");
    }
  };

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
    var currentDate = new Date(dob);

    if (dob == null || dob == "") {
      return;
    } else {
      if (babyfield) {
        calculateAgeOfBaby(dob);
      } else {
        const now = new Date();
        const birthDate = moment(dob, "DD/MM/YYYY").toDate();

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
        setAgeYear(years);
        setAgeMonth(months);
        setAgeDay(days);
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

  const setGenderRadioButton = (e: any) => {
    let tempSchemaData = { ...apiSchemaData };
    tempSchemaData.customerInfo.title = e.target.value;

    setApiSchemaData(tempSchemaData);
    if (e?.target?.value == "Mr" || e?.target?.value == "Master") {
      apiSchemaData.gender = "Male";
      setGender("Male");
      setDisableGenderRadioButtons(true);
    }
    if (e?.target?.value == "Ms" || e?.target?.value == "Mrs") {
      apiSchemaData.customerInfo.gender = "Female";
      setGender("Female");
      setDisableGenderRadioButtons(true);
    }
    if (e?.target?.value == "Mx") {
      apiSchemaData.customerInfo.gender = "Other";
      setGender("Other");
      setDisableGenderRadioButtons(true);
    }
    if (e?.target?.value == "Dr" || e?.target?.value == "Baby") {
      apiSchemaData.customerInfo.gender = ""
      setGender("");
      setDisableGenderRadioButtons(false);
      setInputDisabledGender(true);
    }
    if (e?.target?.value == "Baby") {
      setAgeYear(0);
      setAgeMonth(0);
      setAgeDay(0);
      setApiSchemaData({
        ...apiSchemaData,
        dob: "",
        dobInEpoch: "",
        ahllDobInEpoch: "",
      });
    } else {
      setAgeYear(ageYear);
      setAgeMonth(ageMonth);
      setAgeDay(ageDay);
    }
    if (e?.target?.value == "Baby") {
      setbabyfield(true);
      return;
    } else {
      setbabyfield(false);
    }
  };

  const getPatientName = (e: any) => {
    let tempSchemaData = { ...apiSchemaData };
    let firstName = e.target.value;
    tempSchemaData.customerInfo.firstName = e.target.value;
    setApiSchemaData(tempSchemaData);
  };

  const getMiddlename = (e: any) => {
    let tempSchemaData = { ...apiSchemaData };
    tempSchemaData.customerInfo.middleName = e.target.value;
    setApiSchemaData(tempSchemaData);
  };

  const getLastName = (e: any) => {
    let tempSchemaData = { ...apiSchemaData };
    tempSchemaData.customerInfo.lastName = e.target.value;
    setApiSchemaData(tempSchemaData);
  };


  const BabyNameValidation = (e: any) => {
    const regex = /^(?:[A-Za-z]+(?:[\s.']|$))*[A-Za-z]+$/;
    if (e.target.value === "" || regex.test(e.target.value)) {
      setBabyNameValidation("");
    } else {
      setBabyNameValidation("Numbers,special characters Not Allowed");
    }
    if (e?.target?.value?.length > 0) {
      setBabyNameMessage("");
    }
  };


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

            <div className="bg-white px-4 shadow sm:rounded-lg sm:p-6">
              <div className="md:grid mt-8 md:grid-cols-3 md:gap-2">
                {/* <div className="md:col-span-1 lg:-mt-6">
                  <h3 className="text-lg pb-2 font-medium leading-6 text-gray-900">
                    GENERAL DETAILS
                  </h3>
                </div> */}
                <div className="space-y-6 md:col-span-3">
                  <div className="md:col-span-1">
                    {router?.query?.prismUHId ? (
                      <div className="rounded-md h-8 col-span-6 sm:col-span-3 border-gray-300 px-3 focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <div className="flex">
                          <div className="flex-initial">
                            <label
                              htmlFor="uhid"
                              className="block text-s font-medium text-blue-500"
                            >
                              Prism UHID
                            </label>
                          </div>
                          <div className="flex-initial pl-2 w-44">
                            <input
                              type="text"
                              name="uhid"
                              id="uhid"
                              className=" block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm opacity-60 "
                              placeholder="Prism UHID"
                              value={UHID}
                              disabled
                            />
                          </div>
                        </div>
                      </div>
                    ) : null}
                    <div className="grid grid-cols-9 gap-x-20 gap-y-6">
                      <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <label
                          htmlFor="title"
                          className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                        >
                          Title
                          <span className="text-red-700">*</span>
                        </label>
                        <Controller
                          render={({ field }) => (
                            <select
                              {...field}
                              id="title"
                              className="block w-full h-6 -mt-1 border-0 px-3 py-1 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                              onChangeCapture={(e) => setGenderRadioButton(e)}
                            >
                              <option hidden>Select</option>
                              {salutionsTitles?.map((title: any, idx: any) => (
                                <option
                                  key={idx}
                                  value={title}
                                  style={{ marginLeft: "20px" }}
                                >
                                  {title}
                                </option>
                              ))}
                            </select>
                          )}
                          name="title"
                          control={control}
                          rules={{ required: true }}
                        />
                        {errors.title && errors.title.type === "required" && (
                          <p role="alert" className="text-red-500 text-xs pt-1">
                            Title is required
                          </p>
                        )}
                      </div>

                      <div className="col-span-6 sm:col-span-3 -mt-2">
                        <label className="text-base font-semibold text-gray-900">
                          Gender<span className="text-red-700">*</span>
                        </label>
                        <Controller
                          render={({ field }) => (
                            <fieldset className="mt-2">
                              <div className="space-y-4 sm:flex sm:items-center sm:space-y-0 sm:space-x-10">
                                {genders.map((gender: any) => (
                                  <div key={gender} className="flex items-center">
                                    <input
                                      {...field}
                                      id={gender}
                                      type="radio"
                                      radioGroup="a"
                                      // defaultChecked={gender === apiSchemaData?.appUserInfo?.gender}
                                      checked={
                                        gender === userGender?.toLocaleLowerCase()
                                      }
                                      className="h-4 w-4 border-gray-300 -mt-2 text-indigo-600 focus:ring-indigo-500"
                                      onChange={(e: any) => {
                                        setApiSchemaData({
                                          ...apiSchemaData,
                                          gender: e.target.value,
                                        });
                                        // GenderFunction(e),
                                        setGender(e.target.value);
                                        field.onChange(e.target.value);
                                      }}
                                      value={gender}
                                      name={gender}
                                    />

                                    <label
                                      htmlFor={gender}
                                      className="ml-3 -mt-2 block text-sm font-medium text-gray-700 capitalize"
                                    >
                                      {gender}
                                    </label>
                                  </div>
                                ))}
                              </div>
                            </fieldset>
                          )}
                          name="gender"
                          control={control}
                          rules={{ required: false }}
                        />
                        {
                          genderFieldReq ?
                            <div className="text-red-500 pt-2 text-xs">{genderField}</div> : null
                        }
                      </div>
                      {babyfield ? (
                        <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                          <label
                            htmlFor="BabyOf"
                            className="absolute -top-2 left-2 -mt-px inline-block bg-onPrimary px-1 text-xs font-medium text-gray-900"
                          >
                            Baby's parent Name
                            <span className="text-red-700">*</span>
                          </label>
                          <Controller
                            render={({ field }) => (
                              <input
                                {...field}
                                type="text"
                                name="babyOf"
                                // pattern="^[a-zA-Z' ]*$"
                                pattern="^(?:[A-Za-z]+(?:[\s.']|$))*[A-Za-z]+$"
                                maxLength={50}
                                onChangeCapture={(e: any) => { BabyNameValidation(e), setBabyNameField(e?.target?.value) }}
                                id="babyOf"
                                className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                placeholder="Baby's parent Name"
                              />
                            )}
                            name="babyOf"
                            control={control}
                            rules={{ required: true }}
                          />
                          {babyNameMessage ?
                            <div className="text-red-500 text-xs">
                              Baby's Parent name is required
                            </div> : null
                          }
                          {errors.babyOf && errors.babyOf.type === "required" && (
                            <p role="alert" className="text-red-500 text-xs">
                            </p>
                          )}
                          {
                            <div className="text-red-500 pt-2 text-xs">
                              {babyNameValidation}
                            </div>
                          }
                        </div>
                      ) : null}

                      {babyfield ? (
                        <>
                          <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                            <label
                              htmlFor="firstName"
                              className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                            >
                              First Name
                            </label>
                            <Controller
                              render={({ field }) => (
                                <input
                                  {...field}
                                  type="text"
                                  name="firstName"
                                  maxLength={50}
                                  pattern="^(?:[A-Za-z]+(?:[\s.']|$))*[A-Za-z]+$"
                                  onChangeCapture={(e) => FNameValidation(e)}
                                  onInput={(e) => getPatientName(e)}
                                  id="firstName"
                                  className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                  placeholder="First Name"
                                />
                              )}
                              name="firstName"
                              control={control}
                              rules={{ required: false }}
                            />
                            {
                              <div className="text-red-500 text-xs">
                                {fNameValidationMessage}
                              </div>
                            }
                          </div>
                        </>
                      ) : (
                        <>
                          <br></br>
                          <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                            <label
                              htmlFor="firstName"
                              className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                            >
                              First Name<span className="text-red-700">*</span>
                            </label>
                            <Controller
                              render={({ field }) => (
                                <input
                                  {...field}
                                  type="text"
                                  name="firstName"
                                  pattern="^(?:[A-Za-z]+(?:[\s.']|$))*[A-Za-z]+$"
                                  maxLength={50}
                                  onChangeCapture={(e) => FNameValidation(e)}
                                  onInput={(e) => getPatientName(e)}
                                  id="firstName"
                                  className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                  placeholder="First Name"
                                />
                              )}
                              name="firstName"
                              control={control}
                              rules={{ required: true }}
                            />
                            {
                              <div className="text-red-500 text-xs">
                                {fNameValidationMessage}
                              </div>
                            }
                            {errors.firstName &&
                              errors.firstName.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-xs pt-1"
                                >
                                  First Name is required
                                </p>
                              )}
                          </div>
                        </>
                      )}
                      <div className="relative h-8 rounded-md border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <label
                          htmlFor="middleName"
                          className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                        >
                          Middle Name
                        </label>
                        <Controller
                          render={({ field }) => (
                            <input
                              {...field}
                              type="text"
                              name="middleName"
                              pattern="^(?:[A-Za-z]+(?:[\s.']|$))*[A-Za-z]+$"
                              maxLength={50}
                              id="middleName"
                              onChangeCapture={(e) => MNameValidation(e)}
                              onInput={(e) => getMiddlename(e)}
                              // onChange={(e) => {
                              //   setApiSchemaData({
                              //     ...apiSchemaData,
                              //     middleName: e.target.value,
                              //   });
                              //   field.onChange(e.target.value);
                              // }}
                              className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                              placeholder="Middle Name"
                              value={field?.value}
                            />
                          )}
                          name="middleName"
                          control={control}
                          rules={{ required: false }}
                        />
                        {
                          <div className="text-red-500 text-xs">
                            {mNameValidationMessage}
                          </div>
                        }
                      </div>
                      {babyfield ? (
                        <>
                          <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                            <label
                              htmlFor="lastName"
                              className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                            >
                              Last Name
                            </label>
                            <Controller
                              render={({ field }) => (
                                <input
                                  {...field}
                                  type="text"
                                  pattern="^(?:[A-Za-z]+(?:[\s.']|$))*[A-Za-z]+$"
                                  maxLength={50}
                                  name="lastName"
                                  id="lastName"
                                  className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                  placeholder="Last Name"
                                  onChangeCapture={(e) => LNameValidation(e)}
                                  onInput={(e) => getLastName(e)}
                                />
                              )}
                              name="lastName"
                              control={control}
                              rules={{ required: false }}
                            />
                            {
                              <div className="text-red-500 text-xs">
                                {lNameValidationMessage}
                              </div>
                            }
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                            <label
                              htmlFor="lastName"
                              className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                            >
                              Last Name<span className="text-red-700">*</span>
                            </label>
                            <Controller
                              render={({ field }) => (
                                <input
                                  {...field}
                                  type="text"
                                  pattern="^(?:[A-Za-z]+(?:[\s.']|$))*[A-Za-z]+$"
                                  name="lastName"
                                  maxLength={50}
                                  id="lastName"
                                  className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                  placeholder="Last Name"
                                  onChangeCapture={(e) => LNameValidation(e)}
                                  onInput={(e) => getLastName(e)}
                                />
                              )}
                              name="lastName"
                              control={control}
                              rules={{ required: true }}
                            />
                            {
                              <div className="text-red-500 text-xs">
                                {lNameValidationMessage}
                              </div>
                            }
                            {errors.lastName &&
                              errors.lastName.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-xs pt-1"
                                >
                                  Last Name is required
                                </p>
                              )}
                          </div>
                        </>
                      )}
                      {router?.query?.prismUHId ? (
                        <>
                          {babyfield &&
                            (isComingFromEditAsBaby || editStatus == true) ? (
                            <div className="relative flex col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                              <div className="flex justify-between w-full">
                                <div className="flex-col">
                                  <label
                                    htmlFor="date-of-birth"
                                    className="absolute -top-2 flex left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                  >
                                    Date of Birth
                                    <span className="text-red-700 flex">*</span>

                                  </label>
                                  <DatePicker
                                    name="dobInEpoch"
                                    maxDate={new Date()}
                                    dateFormat="dd/MM/yyyy"
                                    id="dateEnd"
                                    onChange={(date) => {
                                      const formattedDate = moment(date).format("DD/MM/YYYY");
                                      getAge(formattedDate);
                                      ValidateDobFunction();
                                      setIsDateAuthentic(true);
                                      setApiSchemaData({
                                        ...apiSchemaData,
                                        dob: formattedDate,
                                        dobInEpoch: moment(date).unix(),
                                      });
                                    }}
                                    selected={moment(dateValue, "DD/MM/YYYY").toDate()}
                                    className="date-format w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                    showYearDropdown
                                    showMonthDropdown
                                    yearDropdownItemNumber={200}
                                    scrollableYearDropdown
                                  />
                                 
                                </div>
                                <div className="flex-col">
                                  <input
                                    className="ml-4 -mt-2"
                                    onClick={() => {
                                      dateAuthentic();
                                    }}
                                    checked={isDateAuthentic}
                                    type="checkbox"
                                  />
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="relative flex col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                              <div className="flex justify-between w-full">
                                <div className="flex-col">
                                  <label
                                    htmlFor="date-of-birth"
                                    className="absolute -top-2 flex left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                  >
                                    Date of Birth
                                    <span className="text-red-700 flex">*</span>
                                  </label>
                                  <DatePicker
                                    name="dobInEpoch"
                                    maxDate={new Date()}
                                    dateFormat="dd/MM/yyyy"
                                    id="dateEnd"
                                    onChange={(date) => {
                                      const formattedDate = moment(date).format("DD/MM/YYYY");
                                      getAge(formattedDate);
                                      ValidateDobFunction();
                                      setIsDateAuthentic(true);
                                      setApiSchemaData({
                                        ...apiSchemaData,
                                        dob: formattedDate,
                                        dobInEpoch: moment(date).unix(),
                                      });
                                    }}
                                    selected={moment(dateValue, "DD/MM/YYYY").toDate()}
                                    className="date-format w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                    showYearDropdown
                                    showMonthDropdown
                                    yearDropdownItemNumber={200}
                                    scrollableYearDropdown
                                  />
                                  {dobValidation ? (
                                    <div className="text-red-500 text-xs text">
                                      Date of Birth is required
                                    </div>
                                  ) : null}
                                </div>
                                <div className="flex-col">
                                  <input
                                    className="ml-4 -mt-2"
                                    onClick={() => {
                                      dateAuthentic();
                                    }}
                                    checked={isDateAuthentic}
                                    type="checkbox"
                                  />
                                </div>
                              </div>
                            </div>
                          )}
                        </>
                      ) : newDateSelected ? (
                        <div className="relative flex col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                          <div className="flex justify-between w-full">
                            <div className="flex-col">
                              <label
                                htmlFor="date-of-birth"
                                className="absolute -top-2 flex left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                              >
                                Date of Birth
                                <span className="text-red-700 flex">*</span>
                              </label>

                              <DatePicker
                                name="dobInEpoch"
                                maxDate={new Date()}
                                dateFormat="dd/MM/yyyy"
                                id="dateEnd"
                                onChange={(date) => {
                                  const formattedDate = moment(date).format("DD/MM/YYYY");
                                  getAge(formattedDate);
                                  ValidateDobFunction();
                                  setIsDateAuthentic(true);
                                  setApiSchemaData({
                                    ...apiSchemaData,
                                    dob: formattedDate,
                                    dobInEpoch: moment(date).unix(),
                                  });
                                }}
                                selected={moment(dateValue, "DD/MM/YYYY").toDate()}
                                className="date-format w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                showYearDropdown
                                showMonthDropdown
                                yearDropdownItemNumber={200}
                                scrollableYearDropdown
                              />
                           
                            </div>
                            <div className="flex-col">
                              <input
                                className="ml-4 -mt-2"
                                onClick={() => {
                                  dateAuthentic();
                                }}
                                checked={isDateAuthentic}
                                type="checkbox"
                              />
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="relative flex col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                          <div className="flex justify-between w-full ">
                            <div className="flex-col">
                              <label
                                htmlFor="date-of-birth"
                                className="absolute -top-2 flex left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                              >
                                Date of Birth
                                <span className="text-red-700 flex">*</span>
                              </label>
                              <DatePicker
                                name="dobInEpoch"
                                maxDate={new Date()}
                                dateFormat="dd/MM/yyyy"
                                id="dateEnd"

                                selected={moment(dateValue, "DD/MM/YYYY").toDate()}
                                className="date-format w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                showYearDropdown
                                showMonthDropdown
                                yearDropdownItemNumber={200}
                                scrollableYearDropdown
                              />
                            
                            </div>
                            <div className="flex-col">
                              <input
                                className="-mt-2"
                                onClick={() => {
                                  dateAuthentic();
                                }}
                                checked={isDateAuthentic}
                                type="checkbox"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                      {babyfield ? (
                        <div className="relative col-span-6 h-8 sm:col-span-3 px-3 py-2 shadow-sm focus-within:ring-indigo-600">
                          <div className="grid grid-cols-3 gap-6">
                            <div className="flex -ml-3">
                              <div className="col-span-6 sm:col-span-6 w-40">
                                <label
                                  htmlFor="age"
                                  className="absolute -top-1 pt-1 inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                >
                                  Years<span className="text-red-700">*</span>
                                </label>

                                <Controller
                                  render={({ field }) => (
                                    <input
                                      type="text"
                                      name="age"
                                      maxLength={3}
                                      placeholder="Age is years"
                                      disabled={isDateAuthentic}
                                      id="age"
                                      onChange={(e: any) => {
                                        e.target.value <= 15
                                          ? (setAgeYear(e.target.value),
                                            e.target.value > 0
                                              ? (ageMonth > 11
                                                ? setAgeMonth(0)
                                                : ageMonth,
                                                ageDay > 31
                                                  ? setAgeDay(0)
                                                  : ageDay)
                                              : 0)
                                          : (setTitleDatavalue(
                                            "Years should not be more then 15"
                                          ),
                                            setOpen(true));
                                      }}

                                      className="block w-24	pl-3 placeholder:text-xs ml-2 h-8 border-gray-300 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                      value={!ageYear ? "" : ageYear}
                                    />
                                  )}
                                  name="age"
                                  control={control}
                                  rules={{ required: false }}
                                />
                              </div>
                              <div className="w-40 col-span-6 sm:col-span-6 w-30">
                                <label
                                  htmlFor="age"
                                  className="absolute -top-1 ml-4 pt-1 inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                >
                                  Months<span className="text-red-700">*</span>
                                </label>
                                <Controller
                                  render={({ field }) => (
                                    <div className="flex">
                                      <input
                                        type="text"
                                        placeholder="Age in Months"
                                        name="age"
                                        disabled={isDateAuthentic}
                                        onChange={(e) => {
                                          // AgeValidationFunForBabyMonth(e);
                                        }}
                                        id="age"
                                        className="block w-24	 placeholder:text-xs ml-2 border-gray-300 h-8 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                        value={!ageMonth ? "" : ageMonth}
                                      />
                                    </div>
                                  )}
                                  name="age"
                                  control={control}
                                  rules={{ required: false }}
                                />
                              </div>
                              <div className="w-40 col-span-6 sm:col-span-6 w-24">
                                <label
                                  htmlFor="age"
                                  className="absolute -top-1 ml-2 pt-1 inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                >
                                  Days<span className="text-red-700">*</span>
                                </label>
                                <Controller
                                  render={({ field }) => (
                                    <div className="flex">
                                      <input
                                        type="text"
                                        disabled={isDateAuthentic}
                                        name="age"
                                        maxLength={2}
                                        placeholder="Age in Days"
                                        onChange={(e) => {
                                          // AgeValidationFunForBabyDay(e);
                                        }}
                                        id="age"
                                        className="block w-24	pl-3 placeholder:text-xs ml-2 h-8 border-gray-300 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                        value={!ageDay ? "" : ageDay}
                                      />
                                    </div>
                                  )}
                                  name="age"
                                  control={control}
                                  rules={{ required: false }}
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="relative col-span-6 h-8 -mt-2 sm:col-span-3 px-3 py-2 shadow-sm focus-within:ring-indigo-600">
                          <div className="grid grid-cols-3 gap-6">
                            {" "}
                            <div className="flex -ml-3">
                              <div className="col-span-6 sm:col-span-6 w-40">
                                <label
                                  htmlFor="age"
                                  className="absolute pt-1 -top-1 left-2  inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                >
                                  Years<span className="text-red-700">*</span>
                                </label>
                                <Controller
                                  render={({ field }) => (
                                    <input
                                      type="text"
                                      name="age"
                                      maxLength={3}
                                      placeholder="Age in years"
                                      disabled={isDateAuthentic}
                                      id="age"
                                      onChange={(e: any) => {
                                        e.target.value <= 125
                                          ? (setAgeYear(e.target.value),

                                            e.target.value > 0
                                              ? (ageMonth > 11
                                                ? setAgeMonth(0)
                                                : ageMonth,
                                                ageDay > 31
                                                  ? setAgeDay(0)
                                                  : ageDay)
                                              : 0)
                                          : (setTitleDatavalue(
                                            "Years should not be more then 125"
                                          ),
                                            setOpen(true));
                                      }}
                                      className="block w-24	pl-3 placeholder:text-xs ml-2 h-8 border-gray-300 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                      // value={
                                      //   ageYear >= 3 ? ageYear + " years" : 0
                                      // }
                                      // value={!ageYear ?'':ageYear <= 125?ageYear:(setTitleDatavalue("Years should not be more then 125"),
                                      // setOpen(true))}
                                      // value={!ageYear ? '' : ageYear}
                                      value={!ageYear ? "" : ageYear}
                                    // onBlur={!ageYear ? '' : ageYear <= 125 ? ageYear : (setTitleDatavalue("Years should not be more then 125"),
                                    //   setOpen(true))}
                                    />
                                  )}
                                  name="age"
                                  control={control}
                                  rules={{ required: false }}
                                />
                              </div>
                              <div className="col-span-6 sm:col-span-6 w-40">
                                <label
                                  htmlFor="age"
                                  className="absolute pt-1 -top-1 ml-4 inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                >
                                  Months<span className="text-red-700">*</span>
                                </label>
                                <Controller
                                  render={({ field }) => (
                                    <div className="flex">
                                      <input
                                        type="text"
                                        name="age"
                                        disabled={isDateAuthentic}
                                        // maxLength={2}
                                        placeholder="Age in Months"
                                        // onChange={(e: any) => {
                                        //   setAgeMonth(e.target.value),
                                        //     calculateDOBByMonth(e);
                                        // }}

                                        onChange={(e) =>
                                          AgeValidationFunForMonth(e)
                                        }
                                        id="age"
                                        className="block w-24	pl-3 placeholder:text-xs ml-2 h-8 border-gray-300 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                        // value={
                                        //   ageYear > 3
                                        //     ? 0
                                        //     : ageMonth >= 3 && ageYear < 3
                                        //       ? ageMonth + " months"
                                        //       : 0
                                        // }
                                        value={!ageMonth ? "" : ageMonth}
                                      />
                                    </div>
                                  )}
                                  name="age"
                                  control={control}
                                  rules={{ required: false }}
                                />
                              </div>
                              <div className="col-span-6 sm:col-span-6 w-40">
                                <label
                                  htmlFor="age"
                                  className="absolute -top-1 ml-3 pt-1  inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                >
                                  Days<span className="text-red-700">*</span>
                                </label>
                                <Controller
                                  render={({ field }) => (
                                    <div className="flex">
                                      <input
                                        type="text"
                                        name="age"
                                        disabled={isDateAuthentic}
                                        maxLength={2}
                                        placeholder="Age in Days"
                                        // onChange={(e: any) => {
                                        //   setAgeDay(e.target.value),
                                        //     calculateDOBByDay(e);
                                        // }}

                                        id="age"
                                        className="block w-24	pl-3 placeholder:text-xs ml-2 h-8 border-gray-300 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                        // value={
                                        //   ageYear > 3
                                        //     ? 0
                                        //     : ageMonth >= 3 && ageYear < 3
                                        //       ? ageDay - ageMonth * 30 + " days"
                                        //       : ageDay > 0 && ageYear < 3
                                        //         ? ageDay + "days"
                                        //         : 0
                                        // }
                                        value={!ageDay ? "" : ageDay}
                                      />
                                    </div>
                                  )}
                                  name="age"
                                  control={control}
                                  rules={{ required: false }}
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                      {/* <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <div className="grid grid-cols-3 gap-6">
                          <div className="col-span-6 sm:col-span-4">
                            <label
                              htmlFor="preferredLanguage"
                              className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                            >
                              Preferred Language
                            </label>
                            <Controller
                              render={({ field }) => (
                                <select
                                  {...field}
                                  id="preferredLanguage"
                                  className="block w-full h-6 -mt-1 border-0 px-3 py-1 text-gray-500 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                >
                                  <option hidden>Select Language</option>
                                  <option
                                    value="English"
                                    style={{ marginLeft: "20px" }}
                                  >
                                    English
                                  </option>
                                  <option
                                    value="Hindi"
                                    style={{ marginLeft: "20px" }}
                                  >
                                    Hindi
                                  </option>
                                  <option
                                    value="Telugu"
                                    style={{ marginLeft: "20px" }}
                                  >
                                    Telugu
                                  </option>
                                </select>
                              )}
                              name="preferredLanguage"
                              control={control}
                              rules={{ required: false }}
                            />
                          </div>
                        </div>
                      </div> */}
                      <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <label
                          htmlFor="mobileNumber"
                          className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                        >
                          Mobile Number<span className="text-red-700">*</span>
                        </label>
                        <Controller
                          render={({ field }) => (
                            <input
                              {...field}
                              type="text"
                              maxLength={10}
                              required
                              pattern="[1-9]{1}[0-9]{9}"
                              name="mobileNumber"
                              disabled={disabled}
                              id="mobileNumber"
                              className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                              placeholder="Mobile Number"
                              value={getValidMobileNumber()}
                            />
                          )}
                          name="mobileNumber"
                          control={control}
                          rules={{ required: false }}
                        />
                      </div>
                      <div className="relative h-8 rounded-md border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <label
                          htmlFor="mobileNumber"
                          className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                        >
                          Alternate Mobile Number
                        </label>
                        <Controller
                          render={({ field }) => (
                            <input
                              {...field}
                              type="text"
                              name="mobileNumber"
                              //pattern="^[0-9]+$"
                              pattern="^\d{10}$"
                              id="mobileNumber"
                              maxLength={10}
                              autoComplete="mobileNumber"
                              placeholder="Mobile Number"
                              className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                              onChange={(e) => {
                                MobileNumberValidation(e),
                                  setApiSchemaData({
                                    ...apiSchemaData,
                                    altMobileNumber: e.target.value,
                                  });
                                field.onChange(e.target.value);
                              }}
                            />
                          )}
                          name="altMobileNumber"
                          control={control}
                          rules={{ required: false }}
                        />
                        {
                          <div className="text-red-500 pt-3 text-sm">
                            {alternateNumberValidationMessage}
                          </div>
                        }
                      </div>
                      <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <label
                          htmlFor="email-address"
                          className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                        >
                          Email address<span className="text-red-700">*</span>
                        </label>
                        <Controller
                          render={({ field }) => (
                            <input
                              {...field}
                              type="text"
                              name="email-address"
                              id="email-address"
                              maxLength={75}
                              autoComplete="email"
                              placeholder="Email"
                              className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                              onChange={(e) => {
                                emailValidation(e),
                                  setApiSchemaData({
                                    ...apiSchemaData,
                                    communication: { emailId: e.target.value },
                                  });
                                field.onChange(e.target.value);
                              }}
                            />
                          )}
                          name="emailId"
                          control={control}
                          rules={{ required: true }}
                        />
                        {
                          <div className="text-red-500 pt-1 text-sm">
                            <div>
                              <div
                                className={
                                  emailValidationMessage ==
                                    "Valid Email Format and Domain"
                                    ? "text-green-600 text-xs text"
                                    : "text-red-500 text-xs text"
                                }
                              >
                                {emailValidationMessage}
                              </div>
                            </div>
                          </div>
                        }

                        {errors.emailId && errors.emailId.type === "required" && (
                          <p role="alert" className="text-red-500 text-xs pt-1">
                            Email Address is required
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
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
                                    // onClick={handleSubmit}
                                    onClick={(e: any) => {
                                      ValidationFun();
                                      handleSubmit(e);
                                    }}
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
