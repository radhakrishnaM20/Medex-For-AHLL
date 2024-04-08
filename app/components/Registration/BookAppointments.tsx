import React, { useState, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { format, isSameDay, isSameMonth } from 'date-fns';
import { Combobox } from '@headlessui/react';
import appointmentScaduler from '../../services/appointmentScaduler.service';
import ratecardService from "../../services/ratecards.service";
import ordersService from "../../services/orders.service";
import { CheckIcon, SelectorIcon } from "@heroicons/react/solid";
import { PREFERENCE_TYPES } from "../../constants";
import { Sku_Type } from '../../models/MedexSku';
import { useAppSelector } from "../../redux/hooks";
import Select from 'react-select';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { Dialog, Transition } from "@headlessui/react";
import { Fragment } from "react";
import { Router, useRouter } from "next/router";
import loggedInUser from '../../redux/slices/loggedInUser';

import * as moment from 'moment';

function classNames(...classes: (string | boolean)[]) {
  return classes.filter(Boolean).join(" ");
}

const BookAppointments = () => {
  const router = useRouter();
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [salutionsTitles, setSalutionsTitles] = useState([]);
  const [selectedSalutions, setSelectedSalutions] = useState<any>();
  const [isBrowser, setIsBrowser] = useState(false);


  const [allDocsFromConsultation, setAllDocsFromConsultation] = useState([]);
  const [specialityName, setSpecialityName] = useState("");
  const [selectedDoctorDetails, setSelectedDoctorDetails] = useState<any>();
  const [query, setQuery] = useState("");
  const [visitData, setVisitData] = useState({});
  let getScopes: any = [];
  const [openSelectDoctorPopUp, setOpenSelectDoctorPopUp] = useState(false)
  const [rateCardIdsForDoctors, setRateCardIdsForDoctors] = useState();
  const [activeDoctorTariffPlan, setActiveDoctorTariffPlan] = useState([]);

  const [showModel, setShowModel] = useState(false);
  const [getAuthToken, setAuthToken] = useState<any>();

  const [searchQuery, setSearchQuery] = useState('');



  const [getDocsFromSearch, setGetDocsFromSearch] = useState([]);
  const [getSelectedDoctorName, setSelectedDoctorName] = useState<any>();

  const [firstName, setFName] = useState("");
  const [lastName, setLName] = useState("");
  const [middleName, setMName] = useState("");
  const [email, setEmail] = useState('');
  const [mobileNo, setMobileNo] = useState(router?.query?.userPhoneNumber);
  const [age, setAge] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState('');

  const [appointmentDateSelected, setAppointmentDateSelected] = useState('');
  const [availableSlot, setAvailableSlot] = useState('');
  getScopes = useAppSelector(
    (state: any) => state?.preferences
  );



  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  console.log("loggedInUserloggedInUser", loggedInUser)


  const apiSchemaData = {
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
    // rateCardInfo: RateCardInfo,
    appointmentDate: new Date(),
    appointmentSlot: '',
    slotId: 0,
    appointmentStatus: ''
  }

  const addDoctorDetails = (item: any, getDocsFromSearch: any) => {
    let bookingAppointmentTwice = false;


    item.rateCardId = getDocsFromSearch?.[0]?.doctorRateCardId;
    item.rateCardName = getDocsFromSearch?.[0]?.doctorRateCardName;
    allDocsFromConsultation?.map((doc: any) => {
      let objDocTariffs = doc?.doctorTariffs?.filter((docId: any) => docId?.doctorId === item?.doctorId);
      // doc?.doctorTariffs?.map((docId: any) => {
      if (objDocTariffs?.length > 0) {
        item.rateCardId = getDocsFromSearch?.doctorRateCardId;
        item.rateCardName = getDocsFromSearch?.doctorRateCardName;
        item.serviceType = doc?.serviceType;
        item.skuType = objDocTariffs?.[0]?.speciality
          ? objDocTariffs?.[0]?.speciality
          : objDocTariffs?.[0]?.specialityInfo?.specialityName;
      }
      // });
    });


    setSpecialityName(
      item?.speciality ? item?.speciality : item?.specialityInfo?.specialityName
    );

    setSelectedDoctorDetails({ ...item });
    setQuery('')
    checkVisitType(item); ``
    // setOpenSelectDoctorPopUp(true)
  };

  const checkVisitType = async (selectedDoc: any) => {
    const visitData = await ordersService.getVisitType(
      null,
      null,
      selectedDoc?.doctorId,
      selectedDoc?.numberOfReviewDays,
      selectedDoc?.numberOfReviewsAllowed
    );
    // alert(`${JSON.stringify(visitData?.data?.visitData)}`);
    setVisitData({ ...visitData?.data?.visitData });

  };

  const options = salutionsTitles?.map((title, idx) => ({
    value: title,
    label: title,
  }));

  const [errors, setErrors] = useState({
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

  const handleSubmitValidation = (e: any) => {
    e.preventDefault();
    if (validateForm()) {
      // Submit form data
    }
  };



  useEffect(() => {
    const fetchData = async () => {
      let body = {
        username: "onehub",
        password: "onehub@098",
        grantType: "client_credentials",
        fcmId: "",
        imeiNo: "",
        source: "",
        mobile: "",
        deviceInfo: ""
      };
      let authToken = await appointmentScaduler.createAppointmentToken(body);
      setAuthToken(authToken?.data?.token?.access_token)
      console.log(authToken?.data?.token?.access_token, "appointmentAuthorization");
    };

    // fetchData();
  }, [getScopes?.length]);


  const availableSlots = [];
  const timeSlots = ['9:00 am', '9:30 am', '10:00 am', '10:30 am', '11:00 am', '11:30 am', '12:00 pm', '12:30 pm', '1:00 pm', '1:30 pm', '2:00 pm', '2:30 pm', '3:00 pm', '3:30 pm', '4:00 pm', '4:30 pm'];

  for (let i = 0; i < timeSlots.length - 1; i++) {
    availableSlots.push(`${timeSlots[i]} - ${timeSlots[i + 1]}`);
  }

  const generateCalendar = (selectedDate: any) => {
    if (!selectedDate) {
      return [];
    }

    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();
    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);
    const startDay = firstDayOfMonth.getDay();
    const endDay = lastDayOfMonth.getDate();

    let date = 1;
    const calendar = [];
    for (let week = 0; week < 6; week++) {
      const days = [];
      for (let day = 0; day < 7; day++) {
        if (week === 0 && day < startDay) {
          days.push({});
        } else if (date > endDay) {
          days.push({});
        } else {
          const currentDate = new Date(year, month, date);
          days.push({ date: currentDate, day: currentDate.getDay() });
          date++;
        }
      }
      calendar.push(days);
      if (date > endDay) {
        break;
      }
    }

    return calendar;
  };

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
    console.log("scopesFromPreferencescopesFromPreferencescopesFromPreference", passingRateCards, getScopes)

    const doctorFromIam = await ratecardService.getDoctorsFromRatecardByText(
      passingRateCards,
      "",
      Sku_Type?.CONSULTATION
    );
    console.log(doctorFromIam, "doctorFromIamdoctorFromIamdoctorFromIam")
    setGetDocsFromSearch(doctorFromIam?.data?.ratecards?.sort((a: any, b: any) => a?.doctorTariffs?.doctorName?.localeCompare(b?.doctorTariffs?.doctorName)));
    // setGetDocsFromSearch(doctorFromIam?.data?.ratecards);
    setAllDocsFromConsultation(doctorFromIam?.data?.ratecards);

    setRateCardIdsForDoctors(passingRateCards);
  };

  const fNameHandler = (e: any) => {
    setFName(e.target.value);
  }


  const MNameHandler = (e: any) => {
    setMName(e.target.value);
  }

  const lNameHandler = (e: any) => {
    setLName(e.target.value);
  }

  const emailHandler = (e: any) => {
    setEmail(e.target.value);
  };

  const mobileNoHandler = (e: any) => {
    setMobileNo(e.target.value);
  };

  const ageHandler = (e: any) => {
    setAge(e.target.value);
  };

  const dateOfBirthHandler = (e: any) => {
    setDateOfBirth(e.target.value);
  };

  const genderHandler = (e: any) => {
    setGender(e.target.value);
  };


  const filterDoctor = async (e: any) => {
    e.preventDefault();
    setQuery(e.target.value);
    setSelectedDoctor(e.target.value);

    let tempDoctorList = activeDoctorTariffPlan;

    const doctorFromIam = await ratecardService.getDoctorsFromRatecardByText(
      rateCardIdsForDoctors,
      e.target.value
    );

    setGetDocsFromSearch(doctorFromIam?.data?.ratecards?.sort((a: any, b: any) => a?.doctorTariffs?.doctorName?.localeCompare(b?.doctorTariffs?.doctorName)));
    // setGetDocsFromSearch(doctorFromIam?.data?.ratecards);
  };

  console.log("Selected-----doctor", selectedDoctor)
  const handleDateChange = (date: any) => {
    setAppointmentDateSelected(date)
  };


  const handleAvailableSlotChange = (date: any) => {
    setAvailableSlot(date)
  };

  const closeModal = () => {
    setShowModel(false);
  }


  const clearFields = () => {
    // setSelectedSalutions({});
    setFName("");
    setMName("");
    setLName("");
    setGender("");
    setDateOfBirth("");
    setAge("");
    setEmail("");
    setMobileNo("");
    setQuery("");
    setGetDocsFromSearch([]);
    setShowModel(false);
    setSelectedDoctor("");
    // setSelectedDate(null);
  };

  const handleSubmit = async () => {

    const apiSchemaData = {
      facilityInfo: loggedInUser?.decodedTokenInfo?.facility,
      customerInfo: {
        appUserDisplayId: '',
        title: selectedSalutions,
        firstName: firstName,
        middleName: middleName,
        lastName: lastName,
        age: age,
        gender : gender,
        dobInEpoch: Math.floor(new Date(dateOfBirth).getTime() / 1000),
        phone: mobileNo,
        email: email,
        uhid: ''
      },
      doctorInfo: {
        doctorId: selectedDoctorDetails?.doctorId,
        doctorName: selectedDoctorDetails?.doctorName,
        specialityInfo: selectedDoctorDetails?.specialityInfo
      },
      rateCardInfo: {
        rateCardId: selectedDoctorDetails?.rateCardId,
        rateCardName: selectedDoctorDetails?.rateCardName
      },
      appointmentDate: appointmentDateSelected,
      appointmentSlot: availableSlot,
      appointmentStatus: "Booked"
    }

    let BookAppointment = await appointmentScaduler.createBookAnAppointment(apiSchemaData);
    console.log("BookAppointmentBookAppointment", BookAppointment)
    clearFields();
    router.push({
      pathname: "/leads/dashboard"
    });
  };




  const handleSlotSelection = (slot: any) => {

  };

  const handleSelectDoctor = (item: any) => {
    console.log("handleSelectDoctor", item)
    setSelectedDoctorName(item);
    addDoctorDetails(item, getDocsFromSearch);
    setQuery(item.doctorName);
  };

  console.log(selectedDoctor, query, selectedDoctorDetails, "selectedDoctorDetails")

  useEffect(() => {
    getSalutationsFromPreference()
    getAvailableDoctorSlots();
    getConsultationRateCards();

  }, [query, selectedDoctor])

  const showModelHandler = () => {
    setShowModel(true);
  }

  const getAvailableDoctorSlots = async () => {
    let body = {
      "hospitalId": 3,
      "doctorId": 27,
      "specialityId": 7,
      "appointmentDate": "27-03-2024",
      "isAllSessions": true
    }
    let getAvailableDoctorSlotsForDoctor = await appointmentScaduler.getAvailableDoctorSlots(body)
    console.log(getAvailableDoctorSlotsForDoctor, "getAvailableDoctorSlotsForDoctor")
  }



  const salutationHandler = (selectedOption: any) => {
    console.log(selectedOption, "Selected Option")
    setSelectedSalutions(selectedOption.value);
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
    <div className="py-4 pb-4 pt-3 ml-2">
      <div>
        <h1 className="py-4 pb-4 pt-3 bg-surface mt-5 text-bold text-center">
          Book Appointment
        </h1>
        <form onSubmit={handleSubmit}>
          <div className="w-full ml-5 mt-5">
            <div className="grid grid-cols-4 gap-4">
              <div className="mb-3">
                <label className="block mb-2 text-sm font-medium text-gray-600" htmlFor="title">
                  Title
                </label>
                <Select
                  id="title"
                  value={{ value: selectedSalutions, label: selectedSalutions }}
                  onChange={salutationHandler}
                  options={options}
                  isSearchable={false}
                />
              </div>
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
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  id="gender"
                  name="gender"
                  aria-label="Gender"
                  value={gender}
                  onChange={genderHandler}
                  required
                >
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
                <input
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  type="date"
                  id="dob"
                  name="dob"
                  aria-label="Date of Birth"
                  value={dateOfBirth}
                  onChange={dateOfBirthHandler}
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block mb-2 text-sm font-medium text-gray-600" htmlFor="age">
                  Age
                </label>
                <input
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  type="number"
                  id="age"
                  name="age"
                  aria-label="Age"
                  placeholder="Enter your age"
                  value={age}
                  onChange={ageHandler}
                  required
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
                        setQuery(e.target.value);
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
                                  value={item}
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
                                          <CheckIcon
                                            className="h-5 w-5"
                                            aria-hidden="true"
                                          />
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
            {getSelectedDoctorName && (
              <button
                className="w-full px-4 py-2 text-white bg-blue-500 rounded-md hover:bg-blue-600 focus:outline-none focus:bg-blue-600"
                type="button"
                onClick={showModelHandler}
              >
                Select Date and Time
              </button>
            )}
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
                              <p className='m-5 text-2xl text-center mb-16'>{query}</p>
                            </div>
                            {selectedDoctor && (
                              <div className="flex flex-row">
                                <div className="w-1/2 ml-16 w-80	h-80">
                                  <Calendar
                                    onChange={handleDateChange}
                                    value={appointmentDateSelected}
                                    calendarType="US"
                                    className="rounded-lg shadow-lg border-none"
                                    //  calendarClassName="bg-white p-4"
                                    tileClassName={({ date, view }) =>
                                      view === 'month' && date.getDay() === 0 ? 'text-red-500' : ''
                                    }
                                    minDate={new Date()} // Disable past dates
                                  />
                                </div>
                                <div className="w-1/2 ml-4">
                                  {availableSlots.map((slot, index) => (
                                    <button
                                      key={index}
                                      className="bg-blue-500 text-white rounded px-2 py-1 mt-2 mr-5"
                                      onClick={() => handleAvailableSlotChange(slot)}
                                    >
                                      {slot}
                                    </button>
                                  ))}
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
                              <button
                                type="button"
                                className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                                onClick={handleSubmit}
                              // disabled={valueTransferItem?.length > 0 ? true:false }
                              >
                                Submit
                              </button>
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

  );
};

export default BookAppointments;
