/* eslint-disable react/no-unescaped-entities */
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
import moment from "moment";
import { dateNewr, dateNewc, dateNew } from "../Billing/ReUsableFunctions";
import DailogBox from "./DailogBox";
import "react-datepicker/dist/react-datepicker.css";
import PatientDetailsFloatBox from "../Billing/PatientDetailsFloatBox";
import AlertMesseages from "../Billing/AlertMesseages";
import { useAppSelector } from "../../redux/hooks";
import communicationService from "../../services/communication.service";
import usersService from "../../services/users.service";
import sponsorsService from "../../services/sponsors.service";
import axios from "axios";
import MedexCombobox from "../../utilities/combobox";
import { Combobox } from "@headlessui/react";
import { MedexRegistrationStatus } from "../../models/MedexOrder";
import Fuse from "fuse.js";
import { Field } from "rc-field-form";
import Handlebars from "handlebars";
import PatientConsentFormModal from "./PatientConsentFormModal"
import { Result } from "antd";
import { CookieStore } from "@auth0/nextjs-auth0/dist/auth0-session";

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
  const [internationalCustomerTypeDocuments, setInternationalCustomerTypeDocumets] = useState({});
  const [mlcCustomerTypeDocument, setMlcCustomerTypeDocument] = useState({});
  const [vipCustomerTypeDocument, setVipCustomerTypeDocument] = useState({});
  const [blobUrl, setBlobUrl] = useState({});
  const [passUrlForMedex, setPassUrlForMedex] = useState(
    apiSchemaData?.discountInfo?.documentsForDiscount
  );
  const [hideParmanentAddress, setHideParmanentAddress] = useState<any>(false);
  const [docsUrlForInternationalCustomerType, setDocsUrlForInternationalCustomerType] = useState<any>([]);
  const [docsUrlForMlcCustomerType, setDocsUrlForMlcCustomerType] = useState<any>([]);
  const [docsUrlForVipCustomerType, setDocsUrlForVipCustomerType] = useState<any>([]);
  const [docsUrl, setDocsUrl] = useState([]);
  const [sponsorsList, setSponsorsList] = useState([]);
  const [storeSponsorList, setStoreSponsorList] = useState([]);
  const [prismUHID, setPrismUHID] = useState<any>("");
  const [editStatus] = useState(router.query?.editStatus);
  const [paymentPreference, setPayamentPreference] = useState<any>(null);
  const [prismPreference, setPrsimPreference] = useState<any>(null);
  const [schemaData, setSchemaData] = useState<any>({});
  const [aadharProofValidation, setAadharProofValidation] = useState("0");
  const [drivingLicense, setDrivingLicense] = useState("0");
  const [panCardValidation, setPanCardValidation] = useState("0");
  const [passportValidation, setPassportValidation] = useState("0");
  const [rationCardValidation, setRationCardValidation] = useState("0");
  const [voterIdValidation, setVoterIdValidation] = useState("0");
  const [userGender, setGender] = useState("");
  const [aadharValidationMessage, setAadharValidationMessage] = useState("");
  const [addressValue, setAddressValue] = useState();
  const [deleteDocStatusForInternationalCustomerType, setDeleteDocStatusForInternationalCustomerType] = useState(false);
  const [deleteDocStatusForDomesticCustomerType, setDeleteDocStatusForDomesticCustomerType] = useState(false);
  const [deleteDocStatus, setDeleteDocStatus] = useState(false);
  const [babyField, setBabyField] = useState<any>(false);
  const [sponsorField, setSponsorField] = useState<any>();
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
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [open, setOpen] = useState(false);
  const [validateIdentificationNumber, setValidateIdentificationNumber] =
    useState(true);
  const [addressChecked, setAddressChecked] = useState<any>(false);
  const [patientAge, setPatientAge] = useState(0);
  const [medexUID, setMedexUID] = useState();
  const [scrollY, setScrollY] = useState(0);
  const [disableGenderRadioButtons, setDisableGenderRadioButtons] =
    useState(false);
  const [
    permanentAddressAsTemporaryAddress,
    setPermanentAddressAsTemporaryAddress,
  ] = useState(false);
  const [route, setRoute] = useState("");
  const [selectedSponsor, setSelectedSponsor] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<any>({
    pincode: "",
    area: ""
  });
  const [selectedPermanentAddress, setSelectedPermanentAddress] = useState<any>(
    {
      pincode: "",
      area: ""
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
  const [isThreeYearsOlder, setIsThreeYearsOlder] = useState(false)
  const [ageDay, setAgeDay] = useState<any>();
  const [ageMonth, setAgeMonth] = useState<any>();
  const [ageYear, setAgeYear] = useState<any>();
  const [yearDob, setYearDob] = useState();
  const [monthDob, setMonthDob] = useState();
  const [dateDob, setDateDob] = useState();
  const [consentAcceptCheck, SetConsentAcceptCheck] = useState(false);
  const [newDateSelected, setNewDateSelected] = useState(false);
  const [clearSponsorDetails, setClearSponsorDetails] = useState(false);
  const [isConsentGiven, setIsConsentGiven] = useState(false);
  // const [consentFormCheckBox, setConsentFormCheckBox] = useState(false);

  let personalInfo;
  let identificationDetails: any;
  let schemaEmployerInfo;
  let temporaryAddress;
  let schemaGeneralDetails;
  let permanentAddress;
  let tempSchemaData;

  let state: any;
  let bs64: any;
  //const [phoneNumber, setPhnNumber] = useState<any>();
  const webcamRef = useRef<Webcam>(null);


  let dateValue: any;
  var birthDate: any;

  function displayUrl() {
    console.log(bs64, 'bb')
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
      isCustomerMlc: isCustomerMlc,
      docsForInterationalCustomer: docsUrlForInternationalCustomerType,
      docsForMlcCustomer: docsUrlForMlcCustomerType,
      docsForVipCustomer: docsUrlForVipCustomerType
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

    console.log(isConsentGiven,'isConsentGivenisConsentGiven')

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
      citizenship: "",
      incomeGroup: "",
      isCurrentAddressPermanent: true,
      isConsentGiven: isConsentGiven,
      communication: {
        emailId: "",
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

  useEffect(() => {
    declaringSchema();
  }, []);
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
    console.log(schemaPassing, `schemaPassing`)

    const addUser = await usersService.addUser(schemaPassing);
    const medexUID = addUser?.medexUID;
    let smsSchema: any = {
      userReferenceId: addUser?.medexUID ? addUser?.medexUID : "MEDEX",
      phone: schemaPassing?.appUserInfo?.mobileNumber,
      templateId: "ahll_patient_registration",
      templateData: {
        patientName:
          schemaPassing?.appUserInfo?.firstName +
          " " +
          schemaPassing?.appUserInfo?.lastName,
        centerName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
      },
    };

    communicationService.sendSMS(smsSchema);
    setMedexUID(medexUID);
    settingRoutesAfterRegistration(medexUID);
  };

  const cancelButtonFun = () => {
    if (router?.query?.prismUHId) {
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
    } else {
      setTitleDatavalue("Created Successfully");
      setOpen(true);
      setRoute(`/customer/${medexUID}`);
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
  console.log(searchArea, searchPincode, "123456")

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
    setSearchPincode(selectedAddress?.pincode)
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
    console.log(locationData, "zxcvbm")
  };

  const onSelectedPincode = (item: any) => {
    console.log(item, "thnbgfcsd")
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
    console.log(locationData, "zxcvbm")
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

  }



  console.log(searchPermanentArea, searchPermanentPincode, "098765")

  const getCity = (e: any) => {
    setSearchCity(selectedAddress?.district);
  };
  function onSubmit(e: any) {
    let fdeFeedback = []
    if (!validateIdentificationNumber) {
      setAlertMessage("Identification number is not valid");
      setAlertMessageStatus(true);
      return;
    }
    console.log(e, 'value of form')
    console.log(docsUrlForInternationalCustomerType, "bdcygcjndocsUrlForInternationalCustomerType")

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
      isCustomerMlc: isCustomerMlc,
      docsForMlcCustomer: docsUrlForMlcCustomerType,
      docsForVipCustomer: docsUrlForVipCustomerType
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
      babyOf: e.babyOf,
      age: ageYear,
      ageDay: ageDay,
      ageMonth: ageMonth,
      ageYear: ageYear,
      dobInEpoch: e.dobInEpoch ? e.dobInEpoch : generalDetails?.dobInEpoch,
      gender: userGender,
      email: e.emailId,
      dob: e.dob,
      bloodGroup: e.bloodGroup,
      citizenship: "Indian",
      incomeGroup: e.incomeGroup,
      isCurrentAddressPermanent: true,
      isConsentGiven: isConsentGiven,
      communication: {
        emailId: e.emailId,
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
    if (schemaEmployerInfo?.employerId) {
      registrationInfo.registrationFeeStatus =
        MedexRegistrationStatus.NOT_REQUIRED;
    }
    if (schemaData.appUserInfo.fdeFeedback) {
      fdeFeedback = schemaData.appUserInfo.fdeFeedback
    }

    const schemaPassing: any = {
      uhid: prismUHID,
      appUserDisplayId: prismUHID,
      appUserInfo: {
        ...schemaGeneralDetails,
        personalInfo: personalInfo,
        identificationDetails: identificationDetails,
        temporaryAddress: temporaryAddress,
        permanentAddress: permanentAddress,
        fdeFeedback: fdeFeedback
      },
      employerInfo: schemaEmployerInfo,
      registrationInfo: registrationInfo,
    };

    if (schemaData?.appId) {
      schemaPassing["appId"] = schemaData?.appId;
      schemaPassing["appUserId"] = schemaData?.appUserId;
    }

    console.log(schemaPassing, "schema passing")
    console.log(docsUrlForInternationalCustomerType, "docsUrlForInternationalCustomerType")
    setSchemaData(schemaPassing);
    //post api call
     postApiCallForRegistration(schemaPassing);
  }

  console.log(docsUrlForInternationalCustomerType, 'docsUrlForInternationalCustomerType')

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
    gender: "",
    dob: "",
    bloodGroup: "",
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
    documentsForCustomerType.internationalCustomerDocument = tempDocsDataForInternationalCustomerType;
    setDocsUrlForInternationalCustomerType(tempDocsDataForInternationalCustomerType);

    let tempSchemaData = { ...schemaData };
    tempSchemaData.identificationDetails = documentsForCustomerType;
    setSchemaData(tempSchemaData);

    // setApiSchemaData(apiSchemaData);
    setLoading(false);
    console.log(tempDocsDataForInternationalCustomerType, "tempDocsDataForInternationalCustomerType")
  }

  console.log(docsUrlForInternationalCustomerType, "docsUrlForInternationalCustomerType")


  const uploadMlcForMlcCustomerType = async (event: any) => {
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
    documentsForCustomerType.DomesticCustomerDocument = tempDocsDataForMlcCustomerType;
    setDocsUrlForMlcCustomerType(tempDocsDataForMlcCustomerType);

    let tempSchemaData = { ...schemaData };
    tempSchemaData.identificationDetails = documentsForCustomerType;
    setSchemaData(tempSchemaData);

    // setApiSchemaData(apiSchemaData);
    setLoading(false);
  };

  const uploadMlcForVipCustomerType = async (event: any) => {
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
    documentsForCustomerType.VipCustomerDocument = tempDocsDataForVipCustomerType;
    setDocsUrlForMlcCustomerType(tempDocsDataForVipCustomerType);

    let tempSchemaData = { ...schemaData };
    tempSchemaData.identificationDetails = documentsForCustomerType;
    setSchemaData(tempSchemaData);

    // setApiSchemaData(apiSchemaData);
    setLoading(false);
  };
  console.log(docsUrlForMlcCustomerType, "docsUrlForDomesticCustomerType")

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

  const deleteDocForInternationalCustomerType = (docsUrlForInternationalCustomerType: any) => {
    console.log('calling ', docsUrlForInternationalCustomerType)
    // setDeleteDocStatusForInternationalCustomerType(true);
    // let tempSchemaData = { ...schemaData };
    // documentsForCustomerType.internationalCustomerDocument = [];
    // console.log(documentsForCustomerType,'documentsForCustomerType')
    // setDocumetsForCustomerType(documentsForCustomerType);
    // tempSchemaData.identificationDetails = documentsForCustomerType;
    // setSchemaData(tempSchemaData);

    setDocsUrlForInternationalCustomerType([]);
  };

  const deleteDocForMlcCustomerType = (e: any) => {
    // setDeleteDocStatusForInternationalCustomerType(true);
    // let tempSchemaData = { ...schemaData };
    // documentsForCustomerType.internationalCustomerDocument = [];
    // setDocumetsForCustomerType(documentsForCustomerType);
    // tempSchemaData.identificationDetails = documentsForCustomerType;
    // setSchemaData(tempSchemaData);
    setDocsUrlForMlcCustomerType([]);
  };

  const deleteDocForVipCustomerType = (e: any) => {
    setDocsUrlForVipCustomerType([]);
  }

  const getSalutationsFromPreference = async () => {
    const getScopes = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES.SALUTATIONS
    );
    // const salutationsPreference = getScopes?.preferenceInfo.salutations;
    setSalutionsTitles(getScopes?.preferenceInfo.salutations)
    console.log(getScopes, PREFERENCE_TYPES.SALUTATIONS,`getScopes?`)

  };

  useEffect(() => {
    (async () => {
      const sponsors = await sponsorsService.getEmployers();
      setSponsorsList(sponsors?.data?.employers);
      setStoreSponsorList(sponsors?.data?.employers);

      const prismPreference = await iamService.getPreferenceByPreferenceType(
        PREFERENCE_TYPES.USER_PRISM_INTEGRATION
      );
      setPrsimPreference(prismPreference);

      const paymentPreference = await iamService.getPreferenceByPreferenceType(
        PREFERENCE_TYPES.USER_REGISTRATION_FEE
      );
      setPayamentPreference(paymentPreference);

      getSalutationsFromPreference();

      // const salutaions = await iamService.getSalutations();
      // setSalutionsTitles(salutaions?.data?.salutations);
      // console.log(salutaions?.data?.salutations, "dhcbtewgbbdj");

      if (router.query?.prismUHId) {
        getDetailsByUhid(router.query?.prismUHId);
      } else {
        generateUHID(prismPreference);
        if (schemaData?.appUserInfo?.firstName?.length) {
          window.location.reload()
        }
      }

      //searchingHandler(phoneNumber);
      // getFormData();
    })();
  }, [router, router.query?.prismUHId]);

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
    console.log(e, "thdfdvvvvbdg")
    setSelectedSponsor(e.employerName);
    setDeleteDocStatus(false);
    if (selectedSponsor) {
      employerNameId.name = "";
      employerNameId.id = "";
    }
    else {
      employerNameId.name = e?.employerName;
      employerNameId.id = e.employerId;
      let tempSchemaData = { ...schemaData };
      tempSchemaData.employerInfo.employerName = e?.employerName;
      tempSchemaData.employerInfo.employerId = e.employerId;
      setSchemaData(tempSchemaData);
    }
  };

  const getDetailsByUhid = async (uhid: any) => {
    const patient = await usersService.getUserByUHID(uhid);
    // const ageFromDOB = getAge(patient?.appUserInfo?.dob);
    // patient.appUserInfo.age = ageFromDOB?.years;
    // patient.appUserInfo.ageDay = ageFromDOB?.days;
    // patient.appUserInfo.ageMonth = ageFromDOB?.months;
    // patient.appUserInfo.ageYear = ageFromDOB?.years;

    // setAgeDay(ageFromDOB?.years);
    
    setPrismUHID(uhid);
    setSchemaData(patient);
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

    getRegisteredData(patient);
  };

  let generateUHID: any = async (prismPreference: any) => {
    const nanoId = nanoIdFun();
    const uhid = prismPreference?.preferenceInfo?.prefix + nanoId;
    const patient = await usersService.getUserByUHID(uhid);

    if (!patient) {
      setPrismUHID(uhid);
      return;
    }
    return generateUHID();
  };

  //let dateValue: any;

  const getRegisteredData = async (patient: any) => {
    setLoading(false);
    const schemaData = patient;
    console.log(schemaData, 'schemaData in edit')
    if (router?.query?.prismUHId) {
      let dob = dateNewr(schemaData?.appUserInfo?.dobInEpoch)
      getAge(dob)
      const pincode = schemaData?.appUserInfo?.temporaryAddress?.pincode;
      selectedAddress.pincode = pincode;
      setSearchPincode(selectedAddress.pincode);
      const Permanentpincode =
        schemaData?.appUserInfo?.permanentAddress?.pincode;
      selectedPermanentAddress.pincode = Permanentpincode;
      const area = schemaData?.appUserInfo?.temporaryAddress?.area;
      selectedAddress.area = area;
      selectedAddress.localityName = schemaData?.appUserInfo?.temporaryAddress?.area;
      selectedPermanentAddress.localityName = schemaData?.appUserInfo?.permanentAddress?.area
      setSearchArea(selectedAddress?.localityName);
      setSearchPermanentArea(selectedPermanentAddress?.localityName);
      setSearchPermanentPincode(selectedPermanentAddress.pincode);
      setPhoneNumber(schemaData?.appUserInfo?.mobileNumber);
      setSelectedSponsor(schemaData?.employerInfo?.employerName);
      setPatientAge(schemaData?.appUserInfo?.age);
      console.log(schemaData?.appUserInfo?.dob,'schemaData?.appUserInfo?.dob')
      // setAgeDay(schemaData?.appUserInfo?.ageDay);      
      // setAgeMonth(schemaData?.appUserInfo?.ageMonth);
      // setAgeYear(schemaData?.appUserInfo?.ageYear);
      setAgeDay(schemaData?.appUserInfo?.ageDay);
      setAgeMonth(schemaData?.appUserInfo?.ageMonth);
      setAgeYear(schemaData?.appUserInfo?.ageYear);
      setDocsUrl(schemaData?.employerInfo?.documents);
      setIsCustomerDomestic(schemaData?.appUserInfo?.identificationDetails?.isCustomerDomestic);
      setIsCustomerInternational(schemaData?.appUserInfo?.identificationDetails?.isCustomerInternational);
      setIsCustomerMlc(schemaData?.appUserInfo?.identificationDetails?.isCustomerMlc);
      setIsCustomerVip(schemaData?.appUserInfo?.identificationDetails?.isCustomerVip);
      setIsConsentGiven(schemaData?.appUserInfo?.isConsentGiven);
      setDocsUrlForInternationalCustomerType(schemaData?.appUserInfo?.identificationDetails?.docsForInterationalCustomer)
      setDocsUrlForMlcCustomerType(schemaData?.appUserInfo?.identificationDetails?.docsForMlcCustomer)
      setDocsUrlForVipCustomerType(schemaData?.appUserInfo?.identificationDetails?.docsForVipCustomer)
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
      if (schemaData?.appUserInfo?.title == "Baby") {
        setGender(schemaData?.appUserInfo?.gender);
      }
      if (schemaData?.appUserInfo?.title == "Dr") {
        setGender(schemaData?.appUserInfo?.gender);
      }
      if (schemaData?.appUserInfo?.title == "Master") {
        setGender(schemaData?.appUserInfo?.gender);
      }

      //setGender(schemaData?.appUserInfo?.gender);
      employerNameId.name = schemaData?.employerInfo?.employerName;
      employerNameId.id = schemaData?.employerInfo?.employerId;
      generalDetails.dobInEpoch = tempSchemaData?.appUserInfo?.dobInEpoch;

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
          editStatus === "true" ? schemaData.appUserInfo.dobInEpoch : null,
        age: editStatus === "true" ? schemaData?.appUserInfo?.age : null,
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
        bloodGroup:
          editStatus === "true" ? schemaData?.appUserInfo?.bloodGroup : null,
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
            ? schemaData?.appUserInfo?.identificationDetails?.addressAsPerPassportNumber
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
            ? schemaData?.appUserInfo?.identificationDetails?.additionalIformation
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
      });
      if (schemaData?.appUserInfo?.title == "Baby") {
        setBabyField(true);
      }
    }
  };

  console.log(searchArea, searchPermanentArea, "arethsesaddress coming")

  var toSet = false;
  if (editStatus === "true" && toSet == false) {
    dateValue = dateNewc(
      moment(schemaData?.appUserInfo?.dobInEpoch * 1000).unix()
    );
  } else {
    dateValue = dateNewr(moment(generalDetails?.dobInEpoch * 1000).unix());
  }

  //var age: any;
  // let age = {};  
  // let ageString = "";

  const getMonthsForBelowThreeYears = (dob: any) => {
    var today = new Date();
    var pastDay = new Date(dob);
    const diffDays = Math.floor(
      (Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) -
        Date.UTC(
          pastDay.getFullYear(),
          pastDay.getMonth(),
          pastDay.getDate()
        )) /
      (1000 * 60 * 60 * 24)
    );
    const diffMonths = Math.floor(diffDays / 30);
    const diffYears = Math.floor(diffMonths / 12);

    setAgeDay(diffDays);
    setAgeMonth(diffMonths);
    setAgeYear(0);
  };

  //   const getAge = (dob: any) => {  
  //     //collect input from HTML form and convert into date format  
  //     //var dob = document.getElementById("DOB").value;  
  //     var currentDate = new Date(dob);  

  //     //check user provide input or not  
  //     if(dob==null || dob==''){  
  //       //document.getElementById("message").innerHTML = "**Choose a date please!";    
  //       return false;   
  //     }   

  //     //execute if the user entered a date   
  //     else {  
  //     //extract the year, month, and date from user date input  
  //     var diffYears = currentDate.getFullYear();  
  //     var diffMonths = currentDate.getMonth();  
  //     var diffDays = currentDate.getDate();  

  //     //get the current date from the system  
  //     var now = new Date();  
  //     //extract the year, month, and date from current date  
  //     var currentYear = now.getFullYear();  
  //     var currentMonth = now.getMonth();  
  //     var currentDay = now.getDate();  

  //     //declare a variable to collect the age in year, month, and days  


  //     //get years  
  //     let yearAge = currentYear - diffYears;  

  //     //get months  
  //     if (currentMonth >= diffMonths)  
  //       //get months when current month is greater  
  //       var monthAge = currentMonth - diffMonths;  
  //     else {  
  //       yearAge--;  
  //       var monthAge = 12 + currentMonth - diffMonths;  
  //     }  

  //     //get days  
  //     if (currentDay >= diffDays)  
  //       //get days when the current date is greater  
  //       var dateAge = currentDay - diffDays;  
  //     else {  
  //       monthAge--;  
  //       var dateAge = 31 + currentDay - diffDays;  

  //       if (monthAge < 0) {  
  //         yearAge--;  
  //       }  
  //     }  
  //     //group the age in a single variable  
  //      let age :any = {  
  //     years: yearAge,  
  //     months: monthAge,  
  //     days: dateAge  
  //     };  

  //     let ageageString;
  //     let ageString;

  //     if ( (age.years > 0) && (age.months > 0) && (age.days > 0) )  
  //     ageageString = age.years + " years, " + age.months + " months, and " + age.days + " days old.";  
  //     else if ( (age.years == 0) && (age.months == 0) && (age.days > 0) )  
  //     ageageString = "Only " + age.days + " days old!";  
  //     //when current month and date is same as birth date and month  
  //     else if ( (age.years > 0) && (age.months == 0) && (age.days == 0) )  
  //        ageageString = age.years +  " years old. Happy Birthday!!";  
  //     else if ( (age.years > 0) && (age.months > 0) && (age.days == 0) )  
  //        ageageString = age.years + " years and " + age.months + " months old.";  
  //     else if ( (age.years == 0) && (age.months > 0) && (age.days > 0) )  
  //        ageageString = age.months + " months and " + age.days + " days old.";  
  //     else if ( (age.years > 0) && (age.months == 0) && (age.days > 0) )  
  //        ageageString = age.years + " years, and" + age.days + " days old.";  
  //     else if ( (age.years == 0) && (age.months > 0) && (age.days == 0) )  
  //        ageageString = age.months + " months old.";  
  //     //when current date is same as dob(date of birth)  
  //     else ageageString = "Welcome to Earth! <br> It's first day on Earth!";   

  //     //display the calculated age  
  //     //return document.getElementById("result").innerHTML = ageString;
  //     console.log(yearAge, "thisisthenewageString")

  //     if(yearAge>=3){
  //       setIsThreeYearsOlder(true);
  //     }else{
  //       setIsThreeYearsOlder(false);
  //       getMonthsForBelowThreeYears(dob);
  //       return;
  //     }
  //     setAgeDay(dateAge);
  //     setAgeMonth(monthAge);
  //     setAgeYear(yearAge);
  //     return ageageString;   
  //   }  
  // } 

  const getAge = (dob: any) => {
    var currentDate = new Date(dob);
    if (dob == null || dob == '') {
      return false;
    }
    else {

      var diffYears = currentDate.getFullYear();
      var diffMonths = currentDate.getMonth();
      var diffDays = currentDate.getDate();

      var now = new Date();
      var currentYear = now.getFullYear();
      var currentMonth = now.getMonth();
      var currentDay = now.getDate();


      let yearAge = currentYear - diffYears;


      if (currentMonth >= diffMonths)

        var monthAge = currentMonth - diffMonths;
      else {
        yearAge--;
        var monthAge = 12 + currentMonth - diffMonths;
      }


      if (currentDay >= diffDays)
        var dateAge = currentDay - diffDays;
      else {
        monthAge--;
        var dateAge = 31 + currentDay - diffDays;

        if (monthAge < 0) {
          yearAge--;
        }
      }
      //group the age in a single variable  
      let age: any = {
        years: yearAge,
        months: monthAge,
        days: dateAge
      };

      if (yearAge > 3) {
        setIsThreeYearsOlder(true);
        setAgeDay(dateAge);
        setAgeMonth(monthAge);
        setAgeYear(yearAge);
      } else {
        setIsThreeYearsOlder(false);
        getMonthsForBelowThreeYears(dob);
        // dateAge = 0;
        setAgeDay(dateAge);
        console.log("monthAgeeeeeeeeeeeeeeeeeeeeeeeeeee", dateAge)

        monthAge = yearAge * 12 + monthAge;
        console.log("monthAgeeeeeeeeeeeeeeeeeeeeeeeeeee", monthAge)
        setAgeMonth(monthAge);
        setAgeYear(0);
        return;
      }

    }
  }

  console.log(isThreeYearsOlder, 'isThreeYearsOlder')
  console.log(ageYear, ageMonth, ageDay, "CONSOLE.LOG")

  const setGenderRadioButton = (e: any) => {
    let tempSchemaData = { ...schemaData };
    tempSchemaData.appUserInfo.title = e.target.value;
    setSchemaData(tempSchemaData);
    if (e?.target?.value == "Mr" || e?.target?.value == "Master") {
      generalDetails.gender = "Male";
      schemaData.appUserInfo.gender = generalDetails.gender;
      setGender("Male");
      setDisableGenderRadioButtons(false);
    }
    if (e?.target?.value == "Ms" || e?.target?.value == "Mrs") {
      generalDetails.gender = "Female";
      schemaData.appUserInfo.gender = generalDetails.gender;
      setGender("Female");
      setDisableGenderRadioButtons(false);
    }
    if (
      e?.target?.value == "Dr" ||
      e?.target?.value == "Master" ||
      e?.target?.value == "Baby"
    ) {
      generalDetails.gender = "";
      schemaData.appUserInfo.gender = generalDetails.gender;
      setGender("");
      setDisableGenderRadioButtons(false);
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
    setAadharProofValidation(`${e.target.value.length}/12`);
    if (
      e.target.value.length != 12 ||
      e.target.value.startsWith("0") ||
      e.target.value.startsWith("1")
    ) {
      //isValidAadhar=false;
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
    setAddressValue(e.target.value);
    if (
      e.target.value == "Driving License" ||
      e.target.value == "Ration Card" ||
      e.target.value == "Pan Card" ||
      e.target.value == "Passport" ||
      e.target.value == "Passport" ||
      e.target.value == "Voter ID" ||
      e.target.value == "Aadhar Number"
    ) {
      setValidateIdentificationNumber(false);
      return;
    } else if (e.target.value == "No ID Proof Available") {
      setValidateIdentificationNumber(true);
      return;
    }
  };

  const addressCheck = (e: any) => {
    validateAadharNumber(e);

    if (addressValue == "No ID Proof Available") {
      validateNoIdProof(e);
    }

    if (addressValue == "Driving License") {
      setDrivingLicense(`${e.target.value.length}/15`);
      ValidateDL(e);
    }
    if (addressValue == "Pan Card") {
      setPanCardValidation(`${e.target.value.length}/10`);
      ValidatePAN(e);
    }
    if (addressValue == "Passport") {
      setPassportValidation(`${e.target.value.length}/8`);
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
    var regex = /([A-Z]){5}([0-9]){4}([A-Z]){1}$/;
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
    var regex =
      /^(([A-Z]{2}[0-9]{2})|([A-Z]{2}-[0-9]{2}))((19|20)[0-9][0-9])[0-9]{7}$/;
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
    var regex = /[A-Z]{1}[0-9]{7}/;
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
      return;
    } else {
      setValidateIdentificationNumber(true);
      return;
    }
  }

  function validateVoterId(e: any) {
    if (e == "Voter ID") {
      setValidateIdentificationNumber(false);
      return;
    } else {
      setValidateIdentificationNumber(true);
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
  const tpaData = [
    { tpaName: "Medi Assist Insurance TPA Pvt. Ltd." },
    { tpaName: "MDIndia Health Insurance TPA Pvt. Ltd. " },
    { tpaName: "Family Health Plan Insurance TPA Ltd. " },
    { tpaName: "Raksha Health Insurance TPA Pvt. Ltd." },
    { tpaName: "Vidal Health Insurance TPA Pvt. Ltd." },
  ];
  const insuranceData = [
    { insuranceName: "Max Life Insurance", id: "234324" },
    { insuranceName: "Aegon Life Insurance", id: "2342342" },
    { insuranceName: "Bharti Axa Life Insurance", id: "2342343" },
  ];

  const onSelectEmployeeSponsor = (item: any) => {
    setSelectedSponsor(item);
  };

  const filteringSerachForEmployer = (e: any) => {
    const usingFuse = new Fuse(storeSponsorList, {
      keys: ["employerName"],
      includeScore: false,
    });
    let result: any = usingFuse
      .search(e.target.value)
      .map((search: any) => search.item);
    setSponsorsList(result.length ? result : storeSponsorList);
    // setStoreSponsorList(result.length ? result : sponsorsList);
    setClearSponsorDetails(true);
  };




  const consentTemplate = `

  <html>

    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <head>
        <style>
       .body{
width:100%
       }
        .sub-headings{
            font-weight:bold;
        }
        .paragraph{
            padding-left: 16px;
        }
        .grid-container {
  display: grid;
  grid-template-columns: auto auto auto;


}
.grid-item1 {
  

  padding: 16px;
 
  text-align: justify;
}
.grid-item2 {
  

  padding: 16px;
 
  text-align: end;
}
#sig-canvas {
  border: 2px dotted #CCCCCC;
  border-radius: 15px;
  cursor: crosshair;
}
.display{
  display: none;
}
.submit-buttons{
  padding: 2%;
}
.sig-text{
  text-align: center;
}
       
    </style> 
    </head>
   
   <body class="body" style="width:100%;" >
    <p style="font-size: 20px; text-align:center;  font-weight:bold;">Patient Information Consent Form</p>
    <br />
    <div style="padding: 8px">
    
   <span class="sub-headings">1. Data Collection by AHLL: </span>Apollo Clinics, a unit of Apollo Health & Lifestyle Limited (“AHLL”) shall collect and process the following information from me: 
      <br>
      <p class="paragraph">
a. Contact information: Name, Address, Contact detail Email ID, Phone Number;<br>
b. Demographic information: Gender, Age, Date of Birth, Marital Status, Nationality;<br>
c. Other information that I provide to AHLL or is generated while availing services or interacting with AHLL employees, doctors, technicians, consultants, etc.;<br>
d. Health information such as my medical records and history provided by me or generated by AHLL in the course of my availing of any services from AHLL;<br>
e. Information about my insurance coverage provided by me or generated on availing any services from AHLL; <br>
f. Information regarding my physical, physiological and mental health provided by me or generated on availing any services from AHLL, etc.;<br>
g. Financial information (payment/billing information) that I provide for availing services from AHLL; and<br>
h. Any other information relating to the above which I may have shared with AHLL prior to the date of this consent form for availing any services.<br>  
      </p>
    


      </div>
      <div style="padding: 8px">
    
      <span class="sub-headings"> 2. Purpose of Collection:  </span>I understand that AHLL may use the information mentioned above to provide me with services, or use it for other purposes, some of which are below:
      <br>
      <p class="paragraph">
a. Registration to receive services, maintenance of my unified health profile/records, identification, communication, information on new services and offers, taking feedback, help and complaint resolution, other customer care related activities or issues relating to the use of my services; <br>
b. Creation and maintenance of electronic health records for use by AHLL, Apollo group companies and affiliates, to provide relevant services;
<br>
c. Receiving personalised announcements/offers of various Apollo group companies;
<br>
d. Customising suggestions for appropriate medical products and services offered by AHLL and affiliates; 
<br>
e. Research for the development and improvement of our products and services including our diagnostics and  treatment protocols;
 <br>
f. Disclosure as required to government authorities in compliance with applicable law;
<br>
g. Investigating, and resolving any disputes or grievances; and
<br>
h. Any purpose(s) required by applicable law. 
<br>  
      </p>
    
      </div>
 <div style="padding: 8px">
    
      <span class="sub-headings"> Disclosure and Transfer of Personal Information </span>
      <br>
      <p class="">
3. For the above mentioned purposes, and to the extent permitted by applicable law, AHLL may share, disclose and in some cases transfer all or any information referred to above, to such entities as required to provide services to me, or for compliance with applicable laws. I understand that these entities include but are not restricted to Apollo group companies, affiliate companies, AHLL doctors, hospitals, diagnostic centres, chemists, third party service providers to AHLL, and law enforcement agencies. For these purposes, I consent to AHLL transferring my personal information to entities that may be located outside India. <br>
4. I understand that in the event of a merger, reorganisation, acquisition, joint venture, assignment, spin-off, transfer, asset sale, or sale or disposition of all or any portion of the AHLL business, including in connection with any bankruptcy or similar proceedings, AHLL may transfer any and all personal information to the relevant third party with the same rights of access and use. 
<br>

      </p>

      </div>
 <div style="padding: 8px">
    
      <span class="sub-headings"> Retention of Personal Information
 </span>
      <br>
      <p class="">
5. AHLL will keep any information collected from me for as long as necessary to provide me with services or as may be required under any law. 
<br>
6. AHLL may retain information related to me if needed to prevent fraud or abuse or for other legitimate purposes. AHLL may store my personal information in de-identified form for the purposes indicated in Section 2 above. 

<br>

      </p>

      </div>
  <div style="padding: 8px">
    
      <span class="sub-headings">My Rights </span>
      <br>
      <p class="">
7. I understand that I have the right to access my personal information, and request updation, correction and deletion of such information, but not information processed in de-identified form, or any information which is retained by AHLL to comply with applicable law. <br>
8. I understand that I am free to not share any health, financial or other information that I deem confidential. I understand that I may withdraw consent for AHLL to use data that I have already provided to it. I understand that if I exercise these rights, AHLL can limit or deny the provision of services for which it considers such information necessary.

<br>
9. I understand that I may contact cs@apollohl.com for any questions or for exercise of these rights and for any other grievances related to my personal information. 
<br>

      </p>

      </div>

      <div style="padding: 8px">

      <p class="">
I hereby give my consent to AHLL to collect, use, store, share, and / or otherwise process my personal information in accordance with this consent form.

<br>

      </p>
    
      </div>
      
      <div style="padding: 0px 0px 0px 0px">

<div class="grid-container">

  <div class="grid-item1">
    
  <p for="Name">Customer Name:<span >{{customerFirstName}}  {{customerLastName}}</span></p><br>
  <p for="Mobile">mobile:<span >{{customerMobile}}</span></p><br><br>

  
  </div>

  <div class="grid-item2 ">

  <div class="container">
  <div class="row sig-text" id="sig-text">
    <div class="col-md-12">
    
      <p>Patient Signature: <span >{{customerFirstName}}</span></p>
    </div>
  </div>

  </p><br>
  </div>
  

  
</div>

<br>

      </p>
      </div>

    <script>
  
    (function() {
      window.requestAnimFrame = (function(callback) {
        return window.requestAnimationFrame ||
          window.webkitRequestAnimationFrame ||
          window.mozRequestAnimationFrame ||
          window.oRequestAnimationFrame ||
          window.msRequestAnimaitonFrame ||
          function(callback) {
            window.setTimeout(callback, 1000 / 60);
          };
      })();
    
      var canvas = document.getElementById("sig-canvas");
      var ctx = canvas.getContext("2d");
      ctx.strokeStyle = "#222222";
      ctx.lineWidth = 4;
    
      var drawing = false;
      var mousePos = {
        x: 0,
        y: 0
      };
      var lastPos = mousePos;
    
      canvas.addEventListener("mousedown", function(e) {
        drawing = true;
        lastPos = getMousePos(canvas, e);
      }, false);
    
      canvas.addEventListener("mouseup", function(e) {
        drawing = false;
      }, false);
    
      canvas.addEventListener("mousemove", function(e) {
        mousePos = getMousePos(canvas, e);
      }, false);
    
      // Add touch event support for mobile
      canvas.addEventListener("touchstart", function(e) {
    
      }, false);
    
      canvas.addEventListener("touchmove", function(e) {
        var touch = e.touches[0];
        var me = new MouseEvent("mousemove", {
          clientX: touch.clientX,
          clientY: touch.clientY
        });
        canvas.dispatchEvent(me);
      }, false);
    
      canvas.addEventListener("touchstart", function(e) {
        mousePos = getTouchPos(canvas, e);
        var touch = e.touches[0];
        var me = new MouseEvent("mousedown", {
          clientX: touch.clientX,
          clientY: touch.clientY
        });
        canvas.dispatchEvent(me);
      }, false);
    
      canvas.addEventListener("touchend", function(e) {
        var me = new MouseEvent("mouseup", {});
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
    
      // Prevent scrolling when touching the canvas
      document.body.addEventListener("touchstart", function(e) {
        if (e.target == canvas) {
          e.preventDefault();
        }
      }, false);
      document.body.addEventListener("touchend", function(e) {
        if (e.target == canvas) {
          e.preventDefault();
        }
      }, false);
      document.body.addEventListener("touchmove", function(e) {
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
    
      // Set up the UI
      var sigText = document.getElementById("sig-dataUrl");
      var sigImage = document.getElementById("sig-image");
      var clearBtn = document.getElementById("sig-clearBtn");
      var submitBtn = document.getElementById("sig-submitBtn");
      clearBtn.addEventListener("click", function(e) {
        clearCanvas();
        sigText.innerHTML = "Data URL for your signature will go here!";
        sigImage.setAttribute("src", "");
      }, false);
      submitBtn.addEventListener("click", function(e) {
        var dataUrl = canvas.toDataURL();
        sigText.innerHTML = dataUrl;
        sigImage.setAttribute("src", dataUrl);
        document.getElementById("sig-canvas").style.display="none";
        submitBtn.style.display="none";
        clearBtn.style.display="none";
        bs64=dataUrl;
        console.log(dataUrl, "url of sign")
      }, false);
    
    })();
    </script>
   </body>

  </html>
  `;

  console.log(schemaData?.appUserInfo, "schema data ")

  const data: any = {
    customerFirstName: schemaData?.appUserInfo?.firstName,
    customerLastName: schemaData?.appUserInfo?.lastName,
    customerMobile: schemaData?.appUserInfo?.mobileNumber,
    // customerEmail: schemaData?.appUserInfo?.communication?.emailId
    customerSignature: schemaData?.appUserInfo?.firstName

  };
  console.log(data, "dataaaaa")

  const template: any = Handlebars.compile(consentTemplate);

  let finalConsentTemplate: any = template(data);
  console.log(finalConsentTemplate, "consentTemplate")
  const acceptConsent = async () => {
    const data = {
      photoid: "123",
      thumbnailWidth: 65,
      thumbnailHeight: 65,
      file: finalConsentTemplate,
    };
    const uploadResult = await blobService.uploadBlob(data);
    const result = JSON.parse(JSON.stringify(uploadResult));
    setBlobUrl(result.data.data.blobUrl);
    console.log(result.data.data.blobUrl, "result.data.data.blobUrl")
  }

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
  }
  console.log(submitButtonHide, "submitButtonHide")
  // console.log(consentFormCheckBox, "consentFormCheckBox")

  console.log(disabled, 'disableddisabled')


  console.log(dateValue, "date  value data");

  const customerIsInterational = (e: any) => {
    setIsCustomerDomestic(false);
    setIsCustomerInternational(true);
    return;
  }
  const customerIsMlc = () => {
    setIsCustomerMlc(true);
    setIsCustomerMlc(!isCustomerMlc);
    return;
  }
  console.log(isCustomerMlc, "isCustomerInternational")

  const VipCustomer = () => {
    setIsCustomerVip(true);
    setIsCustomerVip(!isCustomerVip);
    return;
  }

  const setDomesticCustomerFun = (e: any) => {
    setIsCustomerDomestic(true);
    setIsCustomerInternational(false);
    return;
  }


  const calculateDOBByYear = async (e: any) => {

    var todayDate = new Date();
    console.log("inside dob", todayDate)
    var ageyear: any = todayDate.getFullYear() - e.target.value;
    console.log("ageYear", ageyear)

  }

  const calculateDOBByMonth = async (e: any) => {
    var todayDate = new Date();

    var agemonth: any = todayDate.getMonth() - e.target.value;
    console.log("ageMonth", agemonth)

  }

  const calculateDOBByDay = async (e: any) => {
    var todayDate = new Date();
    var ageday: any = todayDate.getDate() - e.target.value;
    console.log("ageDay", ageday)
  }

  const onClosed = (e:any) =>{
    SetConsentAcceptCheck(true);
    setPatientConsentModal(false);
  }


  const CalculateDOB = () => {
    console.log("inside  calculateDOB")
    birthDate = moment().subtract(ageYear, 'years').subtract(ageMonth, 'month').subtract(ageDay, 'days')
    setGeneralDetails({ ...generalDetails, dob: birthDate, dobInEpoch: moment(birthDate).unix() });
    const date = dateNewc(
      moment(generalDetails?.dobInEpoch * 1000).unix()
    );
    dateValue = moment(date).format('DD-MM-YYYY');
    // setNewDateSelected(false)


  }


  useEffect(() => {

    if (ageYear?.length || ageMonth?.length || ageDay?.length) {
      setNewDateSelected(true)
      CalculateDOB()
    }

    //}

  }, [ageYear, ageMonth, ageDay])
  console.log(ageMonth, 'month age from edit')

  const RemoveSponsorDetails = () => {
    setSelectedSponsor("")
  }

  return (
    <>

      <PatientConsentFormModal
        title="ValueTransfer"
        onClose={onClosed}
        
        show={patientConsentModal}
        setIsConsentGiven={setIsConsentGiven}
        setSubmitButtonHide={setSubmitButtonHide}
      >
        <div className="bg-background shadow sm:rounded-lg">
          <iframe frameBorder="0" className="h-screen w-full" allowFullScreen srcDoc={finalConsentTemplate} src="" ></iframe>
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

      <div className="flex flex-col h-screen">
        <div>

        </div>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-6 pb-8 container mt-4"
        >
          <div className="bg-white px-4 py-5 shadow sm:rounded-lg sm:p-6">
            <div className="md:grid mt-8 md:grid-cols-3 md:gap-2">
              <div className="md:col-span-1 lg:-mt-6">
                <h3 className="text-lg pb-2 font-medium leading-6 text-gray-900">
                  GENERAL DETAILS
                </h3>
              </div>
              <div className="space-y-6 md:col-span-3">
                <div className="md:col-span-1">
                  {router?.query?.prismUHId ? (
                    <div className="rounded-md h-10 col-span-6 sm:col-span-3 border-gray-300 px-3 focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                      <div className="flex">
                        <div className="flex-initial">
                          <label
                            htmlFor="uhid"
                            className="block text-s font-medium text-blue-500"
                          >
                            Prism UHID
                          </label>
                        </div>
                        <div className="flex-initial pl-2 w-40">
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
                    {/* title */}
                    {babyField ? (
                      <div className="relative col-span-6 h-10  sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                              className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                              onChangeCapture={(e) => setGenderRadioButton(e)}
                            >
                              <option hidden>Select</option>
                              {salutionsTitles?.map((title: any, idx: any) => (
                                <option key={idx} value={title}>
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
                          <p role="alert" className="text-red-500 text-sm pt-3">
                            Title is required
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="relative col-span-6 h-10  sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                              className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                              disabled={disabled}
                              placeholder=""
                              onChangeCapture={(e) => setGenderRadioButton(e)}
                            >
                              <option hidden>Select</option>
                              {salutionsTitles?.map((title: any, idx: any) => (
                                <option key={idx} value={title}>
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
                          <p role="alert" className="text-red-500 text-sm pt-3">
                            Title is required
                          </p>
                        )}
                      </div>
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
                              className="text-red-500 text-sm pt-3"
                            >
                              Gender is required
                            </p>
                          )}
                      </div>
                    ) : (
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
                                      disabled={
                                        disabled || disableGenderRadioButtons
                                      }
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
                              className="text-red-500 text-sm pt-3"
                            >
                              Gender is required
                            </p>
                          )}
                      </div>
                    )}
                    {babyField ? (
                      <div className="relative col-span-6 h-10  sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <label
                          htmlFor="BabyOf"
                          className="absolute -top-2 left-2 -mt-px inline-block bg-onPrimary px-1 text-xs font-medium text-gray-900"
                        >
                          Baby of<span className="text-red-700">*</span>
                        </label>
                        <Controller
                          render={({ field }) => (
                            <input
                              {...field}
                              type="text"
                              name="babyOf"
                              //pattern="^[a-zA-Z]+$"
                              disabled={disabled}
                              id="babyOf"
                              className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                              placeholder="Baby Of"
                            />
                          )}
                          name="babyOf"
                          control={control}
                          rules={{ required: true }}
                        />
                        {errors.babyOf && errors.babyOf.type === "required" && (
                          <p role="alert" className="text-red-500 text-sm pt-3">
                            This field is required
                          </p>
                        )}
                      </div>
                    ) : null}

                    {/* first name */}
                    {babyField ? (
                      <div className="relative col-span-6 h-10  sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                              pattern="^[a-zA-Z]+$"
                              onChangeCapture={(e) => getPatientName(e)}
                              id="firstName"
                              className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                              placeholder="First Name"
                            />
                          )}
                          name="firstName"
                          control={control}
                          rules={{ required: false }}
                        />
                      </div>
                    ) : (
                      <>
                        <br></br>
                        <div className="relative col-span-6 h-10  sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                                pattern="^[a-zA-Z]+$"
                                onChangeCapture={(e) => getPatientName(e)}
                                disabled={disabled}
                                id="firstName"
                                className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                placeholder="First Name"
                              />
                            )}
                            name="firstName"
                            control={control}
                            rules={{ required: true }}
                          />
                          {errors.firstName &&
                            errors.firstName.type === "required" && (
                              <p
                                role="alert"
                                className="text-red-500 text-sm pt-3"
                              >
                                First Name is required
                              </p>
                            )}
                        </div>
                      </>
                    )}
                    {babyField ? (
                      <div className="relative h-10  rounded-md border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                              pattern="^[a-zA-Z]+$"
                              id="middleName"
                              onChangeCapture={(e) => getMiddlename(e)}
                              // onChange={(e) => {
                              //   setGeneralDetails({
                              //     ...generalDetails,
                              //     middleName: e.target.value,
                              //   });
                              //   field.onChange(e.target.value);
                              // }}
                              className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                              placeholder="Middle Name"
                              value={field?.value}
                            />
                          )}
                          name="middleName"
                          control={control}
                          rules={{ required: false }}
                        />
                      </div>
                    ) : (
                      <div className="relative h-10  rounded-md border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                              pattern="^[a-zA-Z]+$"
                              id="middleName"
                              disabled={disabled}
                              onChangeCapture={(e) => getMiddlename(e)}
                              // onChange={(e) => {
                              //   setGeneralDetails({
                              //     ...generalDetails,
                              //     middleName: e.target.value,
                              //   });
                              //   field.onChange(e.target.value);
                              // }}
                              className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                              placeholder="Middle Name"
                              value={field?.value}
                            />
                          )}
                          name="middleName"
                          control={control}
                          rules={{ required: false }}
                        />
                      </div>
                    )}
                    {babyField ? (
                      <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                              pattern="^[a-zA-Z]+$"
                              name="lastName"
                              id="lastName"
                              className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                              placeholder="Last Name"
                              onChangeCapture={(e) => getLastName(e)}
                            />
                          )}
                          name="lastName"
                          control={control}
                          rules={{ required: false }}
                        />
                      </div>
                    ) : (
                      <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                              pattern="^[a-zA-Z]+$"
                              name="lastName"
                              disabled={disabled}
                              id="lastName"
                              className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                              placeholder="Last Name"
                              onChangeCapture={(e) => getLastName(e)}
                            />
                          )}
                          name="lastName"
                          control={control}
                          rules={{ required: true }}
                        />
                        {errors.lastName &&
                          errors.lastName.type === "required" && (
                            <p
                              role="alert"
                              className="text-red-500 text-sm pt-3"
                            >
                              Last Name is required
                            </p>
                          )}
                      </div>
                    )}
                    {/* {router?.query?.prismUHId ? (
                      <div className="relative col-span-6 h-10  sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <div className="grid grid-cols-6 gap-6">
                          <div className="col-span-6 sm:col-span-6">
                            <label
                              htmlFor="date-of-birth"
                              className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                            >
                              Date of Birth
                              <span className="text-red-700">*</span>
                            </label>
                            <Controller
                              render={({ field }) => (
                                <input
                                  {...field}
                                  type="date"
                                  name="dobInEpoch"
                                  id="dateEnd"
                                  disabled={disabled}
                                  max={new Date().toISOString().split("T")[0]}
                                  onChange={(e) => {
                                    getAge(e.target.value),
                                      setGeneralDetails({
                                        ...generalDetails,
                                        dob: e.target.value,
                                        dobInEpoch: moment(
                                          e.target.value
                                        ).unix(),
                                      });
                                    field.onChange(
                                      moment(e.target.value).unix()
                                    );
                                  }}

                                  value={dateValue}
                                  className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                />
                              )}
                              name="dobInEpoch"
                              control={control}
                              rules={{ required: true }}
                            />
                            {errors.dobInEpoch &&
                              errors.dobInEpoch.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-sm pt-3"
                                >
                                  Date of Birth is required
                                </p>
                              )}
                          </div>
                        </div>
                      </div>
                    ) */}
                    {/* : 
                     (
                      <div className="relative col-span-6 h-10  sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <div className="grid grid-cols-6 gap-6">
                          <div className="col-span-6 sm:col-span-6">
                            <label
                              htmlFor="date-of-birth"
                              className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                            >
                              Date of Birth
                              <span className="text-red-700">*</span>
                            </label>
                            {console.log(dateValue,'date value')}
                            <Controller
                              render={({ field }) => (
                                <input
                                  {...field}
                                  type="date"
                                  name="dobInEpoch"
                                  //id="dobInEpoch"
                                  id="dateEnd"
                                  disabled={disabled}
                                  max={new Date().toISOString().split("T")[0]}
                                  onChange={(e) => {
                                    getAge(e.target.value),
                                      setGeneralDetails({
                                        ...generalDetails,
                                        dob: e.target.value,
                                        dobInEpoch: moment(
                                          e.target.value
                                        ).unix(),
                                     
                                      });
                                    // field.onChange(
                                    //   moment(e.target.value).unix()
                                    // );
                                  }}
                                  
                                  
                                  className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                />
                              )}
                              name="dobInEpoch"
                              control={control}
                              rules={{ required: false}}
                            />
                            {errors.dobInEpoch &&
                              errors.dobInEpoch.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-sm pt-3"
                                >
                                  Date of Birth is required
                                </p>
                              )}
                          </div>
                        </div>
                      </div>
                    )} */}
                    {babyField
                      // ? (
                      //   <div className="relative col-span-6 h-10  sm:col-span-3 px-3 py-2 shadow-sm focus-within:ring-indigo-600">
                      //     <div className="grid grid-cols-3 gap-6">
                      //       {/* age */}
                      //       <div className="flex -ml-3">
                      //         <div className="col-span-6 sm:col-span-6 w-28">
                      //           <label
                      //             htmlFor="age"
                      //             className="absolute -top-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      //           >
                      //             Year<span className="text-red-700">*</span>
                      //           </label>
                      //           <Controller
                      //             render={({ field }) => (
                      //               <input
                      //                 {...field}
                      //                 type="text"
                      //                 name="age"
                      //                 disabled={disabled}
                      //                 id="age"
                      //                 className="block w-28 border-gray-300 h-10 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                      //                 // value={
                      //                 //   ageYear >= 3 ? ageYear + " years" : 0
                      //                 // }
                      //                 value={ageYear}
                      //               />
                      //             )}
                      //             name="age"
                      //             control={control}
                      //             rules={{ required: false }}
                      //           />
                      //           {errors.age && errors.age.type === "required" && (
                      //             <p
                      //               role="alert"
                      //               className="text-red-500 text-sm pt-3"
                      //             >
                      //               Year is required
                      //             </p>
                      //           )}
                      //         </div>
                      //         <div className="col-span-6 sm:col-span-6 w-30">
                      //           <label
                      //             htmlFor="age"
                      //             className="absolute -top-2 ml-10 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      //           >
                      //             Month<span className="text-red-700">*</span>
                      //           </label>
                      //           <Controller
                      //             render={({ field }) => (
                      //               <div className="flex">
                      //                 <input
                      //                   {...field}
                      //                   type="text"
                      //                   name="age"

                      //                   id="age"
                      //                   className="block w-28 ml-10 border-gray-300 h-10 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                      //                   // value={
                      //                   //   ageYear > 3
                      //                   //     ? 0
                      //                   //     : ageMonth >= 3 && ageYear < 3
                      //                   //       ? ageMonth + " months"
                      //                   //       : 0
                      //                   // }
                      //                   value={ageMonth}
                      //                 />
                      //               </div>
                      //             )}
                      //             name="age"
                      //             control={control}
                      //             rules={{ required: false }}
                      //           />
                      //           {errors.age && errors.age.type === "required" && (
                      //             <p
                      //               role="alert"
                      //               className="text-red-500 text-sm pt-3"
                      //             >
                      //               Month is required
                      //             </p>
                      //           )}
                      //         </div>
                      //         <div className="col-span-6 sm:col-span-6 w-24">
                      //           <label
                      //             htmlFor="age"
                      //             className="absolute -top-2 ml-4 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      //           >
                      //             Day<span className="text-red-700">*</span>
                      //           </label>
                      //           <Controller
                      //             render={({ field }) => (
                      //               <div className="flex">
                      //                 <input
                      //                   {...field}
                      //                   type="text"
                      //                   name="age"
                      //                   disabled
                      //                   id="age"
                      //                   className="block w-24 ml-4 h-10 border-gray-300 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                      //                   // value={
                      //                   //   ageYear > 3
                      //                   //     ? 0
                      //                   //     : ageMonth >= 3 && ageYear < 3
                      //                   //       ? ageDay - ageMonth * 30 + " days"
                      //                   //       : ageDay > 0 && ageYear < 3
                      //                   //         ? ageDay + "days"
                      //                   //         : 0
                      //                   // }
                      //                   value={ageDay}
                      //                   {...console.log(ageDay, "asdfghjkl")}

                      //                 />
                      //               </div>
                      //             )}
                      //             name="age"
                      //             control={control}
                      //             rules={{ required: false }}
                      //           />
                      //           {errors.age && errors.age.type === "required" && (
                      //             <p
                      //               role="alert"
                      //               className="text-red-500 text-sm pt-3"
                      //             >
                      //               Day is required
                      //             </p>
                      //           )}
                      //         </div>
                      //       </div>
                      //     </div>
                      //   </div>
                      // ) 
                      //     : 
                      //     isThreeYearsOlder ? 
                      //     <div className="relative col-span-6 h-10  sm:col-span-3 px-3 py-2 shadow-sm focus-within:ring-indigo-600">
                      //     <div className="grid grid-cols-3 gap-6">
                      //       {/* age */}
                      //       <div className="flex -ml-3">
                      //         <div className="col-span-6 sm:col-span-6 w-28">
                      //           <label
                      //             htmlFor="age"
                      //             className="absolute -top-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      //           >
                      //             Year<span className="text-red-700">*</span>
                      //           </label>
                      //           <Controller
                      //             render={({ field }) => (
                      //               <input
                      //                 {...field}
                      //                 type="text"
                      //                 name="age"
                      //                 disabled={disabled}
                      //                 id="age"
                      //                 //onChange={(e)=>setAgeToCalender(e)}
                      //                 className="block lg:w-28 md:w-32 border-gray-300 h-10 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                      //                 value={ageYear}
                      //               />
                      //             )}
                      //             name="age"
                      //             control={control}
                      //             rules={{ required: false }}
                      //           />
                      //           {errors.age && errors.age.type === "required" && (
                      //             <p
                      //               role="alert"
                      //               className="text-red-500 text-sm pt-3"
                      //             >
                      //               Year is required
                      //             </p>
                      //           )}
                      //         </div>
                      //         <div className="col-span-6 sm:col-span-6 w-30">
                      //           <label
                      //             htmlFor="age"
                      //             className="absolute -top-2 lg:ml-6 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      //           >
                      //             Month<span className="text-red-700">*</span>
                      //           </label>
                      //           <Controller
                      //             render={({ field }) => (
                      //               <div className="flex">
                      //                 <input
                      //                   {...field}
                      //                   type="text"
                      //                   name="age"
                      //                   disabled={disabled}
                      //                   id="age"
                      //                   className="block lg:w-24 lg:ml-2 border-gray-300 h-10 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                      //                   value={ageMonth}
                      //                 />
                      //               </div>
                      //             )}
                      //             name="age"
                      //             control={control}
                      //             rules={{ required: false }}
                      //           />
                      //           {console.log(ageMonth,'getting age month')}
                      //           {errors.age && errors.age.type === "required" && (
                      //             <p
                      //               role="alert"
                      //               className="text-red-500 text-sm pt-3"
                      //             >
                      //               Month is required
                      //             </p>
                      //           )}
                      //         </div>
                      //         <div className="col-span-6 sm:col-span-6 w-24">
                      //           <label
                      //             htmlFor="age"
                      //             className="absolute -top-2 lg:ml-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      //           >
                      //             Day<span className="text-red-700">*</span>
                      //           </label>
                      //           <Controller
                      //             render={({ field }) => (
                      //               <div className="flex">
                      //                 <input
                      //                   {...field}
                      //                   type="text"
                      //                   name="age"
                      //                   disabled={disabled}
                      //                   id="age"
                      //                   className="block lg:w-24 md:w-28 md:ml-10 lg:ml-2 h-10 border-gray-300 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                      //                   value={ageDay}
                      //                 />
                      //               </div>
                      //             )}
                      //             name="age"
                      //             control={control}
                      //             rules={{ required: false }}
                      //           />
                      //           {errors.age && errors.age.type === "required" && (
                      //             <p
                      //               role="alert"
                      //               className="text-red-500 text-sm pt-3"
                      //             >
                      //               Day is required
                      //             </p>
                      //           )}
                      //         </div>
                      //       </div>
                      //     </div>
                      //   </div>:
                      //   <div className="relative col-span-6 h-10  sm:col-span-3 px-3 py-2 shadow-sm focus-within:ring-indigo-600">
                      //   <div className="grid grid-cols-3 gap-6">
                      //     {/* age */}
                      //     <div className="flex -ml-3">
                      //       <div className="col-span-6 sm:col-span-6 w-28">
                      //         <label
                      //           htmlFor="age"
                      //           className="absolute -top-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      //         >
                      //           Year<span className="text-red-700">*</span>
                      //         </label>
                      //         <Controller
                      //           render={({ field }) => (
                      //             <input
                      //               {...field}
                      //               type="text"
                      //               name="age"
                      //               disabled={disabled}
                      //               id="age"
                      //               //onChange={(e)=>setAgeToCalender(e)}
                      //               className="block lg:w-28 md:w-32 border-gray-300 h-10 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                      //               value={
                      //                 ageYear >= 3 ? ageYear  : " "
                      //               }
                      //               //value={ageYear}
                      //             />
                      //           )}
                      //           name="age"
                      //           control={control}
                      //           rules={{ required: false }}
                      //         />
                      //         {errors.age && errors.age.type === "required" && (
                      //           <p
                      //             role="alert"
                      //             className="text-red-500 text-sm pt-3"
                      //           >
                      //             Year is required
                      //           </p>
                      //         )}
                      //       </div>
                      //       <div className="col-span-6 sm:col-span-6 w-30">
                      //         <label
                      //           htmlFor="age"
                      //           className="absolute -top-2 lg:ml-6 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      //         >
                      //           Month<span className="text-red-700">*</span>
                      //         </label>
                      //         <Controller
                      //           render={({ field }) => (
                      //             <div className="flex">
                      //               <input
                      //                 {...field}
                      //                 type="text"
                      //                 name="age"
                      //                 disabled={disabled}
                      //                 id="age"
                      //                 className="block lg:w-24 lg:ml-2 border-gray-300 h-10 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                      //                 value={
                      //                   ageYear > 3
                      //                     ? ageMonth
                      //                     : ageMonth >= 3 && ageYear < 3
                      //                       ? ageMonth 
                      //                       : " "
                      //                 }
                      //                // value={ageMonth}
                      //               />
                      //             </div>
                      //           )}
                      //           name="age"
                      //           control={control}
                      //           rules={{ required: false }}
                      //         />
                      //           {console.log(ageMonth,ageYear,'getting age month')}
                      //         {errors.age && errors.age.type === "required" && (
                      //           <p
                      //             role="alert"
                      //             className="text-red-500 text-sm pt-3"
                      //           >
                      //             Month is required
                      //           </p>
                      //         )}
                      //       </div>
                      //       <div className="col-span-6 sm:col-span-6 w-24">
                      //         <label
                      //           htmlFor="age"
                      //           className="absolute -top-2 lg:ml-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      //         >
                      //           Day<span className="text-red-700">*</span>
                      //         </label>
                      //         <Controller
                      //           render={({ field }) => (
                      //             <div className="flex">
                      //               <input
                      //                 {...field}
                      //                 type="text"
                      //                 name="age"
                      //                 disabled={disabled}
                      //                 id="age"
                      //                 className="block lg:w-24 md:w-28 md:ml-10 lg:ml-2 h-10 border-gray-300 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                      //                 value={
                      //                   ageYear > 3
                      //                     ? ageDay
                      //                     : ageMonth >= 3 && ageYear < 3
                      //                       ? ageDay - ageMonth * 30
                      //                       : ageDay > 0 && ageYear < 3
                      //                         ? ageDay
                      //                         : " "
                      //                 }
                      //                 //value={ageDay}
                      //               />
                      //             </div>
                      //           )}
                      //           name="age"
                      //           control={control}
                      //           rules={{ required: false }}
                      //         />
                      //         {errors.age && errors.age.type === "required" && (
                      //           <p
                      //             role="alert"
                      //             className="text-red-500 text-sm pt-3"
                      //           >
                      //             Day is required
                      //           </p>
                      //         )}
                      //       </div>
                      //     </div>
                      //   </div>
                      // </div>
                      //   }
                    }
                    {router?.query?.prismUHId ? (
                      <div className="relative col-span-6 h-10  sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <div className="grid grid-cols-6 gap-6">
                          <div className="col-span-6 sm:col-span-6">
                            <label
                              htmlFor="date-of-birth"
                              className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                            >
                              Date of Birth
                              <span className="text-red-700">*</span>
                            </label>
                            <Controller
                              render={({ field }) => (
                                <input
                                  {...field}
                                  type="date"
                                  name="dobInEpoch"
                                  disabled={disabled}
                                  id="dateEnd"
                                  max={new Date().toISOString().split("T")[0]}
                                  onChange={(e) => {
                                    getAge(e.target.value),
                                      setGeneralDetails({
                                        ...generalDetails,
                                        dob: e.target.value,
                                        dobInEpoch: moment(
                                          e.target.value
                                        ).unix(),
                                      });
                                    field.onChange(
                                      moment(e.target.value).unix()
                                    );
                                  }}

                                  value={dateValue}
                                  onBlur={(e)=>e.target.value?.length >= 10 ? !ageYear ? '' : ageYear <= 125 ? ageYear : (setTitleDatavalue("Years should not be more then 125"),
                                    setOpen(true),e.target.value='',setAgeYear(0),setAgeMonth(0),setAgeDay(0)) : ''}
                                  className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                />
                              )}
                              name="dobInEpoch"
                              control={control}
                              rules={{ required: true }}
                            />
                            {errors.dobInEpoch &&
                              errors.dobInEpoch.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-sm pt-3"
                                >
                                  Date of Birth is required
                                </p>
                              )}
                          </div>
                        </div>
                      </div>
                    ) : (newDateSelected ? (

                      <div className="relative col-span-6 h-10  sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <div className="grid grid-cols-6 gap-6">
                          <div className="col-span-6 sm:col-span-6"  >
                            <label
                              htmlFor="date-of-birth"
                              className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                            >
                              Date of Birth
                              <span className="text-red-700">*</span>
                            </label>

                            <Controller
                              render={({ field }) => (
                                <input
                                  {...field}
                                  type="date"
                                  name="dobInEpoch"
                                  value={dateValue}
                                  //id="dobInEpoch"
                                  id="dateEnd"
                                  disabled={disabled}

                                  max={new Date().toISOString().split("T")[0]}
                                  onChange={(e) => {
                                    // CalculateDOB(e.target.value),
                                    getAge(e.target.value),
                                      setGeneralDetails({
                                        ...generalDetails,
                                        dob: e.target.value,
                                        dobInEpoch: moment(
                                          e.target.value
                                        ).unix(),

                                      }),
                                      setNewDateSelected(false)

                                    // field.value = { dateValue }
                                  }}
                                  // 
                                  onBlur={(e)=>e.target.value?.length >= 10 ? !ageYear ? '' : ageYear <= 125 ? ageYear : (setTitleDatavalue("Years should not be more then 125"),
                                  setOpen(true),e.target.value='',setAgeYear(0),setAgeMonth(0),setAgeDay(0)) : ''}
                                  className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                />
                              )}
                              name="dobInEpoch"
                              control={control}
                              rules={{ required: dateValue ? false : true }}
                            />
                            {errors.dateValue &&
                              errors.dateValue.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-sm pt-3"
                                >
                                  Date of Birth is required
                                </p>
                              )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="relative col-span-6 h-10  sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <div className="grid grid-cols-6 gap-6">
                          <div className="col-span-6 sm:col-span-6"  >
                            <label
                              htmlFor="date-of-birth"
                              className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                            >
                              Date of Birth
                              <span className="text-red-700">*</span>
                            </label>

                            <Controller
                              render={({ field }) => (
                                <input
                                  {...field}
                                  type="date"
                                  name="dobInEpoch"
                                  //value={dateValue}
                                  //id="dobInEpoch"
                                  required
                                  id="dateEnd"
                                  disabled={disabled}

                                  max={new Date().toISOString().split("T")[0]}
                                  onChange={(e) => {
                                    getAge(e.target.value),
                                      setGeneralDetails({
                                        ...generalDetails,
                                        dob: e.target.value,
                                        dobInEpoch: moment(
                                          e.target.value
                                        ).unix(),

                                      });

                                    //  field.value = { dateValue }
                                  }}
                                  onBlur={(e)=>e.target.value?.length >= 10 ? !ageYear ? '' : ageYear <= 125 ? ageYear : (setTitleDatavalue("Years should not be more then 125"),
                                    setOpen(true),e.target.value='',setAgeYear(0),setAgeMonth(0),setAgeDay(0)) : ''}
                                  //  
                                  className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                />
                              )}
                              name="dobInEpoch"
                              control={control}
                              rules={{ required: dateValue ? false : true }}
                            />
                            {errors.dateValue &&
                              errors.dateValue.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-sm pt-3"
                                >
                                  Date of Birth is required
                                </p>
                              )}
                          </div>
                        </div>
                      </div>
                    )
                    )}
                    {babyField ? (
                      <div className="relative col-span-6 h-10  sm:col-span-3 px-3 py-2 shadow-sm focus-within:ring-indigo-600">
                        <div className="grid grid-cols-3 gap-6"  >
                          {/* age */}
                          <div className="flex -ml-3">
                            <div className="col-span-6 sm:col-span-6 w-28">
                              <label
                                htmlFor="age"
                                className="absolute -top-1 pt-1 ml-2 inline-block bg-white  text-xs font-medium text-gray-900"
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
                                    placeholder="Age in Years"
                                    disabled={disabled}
                                    id="age"
                                    className="block w-24 placeholder:text-xs border-gray-300 h-10 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                    onChange={(e: any) => {
                                      (e.target.value <= 125) ? (
                                        calculateDOBByYear(e)) : (setTitleDatavalue("Years should not be more then 125"),
                                          setOpen(true))
                                    }}
                                    value={!ageYear ? '' : ageYear}
                                  />

                                )}

                                name="age"
                                control={control}
                                rules={{ required: false }}
                              />
                              <div className="fade age-stats">

                              </div>
                              {errors.age && errors.age.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-sm pt-3"
                                >
                                  Year is required
                                </p>
                              )}
                            </div>
                            <div className="col-span-6 sm:col-span-6 w-30">
                              <label
                                htmlFor="age"
                                className="absolute -top-1 ml-6 pt-1  inline-block bg-white  text-xs font-medium text-gray-900"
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
                                      maxLength={2}
                                      placeholder="Age in Months"
                                      disabled={disabled}
                                      // onChange={(e) => calculateDOBByMonth(e)}
                                      onChange={(e: any) => {
                                        e.target.value <= 36 ? (
                                          calculateDOBByMonth(e)) : (setTitleDatavalue("Months should not be more then 36"),
                                            setOpen(true))
                                      }}
                                      id="age"
                                      className="block placeholder:text-xs w-24 ml-4 border-gray-300 h-10 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                      // value={
                                      //   ageYear > 3
                                      //     ? 0
                                      //     : ageMonth >= 3 && ageYear < 3
                                      //       ? ageMonth + " months"
                                      //       : 0
                                      // }
                                      value={ageMonth}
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
                                  className="text-red-500 text-sm pt-3"
                                >
                                  Month is required
                                </p>
                              )}
                            </div>
                            <div className="col-span-6 sm:col-span-6 w-24">
                              <label
                                htmlFor="age"
                                className="absolute -top-1 ml-6 pt-1  inline-block bg-white  text-xs font-medium text-gray-900"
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
                                      maxLength={2}
                                      placeholder="Age in Days"
                                      disabled={disabled}
                                      // onChange={(e) => calculateDOBByDay(e)}
                                      // disabled
                                      // onChange={(e) => calculateDOBByDay(e)}
                                      onChange={(e: any) => {
                                        e.target.value <= 90 ? (
                                          calculateDOBByMonth(e)) : (setTitleDatavalue("Days should not be more then 90"),
                                            setOpen(true))
                                      }}
                                      id="age"
                                      className="block placeholder:text-xs w-24 ml-4 h-10 border-gray-300 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                      // value={
                                      //   ageYear > 3
                                      //     ? 0
                                      //     : ageMonth >= 3 && ageYear < 3
                                      //       ? ageDay - ageMonth * 30 + " days"
                                      //       : ageDay > 0 && ageYear < 3
                                      //         ? ageDay + "days"
                                      //         : 0
                                      // }
                                      value={ageDay}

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
                                  className="text-red-500 text-sm pt-3"
                                >
                                  Day is required
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : isThreeYearsOlder ?
                      <div className="relative col-span-6 h-10  sm:col-span-3 px-3 py-2 shadow-sm focus-within:ring-indigo-600">
                        <div className="grid grid-cols-3 gap-6">
                          {/* age */}
                          <div className="flex -ml-3">
                            <div className="col-span-6 sm:col-span-6 w-28"  >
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
                                    disabled={disabled}
                                    id="age"
                                    onChange={(e: any) => {
                                      (e.target.value) <= 125 ? (setAgeYear(e.target.value),
                                        calculateDOBByYear(e)) : (setTitleDatavalue("Years should not be more then 125"),
                                          setOpen(true))
                                    }}

                                    className="block w-28 placeholder:text-xs border-gray-300 h-10 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                    // value={
                                    //   ageYear >= 3 ? ageYear : 0
                                    // }
                                    value={!ageYear ? '' : ageYear}
                                  // onBlur={!ageYear ? '' : ageYear <= 125 ? ageYear : (setTitleDatavalue("Years should not be more then 125"),
                                  //   setOpen(true))}
                                  // value={!ageYear ? '' : ageYear}
                                  />
                                )}
                                name="age"
                                control={control}
                                rules={{ required: false }}
                              />
                              {errors.age && errors.age.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-sm pt-3"
                                >
                                  Year is required
                                </p>
                              )}
                            </div>
                            <div className="col-span-6 sm:col-span-6 w-30">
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
                                      disabled={disabled}
                                      maxLength={2}
                                      // onChange={(e: any) => {
                                      //   setAgeMonth(e.target.value),
                                      //     calculateDOBByMonth(e);
                                      // }}
                                      onChange={(e: any) => {
                                        e.target.value <= 36 ? (setAgeMonth(e.target.value),
                                          calculateDOBByMonth(e)) : (setTitleDatavalue("Months should not be more then 36"),
                                            setOpen(true))
                                      }}
                                      id="age"
                                      className="block w-24 placeholder:text-xs ml-2 border-gray-300 h-10 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                      // value={
                                      //   ageYear > 3
                                      //     ? ageMonth
                                      //     : ageMonth >= 3 && ageYear < 3
                                      //       ? ageMonth 
                                      //       : 0
                                      // }
                                      value={!ageMonth ? '' : ageMonth}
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
                                  className="text-red-500 text-sm pt-3"
                                >
                                  Month is required
                                </p>
                              )}
                            </div>
                            <div className="col-span-6 sm:col-span-6 w-24">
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
                                      disabled={disabled}
                                      name="age"
                                      maxLength={2}
                                      placeholder="Age in Days"
                                      // onChange={(e: any) => {
                                      //   setAgeDay(e.target.value),
                                      //     calculateDOBByDay(e);
                                      // }}
                                      onChange={(e: any) => {
                                        e.target.value <= 90 ? (setAgeDay(e.target.value),
                                          calculateDOBByMonth(e)) : (setTitleDatavalue("Days should not be more then 90"),
                                            setOpen(true))
                                      }}
                                      id="age"
                                      className="block w-24 placeholder:text-xs ml-2 h-10 border-gray-300 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                      // value={
                                      //   ageYear > 3
                                      //     ? 0
                                      //     : ageMonth >= 3 && ageYear < 3
                                      //       ? ageDay - ageMonth * 30 
                                      //       : ageDay > 0 && ageYear < 3
                                      //         ? ageDay 
                                      //         : 0
                                      // }
                                      value={!ageDay ? '' : ageDay}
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
                                  className="text-red-500 text-sm pt-3"
                                >
                                  Day is required
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div> :
                      <div className="relative col-span-6 h-10  sm:col-span-3 px-3 py-2 shadow-sm focus-within:ring-indigo-600">
                        <div className="grid grid-cols-3 gap-6" >
                          {/* age */}
                          <div className="flex -ml-3">
                            <div className="col-span-6 sm:col-span-6 w-28"   >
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
                                    disabled={disabled}
                                    id="age"
                                    onChange={(e: any) => {
                                      e.target.value <= 125 ? (setAgeYear(e.target.value),
                                        calculateDOBByYear(e)) : (setTitleDatavalue("Years should not be more then 125"),
                                          setOpen(true))
                                    }}
                                    className="block mb-6 w-24 border-gray-300 h-10 rounded-md p-0 text-gray-900 placeholder:text-xs placeholder-gray-500 focus:ring-0 sm:text-sm"
                                    // value={
                                    //   ageYear >= 3 ? ageYear + " years" : 0
                                    // }
                                    // value={!ageYear ?'':ageYear <= 125?ageYear:(setTitleDatavalue("Years should not be more then 125"),
                                    // setOpen(true))}
                                    // value={!ageYear ? '' : ageYear}
                                    value={!ageYear ? '' : ageYear}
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
                                  className="text-red-500 text-sm pt-3"
                                >
                                  Year is required
                                </p>
                              )}
                            </div>
                            <div className="col-span-6 sm:col-span-6 w-30">
                              <label
                                htmlFor="age"
                                className="absolute pt-1 -top-1 ml-4  inline-block bg-white px-1 text-xs font-medium text-gray-900"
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
                                      disabled={disabled}
                                      maxLength={2}
                                      placeholder="Age in Months"
                                      // onChange={(e: any) => {
                                      //   setAgeMonth(e.target.value),
                                      //     calculateDOBByMonth(e);
                                      // }}

                                      onChange={(e: any) => {
                                        e.target.value <= 36 ? (setAgeMonth(e.target.value),
                                          calculateDOBByMonth(e)) : (setTitleDatavalue("Months should not be more then 36"),
                                            setOpen(true))
                                      }}
                                      id="age"
                                      className="block  w-24 ml-2 border-gray-300 h-10 rounded-md p-0 text-gray-900 placeholder:text-xs placeholder-gray-500 focus:ring-0 sm:text-sm"
                                      // value={
                                      //   ageYear > 3
                                      //     ? 0
                                      //     : ageMonth >= 3 && ageYear < 3
                                      //       ? ageMonth + " months"
                                      //       : 0
                                      // }
                                      value={!ageMonth ? '' : ageMonth}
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
                                  className="text-red-500 text-sm pt-3"
                                >
                                  Month is required
                                </p>
                              )}
                            </div>
                            <div className="col-span-6 sm:col-span-6 w-24">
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
                                      disabled={disabled}
                                      maxLength={2}
                                      placeholder="Age in Days"
                                      // onChange={(e: any) => {
                                      //   setAgeDay(e.target.value),
                                      //     calculateDOBByDay(e);
                                      // }}
                                      onChange={(e: any) => {
                                        e.target.value <= 90 ? (setAgeDay(e.target.value),
                                          calculateDOBByDay(e)) : (setTitleDatavalue("Days should not be more then 90"),
                                            setOpen(true))
                                      }}
                                      id="age"
                                      className="block w-24 ml-2 h-10 placeholder:text-xs border-gray-300 rounded-md p-0 text-gray-900 placeholder-text-xs placeholder-gray-500 focus:ring-0 sm:text-sm"
                                      // value={
                                      //   ageYear > 3
                                      //     ? 0
                                      //     : ageMonth >= 3 && ageYear < 3
                                      //       ? ageDay - ageMonth * 30 + " days"
                                      //       : ageDay > 0 && ageYear < 3
                                      //         ? ageDay + "days"
                                      //         : 0
                                      // }
                                      value={!ageDay ? '' : ageDay}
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
                                  className="text-red-500 text-sm pt-3"
                                >
                                  Day is required
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    }
                    <div className="relative col-span-6 h-10  sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                                className="block w-full border-0 p-0 text-gray-500 placeholder-gray-500 focus:ring-0 sm:text-sm"
                              >
                                <option hidden>Select Language</option>
                                <option value="English">English</option>
                                <option value="Hindi">Hindi</option>
                                <option value="Telugu">Telugu</option>
                              </select>
                            )}
                            name="preferredLanguage"
                            control={control}
                            rules={{ required: false }}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="relative col-span-6 h-10  sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                            pattern="^[0-9]+$"
                            name="mobileNumber"
                            disabled={disabled}
                            id="mobileNumber"
                            className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                            placeholder="Mobile Number"
                            value={
                              router?.query?.userPhoneNumber
                                ? router?.query?.userPhoneNumber
                                : schemaData?.appUserInfo?.mobileNumber
                            }
                          />
                        )}
                        name="mobileNumber"
                        control={control}
                        rules={{ required: false }}
                      />
                      {errors.mobileNumber &&
                        errors.mobileNumber.type === "required" && (
                          <p role="alert" className="text-red-500 text-sm pt-3">
                            Mobile Number is required
                          </p>
                        )}
                    </div>
                    <div className="relative h-10  rounded-md border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                            className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                            onChange={(e) => {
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
                    </div>
                    {babyField ? (
                      <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <label
                          htmlFor="email-address"
                          className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                        >
                          Email address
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
                              placeholder="Email"
                              className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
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
                          rules={{ required: false }}
                        />
                      </div>
                    ) : (
                      <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                              disabled={disabled}
                              id="email-address"
                              autoComplete="email"
                              placeholder="Email"
                              className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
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
                        {errors.emailId &&
                          errors.emailId.type === "required" && (
                            <p
                              role="alert"
                              className="text-red-500 text-sm pt-3"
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
          <div className="bg-white px-4 shadow sm:rounded-lg sm:p-6">
            <div className="md:grid md:grid-cols-3 md:gap-6">
              <div className="md:col-span-1 lg:-mt-6">
                <h3 className="text-lg font-medium leading-6 text-gray-900">
                  IDENTIFICATION DETAILS
                </h3>
              </div>
              <div className="mt-5 space-y-6 md:col-span-3 md:mt-0">
                <div className="mt-5 md:col-span-1 md:mt-0">
                  <div className="grid grid-cols-9 gap-x-20 gap-y-6">
                    <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                            className="block w-full border-0 p-0 text-gray-500 text-sm placeholder-gray-500 focus:ring-0 sm:text-sm"
                          >
                            <option hidden>SELECT</option>
                            <option value="No ID Proof Available">
                              No ID Proof Available
                            </option>
                            <option value="Aadhar Number">Aadhar Number</option>
                            <option value="Driving License">
                              Driving License
                            </option>
                            <option value="Pan Card">Pan Card</option>
                            <option value="Passport">Passport</option>
                            <option value="Ration Card">Ration Card</option>
                            <option value="Voter ID">Voter ID</option>
                          </select>
                        )}
                        name="addressProof"
                        control={control}
                        rules={{ required: true }}
                      />
                      {errors.addressProof &&
                        errors.addressProof.type === "required" && (
                          <p role="alert" className="text-red-500 text-sm pt-3">
                            Address Proof is required
                          </p>
                        )}
                    </div>
                    <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                      <label
                        htmlFor="mobileNumber"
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
                            placeholder="Identification Number"
                            onChangeCapture={(e) => addressCheck(e)}
                            autoComplete="IdentificationNumber"
                            className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          />
                        )}
                        name="IdentificationNumber"
                        control={control}
                        rules={{ required: false }}
                      />
                      {addressValue == "Aadhar Number" ? (
                        <div>
                          <div className="text-slate-400 text-sm text-right">
                            {aadharProofValidation}
                          </div>
                          <div
                            className={
                              aadharValidationMessage == "Valid Aadhar Number"
                                ? "text-green-600 text-sm text"
                                : "text-red-400 text-sm text"
                            }
                          >
                            {aadharValidationMessage}
                          </div>
                        </div>
                      ) : null}
                      {addressValue == "Driving License" ? (
                        <div>
                          <div className="pt-3 text-slate-400 text-sm text-right">
                            {drivingLicense}
                          </div>
                          <div
                            className={
                              dLValidationMessage ==
                                "Valid Driving Licence Formate"
                                ? "text-green-600 text-sm text"
                                : "text-red-400 text-sm text"
                            }
                          >
                            {dLValidationMessage}
                          </div>
                        </div>
                      ) : null}
                      {addressValue == "Pan Card" ? (
                        <div>
                          <div className="pt-3 text-slate-400 text-sm text-right">
                            {panCardValidation}
                          </div>
                          <div
                            className={
                              panCardValidationMessage ==
                                "Valid Pan Card Formate"
                                ? "text-green-600 text-sm text"
                                : "text-red-400 text-sm text"
                            }
                          >
                            {panCardValidationMessage}
                          </div>
                        </div>
                      ) : null}
                      {addressValue == "Passport" ? (
                        <div>
                          <div className="pt-3 text-slate-400 text-sm text-right">
                            {passportValidation}
                          </div>
                          <div
                            className={
                              passportValidationMessage ==
                                "Valid Passport Format"
                                ? "text-green-600 text-sm text"
                                : "text-red-400 text-sm text"
                            }
                          >
                            {passportValidationMessage}
                          </div>
                        </div>
                      ) : null}
                      {addressValue == "Ration Card" ? (
                        <div>
                          <div className="pt-3 text-slate-400 text-sm text-right">
                            {rationCardValidation}
                          </div>
                          <div
                            className={
                              rationCardMessage == "Valid Ration Card Format"
                                ? "text-green-600 text-sm text"
                                : "text-red-400 text-sm text"
                            }
                          >
                            {rationCardMessage}
                          </div>
                        </div>
                      ) : null}
                      {addressValue == "Voter ID" ? (
                        <div>
                          <div className="pt-3 text-slate-400 text-sm text-right">
                            {voterIdValidation}
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-white px-4 shadow sm:rounded-lg sm:p-6">
            <div className="md:grid md:grid-cols-3 md:gap-6">
              <div className="md:col-span-1 lg:-mt-6">
                <h3 className="text-lg font-medium leading-6 text-gray-900 pt-2">
                  TYPE OF CUSTOMER
                </h3>
              </div>
              <div className="space-y-6 md:col-span-3 md:mt-0 -mb-6">
                <div className="mb-2 md:col-span-1 md:mt-0">
                  <div className="grid grid-cols-9 gap-x-20 gap-y-6">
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
                      {console.log(isCustomerDomestic, 'isCustomerDomestic')}
                      {errors.domestic &&
                        errors.domestic.type === "required" && (
                          <p role="alert" className="text-red-500 text-sm pt-3">
                            Type of Customer is required
                          </p>
                        )}
                      <label htmlFor="domestic" className="ml-4 block text-sm font-medium text-gray-700">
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
                          <p role="alert" className="text-red-500 text-sm pt-3">
                            Type of Customer is required
                          </p>
                        )}
                      <label htmlFor="internationalCustomer" className="ml-4 block text-sm font-medium text-gray-700">
                        International/NRI
                      </label>
                    </div>
                    <div className="flex items-center">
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
                            className="h-3 ml-10 w-3"
                          />
                        )}
                        name="mlc"
                        control={control}
                        rules={{ required: false }}
                      />
                      <label
                        htmlFor="mlc"
                        className="ml-2 left-2 inline-block bg-white px-1 text-sm font-medium text-gray-900"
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
                            className="h-3 w-3"
                          />
                        )}
                        name="vip"
                        control={control}
                        rules={{ required: false }}
                      />
                      <label
                        htmlFor="vip"
                        className="ml-2 left-2 inline-block bg-white px-1 text-sm font-medium text-gray-900"
                      >
                        VIP
                      </label>
                    </div>
                  </div>
                  {isCustomerInternational ?
                    <>
                      <div className="mt-6 space-y-6 md:col-span-3 ">
                        <div className="mt-6 ml-4 md:col-span-1 ">
                          <div className="grid grid-cols-9 gap-x-20 gap-y-6">
                            <div className="flex items-center">


                            </div>
                            <div className="flex items-center">


                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="mt-4 space-y-6 md:col-span-3 ">
                        <div className="mt-4 md:col-span-1 ">
                          <div className="grid grid-cols-9 gap-x-20 gap-y-6">
                            <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                              <label
                                htmlFor="passportNumber"
                                className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                              >
                                Passport Number<span className="text-red-700">*</span>
                              </label>
                              <Controller
                                render={({ field }) => (
                                  <input
                                    {...field}
                                    id="passportNumber"
                                    type="text"
                                    name="passportNumber"
                                    autoComplete="passportNumber"
                                    value={field.value}
                                    //pattern="^[a-zA-Z]+$"
                                    placeholder="Passport Number"
                                    className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                  />
                                )}
                                name="passportNumber"
                                control={control}
                                rules={{ required: true }}
                              />
                              {errors.passportNumber &&
                                errors.passportNumber.type === "required" && (
                                  <p
                                    role="alert"
                                    className="text-red-500 text-sm pt-3"
                                  >
                                    Passport Number is required
                                  </p>
                                )}
                            </div>
                            <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                              <label
                                htmlFor="passportExpiryDate"
                                className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                              >
                                Passport Expiry Date<span className="text-red-700">*</span>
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
                                    className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                  />
                                )}
                                name="passportExpiryDate"
                                control={control}
                                rules={{ required: true }}
                              />
                              {errors.passportExpiryDate &&
                                errors.passportExpiryDate.type === "required" && (
                                  <p
                                    role="alert"
                                    className="text-red-500 text-sm pt-3"
                                  >
                                    Passport Expiry Date is required
                                  </p>
                                )}
                            </div>
                            <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                              <label
                                htmlFor="addressAsPerPassportNumber"
                                className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                              >
                                Address as per Passport<span className="text-red-700">*</span>
                              </label>
                              <Controller
                                render={({ field }) => (
                                  <input
                                    {...field}
                                    id="addressAsPerPassportNumber"
                                    type="text"
                                    name="addressAsPerPassportNumber"
                                    //pattern="^[0-9]+$"
                                    autoComplete="addressAsPerPassportNumber"
                                    value={field.value}
                                    placeholder="Address as per Passport"
                                    className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                  />
                                )}
                                name="addressAsPerPassportNumber"
                                control={control}
                                rules={{ required: true }}
                              />
                              {errors.addressAsPerPassportNumber &&
                                errors.addressAsPerPassportNumber.type === "required" && (
                                  <p
                                    role="alert"
                                    className="text-red-500 text-sm pt-3"
                                  >
                                    Address As Per Passport Number is required
                                  </p>
                                )}
                            </div>
                            <div>
                              <div className="">
                                <div className="md:grid md:grid-cols-3 md:gap-6">
                                  <div className="mt-6 space-y-6 md:col-span-3 ">
                                    <div className="md:col-span-1 ">
                                      <div className="grid grid-cols-9 gap-x-20 gap-y-6">
                                        <div className="relative col-span-6 sm:col-span-3 px-3 py-2">
                                          <label
                                            htmlFor="customerTypeDocumentName"
                                            className="absolute top-4 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                          >
                                            Document Name
                                          </label>
                                          <div>
                                            {docsUrlForInternationalCustomerType?.[0]?.url ? (
                                              <div className="flex">
                                                <div className="flex mt-4">
                                                  <PaperClipIcon
                                                    className="flex-shrink-0 h-5 w-5 text-gray-400 mr-1"
                                                    aria-hidden="true"
                                                  />
                                                  <a
                                                    href={
                                                      docsUrlForInternationalCustomerType?.[0]?.url
                                                    }
                                                    target="_blank"
                                                    rel="noreferrer"
                                                  >
                                                    {docsUrlForInternationalCustomerType?.[0]?.name}
                                                  </a>
                                                </div>
                                                <div className="ml-8 mt-1">
                                                  <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    strokeWidth="1.5"
                                                    stroke="currentColor"
                                                    className="mt-3 w-6 h-6 cursor-pointer"
                                                    onClick={() =>
                                                      deleteDocForInternationalCustomerType(docsUrlForInternationalCustomerType)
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
                                        <div className="col-span-6 sm:col-span-3">
                                          {
                                            <label className="mt-1 pl-2 block flex border h-9 justify-center pt-1 cursor-pointer hover:bg-slate-200 w-64 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm">
                                              <svg
                                                className=" h-6"
                                                fill="currentColor"
                                                xmlns="http://www.w3.org/2000/svg"
                                                viewBox="0 0 20 20"
                                              >
                                                <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z" />
                                              </svg>
                                              <span className="pl-2 text-xs">Add Documents for International Customer</span>




                                              <input
                                                type="file"
                                                className="hidden"
                                                onChange={(e) => uploadDocumentsForInternationalCustomerType(e)}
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
                    : null
                  }
                  {isCustomerMlc ?
                    <>
                      <div className="mt-5 space-y-6 md:col-span-3 ">
                        <div className="mt-5 mb-3 md:col-span-1 ">
                          <div className="grid grid-cols-9 gap-x-20 gap-y-6">
                            <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                                    name="accompaniedBy"
                                    autoComplete="accompaniedBy"
                                    pattern="^[a-zA-Z]+$"
                                    value={field.value}
                                    placeholder="Accompanied By"
                                    className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                  />
                                )}
                                name="accompaniedBy"
                                control={control}
                                rules={{ required: false }}
                              />
                            </div>

                            <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                                    name="policeBatchNumber"
                                    //pattern="^[a-zA-Z]+$"
                                    value={field.value}
                                    autoComplete="policeBatchNumber"
                                    placeholder="Police batch number"
                                    className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                  />
                                )}
                                name="policeBatchNumber"
                                control={control}
                                rules={{ required: false }}
                              />
                            </div>
                            <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                                    name="additionalIformation"
                                    //pattern="^[a-zA-Z]+$"
                                    value={field.value}
                                    autoComplete="additionalIformation"
                                    placeholder="Additional Information"
                                    className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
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
                                  <div>
                                    {docsUrlForMlcCustomerType?.[0]?.url ? (
                                      <div className="flex">
                                        <div className="flex mt-4">
                                          <PaperClipIcon
                                            className="flex-shrink-0 h-5 w-5 text-gray-400 mr-1"
                                            aria-hidden="true"
                                          />
                                          <a
                                            href={
                                              docsUrlForMlcCustomerType?.[0]?.url
                                            }
                                            target="_blank"
                                            rel="noreferrer"
                                          >
                                            {docsUrlForMlcCustomerType?.[0]?.name}
                                          </a>
                                        </div>
                                        <div className="ml-8 mt-1">
                                          <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            strokeWidth="1.5"
                                            stroke="currentColor"
                                            className="mt-3 w-6 h-6 cursor-pointer"
                                            onClick={() =>
                                              deleteDocForMlcCustomerType(docsUrlForMlcCustomerType)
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
                                <div className=" col-span-6 sm:col-span-3">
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
                                      <span className="pl-2 pt-1 text-xs">Add Documents for MLC Customer</span>




                                      <input
                                        type="file"
                                        className="hidden"
                                        onChange={(e) => uploadMlcForMlcCustomerType(e)}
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
                    </> : null
                  }
                  {isCustomerVip ?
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
                              <div>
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
                                    <div className="ml-8 mt-1">
                                      <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        strokeWidth="1.5"
                                        stroke="currentColor"
                                        className="mt-3 w-6 h-6 cursor-pointer"
                                        onClick={() =>
                                          deleteDocForVipCustomerType(docsUrlForVipCustomerType)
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
                            <div className=" col-span-6 sm:col-span-3">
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
                                  <span className="pl-2 pt-1 text-xs">Add Documents for VIP Customer</span>




                                  <input
                                    type="file"
                                    className="hidden"
                                    onChange={(e) => uploadMlcForVipCustomerType(e)}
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
                    : null}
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
              <div className="mt-5 space-y-6 md:col-span-3 md:mt-0">
                <div className="mt-5 md:col-span-1 md:mt-0">
                  <div className="grid grid-cols-9 gap-x-20 gap-y-6">
                    <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                            className="block w-full border-0 p-0 text-sm text-gray-500 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          >
                            <option hidden >SELECT</option>
                            <option value="Not applicable">
                              Not applicable
                            </option>
                            <option value="Married">Married</option>
                            <option value="Unmarried">Unmarried</option>
                            <option value="Spouse Expired">
                              Spouse Expired
                            </option>
                            <option value="Divorced">Divorced</option>
                          </select>
                        )}
                        name="MaritalStatus"
                        control={control}
                        rules={{ required: false }}
                      />
                    </div>
                    <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                            className="block w-full border-0 p-0 text-sm text-gray-500 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          >
                            <option hidden >SELECT</option>
                            <option value="Clerical/Shop Owner">
                              Clerical/Shop Owner
                            </option>
                            <option value="Semi Professional">
                              Semi Professional
                            </option>
                            <option value="Skilled Worker">
                              Skilled Worker
                            </option>
                            <option value="Semi-Skilled Worker">
                              Semi-Skilled Worker
                            </option>
                            <option value="Professional (white collar)">
                              Professional (white collar)
                            </option>
                            <option value="Unskilled Worker">
                              Unskilled Worker
                            </option>
                            <option value="Unemployed">Unemployed</option>
                          </select>
                        )}
                        name="occupation"
                        control={control}
                        rules={{ required: false }}
                      />
                    </div>

                    <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                            className="block w-full border-0 p-0 text-sm text-gray-500 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          >
                            <option hidden >SELECT</option>
                            <option value="HIGH">HIGH</option>
                            <option value="MIDDLE">MIDDLE</option>
                            <option value="LOW">LOW</option>
                            <option value="BPL">BPL</option>
                          </select>
                        )}
                        name="incomeGroup"
                        control={control}
                        rules={{ required: false }}
                      />
                    </div>
                    <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                            className="block w-full border-0 p-0 text-sm text-gray-500 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          >
                            <option hidden >SELECT</option>
                            <option value="Graduate/Post Graduate">
                              Graduate/Post Graduate
                            </option>
                            <option value="High School Certificate">
                              High School Certificate
                            </option>
                            <option value="Intermediate or Post high School Diploma">
                              Intermediate or Post high School Diploma
                            </option>
                            <option value="Middle School Certificate">
                              Middle School Certificate
                            </option>
                            <option value="Professional Degree">
                              Professional Degree
                            </option>
                            <option value="Primary School Certificate">
                              Primary School Certificate
                            </option>
                          </select>
                        )}
                        name="education"
                        control={control}
                        rules={{ required: false }}
                      />
                    </div>
                    <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                      <label
                        htmlFor="bloodGroup"
                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      >
                        Blood Group
                      </label>
                      <Controller
                        render={({ field }) => (
                          <select
                            {...field}
                            id="bloodGroup"
                            name="bloodGroup"
                            autoComplete="bloodGroup"
                            className="block w-full border-0 p-0 text-sm text-gray-500 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          >
                            <option hidden >SELECT</option>
                            <option value="Unknown">Unknown</option>
                            <option value="A+">A+</option>
                            <option value="A">A</option>
                            <option value="B+">B+</option>
                            <option value="B">B-</option>
                            <option value="AB+">AB+</option>
                            <option value="AB">AB-</option>
                            <option value="O+">O+</option>
                            <option value="O">O-</option>
                          </select>
                        )}
                        name="bloodGroup"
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
            <div className="md:grid md:grid-cols-3 md:gap-6">
              <div className="md:col-span-1 lg:-mt-6">
                <h3 className="text-lg font-medium leading-6 text-gray-900">
                  RELATIONAL DETAILS
                </h3>
              </div>
              <div className="mt-5 space-y-6 md:col-span-3 md:mt-0">
                <div className="mt-5 md:col-span-1 md:mt-0">
                  <div className="grid grid-cols-9 gap-x-20 gap-y-6">
                    <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                            autoComplete="nextToKinName"
                            pattern="^[a-zA-Z]+$"
                            placeholder="Kin Name"
                            className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          />
                        )}
                        name="nextToKinName"
                        control={control}
                        rules={{ required: false }}
                      />
                    </div>
                    <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                            name="nextToKinRelation"
                            pattern="^[a-zA-Z]+$"
                            autoComplete="nextToKinRelation"
                            placeholder="Kin Relation"
                            className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          />
                        )}
                        name="nextToKinRelation"
                        control={control}
                        rules={{ required: false }}
                      />
                    </div>
                    <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                            name="nextToKinPhoneNo"
                            pattern="^[0-9]+$"
                            autoComplete="nextToKinPhoneNo"
                            placeholder="Kin Phone No"
                            className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          />
                        )}
                        name="nextToKinPhoneNo"
                        control={control}
                        rules={{ required: false }}
                      />
                    </div>
                    <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                            name="nextToKinAddress"
                            autoComplete="nextToKinAddress"
                            placeholder="Kin Address"
                            className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          />
                        )}
                        name="nextToKinAddress"
                        control={control}
                        rules={{ required: false }}
                      />
                    </div>
                    <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                            placeholder="Mother's Maiden Name"
                            // pattern="^[a-zA-Z]+$"
                            className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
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
            <div className="md:grid md:grid-cols-3 md:gap-6">
              <div className="md:col-span-1 lg:-mt-6">
                <h3 className="text-lg font-medium leading-6 text-gray-900">
                  PRESENT ADDRESS DETAILS
                </h3>
              </div>
              <div className="mt-5 space-y-6 md:col-span-3 md:mt-0">
                <div className="mt-5 md:col-span-1 md:mt-0">
                  <div className="grid grid-cols-9 gap-x-20 gap-y-6">
                    <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                            type="text"
                            name="location"
                            autoComplete="location"
                            placeholder="Location"
                            className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          />
                        )}
                        name="location"
                        control={control}
                        rules={{ required: false }}
                      />
                      {/* {errors.location &&
                        errors.location.type === "required" && (
                          <p role="alert" className="pt-2 text-red-500">
                            Location is required
                          </p>
                        )} */}
                    </div>
                    <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                        value={selectedAddress?.pincode?.toString()}
                      >

                        <Combobox.Input
                          id="pincode"
                          name="pincode"
                          required
                          type="text"
                          maxLength={6}
                          placeholder="pincode"
                          onChange={(e: any) => getAddressByPincode(e)}
                          pattern="^(\s*[0-9]+\s*)+$"
                          className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                        />
                        <Combobox.Options className="overflow-y-auto h-80">
                          {locationData?.map((item: any, idx: any) => (
                            <Combobox.Option
                              key={idx}
                              value={item}
                              className={({ active }) =>
                                classNames(
                                  "relative cursor-default select-none py-2 pl-3 pr-9 bg-white rounded-md z-50",
                                  active
                                    ? "bg-indigo-600 text-white"
                                    : "text-gray-900"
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
                    <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                          className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                        />
                        <Combobox.Options className="overflow-y-auto h-80">
                          {locationData?.map((item: any, idx: any) => (
                            <Combobox.Option
                              key={idx}
                              value={item}
                              className={({ active }) =>
                                classNames(
                                  "relative cursor-default select-none py-2 pl-3 pr-9 bg-white rounded-md z-50",
                                  active
                                    ? "bg-indigo-600 text-white"
                                    : "text-gray-900"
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

                      {/* <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            onChange={(e: any) => {
                              onSelectedArea(e)
                              getAddressByArea(e);
                            }}
                            value={selectedArea?.localityName || field?.value}
                            // {...setSearchArea(
                            //   selectedAddress?.localityName || field?.value
                            // )}
                            id="area"
                            type="text"
                            name="area"
                            autoComplete="area"
                            placeholder="area"
                            className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          />
                        )}
                        name="area"
                        control={control}
                        rules={{ required: false }}
                      /> */}
                    </div>
                    <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                            autoComplete="city"
                            placeholder="city"
                            className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          />
                        )}
                        name="city"
                        control={control}
                        rules={{ required: false }}
                      />
                      {errors.city && errors.city.type === "required" && (
                        <p role="alert" className="text-red-500 text-sm pt-3">
                          City/Village is required
                        </p>
                      )}
                    </div>
                    <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                            name="state"
                            value={selectedAddress?.state || field?.value}
                            {...setSearchState(
                              selectedAddress?.state || field?.value
                            )}
                            autoComplete="state"
                            placeholder="state"
                            className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          />
                        )}
                        name="state"
                        control={control}
                        rules={{ required: false }}
                      />
                      {errors.state && errors.state.type === "required" && (
                        <p role="alert" className="text-red-500 text-sm pt-3">
                          State/Province is required
                        </p>
                      )}
                    </div>
                    <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                            name="country"
                            value={selectedAddress?.country || field?.value}
                            {...setSearchCountry(
                              selectedAddress?.country || field?.value
                            )}
                            autoComplete="country"
                            placeholder="Country"
                            className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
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
            <div className="md:grid md:grid-cols-3 md:gap-6">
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
                    <div className="grid grid-cols-9 gap-x-20 gap-y-6">
                      <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                                name="location"
                                autoComplete="location"
                                placeholder="Location"
                                className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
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

                                name="location"
                                autoComplete="location"
                                placeholder="Location"
                                className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                              //value={field?.value}
                              />
                            )}
                            name="permanentlocation"
                            control={control}
                            rules={{ required: false }}
                          />
                        )}{" "}
                      </div>
                      {addressChecked ?  <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                            maxLength={6}
                            placeholder="pincode"
                            onChange={(e: any) =>
                              getAddressByPincodePermanentAddress(e)
                            }
                            pattern="^(\s*[0-9]+\s*)+$"
                            className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          />
                          <Combobox.Options className="overflow-y-auto h-80">
                            {locationData?.map((item: any, idx: any) => (
                              <Combobox.Option
                                key={idx}
                                value={item}
                                className={({ active }) =>
                                  classNames(
                                    "relative cursor-default select-none py-2 pl-3 pr-9 bg-white rounded-md z-50",
                                    active
                                      ? "bg-indigo-600 text-white"
                                      : "text-gray-900"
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
                      </div> :  <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                            required
                            type="text"
                            maxLength={6}
                            placeholder="pincode"
                            onChange={(e: any) =>
                              getAddressByPincodePermanentAddress(e)
                            }
                            pattern="^(\s*[0-9]+\s*)+$"
                            className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          />
                          <Combobox.Options className="overflow-y-auto h-80">
                            {locationData?.map((item: any, idx: any) => (
                              <Combobox.Option
                                key={idx}
                                value={item}
                                className={({ active }) =>
                                  classNames(
                                    "relative cursor-default select-none py-2 pl-3 pr-9 bg-white rounded-md z-50",
                                    active
                                      ? "bg-indigo-600 text-white"
                                      : "text-gray-900"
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
                      </div>}
                      {/* <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                            maxLength={6}
                            placeholder="pincode"
                            onChange={(e: any) =>
                              getAddressByPincodePermanentAddress(e)
                            }
                            pattern="^(\s*[0-9]+\s*)+$"
                            className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          />
                          <Combobox.Options className="overflow-y-auto h-80">
                            {locationData?.map((item: any, idx: any) => (
                              <Combobox.Option
                                key={idx}
                                value={item}
                                className={({ active }) =>
                                  classNames(
                                    "relative cursor-default select-none py-2 pl-3 pr-9 bg-white rounded-md z-50",
                                    active
                                      ? "bg-indigo-600 text-white"
                                      : "text-gray-900"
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
                      </div> */}
                      <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                            className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          />
                          <Combobox.Options className="overflow-y-auto h-80">
                            {locationData?.map((item: any, idx: any) => (
                              <Combobox.Option
                                key={idx}
                                value={item}
                                className={({ active }) =>
                                  classNames(
                                    "relative cursor-default select-none py-2 pl-3 pr-9 bg-white rounded-md z-50",
                                    active
                                      ? "bg-indigo-600 text-white"
                                      : "text-gray-900"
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
                      <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                                autoComplete="city"
                                placeholder="City"
                                className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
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
                                autoComplete="city"
                                placeholder="City"
                                className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                              />
                            )}
                            name="parmanentcity"
                            control={control}
                            rules={{ required: false }}
                          />
                        )}
                      </div>
                      <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                                className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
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
                                autoComplete="state"
                                placeholder="State"
                                className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                              />
                            )}
                            name="parmenentstate"
                            control={control}
                            rules={{ required: false }}
                          />
                        )}
                      </div>
                      <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                              className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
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

          <div className="bg-white px-4 py-5 shadow sm:rounded-lg sm:p-6">
            <div className="md:grid md:grid-cols-3 md:gap-6">
              <div className="md:col-span-1 lg:-mt-6">
                <h3 className="text-lg font-medium leading-6 text-gray-900">
                  SPONSOR DETAILS
                </h3>
              </div>
              <div className="mt-5 space-y-6 md:col-span-3 md:mt-0">
                <div className="mt-5 md:col-span-1 md:mt-0">
                  <div className="grid grid-cols-9 gap-x-20 gap-y-6">
                    <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                      <label
                        htmlFor="employerName"
                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      >
                        Employee Sponsor/TPA
                      </label>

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
                          //maxLength={6}
                          placeholder="Sponsor"
                          onChange={(e: any) => filteringSerachForEmployer(e)}
                          className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                        />
                        <Combobox.Options className="overflow-y-auto h-80">
                          {sponsorsList?.map((item: any, idx: any) => (
                            <Combobox.Option
                              key={idx}
                              value={item}
                              className={({ active }) =>
                                classNames(
                                  "relative cursor-default select-none py-2 pl-3 pr-9 bg-white rounded-md z-50",
                                  active
                                    ? "bg-indigo-600 text-white"
                                    : "text-gray-900"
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
                      {clearSponsorDetails ?
                        <p className="text-sm text-secondary-600 hover:text-secondary-900 pt-4 cursor-pointer"
                          onClick={() => RemoveSponsorDetails()}
                        >
                          Clear Sponsor
                        </p>
                        : null
                      }
                    </div>

                    <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                      <label
                        htmlFor="insurance"
                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      >
                        Insurance
                      </label>
                      <Controller
                        render={({ field }) => (
                          <select
                            {...field}
                            id="insurance"
                            name="insurance"
                            autoComplete="insurance"
                            className="block w-full border-0 p-0 text-gray-500 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          >
                            <option hidden>{"Select"}</option>
                            <option value="none">None</option>
                            {insuranceData?.map((list: any, idx: any) => (
                              <option key={idx} value={list.insuranceName}>
                                {list.insuranceName}
                              </option>
                            ))}
                          </select>
                        )}
                        name="insurance"
                        control={control}
                        rules={{ required: false }}
                      />
                    </div>
                    <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                            placeholder="EmployeeId"
                            autoComplete="EmployeeId"
                            className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          />
                        )}
                        name="EmployeeId"
                        control={control}
                        rules={{ required: false }}
                      />
                    </div>
                    <div className="relative col-span-6 sm:col-span-3 px-3 py-2">
                      <label
                        htmlFor="documentName"
                        className="absolute  left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                      >
                        Document Name
                      </label>
                      <div>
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
                            <div className="ml-8 mt-1">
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
                        <label className="mt-1 block flex border h-9 justify-center pt-1 cursor-pointer hover:bg-slate-200 w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm">
                          <svg
                            className=" h-6"
                            fill="currentColor"
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 20 20"
                          >
                            <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z" />
                          </svg>
                          <span className="px-4 text-sm">Add Documents</span>




                          <input
                            type="file"
                            className="hidden"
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

          <div className="bg-white px-4 py-5 shadow sm:rounded-lg sm:p-6">
            <div className="">
              <div className="md:col-span-1 lg:-mt-6">
                <h3 className="text-lg font-medium leading-6 text-gray-900">
                  CONSENT
                  <span className="text-red-700">*</span>
                </h3>
              </div>

              {submitButtonHide || isConsentGiven ?
                <div className="flow-root ">
                  <div className="float-left">
                    <p className=" flex py-2 text-left mt-1 max-w-2xl text-sm text-gray-500">Please sign the Document attached to capture your consent
                      <input
                        className="px-2 mx-2"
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
                  <div className="float-right">
                    <div className="flex mt-4">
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
                    </div>
                  </div>
                </div>
                :
                <div className="flow-root ">
                  <div className="float-left  ">
                    <p className=" flex py-2 text-left mt-1 max-w-2xl text-sm text-gray-500">Please sign the Document attached to capture your consent
                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            className="px-2 mx-2"
                            disabled={disabled}
                            //defaultChecked={disabled}
                            onClick={(e) => submitHide(e)}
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
                          >Check the box for Consent
                          </p>
                        )}
                    </p>
                  </div>

                  <div className="float-right">
                    <div className="flex mt-4">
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
                      >

                      </a>
                      <button
                        onClick={() => setPatientConsentModal(true)}
                        type="button"
                      >
                        Consent Form
                      </button>
                    </div>
                  </div>
                </div>
              }

            </div>
          </div>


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

            <button

              className=
              // {
              //   submitButtonHide && !router?.query?.prismUHId
              //   ? "ml-3 mb-8 inline-flex justify-center rounded-md border border-transparent bg-gray-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
              //   : 
              "ml-3 mb-8 inline-flex justify-center rounded-md border border-transparent bg-indigo-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"


            // }
            // disabled={submitButtonHide && !router?.query?.prismUHId}
            >
              Submit
            </button>
          </div>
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
