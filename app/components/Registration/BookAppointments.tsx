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
import utilService from "../Utility/util_service";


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
import Day from 'react-calendar/dist/cjs/MonthView/Day';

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

  const [title, setTitle] = useState<any>()
  const [parentName, setParentName] = useState<any>()
  const [babyfield, setbabyfield] = useState(false);
  const [newDateSelected, setNewDateSelected] = useState(false);

  const [firstName, setFName] = useState<any>();
  const [lastName, setLName] = useState<any>();
  const [middleName, setMName] = useState<any>();
  const [email, setEmail] = useState<any>();
  const [mobileNo, setMobileNo] = useState(router?.query?.userPhoneNumber);
  const [age, setAge] = useState<any>();
  const [dateOfBirth, setDateOfBirth] = useState('');
  // const [gender, setGender] = useState('');
  const [dobEpoch, setDOBEpoch] = useState('');
  const [UHID, setUHID] = useState<any>();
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

  const [yearsMonthsdays, setYearsMonthsdays] = useState<any>({ years: null, months: null, days: null, dateOfBirth: '' });

  const [fNameValidationMessage, setFNameValidationMessage] = useState<any>();
  const [mNameValidationMessage, setMNameValidationMessage] = useState<any>();
  const [lNameValidationMessage, setLNameValidationMessage] = useState<any>();
  const [babyNameValidation, setBabyNameValidation] = useState<any>();
  const [babyNameMessage, setBabyNameMessage] = useState<any>();
  const [isDateAuthentic, setIsDateAuthentic] = useState(false);

  getScopes = useAppSelector(
    (state: any) => state?.preferences
  );

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  // console.log("loggedInUserloggedInUser", router?.query?.uhid, UHID, loggedInUser);

  // console.log("babyfieldbabyfield",)

  const ValidationFunForBabyName = () => {
    if (apiSchemaData?.appUserInfo?.title == "Baby.") {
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

    ValidationFunForBabyName()
  };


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
      babyOf: '',
      middleName: '',
      lastName: '',
      age: 0,
      dobInEpoch: 0,
      phone: 0,
      email: '',
      uhid: '',
      fullName: ''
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
      // console.log("setFNamesetFNamesetFName", medexUser)
      if (medexUser) {
        medexUser.appUserInfo.title = medexUser?.appUserInfo?.title?.endsWith('.') ? medexUser?.appUserInfo?.title : medexUser?.appUserInfo?.title + ".";
        setDOBEpoch(() => medexUser?.appUserInfo?.dobInEpoch)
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
        yearsMonthsdays.years = medexUser?.appUserInfo?.ageYear;
        yearsMonthsdays.months = medexUser?.appUserInfo?.ageMonth;
        yearsMonthsdays.days = medexUser?.appUserInfo?.ageDay;
        yearsMonthsdays.dateOfBirth = moment(medexUser?.appUserInfo?.ahllDobInEpoch)?.format("DD/MM/YYYY");
        setYearsMonthsdays({ ...yearsMonthsdays });
        setEmail(() => medexUser?.appUserInfo?.communication?.emailId);
        setMobileNo(() => medexUser?.appUserInfo?.mobileNumber);

        calculateAge(formattedDate);
      }
      else {
        setAlertMessage(`No Record Found Against ${router?.query?.uhid}`);
        setAlertMessageStatus(true);

      }
    }
  }
  const getUserDetailsByBookAppId = async () => {
    if (router?.query?.bookAppId) {
      const queryParams: any = {
        bookAppId: router?.query?.bookAppId
      };
      const medexUser = await appointmentScheduler.getBookAppointmentDetailsBybookAppointmentId(loggedInUser?.decodedTokenInfo?.facility?.facilityId, queryParams);
      // console.log(medexUser?.data, "medexUsermedexUsermedexUser")
      if (medexUser) {
        setDOBEpoch(() => medexUser?.data?.appointmentDetails?.[0]?.customerInfo?.dobInEpoch);
        if (medexUser?.data?.appointmentDetails?.[0]?.customerInfo?.appUserDisplayId) {
          setUHID(() => medexUser?.data?.appointmentDetails?.[0]?.customerInfo?.appUserDisplayId)
        }
        if (!medexUser?.data?.appointmentDetails?.[0]?.customerInfo?.title?.endsWith('.')) {
          medexUser.data.appointmentDetails[0].customerInfo.title = medexUser?.data?.appointmentDetails?.[0]?.customerInfo?.title + ".";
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
        // console.log(formattedDate, medexUser?.data?.appointmentDetails?.[0]?.customerInfo?.dobInEpoch, "formattedDate")
        setAge(() => medexUser?.data?.appointmentDetails?.[0]?.customerInfo?.age);
        yearsMonthsdays.years = medexUser?.data?.appointmentDetails?.[0]?.customerInfo?.ageYear;
        yearsMonthsdays.months = medexUser?.data?.appointmentDetails?.[0]?.customerInfo?.ageMonth;
        yearsMonthsdays.days = medexUser?.data?.appointmentDetails?.[0]?.customerInfo?.ageDay;
        yearsMonthsdays.dateOfBirth = moment(medexUser?.data?.appointmentDetails?.[0]?.customerInfo?.ahllDobInEpoch)?.format("DD/MM/YYYY");
        setEmail(() => medexUser?.data?.appointmentDetails?.[0]?.customerInfo?.email);
        setMobileNo(() => medexUser?.data?.appointmentDetails?.[0]?.customerInfo?.phone);
        calculateAge(formattedDate);
      }
      else {
        setAlertMessage(`No Record Found Against ${router?.query?.bookAppId}`);
        setAlertMessageStatus(true);

      }
    }
  }

  useEffect(() => {
    //booking from existing an appointment
    if (router?.query?.bookAppId) {
      getUserDetailsByBookAppId();
    }
  }, [router?.query?.bookAppId, router?.query?.userPhoneNumber])

  useEffect(() => {
    //booking from existing an User
    if (router?.query?.uhid) {
      setUHID(() => router?.query?.uhid);
      searchByUHIDData();
    } else {
      clearFields()
    }
    if (router?.query?.userPhoneNumber) {
      setMobileNo(() => router?.query?.userPhoneNumber)
    }
  }, [router?.query?.uhid, router?.query?.userPhoneNumber])

  useEffect(() => {
    if (getScopes?.length) {
      getConsultationRateCards();
    }
  }, [getScopes?.length, yearsMonthsdays]);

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
    // console.log("handleSelectDoctor", item)
    setLoading(() => true);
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
    setLoading(() => false);
  };

  const filterDoctor = async (e: any) => {
    e.preventDefault();
    setQuery(e.target.value);
    setSelectedDoctor(e.target.value);
    // console.log(e.target.value, "filterDoctor");

    let tempDoctorList = activeDoctorTariffPlan;

    const doctorFromIam = await ratecardService.getDoctorsFromRatecardByText(
      rateCardIdsForDoctors,
      e.target.value,
      Sku_Type?.CONSULTATION
    );
    setGetDocsFromSearch(() => doctorFromIam?.data?.ratecards?.sort((a: any, b: any) => a?.doctorTariffs?.doctorName?.localeCompare(b?.doctorTariffs?.doctorName)));
  };

  // console.log("Selected-----doctor", yearsMonthsdays, getDocsFromSearch, selectedDoctor);

  const handleDateChange = async (date: any) => {
    setLoading(() => true);
    setAvailableDocSlots(() => []);
    setSelectedSlots(() => null);
    setAvailableSlot(() => null);
    if (resourcedetails?.migratedInfo?.username) {
      getAvailableSlotsByDate(date, doctorId);
    }
    else {
      setAlertMessage("This doctor doesn't have an appointments yet.Please try another one.");
      setAlertMessageStatus(() => true);
      setLoading(() => false);
      return;
    }
  };

  const getAvailableSlotsByDate = async (date: any, doctorId: any) => {
    try {
      setAppointmentDateSelected(() => date);
      let getTokenForAppointment: any;
      if (!apiTokenForConsultation) {
        const appointmentSchldrPreference = getScopes?.filter(
          (AllScopes: any) =>
            AllScopes?.preferenceType === PREFERENCE_TYPES?.APPOINTMENT_SCHEDULER
        );
        if (appointmentSchldrPreference?.length === 0 || !appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentUserName || !appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentPassword || !appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentGrantType) {
          setAlertMessage("Please configure the appointment scheduler in admin module and try again once.");
          setAlertMessageStatus(() => true);
          setLoading(() => false);
          return;
        }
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
        // console.log(getTokenForAppointment, apiTokenForConsultation, moment(date)?.format('DD-MM-YYYY'), "getAvailableDoctorSlotsForDoctor");
        setApiTokenForConsultation(() => getTokenForAppointment?.data?.token?.access_token);
      }

      let objSchema = {
        hospitalId: hospitalId ? hospitalId : 3,
        doctorId: doctorId, //resourcedetails?.doctorId,
        specialityId: appSpecialityId, //getSelectedDoctorName?.specialityInfo?.specialityId,
        appointmentDate: moment(date)?.format('DD-MM-YYYY'),
        isAllSessions: true,
        authToken: getTokenForAppointment?.data?.token?.access_token ? getTokenForAppointment?.data?.token?.access_token : apiTokenForConsultation
      }

      let getAvailableDoctorSlotsForDoctor = await appointmentScheduler.getAvailableDoctorSlots(objSchema)
      setAvailableDocSlots(() => getAvailableDoctorSlotsForDoctor?.data?.slots?.doctorSlotsResponse)
      // console.log(getAvailableDoctorSlotsForDoctor?.data?.slots?.doctorSlotsResponse, getTokenForAppointment, "getAvailableDoctorSlotsForDoctor")
      setAppointmentToken(() => getAvailableDoctorSlotsForDoctor?.data?.slots?.appointmentToken);
      setLoading(() => false);
    } catch (error: any) {
      setAlertMessage(error?.message);
      setAlertMessageStatus(() => true);
      setLoading(() => false);
      return;
    }

  }


  const handleAvailableSlotChange = async (bookingSlot: any) => {
    setAvailableSlot(() => bookingSlot);
    setSelectedSlots(() => bookingSlot);
    // console.log(bookingSlot, "bookingSlotbookingSlot")
  };

  const closeModal = () => {
    setShowModel(false);
  }


  const clearFields = () => {
    yearsMonthsdays.years = null;
    yearsMonthsdays.months = null;
    yearsMonthsdays.days = null;
    yearsMonthsdays.dateOfBirth = '';
    setYearsMonthsdays({ ...yearsMonthsdays });
    setUHID("");
    setFName("");
    setMName("");
    setLName("");
    setTitle("");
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


  const validatonOfInputField = () => {
    if (title?.length === 0 || title?.length === 1) {
      setAlertMessageStatus(true);
      setAlertMessage("Enter your Title");
      return;
    } else if (userGender?.length === 0) {
      setAlertMessageStatus(true);
      setAlertMessage("Select your gender");
      return;
    } else if (firstName?.length === 0) {
      setAlertMessageStatus(true);
      setAlertMessage("Enter your first name");
      return;
    } else if (lastName?.length === 0) {
      setAlertMessageStatus(true);
      setAlertMessage("Enter your last name");
      return;
    } else if (babyfield && parentName?.length === 0) {
      setAlertMessageStatus(true);
      setAlertMessage("Enter your baby parent name");
      return;
    } else if (yearsMonthsdays?.dateOfBirth?.length === 0 || dateOfBirth?.length === 0) {
      setAlertMessageStatus(true);
      setAlertMessage("Enter your date of birth");
      return;
    } else if (email?.length === 0) {
      setAlertMessageStatus(true);
      setAlertMessage("Enter your email address");
      return;
    }
  }

  const handleSubmit = async () => {
    try {
      let dobInMilliseconds = 0;
      if (yearsMonthsdays?.dateOfBirth === undefined || yearsMonthsdays?.dateOfBirth === null || yearsMonthsdays?.dateOfBirth === '') {
        let objDOB: any = document.getElementById('dateInput');
        const [day, month, year] = objDOB?.value?.split('/').map(Number);
        const date = new Date(year, month - 1, day);
        dobInMilliseconds = date.getTime() / 1000;
      }
      if (yearsMonthsdays?.dateOfBirth) {
        const [day, month, year] = yearsMonthsdays?.dateOfBirth.split('/').map(Number);
        const date = new Date(year, month - 1, day);
        dobInMilliseconds = date.getTime() / 1000;
      }
      if (title && userGender && firstName && lastName && (yearsMonthsdays?.dateOfBirth !== '' || dateOfBirth) && email) {
        if (!availableSlot?.slotId) {
          setAlertMessageStatus(() => true);
          setAlertMessage('Please select slot before proceeding....!');
          return;
        }
        setLoading(() => true);
        setSubmitDisbale(() => true);

        const apiSchemaData = {
          facilityInfo: loggedInUser?.decodedTokenInfo?.facility,
          customerInfo: {
            appUserDisplayId: UHID,
            title: title,
            firstName: firstName,
            babyOf: parentName,
            middleName: middleName,
            lastName: lastName,
            age: yearsMonthsdays?.dateOfBirth,
            gender: userGender,
            dobInEpoch: dobInMilliseconds,// Date.parse(yearsMonthsdays?.dateOfBirth) / 1000 ?  Date.parse(yearsMonthsdays?.dateOfBirth) / 1000 : dateOfBirth,
            phone: mobileNo,
            email: email,
            uhid: UHID,
            fullName: utilService.getDisplayName(
              title,
              "",
              firstName,
              middleName,
              lastName,
              parentName
            ),
          },
          doctorInfo: {
            resourceId: resourcedetails?.resourceId,
            doctorDisplayId: resourcedetails?.resourceDisplayId,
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
        // console.log("apiSchemaDataapiSchemaDataapiSchemaData", apiSchemaData)

        let BookAppointment = await appointmentScheduler.createBookAnAppointment(apiSchemaData);
        if (BookAppointment?.data?.appointmentDetailsId) {
          // console.log("BookAppointmentBookAppointment", BookAppointment)
          clearFields();
          router.push({
            pathname: "/leads/dashboard",
            query: { bookAppointment: true }
          });
        }
        else {
          setSubmitDisbale(() => false);
          setAlertMessageStatus(() => true);
          setAlertMessage(() => BookAppointment?.data?.warningMessage);
        }
      } else {
        validatonOfInputField();
      }

      setLoading(() => false);
    } catch (error: any) {
      setAlertMessage(error?.message);
      setAlertMessageStatus(() => true);
      setLoading(() => false);
      return;
    }

  };

  const getResourceDetailsByResourceId = async (objResourceId: any) => {
    try {
      const doctorFromIam = await iamService.getSignature(objResourceId);
      // console.log(doctorFromIam?.data?.resource, getScopes, "doctorFromIam");
      setResourceDetails(() => doctorFromIam?.data?.resource);

      if (doctorFromIam?.data?.resource?.migratedInfo?.username) {
        let getTokenForAppointment: any;
        if (!apiTokenForConsultation) {
          const appointmentSchldrPreference = getScopes?.filter(
            (AllScopes: any) =>
              AllScopes?.preferenceType === PREFERENCE_TYPES?.APPOINTMENT_SCHEDULER
          );
          if (appointmentSchldrPreference?.length === 0 || !appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentUserName || !appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentPassword || !appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentGrantType) {
            setAlertMessage("Please configure the appointment scheduler in admin module and try again once.");
            setAlertMessageStatus(() => true);
            setLoading(() => false);
            return;
          }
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
          // console.log(getTokenForAppointment, apiTokenForConsultation, appointmentSchldrPreference, "getAvailableDoctorSlotsForDoctor");
          setApiTokenForConsultation(() => getTokenForAppointment?.data?.token?.access_token);
        }
        let objSchema = {
          hospitalId: hospitalId ? hospitalId : 3,
          doctoradbuthamRefId: doctorFromIam?.data?.resource?.migratedInfo?.username,
          authToken: getTokenForAppointment?.data?.token?.access_token ? getTokenForAppointment?.data?.token?.access_token : apiTokenForConsultation
        }

        let getAvailableDoctorSlotsForDoctor = await appointmentScheduler.GetAllDoctorDetails(objSchema);
        if (getAvailableDoctorSlotsForDoctor?.data?.doctors !== "No Data Found") {
          let objFilteredDoc = getAvailableDoctorSlotsForDoctor?.data?.doctors?.filter((objDoc: any) => objDoc?.doctoradbuthamRefId === doctorFromIam?.data?.resource?.migratedInfo?.username);
          setDoctorId(() => objFilteredDoc?.[0]?.doctorId);
          setAppSpecialityId(() => objFilteredDoc?.[0]?.specialityId)
          showModelHandler(objFilteredDoc?.length ? objFilteredDoc?.[0]?.doctorId : doctorFromIam?.data?.resource?.migratedInfo?.username);
        }
      } else {
        setDoctorId(() => 0);
        setAppSpecialityId(() => 0)
        setAlertMessage("This doctor doesn't have an appointments yet.Please try another one.");
        setAlertMessageStatus(() => true);
        return;
      }
    } catch (error: any) {
      setAlertMessage(error?.message);
      setAlertMessageStatus(() => true);
      setLoading(() => false);
      return;
    }
  }
  // console.log(selectedDoctor, query, selectedDoctorDetails, getSelectedDoctorName, resourcedetails, "selectedDoctorDetails")

  const getHospitalIdbyFacilityId = async () => {
    try {
      const appointmentSchldrPreference = getScopes?.filter(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.APPOINTMENT_SCHEDULER
      );

      if (appointmentSchldrPreference?.length === 0 || !appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentUserName || !appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentPassword || !appointmentSchldrPreference?.[0]?.preferenceInfo?.Appointmentconfig?.appointmentGrantType) {
        setAlertMessage("Please configure the appointment scheduler in admin module and try again once.");
        setAlertMessageStatus(() => true);
        setLoading(() => false);
        return;
      }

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
        // console.log(getTokenForAppointment, apiTokenForConsultation, loggedInUser?.decodedTokenInfo?.facility, "getAvailableDoctorSlotsForDoctor123456");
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
    } catch (error: any) {
      setAlertMessage(error?.message);
      setAlertMessageStatus(() => true);
      setLoading(() => false);
      return;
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

    setEmail(() => emailValidationText);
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
    try {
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
    } catch (error: any) {
      setAlertMessage(error?.message);
      setAlertMessageStatus(() => true);
      setLoading(() => false);
      return;
    }


  };

  function getDateDiffInMonths(date1: any, date2: any) {
    let monthsDiff: any;
    try {
      monthsDiff =
        (date2.getFullYear() - date1.getFullYear()) * 12 +
        (date2.getMonth() - date1.getMonth());
      if (date2.getDate() < date1.getDate()) {
        return monthsDiff - 1;
      }
      return monthsDiff;
    } catch (error: any) {
      setAlertMessage(error?.message);
      setAlertMessageStatus(() => true);
      setLoading(() => false);
      return;
    }

  }

  const getAge = (dob: any) => {
    try {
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
    } catch (error: any) {
      setAlertMessage(error?.message);
      setAlertMessageStatus(() => true);
      setLoading(() => false);
      return;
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
    if (e?.target?.value == "Mr." || e?.target?.value == "Master.") {
      apiSchemaData.gender = "Male";
      setGender("Male");
      setDisableGenderRadioButtons(true);
    }
    if (e?.target?.value == "Ms." || e?.target?.value == "Mrs.") {
      apiSchemaData.customerInfo.gender = "Female";
      setGender("Female");
      setDisableGenderRadioButtons(true);
    }
    if (e?.target?.value == "Mx.") {
      apiSchemaData.customerInfo.gender = "Other";
      setGender("Other");
      setDisableGenderRadioButtons(true);
    }
    if (e?.target?.value == "Dr." || e?.target?.value == "Baby.") {
      apiSchemaData.customerInfo.gender = ""
      setGender("");
      setDisableGenderRadioButtons(false);
      setInputDisabledGender(true);
    }
    if (e?.target?.value == "Baby.") {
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
    if (e?.target?.value == "Baby.") {
      setbabyfield(true);
      yearsMonthsdays.years = null;
      yearsMonthsdays.months = null;
      yearsMonthsdays.days = null;
      yearsMonthsdays.dateOfBirth = ''
      setYearsMonthsdays(() => yearsMonthsdays);
      return;
    } else {
      setbabyfield(false);
    }
  };

  const getPatientName = (e: any) => {
    const inputValue = e.target.value;
    if (e.target.validity.valid) {
      setFName(inputValue);
    } else {
      let tempSchemaData = { ...apiSchemaData };
      tempSchemaData.customerInfo.firstName = inputValue;
      setApiSchemaData(tempSchemaData);
    }
  };

  const getTitlName = (e: any) => {
    const inputValue = e.target.value;
    if (e.target.validity.valid) {
      setTitle(inputValue);
    } else {
      let tempSchemaData = { ...apiSchemaData };
      tempSchemaData.customerInfo.title = inputValue;
      setApiSchemaData(tempSchemaData);
    }
  };

  const getParentName = (e: any) => {
    const inputValue = e.target.value;
    if (e.target.validity.valid) {
      setParentName(inputValue);
    } else {
      let tempSchemaData = { ...apiSchemaData };
      tempSchemaData.customerInfo.firstName = inputValue;
      setApiSchemaData(tempSchemaData);
    }
  };


  const getMiddlename = (e: any) => {
    const inputValue = e.target.value;
    if (e.target.validity.valid) {
      setMName(inputValue);
    } else {
      let tempSchemaData = { ...apiSchemaData };
      tempSchemaData.customerInfo.middleName = e.target.value;
      setApiSchemaData(tempSchemaData);
    }
  };

  const getLastName = (e: any) => {
    const inputValue = e.target.value;
    if (e.target.validity.valid) {
      setLName(inputValue);
    } else {
      let tempSchemaData = { ...apiSchemaData };
      tempSchemaData.customerInfo.lastName = e.target.value;
      setApiSchemaData(tempSchemaData);
    }
  };

  const getEmailAddress = (e: any) => {
    const inputValue = e.target.value;
    if (e.target.validity.valid) {
      setEmail(inputValue);
    } else {
      let tempSchemaData = { ...apiSchemaData };
      tempSchemaData.customerInfo.email = inputValue;
      setApiSchemaData(tempSchemaData);
    }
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
    // console.log("fname9", selectedOption.value);
    setSelectedSalutions(selectedOption.value);
    setTitle(selectedOption.value);
    var objGender: any = document.getElementById('drpdwnGender');
    if (selectedOption.value === "Mr." || selectedOption.value == "Master.") {
      for (let i = 0; i < objGender.options.length; i++) {
        if (objGender.options[i].value === 'male') {
          break;
        }
      }
      setGender('male');
    }
    if (selectedOption.value == "Ms." || selectedOption.value == "Mrs.") {
      for (let i = 0; i < objGender.options.length; i++) {
        if (objGender.options[i].value === 'female') {
          break;
        }
      }
      setGender('female');
    }
    if (selectedOption.value == "Mx.") {
      for (let i = 0; i < objGender.options.length; i++) {
        if (objGender.options[i].value === 'mx') {
          break;
        }
      }
      setGender('other');
    }
    if (selectedOption.value == "Dr." || selectedOption.value == "Baby.") {
      objGender?.options[0];
      setGender(() => '');
    }
    if (selectedOption.value === "Baby.") {
      setbabyfield(true);
    } else {
      setbabyfield(false);
    }
  }
  // console.log("yearsMonthsdays?.dateOfBirth", yearsMonthsdays?.dateOfBirth)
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

  const inputField = document.getElementById("dateInput") as HTMLInputElement;

  inputField?.addEventListener("input", (event) => {
    try {
      const input = event.target as HTMLInputElement;
      const value = input.value.replace(/\D/g, ''); // Remove non-numeric characters
      const formattedDate = formatDateString(value); // Format the date string
      input.value = formattedDate;
    } catch (error: any) {
      setAlertMessage(error?.message);
      setAlertMessageStatus(() => true);
      setLoading(() => false);
      return '';
    }
  });

  function formatDateString(dateString: string): string {
    // Form the date string with slashes
    let formattedDate = "";

    if (!dateString) {
      yearsMonthsdays.years = null;
      yearsMonthsdays.months = null;
      yearsMonthsdays.days = null;
      yearsMonthsdays.dateOfBirth = '';
      setYearsMonthsdays({ ...yearsMonthsdays });
    }

    const day = dateString.slice(0, 2);
    const month = dateString.slice(2, 4);
    const year = dateString.slice(4, 8);


    if (day) formattedDate += day;
    if (month) formattedDate += "/" + month;
    if (year) formattedDate += "/" + year;

    if (formattedDate?.length === 10) {
      if (parseInt(day) > 31 || parseInt(day) === 0) {
        setAlertMessage("Please Enter Days Less Then or Equal To 31...!");
        setAlertMessageStatus(true);
        return "";
      }
      if (parseInt(month) > 12 || parseInt(month) === 0) {
        setAlertMessage("Please Enter Month Less Then or Equal To 12...!");
        setAlertMessageStatus(true);
        return "";
      }
      else if (parseInt(month) === 2 && parseInt(day) > 29) {
        setAlertMessage("Please Enter Days Less Then or Equal To 29...!");
        setAlertMessageStatus(true);
        return "";
      }

      let currentDateEpoch = moment(new Date()).endOf("day").unix();
      let dobEpoch = moment(month + "/" + day + "/" + year)?.endOf("day").unix();
      // console.log(dobEpoch, currentDateEpoch, formattedDate, "currentDateEpochcurrentDateEpoch");
      if (dobEpoch > currentDateEpoch) {
        setAlertMessage("Please Enter DOB Currectly...!");
        setAlertMessageStatus(true);
        yearsMonthsdays.years = null;
        yearsMonthsdays.months = null;
        yearsMonthsdays.days = null;
        yearsMonthsdays.dateOfBirth = '';
        setYearsMonthsdays({ ...yearsMonthsdays });
      } else {
        calculateAge(formattedDate);
        return formattedDate;
      }
    }
    return formattedDate;

  }

  function calculateAge(dateOfBirth: any) {
    try {

      if (dateOfBirth?.length < 10) {
        // alert('hot happend');
        return;
      }
      // console.log(dateOfBirth, dateOfBirth?.length, "dateOfBirth?.length")
      // Split the date string into day, month, and year components
      const [day, month, year] = dateOfBirth.split('/').map(Number);

      // Construct the Date object using the parsed components (month - 1 because months are zero-based in JavaScript Date)
      const dob = new Date(year, month - 1, day);
      const today = new Date();

      let years: any = today.getFullYear() - dob.getFullYear();
      let months: any = today.getMonth() - dob.getMonth();
      let days: any = today.getDate() - dob.getDate();

      const dropdown: any = document.getElementById("title");
      const options: any = dropdown?.options;
      let objTitle: any
      for (let i = 0; i < options?.length; i++) {
        if (options[i].selected) {
          objTitle = options[i].text;
          // console.log("Selected item:", options[i].text);
          break; // If you want to stop after finding the selected item
        }
      }
      if (objTitle === "Baby.") {
        if (years > 15 || (years >= 15 && (months > 0 || days > 0))) {
          setAlertMessage(`Please Enter Age Less then or equal to 15 Years for ${objTitle}`);
          setAlertMessageStatus(true);
          // calculateCommonAge(0, 0, -1);
          return;
        }
      } if ((months > 11 && objTitle !== "Baby.")) {
        setAlertMessage('Please Enter Months Less then 12');
        setAlertMessageStatus(true);
        return;
      }
      if ((months > 36 || (months >= 36 && (years > 0 || days > 0))) && objTitle === "Baby.") {
        setAlertMessage(`Please Enter Upto 15 Years or 36 Months or 90 Days for ${objTitle}`);
        setAlertMessageStatus(true);
        // calculateCommonAge(0, 0, 0);
        return;
      }
      if ((days > 90 || (days >= 90 && (years > 0 || months > 0))) && objTitle === "Baby.") {
        setAlertMessage(`Please Enter Upto 15 Years or 36 Months or 90 Days for ${objTitle}`);
        setAlertMessageStatus(true);
        // calculateCommonAge(0, 0, 0);
        return;
      }
      if (years > 0 && months > 11) {
        setAlertMessage('Please Enter Months Less then 12');
        setAlertMessageStatus(true);
        return;
      }
      if ((years > 0 || months > 0) && days > 31) {
        // calculateCommonAge(years, months, 0);
        setAlertMessage('Please Enter Days Less then or equal to 31');
        setAlertMessageStatus(true);
        return;
      }
      if (years > 125 || (years >= 125 && (months > 0 || days > 0))) {
        setAlertMessage('Please Enter Age Less then or equal to 125');
        setAlertMessageStatus(true);
        // calculateCommonAge(0, 0, 0);
        return;
      }

      // console.log(dateOfBirth, dob, months, days, "dateOfBirthdateOfBirth");
      // If the birth date for the current month has not been reached yet, subtract 1 year
      if (months < 0 || (months === 0 && today.getDate() < dob.getDate())) {
        years--;
        months += 12;
      }
      // If the birth date for the current day has not been reached yet, subtract 1 month
      if (days < 0) {
        months--;
        // Calculate the number of days in the previous month
        const prevMonth = new Date(today.getFullYear(), today.getMonth() - 1, 0);
        days += prevMonth.getDate();
      }
      yearsMonthsdays.years = years;
      yearsMonthsdays.months = months;
      yearsMonthsdays.days = days;
      yearsMonthsdays.dateOfBirth = dateOfBirth; //moment(dateOfBirth)?.format("DD/MM/YYYY");
      setYearsMonthsdays({ ...yearsMonthsdays });
      // return;
    } catch (error: any) {
      setAlertMessage(error?.message);
      setAlertMessageStatus(() => true);
      setLoading(() => false);
      return;
    }
  }
  // console.log(yearsMonthsdays, "yearsMonthsdaysyearsMonthsdaysyearsMonthsdays")

  function calculateDateOfBirth(years: any, months: any, days: any) {
    try {
      const dropdown: any = document.getElementById("title");
      const options = dropdown?.options;
      let objTitle: any
      for (let i = 0; i < options?.length; i++) {
        if (options[i].selected) {
          objTitle = options[i].text;
          // console.log("Selected item:", options[i].text);
          break; // If you want to stop after finding the selected item
        }
      }
      if (objTitle === "Baby.") {
        if (years > 15 || (years >= 15 && (months > 0 || days > 0))) {
          setAlertMessage(`Please Enter Age Less then or equal to 15 for ${objTitle}`);
          setAlertMessageStatus(true);
          // calculateCommonAge(years, 0, 0);
          return;
        }
      }

      if ((months > 11 && objTitle !== "Baby.")) {
        setAlertMessage('Please Enter Months Less then 12');
        setAlertMessageStatus(true);
        return;
      }
      if ((months > 36 || (months >= 36 && (years > 0 || days > 0))) && objTitle === "Baby.") {
        setAlertMessage(`Please Enter Upto 15 Years or 36 Months or 90 Days for ${objTitle}`);
        setAlertMessageStatus(true);
        // calculateCommonAge(years, 0, 0);
        return;
      }
      if ((days > 90 || (days >= 90 && (years > 0 || months > 0))) && objTitle === "Baby.") {
        setAlertMessage(`Please Enter Upto 15 Years or 36 Months or 90 Days for ${objTitle}`);
        setAlertMessageStatus(true);
        // calculateCommonAge(years, 0, 0);
        return;
      }
      if (years > 0 && months > 11) {
        setAlertMessage('Please Enter Months Less then 12');
        setAlertMessageStatus(true);
        return;
      }
      if ((years > 0 || months > 0) && days > 31) {
        // calculateCommonAge(years, months, 0);
        setAlertMessage('Please Enter Days Less then or equal to 31');
        setAlertMessageStatus(true);
        return;
      }
      if (years > 125 || (years >= 125 && (months > 0 || days > 0))) {
        setAlertMessage('Please Enter Age Less then or equal to 125');
        setAlertMessageStatus(true);
        // calculateCommonAge(years, 0, 0);
        return;
      }
      calculateCommonAge(years, months, days);
      return; // Return the date in YYYY-MM-DD format
    } catch (error: any) {
      setAlertMessage(error?.message);
      setAlertMessageStatus(() => true);
      setLoading(() => false);
      return;
    }

  }
  const calculateCommonAge = (years: any, months: any, days: any) => {

    const today = new Date();

    // Calculate the year, month, and day components of the date of birth
    const dobYear = today.getFullYear() - years;
    const dobMonth = today.getMonth() - months;
    const dobDay = today.getDate() - (days === null ? -1 : days);
    // console.log(years, months, days, "calculateCommonAge");
    // Create a new Date object with the calculated components
    const dob = new Date(dobYear, dobMonth, dobDay);
    // console.log(dob?.toISOString().split('T')[0], moment(dob?.toISOString().split('T')[0])?.format("DD/MM/YYYY"), "calculateDateOfBirth");

    yearsMonthsdays.years = years;
    yearsMonthsdays.months = months;
    yearsMonthsdays.days = days > 0 ? days : null;
    yearsMonthsdays.dateOfBirth = moment(dob?.toISOString().split('T')[0])?.format("DD/MM/YYYY");
    setYearsMonthsdays({ ...yearsMonthsdays });
    // setYearsMonthsdays(()=>({...yearsMonthsdays,dateOfBirth:moment(dob.toISOString().split('T')[0])?.format("DD/MM/YYYY")})) 
  }

  // console.log("getSelectedDoctorNamegetSelectedDoctorName", yearsMonthsdays, getSelectedDoctorName)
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
                <div className="space-y-6 md:col-span-3">

                  <div className="md:col-span-1">

                    <div className="grid grid-cols-9 gap-x-20 gap-y-6">
                      {
                        router?.query?.uhid ?
                          <>
                            <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                              <label
                                htmlFor="uhid"
                                className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                              >
                                UHID
                                <span className="text-red-700">*</span>
                              </label>
                              <input tabIndex={0}
                                type="text"
                                name="uhid"
                                id="uhid"
                                className=" block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm opacity-60 "
                                placeholder="Prism UHID"
                                value={UHID}
                                disabled
                              />

                            </div>
                          </> : null
                      }
                      <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <label
                          htmlFor="title"
                          className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                        >
                          Title
                          <span className="text-red-700">*</span>
                        </label>
                        <select
                          id="title" tabIndex={1}
                          value={title}
                          className="block w-full h-6 -mt-1 border-0 px-3 py-1 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          onChangeCapture={(e) => setGenderRadioButton(e)}
                          onInput={getTitlName}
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
                        <fieldset className="mt-2">
                          <div className="space-y-4 sm:flex sm:items-center sm:space-y-0 sm:space-x-10">
                            {genders?.map((gender: any) => (
                              <div key={gender} className="flex items-center">
                                <input
                                  id={gender} tabIndex={2}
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
                          <input
                            type="text" tabIndex={3}
                            name="babyOf"
                            value={parentName}
                            // pattern="^[a-zA-Z' ]*$"
                            pattern="^(?:[A-Za-z]+(?:[\s.']|$))*[A-Za-z]+$"
                            maxLength={50}
                            onChangeCapture={(e: any) => { BabyNameValidation(e), setBabyNameField(e?.target?.value) }}
                            onInput={getParentName}
                            id="babyOf"
                            className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                            placeholder="Baby's parent Name"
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
                      <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <label
                          htmlFor="firstName"
                          className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                        >
                          First Name <span className="text-red-700">*</span>
                        </label>
                        <input
                          type="text"
                          tabIndex={5}
                          name="firstName"
                          pattern="^(?:[A-Za-z]+(?:[\s.']|$))*[A-Za-z]+$"
                          maxLength={50}
                          onChangeCapture={FNameValidation}
                          onInput={getPatientName}
                          id="firstName"
                          value={firstName}
                          className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          placeholder="First Name"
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

                      <div className="relative h-8 rounded-md border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <label
                          htmlFor="middleName"
                          className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                        >
                          Middle Name
                        </label>
                        <input
                          type="text" tabIndex={6}
                          name="middleName"
                          pattern="^(?:[A-Za-z]+(?:[\s.']|$))*[A-Za-z]+$"
                          maxLength={50}
                          id="middleName"
                          value={middleName}
                          onChangeCapture={(e) => MNameValidation(e)}
                          onInput={(e) => getMiddlename(e)}

                          className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          placeholder="Middle Name"
                        // value={field?.value}
                        />
                        {
                          <div className="text-red-500 text-xs">
                            {mNameValidationMessage}
                          </div>
                        }
                      </div>
                      <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <label
                          htmlFor="lastName"
                          className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                        >
                          Last Name <span className="text-red-700">*</span>
                        </label>
                        <input
                          type="text" tabIndex={7}
                          pattern="^(?:[A-Za-z]+(?:[\s.']|$))*[A-Za-z]+$"
                          maxLength={50}
                          name="lastName"
                          id="lastName"
                          value={lastName}
                          className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          placeholder="Last Name"
                          onChangeCapture={(e) => LNameValidation(e)}
                          onInput={(e) => getLastName(e)}
                        />
                        {
                          <div className="text-red-500 text-xs">
                            {lNameValidationMessage}
                          </div>
                        }
                      </div>
                      {/* <div className="relative rounded-md border col-span-6 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <label
                          htmlFor="DateOfBirth"
                          className="block -mt-2 text-xs font-medium text-gray-900"
                        >
                          Date of Birth
                        </label>
                        <input
                          className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600"
                          type="text"
                          id="dateInput"
                          placeholder="DD/MM/YYYY"
                          maxLength={10}
                          pattern="\d{2}/\d{2}/\d{4}"
                          value={yearsMonthsdays?.dateOfBirth ?? moment(yearsMonthsdays?.dateOfBirth).format("DD/MM/YYYY")}
                        />

                          <input
                            className="relative h-8 px-3 py-2 shadow-sm focus-within:ring-indigo-600"
                            onClick={() => {
                              dateAuthentic();
                            }}
                            checked={isDateAuthentic}
                            type="checkbox"
                            id="dateAuthentic"
                          />
                          <label htmlFor="dateAuthentic" className="ml-2 text-sm text-gray-700">isAuthentic</label>
                    
                      </div> */}
                      <div className="relative col-span-6 space-y-6 md:col-span-3">
                        <div className="">
                          <label
                            htmlFor="DateOfBirth"
                            className="block -mt-2 text-xs font-medium text-gray-900"
                          >
                            Date Of Birth<span className="text-red-700">*</span>
                          </label>
                          <div className="flex space-x-4">
                            <input
                              className="flex-1 rounded-md h-8 border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600"
                              type="text"
                              id="dateInput"
                              placeholder="DD/MM/YYYY"
                              maxLength={10}
                              tabIndex={10}
                              pattern="\d{2}/\d{2}/\d{4}"
                              value={(yearsMonthsdays?.dateOfBirth) ?? moment(yearsMonthsdays?.dateOfBirth).format("DD/MM/YYYY")}
                            />
                            <div className="flex items-center">
                              <input
                                // className="h-8 px-3 py-2 shadow-sm focus-within:ring-indigo-600"
                                onClick={() => {
                                  dateAuthentic();
                                }}
                                checked={isDateAuthentic}
                                tabIndex={11}
                                type="checkbox"
                                id="dateAuthentic"
                              />
                              <label htmlFor="dateAuthentic" className="ml-2 text-sm text-gray-700">isAuthentic</label>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="relative col-span-6 h-8 sm:col-span-3 px-3 py-2 shadow-sm focus-within:ring-indigo-600">
                        <div className="grid grid-cols-3 gap-6">
                          <div className="flex -ml-3">
                            <div className="col-span-6 sm:col-span-6 w-40">
                              <label
                                htmlFor="age"
                                className="absolute -top-1 ml-4 pt-1 inline-block bg-white px-1 text-xs font-medium text-gray-900"
                              >
                                Years<span className="text-red-700">*</span>
                              </label>

                              <input
                                type="text" tabIndex={11}
                                name="ageYears"
                                maxLength={3}
                                placeholder="Age is years"
                                disabled={isDateAuthentic}
                                id="ageYears"
                                onChange={(e: any) => {
                                  calculateDateOfBirth(e.target.value, yearsMonthsdays?.months, yearsMonthsdays?.days)
                                }}
                                className="block w-24	pl-3 placeholder:text-xs ml-2 h-8 border-gray-300 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                value={yearsMonthsdays?.years === null ? "" : yearsMonthsdays?.years}
                              />

                            </div>
                            <div className="w-40 col-span-6 sm:col-span-6 w-30">
                              <label
                                htmlFor="age"
                                className="absolute -top-1 ml-4 pt-1 inline-block bg-white px-1 text-xs font-medium text-gray-900"
                              >
                                Months<span className="text-red-700">*</span>
                              </label>
                              <input
                                type="text" tabIndex={12}
                                placeholder="Age in Months"
                                name="ageMonth"
                                disabled={isDateAuthentic}
                                onChange={(e: any) => {
                                  calculateDateOfBirth(yearsMonthsdays?.years, e.target.value, yearsMonthsdays?.days)
                                }}
                                id="ageMonth"
                                className="block w-24	 placeholder:text-xs ml-2 border-gray-300 h-8 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                value={yearsMonthsdays?.months === null ? "" : yearsMonthsdays?.months}
                              />
                            </div>
                            <div className="w-40 col-span-6 sm:col-span-6 w-24">
                              <label
                                htmlFor="age"
                                className="absolute -top-1 ml-4 pt-1 inline-block bg-white px-1 text-xs font-medium text-gray-900"
                              >
                                Days<span className="text-red-700">*</span>
                              </label>
                              <input
                                type="text" tabIndex={13}
                                disabled={isDateAuthentic}
                                name="ageDay"
                                maxLength={2}
                                placeholder="Age in Days"
                                onChange={(e: any) => {
                                  calculateDateOfBirth(yearsMonthsdays?.years, yearsMonthsdays?.months, e.target.value)
                                }}
                                id="ageDay"
                                className="block w-24	pl-3 placeholder:text-xs ml-2 h-8 border-gray-300 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                value={yearsMonthsdays?.days === null ? "" : yearsMonthsdays?.days}
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <label
                          htmlFor="mobileNumber"
                          className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                        >
                          Mobile Number<span className="text-red-700">*</span>
                        </label>
                        <input
                          type="text" tabIndex={14}
                          maxLength={10}
                          required
                          pattern="[1-9]{1}[0-9]{9}"
                          name="mobileNumber"
                          disabled={disabled}

                          id="mobileNumber"
                          className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          placeholder="Mobile Number"
                          onChange={MobileNumberValidation}
                          value={mobileNo}
                        />
                      </div>

                      <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <label
                          htmlFor="email-address"
                          className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                        >
                          Email address<span className="text-red-700">*</span>
                        </label>
                        <input
                          type="text" tabIndex={15}
                          name="email"
                          id="email"
                          maxLength={75}
                          autoComplete="email"
                          placeholder="email"
                          value={email}
                          className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          onChangeCapture={(e) => emailValidation}
                          onInput={getEmailAddress}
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

                        {errors.email && errors.email.type === "required" && (
                          <p role="alert" className="text-red-500 text-xs pt-1">
                            Email Address is required
                          </p>
                        )}
                      </div>
                      <div >


                        <Combobox
                          className="w-96"
                          as="div"
                          value={query}
                          onChange={(item) => handleSelectDoctor(item)}
                        >
                          <div className="w-full relative mt-1 sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm border-gray-300 rounded-md">
                            <label
                              htmlFor="age"
                              className="absolute -top-1 ml-4 pt-1 inline-block bg-white px-1 text-xs font-medium text-gray-900"
                            >
                              Search Doctors<span className="text-red-700">*</span>
                            </label>
                            <Combobox.Input tabIndex={16}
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
                                                      {/* {console.log(items, "item-consultation")} */}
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
                  </div>
                </div>
              </div>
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
                                  {
                                    submitDisbale === false ? <div className="w-1/2 ml-16 w-80	h-80">
                                      <Calendar
                                        onChange={handleDateChange}
                                        calendarType="US"
                                        className="rounded-lg shadow-lg border-none"
                                        tileClassName={({ date, view }) =>
                                          view === 'month' && date.getDay() === 0 ? 'text-red-500' : ''
                                        }
                                        minDate={new Date()} // Disable past dates
                                      />
                                    </div> : null
                                  }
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
                                {submitDisbale === false ? <button
                                  type="button"
                                  className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                                  onClick={() => {
                                    setShowModel(false);
                                  }}
                                >
                                  Close
                                </button> : null}
                              </div>
                              <div className="p-2 m-2 mt-5 sm:mt-6">
                                {
                                  submitDisbale === false ? <button id="btnSubmit"
                                    type="button"
                                    className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                                    // onClick={handleSubmit}
                                    onClick={(e: any) => {
                                      ValidationFun();
                                      handleSubmit();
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
