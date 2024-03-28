/* eslint-disable react/no-unknown-property */
/* eslint-disable react/no-unescaped-entities */
//@ts-noCheck
import { useEffect, useState } from "react";
import { useRef, useCallback } from "react";
import Webcam from "react-webcam";
import moment2 from "moment-timezone";
import { useForm, Controller } from "react-hook-form";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import { useRouter } from "next/router";
import moment, { utc } from "moment";
import Router from "next/router";
import { dateNewr, dateNewc, dateNew } from "../Billing/ReUsableFunctions";
import DailogBox from "./DailogBox";
import "react-datepicker/dist/react-datepicker.css";
import AlertMesseages from "../Billing/AlertMesseages";
import { useAppSelector } from "../../redux/hooks";
import usersService from "../../services/users.service";
import sponsorsService from "../../services/sponsors.service";
import { Combobox } from "@headlessui/react";
import { MedexRegistrationStatus } from "../../models/MedexOrder";
import Handlebars from "handlebars";
import ordersService from "../../services/orders.service";
import "react-datepicker/dist/react-datepicker.css";
import utilService from "../Utility/util_service";
import "antd/dist/antd.css";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import SelectedDoctotVisitDetailPopUp from "../Billing/SelectedDoctorVisitDetailPopUp";

import ratecardService from "../../services/ratecards.service";

