/* eslint-disable react/no-unknown-property */
/* eslint-disable react/no-unescaped-entities */
//@ts-noCheck
import { useEffect, useState } from "react";
import { nanoid, customAlphabet } from "nanoid";
import blobService from "../../services/blob.service";
import { useRef, useCallback } from "react";
import Webcam from "react-webcam";
import { useForm, Controller } from "react-hook-form";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import { useRouter } from "next/router";
import { PaperClipIcon } from "@heroicons/react/outline";
import { DocumentTextIcon } from "@heroicons/react/outline";
import Loader from "../Billing/Loader";
import moment, { utc } from "moment";
import Router from "next/router";
import { dateNewr, dateNewc, dateNew } from "../Billing/ReUsableFunctions";
import DailogBox from "./DailogBox";
import "react-datepicker/dist/react-datepicker.css";
import PatientDetailsFloatBox from "../Billing/PatientDetailsFloatBox";
import AlertMesseages from "../Billing/AlertMesseages";
import { useAppSelector } from "../../redux/hooks";
import communicationService from "../../services/communication.service";
import usersService from "../../services/users.service";
import sponsorsService from "../../services/sponsors.service";
import { Combobox } from "@headlessui/react";
import { MedexRegistrationStatus } from "../../models/MedexOrder";
import Fuse from "fuse.js";
import Handlebars from "handlebars";
import PatientConsentFormModal from "./PatientConsentFormModal";
import ordersService from "../../services/orders.service";
import "react-datepicker/dist/react-datepicker.css";
import utilService from "../Utility/util_service";
import "antd/dist/antd.css";
import type { DatePickerProps } from "antd";
import { DatePicker, Space } from "antd";
import dayjs from "dayjs";
import advancedFormat from "dayjs/plugin/advancedFormat";
import customParseFormat from "dayjs/plugin/customParseFormat";
import timezone from "dayjs/plugin/timezone";
import localizedFormat from "dayjs/plugin/localizedFormat";
import localeData from "dayjs/plugin/localeData";
import weekday from "dayjs/plugin/weekday";
import weekOfYear from "dayjs/plugin/weekOfYear";
import weekYear from "dayjs/plugin/weekYear";
//import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const RegistrationDashboard = ({ apiSchemaData, setApiSchemaData }: any) => {
  const router = useRouter();
  const {
    handleSubmit,
    control,
    getValues,
    reset,
    formState: { errors },
  } = useForm();
  // const [phoneNumber] = useState(router.query?.phoneNumber);
  const [loading, setLoading] = useState(false);
  const [employeeDocuments, setEmployeeDocuments] = useState({});
  const [
    internationalCustomerTypeDocuments,
    setInternationalCustomerTypeDocumets,
  ] = useState({});
  const [mlcCustomerTypeDocument, setMlcCustomerTypeDocument] = useState({});
  const [vipCustomerTypeDocument, setVipCustomerTypeDocument] = useState({});
  const [blobUrl, setBlobUrl] = useState({});
  const [passUrlForMedex, setPassUrlForMedex] = useState(
    apiSchemaData?.discountInfo?.documentsForDiscount
  );
  const [hideParmanentAddress, setHideParmanentAddress] = useState<any>(false);
  const [
    docsUrlForInternationalCustomerType,
    setDocsUrlForInternationalCustomerType,
  ] = useState<any>([]);
  const [docsUrlForMlcCustomerType, setDocsUrlForMlcCustomerType] =
    useState<any>([]);
  const [docsUrlForVipCustomerType, setDocsUrlForVipCustomerType] =
    useState<any>([]);
  const [docsUrl, setDocsUrl] = useState([]);
  const [sponsorsList, setSponsorsList] = useState([]);
  const [storeSponsorList, setStoreSponsorList] = useState([]);
  const [prismUHID, setPrismUHID] = useState<any>("");
  const [editStatus] = useState(router.query?.editStatus);
  const [sponsorsDetails, setSponsorsDetails] = useState();
  const [paymentPreference, setPayamentPreference] = useState<any>(null);
  const [schemaData, setSchemaData] = useState<any>({});
  const [aadharProofValidation, setAadharProofValidation] = useState("0");
  const [drivingLicense, setDrivingLicense] = useState("0");
  const [panCardValidation, setPanCardValidation] = useState("0");
  const [passportValidation, setPassportValidation] = useState("0");
  const [rationCardValidation, setRationCardValidation] = useState("0");
  const [voterIdValidation, setVoterIdValidation] = useState("0");
  const [userGender, setGender] = useState("");
  const [noIdDisabled, setNoIdDisabled] = useState(false);
  const [aadharValidationMessage, setAadharValidationMessage] = useState("");
  const [passportValidationMessageForNri, setPassportValidationMessageForNri] =
    useState();
  const [validatePassportNumber, setValidatePassportNumber] = useState(true);
  const [addressValue, setAddressValue] = useState();
  const [
    deleteDocStatusForInternationalCustomerType,
    setDeleteDocStatusForInternationalCustomerType,
  ] = useState(false);
  const [
    deleteDocStatusForDomesticCustomerType,
    setDeleteDocStatusForDomesticCustomerType,
  ] = useState(false);
  const [deleteDocStatus, setDeleteDocStatus] = useState(false);
  const [babyField, setBabyField] = useState<any>(false);
  const [inputValueForEmpId, setInputValueForEmpId] = useState("");
  const [inputValueForInsurance, setInputValueForInsurance] = useState("");
  const [inputDisabledTitle, setInputDisabledTitle] = useState(true);
  const [inputDisabledFName, setInputDisabledFName] = useState(true);
  const [inputDisabledBPName, setInputDisabledBPName] = useState(true);
  const [inputDisabledMName, setInputDisabledMName] = useState(true);
  const [inputDisabledLName, setInputDisabledLName] = useState(true);
  const [inputDisabledDOB, setInputDisabledDOB] = useState(true);
  const [inputDisabledGender, setInputDisabledGender] = useState(false);
  const [inputDisabledEmail, setInputDisabledEmail] = useState(true);
  const [dobValidation, setDobValidation] = useState(false);
  const [pincodeValidation, setPincodeValidation] = useState(false);
  const [parmanentPinCodeValidation, setParmanentPincodeValidation] =
    useState(false);
  const [disabled, setDisabled] = useState(
    router?.query?.prismUHId ? true : false
  );
  const [employerNameId, setEmployerNameId] = useState({ name: "", id: "" });
  const [phoneNumber, setPhoneNumber] = useState(
    router?.query?.userPhoneNumber
  );
  const [displayPatientDetails, setDisplayPatientDetails] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  const [panCardValidationMessage, setPanCardValidationMessage] = useState("");
  const [dLValidationMessage, setDLValidationMessage] = useState("");
  const [passportValidationMessage, setPasspostVlidationmessage] = useState("");
  const [rationCardMessage, setRationCardMessage] = useState("");
  const [voterIdValidationMessage, setVoterIdValidationMessage] = useState("");
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [open, setOpen] = useState(false);
  const [validateIdentificationNumber, setValidateIdentificationNumber] =
    useState(true);
  const [addressChecked, setAddressChecked] = useState<any>(false);
  const [patientAge, setPatientAge] = useState(0);
  const [medexUID, setMedexUID] = useState();
  const [scrollY, setScrollY] = useState(0);
  const [employeeNumberRequired, setemployeeNumberRequired] = useState(false);
  const [disableGenderRadioButtons, setDisableGenderRadioButtons] =
    useState(false);
  const [
    permanentAddressAsTemporaryAddress,
    setPermanentAddressAsTemporaryAddress,
  ] = useState(false);
  const [route, setRoute] = useState("");
  const [insuranceData, setInsuranceData] = useState([]);
  const [selectedSponsor, setSelectedSponsor] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [isDateAuthentic, setIsDateAuthentic] = useState(false);
  const [prefixData, setPrefixData] = useState("");

  const preferencesList = useAppSelector((state: any) => state?.preferences);

  let getScopes: any = [];

  getScopes = useAppSelector((state: any) => state?.preferences);

  const UserUhid = localStorage.getItem("UserUhid");

  console.log(UserUhid, "UserUhid");

  const [selectedAddress, setSelectedAddress] = useState<any>({
    pincode: "",
    area: "",
  });
  const [selectedPermanentAddress, setSelectedPermanentAddress] = useState<any>(
    {
      pincode: "",
      area: "",
    }
  );
  const [selectedArea, setSelectedArea] = useState<any>({
    localityName: "",
  });
  const [areaSearch, setAreaSearch] = useState("");
  const [locationData, setLocationData] = useState([]);
  const [addressSearch, setAddressSearch] = useState("");
  const [searchLocation, setSearchLocation] = useState<any>();
  const [searchArea, setSearchArea] = useState<any>();
  const [searchCity, setSearchCity] = useState<any>();
  const [searchState, setSearchState] = useState<any>();
  const [searchCountry, setSearchCountry] = useState<any>();
  const [searchPincode, setSearchPincode] = useState<any>();
  const [searchPermanentLocation, setSearchPermanentLocation] = useState<any>();
  const [searchPermanentArea, setSearchPermanentArea] = useState<any>();
  const [searchPermanentCity, setSearchPermanentCity] = useState<any>();
  const [searchPermanentState, setSearchPermanentState] = useState<any>();
  const [searchPermanentCountry, setSearchPermanentCountry] = useState<any>();
  const [searchPermanentPincode, setSearchPermanentPincode] = useState<any>();
  const [salutionsTitles, setSalutionsTitles] = useState([]);
  const [submitButtonHide, setSubmitButtonHide] = useState(false);
  const [patientConsentModal, setPatientConsentModal] = useState(false);
  const [isCustomerInternational, setIsCustomerInternational] = useState(false);
  const [isCustomerMlc, setIsCustomerMlc] = useState(false);
  const [isCustomerDomestic, setIsCustomerDomestic] = useState(true);
  const [isCustomerVip, setIsCustomerVip] = useState(false);
  const [isThreeYearsOlder, setIsThreeYearsOlder] = useState(false);
  const [dateVisible, setDateVisible] = useState(null);
  const [ageDay, setAgeDay] = useState<any>();
  const [ageMonth, setAgeMonth] = useState<any>();
  const [ageYear, setAgeYear] = useState<any>();
  const [yearDob, setYearDob] = useState();
  const [monthDob, setMonthDob] = useState();
  const [dateDob, setDateDob] = useState();
  const [
    alternateNumberValidationMessage,
    setAlternateNumberValidationMessage,
  ] = useState();
  const [fNameValidationMessage, setFNameValidationMessage] = useState();
  const [mNameValidationMessage, setMNameValidationMessage] = useState();
  const [lNameValidationMessage, setLNameValidationMessage] = useState();
  const [babyNameValidation, setBabyNameValidation] = useState();
  const [identificatioinNumber, setIdentificatioinNumber] = useState("");
  const [consentAcceptCheck, SetConsentAcceptCheck] = useState(false);
  const [newDateSelected, setNewDateSelected] = useState(false);
  const [authenticatedDOB, setAuthenticatedDOB] = useState(false);
  const [clearSponsorDetails, setClearSponsorDetails] = useState(false);
  const [isConsentGiven, setIsConsentGiven] = useState(false);
  const [consentFormBloburl, setConsentFormBloburl] = useState("");
  const [showIdentificationNumber, setShowIdentificationNumber] =
    useState(true);
  const [deleteSponsor, setDeleteSponsor] = useState(false);
  const [isComingFromEditAsBaby, setIsComingFromEditAsBaby] = useState(false);
  const [selectedDate, setSelectedDate] = useState(dayjs());

  // const [consentFormCheckBox, setConsentFormCheckBox] = useState(false);
  const { authToken }: any = useRouter().query;

  let personalInfo;
  let identificationDetails: any;
  let schemaEmployerInfo;
  let temporaryAddress;
  let schemaGeneralDetails;
  let permanentAddress;
  let tempSchemaData;
  var date: any;
  let state: any;
  let bs64: any;
  //const [phoneNumber, setPhnNumber] = useState<any>();
  const webcamRef = useRef<Webcam>(null);

  let dateValue: any = new Date();
  var birthDate: any;

  function displayUrl() {
    console.log(bs64, "bb");
  }
  const declaringSchema = () => {
    personalInfo = {
      relationType: "",
      relativeName: "",
      mothersName: "",
      // religion: "",
      caste: "",
      maritalStatus: "",
      occupation: "",
      education: "",
    };

    identificationDetails = {
      aadharNumber: "",
      addressProof: "",
      addressProofNumber: "",
      passportNumber: "",
      passportExpiryDate: "",
      addressAsPerPassportNumber: "",
      accompaniedBy: "",
      policeBatchNumber: "",
      additionalIformation: "",
      isCustomerDomestic: isCustomerDomestic,
      isCustomerInternational: isCustomerInternational,
      isCustomerVip: isCustomerVip,
      employeeNumberRequired: employeeNumberRequired,
      isCustomerMlc: isCustomerMlc,
      docsForInterationalCustomer: docsUrlForInternationalCustomerType,
      docsForMlcCustomer: docsUrlForMlcCustomerType,
      docsForVipCustomer: docsUrlForVipCustomerType,
    };

    schemaEmployerInfo = {
      employerName: employerNameId.name,
      employeeId: "",
      employerId: employerNameId.id,
      documents: docsUrl,
    };

    temporaryAddress = {
      address: "",
      location: "",
      area: "",
      city: "",
      state: "",
      country: "",
      pincode: "",
    };

    console.log(isConsentGiven, "isConsentGivenisConsentGiven");

    schemaGeneralDetails = {
      title: "",
      mobileNumber: phoneNumber,
      altMobileNumber: "",
      firstName: "",
      lastName: "",
      middleName: "",
      age: ageYear,
      ageDay: ageDay,
      ageMonth: ageMonth,
      ageYear: ageYear,
      dobInEpoch: "",
      gender: "",
      dob: "",
      bloodGroup: "",
      WorkSector: "",
      citizenship: "",
      incomeGroup: "",
      isCurrentAddressPermanent: true,
      isConsentGiven: isConsentGiven,
      hideParmanentAddress: hideParmanentAddress,
      addressChecked: addressChecked,
      isDateAuthentic: isDateAuthentic,
      communication: {
        emailId: "",
        isEmailVerified: "",
      },
      dp: url,
    };

    permanentAddress = {
      address: "",
      location: "",
      area: "",
      city: "",
      state: "",
      country: "",
      pincode: "",
    };

    tempSchemaData = {
      appUserInfo: {
        ...schemaGeneralDetails,
        personalInfo: personalInfo,
        identificationDetails: identificationDetails,
        temporaryAddress: temporaryAddress,
        permanentAddress: permanentAddress,
      },
      employerInfo: schemaEmployerInfo,
    };

    setSchemaData(tempSchemaData);
  };

  // const UhidFun = async () => {
  //    await ordersService
  //     .getUHIDfromSequenceNumber(
  //       loggedInUser?.decodedTokenInfo?.facility?.facilityId,
  //       "UHID",
  //       authToken
  //     )
  //     .then((response: any) => {
  //       console.log(response?.data?.sequenceNo, "registrationUHID")
  //       setPrismUHID(response?.data?.sequenceNo)
  //     })
  //     .catch((err) => {
  //       console.log(err);
  //     });
  // };

  useEffect(() => {
    // templateFunc()     uncomment when consent from comes from IAM preferences
    declaringSchema();
  }, [getScopes?.length]);

  console.log(prismUHID, "uhid generated");

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  function classNames(...classes: (string | boolean)[]) {
    return classes.filter(Boolean).join(" ");
  }
  const postApiCallForRegistration = async (schemaPassing: any) => {
    // if (
    //   prismPreference &&
    //   prismPreference?.preferenceInfo?.isRequired &&
    //   router?.query?.userPhoneNumber
    // ) {
    //   console.log(schemaPassing,`schemaPassing`)
    //   await usersService.pushPatientToPrism(schemaPassing);
    // }

    // if (
    //   (prismPreference?.preferenceInfo?.isRequired == true ||
    //     prismPreference?.preferenceInfo?.isRequired === undefined ||
    //     prismPreference?.preferenceInfo?.isRequired === null) &&
    //   (prismPreference?.preferenceInfo?.prefix === undefined ||
    //     prismPreference?.preferenceInfo?.prefix === null ||
    //     prismPreference?.preferenceInfo?.prefix === "")
    // ) {
    //   setAlertMessageStatus(true);
    //   setAlertMessage("Please Configure Prism Prefix AT Facility Creation ");
    //   return;
    // }
    console.log(schemaPassing, `schemaPassing`);

    const addUser = await usersService.addUser(schemaPassing);
    const medexUID = addUser?.medexUID;

    if (router?.query?.medexUID) {
      const patient = await usersService.getMedexUser(router?.query?.medexUID);
      let parentMedexID = patient?.medexUID;
      console.log("parent medexID", parentMedexID);
      console.log("patiemt Details", patient);
      const memberExist = iamService.getFamilyTags(medexUID);
      console.log("Member Exist", memberExist);

      if (patient?.medexUID != medexUID) {
        const memberExist = await iamService.getFamilyTags(patient?.medexUID);
        console.log("Member Exist", memberExist.data.familyTag);
        if (memberExist?.data?.familyTag === null) {
          console.log(
            memberExist?.data?.familyTag?.family,
            "memberExist.family"
          );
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
          console.log("family tagging", objfamily);
        } else {
          console.log(memberExist?.data?.familyTag, "memberExist.family");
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
          console.log("family tagging-1", familySchema);
          const objfamily = await iamService.postFamilyTags({
            ...familySchema,
          });
          console.log("family tagging", objfamily);
        }
        Router.push(`/customer/${patient?.medexUID}`);
      } else {
        setAlertMessage("You cannot tag yourself");
        setAlertMessageStatus(true);
      }
    }

    let smsPatientName =
      schemaPassing?.appUserInfo?.title === "Baby" &&
      (schemaPassing?.appUserInfo?.firstName === undefined ||
        schemaPassing?.appUserInfo?.firstName === null)
        ? schemaPassing?.appUserInfo?.babyOf
        : schemaPassing?.appUserInfo?.middleName
        ? schemaPassing?.appUserInfo?.firstName +
          " " +
          schemaPassing?.appUserInfo?.middleName +
          " " +
          schemaPassing?.appUserInfo?.lastName
        : schemaPassing?.appUserInfo?.firstName +
          " " +
          schemaPassing?.appUserInfo?.lastName;
    let smsSchema: any = {
      userReferenceId: addUser?.medexUID ? addUser?.medexUID : "MEDEX",
      phone: schemaPassing?.appUserInfo?.mobileNumber,
      templateId: "ahll_patient_registration",
      templateData: {
        patientName: smsPatientName,
        centerName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
      },
    };
    if (router?.query?.userPhoneNumber) {
      sendEmail(schemaPassing?.appUserInfo?.communication.emailId, medexUID);
    }
    communicationService.sendSMS(smsSchema);
    setMedexUID(medexUID);
    settingRoutesAfterRegistration(medexUID);
  };
  const sendEmail = async (emailId: any, medexUID: any) => {
    var emailTemplate = `<!DOCTYPE html>
    <html>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
  
  <body>
  
    
  <div style="float: right; margin-right:10px; margin-top:20px">
  <a href="${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}//emailVerification/emailVerification.html?medexUID={{medexUID}}&token={{authToken}}&url=${process.env.NEXT_PUBLIC_MEDEX_IAM}" style="background-color: #4caf50;
  border: none;
   color: white;
   padding: 10px 25px;
   text-align: center;
   text-decoration: none;
   display: inline-block;
   font-size: 16px;
   border-radius: 10px;
   margin: 4px 2px;
   cursor: pointer;">Take Action</a>
      </div>
    <p style="font-size: 20px";>Dear Authoriser, please  Kindly validate your EmailId. </p>
    <br />
    <div>
    <hr>
    <div>
  </body>
  
    </html>`;

    let token = localStorage.getItem("exchangeToken");

    var data: any = {
      medexUID: medexUID ? medexUID : schemaData?.medexUID,
      authToken: token,
    };
    let template = Handlebars.compile(emailTemplate);

    let finalTemplateData: any = template(data);
    console.log(finalTemplateData, data, `finalTemplateData`);
    let emailBody = {
      emails: [
        {
          templateId: "email_trigger",
          email: emailId,
          subject: "Validate Email",
          templateData: String(finalTemplateData),
        },
      ],
    };

    await ordersService
      .approvalEmailTriggering(emailBody.emails)
      .then((res: any) => {
        console.log(finalTemplateData, res, "ResponseMail");
        // setTitleDatavalue("Mail Sent You For Verification Successfully");
        // setOpen(true);
      });
  };
  const cancelButtonFun = () => {
    if (router?.query?.prismUHId) {
      router.push(`/customer/${schemaData.medexUID}`);
    } else if (editStatus) {
      router.push(`/customer/${schemaData.medexUID}`);
    } else {
      router.push(`/home`);
    }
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
  const scrollToBottom = () => {
    itemInfoEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const getAddressByPincode = async (e: any) => {
    if (addressChecked) {
      setPermanentAddressAsTemporaryAddress(true);
      let tempSchemaData = { ...schemaData };
      tempSchemaData.appUserInfo.permanentAddress =
        tempSchemaData?.appUserInfo?.temporaryAddress;
      setSchemaData(tempSchemaData);
    } else {
      setAddressChecked(false);
      setPermanentAddressAsTemporaryAddress(false);
    }

    setSearchPincode(e.target.value);
    //setSearchPincode(selectedAddress?.pincode)
    setAddressSearch(e.target.value);
    setSearchArea(selectedAddress?.localityName);

    await iamService
      .getPostalLocations(e.target.value)
      .then((response: any) => {
        setLocationData(response?.data?.postal_locations ?? []);
      });
  };

  const getAddressByArea = async (e: any) => {
    if (addressChecked) {
      setPermanentAddressAsTemporaryAddress(true);
      let tempSchemaData = { ...schemaData };
      tempSchemaData.appUserInfo.permanentAddress =
        tempSchemaData?.appUserInfo?.temporaryAddress;
      setSchemaData(tempSchemaData);
    } else {
      setAddressChecked(false);
      setPermanentAddressAsTemporaryAddress(false);
    }

    // setSearchPincode(e.target.value);
    setSearchArea(e.target.value);
    setSearchArea(selectedAddress?.localityName);
    setAddressSearch(e.target.value);
    setSearchPincode(selectedAddress?.pincode);
    // setSearchArea(selectedAddress?.localityName);

    await iamService
      .getPostalLocations(e.target.value)
      .then((response: any) => {
        setLocationData(response?.data?.postal_locations ?? []);
      });
  };

  const getAddressByPincodePermanentAddress = async (e: any) => {
    setSearchPermanentPincode(e.target.value);
    setSelectedPermanentAddress(e.target.value);
    setSearchPermanentArea(selectedAddress?.localityName);

    await iamService
      .getPostalLocations(e.target.value)
      .then((response: any) => {
        setLocationData(response?.data?.postal_locations ?? []);
      });
    console.log(locationData, "zxcvbm");
  };

  const onSelectedPincode = (item: any) => {
    console.log(item?.pincode?.toString()?.length, "thnbgfcsd");
    //setSearchPincode(item?.pincode)
    setSelectedAddress(item);
    setSearchPincode(item?.pincode);
    setSearchArea(item?.localityName);
  };
  const onSelectedArea = (item: any) => {
    setSelectedAddress(item);
    setSearchArea(item?.localityName);
    setSearchPincode(item?.pincode);
    // setSearchArea(item);
  };

  const getAddressByAreaPermanentAddress = async (e: any) => {
    setSearchPermanentPincode(selectedPermanentAddress?.pincode);
    setSelectedPermanentAddress(e.target.value);
    setSearchPermanentArea(e.target.value);

    await iamService
      .getPostalLocations(e.target.value)
      .then((response: any) => {
        setLocationData(response?.data?.postal_locations ?? []);
      });
    console.log(locationData, "zxcvbm");
  };

  const onSelectedPincodePermanent = (item: any) => {
    //setSearchPincode(item.target.valu)
    setSearchPermanentPincode(item?.pincode);
    setSearchPermanentArea(item?.localityName);
    setSelectedPermanentAddress(item);
  };

  const onSelectedAreaPermanent = (item: any) => {
    setSearchPermanentPincode(item?.pincode);
    setSearchPermanentArea(item?.localityName);
    setSelectedPermanentAddress(item);
  };

  console.log(searchPermanentArea, searchPermanentPincode, "098765");

  const getCity = (e: any) => {
    setSearchCity(selectedAddress?.district);
  };

  const ValidationsForDobFeilds = () => {
    console.log(schemaData, "schemaData?.dobInEpoch");
    if (
      !(schemaData?.appUserInfo?.dobInEpoch
        ? schemaData?.appUserInfo?.dobInEpoch
        : generalDetails?.dobInEpoch) ||
      !(ageYear || ageMonth || ageDay)
    ) {
      setDobValidation(true);
      setAlertMessage("Please select the date of birth");
      setAlertMessageStatus(true);
      return;
    } else {
      setDobValidation(false);
      return;
    }
  };
  const ValidationForPincodeFeilds = () => {
    if (!selectedAddress?.pincode) {
      setPincodeValidation(true);
      return;
    } else {
      setPincodeValidation(false);
      return;
    }
  };
  const ValidationForPermanentPincodeFeild = () => {
    if (!selectedPermanentAddress?.pincode) {
      setParmanentPincodeValidation(true);
      return;
    } else {
      setParmanentPincodeValidation(false);
      return;
    }
  };

  dayjs.extend(customParseFormat);
  dayjs.extend(timezone);
  dayjs.extend(localizedFormat);
  dayjs.extend(advancedFormat);
  dayjs.extend(weekday);
  dayjs.extend(localeData);
  dayjs.extend(weekOfYear);
  dayjs.extend(weekYear);

  const dateFormat = "YYYY/MM/DD";
  const weekFormat = "MM/DD";
  const monthFormat = "YYYY/MM";

  /** Manually entering any of the following formats will perform date parsing */
  const dateFormatList = ["DD/MM/YYYY", "DD/MM/YY", "DD-MM-YYYY", "DD-MM-YY"];

  const customFormat: DatePickerProps["format"] = (value) =>
    `custom format: ${value.format(dateFormat)}`;

  const customWeekStartEndFormat: DatePickerProps["format"] = (value) =>
    `${dayjs(value).startOf("week").format(weekFormat)} ~ ${dayjs(value)
      .endOf("week")
      .format(weekFormat)}`;

  const onSubmit = async (e: any) => {
    const dateString = generalDetails?.dob;
    const formatString = "DD/MM/YYYY";
    const timestamp = moment.utc(dateString, formatString).valueOf() / 1000;
    console.log(timestamp, generalDetails?.dob, "tempDobInEpoch");

    let uhidForUser = prismUHID;

    let fdeFeedback = [];
    let consentFormUrl = [];
    if (!validateIdentificationNumber) {
      setAlertMessage("Identification number is not valid");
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
      console.log(
        "e.dob",
        e.dob,
        e.dobInEpoch ? e.dobInEpoch : generalDetails?.dobInEpoch
      );
      console.log("e.dob ageyyy", ageYear);
      console.log("e.dob agem", ageMonth);

      setDobValidation(true);
      setAlertMessage("Please select the date of birth");
      setAlertMessageStatus(true);
      return;
    }

    console.log(e, "value of form");

    personalInfo = {
      nextToKinName: e.nextToKinName,
      nextToKinRelation: e.nextToKinRelation,
      nextToKinPhoneNo: e.nextToKinPhoneNo,
      nextToKinAddress: e.nextToKinAddress,
      mothersName: e.mothersName,
      // religion: e.religion,
      caste: "",
      maritalStatus: e.MaritalStatus,
      occupation: e.occupation,
      education: e.education,
    };
    identificationDetails = {
      aadharNumber:
        e?.addressProof === "Aadhar Number" ? e.IdentificationNumber : " ",
      addressProof: e?.addressProof,
      addressProofNumber: e.IdentificationNumber,
      passportNumber: e.passportNumber,
      passportExpiryDate: e.passportExpiryDate,
      addressAsPerPassportNumber: e.addressAsPerPassportNumber,
      accompaniedBy: e.accompaniedBy,
      policeBatchNumber: e.policeBatchNumber,
      additionalIformation: e.additionalIformation,
      docsForInterationalCustomer: docsUrlForInternationalCustomerType,
      isCustomerDomestic: isCustomerDomestic,
      isCustomerInternational: isCustomerInternational,
      isCustomerVip: isCustomerVip,
      employeeNumberRequired: employeeNumberRequired,
      addressChecked: addressChecked,
      isCustomerMlc: isCustomerMlc,
      docsForMlcCustomer: docsUrlForMlcCustomerType,
      docsForVipCustomer: docsUrlForVipCustomerType,
    };
    if (deleteDocStatus) {
      schemaEmployerInfo = {
        employerName: employerNameId.name,
        employeeId: e.EmployeeId,
        employerId: employerNameId.id,
        employerTpa: e.employerTpa,
        insurance: e.insurance,
        planStarted: e.planStarted,
        planEnded: e.planEnded,
        planLimit: e.planLimit,
        policyHolder: e.policyHolder,
        policyHolderRelation: e.policyHolderRelation,
        policyNumber: e.policyNumber,
        coPay: e.coPay,
        availableLimit: e.availableLimit,
      };
    } else {
      schemaEmployerInfo = {
        employerName: employerNameId.name,
        employeeId: e.EmployeeId,
        employerId: employerNameId.id,
        documents: docsUrl,
        employerTpa: e.employerTpa,
        insurance: e.insurance,
        planStarted: e.planStarted,
        planEnded: e.planEnded,
        planLimit: e.planLimit,
        policyHolder: e.policyHolder,
        policyHolderRelation: e.policyHolderRelation,
        policyNumber: e.policyNumber,
        coPay: e.coPay,
        availableLimit: e.availableLimit,
      };
    }

    if (deleteSponsor) {
      schemaEmployerInfo.employerName = "";
      schemaEmployerInfo.employeeId = "";
      schemaEmployerInfo.employerId = "";
      schemaEmployerInfo.documents = [];
      schemaEmployerInfo.insurance = "";
    }

    // if(employerId == "none" && employerName == "none"){
    //   schemaEmployerInfo = {
    //     employerName: '',
    //     employeeId: '',
    //     employerId: '',
    //     documents: '',
    //     insurance: '',

    //   };
    // }

    temporaryAddress = {
      address:
        selectedAddress?.localityName +
        " " +
        searchCity +
        " " +
        searchState +
        " " +
        searchCountry +
        " " +
        searchPincode,

      location: searchLocation,
      area: selectedAddress?.localityName,
      city: searchCity,
      state: searchState,
      country: searchCountry,
      pincode: searchPincode,
    };

    schemaGeneralDetails = {
      title: e.title,
      mobileNumber: phoneNumber,
      altMobileNumber: e.altMobileNumber,
      firstName: e.firstName,
      lastName: e.lastName,
      middleName: e.middleName,
      fullName: utilService.getDisplayName(
        e.title,
        "",
        e.firstName,
        e.middleName,
        e.lastName,
        e.babyOf
      ),
      babyOf: e.babyOf,
      age: ageYear,
      ageDay: ageDay,
      ageMonth: ageMonth,
      ageYear: ageYear,
      dobInEpoch: generalDetails?.dobInEpoch
        ? generalDetails?.dobInEpoch
        : timestamp
        ? timestamp
        : e.dobInEpoch,
      ahllDobInEpoch: generalDetails?.dobInEpoch
        ? generalDetails?.dobInEpoch
        : timestamp
        ? timestamp
        : e.dobInEpoch,
      gender: userGender,
      email: e.emailId,
      dob: generalDetails?.dob ? generalDetails?.dob : e.dob,
      bloodGroup: e.bloodGroup,
      WorkSector: e.WorkSector,
      citizenship: "Indian",
      incomeGroup: e.incomeGroup,
      isCurrentAddressPermanent: true,
      isConsentGiven: isConsentGiven,
      hideParmanentAddress: hideParmanentAddress,
      addressChecked: addressChecked,
      isDateAuthentic: isDateAuthentic,
      consentFormUrl: consentFormBloburl,
      communication: {
        emailId: e.emailId,
        isEmailVerified: false,
      },
      dp: url,
      preferredLanguage: e.preferredLanguage,
    };

    permanentAddress = {
      address:
        selectedPermanentAddress?.localityName +
        " " +
        searchPermanentCity +
        " " +
        searchPermanentState +
        " " +
        searchPermanentCountry +
        " " +
        searchPermanentPincode,

      location: searchPermanentLocation,
      area: selectedPermanentAddress?.localityName,
      city: searchPermanentCity,
      state: searchPermanentState,
      country: searchPermanentCountry,
      pincode: searchPermanentPincode,
    };

    if (permanentAddressAsTemporaryAddress) {
      permanentAddress = temporaryAddress;
    }

    let registrationInfo = {
      registrationFeeStatus: paymentPreference?.preferenceInfo
        ?.isRegistrationFeeRequired
        ? MedexRegistrationStatus.PENDING_PAYMENT
        : MedexRegistrationStatus.NOT_REQUIRED,
      registrationFeeRequired: true,
      registrationFee: paymentPreference?.preferenceInfo
        ?.isRegistrationFeeRequired
        ? paymentPreference?.preferenceInfo?.registrationFee
        : 0,
    };
    if (router?.query?.prismUHId) {
      registrationInfo.registrationFeeStatus =
        schemaData?.registrationInfo?.registrationFeeStatus;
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
        console.log(
          scopesFromPreference,
          objUHIDPrefix,
          "USER_PRISM_INTEGRATION"
        );
        // setPrsimPreference(objUHIDPrefix);
        if (objUHIDPrefix === false) {
          setAlertMessageStatus(true);
          setAlertMessage(
            "Please Configure Prism Prefix AT Facility Creation "
          );
          return;
        }
      }
      uhidForUser = await generateUhidOnSubmit();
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
      appUserInfo: {
        ...schemaGeneralDetails,
        personalInfo: personalInfo,
        identificationDetails: identificationDetails,
        temporaryAddress: temporaryAddress,
        permanentAddress: permanentAddress,
        fdeFeedback: fdeFeedback,
        consentFormUrl: consentFormBloburl,
      },
      employerInfo: schemaEmployerInfo,
      registrationInfo: registrationInfo,
    };

    console.log(schemaPassing, "schemaPassing on submit", uhidForUser);

    if (schemaData?.appId) {
      schemaPassing["appId"] = schemaData?.appId;
      schemaPassing["appUserId"] = schemaData?.appUserId;
    }

    console.log(schemaPassing, "schema passing");
    console.log(
      docsUrlForInternationalCustomerType,
      "docsUrlForInternationalCustomerType"
    );

    if (schemaData?.medexUID) {
      schemaPassing["medexUID"] = schemaData?.medexUID;
    }

    setSchemaData(schemaPassing);
    if (searchPincode?.length < 6) {
      setAlertMessage("Enter valid pin code");
      setAlertMessageStatus(true);
      return;
    }
    if (searchPermanentPincode?.length < 6) {
      setAlertMessage("Enter valid pin code");
      setAlertMessageStatus(true);
      return;
    }

    if (
      schemaPassing?.appUserInfo?.temporaryAddress?.pincode === "" ||
      schemaPassing?.appUserInfo?.temporaryAddress?.pincode === null ||
      schemaPassing?.appUserInfo?.temporaryAddress?.pincode === undefined
    ) {
      setPincodeValidation(true);
      return;
    }

    if (
      schemaPassing?.appUserInfo?.permanentAddress?.pincode === "" ||
      schemaPassing?.appUserInfo?.permanentAddress?.pincode === null ||
      schemaPassing?.appUserInfo?.permanentAddress?.pincode === undefined
    ) {
      setParmanentPincodeValidation(true);
      return;
    }

    console.log(schemaPassing, "data passing");
    // if(schemaData)
    //post api call
    setLoading(true);
    postApiCallForRegistration(schemaPassing);
  };

  function addressHide(e: any) {
    if (e.target.checked) {
      setAddressChecked(true);
      setPermanentAddressAsTemporaryAddress(true);
      setHideParmanentAddress(!hideParmanentAddress);
      let tempSchemaData = { ...schemaData };
      tempSchemaData.appUserInfo.permanentAddress =
        tempSchemaData?.appUserInfo?.temporaryAddress;
      setSchemaData(tempSchemaData);
    }
    if (!e.target.checked) {
      setAddressChecked(false);
      setPermanentAddressAsTemporaryAddress(false);
      setHideParmanentAddress(!hideParmanentAddress);
    }
  }

  const [generalDetails, setGeneralDetails] = useState<any>({
    title: "",
    mobileNumber: phoneNumber,
    altMobileNumber: "",
    firstName: "",
    lastName: "",
    middleName: "",
    babyOf: "",
    age: ageYear,
    dobInEpoch: "",
    ahllDobInEpoch: "",
    gender: "",
    dob: "",
    bloodGroup: "",
    WorkSector: "",
    citizenship: "",
    incomeGroup: "",
    isCurrentAddressPermanent: true,
    communication: {
      emailId: "",
    },
    dp: "",
  });

  const [employerInfo, setEmployerInfo] = useState<any>({
    employerName: "",
    employeeId: "",
    employerId: "",
    documents: [],
  });

  const [documentsForCustomerType, setDocumetsForCustomerType] = useState<any>({
    internationalCustomerDocument: "",
    MlcCustomerDocument: "",
    VipCustomerDocument: "",
  });

  const videoConstraints = {
    width: 3000,
    height: 1000,
    facingMode: "user",
  };

  const nanoIdFun = customAlphabet("0123456789ABCDEGHIJKLMNOQRSTUVWYZ", 12);

  const genders = ["Male", "Female", "Other"];

  const uploadDocumentsForInternationalCustomerType = async (event: any) => {
    setLoading(true);
    const file = event.target.files;
    let reader = new FileReader();
    reader.readAsDataURL(file[0]);
    reader.onload = (e) => {
      const imageDataForCustomerType = { file: e.target?.result };
      setInternationalCustomerTypeDocumets(imageDataForCustomerType);
    };
    const formData = new FormData();
    formData.append("file", file[0]);
    const photoid = nanoid();
    const data = {
      photoid: photoid,
      thumbnailWidth: 65,
      thumbnailHeight: 65,
      file: formData,
    };
    const uploadResultForCustomerType = await blobService.uploadBlob(data);
    const result = JSON.parse(JSON.stringify(uploadResultForCustomerType));
    setBlobUrl(result.data.data.blobUrl);

    let passUrlToMedex: any = {
      name: result?.data?.data?.extraInfo?.fileOriginalName,
      url: result?.data?.data?.blobUrl,
    };
    // setEmployerInfo(employerInfo);

    setPassUrlForMedex(passUrlToMedex);
    const tempDocsDataForInternationalCustomerType: any = [passUrlToMedex];
    documentsForCustomerType.internationalCustomerDocument =
      tempDocsDataForInternationalCustomerType;
    setDocsUrlForInternationalCustomerType(
      tempDocsDataForInternationalCustomerType
    );

    let tempSchemaData = { ...schemaData };
    tempSchemaData.identificationDetails = documentsForCustomerType;
    setSchemaData(tempSchemaData);

    // setApiSchemaData(apiSchemaData);
    setLoading(false);
    console.log(
      tempDocsDataForInternationalCustomerType,
      "tempDocsDataForInternationalCustomerType"
    );
  };

  console.log(
    docsUrlForInternationalCustomerType,
    "docsUrlForInternationalCustomerType"
  );

  const uploadDocumentsForMlcCustomerType = async (event: any) => {
    setLoading(true);
    const file = event.target.files;
    let reader = new FileReader();
    reader.readAsDataURL(file[0]);
    reader.onload = (e) => {
      const imageDataForCustomerType = { file: e.target?.result };
      setMlcCustomerTypeDocument(imageDataForCustomerType);
    };
    const formData = new FormData();
    formData.append("file", file[0]);
    const photoid = nanoid();
    const data = {
      photoid: photoid,
      thumbnailWidth: 65,
      thumbnailHeight: 65,
      file: formData,
    };
    const uploadResultForMlcCustomerType = await blobService.uploadBlob(data);
    const result = JSON.parse(JSON.stringify(uploadResultForMlcCustomerType));
    setBlobUrl(result.data.data.blobUrl);

    let passUrlToMedex: any = {
      name: result?.data?.data?.extraInfo?.fileOriginalName,
      url: result?.data?.data?.blobUrl,
    };
    setPassUrlForMedex(passUrlToMedex);
    const tempDocsDataForMlcCustomerType: any = [passUrlToMedex];
    documentsForCustomerType.DomesticCustomerDocument =
      tempDocsDataForMlcCustomerType;
    setDocsUrlForMlcCustomerType(tempDocsDataForMlcCustomerType);

    let tempSchemaData = { ...schemaData };
    tempSchemaData.identificationDetails = documentsForCustomerType;
    setSchemaData(tempSchemaData);

    // setApiSchemaData(apiSchemaData);
    setLoading(false);
  };

  const uploadDocumentsForVipCustomerType = async (event: any) => {
    setLoading(true);
    const file = event.target.files;
    let reader = new FileReader();
    reader.readAsDataURL(file[0]);
    reader.onload = (e) => {
      const imageDataForCustomerType = { file: e.target?.result };
      setVipCustomerTypeDocument(imageDataForCustomerType);
    };
    const formData = new FormData();
    formData.append("file", file[0]);
    const photoid = nanoid();
    const data = {
      photoid: photoid,
      thumbnailWidth: 65,
      thumbnailHeight: 65,
      file: formData,
    };
    const uploadResultForMlcCustomerType = await blobService.uploadBlob(data);
    const result = JSON.parse(JSON.stringify(uploadResultForMlcCustomerType));
    setBlobUrl(result.data.data.blobUrl);

    let passUrlToMedex: any = {
      name: result?.data?.data?.extraInfo?.fileOriginalName,
      url: result?.data?.data?.blobUrl,
    };
    setPassUrlForMedex(passUrlToMedex);
    const tempDocsDataForVipCustomerType: any = [passUrlToMedex];
    documentsForCustomerType.VipCustomerDocument =
      tempDocsDataForVipCustomerType;
    setDocsUrlForVipCustomerType(tempDocsDataForVipCustomerType);

    let tempSchemaData = { ...schemaData };
    tempSchemaData.identificationDetails = documentsForCustomerType;
    setSchemaData(tempSchemaData);

    // setApiSchemaData(apiSchemaData);
    setLoading(false);
  };
  console.log(docsUrlForMlcCustomerType, "docsUrlForDomesticCustomerType");

  const uploadDocuments = async (event: any) => {
    setLoading(true);
    const file = event.target.files;
    let reader = new FileReader();
    reader.readAsDataURL(file[0]);
    reader.onload = (e) => {
      const imageData = { file: e.target?.result };
      setEmployeeDocuments(imageData);
    };
    const formData = new FormData();
    formData.append("file", file[0]);
    const photoid = nanoid();
    const data = {
      photoid: photoid,
      thumbnailWidth: 65,
      thumbnailHeight: 65,
      file: formData,
    };
    const uploadResult = await blobService.uploadBlob(data);
    const result = JSON.parse(JSON.stringify(uploadResult));
    setBlobUrl(result.data.data.blobUrl);

    let passUrlToMedex: any = {
      name: result?.data?.data?.extraInfo?.fileOriginalName,
      url: result?.data?.data?.blobUrl,
    };
    // setEmployerInfo(employerInfo);

    setPassUrlForMedex(passUrlToMedex);
    const tempDocsData: any = [passUrlToMedex];
    employerInfo.documents = tempDocsData;
    setDocsUrl(tempDocsData);

    let tempSchemaData = { ...schemaData };
    tempSchemaData.employerInfo = employerInfo;
    setSchemaData(tempSchemaData);

    // setApiSchemaData(apiSchemaData);
    setLoading(false);
  };

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) {
      setUrl(imageSrc);
      generalDetails.dp = imageSrc;
      return;
    }
  }, [webcamRef]);

  const recapture = () => {
    generalDetails.dp = "";
    setUrl(null);
    capture();
  };

  const deleteDoc = (e: any) => {
    setDeleteDocStatus(true);
    let tempSchemaData = { ...schemaData };
    employerInfo.documents = [];
    setEmployerInfo(employerInfo);
    tempSchemaData.employerInfo = employerInfo;
    setSchemaData(tempSchemaData);
  };

  const deleteDocForInternationalCustomerType = (
    docsUrlForInternationalCustomerType: any
  ) => {
    console.log("calling ", docsUrlForInternationalCustomerType);
    setDocsUrlForInternationalCustomerType([]);
  };

  const deleteDocForMlcCustomerType = (e: any) => {
    setDocsUrlForMlcCustomerType([]);
  };

  const deleteDocForVipCustomerType = (e: any) => {
    setDocsUrlForVipCustomerType([]);
  };

  console.log(getScopes, "getScopes");

  const getSalutationsFromPreference = async () => {
    if (getScopes?.length > 0) {
      const scopesFromPreference = getScopes?.filter(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.SALUTATIONS
      );
      console.log(
        scopesFromPreference?.[0]?.preferenceInfo?.salutations,
        " buttonss"
      );
      let objSort = scopesFromPreference?.[0]?.preferenceInfo?.salutations; //?.sort((a: any, b: any) => a?.localeCompare(b))
      setSalutionsTitles(objSort); //
      console.log(getScopes, PREFERENCE_TYPES.SALUTATIONS, `getScopes ? `);
    }
  };

  useEffect(() => {
    (async () => {
      const sponsors = await sponsorsService.getEmployers();
      // let sponsors
      setStoreSponsorList(sponsors?.data?.employers);
      let scopesFromPreference;

      if (getScopes?.length > 0) {
        const registrationFeeScopesFromPreference = getScopes?.filter(
          (AllScopes: any) =>
            AllScopes?.preferenceType ===
            PREFERENCE_TYPES?.USER_REGISTRATION_FEE
        );
        console.log(
          registrationFeeScopesFromPreference,
          getScopes,
          " buttonss"
        );
        setPayamentPreference(registrationFeeScopesFromPreference?.[0]);
        // console.log(getScopes, PREFERENCE_TYPES.SALUTATIONS, `getScopes ? `)
      }

      // const paymentPreference = await iamService.getPreferenceByPreferenceType(
      //   PREFERENCE_TYPES.USER_REGISTRATION_FEE
      // );
      // setPayamentPreference(paymentPreference);

      getSalutationsFromPreference();
      let noneSchema = [
        {
          employerId: "none",
          employerName: "none",
        },
      ];
      sponsors?.data?.employers.push(...noneSchema);
      setSponsorsList(sponsors?.data?.employers);

      console.log(sponsorsList, "qwertyuio");

      // const salutaions = await iamService.getSalutations();
      // setSalutionsTitles(salutaions?.data?.salutations);
      // console.log(salutaions?.data?.salutations, "dhcbtewgbbdj");
      if (getScopes?.length > 0) {
        scopesFromPreference = getScopes?.filter(
          (AllScopes: any) =>
            AllScopes?.preferenceType === PREFERENCE_TYPES?.PREFIXES
        );
        const objUHIDPrefix =
          scopesFromPreference?.[0]?.preferenceInfo?.uhidConfig
            ?.sequenceType === "UHID";
        console.log(
          scopesFromPreference,
          objUHIDPrefix,
          "USER_PRISM_INTEGRATION"
        );
        // setPrsimPreference(objUHIDPrefix);
        if (objUHIDPrefix === false) {
          setAlertMessageStatus(true);
          setAlertMessage(
            "Please Configure Prism Prefix AT Facility Creation "
          );
          return;
        }
        // if (
        //   (prismPreference?.preferenceInfo?.isRequired == true ||
        //     prismPreference?.preferenceInfo?.isRequired === undefined ||
        //     prismPreference?.preferenceInfo?.isRequired === null) &&
        //   (scopesFromPreference?.[0]?.preferenceInfo?.prefix === undefined ||
        //     scopesFromPreference?.[0]?.preferenceInfo?.prefix === null ||
        //     scopesFromPreference?.[0]?.preferenceInfo?.prefix === "")
        // ) {
        //   setAlertMessageStatus(true);
        //   setAlertMessage(
        //     "Please Configure Prism Prefix AT Facility Creation "
        //   );
        //   return;
        // }
      }

      if (router.query?.prismUHId) {
        getDetailsByUhid(router.query?.prismUHId);
        setRoute(`/customer/${medexUID}`);
      } else {
        // generateUHID(scopesFromPreference); //preferenceData
        if (schemaData?.appUserInfo?.firstName?.length) {
          window.location.reload();
        }
      }

      //searchingHandler(phoneNumber);
      // getFormData();
    })();
  }, [router, router.query?.prismUHId, getScopes?.length, preferencesList]);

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

  console.log(salutionsTitles, "salutaionssalutaions");

  const employerIdInfo = (e: any) => {
    if (e?.employerType === "insurance_company") {
      setInsuranceData(e?.insurance_companies);
    }
    setDeleteSponsor(false);
    setSponsorsDetails(e);
    console.log(e, "thdfdvvvvbdg");
    setSelectedSponsor(e.employerName);
    setDeleteDocStatus(false);

    if (selectedSponsor) {
      employerNameId.name = "";
      employerNameId.id = "";
    }
    if (e.employerId == "none" && e.employerName == "none") {
      setemployeeNumberRequired(false);
      schemaEmployerInfo = {
        employerName: "",
        employeeId: "",
        employerId: "",
        documents: "",
        insurance: "",
      };
    } else {
      setemployeeNumberRequired(true);
      employerNameId.name = e?.employerName;
      employerNameId.id = e.employerId;
      let tempSchemaData = { ...schemaData };
      tempSchemaData.employerInfo.employerName = e?.employerName;
      tempSchemaData.employerInfo.employerId = e.employerId;
      setSchemaData(tempSchemaData);
    }
  };

  console.log(insuranceData, "insauranceselection");

  //const clearData = () => {
  // console.log(sponsorsDetails, "sponsorsDetails")
  // sponsorsDetails?.employerId == "none" && sponsorsDetails?.employerName == "none"
  // setemployeeNumberRequired(false)
  // schemaEmployerInfo = {
  //   employerName: '',
  //   employeeId: '',
  //   employerId: '',
  //   documents: '',
  //   insurance: '',
  // };
  //}

  const getDetailsByUhid = async (uhid: any) => {
    const patient = await usersService.getUserByUHID(uhid);
    console.log(patient, "data by uhid");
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
    }
    if (
      patient?.appUserInfo?.title == "Ms" ||
      patient?.appUserInfo?.title == "Mrs"
    ) {
      generalDetails.gender = "Female";
      setGender("Female");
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
        if (response?.data?.sequenceNo) {
          console.log(response?.data?.sequenceNo, "registrationUHID");
          tempUhid = response?.data?.sequenceNo;
        } else {
          setAlertMessage("Please Configure Prism Prefix AT Facility Creation");
          setAlertMessageStatus(true);
          return;
        }
      })
      .catch((err) => {
        console.log(err);
      });
    return tempUhid;
    // const patient = await usersService.getUserByUHID(tempUhid);
    // console.log(patient, "patientpatientpatient");

    // if (!patient) {
    //   return tempUhid
    // }
    // return patient?.data?.user?.prismUHID; //generateUhidOnSubmit()
  };

  //   const UhidFun = async () => {
  //     await ordersService
  //      .getUHIDfromSequenceNumber(
  //        loggedInUser?.decodedTokenInfo?.facility?.facilityId,
  //        "UHID",
  //        authToken
  //      )
  //      .then((response: any) => {
  //        console.log(response?.data?.sequenceNo, "registrationUHID")
  //        setPrismUHID(response?.data?.sequenceNo)
  //      })
  //      .catch((err) => {
  //        console.log(err);
  //      });
  //  };

  //   const generateUHID: any = async (prismPreference: any) => {
  //    // const nanoId = nanoIdFun();
  //     //const uhid = `${prismPreference?.[0]?.preferenceInfo?.prefix}${nanoId}`;
  //     UhidFun();
  //     const patient = await usersService.getUserByUHID(prismUHID);
  //     console.log(prismUHID,
  //       `prismPreferenceprismPreference`);
  //     if (!patient) {
  //       // setPrismUHID(prismUHID);
  //       return;
  //     }
  //     return generateUHID();
  //   };
  console.log(prismUHID, "prismUHID");

  let value: any;

  const getRegisteredData = async (patient: any) => {
    setLoading(false);
    const schemaData = patient;
    console.log(schemaData, "schemaData in edit");
    if (router?.query?.prismUHId) {
      let dob = dateNew(schemaData?.appUserInfo?.dobInEpoch);
      // getAge(dob);
      dobInEpochToAge(dob);
      const pincode = schemaData?.appUserInfo?.temporaryAddress?.pincode;
      selectedAddress.pincode = pincode;
      setSearchPincode(selectedAddress.pincode);
      const Permanentpincode =
        schemaData?.appUserInfo?.permanentAddress?.pincode;
      selectedPermanentAddress.pincode = Permanentpincode;
      const area = schemaData?.appUserInfo?.temporaryAddress?.area;
      selectedAddress.area = area;
      selectedAddress.localityName =
        schemaData?.appUserInfo?.temporaryAddress?.area;
      selectedPermanentAddress.localityName =
        schemaData?.appUserInfo?.permanentAddress?.area;
      setSearchArea(selectedAddress?.localityName);
      setSearchPermanentArea(selectedPermanentAddress?.localityName);
      setSearchPermanentPincode(selectedPermanentAddress.pincode);
      setPhoneNumber(schemaData?.appUserInfo?.mobileNumber);
      setSelectedSponsor(schemaData?.employerInfo?.employerName);
      setPatientAge(schemaData?.appUserInfo?.age);
      setDocsUrl(schemaData?.employerInfo?.documents);
      setIsCustomerDomestic(
        schemaData?.appUserInfo?.identificationDetails?.isCustomerDomestic
      );
      setIsCustomerInternational(
        schemaData?.appUserInfo?.identificationDetails?.isCustomerInternational
      );
      setemployeeNumberRequired(
        schemaData?.appUserInfo?.identificationDetails?.employeeNumberRequired
      );
      setIsCustomerMlc(
        schemaData?.appUserInfo?.identificationDetails?.isCustomerMlc
      );
      setIsCustomerVip(
        schemaData?.appUserInfo?.identificationDetails?.isCustomerVip
      );
      setAddressChecked(schemaData?.appUserInfo?.addressChecked);
      setIsConsentGiven(schemaData?.appUserInfo?.isConsentGiven);
      setHideParmanentAddress(schemaData?.appUserInfo?.hideParmanentAddress);
      setIsDateAuthentic(schemaData?.appUserInfo?.isDateAuthentic);
      setDocsUrlForInternationalCustomerType(
        schemaData?.appUserInfo?.identificationDetails
          ?.docsForInterationalCustomer
      );
      setDocsUrlForMlcCustomerType(
        schemaData?.appUserInfo?.identificationDetails?.docsForMlcCustomer
      );
      setDocsUrlForVipCustomerType(
        schemaData?.appUserInfo?.identificationDetails?.docsForVipCustomer
      );
      setConsentFormBloburl(schemaData?.appUserInfo?.consentFormUrl);
      setIdentificatioinNumber(
        schemaData?.appUserInfo?.identificationDetails?.addressProofNumber
      );
      let tempSchemaData = { ...schemaData };
      let epochInDob = convertEpochToDob(schemaData?.appUserInfo?.dobInEpoch);
      tempSchemaData.appUserInfo.dob = epochInDob;
      setSchemaData(tempSchemaData);
      setUrl(schemaData?.appUserInfo?.dp);
      if (
        schemaData?.appUserInfo?.title == "Mr" ||
        schemaData?.appUserInfo?.title == "Master"
      ) {
        generalDetails.gender = "Male";
        setGender("Male");
      }
      if (
        schemaData?.appUserInfo?.title == "Ms" ||
        schemaData?.appUserInfo?.title == "Mrs"
      ) {
        generalDetails.gender = "Female";
        setGender("Female");
      }
      if (schemaData?.appUserInfo?.title == "Mx") {
        setGender("Other");
      }
      if (schemaData?.appUserInfo?.title == "Baby") {
        setGender(schemaData?.appUserInfo?.gender);
      }
      if (schemaData?.appUserInfo?.title == "Dr") {
        setGender(schemaData?.appUserInfo?.gender);
      }
      if (schemaData?.appUserInfo?.title == "Master") {
        setGender(schemaData?.appUserInfo?.gender);
      }

      if (
        schemaData?.appUserInfo?.title == "" ||
        schemaData?.appUserInfo?.title == null ||
        schemaData?.appUserInfo?.title == undefined
      ) {
        setInputDisabledTitle(false);
      } else {
        setInputDisabledTitle(true);
      }

      if (
        schemaData?.appUserInfo?.title == "Baby" ||
        schemaData?.appUserInfo?.title == "Baby" ||
        schemaData?.appUserInfo?.title == "Baby"
      ) {
        setInputDisabledTitle(false);
      }

      if (
        schemaData?.appUserInfo?.firstName == "" ||
        schemaData?.appUserInfo?.firstName == null ||
        schemaData?.appUserInfo?.lastName == undefined
      ) {
        setInputDisabledFName(false);
      } else {
        setInputDisabledFName(true);
      }

      if (
        schemaData?.appUserInfo?.middleName == "" ||
        schemaData?.appUserInfo?.middleName == null ||
        schemaData?.appUserInfo?.middleName == undefined
      ) {
        setInputDisabledMName(false);
      } else {
        setInputDisabledMName(true);
      }
      if (
        schemaData?.appUserInfo?.babyOf == "" ||
        schemaData?.appUserInfo?.babyOf == null ||
        schemaData?.appUserInfo?.babyOf == undefined
      ) {
        setInputDisabledBPName(false);
      } else {
        setInputDisabledBPName(true);
      }

      if (
        schemaData?.appUserInfo?.communication?.emailId == "" ||
        schemaData?.appUserInfo?.communication?.emailId == null ||
        schemaData?.appUserInfo?.communication?.emailId == undefined
      ) {
        setInputDisabledEmail(false);
      } else {
        setInputDisabledEmail(true);
      }
      if (
        schemaData?.appUserInfo?.lastName == "" ||
        schemaData?.appUserInfo?.lastName == null ||
        schemaData?.appUserInfo?.lastName == undefined
      ) {
        setInputDisabledLName(false);
      } else {
        setInputDisabledLName(true);
      }
      if (
        schemaData?.appUserInfo?.age == "" ||
        schemaData?.appUserInfo?.age == null ||
        schemaData?.appUserInfo?.age == undefined ||
        schemaData?.appUserInfo?.dob == "" ||
        schemaData?.appUserInfo?.dob == null ||
        schemaData?.appUserInfo?.dob == undefined
      ) {
        setInputDisabledDOB(false);
      } else {
        setInputDisabledDOB(true);
      }

      if (
        schemaData?.appUserInfo?.gender == "" ||
        schemaData?.appUserInfo?.gender == null ||
        schemaData?.appUserInfo?.gender == undefined
      ) {
        setInputDisabledGender(true);
      } else {
        setInputDisabledGender(false);
      }
      if (
        schemaData?.appUserInfo?.ageDay == 0 ||
        schemaData?.appUserInfo?.ageDay == "" ||
        schemaData?.appUserInfo?.ageDay == null ||
        schemaData?.appUserInfo?.ageDay == undefined
      ) {
        setInputDisabledDOB(false);
      } else {
        setInputDisabledDOB(true);
      }
      // if(schemaData?.appUserInfo?.ageMonth == 0 || schemaData?.appUserInfo?.ageMonth == '' || )

      //setGender(schemaData?.appUserInfo?.gender);
      employerNameId.name = schemaData?.employerInfo?.employerName;
      employerNameId.id = schemaData?.employerInfo?.employerId;
      generalDetails.dobInEpoch = tempSchemaData?.appUserInfo?.dobInEpoch;

      const tempInsuranceInfo = schemaData?.employerInfo?.insurance_companies;
      console.log(
        schemaData?.employerInfo,
        "schemaData?.employerInfo while setting"
      );
      setInsuranceData(tempInsuranceInfo);
      setInputValueForEmpId(schemaData?.employerInfo?.employeeId);
      setInputValueForInsurance(schemaData?.employerInfo?.insurance);

      reset({
        title: editStatus === "true" ? schemaData?.appUserInfo?.title : null,
        babyOf: editStatus === "true" ? schemaData?.appUserInfo?.babyOf : null,
        firstName:
          editStatus === "true" ? schemaData?.appUserInfo?.firstName : null,
        middleName:
          editStatus === "true" ? schemaData?.appUserInfo?.middleName : null,
        lastName:
          editStatus === "true" ? schemaData?.appUserInfo?.lastName : null,
        gender: editStatus === "true" ? schemaData?.appUserInfo?.gender : null,
        dobInEpoch:
          editStatus === "true"
            ? schemaData.appUserInfo.ahllDobInEpoch
              ? schemaData.appUserInfo.ahllDobInEpoch
              : schemaData.appUserInfo.dobInEpoch
            : null,
        ahllDobInEpoch:
          editStatus === "true" ? schemaData.appUserInfo.ahllDobInEpoch : null,
        age: editStatus === "true" ? schemaData?.appUserInfo?.age : null,
        ageDay: editStatus === "true" ? schemaData?.appUserInfo?.ageDay : null,
        ageMonth:
          editStatus === "true" ? schemaData?.appUserInfo?.ageMonth : null,
        ageYear:
          editStatus === "true" ? schemaData?.appUserInfo?.ageMonth : null,
        mobileNumber:
          editStatus === "true" ? schemaData?.appUserInfo?.mobileNumber : null,
        altMobileNumber:
          editStatus === "true"
            ? schemaData?.appUserInfo?.altMobileNumber
            : null,
        emailId:
          editStatus === "true"
            ? schemaData?.appUserInfo?.communication?.emailId
            : null,
        isEmailVerified:
          editStatus === "true"
            ? schemaData?.appUserInfo?.communication?.isEmailVerified
            : null,
        bloodGroup:
          editStatus === "true" ? schemaData?.appUserInfo?.bloodGroup : null,
        WorkSector:
          editStatus === "true" ? schemaData?.appUserInfo?.WorkSector : null,
        dob: editStatus === "true" ? schemaData?.appUserInfo?.dob : null,
        incomeGroup:
          editStatus === "true" ? schemaData?.appUserInfo?.incomeGroup : null,
        relationType:
          editStatus === "true"
            ? schemaData?.appUserInfo?.personalInfo?.relationType
            : null,
        relativeName:
          editStatus === "true"
            ? schemaData?.appUserInfo?.personalInfo?.relativeName
            : null,
        mothersName:
          editStatus === "true"
            ? schemaData?.appUserInfo?.personalInfo?.mothersName
            : null,
        nextToKinAddress:
          editStatus === "true"
            ? schemaData?.appUserInfo?.personalInfo?.nextToKinAddress
            : null,
        nextToKinName:
          editStatus === "true"
            ? schemaData?.appUserInfo?.personalInfo?.nextToKinName
            : null,
        nextToKinPhoneNo:
          editStatus === "true"
            ? schemaData?.appUserInfo?.personalInfo?.nextToKinPhoneNo
            : null,
        nextToKinRelation:
          editStatus === "true"
            ? schemaData?.appUserInfo?.personalInfo?.nextToKinRelation
            : null,
        preferredLanguage:
          editStatus === "true"
            ? schemaData?.appUserInfo?.preferredLanguage
            : null,
        caste:
          editStatus === "true"
            ? schemaData?.appUserInfo?.personalInfo?.caste
            : null,
        MaritalStatus:
          editStatus === "true"
            ? schemaData?.appUserInfo?.personalInfo?.maritalStatus
            : null,
        occupation:
          editStatus === "true"
            ? schemaData?.appUserInfo?.personalInfo?.occupation
            : null,
        education:
          editStatus === "true"
            ? schemaData?.appUserInfo?.personalInfo?.education
            : null,
        addressProof:
          editStatus === "true"
            ? schemaData?.appUserInfo?.identificationDetails?.addressProof
            : null,
        aadharNumber:
          editStatus === "true"
            ? schemaData?.appUserInfo?.identificationDetails?.aadharNumber
            : null,
        IdentificationNumber:
          editStatus === "true"
            ? schemaData?.appUserInfo?.identificationDetails?.addressProofNumber
            : null,
        addressAsPerPassportNumber:
          editStatus === "true"
            ? schemaData?.appUserInfo?.identificationDetails
                ?.addressAsPerPassportNumber
            : null,
        passportExpiryDate:
          editStatus === "true"
            ? schemaData?.appUserInfo?.identificationDetails?.passportExpiryDate
            : null,
        passportNumber:
          editStatus === "true"
            ? schemaData?.appUserInfo?.identificationDetails?.passportNumber
            : null,
        policeBatchNumber:
          editStatus === "true"
            ? schemaData?.appUserInfo?.identificationDetails?.policeBatchNumber
            : null,
        accompaniedBy:
          editStatus === "true"
            ? schemaData?.appUserInfo?.identificationDetails?.accompaniedBy
            : null,
        additionalIformation:
          editStatus === "true"
            ? schemaData?.appUserInfo?.identificationDetails
                ?.additionalIformation
            : null,
        area:
          editStatus === "true"
            ? schemaData?.appUserInfo?.temporaryAddress?.area
            : null,
        location:
          editStatus === "true"
            ? schemaData?.appUserInfo?.temporaryAddress?.location
            : null,
        city:
          editStatus === "true"
            ? schemaData?.appUserInfo?.temporaryAddress?.city
            : null,
        state:
          editStatus === "true"
            ? schemaData?.appUserInfo?.temporaryAddress?.state
            : null,
        country:
          editStatus === "true"
            ? schemaData?.appUserInfo?.temporaryAddress?.country
            : null,
        pincode:
          editStatus === "true"
            ? schemaData?.appUserInfo?.temporaryAddress?.pincode
            : null,
        parmanentarea:
          editStatus === "true"
            ? schemaData?.appUserInfo?.permanentAddress?.area
            : null,
        permanentlocation:
          editStatus === "true"
            ? schemaData?.appUserInfo?.permanentAddress?.location
            : null,
        parmanentcity:
          editStatus === "true"
            ? schemaData?.appUserInfo?.permanentAddress?.city
            : null,
        parmenentstate:
          editStatus === "true"
            ? schemaData?.appUserInfo?.permanentAddress?.state
            : null,
        permanentCountry:
          editStatus === "true"
            ? schemaData?.appUserInfo?.permanentAddress?.country
            : null,
        permanentPincode:
          editStatus === "true"
            ? schemaData?.appUserInfo?.permanentAddress?.pincode
            : null,
        employerName:
          editStatus === "true" ? schemaData?.employerInfo?.employerName : null,
        employerTpa:
          editStatus === "true" ? schemaData?.employerInfo?.employerTpa : null,
        insurance:
          editStatus === "true" ? schemaData?.employerInfo?.insurance : null,
        planLimit:
          editStatus === "true" ? schemaData?.employerInfo?.planLimit : null,
        availableLimit:
          editStatus === "true"
            ? schemaData?.employerInfo?.availableLimit
            : null,
        policyNumber:
          editStatus === "true" ? schemaData?.employerInfo?.policyNumber : null,
        policyHolder:
          editStatus === "true" ? schemaData?.employerInfo?.policyHolder : null,
        policyHolderRelation:
          editStatus === "true"
            ? schemaData?.employerInfo?.policyHolderRelation
            : null,
        coPay: editStatus === "true" ? schemaData?.employerInfo?.coPay : null,
        planStarted:
          editStatus === "true" ? schemaData?.employerInfo?.planStarted : null,
        planEnded:
          editStatus === "true" ? schemaData?.employerInfo?.planEnded : null,
        EmployeeId:
          editStatus === "true" ? schemaData?.employerInfo?.employeeId : null,
        employerId:
          editStatus === "true" ? schemaData?.employerInfo?.employerId : null,
        DocumentName:
          editStatus === "true"
            ? schemaData?.employerInfo?.documents?.name
            : null,
        DocumentUrl:
          editStatus === "true"
            ? schemaData?.employerInfo?.documents?.url
            : null,
        documents:
          editStatus === "true" ? schemaData?.employerInfo?.documents : null,
        consentFormUrl:
          editStatus === "true"
            ? schemaData?.appUserInfo?.consentFormUrl
            : null,
      });
      if (schemaData?.appUserInfo?.title == "Baby") {
        setBabyField(true);
      }
    }
  };

  console.log(searchArea, searchPermanentArea, "arethsesaddress coming");

  var toSet = false;
  if (editStatus === "true") {
    console.log(
      "date value setting here 1",
      schemaData?.appUserInfo?.ahllDobInEpoch
    );
    console.log("date setting heres");
    dateValue = dateNewc(
      schemaData?.appUserInfo?.ahllDobInEpoch
        ? moment(schemaData?.appUserInfo?.ahllDobInEpoch * 1000).unix()
        : moment(schemaData?.appUserInfo?.dobInEpoch * 1000).unix()
    );
  } else {
    console.log("date value setting setting in 2");
    dateValue = generalDetails?.dobInEpoch
      ? dateNewr(moment(generalDetails?.dobInEpoch * 1000).unix())
      : dateNewr(moment(generalDetails?.dobInEpoch * 1000).unix());
    console.log("date value setting here 2", dateValue);
  }
  if (isComingFromEditAsBaby) {
    console.log("date value setting etting in 3");

    dateValue = generalDetails?.dobInEpoch
      ? dateNewr(moment(generalDetails?.dobInEpoch * 1000).unix())
      : dateNewr(moment(generalDetails?.dobInEpoch * 1000).unix());
    console.log("date value setting here 222", dateValue);
  }

  useEffect(() => {
    if (ageMonth == -1) {
      setAgeMonth(11);
    }
  }, [ageMonth]);

  const calculateAgeOfBaby = (dob: any) => {
    console.log("inside calculate ageofbaby");
    const now = new Date();
    const birthDate = new Date(dob);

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
        console.log(`${monthsDiff} months and ${days} days`);
        break;
      case monthsDiff > 36 && years <= 3:
        const totalDays = Math.floor((now - birthDate) / (1000 * 60 * 60 * 24));
        const yearsInDays = years * 365;
        const remainingDays = totalDays - yearsInDays;
        months = Math.floor(remainingDays / 30);
        days = remainingDays % 30;
        console.log(
          `${years} years, ${Math.floor(remainingDays / 30)} months, ${
            remainingDays % 30
          } days`
        );
        break;
      case monthsDiff > 36 && years > 3:
        console.log(`${years} years, ${months} months, ${days} days`);
        break;
    }

    console.log("dddddddyyyyyyyy", ageYear);
    console.log("ddddddddmmmmmmm", ageMonth);
    console.log("ddddddddddddddddd", ageDay);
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

  const getAge = (dob: any) => {
    // setSelectedDate(dayjs(dob));
    var currentDate = new Date(dob);
    console.log("currrentDate", currentDate.toLocaleDateString());
    console.log("curren", moment.unix(dob).format("DD/MM/YYYY"));

    if (dob == null || dob == "") {
      return false;
    } else {
      console.log("inside else part 11111");
      let nowEpoch = moment(new Date().toISOString().slice(0, 16)).unix();
      console.log("nowEpoch", nowEpoch);
      var DeathDateTime = moment(dob).unix();
      console.log(
        `moment.unix(dob).format("DD/MM/YYYY")`,
        moment.unix(DeathDateTime).format("DD/MM/YYYY")
      );
      // setDateVisible(DeathDateTime)
      let newDate = moment.unix(DeathDateTime).format("DD/MM/YYYY");
      console.log("DeathDate", newDate, nowEpoch < DeathDateTime);

      if (nowEpoch < DeathDateTime) {
        console.log("inside else if part 11111");
        var now = new Date();
        var currentYear = now.getFullYear();
        console.log("curreY", currentYear);
        var currentMonth = now.getMonth();
        console.log("currM", currentMonth);
        var currentDay = now.getDate();
        console.log("currD", currentDay);

        setAgeYear(() => currentYear);
        setAgeMonth(() => currentMonth);
        setAgeDay(() => currentDay);
        setTitleDatavalue("Future dates are not allowed");
        setOpen(true);
      } else {
        console.log("inside else elese part 1111");
        if (babyField) {
          console.log("inside babyfielddddd", babyField);
          calculateAgeOfBaby(dob);
        } else {
          // console.log("inside else part");
          const now = new Date();
          const birthDate = new Date(dob);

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
    }
  };
  console.log(selectedDate, "selectedDate")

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
      let age = `${yearAge > 0 ? yearAge + "Yrs" : ""}  ${
        monthAge == -1 ? 11 : monthAge
      }Maths  ${dateAge > 0 ? dateAge + "Days" : ""} `;
      return age;
    }
  };

  console.log(isThreeYearsOlder, "isThreeYearsOlder");
  console.log(ageYear, ageMonth, ageDay, "CONSOLE.LOG");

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
    if (!editStatus == true) {
      setAgeYear(0);
      setAgeMonth(0);
      setAgeDay(0);
    } else {
      setAgeYear(ageYear);
      setAgeMonth(ageMonth);
      setAgeDay(ageDay);
    }
    if (!isComingFromEditAsBaby) {
      setGeneralDetails({
        ...generalDetails,
        dob: moment(new Date()).format("DD-MM-YYYY"),
        dobInEpoch: moment(moment(new Date()).format("DD-MM-YYYY")).unix(),
        ahllDobInEpoch: moment(moment(new Date()).format("DD-MM-YYYY")).unix(),
      });
      const date = generalDetails?.ahllDobInEpoch
        ? dateNewc(moment(generalDetails?.ahllDobInEpoch * 1000).unix())
        : dateNewc(moment(generalDetails?.dobInEpoch * 1000).unix());
      dateValue = moment(date).format("DD-MM-YYYY");
      console.log("date value setting here 3", dateValue);
    }
    if (e?.target?.value == "Baby") {
      setBabyField(true);
      return;
    } else {
      setBabyField(false);
    }
  };
  let isValid;
  let aadharArray: any;

  function validateAadharNumber(e: any) {
    setAadharProofValidation(`${e.target.value.length} /12`);
    if (
      e.target.value.length != 12 ||
      e.target.value.startsWith("0") ||
      e.target.value.startsWith("1")
    ) {
      //isValidAadhar=false;
      setValidateIdentificationNumber(false);
      setAadharValidationMessage("Invalid Aadhar Number");
    } else {
      // return this.validate(aadharNumber);
      let myFunc = (num: any) => Number(num);
      aadharArray = Array.from(String(e.target.value), myFunc);
      var toCheckChecksum = aadharArray.pop();
      if (validate(aadharArray) == toCheckChecksum) {
        let isValidAadhar = true;
        setValidateIdentificationNumber(true);
        isValid = true;
        setAadharValidationMessage("Valid Aadhar Number");
        return;
      } else {
        let isValidAadhar = false;
        setValidateIdentificationNumber(false);
        isValid = false;
        setAadharValidationMessage("Invalid Aadhar Number");
        return;
      }
    }
  }

  function invAadharArray(array: any) {
    return array.reverse();
  }

  function validate(number: any) {
    var d = [
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
      [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
      [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
      [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
      [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
      [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
      [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
      [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
      [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
      [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
    ];
    var p = [
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
      [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
      [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
      [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
      [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
      [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
      [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
      [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
    ];
    var inv = [0, 4, 3, 2, 1, 5, 6, 7, 8, 9];
    var c = 0;

    let invArray = invAadharArray(aadharArray);
    var has_only_numbers = !invArray.some(isNaN);
    if (has_only_numbers == false) {
      return false;
    } else {
      for (var i = 0; i < invArray.length; i++) {
        c = d[c][p[(i + 1) % 8][invArray[i]]];
      }
      return inv[c];
    }
  }

  const addressValidation = (e: any) => {
    setIdentificatioinNumber("");
    setAadharValidationMessage("");
    setVoterIdValidationMessage("");
    setPanCardValidationMessage("");
    setPasspostVlidationmessage("");
    setRationCardMessage("");
    setDLValidationMessage("");
    setAadharProofValidation(0);
    setVoterIdValidation(0);
    setPanCardValidation(0);
    setPassportValidation(0);
    setDrivingLicense(0);
    setRationCardValidation(0);

    setAddressValue(e.target.value);
    // e.target.value == "Passport" ||
    if (
      e.target.value == "Driving License" ||
      e.target.value == "Ration Card" ||
      e.target.value == "Pan Card" ||
      e.target.value == "Passport" ||
      e.target.value == "Voter ID" ||
      e.target.value == "Aadhar Number"
    ) {
      setNoIdDisabled(false);
      console.log(
        control._fields.identifierNumber,
        "aadharProofValidation1111"
      );
      setValidateIdentificationNumber(false);
      setShowIdentificationNumber(false);
      return;
    } else if (e.target.value == "No ID Proof Available") {
      setNoIdDisabled(true);
      setValidateIdentificationNumber(true);
      setShowIdentificationNumber(true);
      return;
    }
  };

  const addressCheck = (e: any) => {
    setIdentificatioinNumber(e.target.value);
    validateAadharNumber(e);

    if (addressValue == "No ID Proof Available") {
      setNoIdDisabled(true);
      validateNoIdProof(e);
    }

    if (addressValue == "Driving License") {
      setDrivingLicense(`${e.target.value.length}/26`);
      ValidateDL(e);
    }
    if (addressValue == "Pan Card") {
      setPanCardValidation(`${e.target.value.length}/10`);
      ValidatePAN(e);
    }
    if (addressValue == "Passport") {
      setPassportValidation(`${e.target.value.length}/15`);
      ValidatePassport(e);
    }
    if (addressValue == "Ration Card") {
      setRationCardValidation(`${e.target.value.length}/15`);
      ValidateRationCard(e);
    }
    if (addressValue == "Voter ID") {
      setVoterIdValidation(`${e.target.value.length}/15`);
      validateVoterId(e);
    }
  };
  function ValidatePAN(e: any) {
    var txtPANCard = e.target.value;
    // var lblPANCard = document.getElementById("lblPANCard")
    var regex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    if (regex.test(txtPANCard.toUpperCase())) {
      setValidateIdentificationNumber(true);
      setPanCardValidationMessage("Valid Pan Card Formate");
      return;
    } else {
      setValidateIdentificationNumber(false);
      setPanCardValidationMessage("Invalid Pan Card Formate");
      return;
    }
  }
  function ValidateDL(e: any) {
    var txtPANCard = e.target.value;
    var regex = /^(([A-Z]{2}[0-9]{2})|([A-Z]{2}-[0-9]{2}))([0-9]){11,21}$/;
    if (regex.test(txtPANCard.toUpperCase())) {
      setValidateIdentificationNumber(true);
      setDLValidationMessage("Valid Driving Licence Formate");
      return;
    } else {
      setValidateIdentificationNumber(false);
      setDLValidationMessage("Invalid Driving Licence Formate");
      return;
    }
  }
  function ValidatePassport(e: any) {
    var txtPANCard = e.target.value;
    var regex = /^[A-Za-z0-9]{5,15}$/;
    ///^[A-Z]{1}[0-9]{7}$/;
    if (regex.test(txtPANCard.toUpperCase())) {
      setValidateIdentificationNumber(true);
      setPasspostVlidationmessage("Valid Passport Format");
      return;
    } else {
      setValidateIdentificationNumber(false);
      setPasspostVlidationmessage("Invalid Passport Format");
      return;
    }
  }
  function ValidateRationCard(e: any) {
    var txtPANCard = e.target.value;
    var regex = /^([a-zA-Z0-9]){5,15}\s*$/;
    if (regex.test(txtPANCard.toUpperCase())) {
      setValidateIdentificationNumber(true);
      setRationCardMessage("Valid Ration Card Format");
      return;
    } else {
      setValidateIdentificationNumber(false);
      setRationCardMessage("Invalid Ration Card Format");
      return;
    }
  }

  function validateNoIdProof(e: any) {
    if (e == "No ID Proof Available") {
      setValidateIdentificationNumber(false);
      setNoIdDisabled(true);
      return;
    } else {
      setValidateIdentificationNumber(true);
      setNoIdDisabled(false);
      return;
    }
  }

  function validateVoterId(e: any) {
    var txtVoterId = e.target.value;
    var regex = /^[A-Za-z0-9]{5,15}$/;
    if (regex.test(txtVoterId.toUpperCase())) {
      setValidateIdentificationNumber(true);
      setVoterIdValidationMessage("Valid Voter Id Format");
      return;
    } else {
      setValidateIdentificationNumber(false);
      setVoterIdValidationMessage("Invalid Voter Id Format");
      return;
    }
  }

  const getPatientName = (e: any) => {
    let tempSchemaData = { ...schemaData };
    let firstName = e.target.value;
    tempSchemaData.appUserInfo.firstName = e.target.value;
    setSchemaData(tempSchemaData);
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

  const disaplayPatientDetais = () => {
    alert("callings");
    setDisplayPatientDetails(true);
  };

  const onSelectEmployeeSponsor = (item: any) => {
    setSelectedSponsor(item);
  };

  const filteringSerachForEmployer = (e: any) => {
    setSponsorsDetails(e);
    setemployeeNumberRequired(true);
    const usingFuse = new Fuse(storeSponsorList, {
      keys: ["employerName"],
      includeMatches: true,
      shouldSort: true,
      includeScore: true,
      threshold: 0.3,
      location: 0,
      distance: 100,
      //  maxPatternLength: 32,
      minMatchCharLength: 4,
    });
    let result: any = usingFuse
      .search(`^${e.target.value}`)
      .map((search: any) => search.item);
    console.log(result, "result for corporate");
    setSponsorsList(
      result.length
        ? result?.sort((a: any, b: any) =>
            a?.employerName?.localeCompare(b?.employerName)
          )
        : storeSponsorList?.sort((a: any, b: any) =>
            a?.employerName?.localeCompare(b?.employerName)
          )
    );
    // setStoreSponsorList(result.length ? result : sponsorsList);
  };

  const SponsorClear = () => {
    setClearSponsorDetails(true);
  };

  //uncomment when consent from comes from IAM preferences

  // const [consentTemplate, setConsentTemplate] = useState<string>("")
  // const templateFunc = async () => {

  //   if (getScopes?.length > 0) {
  //     const scopesFromPreference = getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.REGISTRATION_CONCENT_FORM);
  //     console.log(scopesFromPreference?.[0]?.preferenceInfo?.template, " buttonss111");
  //     setConsentTemplate(scopesFromPreference?.[0]?.preferenceInfo?.template ? scopesFromPreference?.[0]?.preferenceInfo?.template : "")
  //   }
  // }

  //   const res = await iamService.getPreferenceByPreferenceType("REGISTRATION_CONCENT_FORM")
  //   setConsentTemplate(res?.preferenceInfo?.template)
  // }

  const consentTemplate = `
  <!DOCTYPE html>
  <html>
    <style>
      .body {
        width: 100%
      }
  
      .sub-headings {
        font-weight: 700
      }
  
      .paragraph {
        padding-left: 16px
      }
  
      .grid-container {
        
        grid-template-columns: auto auto auto;
        max-width:100;
      }
  
      .grid-item1 {
        padding: 1px;
        text-align: justify;
        width:30%;
    position:absolute;
      
      }
  
      .grid-item2 {
        padding: 1px;
        padding-left:3px;
      text-align: end;
      
      }
      .grid-item2-overlay { 
      text-align: justify;
      
      }
  
      #sig-canvas {
        border: 2px dotted #ccc;
        border-radius: 10px;
        cursor: crosshair
      }
  
      .display {
        display: none
      }
  
      .submit-buttons {
        padding: 2%
      }
  
      .sig-text {
        text-align: center;
        width: 100%
      }
  
      .finalSignImg {
        margin: 0;
        height: 3px;
        scale: 25%
      }
  
      .overlay {
        height: 0%;
        width: 100%;
        position: fixed;
        z-index: 1;
        top: 0;
        background-color: #fff;
        background-color: #fff;
        overflow-y: hidden
      }
  
      .overlay-content {
        position: relative;
        top: 4%;
        width: 100%;
        text-align: center
      }
  
      .overlay a {
        padding: 8px;
        text-decoration: none;
        font-size: 36px;
        color: #000;
        display: block;
        transition: .3s
      }
  
      .overlay a:focus,
      .overlay a:hover {
        color: #000
      }
  
      .closebtn {
        position: absolute;
        top: 8px;
        right: 8px;
        font-size: 25px !important
      }
  
      @media screen and (max-height:450px) {
        .overlay {
          overflow-y: auto
        }
  
        .overlay a {
          font-size: 20px
        }
  
        .closebtn {
          font-size: 40px !important;
          top: 10px;
          right: 10px
        }
      }
    </style>
    <body>
      <div id='myNav' class='overlay'>
        <div class='overlay-content'>
          <div class='grid-container'>
            <div class='grid-item2-overlay'>
              <div class='container'>
                <div class='row sig-text' id='sig-text'>
                  <div>
                    <div class='row'>
                      <div class='col-md-12'>
                        <canvas id='sig-canvas' width='1325' height='525'>Error</canvas>
                      </div>
                    </div>
                    <div class='row submit-buttons'>
                      <div class='col-md-12'>
                        <button class='btn btn-primary' style='background-color:#90ee90' id='sig-submitBtn' onclick='closeNav()'>Submit Signature</button>
                        <button class='btn btn-default' style='background-color:#90ee90' id='sig-clearBtn'>Clear Signature</button>
                      </div>
                    </div>
                    <br>
                    <div class='row display'>
                      <div class='col-md-12'>
                        <textarea id='sig-dataUrl' class='form-control' rows='5'>Signature Url!</textarea>
                      </div>
                    </div>
                    <br>
                    <span>
                      <div class='finalSignImg'>
                        <img id='sig-image'>
                      </div>
                    </span>
                  </div>
                </div>
              </div>
              </p>
              <br>
            </div>
          </div>
        </div>
      </div>
      <p style='font-size:20px;text-align:center;font-weight:700'>Patient Information Consent Form</p>
      <br>
      <div style='padding:8px'>
        <span class='sub-headings'>1. Data Collection by AHLL:</span>Apollo Clinics, a unit of Apollo Health & Lifestyle Limited (“AHLL”) shall collect and process the following information from me: <br>
        <p class='paragraph'>a. Contact information: Name, Address, Contact detail Email ID, Phone Number; <br>b. Demographic information: Gender, Age, Date of Birth, Marital Status, Nationality; <br>c. Other information that I provide to AHLL or is generated while availing services or interacting with AHLL employees, doctors, technicians, consultants, etc.; <br>d. Health information such as my medical records and history provided by me or generated by AHLL in the course of my availing of any services from AHLL; <br>e. Information about my insurance coverage provided by me or generated on availing any services from AHLL; <br>f. Information regarding my physical, physiological and mental health provided by me or generated on availing any services from AHLL, etc.; <br>g. Financial information (payment/billing information) that I provide for availing services from AHLL; and <br>h. Any other information relating to the above which I may have shared with AHLL prior to the date of this consent form for availing any services. <br>
        </p>
      </div>
      <div style='padding:8px'>
        <span class='sub-headings'>2. Purpose of Collection:</span>I understand that AHLL may use the information mentioned above to provide me with services, or use it for other purposes, some of which are below: <br>
        <p class='paragraph'>a. Registration to receive services, maintenance of my unified health profile/records, identification, communication, information on new services and offers, taking feedback, help and complaint resolution, other customer care related activities or issues relating to the use of my services; <br>b. Creation and maintenance of electronic health records for use by AHLL, Apollo group companies and affiliates, to provide relevant services; <br>c. Receiving personalised announcements/offers of various Apollo group companies; <br>d. Customising suggestions for appropriate medical products and services offered by AHLL and affiliates; <br>e. Research for the development and improvement of our products and services including our diagnostics and treatment protocols; <br>f. Disclosure as required to government authorities in compliance with applicable law; <br>g. Investigating, and resolving any disputes or grievances; and <br>h. Any purpose(s) required by applicable law. <br>
        </p>
      </div>
      <div style='padding:8px'>
        <span class='sub-headings'>Disclosure and Transfer of Personal Information</span>
        <br>
        <p class=''>3. For the above mentioned purposes, and to the extent permitted by applicable law, AHLL may share, disclose and in some cases transfer all or any information referred to above, to such entities as required to provide services to me, or for compliance with applicable laws. I understand that these entities include but are not restricted to Apollo group companies, affiliate companies, AHLL doctors, hospitals, diagnostic centres, chemists, third party service providers to AHLL, and law enforcement agencies. For these purposes, I consent to AHLL transferring my personal information to entities that may be located outside India. <br>4. I understand that in the event of a merger, reorganisation, acquisition, joint venture, assignment, spin-off, transfer, asset sale, or sale or disposition of all or any portion of the AHLL business, including in connection with any bankruptcy or similar proceedings, AHLL may transfer any and all personal information to the relevant third party with the same rights of access and use. <br>
        </p>
      </div>
      <div style='padding:8px'>
        <span class='sub-headings'>Retention of Personal Information</span>
        <br>
        <p class=''>5. AHLL will keep any information collected from me for as long as necessary to provide me with services or as may be required under any law. <br>6. AHLL may retain information related to me if needed to prevent fraud or abuse or for other legitimate purposes. AHLL may store my personal information in de-identified form for the purposes indicated in Section 2 above. <br>
        </p>
      </div>
      <div style='padding:8px'>
        <span class='sub-headings'>My Rights</span>
        <br>
        <p class=''>7. I understand that I have the right to access my personal information, and request updation, correction and deletion of such information, but not information processed in de-identified form, or any information which is retained by AHLL to comply with applicable law. <br>8. I understand that I am free to not share any health, financial or other information that I deem confidential. I understand that I may withdraw consent for AHLL to use data that I have already provided to it. I understand that if I exercise these rights, AHLL can limit or deny the provision of services for which it considers such information necessary. <br>9. I understand that I may contact cs@apollohl.com for any questions or for exercise of these rights and for any other grievances related to my personal information. <br>
        </p>
      </div>
      <div style='padding:8px'>
        <p class=''>I hereby give my consent to AHLL to collect, use, store, share, and / or otherwise process my personal information in accordance with this consent form. <br>
        </p>
      </div>
      <div style='padding:0'>
        <div class='grid-container'>
          <div class='grid-item1'>
            <h4 for='Name'>Customer Name: <span>{{customerFirstName}}</span>
            </h4>
            <br>
            <h4 for='Mobile'>Mobile: <span>{{customerMobile}}</span>
            </h4>
            <br>
            <br>
          </div>
          <div class='grid-item2'>
            <div class='container'>
              <div class='row sig-text' id='sig-text'>
                <div class=''>
                  <h4 for='date'>Date: <span>{{date}}</span>
                  </h4>
                  <h4>Customer Signature: <span></span>
                    <span>
                      <div class='finalSignImg'>
                        <img id='main-sig-image'>
                      </div>
                    </span>
                  </h4>
                  <div class='row submit-buttons'>
                    <div class='col-md-12'>
                      <div class='btn btn-default' id='click-signBtn' style='font-size:20px;cursor:pointer;color:#fff' onclick='openNav()'><span style="background-color:SlateBlue; padding: 10px; ">Click here to capture signature</span></div>
                    </div>
                  </div>
                  <br>
                  <br>
                </div>
              </div>
            </div>
            </p>
            <br>
          </div>
        </div>
        <br>
        </p>
      </div>
      <script>
        (function() {
          window.requestAnimFrame = (function(callback) {
            return window.requestAnimationFrame || window.webkitRequestAnimationFrame || window.mozRequestAnimationFrame || window.oRequestAnimationFrame || window.msRequestAnimaitonFrame || function(callback) {
              window.setTimeout(callback, 1000 / 60);
            };
          })();
          var canvas = document.getElementById('sig-canvas');
          var ctx = canvas.getContext('2d');
          ctx.strokeStyle = '#222222';
          ctx.lineWidth = 4;
          var drawing = false;
          var mousePos = {
            x: 0,
            y: 0
          };
          var lastPos = mousePos;
          canvas.addEventListener('mousedown', function(e) {
            drawing = true;
            lastPos = getMousePos(canvas, e);
          }, false);
          canvas.addEventListener('mouseup', function(e) {
            drawing = false;
          }, false);
          canvas.addEventListener('mousemove', function(e) {
            mousePos = getMousePos(canvas, e);
          }, false);
          canvas.addEventListener('touchstart', function(e) {}, false);
          canvas.addEventListener('touchmove', function(e) {
            var touch = e.touches[0];
            var me = new MouseEvent('mousemove', {
              clientX: touch.clientX,
              clientY: touch.clientY
            });
            canvas.dispatchEvent(me);
          }, false);
          canvas.addEventListener('touchstart', function(e) {
            mousePos = getTouchPos(canvas, e);
            var touch = e.touches[0];
            var me = new MouseEvent('mousedown', {
              clientX: touch.clientX,
              clientY: touch.clientY
            });
            canvas.dispatchEvent(me);
          }, false);
          canvas.addEventListener('touchend', function(e) {
            var me = new MouseEvent('mouseup', {});
            canvas.dispatchEvent(me);
          }, false);
  
          function getMousePos(canvasDom, mouseEvent) {
            var rect = canvasDom.getBoundingClientRect();
            return {
              x: mouseEvent.clientX - rect.left,
              y: mouseEvent.clientY - rect.top
            }
          }
  
          function getTouchPos(canvasDom, touchEvent) {
            var rect = canvasDom.getBoundingClientRect();
            return {
              x: touchEvent.touches[0].clientX - rect.left,
              y: touchEvent.touches[0].clientY - rect.top
            }
          }
  
          function renderCanvas() {
            if (drawing) {
              ctx.moveTo(lastPos.x, lastPos.y);
              ctx.lineTo(mousePos.x, mousePos.y);
              ctx.stroke();
              lastPos = mousePos;
            }
          }
          document.body.addEventListener('touchstart', function(e) {
            if (e.target == canvas) {
              e.preventDefault();
            }
          }, false);
          document.body.addEventListener('touchend', function(e) {
            if (e.target == canvas) {
              e.preventDefault();
            }
          }, false);
          document.body.addEventListener('touchmove', function(e) {
            if (e.target == canvas) {
              e.preventDefault();
            }
          }, false);
          (function drawLoop() {
            requestAnimFrame(drawLoop);
            renderCanvas();
          })();
  
          function clearCanvas() {
            canvas.width = canvas.width;
          }
          var sigText = document.getElementById('sig-dataUrl');
          var sigImage = document.getElementById('sig-image');
          var mainSigImg = document.getElementById('main-sig-image');
          var clearBtn = document.getElementById('sig-clearBtn');
          var submitBtn = document.getElementById('sig-submitBtn');
          var clickBtn = document.getElementById('click-signBtn');
          const finalSignUrl = document.getElementById('sig-image');
          clearBtn.addEventListener('click', function(e) {
            clearCanvas();
            sigText.innerHTML = 'Data URL for your signature will go here!';
            sigImage.setAttribute('src', '');
            mainSigImg.setAttribute('src', '');
          }, false);
          submitBtn.addEventListener('click', function(e) {
            var dataUrl = canvas.toDataURL();
            sigText.innerHTML = dataUrl;
            finalSignUrl.setAttribute('src', dataUrl);
            sigImage.setAttribute('src', dataUrl);
            mainSigImg.setAttribute('src', dataUrl);
            document.getElementById('sig-canvas').style.display = 'none';
            submitBtn.style.display = 'none';
            clickBtn.style.display = 'none';
            clearBtn.style.display = 'none';
            bs64 = dataUrl;
            console.log(dataUrl, 'url of sign')
          }, false);
        })();
  
        function openNav() {
          document.getElementById('myNav').style.height = '100%';
        }
  
        function closeNav() {
          document.getElementById('myNav').style.height = '0%';
        }
      </script>
    </body>
  </html>`;

  let signatureURL = "";

  console.log(consentTemplate, "consentTemplate12 ");
  console.log(schemaData, "schemaData123 ");

  const data: any = {
    customerFirstName:
      schemaData?.appUserInfo?.title +
      " " +
      schemaData?.appUserInfo?.firstName +
      " " +
      schemaData?.appUserInfo?.middleName +
      " " +
      schemaData?.appUserInfo?.lastName,
    customerLastName: schemaData?.appUserInfo?.lastName,
    customerMobile: schemaData?.appUserInfo?.mobileNumber,
    // customerEmail: schemaData?.appUserInfo?.communication?.emailId
    customerSignature: schemaData?.appUserInfo?.firstName,
    // date: new Date().toLocaleString().format("lll"),
    date: moment().format("Do MMM, YYYY"),
  };

  console.log(data, "data333");
  const template: any = Handlebars.compile(consentTemplate);

  let finalConsentTemplate: any = template(data);
  console.log(finalConsentTemplate, "consentTemplate");

  const validatesignature = async () => {
    let validSign = false;
    let consentFormFrame = document.getElementById("consentFormFrame");
    let parser = new DOMParser();
    const doc = parser.parseFromString(
      consentFormFrame?.contentWindow?.document?.documentElement?.innerHTML,
      "text/html"
    );

    let signatureData = doc.getElementById("sig-dataUrl");
    if (
      signatureData?.innerHTML?.length > 0 &&
      signatureData?.innerHTML !== "Signature Url!"
    ) {
      validSign = true;
    }
    return validSign;
  };

  const acceptConsent = async () => {
    console.log("signatureURL", signatureURL);
    let consentFormFrame = document.getElementById("consentFormFrame");
    let frameContent =
      "<!DOCTYPE html>" +
      consentFormFrame.contentWindow.document.documentElement.innerHTML +
      "</html>";
    console.log("frameContent", frameContent);

    // let objreplace=finalConsentTemplate.replace(new RegExp('<img id="sig-image"  />'),match=>{return `' <img id="sig-image" src=${signatureURL} />'`})
    // const data = {
    //   photoid: "123",
    //   thumbnailWidth: 65,
    //   thumbnailHeight: 65,
    //   file: objreplace,
    // };
    // console.log(objreplace,"objreplace");

    const data = {
      photoid: "123",
      thumbnailWidth: 65,
      thumbnailHeight: 65,
      file: frameContent,
    };

    const uploadResult = await blobService.uploadDocStringToBlob(frameContent);
    console.log("uploadResult", uploadResult);
    const result = JSON.parse(JSON.stringify(uploadResult));
    setBlobUrl(result.data.data.blobUrl);
    console.log(result.data.data.blobUrl, "result.data.data.blobUrl");
    setConsentFormBloburl(result.data.data.blobUrl);
  };
  console.log("consentFormBloburl", consentFormBloburl);
  const submitHide = (e: any) => {
    console.log(e.target.checked, "sxdcfg");
    if (e.target.checked) {
      setSubmitButtonHide(true);
      setIsConsentGiven(true);
      return;
    } else {
      setSubmitButtonHide(false);
      setIsConsentGiven(false);
      return;
    }
  };
  console.log(submitButtonHide, "submitButtonHide");
  // console.log(consentFormCheckBox, "consentFormCheckBox")

  console.log(disabled, "disableddisabled");

  console.log(dateValue, "date  value data");

  const customerIsInterational = (e: any) => {
    setIsCustomerDomestic(false);
    setIsCustomerInternational(true);
    return;
  };
  const customerIsMlc = () => {
    setIsCustomerMlc(true);
    setIsCustomerMlc(!isCustomerMlc);
    return;
  };
  console.log(isCustomerMlc, "isCustomerInternational");

  const VipCustomer = () => {
    setIsCustomerVip(true);
    setIsCustomerVip(!isCustomerVip);
    return;
  };

  const setDomesticCustomerFun = (e: any) => {
    setIsCustomerDomestic(true);
    setIsCustomerInternational(false);
    return;
  };

  const calculateDOBByYear = async (e: any) => {
    var todayDate = new Date();
    console.log("inside dob", todayDate, e.target.value, "input from year");
    let ageyear: any = todayDate.getFullYear() - e.target.value;
    console.log("ageYear", ageyear, ageMonth, ageDay);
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
        setTitleDatavalue("year(s) should not be more then 125"), setOpen(true);
      } else if (Number(e.target.value) === 125) {
        setAgeMonth(0);
        setAgeDay(0);
      }
    }
    // alert(`${ageyear}-${ageMonth}-${ageDay}`);

    if (todayDate.getFullYear() === ageyear && !ageMonth && !ageDay) {
      setGeneralDetails({
        ...generalDetails,
        dob: moment(new Date()).format("DD-MM-YYYY"),
        dobInEpoch: moment(moment(new Date()).format("DD-MM-YYYY")).unix(),
        ahllDobInEpoch: moment(moment(new Date()).format("DD-MM-YYYY")).unix(),
      });
      const date = generalDetails?.ahllDobInEpoch
        ? dateNewc(moment(generalDetails?.ahllDobInEpoch * 1000).unix())
        : dateNewc(moment(generalDetails?.dobInEpoch * 1000).unix());

      dateValue = moment(date).format("D");
      console.log("date value setting here 7", dateValue);
    }
  };

  const calculateDOBByMonth = async (e: any) => {
    var todayDate = new Date();

    var agemonth: any = todayDate.getMonth() - e.target.value;
    console.log("ageMonth", agemonth);
  };

  const calculateDOBByDay = async (e: any) => {
    var todayDate = new Date();
    var ageday: any = todayDate.getDate() - e.target.value;
    console.log("ageDay", ageday);
  };

  const onClosed = (e: any) => {
    SetConsentAcceptCheck(true);
    setPatientConsentModal(false);
    acceptConsent();
  };
  const closing = (e: any) => {
    SetConsentAcceptCheck(true);
    setPatientConsentModal(false);
  };

  const CalculateDOB = () => {
    console.log("inside  calculateDOB");
    birthDate = moment()
      .subtract(ageYear, "years")
      .subtract(ageMonth, "month")
      .subtract(ageDay, "days");
    setGeneralDetails({
      ...generalDetails,
      dob: birthDate,
      dobInEpoch: moment(birthDate).unix(),
    });
    const date = generalDetails?.ahllDobInEpoch
      ? dateNewc(moment(generalDetails?.ahllDobInEpoch * 1000).unix())
      : dateNewc(moment(generalDetails?.dobInEpoch * 1000).unix());

    dateValue = moment(date).format("DD-MM-YYYY");
    console.log("date value setting here 4", dateValue);
  };

  const CalculateDOBForBaby = (year: any, month: any, day: any) => {
    console.log("inside  calculateDOB", year, month, day);
    birthDate = moment()
      .subtract(year, "years")
      .subtract(month, "month")
      .subtract(day, "days");
    setGeneralDetails({
      ...generalDetails,
      dob: birthDate,
      dobInEpoch: moment(birthDate).unix(),
      ahllDobInEpoch: moment(birthDate).unix(),
    });
    const date = generalDetails?.ahllDobInEpoch
      ? dateNewc(moment(generalDetails?.ahllDobInEpoch * 1000).unix())
      : dateNewc(moment(generalDetails?.dobInEpoch * 1000).unix());
    dateValue = moment(date).format("DD-MM-YYYY");
    console.log("date value setting here 5", dateValue);
  };

  useEffect(() => {
    if (ageYear?.length || ageMonth?.length || ageDay?.length) {
      console.log("inside useeffect", ageYear, ageMonth, ageDay);
      setNewDateSelected(true);
      CalculateDOB();
      setAuthenticatedDOB(false);
    } else {
      setAuthenticatedDOB(true);
    }

    if (ageYear?.length || ageMonth?.length || ageDay?.length) {
      if (babyField) {
        CalculateDOBForBaby(ageYear, ageMonth, ageDay);
      }
    }
  }, [ageYear, ageMonth, ageDay]);
  console.log(ageMonth, "month age from edit");

  // const clearData = () => {
  //   setClearSponsorDetails(true);
  //   setSelectedSponsor("")
  //   let employerInfo = {
  //     employerName: "",
  //     employeeId: "",
  //     employerId: "",
  //     documents: []
  //   }
  //   setEmployerInfo(employerInfo)
  //   console.log(employerInfo, "djwdbbbemployerInfo")

  //   setemployeeNumberRequired(false)
  //     schemaEmployerInfo = {
  //       employerName: '',
  //       employeeId: '',
  //       employerId: '',
  //       documents: '',
  //       insurance: '',

  //     };

  // }

  const AgeValidationFun = (e: any) => {
    // let nowEpoch = moment(new Date().toISOString().slice(0, 16)).unix();
    // let DeathDateTime = moment(e.target.value).unix();
    // if (nowEpoch < DeathDateTime) {
    //   setTitleDatavalue("Future dates are not allowed");
    //   setOpen(true);
    // }
    // else {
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
    // }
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
  console.log(isDateAuthentic, "hbdtdthshtd");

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

  console.log(phoneNumber, "phoneNumberdqjwdibb");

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
      //   if (ageYear >= 125) {
      //     setAgeDay(0);
      //     setAgeMonth(0);
      //     setTitleDatavalue("All Combination of Year Month and Day should not excced 125 Year"),
      //       setOpen(true)
      //   } else {
      //     if (ageYear < 125) {
      //       if (e.target.value <= 11) {
      //         setAgeMonth(e.target.value);
      //         calculateDOBByMonth(e);
      //       }
      //     }
      //   }

      // previous code written By Rajat
      setAgeMonth(e.target.value);
      calculateDOBByMonth(e);
      if (ageYear <= 124 && e.target.value <= 12 && ageDay <= 31) {
        ageYear <= 124 && e.target.value <= 12 && ageDay <= 31
          ? ageMonth
          : (setTitleDatavalue(
              "All Combination of Year Month and Day should not excced 125 Year"
            ),
            setOpen(true));
      } else if (ageYear <= 124 && e.target.value <= 12) {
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

      // upto here
    } else {
      setTitleDatavalue("Months should not be more then 11"), setOpen(true);
    }
    // console.log(ageYear,ageMonth,ageDay,"ageYear1");
    if (!ageYear && e.target.value?.length <= 0 && !ageDay) {
      setGeneralDetails({
        ...generalDetails,
        dob: moment(new Date()).format("DD-MM-YYYY"),
        dobInEpoch: moment(moment(new Date()).format("DD-MM-YYYY")).unix(),
        ahllDobInEpoch: moment(moment(new Date()).format("DD-MM-YYYY")).unix(),
      });
      const date = generalDetails?.ahllDobInEpoch
        ? dateNewc(moment(generalDetails?.ahllDobInEpoch * 1000).unix())
        : dateNewc(moment(generalDetails?.dobInEpoch * 1000).unix());
      dateValue = moment(date).format("DD-MM-YYYY");
      console.log("date value setting here 7", dateValue);
    }
  };

  const AgeValidationFunForDay = (e: any) => {
    setOpen(false);

    if (e.target.value <= 31) {
      console.log(e.target.value, "value of day");
      console.log(ageYear, ageMonth, e.target.value, "month year value");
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
        dob: moment(new Date()).format("DD-MM-YYYY"),
        dobInEpoch: moment(moment(new Date()).format("DD-MM-YYYY")).unix(),
      });
      const date = generalDetails?.ahllDobInEpoch
        ? dateNewc(moment(generalDetails?.ahllDobInEpoch * 1000).unix())
        : dateNewc(moment(generalDetails?.dobInEpoch * 1000).unix());
      dateValue = moment(date).format("DD-MM-YYYY");
      console.log("date value setting here 77", dateValue);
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
        dob: moment(new Date()).format("DD-MM-YYYY"),
        dobInEpoch: moment(moment(new Date()).format("DD-MM-YYYY")).unix(),
        ahllDobInEpoch: moment(moment(new Date()).format("DD-MM-YYYY")).unix(),
      });
      const date = generalDetails?.ahllDobInEpoch
        ? dateNewc(moment(generalDetails?.ahllDobInEpoch * 1000).unix())
        : dateNewc(moment(generalDetails?.dobInEpoch * 1000).unix());
      dateValue = moment(date).format("DD-MM-YYYY");
      console.log("date value setting here 8", dateValue);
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
        dob: moment(new Date()).format("DD-MM-YYYY"),
        dobInEpoch: moment(moment(new Date()).format("DD-MM-YYYY")).unix(),
        ahllDobInEpoch: moment(moment(new Date()).format("DD-MM-YYYY")).unix(),
      });
      const date = generalDetails?.ahllDobInEpoch
        ? dateNewc(moment(generalDetails?.ahllDobInEpoch * 1000).unix())
        : dateNewc(moment(generalDetails?.dobInEpoch * 1000).unix());
      dateValue = moment(date).format("DD-MM-YYYY");
      console.log("date value setting here 9", dateValue);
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

  const BabyNameValidation = (e: any) => {
    const regex = /^([^0-9]*)$/;
    if (e.target.value === "" || regex.test(e.target.value)) {
      setBabyNameValidation("");
    } else {
      setBabyNameValidation("Numbers Not Allowed");
    }
  };

  const FNameValidation = (e: any) => {
    //const regex = /^[0-9\b]+$/;
    //const regex = /^[a-zA-Z' ]*$/
    const regex = /^([^0-9]*)$/;

    if (e.target.value === "" || regex.test(e.target.value)) {
      setFNameValidationMessage("");
    } else {
      setFNameValidationMessage("Numbers Not Allowed");
    }
  };
  const LNameValidation = (e: any) => {
    //const regex = /^[0-9\b]+$/;
    //const regex = /^[a-zA-Z' ]*$/
    const regex = /^([^0-9]*)$/;

    if (e.target.value === "" || regex.test(e.target.value)) {
      setLNameValidationMessage("");
    } else {
      setLNameValidationMessage("Numbers Not Allowed");
    }
  };
  const MNameValidation = (e: any) => {
    //const regex = /^[0-9\b]+$/;
    //const regex = /^[a-zA-Z' ]*$/
    const regex = /^([^0-9]*)$/;

    if (e.target.value === "" || regex.test(e.target.value)) {
      setMNameValidationMessage("");
    } else {
      setMNameValidationMessage("Numbers Not Allowed");
    }
  };

  function ValidatePassportForNri(e: any) {
    var txtPassportCard = e.target.value;
    var regex = /[A-Z]{1}[0-9]{7}/;
    if (regex.test(txtPassportCard.toUpperCase())) {
      setValidatePassportNumber(true);
      setPassportValidationMessageForNri("Valid Passport Format");
      return;
    } else {
      setValidatePassportNumber(false);
      setPassportValidationMessageForNri("Invalid Passport Format");
      return;
    }
  }

  function handleSelectChange(event) {
    const option = data.find(
      (option) => option.id === Number(event.target.value)
    );
    setSelectedValue(event.target.value);
    setSelectedOptions([...selectedOptions, option]);
  }
  const [key, setKey] = useState(Date.now());

  const clearData = () => {
    deleteDoc(schemaData?.employerInfo.documents);
    setDeleteDocStatus(true);
    setemployeeNumberRequired(false);
    setDeleteSponsor(true);
    setInputValueForEmpId("");
    setInputValueForInsurance("");
    //setKey(Date.now());
    //setSchemaData([]);

    setSelectedSponsor("");

    //setOptions([]);

    employerNameId.name = "";
    employerNameId.id = "";

    let tempSchemaData = { ...schemaData };
    tempSchemaData.employerInfo.employerName = "";
    tempSchemaData.employerInfo.employerId = "";
    tempSchemaData.employerInfo.employeeId = "";
    tempSchemaData.employerInfo.insurance = "";
    tempSchemaData.employerInfo.documents = [];
    console.log(tempSchemaData, "tempSchemaData after clear data");
    setSchemaData(tempSchemaData);

    // let tempSchemaData = { ...schemaData };
    // employerInfo.documents = [];
    // setEmployerInfo(employerInfo);
    // tempSchemaData.employerInfo = employerInfo;
    // setSchemaData(tempSchemaData);
  };

  const ValidationFun = () => {
    ValidationsForDobFeilds();
    ValidationForPincodeFeilds();
    ValidationForPermanentPincodeFeild;
  };
  console.log(dateValue, "dateValueintheDatePicker");

  return (
    <>
      <PatientConsentFormModal
        title="patientConsentForm"
        onClose={onClosed}
        closing={closing}
        show={patientConsentModal}
        setIsConsentGiven={setIsConsentGiven}
        setSubmitButtonHide={setSubmitButtonHide}
        validatesignature={validatesignature}
      >
        <div className="bg-background shadow sm:rounded-lg">
          <iframe
            id="consentFormFrame"
            frameBorder="0"
            className="h-screen w-full"
            allowFullScreen
            srcDoc={finalConsentTemplate}
            src=""
          ></iframe>
        </div>
      </PatientConsentFormModal>
      <div>
        <DailogBox
          open={open}
          setOpen={setOpen}
          titleDataValue={titleDataValue}
          routingPath={route}
        />
      </div>
      <div>
        <PatientDetailsFloatBox
          routerDetails={router}
          patientDetails={schemaData}
        />
      </div>
      {/* } */}

      <div className="flex flex-col h-screen overflow-scroll">
        <div></div>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-3 container mt-2"
        >
          <div className="bg-white px-4 shadow sm:rounded-lg sm:p-6">
            <div className="md:grid mt-8 md:grid-cols-3 md:gap-2">
              <div className="md:col-span-1 lg:-mt-6">
                <h3 className="text-lg pb-2 font-medium leading-6 text-gray-900">
                  GENERAL DETAILS
                </h3>
              </div>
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
                    {babyField || isComingFromEditAsBaby ? (
                      <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <label
                          htmlFor="title"
                          className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                        >
                          Title
                          <span className="text-red-700">*</span>
                        </label>
                        {console.log("inside baby")}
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
                    ) : (
                      <>
                        {inputDisabledTitle ? (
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
                                  disabled={disabled}
                                  placeholder=""
                                  onChangeCapture={(e) =>
                                    setGenderRadioButton(e)
                                  }
                                >
                                  <option hidden>Select</option>
                                  {salutionsTitles?.map(
                                    (title: any, idx: any) => (
                                      <option
                                        key={idx}
                                        value={title}
                                        style={{ marginLeft: "20px" }}
                                      >
                                        {title}
                                      </option>
                                    )
                                  )}
                                </select>
                              )}
                              name="title"
                              control={control}
                              rules={{ required: true }}
                            />
                            {errors.title &&
                              errors.title.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-xs pt-1"
                                >
                                  Title is required
                                </p>
                              )}
                          </div>
                        ) : (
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
                                  // disabled={disabled}
                                  placeholder=""
                                  // onBlur={setAgeYear(0), setAgeMonth(0), setAgeDay(0)}
                                  onChangeCapture={(e) =>
                                    setGenderRadioButton(e)
                                  }
                                >
                                  <option hidden>Select</option>
                                  {salutionsTitles?.map(
                                    (title: any, idx: any) => (
                                      <option
                                        key={idx}
                                        value={title}
                                        style={{ marginLeft: "20px" }}
                                      >
                                        {title}
                                      </option>
                                    )
                                  )}
                                </select>
                              )}
                              name="title"
                              control={control}
                              rules={{ required: true }}
                            />
                            {errors.title &&
                              errors.title.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-xs pt-1"
                                >
                                  Title is required
                                </p>
                              )}
                          </div>
                        )}
                      </>
                      // <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                      //   <label
                      //     htmlFor="title"
                      //     className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      //   >
                      //     Title
                      //     <span className="text-red-700">*</span>
                      //   </label>
                      //   <Controller
                      //     render={({ field }) => (
                      //       <select
                      //         {...field}
                      //         id="title"
                      //         className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                      //         disabled={disabled}
                      //         placeholder=""
                      //         onChangeCapture={(e) => setGenderRadioButton(e)}
                      //       >
                      //         <option hidden>Select</option>
                      //         {salutionsTitles?.map((title: any, idx: any) => (
                      //           <option key={idx} value={title} style={{marginLeft: "20px"}}>
                      //             {title}
                      //           </option>
                      //         ))}
                      //       </select>
                      //     )}
                      //     name="title"
                      //     control={control}
                      //     rules={{ required: true }}
                      //   />
                      //   {errors.title && errors.title.type === "required" && (
                      //     <p role="alert" className="text-red-500 text-xs pt-1">
                      //       Title is required
                      //     </p>
                      //   )}
                      // </div>
                    )}
                    {babyField ? (
                      <div className="col-span-6 sm:col-span-3">
                        <label className="text-base font-semibold text-gray-900">
                          Gender<span className="text-red-700">*</span>
                        </label>
                        <Controller
                          render={({ field }) => (
                            <fieldset className="mt-2">
                              <div className="space-y-4 sm:flex sm:items-center sm:space-y-0 sm:space-x-10">
                                {genders.map((gender) => (
                                  <div
                                    key={gender}
                                    className="flex items-center"
                                  >
                                    <input
                                      {...field}
                                      id={gender}
                                      type="radio"
                                      radioGroup="a"
                                      // defaultChecked={gender === schemaData?.appUserInfo?.gender}
                                      checked={gender === userGender}
                                      className="h-4 w-4 border-gray-300 text-indigo-600 focus:ring-indigo-500"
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
                                      className="ml-3 block text-sm font-medium text-gray-700 capitalize"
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
                            <p
                              role="alert"
                              className="text-red-500 text-xs pt-1"
                            >
                              Gender is required
                            </p>
                          )}
                      </div>
                    ) : (
                      <>
                        {console.log(
                          inputDisabledGender,
                          " inputDisabledGender"
                        )}
                        {inputDisabledGender ? (
                          <div className="col-span-6 sm:col-span-3 -mt-2">
                            <label className="text-base font-semibold text-gray-900">
                              Gender<span className="text-red-700">*</span>
                            </label>
                            <Controller
                              render={({ field }) => (
                                <fieldset className="mt-2">
                                  <div className="space-y-4 sm:flex sm:items-center sm:space-y-0 sm:space-x-10">
                                    {genders.map((gender) => (
                                      <div
                                        key={gender}
                                        className="flex items-center"
                                      >
                                        <input
                                          {...field}
                                          id={gender}
                                          type="radio"
                                          disabled={disableGenderRadioButtons}
                                          radioGroup="a"
                                          // defaultChecked={gender === schemaData?.appUserInfo?.gender}
                                          checked={gender === userGender}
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
                                <p
                                  role="alert"
                                  className="text-red-500 text-xs pt-1"
                                >
                                  Gender is required
                                </p>
                              )}
                          </div>
                        ) : (
                          <div className="col-span-6 sm:col-span-3 -mt-2">
                            <label className="text-base font-semibold text-gray-900">
                              Gender<span className="text-red-700">*</span>
                            </label>
                            <Controller
                              render={({ field }) => (
                                <fieldset className="mt-2">
                                  <div className="space-y-4 sm:flex sm:items-center sm:space-y-0 sm:space-x-10">
                                    {genders.map((gender) => (
                                      <div
                                        key={gender}
                                        className="flex items-center"
                                      >
                                        <input
                                          {...field}
                                          id={gender}
                                          type="radio"
                                          disabled={
                                            disabled ||
                                            disableGenderRadioButtons
                                          }
                                          radioGroup="a"
                                          // defaultChecked={gender === schemaData?.appUserInfo?.gender}
                                          checked={gender === userGender}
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
                                <p
                                  role="alert"
                                  className="text-red-500 text-xs pt-1"
                                >
                                  Gender is required
                                </p>
                              )}
                          </div>
                        )}
                      </>
                    )}
                    {babyField ? (
                      <>
                        {inputDisabledBPName ? (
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
                                  pattern="^[a-zA-Z' ]*$"
                                  maxLength="50"
                                  disabled={disabled}
                                  onChangeCapture={(e) => BabyNameValidation(e)}
                                  id="babyOf"
                                  className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                  placeholder="Baby Of"
                                />
                              )}
                              name="babyOf"
                              control={control}
                              rules={{ required: true }}
                            />
                            {errors.babyOf &&
                              errors.babyOf.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-xs pt-1"
                                >
                                  This field is required
                                </p>
                              )}
                            {
                              <div className="text-red-500 pt-3 text-sm">
                                {babyNameValidation}
                              </div>
                            }
                          </div>
                        ) : (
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
                                  pattern="^[a-zA-Z' ]*$"
                                  maxLength="50"
                                  disabled={disabled}
                                  onChangeCapture={(e) => BabyNameValidation(e)}
                                  id="babyOf"
                                  className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                  placeholder="Baby Of"
                                />
                              )}
                              name="babyOf"
                              control={control}
                              rules={{ required: true }}
                            />
                            {errors.babyOf &&
                              errors.babyOf.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-xs pt-1"
                                >
                                  This field is required
                                </p>
                              )}
                            {
                              <div className="text-red-500 pt-3 text-sm">
                                {babyNameValidation}
                              </div>
                            }
                          </div>
                        )}
                      </>
                    ) : null}

                    {/* first name */}
                    {babyField ? (
                      <>
                        {inputDisabledFName ? (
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
                                  disabled={disabled}
                                  pattern="^[a-zA-Z' ]*$"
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
                              <div className="text-red-500 text-sm">
                                {fNameValidationMessage}
                              </div>
                            }
                          </div>
                        ) : (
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
                                  pattern="^[a-zA-Z' ]*$"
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
                              <div className="text-red-500 text-sm">
                                {fNameValidationMessage}
                              </div>
                            }
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        <br></br>
                        {inputDisabledFName ? (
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
                                  pattern="^[a-zA-Z' ]*$"
                                  maxLength="50"
                                  onChangeCapture={(e) => FNameValidation(e)}
                                  onInput={(e) => getPatientName(e)}
                                  disabled={disabled}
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
                              <div className="text-red-500 text-sm">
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
                        ) : (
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
                                  pattern="^[a-zA-Z' ]*$"
                                  maxLength="50"
                                  onChangeCapture={(e) => FNameValidation(e)}
                                  onInput={(e) => getPatientName(e)}
                                  //  disabled={disabled}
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
                              <div className="text-red-500 text-sm">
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
                        )}
                      </>
                    )}
                    {babyField ? (
                      <>
                        {inputDisabledMName ? (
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
                                  pattern="^[a-zA-Z' ]*$"
                                  maxLength="50"
                                  id="middleName"
                                  disabled={disabled}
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
                              <div className="text-red-500 text-sm">
                                {mNameValidationMessage}
                              </div>
                            }
                          </div>
                        ) : (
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
                                  // disabled={disabled}
                                  pattern="^[a-zA-Z' ]*$"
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
                              <div className="text-red-500 text-sm">
                                {mNameValidationMessage}
                              </div>
                            }
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        {inputDisabledMName ? (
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
                                  pattern="^[a-zA-Z' ]*$"
                                  maxLength="50"
                                  id="middleName"
                                  disabled={disabled}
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
                              <div className="text-red-500 text-sm">
                                {mNameValidationMessage}
                              </div>
                            }
                          </div>
                        ) : (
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
                                  pattern="^[a-zA-Z' ]*$"
                                  maxLength="50"
                                  id="middleName"
                                  // disabled={disabled}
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
                              <div className="text-red-500 text-sm">
                                {mNameValidationMessage}
                              </div>
                            }
                          </div>
                        )}
                      </>
                    )}
                    {babyField ? (
                      <>
                        {inputDisabledLName ? (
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
                                  pattern="^[a-zA-Z' ]*$"
                                  maxLength="50"
                                  name="lastName"
                                  id="lastName"
                                  disabled={disabled}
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
                              <div className="text-red-500 text-sm">
                                {lNameValidationMessage}
                              </div>
                            }
                          </div>
                        ) : (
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
                                  pattern="^[a-zA-Z' ]*$"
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
                              <div className="text-red-500 text-sm">
                                {lNameValidationMessage}
                              </div>
                            }
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        {inputDisabledLName ? (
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
                                  pattern="^[a-zA-Z' ]*$"
                                  name="lastName"
                                  maxLength="50"
                                  disabled={disabled}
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
                              <div className="text-red-500 text-sm">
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
                        ) : (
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
                                  pattern="^[a-zA-Z' ]*$"
                                  name="lastName"
                                  maxLength="50"
                                  //  disabled={disabled}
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
                              <div className="text-red-500 text-sm">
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
                        )}
                      </>
                    )}

                    {router?.query?.prismUHId ? (
                      <>
                        {babyField &&
                        (isComingFromEditAsBaby || editStatus == true) ? (
                          <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                            <div className="flex justify-between w-full">
                              <div className="flex-col">
                                <label
                                  htmlFor="date-of-birth"
                                  className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                >
                                  Date of Birth
                                  <span className="text-red-700">*</span>
                                </label>
                                {/* {console.log("inside baby if", dateValue)} */}
                                <Controller
                                  render={({ field }) => {
                                    console.log(
                                      field.value,
                                      typeof field.value,
                                      "field .value"
                                    );
                                    return (
                                      // <input
                                      //   {...field}
                                      //   type="date"
                                      //   name="dobInEpoch"
                                      //   max={
                                      //     new Date().toISOString().split("T")[0]
                                      //   }
                                      //    pattern="DD/MM/YYYY"
                                      //   disabled={
                                      //     disabled && !isComingFromEditAsBaby
                                      //   }
                                      //   id="dateEnd"
                                      //   onChangeCapture={(e) => {
                                      //     getAge(e.target.value),
                                      //       setIsDateAuthentic(true),
                                      //       setGeneralDetails({
                                      //         ...generalDetails,
                                      //         dob: e.target.value,
                                      //         dobInEpoch: moment(
                                      //           e.target.value
                                      //         ).unix(),
                                      //       });
                                      //     //  field.value = { dateValue }
                                      //   }}
                                      //   // defaultValue={dateValue}
                                      //   value={
                                      //     typeof field.value === "string"
                                      //       ? field.value
                                      //       : dateValue
                                      //   }
                                      //   onBlur={(e) => AgeValidationFun(e)}
                                      //   className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                      // />
                                      <Space direction="vertical" size={12}>
                                        <DatePicker
                                          {...field}
                                          name="dobInEpoch"
                                          dateFormat="dd/MM/yyyy"
                                          placeholder="DD/MM/YYYY"
                                          max={
                                            new Date()
                                              .toISOString()
                                              .split("T")[0]
                                          }
                                          // pattern="DD-MM-YYYY"
                                          disabled={
                                            disabled && !isComingFromEditAsBaby
                                          }
                                          id="dateEnd"
                                          onChangeCapture={(e) => {
                                            getAge(e),
                                              setIsDateAuthentic(true),
                                              setGeneralDetails({
                                                ...generalDetails,
                                                dob: e,
                                                dobInEpoch: moment(e).unix(),
                                              });
                                            //  field.value = { dateValue }
                                          }}
                                          // defaultValue={dateValue}
                                          value={
                                            typeof (field?.value) === "string"
                                              ? dayjs(field.value)
                                              : dayjs(dateValue)
                                          }
                                          // value={dayjs(field.value || dateValue)}
                                          onBlur={(e) => AgeValidationFun(e)}
                                          className="block w-full -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                          format={dateFormatList}
                                        />
                                      </Space>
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
                                {errors.dobInEpoch &&
                                  errors.dobInEpoch.type === "required" && (
                                    <p
                                      role="alert"
                                      className="text-red-500 text-xs pt-1"
                                    >
                                      Date of Birth is required
                                    </p>
                                  )}
                              </div>
                              <div className="flex-col">
                                {editStatus ? (
                                  <input
                                    className="ml-4 -mt-2"
                                    onClick={() => {
                                      dateAuthentic();
                                    }}
                                    checked={isDateAuthentic}
                                    type="checkbox"
                                    disabled={
                                      disabled && !isComingFromEditAsBaby
                                    }
                                  />
                                ) : (
                                  <input
                                    className="ml-4 -mt-2"
                                    onClick={() => {
                                      dateAuthentic();
                                    }}
                                    checked={isDateAuthentic}
                                    type="checkbox"
                                  />
                                )}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                            <div className="flex justify-between w-full">
                              <div className="flex-col">
                                <label
                                  htmlFor="date-of-birth"
                                  className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                >
                                  Date of Birth
                                  <span className="text-red-700">*</span>
                                </label>
                                {console.log(dateValue,'value rendering date')}
                                <Controller
                                  render={({ field }) => {
                                    console.log(
                                      field.value,
                                      typeof field.value,
                                      "This field .value"
                                    );
                                    return (
                                      // <input
                                      //   {...field}
                                      //   type="date"
                                      //   name="dobInEpoch"
                                      //   disabled={
                                      //     disabled && !isComingFromEditAsBaby
                                      //   }
                                      //   id="dateEnd"
                                      //   max={
                                      //     new Date().toISOString().split("T")[0]
                                      //   }
                                      //   onChangeCapture={(e) => {
                                      //     getAge(e.target.value),
                                      //       setIsDateAuthentic(true),
                                      //       setGeneralDetails({
                                      //         ...generalDetails,
                                      //         dob: e.target.value,
                                      //         dobInEpoch: moment(
                                      //           e.target.value
                                      //         ).unix(),
                                      //       });
                                      //     //  field.value = { dateValue }
                                      //   }}
                                      //   // defaultValue={dateValue}
                                      //   value={
                                      //     typeof field.value === "string"
                                      //       ? field.value
                                      //       : dateValue
                                      //   }
                                      //   onBlur={(e) => AgeValidationFun(e)}
                                      //   className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                      // />
                                      <Space direction="vertical" size={12}>
                                        <DatePicker
                                          {...field}
                                          name="dobInEpoch"
                                          dateFormat="dd/MM/yyyy"
                                          placeholder="DD/MM/YYYY"
                                          disabled={
                                            disabled && !isComingFromEditAsBaby
                                          }
                                          id="dateEnd"
                                          max={
                                            new Date()
                                              .toISOString()
                                              .split("T")[0]
                                          }
                                          onChangeCapture={(e) => {
                                            getAge(e),
                                              setIsDateAuthentic(true),
                                              setGeneralDetails({
                                                ...generalDetails,
                                                dob: e,
                                                dobInEpoch: moment(e).unix(),
                                              });
                                            //  field.value = { dateValue }
                                          }}
                                          // defaultValue={dateValue}
                                            value={
                                          typeof field.value === "string"
                                            ? dayjs(field.value)
                                            : dayjs(dateValue)
                                        }
                                          onBlur={(e) => AgeValidationFun(e)}
                                          className="block w-full -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                          format={dateFormatList}
                                        />
                                      </Space>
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
                                {errors.dobInEpoch &&
                                  errors.dobInEpoch.type === "required" && (
                                    <p
                                      role="alert"
                                      className="text-red-500 text-xs pt-1"
                                    >
                                      Date of Birth is required
                                    </p>
                                  )}
                              </div>
                              <div className="flex-col">
                                {editStatus ? (
                                  <input
                                    className="ml-4 -mt-2"
                                    onClick={() => {
                                      dateAuthentic();
                                    }}
                                    checked={isDateAuthentic}
                                    type="checkbox"
                                    disabled={
                                      disabled && !isComingFromEditAsBaby
                                    }
                                  />
                                ) : (
                                  <input
                                    className="ml-4 -mt-2"
                                    onClick={() => {
                                      dateAuthentic();
                                    }}
                                    checked={isDateAuthentic}
                                    type="checkbox"
                                  />
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </>
                    ) : newDateSelected ? (
                      <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <div className="flex justify-between w-full">
                          <div className="flex-col">
                            <label
                              htmlFor="date-of-birth"
                              className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                            >
                              Date of Birth
                              <span className="text-red-700">*</span>
                            </label>
                            {console.log(
                              dateValue,
                              "dat value format innnn"
                            )}
                            <Controller
                              render={({ field }) => (
                                // <input
                                //   {...field}
                                //   type="date"
                                //   name="dobInEpoch"
                                //   value={dateValue}
                                //   disabled={disabled && !isComingFromEditAsBaby}
                                //   //id="dobInEpoch"
                                //   id="dateEnd"
                                //   max={new Date().toISOString().split("T")[0]}
                                //   onChange={(e) => {
                                //     // CalculateDOB(e.target.value),
                                //     getAge(e.target.value),
                                //       setIsDateAuthentic(true),
                                //       setGeneralDetails({
                                //         ...generalDetails,
                                //         dob: e.target.value,
                                //         dobInEpoch: moment(
                                //           e.target.value
                                //         ).unix(),
                                //       }),
                                //       setNewDateSelected(false);
                                //   }}
                                //   onBlur={(e) => AgeValidationFun(e)}
                                //   className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                // />
                                <Space direction="vertical" size={12}>
                                  <DatePicker
                                    {...field}
                                    name="dobInEpoch"
                                    placeholder="DD/MM/YYYY"
                                    dateFormat="dd/MM/yyyy"
                                    value={dayjs(dateValue)}
                                    disabled={
                                      disabled && !isComingFromEditAsBaby
                                    }
                                    //id="dobInEpoch"
                                    id="dateEnd"
                                    max={new Date().toISOString().split("T")[0]}
                                    onChange={(e) => {
                                      // CalculateDOB(e.target.value),
                                      getAge(e),
                                        setIsDateAuthentic(true),
                                        setGeneralDetails({
                                          ...generalDetails,
                                          dob: e?._i,
                                          dobInEpoch: moment(
                                            e
                                          ).unix(),
                                        }),
                                        setNewDateSelected(false);
                                    }}
                                    onBlur={(e) => AgeValidationFun(e)}
                                    className="block w-full -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                    format={dateFormatList}
                                  />
                                </Space>
                              )}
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
                              disabled={disabled && !isComingFromEditAsBaby}
                              type="checkbox"
                            />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="relative  col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <div className="flex justify-between w-full">
                          <div className="flex-col">
                            <label
                              htmlFor="date-of-birth"
                              className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                            >
                              Date of Birth
                              <span className="text-red-700">*</span>
                            </label>

                            <Controller
                              render={({ field }) => (
                                // <input
                                //   {...field}
                                //   type="date"
                                //   name="dobInEpoch"
                                //   //dateFormaut="dd/MM/yyyy"
                                //   //value={dateValue}
                                //   //id="dobInEpoch"
                                //   // required
                                //   id="dateEnd"
                                //   // disabled={disabled}
                                //   max={new Date().toISOString().split("T")[0]}
                                //   onChange={(e) => {
                                //     getAge(e?.target?.value),
                                //       setIsDateAuthentic(true),
                                //       setGeneralDetails({
                                //         ...generalDetails,
                                //         dob: e?.target?.value,
                                //         dobInEpoch: moment(
                                //           e?.target?.value
                                //         ).unix(),
                                //       });
                                //     //  field.value = { dateValue }
                                //   }}
                                //   onBlur={(e) => AgeValidationFun(e)}
                                //   className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                // />
                                <Space direction="vertical" size={12}>
                                  <DatePicker
                                    {...field}
                                    name="dobInEpoch"
                                    dateFormat="dd/MM/yyyy"
                                    placeholder="DD/MM/YYYY"
                                    //value={dateValue}
                                    //id="dobInEpoch"
                                    // required
                                    id="dateEnd"
                                    // disabled={disabled}
                                    max={new Date().toISOString().split("T")[0]}
                                    onChange={(e) => {
                                      getAge(e),
                                        setIsDateAuthentic(true),
                                        console.log(moment(
                                          e
                                        ).unix(), "moment")
                                        setGeneralDetails({
                                          ...generalDetails,
                                          dob: e?._i,
                                          dobInEpoch: moment(
                                            e
                                          ).unix(),
                                        });
                                      //  field.value = { dateValue }
                                    }}
                                    onBlur={(e) => AgeValidationFun(e)}
                                    className="block w-full -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                    // defaultValue={'01/01/2015',dateFormatList[0]}
                                    format={dateFormatList}
                                  />
                                </Space>
                              )}
                              name="dobInEpoch"
                              control={control}
                              rules={{ required: false }}
                            />
                            {console.log(dobValidation, "controllerError")}
                            {dobValidation ? (
                              <div className="text-red-500 text-xs text">
                                Date of Birth is required
                              </div>
                            ) : null}
                            {errors.dobInEpoch &&
                              errors.dobInEpoch.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-xs pt-1"
                                >
                                  Date of Birth is required
                                </p>
                              )}
                          </div>
                          <div className="flex-col">
                            <input
                              className="-mt-2"
                              onClick={() => {
                                dateAuthentic();
                              }}
                              disabled={disabled && !isComingFromEditAsBaby}
                              checked={isDateAuthentic}
                              type="checkbox"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                    {console.log(babyField, "baby field status")}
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
                              <Controller
                                render={({ field }) => (
                                  <input
                                    {...field}
                                    type="text"
                                    name="age"
                                    maxLength={3}
                                    placeholder="Age is years"
                                    disabled={
                                      (disabled && !isComingFromEditAsBaby) ||
                                      isDateAuthentic
                                    }
                                    max={new Date()}
                                    id="age"
                                    onChange={(e: any) => {
                                      // setAgeYear(e.target.value),
                                      // (e)=>AgeValidationFunForBaby(e)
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
                              {errors.age && errors.age.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-xs pt-1"
                                >
                                  Year is required
                                </p>
                              )}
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
                                      disabled={
                                        (disabled && !isComingFromEditAsBaby) ||
                                        isDateAuthentic
                                      }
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
                              {errors.age && errors.age.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-xs pt-1"
                                >
                                  Month is required
                                </p>
                              )}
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
                                      disabled={
                                        (disabled && !isComingFromEditAsBaby) ||
                                        isDateAuthentic
                                      }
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
                              {errors.age && errors.age.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-xs pt-1"
                                >
                                  Day is required
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : isThreeYearsOlder ? (
                      <div className="relative col-span-6 h-8  sm:col-span-3 px-3 py-2 shadow-sm focus-within:ring-indigo-600">
                        <div className="grid grid-cols-3 gap-6">
                          {/* age */}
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
                                    {...field}
                                    type="text"
                                    name="age"
                                    maxLength={3}
                                    disabled={
                                      (disabled && !isComingFromEditAsBaby) ||
                                      isDateAuthentic
                                    }
                                    placeholder="Age is years"
                                    //disabled={disabled ? disabled : true}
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
                                    value={!ageYear ? "" : ageYear}
                                  />
                                )}
                                name="age"
                                control={control}
                                rules={{ required: false }}
                              />
                              {errors.age && errors.age.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-xs pt-1"
                                >
                                  Year is required
                                </p>
                              )}
                            </div>
                            <div className="col-span-6 sm:col-span-6 w-4">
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
                                      disabled={
                                        (disabled && !isComingFromEditAsBaby) ||
                                        isDateAuthentic
                                      }
                                      //disabled={disabled ? disabled : true}
                                      maxLength={2}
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
                                      //     ? ageMonth
                                      //     : ageMonth >= 3 && ageYear < 3
                                      //       ? ageMonth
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
                              {errors.age && errors.age.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-xs pt-1"
                                >
                                  Month is required
                                </p>
                              )}
                            </div>
                            <div className="col-span-6 pl-24 sm:col-span-6 w-40">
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
                                      //disabled={disabled ? disabled : true}
                                      name="age"
                                      disabled={
                                        (disabled && !isComingFromEditAsBaby) ||
                                        isDateAuthentic
                                      }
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
                                      //       ? ageDay - ageMonth * 30
                                      //       : ageDay > 0 && ageYear < 3
                                      //         ? ageDay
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
                              {errors.age && errors.age.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-xs pt-1"
                                >
                                  Day is required
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="relative col-span-6 h-8 -mt-2 sm:col-span-3 px-3 py-2 shadow-sm focus-within:ring-indigo-600">
                        <div className="grid grid-cols-3 gap-6">
                          {/* age */}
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
                                    disabled={
                                      (disabled && !isComingFromEditAsBaby) ||
                                      isDateAuthentic
                                    }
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
                              {errors.age && errors.age.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-xs pt-1"
                                >
                                  Year is required
                                </p>
                              )}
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
                                      disabled={
                                        (disabled && !isComingFromEditAsBaby) ||
                                        isDateAuthentic
                                      }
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
                              {errors.age && errors.age.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-xs pt-1"
                                >
                                  Month is required
                                </p>
                              )}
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
                                      disabled={
                                        (disabled && !isComingFromEditAsBaby) ||
                                        isDateAuthentic
                                      }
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
                              {errors.age && errors.age.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-xs pt-1"
                                >
                                  Day is required
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                                className="block w-full h-6 -mt-1 border-0 p-0 text-gray-500 placeholder-gray-500 focus:ring-0 sm:text-sm"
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
                    </div>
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
                            //pattern="^[0-9]+$"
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
                      {errors.mobileNumber &&
                        errors.mobileNumber.type === "required" && (
                          <p role="alert" className="text-red-500 text-xs pt-1">
                            Mobile Number is required
                          </p>
                        )}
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
                            pattern="^[0-9]+$"
                            id="mobileNumber"
                            maxLength={10}
                            autoComplete="mobileNumber"
                            placeholder="Mobile Number"
                            className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                            onChange={(e) => {
                              MobileNumberValidation(e),
                                setGeneralDetails({
                                  ...generalDetails,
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
                    {babyField ? (
                      <>
                        {inputDisabledEmail ? (
                          <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                            <label
                              htmlFor="email-address"
                              className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                            >
                              Email address
                              <span className="text-red-700">*</span>
                            </label>
                            <Controller
                              render={({ field }) => (
                                <input
                                  {...field}
                                  type="text"
                                  name="email-address"
                                  pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
                                  id="email-address"
                                  autoComplete="email"
                                  maxlength="75"
                                  placeholder="Email"
                                  disabled={disabled}
                                  className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                  onChange={(e) => {
                                    setGeneralDetails({
                                      ...generalDetails,
                                      communication: {
                                        emailId: e.target.value,
                                      },
                                    });
                                    field.onChange(e.target.value);
                                  }}
                                />
                              )}
                              name="emailId"
                              control={control}
                              rules={{ required: true }}
                            />
                            {errors.emailId &&
                              errors.emailId.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-xs pt-1"
                                >
                                  Email Address is required
                                </p>
                              )}
                          </div>
                        ) : (
                          <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                            <label
                              htmlFor="email-address"
                              className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                            >
                              Email address
                              <span className="text-red-700">*</span>
                            </label>
                            <Controller
                              render={({ field }) => (
                                <input
                                  {...field}
                                  type="text"
                                  name="email-address"
                                  pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
                                  id="email-address"
                                  autoComplete="email"
                                  maxlength="75"
                                  placeholder="Email"
                                  className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                  onChange={(e) => {
                                    setGeneralDetails({
                                      ...generalDetails,
                                      communication: {
                                        emailId: e.target.value,
                                      },
                                    });
                                    field.onChange(e.target.value);
                                  }}
                                />
                              )}
                              name="emailId"
                              control={control}
                              rules={{ required: true }}
                            />
                            {errors.emailId &&
                              errors.emailId.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-xs pt-1"
                                >
                                  Email Address is required
                                </p>
                              )}
                          </div>
                        )}
                      </>
                    ) : inputDisabledEmail ? (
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
                              pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
                              // disabled={disabled}
                              id="email-address"
                              maxlength="75"
                              autoComplete="email"
                              placeholder="Email"
                              disabled={disabled}
                              className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                              onChange={(e) => {
                                setGeneralDetails({
                                  ...generalDetails,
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
                        {schemaData?.appUserInfo?.communication
                          .isEmailVerified === false ? (
                          <div className="relative h-8 shadow-sm ">
                            <span className="text-xs px-2 text-red-500 -mt-4">
                              Email not Verified
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                sendEmail(
                                  schemaData?.appUserInfo?.communication.emailId
                                ),
                                  setAlertMessage("Sent Mail Successfully"),
                                  setAlertMessageStatus(true);
                              }}
                              className="-mt-2 inline-flex items-center rounded-md border border-transparent bg-indigo-600 px-1 py-1 text-xs leading-4 text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                            >
                              Resend
                            </button>
                          </div>
                        ) : schemaData?.appUserInfo?.communication
                            .isEmailVerified ? (
                          schemaData?.appUserInfo?.communication
                            ?.isEmailVerified !== false &&
                          router?.query?.prismUHId ? (
                            <p className="text-xs py-3 text-lime-500">
                              Verified Email
                            </p>
                          ) : null
                        ) : null}
                        {errors.emailId &&
                          errors.emailId.type === "required" && (
                            <p
                              role="alert"
                              className="text-red-500 text-xs pt-1"
                            >
                              Email Address is required
                            </p>
                          )}
                      </div>
                    ) : (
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
                              pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
                              //  disabled={disabled}
                              id="email-address"
                              maxlength="75"
                              autoComplete="email"
                              placeholder="Email"
                              className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                              onChange={(e) => {
                                setGeneralDetails({
                                  ...generalDetails,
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
                        {schemaData?.appUserInfo?.communication
                          .isEmailVerified === false ? (
                          <div className="relative h-8 shadow-sm ">
                            <span className="text-xs px-2 text-red-500 -mt-4">
                              Email not Verified
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                sendEmail(
                                  schemaData?.appUserInfo?.communication.emailId
                                ),
                                  setAlertMessage("Sent Mail Successfully"),
                                  setAlertMessageStatus(true);
                              }}
                              className="-mt-2 inline-flex items-center rounded-md border border-transparent bg-indigo-600 px-1 py-1 text-xs leading-4 text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                            >
                              Resend
                            </button>
                          </div>
                        ) : schemaData?.appUserInfo?.communication
                            .isEmailVerified ? (
                          schemaData?.appUserInfo?.communication
                            ?.isEmailVerified !== false &&
                          router?.query?.prismUHId ? (
                            <p className="text-xs py-3 text-lime-500">
                              Verified Email
                            </p>
                          ) : null
                        ) : null}
                        {errors.emailId &&
                          errors.emailId.type === "required" && (
                            <p
                              role="alert"
                              className="text-red-500 text-xs pt-1"
                            >
                              Email Address is required
                            </p>
                          )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white px-4 py-5 shadow sm:rounded-lg sm:p-6">
            <div className="md:grid md:grid-cols-3 md:gap-6 -mb-4">
              <div className="md:col-span-1 lg:-mt-6">
                <h3 className="text-lg font-medium leading-6 text-gray-900">
                  PRESENT ADDRESS DETAILS
                </h3>
              </div>
              <div className="mt-5 space-y-6 md:col-span-3 md:mt-0">
                <div className="mt-5 md:col-span-1 md:mt-0">
                  <div className="grid grid-cols-9 gap-x-20 gap-y-6 -mt-3">
                    <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                      <label
                        htmlFor="location"
                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      >
                        Location
                      </label>
                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            value={field?.value}
                            {...setSearchLocation(field?.value)}
                            id="location"
                            maxlength="150"
                            type="text"
                            name="location"
                            autoComplete="location"
                            placeholder="Location"
                            className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          />
                        )}
                        name="location"
                        control={control}
                        rules={{ required: false }}
                      />
                    </div>
                    {console.log(selectedAddress?.pincode, "selectedAddress")}
                    <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                      <label
                        htmlFor="pincode"
                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      >
                        Pin code<span className="text-red-700">*</span>
                      </label>
                      <Combobox
                        onChange={(item: any) => {
                          onSelectedPincode(item);
                        }}
                        name="pincode"
                        value={selectedAddress?.pincode?.toString()}
                      >
                        <Combobox.Input
                          id="pincode"
                          maxlength="6"
                          // required
                          type="text"
                          placeholder="pincode"
                          onChange={(e: any) => {
                            getAddressByPincode(e);
                          }}
                          pattern="^(\s*[0-9]+\s*)+$"
                          // pattern="/^(\d{4}|\d{6})$/"
                          className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                        />
                        <Combobox.Options className="overflow-y-auto h-80">
                          {locationData?.map((item: any, idx: any) => (
                            <Combobox.Option
                              key={idx}
                              value={item}
                              className={({ active }) =>
                                classNames(
                                  "relative hover:bg-indigo-600 hover:text-white text-gray-900 cursor-default select-none py-2 pl-3 pr-9 bg-gray-50 rounded-md z-50",
                                  active
                                    ? "hover:bg-indigo-600 hover:text-white text-gray-900 bg-gray-50"
                                    : "text-gray-900 bg-gray-50"
                                )
                              }
                            >
                              {({ active, selected }) => (
                                <>
                                  <li>
                                    <div className="flex overflow-x-auto">
                                      <span
                                        className={classNames(
                                          "truncate",
                                          selected && "font-semibold"
                                        )}
                                      >
                                        <div className="text-sm pl-6 pt-2">
                                          localityName:{" "}
                                          <span className="text-sm">
                                            {item?.localityName}
                                          </span>
                                        </div>
                                      </span>
                                    </div>
                                  </li>
                                  <li>
                                    <div className="flex overflow-x-auto ">
                                      <span
                                        className={classNames(
                                          "truncate",
                                          selected && "font-semibold"
                                        )}
                                      >
                                        <div className="text-sm pl-6 pt-2">
                                          officeName:{" "}
                                          <span className="text-sm">
                                            {item?.officeName}
                                          </span>
                                        </div>
                                      </span>
                                    </div>
                                  </li>
                                  <li>
                                    <div className="flex overflow-x-auto ">
                                      <span
                                        className={classNames(
                                          "truncate",
                                          selected && "font-semibold"
                                        )}
                                      >
                                        <div className="text-sm pl-6 pt-2">
                                          subDistrict:{" "}
                                          <span className="text-sm">
                                            {item?.subDistrict}
                                          </span>
                                        </div>
                                      </span>
                                    </div>
                                  </li>
                                  <li>
                                    <div className="flex overflow-x-auto ">
                                      <span
                                        className={classNames(
                                          "truncate",
                                          selected && "font-semibold"
                                        )}
                                      >
                                        <div className="text-sm pl-6 pt-2">
                                          district:{" "}
                                          <span className="text-sm p-2">
                                            {item?.district}
                                          </span>
                                        </div>
                                      </span>
                                    </div>
                                  </li>
                                  <li>
                                    <div className="flex overflow-x-auto ">
                                      <span
                                        className={classNames(
                                          "truncate",
                                          selected && "font-semibold"
                                        )}
                                      >
                                        <div className="text-sm pl-6 pt-2">
                                          state:{" "}
                                          <span className="text-sm p-2">
                                            {item?.state}
                                          </span>
                                        </div>
                                      </span>
                                    </div>
                                  </li>
                                  <li>
                                    <div className="flex overflow-x-auto ">
                                      <span
                                        className={classNames(
                                          "truncate",
                                          selected && "font-semibold"
                                        )}
                                      >
                                        <div className="text-sm pl-6 pt-2">
                                          pincode:{" "}
                                          <span className="text-sm p-2">
                                            {item?.pincode}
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
                                    ></span>
                                  )}
                                </>
                              )}
                            </Combobox.Option>
                          ))}
                        </Combobox.Options>
                      </Combobox>
                      {pincodeValidation ? (
                        <div className="text-red-500 text-xs text">
                          Pin code is required
                        </div>
                      ) : (
                        ""
                      )}
                    </div>
                    <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                      <label
                        htmlFor="area"
                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      >
                        Area<span className="text-red-700">*</span>
                      </label>

                      <Combobox
                        onChange={(item: any) => {
                          onSelectedArea(item);
                        }}
                        value={selectedAddress?.localityName?.toString()}
                      >
                        <Combobox.Input
                          id="area"
                          name="area"
                          type="text"
                          maxLength={50}
                          placeholder="area"
                          onChange={(e: any) => getAddressByArea(e)}
                          className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                        />
                        <Combobox.Options className="overflow-y-auto h-80">
                          {locationData?.map((item: any, idx: any) => (
                            <Combobox.Option
                              key={idx}
                              value={item}
                              className={({ active }) =>
                                classNames(
                                  "relative hover:bg-indigo-600 hover:text-white text-gray-900 cursor-default select-none py-2 pl-3 pr-9 bg-white rounded-md z-50",
                                  active
                                    ? "hover:bg-indigo-600 hover:text-white text-gray-900 bg-gray-50"
                                    : "text-gray-900 bg-gray-50"
                                )
                              }
                            >
                              {({ active, selected }) => (
                                <>
                                  <li>
                                    <div className="flex overflow-x-auto">
                                      <span
                                        className={classNames(
                                          "truncate",
                                          selected && "font-semibold"
                                        )}
                                      >
                                        <div className="text-sm pl-2 pt-2">
                                          localityName:{" "}
                                          <span className="text-sm">
                                            {item?.localityName}
                                          </span>
                                        </div>
                                      </span>
                                    </div>
                                  </li>
                                  <li>
                                    <div className="flex overflow-x-auto ">
                                      <span
                                        className={classNames(
                                          "truncate",
                                          selected && "font-semibold"
                                        )}
                                      >
                                        <div className="text-sm pl-2 pt-2">
                                          officeName:{" "}
                                          <span className="text-sm">
                                            {item?.officeName}
                                          </span>
                                        </div>
                                      </span>
                                    </div>
                                  </li>
                                  <li>
                                    <div className="flex overflow-x-auto ">
                                      <span
                                        className={classNames(
                                          "truncate",
                                          selected && "font-semibold"
                                        )}
                                      >
                                        <div className="text-sm pl-2 pt-2">
                                          subDistrict:{" "}
                                          <span className="text-sm">
                                            {item?.subDistrict}
                                          </span>
                                        </div>
                                      </span>
                                    </div>
                                  </li>
                                  <li>
                                    <div className="flex overflow-x-auto ">
                                      <span
                                        className={classNames(
                                          "truncate",
                                          selected && "font-semibold"
                                        )}
                                      >
                                        <div className="text-sm pl-2 pt-2">
                                          district:{" "}
                                          <span className="text-sm p-2">
                                            {item?.district}
                                          </span>
                                        </div>
                                      </span>
                                    </div>
                                  </li>
                                  <li>
                                    <div className="flex overflow-x-auto ">
                                      <span
                                        className={classNames(
                                          "truncate",
                                          selected && "font-semibold"
                                        )}
                                      >
                                        <div className="text-sm pl-2 pt-2">
                                          state:{" "}
                                          <span className="text-sm p-2">
                                            {item?.state}
                                          </span>
                                        </div>
                                      </span>
                                    </div>
                                  </li>
                                  <li>
                                    <div className="flex overflow-x-auto ">
                                      <span
                                        className={classNames(
                                          "truncate",
                                          selected && "font-semibold"
                                        )}
                                      >
                                        <div className="text-sm pl-2 pt-2">
                                          pincode:{" "}
                                          <span className="text-sm p-2">
                                            {item?.pincode}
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
                                    ></span>
                                  )}
                                </>
                              )}
                            </Combobox.Option>
                          ))}
                        </Combobox.Options>
                      </Combobox>
                    </div>

                    <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                      <label
                        htmlFor="city"
                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      >
                        City/Village<span className="text-red-700">*</span>
                      </label>
                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            onChange={(e: any) => getCity(e)}
                            value={selectedAddress?.district || field?.value}
                            {...setSearchCity(
                              selectedAddress?.district || field?.value
                            )}
                            id="city"
                            type="text"
                            name="city"
                            disabled
                            autoComplete="city"
                            placeholder="city"
                            className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          />
                        )}
                        name="city"
                        control={control}
                        rules={{ required: false }}
                      />
                      {errors.city && errors.city.type === "required" && (
                        <p role="alert" className="text-red-500 text-xs pt-1">
                          City/Village is required
                        </p>
                      )}
                    </div>
                    <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                      <label
                        htmlFor="State"
                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      >
                        State/Province<span className="text-red-700">*</span>
                      </label>
                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            id="state"
                            type="text"
                            disabled
                            name="state"
                            value={selectedAddress?.state || field?.value}
                            {...setSearchState(
                              selectedAddress?.state || field?.value
                            )}
                            autoComplete="state"
                            placeholder="state"
                            className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          />
                        )}
                        name="state"
                        control={control}
                        rules={{ required: false }}
                      />
                      {errors.state && errors.state.type === "required" && (
                        <p role="alert" className="text-red-500 text-xs pt-1">
                          State/Province is required
                        </p>
                      )}
                    </div>
                    <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                      <label
                        htmlFor="country"
                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      >
                        Country
                      </label>
                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            id="country"
                            type="text"
                            disabled
                            name="country"
                            value={selectedAddress?.country || field?.value}
                            {...setSearchCountry(
                              selectedAddress?.country || field?.value
                            )}
                            autoComplete="country"
                            placeholder="Country"
                            className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          />
                        )}
                        name="country"
                        control={control}
                        rules={{ required: false }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white px-4 shadow sm:rounded-lg sm:p-6">
            <div className="md:grid md:grid-cols-3 md:gap-6 -mb-4">
              <div className="md:col-span-3 lg:-mt-8">
                <div className="flex justify-between">
                  <h3 className="text-lg font-medium leading-6 text-gray-900">
                    PERMANENT ADDRESS DETAILS
                  </h3>
                  <div className="p-1 shadow-md">
                    <input
                      onClick={(e) => addressHide(e)}
                      checked={addressChecked}
                      type="checkbox"
                    />
                    <span className="text-xs ml-2 text-gray-500">
                      - SAME AS PRESENT ADDRESS{" "}
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-5 space-y-6 md:col-span-3 md:mt-0">
                <div className="mt-5 md:col-span-1 md:mt-0">
                  {hideParmanentAddress ? null : (
                    <div className="grid grid-cols-9 gap-x-20 gap-y-6 -mt-3">
                      <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <label
                          htmlFor="location"
                          className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                        >
                          Location
                        </label>
                        {hideParmanentAddress ? (
                          <Controller
                            render={({ field }) => (
                              <input
                                {...field}
                                id="location"
                                {...setSearchPermanentLocation(field?.value)}
                                type="text"
                                maxlength="150"
                                name="location"
                                autoComplete="location"
                                placeholder="Location"
                                className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                value={field?.value}
                              />
                            )}
                            name="permanentlocation"
                            control={control}
                            rules={{ required: false }}
                          />
                        ) : (
                          <Controller
                            render={({ field }) => (
                              <input
                                {...field}
                                value={field?.value}
                                {...setSearchPermanentLocation(field?.value)}
                                id="location"
                                type="text"
                                maxlength="50"
                                name="location"
                                autoComplete="location"
                                placeholder="Location"
                                className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                //value={field?.value}
                              />
                            )}
                            name="permanentlocation"
                            control={control}
                            rules={{ required: false }}
                          />
                        )}{" "}
                      </div>
                      {addressChecked ? (
                        <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                          <label
                            htmlFor="pincode"
                            className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                          >
                            Pin code<span className="text-red-700">*</span>
                          </label>

                          <Combobox
                            onChange={(item: any) => {
                              onSelectedPincodePermanent(item);
                            }}
                            value={selectedPermanentAddress?.pincode?.toString()}
                          >
                            <Combobox.Input
                              id="pincode"
                              name="pincode"
                              type="text"
                              // required
                              maxLength={6}
                              placeholder="pincode"
                              onChange={(e: any) =>
                                getAddressByPincodePermanentAddress(e)
                              }
                              pattern="^(\s*[0-9]+\s*)+$"
                              className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                            />
                            <Combobox.Options className="overflow-y-auto h-80">
                              {locationData?.map((item: any, idx: any) => (
                                <Combobox.Option
                                  key={idx}
                                  value={item}
                                  className={({ active }) =>
                                    classNames(
                                      "relative hover:bg-indigo-600 hover:text-white text-gray-900 cursor-default select-none py-2 pl-3 pr-9 bg-white rounded-md z-50",
                                      active
                                        ? "hover:bg-indigo-600 hover:text-white text-gray-900 bg-gray-50"
                                        : "text-gray-900 bg-gray-50"
                                    )
                                  }
                                >
                                  {({ active, selected }) => (
                                    <>
                                      <li>
                                        <div className="flex overflow-x-auto">
                                          <span
                                            className={classNames(
                                              "truncate",
                                              selected && "font-semibold"
                                            )}
                                          >
                                            <div className="text-sm pl-6 pt-2">
                                              localityName:{" "}
                                              <span className="text-sm">
                                                {item?.localityName}
                                              </span>
                                            </div>
                                          </span>
                                        </div>
                                      </li>
                                      <li>
                                        <div className="flex overflow-x-auto ">
                                          <span
                                            className={classNames(
                                              "truncate",
                                              selected && "font-semibold"
                                            )}
                                          >
                                            <div className="text-sm pl-6 pt-2">
                                              officeName:{" "}
                                              <span className="text-sm">
                                                {item?.officeName}
                                              </span>
                                            </div>
                                          </span>
                                        </div>
                                      </li>
                                      <li>
                                        <div className="flex overflow-x-auto ">
                                          <span
                                            className={classNames(
                                              "truncate",
                                              selected && "font-semibold"
                                            )}
                                          >
                                            <div className="text-sm pl-6 pt-2">
                                              subDistrict:{" "}
                                              <span className="text-sm">
                                                {item?.subDistrict}
                                              </span>
                                            </div>
                                          </span>
                                        </div>
                                      </li>
                                      <li>
                                        <div className="flex overflow-x-auto ">
                                          <span
                                            className={classNames(
                                              "truncate",
                                              selected && "font-semibold"
                                            )}
                                          >
                                            <div className="text-sm pl-6 pt-2">
                                              district:{" "}
                                              <span className="text-sm p-2">
                                                {item?.district}
                                              </span>
                                            </div>
                                          </span>
                                        </div>
                                      </li>
                                      <li>
                                        <div className="flex overflow-x-auto ">
                                          <span
                                            className={classNames(
                                              "truncate",
                                              selected && "font-semibold"
                                            )}
                                          >
                                            <div className="text-sm pl-6 pt-2">
                                              state:{" "}
                                              <span className="text-sm p-2">
                                                {item?.state}
                                              </span>
                                            </div>
                                          </span>
                                        </div>
                                      </li>
                                      <li>
                                        <div className="flex overflow-x-auto ">
                                          <span
                                            className={classNames(
                                              "truncate",
                                              selected && "font-semibold"
                                            )}
                                          >
                                            <div className="text-sm pl-6 pt-2">
                                              pincode:{" "}
                                              <span className="text-sm p-2">
                                                {item?.pincode}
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
                                        ></span>
                                      )}
                                    </>
                                  )}
                                </Combobox.Option>
                              ))}
                            </Combobox.Options>
                          </Combobox>
                          {parmanentPinCodeValidation ? (
                            <div className="text-red-500 text-xs text">
                              Pin code is required
                            </div>
                          ) : (
                            ""
                          )}
                        </div>
                      ) : (
                        <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                          <label
                            htmlFor="pincode"
                            className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                          >
                            Pin code<span className="text-red-700">*</span>
                          </label>

                          <Combobox
                            onChange={(item: any) => {
                              onSelectedPincodePermanent(item);
                            }}
                            value={selectedPermanentAddress?.pincode?.toString()}
                          >
                            <Combobox.Input
                              id="pincode"
                              name="pincode"
                              // required
                              type="text"
                              maxLength={6}
                              placeholder="pincode"
                              onChange={(e: any) =>
                                getAddressByPincodePermanentAddress(e)
                              }
                              pattern="^(\s*[0-9]+\s*)+$"
                              className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                            />
                            <Combobox.Options className="overflow-y-auto h-80">
                              {locationData?.map((item: any, idx: any) => (
                                <Combobox.Option
                                  key={idx}
                                  value={item}
                                  className={({ active }) =>
                                    classNames(
                                      "relative hover:bg-indigo-600 hover:text-white text-gray-900 cursor-default select-none py-2 pl-3 pr-9 bg-white rounded-md z-50",
                                      active
                                        ? "hover:bg-indigo-600 hover:text-white text-gray-900 bg-gray-50"
                                        : "text-gray-900 bg-gray-50"
                                    )
                                  }
                                >
                                  {({ active, selected }) => (
                                    <>
                                      <li>
                                        <div className="flex overflow-x-auto">
                                          <span
                                            className={classNames(
                                              "truncate",
                                              selected && "font-semibold"
                                            )}
                                          >
                                            <div className="text-sm pl-6 pt-2">
                                              localityName:{" "}
                                              <span className="text-sm">
                                                {item?.localityName}
                                              </span>
                                            </div>
                                          </span>
                                        </div>
                                      </li>
                                      <li>
                                        <div className="flex overflow-x-auto ">
                                          <span
                                            className={classNames(
                                              "truncate",
                                              selected && "font-semibold"
                                            )}
                                          >
                                            <div className="text-sm pl-6 pt-2">
                                              officeName:{" "}
                                              <span className="text-sm">
                                                {item?.officeName}
                                              </span>
                                            </div>
                                          </span>
                                        </div>
                                      </li>
                                      <li>
                                        <div className="flex overflow-x-auto ">
                                          <span
                                            className={classNames(
                                              "truncate",
                                              selected && "font-semibold"
                                            )}
                                          >
                                            <div className="text-sm pl-6 pt-2">
                                              subDistrict:{" "}
                                              <span className="text-sm">
                                                {item?.subDistrict}
                                              </span>
                                            </div>
                                          </span>
                                        </div>
                                      </li>
                                      <li>
                                        <div className="flex overflow-x-auto ">
                                          <span
                                            className={classNames(
                                              "truncate",
                                              selected && "font-semibold"
                                            )}
                                          >
                                            <div className="text-sm pl-6 pt-2">
                                              district:{" "}
                                              <span className="text-sm p-2">
                                                {item?.district}
                                              </span>
                                            </div>
                                          </span>
                                        </div>
                                      </li>
                                      <li>
                                        <div className="flex overflow-x-auto ">
                                          <span
                                            className={classNames(
                                              "truncate",
                                              selected && "font-semibold"
                                            )}
                                          >
                                            <div className="text-sm pl-6 pt-2">
                                              state:{" "}
                                              <span className="text-sm p-2">
                                                {item?.state}
                                              </span>
                                            </div>
                                          </span>
                                        </div>
                                      </li>
                                      <li>
                                        <div className="flex overflow-x-auto ">
                                          <span
                                            className={classNames(
                                              "truncate",
                                              selected && "font-semibold"
                                            )}
                                          >
                                            <div className="text-sm pl-6 pt-2">
                                              pincode:{" "}
                                              <span className="text-sm p-2">
                                                {item?.pincode}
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
                                        ></span>
                                      )}
                                    </>
                                  )}
                                </Combobox.Option>
                              ))}
                            </Combobox.Options>
                          </Combobox>
                          {parmanentPinCodeValidation ? (
                            <div className="text-red-500 text-xs text">
                              Pin code is required
                            </div>
                          ) : (
                            ""
                          )}
                        </div>
                      )}
                      <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <label
                          htmlFor="area"
                          className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                        >
                          Area
                        </label>

                        <Combobox
                          onChange={(item: any) => {
                            onSelectedAreaPermanent(item);
                          }}
                          value={selectedPermanentAddress?.localityName?.toString()}
                        >
                          <Combobox.Input
                            id="area"
                            name="area"
                            type="text"
                            maxLength={50}
                            placeholder="area"
                            onChange={(e: any) =>
                              getAddressByAreaPermanentAddress(e)
                            }
                            // pattern="^(\s*[0-9]+\s*)+$"
                            className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          />
                          <Combobox.Options className="overflow-y-auto h-80">
                            {locationData?.map((item: any, idx: any) => (
                              <Combobox.Option
                                key={idx}
                                value={item}
                                className={({ active }) =>
                                  classNames(
                                    "relative hover:bg-indigo-600 hover:text-white text-gray-900 cursor-default select-none py-2 pl-3 pr-9 bg-white rounded-md z-50",
                                    active
                                      ? "hover:bg-indigo-600 hover:text-white text-gray-900 bg-gray-50"
                                      : "text-gray-900 bg-gray-50"
                                  )
                                }
                              >
                                {({ active, selected }) => (
                                  <>
                                    <li>
                                      <div className="flex overflow-x-auto">
                                        <span
                                          className={classNames(
                                            "truncate",
                                            selected && "font-semibold"
                                          )}
                                        >
                                          <div className="text-sm pl-2 pt-2">
                                            localityName:{" "}
                                            <span className="text-sm">
                                              {item?.localityName}
                                            </span>
                                          </div>
                                        </span>
                                      </div>
                                    </li>
                                    <li>
                                      <div className="flex overflow-x-auto ">
                                        <span
                                          className={classNames(
                                            "truncate",
                                            selected && "font-semibold"
                                          )}
                                        >
                                          <div className="text-sm pl-2 pt-2">
                                            officeName:{" "}
                                            <span className="text-sm">
                                              {item?.officeName}
                                            </span>
                                          </div>
                                        </span>
                                      </div>
                                    </li>
                                    <li>
                                      <div className="flex overflow-x-auto ">
                                        <span
                                          className={classNames(
                                            "truncate",
                                            selected && "font-semibold"
                                          )}
                                        >
                                          <div className="text-sm pl-2 pt-2">
                                            subDistrict:{" "}
                                            <span className="text-sm">
                                              {item?.subDistrict}
                                            </span>
                                          </div>
                                        </span>
                                      </div>
                                    </li>
                                    <li>
                                      <div className="flex overflow-x-auto ">
                                        <span
                                          className={classNames(
                                            "truncate",
                                            selected && "font-semibold"
                                          )}
                                        >
                                          <div className="text-sm pl-2 pt-2">
                                            district:{" "}
                                            <span className="text-sm p-2">
                                              {item?.district}
                                            </span>
                                          </div>
                                        </span>
                                      </div>
                                    </li>
                                    <li>
                                      <div className="flex overflow-x-auto ">
                                        <span
                                          className={classNames(
                                            "truncate",
                                            selected && "font-semibold"
                                          )}
                                        >
                                          <div className="text-sm pl-2 pt-2">
                                            state:{" "}
                                            <span className="text-sm p-2">
                                              {item?.state}
                                            </span>
                                          </div>
                                        </span>
                                      </div>
                                    </li>
                                    <li>
                                      <div className="flex overflow-x-auto ">
                                        <span
                                          className={classNames(
                                            "truncate",
                                            selected && "font-semibold"
                                          )}
                                        >
                                          <div className="text-sm pl-2 pt-2">
                                            pincode:{" "}
                                            <span className="text-sm p-2">
                                              {item?.pincode}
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
                                      ></span>
                                    )}
                                  </>
                                )}
                              </Combobox.Option>
                            ))}
                          </Combobox.Options>
                        </Combobox>
                      </div>
                      <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <label
                          htmlFor="city"
                          className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                        >
                          City/Village
                        </label>
                        {hideParmanentAddress ? (
                          <Controller
                            render={({ field }) => (
                              <input
                                {...field}
                                value={
                                  selectedPermanentAddress?.district ||
                                  field?.value
                                }
                                {...setSearchPermanentCity(
                                  selectedPermanentAddress?.district ||
                                    field?.value
                                )}
                                id="city"
                                name="city"
                                type="text"
                                disabled
                                autoComplete="city"
                                placeholder="City"
                                className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                              />
                            )}
                            name="parmanentcity"
                            control={control}
                            rules={{ required: false }}
                          />
                        ) : (
                          <Controller
                            render={({ field }) => (
                              <input
                                {...field}
                                id="city"
                                value={
                                  selectedPermanentAddress?.district ||
                                  field?.value
                                }
                                {...setSearchPermanentCity(
                                  selectedPermanentAddress?.district ||
                                    field?.value
                                )}
                                name="city"
                                type="text"
                                disabled
                                autoComplete="city"
                                placeholder="City"
                                className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                              />
                            )}
                            name="parmanentcity"
                            control={control}
                            rules={{ required: false }}
                          />
                        )}
                      </div>
                      <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <label
                          htmlFor="state"
                          className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                        >
                          State/Province
                        </label>
                        {hideParmanentAddress ? (
                          <Controller
                            render={({ field }) => (
                              <input
                                {...field}
                                id="state"
                                disabled
                                type="text"
                                value={
                                  selectedPermanentAddress?.state ||
                                  field?.value
                                }
                                {...setSearchPermanentState(
                                  selectedPermanentAddress?.state ||
                                    field?.value
                                )}
                                name="state"
                                autoComplete="state"
                                placeholder="State"
                                className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                              />
                            )}
                            name="parmenentstate"
                            control={control}
                            rules={{ required: false }}
                          />
                        ) : (
                          <Controller
                            render={({ field }) => (
                              <input
                                {...field}
                                id="state"
                                value={
                                  selectedPermanentAddress?.state ||
                                  field?.value
                                }
                                {...setSearchPermanentState(
                                  selectedPermanentAddress?.state ||
                                    field?.value
                                )}
                                type="text"
                                name="state"
                                disabled
                                autoComplete="state"
                                placeholder="State"
                                className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                              />
                            )}
                            name="parmenentstate"
                            control={control}
                            rules={{ required: false }}
                          />
                        )}
                      </div>
                      <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <label
                          htmlFor="country"
                          className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                        >
                          Country
                        </label>
                        <Controller
                          render={({ field }) => (
                            <input
                              {...field}
                              id="country"
                              type="text"
                              disabled
                              value={
                                selectedPermanentAddress?.country ||
                                field?.value
                              }
                              {...setSearchPermanentCountry(
                                selectedPermanentAddress?.country ||
                                  field?.value
                              )}
                              name="country"
                              autoComplete="country"
                              placeholder="Country"
                              className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                            />
                          )}
                          name="permanentCountry"
                          control={control}
                          rules={{ required: false }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white px-4 shadow sm:rounded-lg sm:p-6">
            <div className="md:grid md:grid-cols-3 md:gap-6">
              <div className="md:col-span-1 lg:-mt-6">
                <h3 className="text-lg font-medium leading-6 text-gray-900">
                  IDENTIFICATION DETAILS
                </h3>
              </div>
              <div className="space-y-6 md:col-span-3 md:mt-0">
                <div className="md:col-span-1 md:mt-0">
                  <div className="grid grid-cols-9 gap-x-20 -mt-3">
                    <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                      <label
                        htmlFor="addressProof"
                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      >
                        Address Proof
                        <span className="text-red-700">*</span>
                      </label>
                      <Controller
                        render={({ field }) => (
                          <select
                            {...field}
                            id="AddressProof"
                            name="AddressProof"
                            autoComplete="AddressProof"
                            placeholder="Address Proof"
                            onChangeCapture={(e) => addressValidation(e)}
                            className="block w-full h-6 -mt-1 border-0 p-0 text-gray-500 text-sm placeholder-gray-500 focus:ring-0 sm:text-sm"
                          >
                            <option hidden className="pl-20">
                              SELECT
                            </option>
                            <option
                              value="No ID Proof Available"
                              style={{ marginLeft: "20px" }}
                            >
                              No ID Proof Available
                            </option>
                            <option
                              value="Aadhar Number"
                              style={{ marginLeft: "20px" }}
                            >
                              Aadhar Number
                            </option>
                            <option
                              value="Driving License"
                              style={{ marginLeft: "20px" }}
                            >
                              Driving License
                            </option>
                            <option
                              value="Pan Card"
                              style={{ marginLeft: "20px" }}
                            >
                              Pan Card
                            </option>
                            <option
                              value="Passport"
                              style={{ marginLeft: "20px" }}
                            >
                              Passport
                            </option>
                            <option
                              value="Ration Card"
                              style={{ marginLeft: "20px" }}
                            >
                              Ration Card
                            </option>
                            <option
                              value="Voter ID"
                              style={{ marginLeft: "20px" }}
                            >
                              Voter ID
                            </option>
                          </select>
                        )}
                        name="addressProof"
                        control={control}
                        rules={{ required: true }}
                      />
                      {errors.addressProof &&
                        errors.addressProof.type === "required" && (
                          <p role="alert" className="text-red-500 text-xs pt-1">
                            Address Proof is required
                          </p>
                        )}
                    </div>
                    {console.log(
                      showIdentificationNumber,
                      "showIdentificationNumber"
                    )}
                    {showIdentificationNumber === false ? (
                      <>
                        <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                          <label
                            htmlFor="identificationNumber"
                            className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                          >
                            Identification Number
                          </label>
                          <Controller
                            render={({ field }) => (
                              <input
                                {...field}
                                type="text"
                                name="IdentificationNumber"
                                id="IdentificationNumber"
                                value={identificatioinNumber}
                                placeholder="Identification Number"
                                onChangeCapture={(e) => addressCheck(e)}
                                autoComplete="IdentificationNumber"
                                className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                              />
                            )}
                            name="IdentificationNumber"
                            id="IdentificationNumber"
                            disabled={noIdDisabled}
                            placeholder="Identification Number"
                            onChangeCapture={(e) => addressCheck(e)}
                            autoComplete="IdentificationNumber"
                            className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                            control={control}
                            rules={{ required: false }}
                          />
                          {addressValue == "Aadhar Number" ? (
                            <div className="flex">
                              <div
                                className={
                                  aadharValidationMessage ==
                                  "Valid Aadhar Number"
                                    ? "w-3/4 pt-2  text-green-600 text-xs text"
                                    : "w-3/4 pt-2  text-red-500 text-xs text"
                                }
                              >
                                {aadharValidationMessage}
                              </div>
                              <div className="w-1/4 pt-2 text-slate-400 text-sm text-right">
                                {aadharProofValidation}
                              </div>
                            </div>
                          ) : null}
                          {addressValue == "Driving License" ? (
                            <div className="flex">
                              <div
                                className={
                                  dLValidationMessage ==
                                  "Valid Driving Licence Formate"
                                    ? "w-3/4 pt-2  text-green-600 text-xs text"
                                    : "w-3/4 pt-2  text-red-500 text-xs text"
                                }
                              >
                                {dLValidationMessage}
                              </div>
                              <div className="w-1/4 pt-2 text-slate-400 text-sm text-right">
                                {drivingLicense}
                              </div>
                            </div>
                          ) : null}
                          {addressValue == "Pan Card" ? (
                            <div className="flex">
                              <div
                                className={
                                  panCardValidationMessage ==
                                  "Valid Pan Card Formate"
                                    ? "w-3/4 pt-2  text-green-600 text-xs text"
                                    : "w-3/4 pt-2  text-red-500 text-xs text"
                                }
                              >
                                {panCardValidationMessage}
                              </div>
                              <div className="w-1/4 pt-2 text-slate-400 text-sm text-right">
                                {panCardValidation}
                              </div>
                            </div>
                          ) : null}
                          {addressValue == "Passport" ? (
                            <div className="flex">
                              <div
                                className={
                                  passportValidationMessage ==
                                  "Valid Passport Format"
                                    ? "w-3/4 pt-2  text-green-600 text-xs text"
                                    : "w-3/4 pt-2  text-red-500 text-xs text"
                                }
                              >
                                {passportValidationMessage}
                              </div>
                              <div className="w-1/4 pt-2 text-slate-400 text-sm text-right">
                                {passportValidation}
                              </div>
                            </div>
                          ) : null}
                          {addressValue == "Ration Card" ? (
                            <div className="flex">
                              <div
                                className={
                                  rationCardMessage ==
                                  "Valid Ration Card Format"
                                    ? "w-3/4 pt-2  text-green-600 text-xs text"
                                    : "w-3/4 pt-2  text-red-500 text-xs text"
                                }
                              >
                                {rationCardMessage}
                              </div>
                              <div className="w-1/4 pt-2 text-slate-400 text-sm text-right">
                                {rationCardValidation}
                              </div>
                            </div>
                          ) : null}
                          {addressValue == "Voter ID" ? (
                            <div className="flex">
                              <div
                                className={
                                  voterIdValidationMessage ==
                                  "Valid Voter Id Format"
                                    ? "w-3/4 pt-2  text-green-600 text-xs text"
                                    : "w-3/4 pt-2  text-red-500 text-xs text"
                                }
                              >
                                {voterIdValidationMessage}
                              </div>
                              <div className="w-1/4 pt-2 text-slate-400 text-sm text-right">
                                {voterIdValidation}
                              </div>
                            </div>
                          ) : null}
                        </div>
                      </>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white px-4 shadow sm:rounded-lg sm:p-6">
            <div className="md:grid md:grid-cols-3 md:gap-6">
              <div className="md:col-span-1 lg:-mt-6">
                <h3 className="text-lg font-medium leading-6 text-gray-900">
                  TYPE OF CUSTOMER
                </h3>
              </div>
              <div className="space-y-6 md:col-span-3 md:mt-0 -mb-6">
                <div className="mb-2 md:col-span-1 md:mt-0">
                  <div className="grid grid-cols-9 gap-x-20 gap-y-6 -mt-3">
                    <div className="flex items-center">
                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            id="domestic"
                            name="domestic"
                            type="radio"
                            onClick={(e: any) => setDomesticCustomerFun(e)}
                            value={field.value}
                            checked={isCustomerDomestic}
                            className="pb-4 border-gray-300 text-indigo-600 focus:ring-indigo-500"
                          />
                        )}
                        name="domestic"
                        control={control}
                        rules={{ required: false }}
                      />
                      {console.log(isCustomerDomestic, "isCustomerDomestic")}
                      {errors.domestic &&
                        errors.domestic.type === "required" && (
                          <p role="alert" className="text-red-500 text-xs pt-1">
                            Type of Customer is required
                          </p>
                        )}
                      <label
                        htmlFor="domestic"
                        className="ml-4 block text-sm font-medium text-gray-700"
                      >
                        Domestic
                      </label>
                    </div>
                    <div className="flex items-center">
                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            id="internationalCustomer"
                            name="internationalCustomer"
                            type="radio"
                            onClick={(e) => customerIsInterational(e)}
                            value={field.value}
                            checked={isCustomerInternational}
                            className="pb-4 border-gray-300 text-indigo-600 focus:ring-indigo-500"
                          />
                        )}
                        name="internationalCustomer"
                        control={control}
                        rules={{ required: false }}
                      />
                      {errors.internationalCustomer &&
                        errors.internationalCustomer.type === "required" && (
                          <p role="alert" className="text-red-500 text-xs pt-1">
                            Type of Customer is required
                          </p>
                        )}
                      <label
                        htmlFor="internationalCustomer"
                        className="ml-4 block text-sm font-medium text-gray-700"
                      >
                        International/NRI
                      </label>
                    </div>
                    <div></div>
                    <div>
                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            id="mlc"
                            type="checkBox"
                            name="mlc"
                            onClick={customerIsMlc}
                            autoComplete="mlc"
                            checked={isCustomerMlc}
                            //pattern="^[a-zA-Z]+$"
                            placeholder="MLC"
                            className="cursor-pointer h-3 w-3"
                          />
                        )}
                        name="mlc"
                        control={control}
                        rules={{ required: false }}
                      />
                      <label
                        htmlFor="mlc"
                        className="ml-2 left-2 inline-block bg-white text-sm font-medium text-gray-900"
                      >
                        MLC
                      </label>
                    </div>
                    <div className="flex items-center">
                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            id="vip"
                            type="checkBox"
                            name="vip"
                            autoComplete="vip"
                            onClick={VipCustomer}
                            checked={isCustomerVip}
                            //pattern="^[a-zA-Z]+$"
                            placeholder="vip"
                            className="h-3 ml-24 w-3"
                          />
                        )}
                        name="vip"
                        control={control}
                        rules={{ required: false }}
                      />
                      <label
                        htmlFor="vip"
                        className="ml-2 left-2 inline-block bg-white text-sm font-medium text-gray-900"
                      >
                        VIP
                      </label>
                    </div>
                  </div>
                  {isCustomerInternational ? (
                    <>
                      <div className="mt-6 space-y-6 md:col-span-3 ">
                        <div className="mt-6 ml-4 md:col-span-1 ">
                          <div className="grid grid-cols-9 gap-x-20 gap-y-6">
                            <div className="flex items-center"></div>
                            <div className="flex items-center"></div>
                          </div>
                        </div>
                      </div>
                      <div className="mt-4 space-y-6 md:col-span-3 ">
                        <div className="mt-4 md:col-span-1 ">
                          <div className="grid grid-cols-9 gap-x-20 gap-y-6 -mt-4">
                            <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                              <label
                                htmlFor="passportNumber"
                                className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                              >
                                Passport Number
                                <span className="text-red-700">*</span>
                              </label>
                              <Controller
                                render={({ field }) => (
                                  <input
                                    {...field}
                                    id="passportNumber"
                                    type="text"
                                    maxlength="30"
                                    name="passportNumber"
                                    autoComplete="passportNumber"
                                    onChangeCapture={(e) =>
                                      ValidatePassportForNri(e)
                                    }
                                    value={field.value}
                                    //pattern="^[a-zA-Z]+$"
                                    placeholder="Passport Number"
                                    className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                  />
                                )}
                                name="passportNumber"
                                control={control}
                                rules={{ required: true }}
                              />
                              {
                                <div className="text-red-500 pt-1 text-sm">
                                  <div>
                                    <div
                                      className={
                                        passportValidationMessageForNri ==
                                        "Valid Passport Format"
                                          ? "text-green-600 text-xs text"
                                          : "text-red-500 text-xs text"
                                      }
                                    >
                                      {passportValidationMessageForNri}
                                    </div>
                                  </div>
                                </div>
                              }
                              {errors.passportNumber &&
                                errors.passportNumber.type === "required" && (
                                  <p
                                    role="alert"
                                    className="text-red-500 text-xs"
                                  >
                                    Passport Number is required
                                  </p>
                                )}
                            </div>
                            <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                              <label
                                htmlFor="passportExpiryDate"
                                className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                              >
                                Passport Expiry Date
                                <span className="text-red-700">*</span>
                              </label>
                              <Controller
                                render={({ field }) => (
                                  <input
                                    {...field}
                                    id="passportExpiryDate"
                                    type="date"
                                    min={new Date().toISOString().split("T")[0]}
                                    name="passportExpiryDate"
                                    //pattern="^[a-zA-Z]+$"
                                    autoComplete="passportExpiryDate"
                                    value={field.value}
                                    placeholder="Passport Expiry Date"
                                    className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                  />
                                )}
                                name="passportExpiryDate"
                                control={control}
                                rules={{ required: true }}
                              />
                              {errors.passportExpiryDate &&
                                errors.passportExpiryDate.type ===
                                  "required" && (
                                  <p
                                    role="alert"
                                    className="text-red-500 text-xs pt-1"
                                  >
                                    Passport Expiry Date is required
                                  </p>
                                )}
                            </div>
                            <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                              <label
                                htmlFor="addressAsPerPassportNumber"
                                className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                              >
                                Address as per Passport
                                <span className="text-red-700">*</span>
                              </label>
                              <Controller
                                render={({ field }) => (
                                  <input
                                    {...field}
                                    id="addressAsPerPassportNumber"
                                    type="text"
                                    maxlength="150"
                                    name="addressAsPerPassportNumber"
                                    autoComplete="addressAsPerPassportNumber"
                                    value={field.value}
                                    placeholder="Address as per Passport"
                                    className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                  />
                                )}
                                name="addressAsPerPassportNumber"
                                control={control}
                                rules={{ required: true }}
                              />
                              {errors.addressAsPerPassportNumber &&
                                errors.addressAsPerPassportNumber.type ===
                                  "required" && (
                                  <p
                                    role="alert"
                                    className="text-red-500 text-xs pt-1"
                                  >
                                    Address is required
                                  </p>
                                )}
                            </div>
                            <div>
                              <div className="">
                                <div className="md:grid md:grid-cols-3 md:gap-6">
                                  <div className="mt-6 space-y-6 md:col-span-3">
                                    <div className="md:col-span-1">
                                      <div className="grid grid-cols-9 gap-x-20 gap-y-6 -mt-8">
                                        <div className="relative col-span-6 sm:col-span-3 px-3 py-2">
                                          <label
                                            htmlFor="customerTypeDocumentName"
                                            className="absolute top-4 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                          >
                                            Document Name
                                          </label>
                                          <div className="pt-2 text-xs text-sky-500">
                                            {docsUrlForInternationalCustomerType?.[0]
                                              ?.url ? (
                                              <div className="flex">
                                                <div className="flex mt-4">
                                                  <PaperClipIcon
                                                    className="flex-shrink-0 h-5 w-5 text-gray-400 mr-1"
                                                    aria-hidden="true"
                                                  />
                                                  <a
                                                    href={
                                                      docsUrlForInternationalCustomerType?.[0]
                                                        ?.url
                                                    }
                                                    target="_blank"
                                                    rel="noreferrer"
                                                  >
                                                    {
                                                      docsUrlForInternationalCustomerType?.[0]
                                                        ?.name
                                                    }
                                                  </a>
                                                </div>
                                                <div className="ml-8 mt-1 text-black">
                                                  <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    strokeWidth="1.5"
                                                    stroke="currentColor"
                                                    className="mt-3 w-6 h-6 cursor-pointer"
                                                    onClick={() =>
                                                      deleteDocForInternationalCustomerType(
                                                        docsUrlForInternationalCustomerType
                                                      )
                                                    }
                                                  >
                                                    <path
                                                      strokeLinecap="round"
                                                      strokeLinejoin="round"
                                                      d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                                                    />
                                                  </svg>
                                                </div>
                                              </div>
                                            ) : null}
                                          </div>
                                        </div>
                                        <div className="col-span-6 sm:col-span-3 lg:ml-[10.5rem]">
                                          {
                                            <label className="mt-1 pl-2 block flex border h-9 justify-center pt-1 cursor-pointer hover:bg-slate-200 w-80 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm">
                                              <svg
                                                className=" h-6"
                                                fill="currentColor"
                                                xmlns="http://www.w3.org/2000/svg"
                                                viewBox="0 0 20 20"
                                              >
                                                <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z" />
                                              </svg>
                                              <span className="pl-2 pt-1 text-xs">
                                                Add Documents for International
                                                Customer
                                              </span>
                                              <input
                                                type="file"
                                                className="hidden"
                                                onChange={(e) =>
                                                  uploadDocumentsForInternationalCustomerType(
                                                    e
                                                  )
                                                }
                                              />
                                            </label>
                                          }
                                        </div>
                                        {loading ? (
                                          <div className="mb-8 ml-4">
                                            <Loader />
                                          </div>
                                        ) : null}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </>
                  ) : null}
                  {isCustomerMlc ? (
                    <>
                      <div className="mt-5 space-y-6 md:col-span-3 ">
                        <div className="mt-5 mb-3 md:col-span-1 ">
                          <div className="grid grid-cols-9 gap-x-20 gap-y-6">
                            <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                              <label
                                htmlFor="accompaniedBy"
                                className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                              >
                                Accompanied By
                              </label>
                              <Controller
                                render={({ field }) => (
                                  <input
                                    {...field}
                                    id="accompaniedBy"
                                    type="text"
                                    maxlength="50"
                                    name="accompaniedBy"
                                    autoComplete="accompaniedBy"
                                    pattern="^[a-zA-Z]+$"
                                    value={field.value}
                                    placeholder="Accompanied By"
                                    className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                  />
                                )}
                                name="accompaniedBy"
                                control={control}
                                rules={{ required: false }}
                              />
                            </div>

                            <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                              <label
                                htmlFor="policeBatchNumber"
                                className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                              >
                                Police batch number
                              </label>
                              <Controller
                                render={({ field }) => (
                                  <input
                                    {...field}
                                    id="policeBatchNumber"
                                    type="text"
                                    maxlength="50"
                                    name="policeBatchNumber"
                                    value={field.value}
                                    autoComplete="policeBatchNumber"
                                    placeholder="Police batch number"
                                    className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                  />
                                )}
                                name="policeBatchNumber"
                                control={control}
                                rules={{ required: false }}
                              />
                            </div>
                            <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                              <label
                                htmlFor="additionalIformation"
                                className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                              >
                                Additional Information
                              </label>
                              <Controller
                                render={({ field }) => (
                                  <input
                                    {...field}
                                    id="additionalIformation"
                                    type="text"
                                    maxlength="150"
                                    name="additionalIformation"
                                    //pattern="^[a-zA-Z]+$"
                                    value={field.value}
                                    autoComplete="additionalIformation"
                                    placeholder="Additional Information"
                                    className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                  />
                                )}
                                name="additionalIformation"
                                control={control}
                                rules={{ required: false }}
                              />
                            </div>
                          </div>
                        </div>
                        <div className="md:grid md:grid-cols-3 md:gap-6">
                          <div className="mt-5 space-y-6 md:col-span-3 md:mt-0">
                            <div className="mt-5 md:col-span-1 md:mt-0">
                              <div className="grid grid-cols-9 gap-x-20 gap-y-6">
                                <div className="relative col-span-6 sm:col-span-3 px-3 py-2">
                                  <label
                                    htmlFor="customerTypeDocumentName"
                                    className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                  >
                                    Document Name
                                  </label>
                                  <div className="text-xs text-sky-500">
                                    {docsUrlForMlcCustomerType?.[0]?.url ? (
                                      <div className="flex">
                                        <div className="flex mt-4">
                                          <PaperClipIcon
                                            className="flex-shrink-0 h-5 w-5 text-gray-400 mr-1"
                                            aria-hidden="true"
                                          />
                                          <a
                                            href={
                                              docsUrlForMlcCustomerType?.[0]
                                                ?.url
                                            }
                                            target="_blank"
                                            rel="noreferrer"
                                          >
                                            {
                                              docsUrlForMlcCustomerType?.[0]
                                                ?.name
                                            }
                                          </a>
                                        </div>
                                        <div className="ml-8 mt-1 text-black">
                                          <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            strokeWidth="1.5"
                                            stroke="currentColor"
                                            className="mt-3 w-6 h-6 cursor-pointer"
                                            onClick={() =>
                                              deleteDocForMlcCustomerType(
                                                docsUrlForMlcCustomerType
                                              )
                                            }
                                          >
                                            <path
                                              strokeLinecap="round"
                                              strokeLinejoin="round"
                                              d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                                            />
                                          </svg>
                                        </div>
                                      </div>
                                    ) : null}
                                  </div>
                                </div>
                                <div className=" col-span-6 sm:col-span-3 -mt-4">
                                  {
                                    <label className="mt-1 block flex border h-9 justify-center pt-1 cursor-pointer hover:bg-slate-200 w-64 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm">
                                      <svg
                                        className=" h-6"
                                        fill="currentColor"
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 20 20"
                                      >
                                        <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z" />
                                      </svg>
                                      <span className="pl-2 pt-1 text-xs">
                                        Add Documents for MLC Customer
                                      </span>
                                      <input
                                        type="file"
                                        className="hidden"
                                        onChange={(e) =>
                                          uploadDocumentsForMlcCustomerType(e)
                                        }
                                      />
                                    </label>
                                  }
                                </div>
                                {loading ? (
                                  <div className="mb-8 ml-4">
                                    <Loader />
                                  </div>
                                ) : null}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </>
                  ) : null}
                  {isCustomerVip ? (
                    <div className="md:grid md:grid-cols-3 md:gap-6">
                      <div className="mt-8 space-y-6 md:col-span-3">
                        <div className=" md:col-span-1">
                          <div className="grid grid-cols-9 gap-x-20 gap-y-6">
                            <div className="relative col-span-6 sm:col-span-3 px-3 py-2">
                              <label
                                htmlFor="customerTypeDocumentName"
                                className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                              >
                                Document Name
                              </label>
                              <div className="text-xs text-sky-500">
                                {docsUrlForVipCustomerType?.[0]?.url ? (
                                  <div className="flex">
                                    <div className="flex mt-4">
                                      <PaperClipIcon
                                        className="flex-shrink-0 h-5 w-5 text-gray-400 mr-1"
                                        aria-hidden="true"
                                      />
                                      <a
                                        href={
                                          docsUrlForVipCustomerType?.[0]?.url
                                        }
                                        target="_blank"
                                        rel="noreferrer"
                                      >
                                        {docsUrlForVipCustomerType?.[0]?.name}
                                      </a>
                                    </div>
                                    <div className="ml-8 mt-1 text-black">
                                      <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        strokeWidth="1.5"
                                        stroke="currentColor"
                                        className="mt-3 w-6 h-6 cursor-pointer"
                                        onClick={() =>
                                          deleteDocForVipCustomerType(
                                            docsUrlForVipCustomerType
                                          )
                                        }
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                                        />
                                      </svg>
                                    </div>
                                  </div>
                                ) : null}
                              </div>
                            </div>
                            <div className=" col-span-6 sm:col-span-3 -mt-4">
                              {
                                <label className="mt-1 block flex border h-9 justify-center pt-1 cursor-pointer hover:bg-slate-200 w-64 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm">
                                  <svg
                                    className=" h-6"
                                    fill="currentColor"
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 20 20"
                                  >
                                    <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z" />
                                  </svg>
                                  <span className="pl-2 pt-1 text-xs">
                                    Add Documents for VIP Customer
                                  </span>
                                  <input
                                    type="file"
                                    className="hidden"
                                    onChange={(e) =>
                                      uploadDocumentsForVipCustomerType(e)
                                    }
                                  />
                                </label>
                              }
                            </div>
                            {loading ? (
                              <div className="mb-8 ml-4">
                                <Loader />
                              </div>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white px-4 py-5 shadow sm:rounded-lg sm:p-6">
            <div className="md:grid md:grid-cols-3 md:gap-6">
              <div className="md:col-span-1 lg:-mt-6">
                <h3 className="text-lg font-medium leading-6 text-gray-900">
                  PERSONAL DETAILS
                </h3>
              </div>
              <div className="mt-2 space-y-6 md:col-span-3 md:mt-0">
                <div className="mt-2 md:col-span-1 md:mt-0">
                  <div className="grid grid-cols-9 gap-x-20 gap-y-6 -mt-3">
                    <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                      <label
                        htmlFor="MaritalStatus"
                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      >
                        Marital Status
                      </label>
                      <Controller
                        render={({ field }) => (
                          <select
                            {...field}
                            id="MaritalStatus"
                            name="MaritalStatus"
                            autoComplete="MaritalStatus"
                            className="block w-full h-6 -mt-1 border-0 p-0 text-sm text-gray-500 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          >
                            <option hidden>SELECT</option>
                            <option
                              value="Not applicable"
                              style={{ marginLeft: "20px" }}
                            >
                              Not applicable
                            </option>
                            <option
                              value="Married"
                              style={{ marginLeft: "20px" }}
                            >
                              Married
                            </option>
                            <option
                              value="Unmarried"
                              style={{ marginLeft: "20px" }}
                            >
                              Unmarried
                            </option>
                            <option
                              value="Spouse Expired"
                              style={{ marginLeft: "20px" }}
                            >
                              Spouse Expired
                            </option>
                            <option
                              value="Divorced"
                              style={{ marginLeft: "20px" }}
                            >
                              Divorced
                            </option>
                          </select>
                        )}
                        name="MaritalStatus"
                        control={control}
                        rules={{ required: false }}
                      />
                    </div>
                    <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                      <label
                        htmlFor="occupation"
                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      >
                        Occupation
                      </label>
                      <Controller
                        render={({ field }) => (
                          <select
                            {...field}
                            id="occupation"
                            name="occupation"
                            autoComplete="occupation"
                            className="block w-full h-6 -mt-1 border-0 p-0 text-sm text-gray-500 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          >
                            <option hidden>SELECT</option>
                            <option
                              value="Clerical/Shop Owner"
                              style={{ marginLeft: "20px" }}
                            >
                              Clerical/Shop Owner
                            </option>
                            <option
                              value="Semi Professional"
                              style={{ marginLeft: "20px" }}
                            >
                              Semi Professional
                            </option>
                            <option
                              value="Skilled Worker"
                              style={{ marginLeft: "20px" }}
                            >
                              Skilled Worker
                            </option>
                            <option
                              value="Semi-Skilled Worker"
                              style={{ marginLeft: "20px" }}
                            >
                              Semi-Skilled Worker
                            </option>
                            <option
                              value="Professional (white collar)"
                              style={{ marginLeft: "20px" }}
                            >
                              Professional (white collar)
                            </option>
                            <option
                              value="Unskilled Worker"
                              style={{ marginLeft: "20px" }}
                            >
                              Unskilled Worker
                            </option>
                            <option
                              value="Unemployed"
                              style={{ marginLeft: "20px" }}
                            >
                              Unemployed
                            </option>
                          </select>
                        )}
                        name="occupation"
                        control={control}
                        rules={{ required: false }}
                      />
                    </div>

                    <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                      <label
                        htmlFor="incomeGroup"
                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      >
                        Income Group
                      </label>
                      <Controller
                        render={({ field }) => (
                          <select
                            {...field}
                            id="incomeGroup"
                            name="incomeGroup"
                            autoComplete="incomeGroup"
                            className="block w-full h-6 -mt-1 border-0 p-0 text-sm text-gray-500 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          >
                            <option hidden>SELECT</option>
                            <option value="HIGH" style={{ marginLeft: "20px" }}>
                              HIGH
                            </option>
                            <option
                              value="MIDDLE"
                              style={{ marginLeft: "20px" }}
                            >
                              MIDDLE
                            </option>
                            <option value="LOW" style={{ marginLeft: "20px" }}>
                              LOW
                            </option>
                            <option value="BPL" style={{ marginLeft: "20px" }}>
                              BPL
                            </option>
                          </select>
                        )}
                        name="incomeGroup"
                        control={control}
                        rules={{ required: false }}
                      />
                    </div>
                    <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                      <label
                        htmlFor="education"
                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      >
                        Education
                      </label>
                      <Controller
                        render={({ field }) => (
                          <select
                            {...field}
                            id="education"
                            name="education"
                            autoComplete="education"
                            className="block w-full h-6 -mt-1 border-0 p-0 text-sm text-gray-500 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          >
                            <option hidden>SELECT</option>
                            <option
                              value="Graduate/Post Graduate"
                              style={{ marginLeft: "20px" }}
                            >
                              Graduate/Post Graduate
                            </option>
                            <option
                              value="High School Certificate"
                              style={{ marginLeft: "20px" }}
                            >
                              High School Certificate
                            </option>
                            <option
                              value="Intermediate or Post high School Diploma"
                              style={{ marginLeft: "20px" }}
                            >
                              Intermediate or Post high School Diploma
                            </option>
                            <option
                              value="Middle School Certificate"
                              style={{ marginLeft: "20px" }}
                            >
                              Middle School Certificate
                            </option>
                            <option
                              value="Professional Degree"
                              style={{ marginLeft: "20px" }}
                            >
                              Professional Degree
                            </option>
                            <option
                              value="Primary School Certificate"
                              style={{ marginLeft: "20px" }}
                            >
                              Primary School Certificate
                            </option>
                          </select>
                        )}
                        name="education"
                        control={control}
                        rules={{ required: false }}
                      />
                    </div>
                    <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                      <label
                        htmlFor="bloodGroup"
                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      >
                        Blood Group<span className="text-red-700">*</span>
                      </label>
                      <Controller
                        render={({ field }) => (
                          <select
                            {...field}
                            id="bloodGroup"
                            name="bloodGroup"
                            autoComplete="bloodGroup"
                            className="block h-6 -mt-1 w-full border-0 p-0 text-sm text-gray-500 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          >
                            {console.log(field, "field value")}
                            <option hidden>SELECT</option>
                            <option
                              value="Unknown"
                              style={{ marginLeft: "20px" }}
                            >
                              Unknown
                            </option>
                            <option value="A+" style={{ marginLeft: "20px" }}>
                              A+
                            </option>
                            <option value="A" style={{ marginLeft: "20px" }}>
                              A-
                            </option>
                            <option value="B+" style={{ marginLeft: "20px" }}>
                              B+
                            </option>
                            <option value="B" style={{ marginLeft: "20px" }}>
                              B-
                            </option>
                            <option value="AB+" style={{ marginLeft: "20px" }}>
                              AB+
                            </option>
                            <option value="AB" style={{ marginLeft: "20px" }}>
                              AB-
                            </option>
                            <option value="O+" style={{ marginLeft: "20px" }}>
                              O+
                            </option>
                            <option value="O" style={{ marginLeft: "20px" }}>
                              O-
                            </option>
                          </select>
                        )}
                        name="bloodGroup"
                        control={control}
                        rules={{ required: true }}
                      />
                      {console.log(errors, "errors.bloodGroup ")}
                      {errors.bloodGroup &&
                        errors.bloodGroup.type === "required" && (
                          <p role="alert" className="text-red-500 text-xs pt-1">
                            Blood Group is required
                          </p>
                        )}
                    </div>
                    <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                      <label
                        htmlFor="WorkSector"
                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      >
                        Work Sector
                      </label>
                      <Controller
                        render={({ field }) => (
                          <select
                            {...field}
                            id="WorkSector"
                            name="WorkSector"
                            autoComplete="WorkSector"
                            className="block h-6 -mt-1 w-full border-0 p-0 text-sm text-gray-500 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          >
                            <option hidden>SELECT</option>
                            <option value="Not applicable">
                              Not applicable
                            </option>
                            <option
                              value="Architecture and engineering"
                              style={{ marginLeft: "20px" }}
                            >
                              Architecture and engineering
                            </option>
                            <option
                              value="Arts, culture and entertainment"
                              style={{ marginLeft: "20px" }}
                            >
                              Arts, culture and entertainment
                            </option>
                            <option
                              value=" Business, management and administration"
                              style={{ marginLeft: "20px" }}
                            >
                              Business, management and administration
                            </option>
                            <option
                              value=" Farming, fishing and forestry"
                              style={{ marginLeft: "20px" }}
                            >
                              {" "}
                              Farming, fishing and forestry
                            </option>
                            <option
                              value="Government"
                              style={{ marginLeft: "20px" }}
                            >
                              Government
                            </option>
                            <option
                              value="Health and medicine"
                              style={{ marginLeft: "20px" }}
                            >
                              Health and medicine
                            </option>
                            <option
                              value="Law and public policy"
                              style={{ marginLeft: "20px" }}
                            >
                              Law and public policy
                            </option>
                            <option
                              value="Sales"
                              style={{ marginLeft: "20px" }}
                            >
                              Sales
                            </option>
                          </select>
                        )}
                        name="WorkSector"
                        control={control}
                        rules={{ required: false }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white px-4 py-5 shadow sm:rounded-lg sm:p-6">
            <div className="md:grid md:grid-cols-3 md:gap-6 -mb-4">
              <div className="md:col-span-1 lg:-mt-6">
                <h3 className="text-lg font-medium leading-6 text-gray-900">
                  RELATIONAL DETAILS
                </h3>
              </div>
              <div className="md:col-span-3 md:mt-0">
                <div className="md:col-span-1 md:mt-0">
                  <div className="grid grid-cols-9 gap-x-20 gap-y-6 -mt-3">
                    <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                      <label
                        htmlFor="nextToKinName"
                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      >
                        Next To Kin Name
                      </label>
                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            id="nextToKinName"
                            type="text"
                            name="nextToKinName"
                            maxlength="50"
                            autoComplete="nextToKinName"
                            pattern="^[a-zA-Z]+$"
                            placeholder="Kin Name"
                            className="block h-6 -mt-1 w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          />
                        )}
                        name="nextToKinName"
                        control={control}
                        rules={{ required: false }}
                      />
                    </div>
                    <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                      <label
                        htmlFor="nextToKinRelation"
                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      >
                        Next To Kin Relation
                      </label>
                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            id="nextToKinRelation"
                            type="text"
                            maxlength="50"
                            name="nextToKinRelation"
                            pattern="^[a-zA-Z]+$"
                            autoComplete="nextToKinRelation"
                            placeholder="Kin Relation"
                            className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          />
                        )}
                        name="nextToKinRelation"
                        control={control}
                        rules={{ required: false }}
                      />
                    </div>
                    <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                      <label
                        htmlFor="nextToKinPhoneNo"
                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      >
                        Next To Kin Phone No
                      </label>
                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            id="nextToKinPhoneNo"
                            type="text"
                            maxlength="10"
                            name="nextToKinPhoneNo"
                            pattern="^[0-9]+$"
                            autoComplete="nextToKinPhoneNo"
                            placeholder="Kin Phone No"
                            className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          />
                        )}
                        name="nextToKinPhoneNo"
                        control={control}
                        rules={{ required: false }}
                      />
                    </div>
                    <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                      <label
                        htmlFor="nextToKinAddress"
                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      >
                        Next To Kin Address
                      </label>
                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            id="nextToKinAddress"
                            type="text"
                            maxlength="150"
                            name="nextToKinAddress"
                            autoComplete="nextToKinAddress"
                            placeholder="Kin Address"
                            className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          />
                        )}
                        name="nextToKinAddress"
                        control={control}
                        rules={{ required: false }}
                      />
                    </div>
                    <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                      <label
                        htmlFor="mothersName"
                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      >
                        Mother's Maiden Name
                      </label>
                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            id="mothersName"
                            type="text"
                            name="mothersName"
                            maxLength="50"
                            placeholder="Mother's Maiden Name"
                            // pattern="^[a-zA-Z]+$"
                            className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          />
                        )}
                        name="mothersName"
                        control={control}
                        rules={{ required: false }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white px-4 py-5 shadow sm:rounded-lg sm:p-6">
            <div className="md:grid md:grid-cols-3 md:gap-6 -mb-4">
              <div className="md:col-span-1 lg:-mt-6">
                <h3 className="text-lg font-medium leading-6 text-gray-900">
                  SPONSOR DETAILS
                </h3>
              </div>
              <div className="mt-5 space-y-6 md:col-span-3 md:mt-0">
                <div className="mt-5 md:col-span-1 md:mt-0">
                  <div className="grid grid-cols-9 gap-x-20 gap-y-6 -mt-3">
                    <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                      <label
                        htmlFor="employerName"
                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      >
                        Employee Sponsor/TPA
                      </label>

                      {console.log(sponsorsList, "sponsorsList in edit")}

                      <Combobox
                        value={selectedSponsor}
                        onChange={(item: any) => {
                          employerIdInfo(item);
                        }}
                      >
                        <Combobox.Input
                          id="Sponsor"
                          name="Sponsor"
                          type="text"
                          autoComplete="off"
                          placeholder="Sponsor"
                          onChange={(e: any) => filteringSerachForEmployer(e)}
                          className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                        />
                        <Combobox.Options className="overflow-y-auto h-80">
                          {sponsorsList?.map((item: any, idx: any) => (
                            <Combobox.Option
                              key={idx}
                              value={item}
                              className={({ active }) =>
                                classNames(
                                  "relative hover:bg-indigo-600 hover:text-white text-gray-900 cursor-default select-none py-2 pl-3 pr-9 bg-gray-200 rounded-md z-50",
                                  active
                                    ? "hover:bg-indigo-600 text-gray-900 bg-gray-200"
                                    : "text-gray-900 bg-gray-200"
                                )
                              }
                            >
                              {({ active, selected }) => (
                                <>
                                  <li>{item?.employerName}</li>

                                  {selected && (
                                    <span
                                      className={classNames(
                                        "absolute inset-y-0 right-0 flex items-center pr-4",
                                        active
                                          ? "text-white"
                                          : "text-indigo-600"
                                      )}
                                    ></span>
                                  )}
                                </>
                              )}
                            </Combobox.Option>
                          ))}
                        </Combobox.Options>
                      </Combobox>

                      {schemaData?.deactivatedInfo?.deactivatedAt ? null : (
                        <button
                          className=" text-xs underline"
                          onClick={clearData}
                          type="button"
                        >
                          Clear Sponsor Data
                        </button>
                      )}
                    </div>

                    <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                      <label
                        htmlFor="insurance"
                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      >
                        {console.log(schemaData, "api data above insurance")}
                        Insurance
                      </label>
                      {console.log(
                        inputValueForInsurance,
                        "inputValueForInsurance above contrller"
                      )}
                      {console.log(
                        !employeeNumberRequired,
                        "!employeeNumberRequired"
                      )}
                      <Controller
                        render={({ field }) => (
                          <select
                            {...field}
                            id="insurance"
                            name="insurance"
                            disabled={!employeeNumberRequired}
                            autoComplete="insurance"
                            value={inputValueForInsurance}
                            onChangeCapture={(e) =>
                              setInputValueForInsurance(e.target.value)
                            }
                            className="block w-full h-6 -mt-1 border-0 p-0 text-gray-500 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          >
                            {inputValueForInsurance?.length ? (
                              <option>{inputValueForInsurance}</option>
                            ) : (
                              <option hidden>{"Select"}</option>
                            )}
                            {insuranceData?.map((insuranceData) => (
                              <option
                                key={insuranceData?.insuranceCompanyId}
                                value={insuranceData?.insuranceCompanyName}
                              >
                                {insuranceData?.insuranceCompanyName}
                              </option>
                            ))}
                          </select>
                        )}
                        name="insurance"
                        control={control}
                        rules={{ required: false }}
                      />
                    </div>
                    {console.log(
                      inputValueForInsurance,
                      "employeeNumberRequired"
                    )}
                    {employeeNumberRequired ? (
                      <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <label
                          htmlFor="EmployeeId"
                          className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                        >
                          Employee Id/Reference Id
                          <span className="text-red-700">*</span>
                        </label>
                        <Controller
                          render={({ field }) => (
                            <input
                              {...field}
                              type="text"
                              name="EmployeeId"
                              required
                              disabled={!employeeNumberRequired}
                              id="EmployeeId"
                              placeholder="EmployeeId"
                              autoComplete="EmployeeId"
                              value={inputValueForEmpId}
                              onChangeCapture={(e) =>
                                setInputValueForEmpId(e.target.value)
                              }
                              className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                            />
                          )}
                          name="EmployeeId"
                          control={control}
                          rules={{ required: true }}
                        />
                        {errors.EmployeeId &&
                          errors.EmployeeId.type === "required" && (
                            <p
                              role="alert"
                              className="text-red-500 text-sm pt-3"
                            >
                              EmployeeId is required
                            </p>
                          )}
                      </div>
                    ) : (
                      <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <label
                          htmlFor="EmployeeId"
                          className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                        >
                          Employee Id/Reference Id
                        </label>
                        <Controller
                          render={({ field }) => (
                            <input
                              {...field}
                              type="text"
                              name="EmployeeId"
                              id="EmployeeId"
                              disabled={!employeeNumberRequired}
                              value={inputValueForEmpId}
                              onChangeCapture={(e) =>
                                setInputValueForEmpId(e.target.value)
                              }
                              placeholder="EmployeeId"
                              autoComplete="EmployeeId"
                              className="block h-6 -mt-1 w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                            />
                          )}
                          name="EmployeeId"
                          control={control}
                          rules={{ required: false }}
                        />
                      </div>
                    )}

                    <div className="relative col-span-6 sm:col-span-3 px-3 py-2">
                      <label
                        htmlFor="documentName"
                        className="absolute  left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      >
                        Document Name
                      </label>
                      <div className="text-xs text-sky-500">
                        {schemaData?.employerInfo?.documents?.[0]?.url ? (
                          // schemaData?.employerInfo.documents.map((uploadedFile: any) => (
                          <div className="flex">
                            <div className="flex mt-4">
                              <PaperClipIcon
                                className="flex-shrink-0 h-5 w-5 text-gray-400 mr-1"
                                aria-hidden="true"
                              />
                              <a
                                href={
                                  schemaData?.employerInfo.documents?.[0]?.url
                                }
                                target="_blank"
                                rel="noreferrer"
                              >
                                {schemaData?.employerInfo.documents?.[0]?.name}
                              </a>
                            </div>
                            <div className="ml-8 mt-1 text-black">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                strokeWidth="1.5"
                                stroke="currentColor"
                                className="mt-3 w-6 h-6 cursor-pointer"
                                onClick={() =>
                                  deleteDoc(schemaData?.employerInfo.documents)
                                }
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                                />
                              </svg>
                            </div>
                          </div>
                        ) : // ))
                        null}
                      </div>
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      {
                        <label className="mt-1 block flex border h-8 justify-center pt-1 cursor-pointer hover:bg-slate-100 w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm">
                          <svg
                            className="h-6 -mt-0.5"
                            fill="currentColor"
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 20 20"
                          >
                            <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z" />
                          </svg>
                          <span className="px-4 text-sm">Add Documents</span>
                          <input
                            type="file"
                            ref={itemInfoEndRef}
                            className="hidden h-6 -mt-1"
                            onChange={(e) => uploadDocuments(e)}
                          />
                        </label>
                      }
                    </div>
                    {loading ? (
                      <div className="mb-8 ml-4">
                        <Loader />
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {(schemaData?.appUserInfo?.firstName &&
            schemaData?.appUserInfo?.lastName) ||
          schemaData?.appUserInfo?.title == "Baby" ? (
            <div className="bg-white px-4 py-5 shadow sm:rounded-lg sm:p-6">
              <div className="-mb-3">
                <div className="md:col-span-1 lg:-mt-6">
                  <h3 className="text-lg font-medium leading-6 text-gray-900">
                    CONSENT
                    <span className="text-red-700">*</span>
                  </h3>
                </div>
                {console.log(isConsentGiven, "thisConsentFormConsole.")}
                {/* theConsentformConsole */}
                {submitButtonHide || isConsentGiven ? (
                  <div className="flow-root">
                    <div className="float-left">
                      <p className="flex text-left mt-1 -mb-2 max-w-2xl text-sm text-gray-500">
                        Please sign the Document attached to capture your
                        consent
                        <input
                          className="px-2 mx-2 mt-1"
                          disabled={disabled}
                          //defaultChecked={disabled}
                          onClick={(e) => submitHide(e)}
                          checked={submitButtonHide || isConsentGiven}
                          type="checkbox"
                          id="consent"
                          name="consent"
                        />
                      </p>
                    </div>

                    {consentFormBloburl ? (
                      <div className="float-right">
                        {/* <div className="flex mt-4">
                      <PaperClipIcon
                        className="flex-shrink-0 h-5 w-5 text-gray-400 mr-1"
                        aria-hidden="true"
                      />
                      <a
                        target="_blank"
                        rel="noreferrer"
                      >
                      </a>
                      
                      <button
                        onClick={() => setPatientConsentModal(true)}
                        type="button"
                      // className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                      >
                        Consent Form
                      </button>
                    </div> */}

                        {router?.query?.prismUHId ? (
                          <a
                            className="underline"
                            href={schemaData?.appUserInfo?.consentFormUrl}
                            target="_blank"
                          >
                            View consent form
                          </a>
                        ) : (
                          <a
                            className="underline"
                            href={consentFormBloburl}
                            target="_blank"
                          >
                            View consent form
                          </a>
                        )}
                      </div>
                    ) : (
                      ""
                    )}
                  </div>
                ) : (
                  <div className="flow-root">
                    <div className="float-left  ">
                      <p className="flex text-left mt-1 -mb-2  max-w-2xl text-sm text-gray-500">
                        Please sign the Document attached to capture your
                        consent
                        <Controller
                          render={({ field }) => (
                            <input
                              {...field}
                              className="px-2 mx-2"
                              disabled={disabled}
                              //defaultChecked={disabled}
                              onClick={(e) => submitHide(e)}
                              required
                              value={field.value}
                              checked={submitButtonHide || isConsentGiven}
                              type="checkbox"
                              id="consent"
                              name="consent"
                              // checked={consentAcceptCheck}
                            />
                          )}
                          name="consent"
                          control={control}
                          rules={{ required: true }}
                        />
                        {errors.consent &&
                          errors.consent.type === "required" && (
                            <p
                              role="alert"
                              className="text-red-500 text-sm px-2"
                            >
                              Check the box for Consent
                            </p>
                          )}
                      </p>
                    </div>
                    <div className="float-right">
                      {schemaData?.appUserInfo?.consentFormUrl ? (
                        "bgfhd"
                      ) : (
                        <div className="flex">
                          <DocumentTextIcon
                            className="flex-shrink-0 h-5 w-5 text-gray-400 mr-1"
                            aria-hidden="true"
                          />
                          <a
                            // href={
                            //   schemaData?.employerInfo.documents?.[0]?.url
                            // }
                            target="_blank"
                            rel="noreferrer"
                          ></a>
                          <button
                            onClick={() => setPatientConsentModal(true)}
                            type="button"
                          >
                            Consent Form
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
                {/* {submitButtonHide && consentFormBloburl ? 
                         <div className="float-right">
                          <a
                          href={
                            consentFormBloburl
                          }
                          target="_blank"
                          rel="noreferrer"
                        >
                        view consent form
                        </a>
                        </div> : null   } */}
              </div>
            </div>
          ) : (
            <div className="bg-white px-4 py-5 shadow sm:rounded-lg sm:p-6">
              <div className="-mb-3">
                <div className="md:col-span-1 lg:-mt-6">
                  <h3 className="text-lg font-medium leading-6 text-gray-900">
                    CONSENT
                    <span className="text-red-700">*</span>
                  </h3>
                </div>
                <h4 className="text-sm font-medium py-2  text-red-700">
                  Please enter your First Name and Last Name to give consent...
                </h4>
              </div>
            </div>
          )}

          <div className="bg-white px-4 py-5 sm:rounded-lg sm:p-2">
            <div className="md:grid md:grid-cols-3 md:gap-3">
              <div className="md:col-span-1">
                <h3 className="px-4 text-lg font-medium leading-6 text-gray-900">
                  PROFILE
                </h3>
              </div>
              <div className="mt-5 space-y-6 md:col-span-2 md:mt-0">
                <div className="mt-5 md:col-span-2 md:mt-0">
                  <div className="grid grid-cols-3 gap-6">
                    <div>
                      {url === null ? (
                        <Webcam
                          audio={false}
                          width={640}
                          height={1460}
                          ref={webcamRef}
                          className="w-40"
                          screenshotFormat="image/jpeg"
                        />
                      ) : (
                        <div>
                          <img src={url} alt="Capture" />
                        </div>
                      )}

                      {url === null ? (
                        <button
                          type="button"
                          className="inline-flex items-center w-40 justify-center text-blue-500 rounded-md border border-gray-300 bg-white py-2 px-2 mt-1 text-sm font-medium leading-4 text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                          onClick={capture}
                        >
                          Capture
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={recapture}
                          className="inline-flex items-center w-40 justify-center rounded-md border text-blue-500 border-gray-300 bg-white py-2 px-2 mt-1 text-sm font-medium leading-4 text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                        >
                          Re-Capture
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pb-4 bg-white px-4 py-5 sm:rounded-lg sm:p-2 justify-end flex mb-8">
            <button
              type="button"
              onClick={cancelButtonFun}
              className="rounded-md p-4 mb-8 border border-gray-300 bg-white py-2 px-4 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            >
              Cancel
            </button>

            {loading ? null : (
              <button
                onClick={() => ValidationFun()}
                className="ml-3 mb-8 inline-flex justify-center rounded-md border border-transparent bg-indigo-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              >
                Submit
              </button>
            )}
          </div>
          {loading ? (
            <div className="">
              <Loader />
            </div>
          ) : null}
        </form>
      </div>
      <AlertMesseages
        open={alertMessageStatus}
        setOpen={setAlertMessageStatus}
        message={alertMessage}
      />
    </>
  );
};

export default RegistrationDashboard;