const BookAppointments = ({ apiSchemaData, setApiSchemaData }: any) => {
    const router = useRouter();
    const {
        handleSubmit,
        control,
        getValues,
        reset,
        formState: { errors },
    } = useForm();
    const [prismUHID, setPrismUHID] = useState<any>("");
    const [editStatus] = useState(router.query?.editStatus);
    const [query, setQuery] = useState("");
    const [selectedDoctorDetails, setSelectedDoctorDetails] = useState<any>();
    const [consultationData, setConsultationData] = useState({});
    const [rateCardIdsForDoctors, setRateCardIdsForDoctors] = useState();

  const [allDocsFromConsultation, setAllDocsFromConsultation] = useState([]);
    const [schemaData, setSchemaData] = useState<any>({});
    const [userGender, setGender] = useState("");
    const [babyField, setBabyField] = useState<any>(false);
    const [dobValidation, setDobValidation] = useState(false);
    const [activeDoctorTariffPlan, setActiveDoctorTariffPlan] = useState([]);

    const [disabled, setDisabled] = useState(
        router?.query?.prismUHId ? true : false
    );
    const [phoneNumber, setPhoneNumber] = useState(
        router?.query?.userPhoneNumber
    );
    const [getDocsFromSearch, setGetDocsFromSearch] = useState([]);
    const [titleDataValue, setTitleDatavalue] = useState("");
    const [open, setOpen] = useState(false);
    const [medexUID, setMedexUID] = useState();
    const [scrollY, setScrollY] = useState(0);
    const [route, setRoute] = useState("");
    const [selectedDoctor, setSelectedDoctor] = useState("");
    const [specialityName, setSpecialityName] = useState("");
    const [openSelectDoctorPopUp, setOpenSelectDoctorPopUp] = useState(false)

    const [alertMessage, setAlertMessage] = useState("");
    const [alertMessageStatus, setAlertMessageStatus] = useState(false);
    const [isDateAuthentic, setIsDateAuthentic] = useState(false);
    const preferencesList = useAppSelector((state: any) => state?.preferences);

    let getScopes: any = [];

    getScopes = useAppSelector((state: any) => state?.preferences);
    const [salutionsTitles, setSalutionsTitles] = useState([]);
    const [ageDay, setAgeDay] = useState<any>();
    const [ageMonth, setAgeMonth] = useState<any>();
    const [ageYear, setAgeYear] = useState<any>();
    const [fNameValidationMessage, setFNameValidationMessage] = useState();
    const [mNameValidationMessage, setMNameValidationMessage] = useState();
    const [lNameValidationMessage, setLNameValidationMessage] = useState();
    const [babyNameValidation, setBabyNameValidation] = useState();
    const [newDateSelected, setNewDateSelected] = useState(false);
    const [isComingFromEditAsBaby, setIsComingFromEditAsBaby] = useState(false);
    const { authToken }: any = useRouter().query;

    let schemaEmployerInfo;


    let dateValue: any = moment(new Date())?.format("DD/MM/YYYY");
    var birthDate: any;


    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );
    function classNames(...classes: (string | boolean)[]) {
        return classes.filter(Boolean).join(" ");
    }
    const postApiCallForRegistration = async (schemaPassing: any) => {
        const addUser = await usersService.addUser(schemaPassing);
        const medexUID = addUser?.medexUID;

        if (router?.query?.medexUID) {
            const patient = await usersService.getMedexUser(router?.query?.medexUID);
            let parentMedexID = patient?.medexUID;
            const memberExist = iamService.getFamilyTags(medexUID);

            if (patient?.medexUID != medexUID) {
                const memberExist = await iamService.getFamilyTags(patient?.medexUID);
                if (memberExist?.data?.familyTag === null) {
                    const familyTag = [];
                    const addFamilyMember = {
                        medexUID: medexUID,
                        appUserDisplayId: schemaPassing?.appUserDisplayId,
                        fullName: utilService.getDisplayName(
                            schemaPassing?.appUserInfo?.title,
                            "",
                            schemaPassing?.appUserInfo?.firstName,
                            schemaPassing?.appUserInfo?.middleName,
                            schemaPassing?.appUserInfo?.lastName,
                            schemaPassing?.appUserInfo.babyOf
                        ),
                        relation: router?.query?.relation,
                    };
                    familyTag.push(addFamilyMember);
                    let familySchema = {
                        medexUID: patient?.medexUID,
                        appUserDisplayId: patient?.appUserDisplayId,
                        fullName: utilService.getDisplayName(
                            patient?.appUserInfo?.title,
                            "",
                            patient?.appUserInfo?.firstName,
                            patient?.appUserInfo?.middleName,
                            patient?.appUserInfo?.lastName,
                            patient?.appUserInfo.babyOf
                        ),
                        family: familyTag,
                    };
                    const objfamily = await iamService.postFamilyTags({
                        ...familySchema,
                    });
                } else {
                    const familyTag = [...memberExist?.data?.familyTag?.family];
                    const addFamilyMember = {
                        medexUID: medexUID,
                        appUserDisplayId: schemaPassing?.appUserDisplayId,
                        fullName: utilService.getDisplayName(
                            schemaPassing?.appUserInfo?.title,
                            "",
                            schemaPassing?.appUserInfo?.firstName,
                            schemaPassing?.appUserInfo?.middleName,
                            schemaPassing?.appUserInfo?.lastName,
                            schemaPassing?.appUserInfo.babyOf
                        ),
                        relation: router?.query?.relation,
                    };
                    familyTag.push(addFamilyMember);
                    let familySchema = {
                        medexUID: patient?.medexUID,
                        appUserDisplayId: patient?.appUserDisplayId,
                        fullName: utilService.getDisplayName(
                            patient?.appUserInfo?.title,
                            "",
                            patient?.appUserInfo?.firstName,
                            patient?.appUserInfo?.middleName,
                            patient?.appUserInfo?.lastName,
                            patient?.appUserInfo.babyOf
                        ),
                        family: familyTag,
                    };
                    const objfamily = await iamService.postFamilyTags({
                        ...familySchema,
                    });
                }
                Router.push(`/customer/${patient?.medexUID}`);
            } else {
                setAlertMessage("You cannot tag yourself");
                setAlertMessageStatus(true);
            }
        }
        if (router?.query?.userPhoneNumber) {
            sendEmail(schemaPassing?.appUserInfo?.communication.emailId, medexUID);
        }
        // communicationService.sendSMS(smsSchema);
        setMedexUID(medexUID);
        settingRoutesAfterRegistration(medexUID);
    };

    const filterDoctor = async (e: any) => {
        e.preventDefault();
        setSelectedDoctor(e.target.value);
        let tempDoctorList = activeDoctorTariffPlan;
    
        const doctorFromIam = await ratecardService.getDoctorsFromRatecardByText(
          rateCardIdsForDoctors,
          e.target.value
        );
    
        setGetDocsFromSearch(doctorFromIam?.data?.ratecards?.sort((a: any, b: any) => a?.doctorTariffs?.doctorName?.localeCompare(b?.doctorTariffs?.doctorName)));
        // setGetDocsFromSearch(doctorFromIam?.data?.ratecards);
      };
    const addDoctorDetails = (item: any, getDocsFromSearch: any) => {
        let bookingAppointmentTwice = false;
        // tableItemData?.map((tableItem: any) => {
        //     if (tableItem.itemId === item?.doctorId && tableItem?.careProviderInfo?.specialityInfo?.specialityId === item?.specialityInfo?.specialityId) {
        //         bookingAppointmentTwice = true
        //     }
        // });

        if (bookingAppointmentTwice) {
            setQuery('')
            setAlertMessage('cannot book same appointment twice with same doctor')
            setAlertMessageStatus(true)
            return;
        }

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
    };



    const settingRoutesAfterRegistration = (medexUID: any) => {
        if (router?.query?.prismUHId) {
            setTitleDatavalue("Updated Successfully");
            setOpen(true);
            setRoute(`/customer/${medexUID}`);
            setLoading(false);
        } else {
            setTitleDatavalue("Created Successfully");
            setOpen(true);
            setRoute(`/customer/${medexUID}`);
            setLoading(false);
        }
    };

    const convertEpochToDob = (epochValue: number) => {
        return moment.unix(epochValue).format("DD/MM/YYYY");
    };
    const itemInfoEndRef = useRef<any>(null);


    const onSubmit = async (e: any) => {
        const dateString = generalDetails?.dob;
        const formatString = "DD/MM/YYYY";
        const timestamp = moment.utc(dateString, formatString).valueOf() / 1000;

        let uhidForUser = prismUHID;

        let fdeFeedback = [];
        let consentFormUrl = [];
        if (!validateIdentificationNumber) {
            setAlertMessage("Identification number is not valid");
            setAlertMessageStatus(true);
            return;
        }
        if (!validateEmail) {
            setAlertMessage("Invalid Email format");
            setAlertMessageStatus(true);
            return;
        }
        if (e.title === "Baby" || e.title === "Dr") {
            if (
                userGender === undefined ||
                userGender === "" ||
                userGender === null
            ) {
                setAlertMessage("Please select the Gender");
                setAlertMessageStatus(true);
                return;
            }
        }

        if (
            !(e.dobInEpoch ? e.dobInEpoch : generalDetails?.dobInEpoch) ||
            !(ageYear || ageMonth || ageDay)
        ) {
            setDobValidation(true);
            setAlertMessage("Please select the date of birth");
            setAlertMessageStatus(true);
            return;
        }


        if (router?.query?.prismUHId) {
            registrationInfo.registrationFeeStatus =
                schemaData?.registrationInfo?.registrationFeeStatus;
            if (router?.query?.comingFromPrism) {
                registrationInfo.registrationFeeStatus =
                    MedexRegistrationStatus.NOT_REQUIRED;
                (registrationInfo.registrationFeeRequired = false),
                    (registrationInfo.registrationFee = 0);
            }
        }
        if (router?.query?.userPhoneNumber) {
            if (getScopes?.length > 0) {
                const scopesFromPreference = getScopes?.filter(
                    (AllScopes: any) =>
                        AllScopes?.preferenceType === PREFERENCE_TYPES?.PREFIXES
                );
                const objUHIDPrefix =
                    scopesFromPreference?.[0]?.preferenceInfo?.uhidConfig
                        ?.sequenceType === "UHID";
                if (objUHIDPrefix === false) {
                    setAlertMessageStatus(true);
                    setAlertMessage(
                        "Please Configure Prism Prefix AT Facility Creation "
                    );
                    return;
                }
            }
            uhidForUser = await generateUhidOnSubmit();

            if (
                uhidForUser === "Please Configure Prism Prefix AT Facility Creation"
            ) {
                setAlertMessage("Please Configure Prism Prefix AT Facility Creation");
                setAlertMessageStatus(true);
                return;
            }
        }
        if (schemaEmployerInfo?.employerId) {
            registrationInfo.registrationFeeStatus =
                MedexRegistrationStatus.NOT_REQUIRED;
        }

        if (schemaData?.appUserInfo?.fdeFeedback) {
            fdeFeedback = schemaData.appUserInfo.fdeFeedback;
        }
        if (schemaData?.appUserInfo?.consentFormUrl) {
            consentFormUrl = schemaData.appUserInfo.consentFormUrl;
        }

        const schemaPassing: any = {
            uhid: uhidForUser,
            appUserDisplayId: uhidForUser,
        };
        if (schemaData?.appId) {
            schemaPassing["appId"] = schemaData?.appId;
            schemaPassing["appUserId"] = schemaData?.appUserId;
        }

        if (schemaData?.medexUID) {
            schemaPassing["medexUID"] = schemaData?.medexUID;
        }
        // if(schemaData)
        //post api call
        setLoading(true);
        postApiCallForRegistration(schemaPassing);
    };

    const [generalDetails, setGeneralDetails] = useState<any>({
        title: "",
        mobileNumber: phoneNumber,
        firstName: "",
        lastName: "",
        middleName: "",
        babyOf: "",
        age: ageYear,
        dobInEpoch: "",
        ahllDobInEpoch: "",
        gender: "",
        dob: "",
    });
    const genders = ["male", "female", "other"];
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

    useEffect(() => {
        setSelectedDoctorDetails("");
        getConsultationRateCards();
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


        const doctorFromIam = await ratecardService.getDoctorsFromRatecardByText(
            passingRateCards,
            "",
            consultationData?.sku
                ? consultationData?.sku?.serviceType
                : consultationData?.itemInfo?.serviceType
        );
        setGetDocsFromSearch(doctorFromIam?.data?.ratecards?.sort((a: any, b: any) => a?.doctorTariffs?.doctorName?.localeCompare(b?.doctorTariffs?.doctorName)));
        // setGetDocsFromSearch(doctorFromIam?.data?.ratecards);
        setAllDocsFromConsultation(doctorFromIam?.data?.ratecards);

        setRateCardIdsForDoctors(passingRateCards);
    };

    useEffect(() => {
        (async () => {
            getSalutationsFromPreference();

            if (getScopes?.length > 0) {
                const scopesFromPreference = getScopes?.filter(
                    (AllScopes: any) =>
                        AllScopes?.preferenceType === PREFERENCE_TYPES?.PREFIXES
                );
                const objUHIDPrefix =
                    scopesFromPreference?.[0]?.preferenceInfo?.uhidConfig
                        ?.sequenceType === "UHID";
                // setPrsimPreference(objUHIDPrefix);
                if (objUHIDPrefix === false) {
                    setAlertMessageStatus(true);
                    setAlertMessage(
                        "Please Configure Prism Prefix AT Facility Creation "
                    );
                    return;
                }
            }

            if (router?.query?.registrationType === "capAppointment") {
                getDetailsByUhid();
            }

            if (router.query?.prismUHId) {
                getDetailsByUhid(router.query?.prismUHId);
                setRoute(`/customer/${medexUID}`);
            } else {
                if (schemaData?.appUserInfo?.firstName?.length) {
                    window.location.reload();
                }
            }


            // getFormData();
        })();
    }, [router, router?.query?.prismUHId, getScopes?.length, preferencesList]);

    useEffect(() => {
        const handleScroll = () => {
            setScrollY(window.scrollY);
        };
        handleScroll();
        window.addEventListener("scroll", handleScroll);
        return () => {
            window.removeEventListener("scroll", handleScroll);
        };
    }, []);

    const getDetailsByUhid = async (uhid: any) => {
        let patient: any;

        if (router?.query?.prismUHId) {
            patient = await usersService.getUserByUHID(uhid);
        } else {
            let tempCapAppointmentData = await ordersService.getCapAppointmentByAppointmentId(router?.query?.capID, authToken);
            const date_ofBirth = moment.unix(tempCapAppointmentData?.data?.capOrder?.customerInfo?.dobInEpoch).format('DD/MM/YYYY');

            let parts = tempCapAppointmentData?.data?.capOrder?.customerInfo?.fullName.split(" ");
            let FirstName = parts[0];
            let LastName = parts.slice(1).join(" ");

            patient = {
                appUserInfo: {
                    firstName: FirstName,
                    // middleName: tempPatient[0]?.middleName,
                    lastName: LastName,
                    mobileNumber: tempCapAppointmentData?.data?.capOrder?.customerInfo?.phone,
                    dob: date_ofBirth,
                    gender: tempCapAppointmentData?.data?.capOrder?.customerInfo?.gender,
                    dobInEpoch: tempCapAppointmentData?.data?.capOrder?.customerInfo?.dobInEpoch,
                    ahllDobInEpoch: tempCapAppointmentData?.data?.capOrder?.customerInfo?.dobInEpoch,
                    communication: {
                        emailId: tempCapAppointmentData?.data?.capOrder?.customerInfo?.email,
                        isEmailVerified: false,
                    },
                },
                employerInfo: {
                    employeeId: tempCapAppointmentData?.data?.capOrder?.employerInfo?.employeeId,
                    employerId: tempCapAppointmentData?.data?.capOrder?.employerInfo?.employerId,
                    employerName: tempCapAppointmentData?.data?.capOrder?.employerInfo?.employerName
                }
            };


            let dob = dateNew(patient?.appUserInfo?.dobInEpoch);
            dobInEpochToAge(dob);
            setInputValueForEmpId(patient?.employerInfo?.employeeId);
            setSelectedSponsor(patient?.employerInfo?.employerName);
            let tempSchemaData = { ...patient };
            if (patient?.appUserInfo?.dobInEpoch) {
                let epochInDob = convertEpochToDob(patient?.appUserInfo?.dobInEpoch);
                tempSchemaData.appUserInfo.dob = epochInDob;
            }
            setSchemaData({ ...tempSchemaData });

            employerNameId.name = patient?.employerInfo?.employerName;
            employerNameId.id = patient?.employerInfo?.employerId;

            setSearchKey(patient?.employerInfo?.employerName);

            setGeneralDetails({
                ...generalDetails,
                dob: date_ofBirth,
                dobInEpoch: patient?.appUserInfo?.dobInEpoch,
                ahllDobInEpoch: patient?.appUserInfo?.dobInEpoch,
            });

            reset({
                firstName:
                    router?.query?.registrationType === "capAppointment" ? patient?.appUserInfo?.firstName : null,
                lastName:
                    router?.query?.registrationType === "capAppointment" ? patient?.appUserInfo?.lastName : null,
                gender: router?.query?.registrationType === "capAppointment" ? patient?.appUserInfo?.gender : null,
                dobInEpoch:
                    router?.query?.registrationType === "capAppointment"
                        ? patient?.appUserInfo?.ahllDobInEpoch
                            ? patient?.appUserInfo?.ahllDobInEpoch
                            : patient?.appUserInfo?.dobInEpoch
                        : null,
                ahllDobInEpoch:
                    router?.query?.registrationType === "capAppointment"
                        ? patient?.appUserInfo?.ahllDobInEpoch
                        : null,
            });

        }
        setGender(patient?.appUserInfo?.gender)
        console.log(patient, "patient")

        if (!patient) {
            let tempPatient = await usersService.searchUserByUhid(uhid);
            let tempDate = moment(tempPatient[0].dob, "ddd MMM DD HH:mm:ss z YYYY");
            const formattedDate = tempDate.format("DD/MM/YYYY");
            const myDate = moment2.tz(
                tempPatient[0].dob,
                "ddd MMM DD HH:mm:ss z YYYY",
                "Asia/Kolkata"
            );

            const epochTimestamp = myDate.unix();
            if (tempPatient?.[0]) {
                patient = {
                    appUserInfo: {
                        firstName: tempPatient[0]?.firstName,
                        middleName: tempPatient[0]?.middleName,
                        lastName: tempPatient[0]?.lastName,
                        mobileNumber: tempPatient[0]?.mobileNumber,
                        dob: formattedDate,
                        dobInEpoch: epochTimestamp,
                        ahllDobInEpoch: epochTimestamp,
                    },
                };
            }
            setGender(tempPatient?.[0]?.gender);
        }
        setPrismUHID(uhid);
        setSchemaData(patient);

        if (patient?.appUserInfo?.title == "Baby") {
            setIsComingFromEditAsBaby(true);
        }
        if (
            patient?.appUserInfo?.title == "Mr" ||
            patient?.appUserInfo?.title == "Master"
        ) {
            generalDetails.gender = "Male";
            setGender("Male");
            setIsComingFromEditAsBaby(true);
        }
        if (
            patient?.appUserInfo?.title == "Ms" ||
            patient?.appUserInfo?.title == "Mrs"
        ) {
            generalDetails.gender = "Female";
            setGender("Female");
            setIsComingFromEditAsBaby(true);
        }
        if (patient?.appUserInfo?.title == "Mx") {
            generalDetails.gender == "Other";
            setGender("Other");
        }
        if (
            patient?.appUserInfo?.identificationDetails?.addressProof ==
            "No ID Proof Available"
        ) {
            setShowIdentificationNumber(true);
        } else {
            setShowIdentificationNumber(false);
        }

        if (router?.query?.comingFromPrism) {
            setShowIdentificationNumber(true);
        }

        getRegisteredData(patient);
    };

    const generateUhidOnSubmit = async () => {
        let tempUhid;

        await ordersService
            .getUHIDfromSequenceNumber(
                loggedInUser?.decodedTokenInfo?.facility?.facilityId,
                "UHID",
                authToken
            )
            .then((response: any) => {
                if (
                    response?.data?.sequenceNo !== "null" &&
                    response?.data?.sequenceNo?.length > 0
                ) {
                    tempUhid = response?.data?.sequenceNo;
                } else {
                    tempUhid = "Please Configure Prism Prefix AT Facility Creation";
                }
            })
            .catch((err) => {
                console.log(err);
            });
        return tempUhid;
    };


    useEffect(() => {
        if (ageMonth == -1) {
            setAgeMonth(11);
        }
    }, [ageMonth]);

    const calculateAgeOfBaby = (dob: any) => {
        const now = new Date();
        // const birthDate = new Date(dob);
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
        setAgeYear(years);
        setAgeMonth(months);
        setAgeDay(days);
    };

    function getDateDiffInMonths(date1, date2) {
        const monthsDiff =
            (date2.getFullYear() - date1.getFullYear()) * 12 +
            (date2.getMonth() - date1.getMonth());
        if (date2.getDate() < date1.getDate()) {
            return monthsDiff - 1;
        }
        return monthsDiff;
    }

    var isShift = false;
    var seperator = "/";

    function ValidateDobFunction() {
        var tblForm = document.getElementById("tblForm");
        var inputs = document.querySelectorAll("input.date-format");

        if (!inputs) {
            return;
        }

        for (var i = 0; i < inputs.length; i++) {
            if (inputs[i].type == "text") {
                inputs[i].setAttribute("maxlength", 10);

                inputs[i].onkeydown = function (e) {
                    return IsNumeric(this, e.keyCode);
                };

                inputs[i].onkeyup = function (e) {
                    ValidateDateFormat(this, e.keyCode);
                };
            }
        }
    }

    function IsNumeric(input, keyCode) {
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

    function ValidateDateFormat(input, keyCode) {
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

    function ShowHideError(textbox, display) {
        var row = textbox.parentNode.parentNode;
        var errorMsg = row.getElementsByTagName("span")[0];
        if (errorMsg != null) {
            errorMsg.style.display = display;
        }
    }

    const getAge = (dob: any) => {
        var currentDate = new Date(dob);

        if (dob == null || dob == "") {
            return;
        } else {
            if (babyField) {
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

    const dobInEpochToAge = (dob: any) => {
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
            setAgeYear(yearAge);
            setAgeMonth(monthAge);
            setAgeDay(dateAge);
            let age = `${yearAge > 0 ? yearAge + "Yrs" : ""}  ${monthAge == -1 ? 11 : monthAge
                }Maths  ${dateAge > 0 ? dateAge + "Days" : ""} `;
            return age;
        }
    };

    const setGenderRadioButton = (e: any) => {
        let tempSchemaData = { ...schemaData };
        tempSchemaData.appUserInfo.title = e.target.value;

        setSchemaData(tempSchemaData);
        if (e?.target?.value == "Mr" || e?.target?.value == "Master") {
            generalDetails.gender = "Male";
            schemaData.appUserInfo.gender = generalDetails.gender;
            setGender("Male");
            setDisableGenderRadioButtons(true);
        }
        if (e?.target?.value == "Ms" || e?.target?.value == "Mrs") {
            generalDetails.gender = "Female";
            schemaData.appUserInfo.gender = generalDetails.gender;
            setGender("Female");
            setDisableGenderRadioButtons(true);
        }
        if (e?.target?.value == "Mx") {
            generalDetails.gender = "Other";
            schemaData.appUserInfo.gender = generalDetails.gender;
            setGender("Other");
            setDisableGenderRadioButtons(true);
        }
        if (e?.target?.value == "Dr" || e?.target?.value == "Baby") {
            generalDetails.gender = "";
            schemaData.appUserInfo.gender = generalDetails.gender;
            setGender("");
            setDisableGenderRadioButtons(false);
            setInputDisabledGender(true);
        }
        if (e?.target?.value == "Baby") {
            setAgeYear(0);
            setAgeMonth(0);
            setAgeDay(0);
            setGeneralDetails({
                ...generalDetails,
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
            setBabyField(true);
            return;
        } else {
            setBabyField(false);
        }
    };




    const getPatientName = (e: any) => {
        let tempSchemaData = { ...schemaData };
        let firstName = e.target.value;
        tempSchemaData.appUserInfo.firstName = e.target.value;
        // setSchemaData((tempSchemaData)=>({...tempSchemaData,"appUserInfo.firstName" : e.target.value}));
    };

    const getMiddlename = (e: any) => {
        let tempSchemaData = { ...schemaData };
        tempSchemaData.appUserInfo.middleName = e.target.value;
        setSchemaData(tempSchemaData);
    };

    const getLastName = (e: any) => {
        let tempSchemaData = { ...schemaData };
        tempSchemaData.appUserInfo.lastName = e.target.value;
        setSchemaData(tempSchemaData);
    };


    const calculateDOBByYear = async (e: any) => {
        var todayDate = new Date();
        let ageyear: any = todayDate.getFullYear();
        if (e.target.value?.length > 0) {
            ageyear = ageyear - e.target.value;
            if (
                Number(e.target.value) >= 15 &&
                schemaData?.appUserInfo?.title === "Baby"
            ) {
                setAgeMonth(0);
                setAgeDay(0);
                setAgeYear(0);
                setTitleDatavalue("year(s) should not be more then 15"), setOpen(true);
            } else {
                if (Number(e.target.value) > 125) {
                    setAgeMonth(0);
                    setAgeDay(0);
                    setTitleDatavalue("year(s) should not be more then 125"),
                        setOpen(true);
                } else if (Number(e.target.value) === 125) {
                    setAgeMonth(0);
                    setAgeDay(0);
                }
            }
        }
        if (todayDate.getFullYear() === ageyear && !ageMonth && !ageDay) {
            setGeneralDetails({
                ...generalDetails,
                dob: moment(new Date()).format("DD/MM/YYYY"),
                dobInEpoch: moment(moment(new Date()).format("DD/MM/YYYY")).unix(),
                ahllDobInEpoch: moment(moment(new Date()).format("DD/MM/YYYY")).unix(),
            });
            const date = generalDetails?.ahllDobInEpoch
                ? moment(generalDetails?.ahllDobInEpoch * 1000).format("DD/MM/YYYY")
                : moment(generalDetails?.dobInEpoch * 1000).format("DD/MM/YYYY");
            dateValue = moment(date).format("DD/MM/YYYY");
        }
    };

    const calculateDOBByMonth = async (e: any) => {
        var todayDate = new Date();
        if (e.target.value?.length > 0) {
            var agemonth: any = todayDate.getMonth() - e.target.value;
        }
    };

    const calculateDOBByDay = async (e: any) => {
        var todayDate = new Date();
        if (e.target.value?.length > 0) {
            var ageday: any = todayDate.getDate() - e.target.value;
        }
    };



    const CalculateDOB = () => {
        birthDate = moment()
            .subtract(ageYear || 0, "years")
            .subtract(ageMonth || 0, "month")
            .subtract(ageDay || 0, "days");
        setGeneralDetails({
            ...generalDetails,
            dob: birthDate,
            dobInEpoch: moment(birthDate).unix(),
        });
        dateValue = moment(birthDate).format("DD/MM/YYYY");
    };

    const CalculateDOBForBaby = (year: any, month: any, day: any) => {
        birthDate = moment()
            .subtract(year || 0, "years")
            .subtract(month || 0, "month")
            .subtract(day || 0, "days");
        setGeneralDetails({
            ...generalDetails,
            dob: birthDate,
            dobInEpoch: moment(birthDate).unix(),
            ahllDobInEpoch: moment(birthDate).unix(),
        });
        dateValue = moment(birthDate).format("DD/MM/YYYY");
    };



    useEffect(() => {
        if ((ageYear?.length || ageMonth?.length || ageDay?.length) && babyField) {
            CalculateDOBForBaby(ageYear, ageMonth, ageDay);
        } else if (ageYear?.length || ageMonth?.length || ageDay?.length) {
            setNewDateSelected(true);
            CalculateDOB();
            // setAuthenticatedDOB(false);
        } else {
            // setAuthenticatedDOB(true);
        }
    }, [ageYear, ageMonth, ageDay]);

    const AgeValidationFun = (e: any) => {
        e?.target?.value?.length >= 10
            ? !ageYear
                ? ""
                : ageYear <= 124 && ageMonth <= 12 && ageDay <= 364
                    ? ageYear
                    : (setTitleDatavalue(
                        "Years should not be more then 125 or Future dates are not allowed"
                    ),
                        setOpen(true),
                        (e.target.value = ""),
                        setAgeYear(0),
                        setAgeMonth(0),
                        setAgeDay(0))
            : "";

        if (babyField) {
            e.target.value?.length >= 10
                ? !ageYear
                    ? ""
                    : ageYear <= 14 && ageMonth <= 12 && ageDay <= 30
                        ? ageYear
                        : (setTitleDatavalue(
                            "Years should not be more then 15 or Future dates are not allowed"
                        ),
                            setOpen(true),
                            (e.target.value = ""),
                            setAgeYear(0),
                            setAgeMonth(0),
                            setAgeDay(0))
                : "";
        }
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
                : schemaData?.appUserInfo?.mobileNumber
        );
        if (isValid === true) {
            return router?.query?.userPhoneNumber
                ? router?.query?.userPhoneNumber
                : schemaData?.appUserInfo?.mobileNumber;
        } else {
            getValidUHIDNumber();
        }
    };

    const getValidUHIDNumber = () => {
        var regex = /^[a-zA-Z0-9.]*$/;
        let isValid = regex.test(
            router?.query?.prismUhid
                ? router?.query?.prismUhid
                : schemaData?.prismUhid
        );
        if (isValid === true) {
            return router?.query?.prismUhid
                ? router?.query?.prismUhid
                : schemaData?.prismUHID;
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
            setGeneralDetails({
                ...generalDetails,
                dob: moment(new Date()).format("DD/MM/YYYY"),
                dobInEpoch: moment(moment(new Date()).format("DD/MM/YYYY")).unix(),
                ahllDobInEpoch: moment(moment(new Date()).format("DD/MM/YYYY")).unix(),
            });
            const date = generalDetails?.ahllDobInEpoch
                ? moment(generalDetails?.ahllDobInEpoch * 1000).format("DD/MM/YYYY")
                : moment(generalDetails?.dobInEpoch * 1000).format("DD/MM/YYYY");
            dateValue = moment(date).format("DD/MM/YYYY");
        }
    };

    const AgeValidationFunForDay = (e: any) => {
        setOpen(false);

        if (e.target.value <= 31) {
            setAgeDay(e.target.value);
            calculateDOBByDay(e);
            if (ageYear <= 124 && ageMonth <= 11 && e.target.value <= 31) {
                ageYear <= 124 && ageMonth <= 11 && e.target.value <= 31
                    ? ageDay
                    : (setTitleDatavalue(
                        "All Combination of Year Month and Day should not excced 125 Year"
                    ),
                        setOpen(true),
                        setAgeDay(0));
            } else if (ageYear <= 124 && ageMonth <= 12 && e.target.value >= 0) {
                setAgeMonth(0);
                setAgeDay(0);
                setTitleDatavalue("You cannot enter day value");
                setOpen(true);
            } else if (ageYear >= 125 && ageMonth >= 0 && e.target.value >= 0) {
                setTitleDatavalue(
                    "All Combination of Year month and days greater than or equal to 125 years"
                );
                setOpen(true);
                setAgeDay(0);
            }
            //  if (ageYear <= 124 && ageMonth >= 11 && e.target.value >= 31) {
            //   setTitleDatavalue("All Combination of Year month and days greater than or equal to 125 years")
            //   setOpen(true)
            //   setAgeDay(0)

            // }
        } else {
            setTitleDatavalue("Days should not be more then 31"), setOpen(true);
        }
        if (!ageYear && !ageMonth && e.target.value.length <= 0) {
            setGeneralDetails({
                ...generalDetails,
                dob: moment(new Date()).format("DD/MM/YYYY"),
                ahllDobInEpoch: moment(moment(new Date()).format("DD/MM/YYYY")).unix(),
                dobInEpoch: moment(moment(new Date()).format("DD/MM/YYYY")).unix(),
            });
            // const date = moment(new Date()).format("DD/MM/YYYY")
            // generalDetails?.ahllDobInEpoch
            //   ? moment(generalDetails?.ahllDobInEpoch * 1000).format("DD/MM/YYYY")
            //   : moment(generalDetails?.dobInEpoch * 1000).format("DD/MM/YYYY");
            dateValue = moment(new Date()).format("DD/MM/YYYY");
        }
    };

    const AgeValidationFunForBabyMonth = (e: any) => {
        setOpen(false);
        if (e.target.value <= 36) {
            if (ageDay > 31) {
                setAgeDay(0);
            }
            if (ageYear > 0) {
                if (
                    Number(ageYear) >= 15 &&
                    schemaData?.appUserInfo?.title === "Baby"
                ) {
                    setAgeDay(0);
                    setAgeMonth(0);
                    setTitleDatavalue("Age should not be more then 15 Years for Baby"),
                        setOpen(true);
                } else {
                    if (e.target.value <= 11) {
                        setAgeMonth(e.target.value);
                        calculateDOBByMonth(e);
                        if (e.target.value <= 36 && ageDay <= 90) {
                            e.target.value <= 36 && ageDay <= 90
                                ? ageMonth
                                : (setTitleDatavalue(
                                    "All Combination of Month and Day should not exceed 3 year 3 month"
                                ),
                                    setOpen(true));
                        }
                    } else {
                        setTitleDatavalue("month(s) should not be more then 11"),
                            setOpen(true);
                    }
                }
            } else {
                setAgeMonth(e.target.value);
                calculateDOBByMonth(e);
                if (e.target.value <= 36 && ageDay <= 90) {
                    e.target.value <= 36 && ageDay <= 90
                        ? ageMonth
                        : (setTitleDatavalue(
                            "All Combination of Month and Day should not exceed 3 year 3 month"
                        ),
                            setOpen(true));
                }
            }
        } else {
            setTitleDatavalue("Months should not be more then 36"), setOpen(true);
        }
        if (!ageYear && !ageDay && e.target.value.length <= 0) {
            setGeneralDetails({
                ...generalDetails,
                dob: moment(new Date()).format("DD/MM/YYYY"),
                dobInEpoch: moment(moment(new Date()).format("DD/MM/YYYY")).unix(),
                ahllDobInEpoch: moment(moment(new Date()).format("DD/MM/YYYY")).unix(),
            });
            const date = generalDetails?.ahllDobInEpoch
                ? moment(generalDetails?.ahllDobInEpoch * 1000).format("DD/MM/YYYY")
                : moment(generalDetails?.dobInEpoch * 1000).format("DD/MM/YYYY");
            dateValue = moment(new Date()).format("DD/MM/YYYY");
        }
    };

    const AgeValidationFunForBabyDay = (e: any) => {
        setOpen(false);
        if (e.target.value <= 90) {
            if (ageYear > 0 || ageMonth > 0) {
                if (Number(ageYear) === 15) {
                    setAgeDay(0);
                    setAgeMonth(0);
                    setTitleDatavalue("Age should not be more then 15 Years for Baby"),
                        setOpen(true);
                } else {
                    if (e.target.value <= 30) {
                        setAgeDay(e.target.value);
                        calculateDOBByDay(e);
                        if (ageMonth <= 36 && e.target.value <= 90) {
                            ageMonth <= 36 && e.target.value <= 90
                                ? ageDay
                                : (setTitleDatavalue(
                                    "All Combination of Month and Day should not exceed 3 year 3 month"
                                ),
                                    setOpen(true),
                                    setAgeDay(0));
                        }
                    } else {
                        setTitleDatavalue("Day(s) should not be more then 30"),
                            setOpen(true);
                    }
                }
            } else {
                setAgeDay(e.target.value);
                calculateDOBByDay(e);
                if (ageMonth <= 36 && e.target.value <= 90) {
                    ageMonth <= 36 && e.target.value <= 90
                        ? ageDay
                        : (setTitleDatavalue(
                            "All Combination of Month and Day should not exceed 3 year 3 month"
                        ),
                            setOpen(true),
                            setAgeDay(0));
                }
            }
        } else {
            setTitleDatavalue("Days should not be more then 90"), setOpen(true);
        }
        if (!ageYear && !ageMonth && e.target.value.length <= 0) {
            setGeneralDetails({
                ...generalDetails,
                dob: moment(new Date()).format("DD/MM/YYYY"),
                dobInEpoch: moment(moment(new Date()).format("DD/MM/YYYY")).unix(),
                ahllDobInEpoch: moment(moment(new Date()).format("DD/MM/YYYY")).unix(),
            });
            const date = generalDetails?.ahllDobInEpoch
                ? moment(generalDetails?.ahllDobInEpoch * 1000).format("DD/MM/YYYY")
                : moment(generalDetails?.dobInEpoch * 1000).format("DD/MM/YYYY");
            dateValue = moment(new Date()).format("DD/MM/YYYY");
        }
    };

    const BabyNameValidation = (e: any) => {
        const regex = /^(?:[A-Za-z]+(?:[\s.']|$))*[A-Za-z]+$/;
        if (e.target.value === "" || regex.test(e.target.value)) {
            setBabyNameValidation("");
        } else {
            setBabyNameValidation("Numbers,special characters Not Allowed");
        }
    };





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

    return (
        <>
            <div>
                <DailogBox
                    open={open}
                    setOpen={setOpen}
                    titleDataValue={titleDataValue}
                    routingPath={route}
                />
            </div>

            <div className="flex flex-col h-screen overflow-scroll">
                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="space-y-3 container mt-2"
                >
                    <div className="-mt-6 h-screen">
                        <div className="col-span-8 sm:col-span-8 lg:col-span-8 mb-10">
                            <div className="text-left" style={{ minHeight: "350px" }}>
                                <h1 className="py-4 pb-4 pt-3 text-xl bg-surface mt-5 text-center font-sm text-mt-50">
                                    Book Appointment
                                </h1>
                                <div className="md:grid mt-8 md:grid-cols-3 md:gap-2">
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
                                                                value={prismUHID}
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
                                                                className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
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
                                                                    {genders.map((gender) => (
                                                                        <div key={gender} className="flex items-center">
                                                                            <input
                                                                                {...field}
                                                                                id={gender}
                                                                                type="radio"
                                                                                radioGroup="a"
                                                                                // defaultChecked={gender === schemaData?.appUserInfo?.gender}
                                                                                checked={
                                                                                    gender === userGender?.toLocaleLowerCase()
                                                                                }
                                                                                className="h-4 w-4 border-gray-300 -mt-2 text-indigo-600 focus:ring-indigo-500"
                                                                                onChange={(e: any) => {
                                                                                    setGeneralDetails({
                                                                                        ...generalDetails,
                                                                                        gender: e.target.value,
                                                                                    });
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
                                                    {(generalDetails?.gender === null ||
                                                        generalDetails?.gender === "" ||
                                                        generalDetails?.gender === undefined) &&
                                                        errors.gender &&
                                                        errors.gender.type === "required" && (
                                                            <p role="alert" className="text-red-500 text-xs pt-1">
                                                                Gender is required
                                                            </p>
                                                        )}
                                                </div>
                                                {babyField ? (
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
                                                                    maxLength="50"
                                                                    onChangeCapture={(e) => BabyNameValidation(e)}
                                                                    id="babyOf"
                                                                    className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                                    placeholder="Baby's parent Name"
                                                                />
                                                            )}
                                                            name="babyOf"
                                                            control={control}
                                                            rules={{ required: true }}
                                                        />
                                                        {errors.babyOf && errors.babyOf.type === "required" && (
                                                            <p role="alert" className="text-red-500 text-xs pt-1">
                                                                This field is required
                                                            </p>
                                                        )}
                                                        {
                                                            <div className="text-red-500 pt-2 text-xs">
                                                                {babyNameValidation}
                                                            </div>
                                                        }
                                                    </div>
                                                ) : null}

                                                {babyField ? (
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
                                                                        maxLength="50"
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
                                                                        maxLength="50"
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
                                                                maxLength="50"
                                                                id="middleName"
                                                                onChangeCapture={(e) => MNameValidation(e)}
                                                                onInput={(e) => getMiddlename(e)}
                                                                // onChange={(e) => {
                                                                //   setGeneralDetails({
                                                                //     ...generalDetails,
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
                                                {babyField ? (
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
                                                                        maxLength="50"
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
                                                                        maxLength="50"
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
                                                        {babyField &&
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
                                                                            {console.log(
                                                                                dateValue,
                                                                                "rendering one",
                                                                                "dob to render"
                                                                            )}
                                                                        </label>
                                                                        <Controller
                                                                            render={({ field }) => {
                                                                                return dateValue ===
                                                                                    "Invalid date" ? null : (
                                                                                    <DatePicker
                                                                                        {...field}
                                                                                        name="dobInEpoch"
                                                                                        placeholder="DD/MM/YYYY"
                                                                                        maxDate={new Date()}
                                                                                        dateFormat="dd/MM/yyyy"
                                                                                        id="dateEnd"
                                                                                        onChange={(e) => {
                                                                                            getAge(e),
                                                                                                ValidateDobFunction(),
                                                                                                setIsDateAuthentic(true),
                                                                                                setGeneralDetails({
                                                                                                    ...generalDetails,
                                                                                                    dob: e,
                                                                                                    dobInEpoch: moment(e).unix(),
                                                                                                });
                                                                                        }}
                                                                                        selected={moment(
                                                                                            dateValue,
                                                                                            "DD/MM/YYYY"
                                                                                        ).toDate()}
                                                                                        onBlur={(e) => AgeValidationFun(e)}
                                                                                        className="date-format w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                                                        showYearDropdown
                                                                                        showMonthDropdown
                                                                                        yearDropdownItemNumber={200}
                                                                                        scrollableYearDropdown
                                                                                    />
                                                                                );
                                                                            }}
                                                                            name="dobInEpoch"
                                                                            control={control}
                                                                            rules={{ required: false }}
                                                                        />
                                                                        {dobValidation === "true" ? (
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
                                                                        {console.log(
                                                                            generalDetails.dob,
                                                                            "reder 2 coming in else",
                                                                            "dob to render"
                                                                        )}
                                                                        {console.log(
                                                                            "rendering two",
                                                                            dateValue,
                                                                            moment(dateValue).format("DD/MM/yyyy"),
                                                                            moment(dateValue).toDate()
                                                                        )}
                                                                        <Controller
                                                                            render={({ field }) => {
                                                                                return dateValue ===
                                                                                    "Invalid date" ? null : (
                                                                                    <DatePicker
                                                                                        {...field}
                                                                                        name="dobInEpoch"
                                                                                        dateFormat="dd/MM/yyyy"
                                                                                        id="dateEnd"
                                                                                        selected={moment(
                                                                                            dateValue,
                                                                                            "DD/MM/YYYY"
                                                                                        ).toDate()}
                                                                                        placeholderText="DD/MM/YYYY"
                                                                                        maxDate={new Date()}
                                                                                        onChange={(e) => {
                                                                                            let enteredDate = new Date(e);
                                                                                            setStartDate(e),
                                                                                                getAge(e),
                                                                                                ValidateDobFunction(),
                                                                                                setIsDateAuthentic(true),
                                                                                                setGeneralDetails({
                                                                                                    ...generalDetails,
                                                                                                    dob: e,
                                                                                                    dobInEpoch:
                                                                                                        moment(enteredDate).unix(),
                                                                                                });
                                                                                        }}
                                                                                        onBlur={(e) => AgeValidationFun(e)}
                                                                                        className="date-format w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                                                        showYearDropdown
                                                                                        showMonthDropdown
                                                                                        yearDropdownItemNumber={200}
                                                                                        scrollableYearDropdown
                                                                                    />
                                                                                );
                                                                            }}
                                                                            name="dobInEpoch"
                                                                            control={control}
                                                                            rules={{ required: false }}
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
                                                                {console.log(
                                                                    dateValue,
                                                                    generalDetails?.dob,
                                                                    "rendering three"
                                                                )}

                                                                <Controller
                                                                    render={({ field }) => {
                                                                        return dateValue === "Invalid date" ? null : (
                                                                            <DatePicker
                                                                                {...field}
                                                                                name="dobInEpoch"
                                                                                dateFormat="dd/MM/yyyy"
                                                                                placeholder="DD/MM/YYYY"
                                                                                selected={moment(
                                                                                    dateValue,
                                                                                    "DD/MM/YYYY"
                                                                                ).toDate()}
                                                                                placeholderText="DD/MM/YYYY"
                                                                                id="dateEnd"
                                                                                maxDate={new Date()}
                                                                                onChange={(e) => {
                                                                                    getAge(e),
                                                                                        ValidateDobFunction(),
                                                                                        setIsDateAuthentic(true),
                                                                                        setGeneralDetails({
                                                                                            ...generalDetails,
                                                                                            dob: e,
                                                                                            dobInEpoch: moment(e).unix(),
                                                                                        }),
                                                                                        setNewDateSelected(false);
                                                                                }}
                                                                                onBlur={(e) => AgeValidationFun(e)}
                                                                                className="date-format w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                                                showYearDropdown
                                                                                showMonthDropdown
                                                                                yearDropdownItemNumber={200}
                                                                                scrollableYearDropdown
                                                                            />
                                                                        );
                                                                    }}
                                                                    name="dobInEpoch"
                                                                    control={control}
                                                                    rules={{ required: false }}
                                                                />
                                                                {dobValidation === "true" ? (
                                                                    <div className="text-red-500 text-xs text">
                                                                        Date of Birth is required
                                                                    </div>
                                                                ) : (
                                                                    <div className="">{null}</div>
                                                                )}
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
                                                                {console.log(
                                                                    dateValue,
                                                                    generalDetails?.dob,
                                                                    "rendering four"
                                                                )}

                                                                <Controller
                                                                    render={({ field }) => {
                                                                        return dateValue === "Invalid date" ? null : (
                                                                            <DatePicker
                                                                                {...field}
                                                                                selected={
                                                                                    generalDetails?.dob
                                                                                        ? moment(
                                                                                            generalDetails?.dob,
                                                                                            "DD/MM/YYYY"
                                                                                        ).toDate()
                                                                                        : null
                                                                                }
                                                                                dateFormat="dd/MM/yyyy"
                                                                                name="dobInEpoch"
                                                                                autoComplete="off"
                                                                                placeholderText="DD/MM/YYYY"
                                                                                dateFormatCalendar={"MMM yyyy"}
                                                                                id="dateEnd"
                                                                                maxDate={new Date()}
                                                                                onChange={(e: any) => {
                                                                                    console.log(
                                                                                        generalDetails?.dob,
                                                                                        "dob123"
                                                                                    );
                                                                                    getAge(e),
                                                                                        ValidateDobFunction(),
                                                                                        setIsDateAuthentic(true),
                                                                                        e
                                                                                            ? setGeneralDetails({
                                                                                                ...generalDetails,
                                                                                                dob: e,
                                                                                                // dobInEpoch: moment(
                                                                                                //   e?.target?.value
                                                                                                // ).unix(),
                                                                                                dobInEpoch: moment(e).unix(),
                                                                                            })
                                                                                            : null;
                                                                                }}
                                                                                onBlur={(e) => AgeValidationFun(e)}
                                                                                className="date-format w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                                                showYearDropdown
                                                                                showMonthDropdown
                                                                                yearDropdownItemNumber={200}
                                                                                scrollableYearDropdown
                                                                            />
                                                                        );
                                                                    }}
                                                                    name="dobInEpoch"
                                                                    control={control}
                                                                    rules={{ required: false }}
                                                                />
                                                                {dobValidation ? (
                                                                    <div className="text-red-500 text-xs text">
                                                                        Date of Birth is required
                                                                    </div>
                                                                ) : null}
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
                                                {babyField ? (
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
                                                                    {console.log(
                                                                        "renderingYearOne",
                                                                        ageYear,
                                                                        ageMonth,
                                                                        ageDay
                                                                    )}
                                                                    <Controller
                                                                        render={({ field }) => (
                                                                            <input
                                                                                {...field}
                                                                                type="text"
                                                                                name="age"
                                                                                maxLength={3}
                                                                                placeholder="Age is years"
                                                                                disabled={isDateAuthentic}
                                                                                id="age"
                                                                                onChange={(e: any) => {
                                                                                    e.target.value <= 15
                                                                                        ? (setAgeYear(e.target.value),
                                                                                            calculateDOBByYear(e),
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
                                                                                onBlur={(e) => AgeValidationFun(e)}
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
                                                                                    {...field}
                                                                                    type="text"
                                                                                    placeholder="Age in Months"
                                                                                    name="age"
                                                                                    disabled={isDateAuthentic}
                                                                                    onChange={(e) => {
                                                                                        AgeValidationFunForBabyMonth(e);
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
                                                                                    {...field}
                                                                                    type="text"
                                                                                    disabled={isDateAuthentic}
                                                                                    name="age"
                                                                                    maxLength={2}
                                                                                    placeholder="Age in Days"
                                                                                    onChange={(e) => {
                                                                                        AgeValidationFunForBabyDay(e);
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
                                                                                {...field}
                                                                                type="text"
                                                                                name="age"
                                                                                maxLength={3}
                                                                                placeholder="Age in years"
                                                                                disabled={isDateAuthentic}
                                                                                id="age"
                                                                                onChange={(e: any) => {
                                                                                    e.target.value <= 125
                                                                                        ? (setAgeYear(e.target.value),
                                                                                            calculateDOBByYear(e),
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
                                                                                    {...field}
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
                                                                                    {...field}
                                                                                    type="text"
                                                                                    name="age"
                                                                                    disabled={isDateAuthentic}
                                                                                    maxLength={2}
                                                                                    placeholder="Age in Days"
                                                                                    // onChange={(e: any) => {
                                                                                    //   setAgeDay(e.target.value),
                                                                                    //     calculateDOBByDay(e);
                                                                                    // }}
                                                                                    onChange={(e) =>
                                                                                        AgeValidationFunForDay(e)
                                                                                    }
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
                                                                Length={10}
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
                                value={
                                    // selectedDoctorDetails
                                    //   ? `${selectedDoctorDetails?.doctorName} -${
                                    //       selectedDoctorDetails?.speciality
                                    //         ? selectedDoctorDetails?.speciality
                                    //         : selectedDoctorDetails?.specialityInfo?.specialityName
                                    //     }`
                                    //   : ""
                                    query
                                }
                                onChange={(item: any) => {
                                    addDoctorDetails(item, getDocsFromSearch);
                                }}
                            >
                                <div className="w-100 relative mt-1 sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm border-gray-300 rounded-md">
                                    <Combobox.Input
                                        placeholder="Search by doctor or speciality..."
                                        className="border w-full rounded-md mt-1  border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                                        onChange={(e) => {
                                            setQuery(e.target.value);
                                            //setChangePlaceholder(placeholderData)
                                            filterDoctor(e);
                                        }}
                                        value={selectedDoctor}
                                        autoComplete="off"
                                        defaultValue={selectedDoctorDetails?.doctorName}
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
                            </div>
                        </div>
                    </div>
                   
                </form>
                <div>
                    <hr />
                </div>
            </div>
            <AlertMesseages
                open={alertMessageStatus}
                setOpen={setAlertMessageStatus}
                message={alertMessage}
            />
        </>
    );
};

export default BookAppointments;
