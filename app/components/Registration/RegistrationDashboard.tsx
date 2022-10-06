import { useEffect, useState } from "react";
import { nanoid, customAlphabet } from "nanoid";
import blobService from "../../services/blob.service";
import { MedexOrderStatus } from "../../models/MedexOrder";
import MedexDocuments from "../../utilities/documents";
import { useRef, useCallback } from "react";
import Webcam from "react-webcam";
import { useForm, Controller } from "react-hook-form";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import { useRouter } from "next/router";
import { title } from "process";
import { sendData } from "../Home/SearchCommandPalette";
import { quartersToYears } from "date-fns";
import { PaperClipIcon } from "@heroicons/react/outline";
import Loader from "../Billing/Loader";
import moment from "moment";
import { dateNewr,dateNewc } from "../Billing/ReUsableFunctions";

const RegistrationDashboard = ({ apiSchemaData, setApiSchemaData }: any) => {
  const router = useRouter();
  const {
    handleSubmit,
    control,
    getValues,
    reset,
    formState: { errors },
  } = useForm();

  // const [phnNumber] = useState(router.query?.phnNumber);
  const [loading, setLoading] = useState(false);
  const [employeeDocuments, setEmployeeDocuments] = useState({});
  const [blobUrl, setBlobUrl] = useState({});
  const [passUrlForMedex, setPassUrlForMedex] = useState(
    apiSchemaData?.discountInfo?.documentsForDiscount
  );
  const [hideParmanentAddress, setHideParmanentAddress] = useState<any>(false);
  const [docsUrl, setDocsUrl] = useState([]);
  const [sponsorsList, setSponsorsList] = useState([]);
  const [prismUHID, setPrismUHID] = useState<any>("");
  const [editStatus] = useState(router.query?.editStatus);
  const [isViewMode, setIsViewMode] = useState(false);
  const [paymentPreference, setPayamentPreference] = useState<any>(null);
  const [prismPreference, setPrsimPreference] = useState<any>(null);
  const [schemaData,setSchemaData]=useState<any>({})
  const [userGender,setGender]=useState('')
  const [isCaptureEnable, setCaptureEnable] = useState<boolean>(false);
  const [usersData, setUsersData] = useState([]);

  // const [patientDetails, setPatientDetails] = useState([]);

  //const [phnNumber, setPhnNumber] = useState<any>();
  const webcamRef = useRef<Webcam>(null);

console.log(schemaData, "welcome")  

  const postApiCallForRegistration = async(schemaPassing:any)=>{
    if (prismPreference && prismPreference?.preferenceInfo?.isRequired && router?.query?.userPhoneNumber) {
      await iamService.pushPatientToPrism(schemaPassing);
    }

    await iamService.addUser(schemaPassing);
  }

  const convertEpochToDob=(epochValue:number)=>{  
    return moment.unix(epochValue).format("DD/MM/YYYY")
  }

  console.log('rendern')

  function onSubmit(e:any) {


    const personalInfo= {
      relationType: e.relationType,
      relativeName: e.relativeName,
      mothersName: e.mothersName,
      religion: e.religion,
      caste: "",
      maritalStatus: e.MaritalStatus,
      occupation: e.occupation,
      education:  e.education
    }
   
    const identificationDetails= {
      aadharNumber: e?.addressProof === "Aadhar Number" ? e.IdentificationNumber : " ",
     addressProof: e?.addressProof,
     addressProofNumber: e.IdentificationNumber,
    }
    const employerInfo={
      employerName: e.employerName,
      employeeId: e.EmployeeId,
      employerId: "",
      documents: docsUrl,
    }
   
    const temporaryAddress= {
      address: e.location + " " + e.area + " " + e.city + " " + e.state + " " + e.country + " " + e.pincode,
      location: e.location,
      area: e.area,
      city: e.city,
      state: e.state,
      country: e.country,
      pincode: e.pincode,
    }
   
   
    const generalDetails:any={
    title: e.title,
    mobileNumber: phnNumber,
    altMobileNumber: e.altMobileNumber,
    firstName: e.firstName,
    lastName: e.lastName,
    middleName: e.middleName,
    age: e.age,
    dobInEpoch: e.dobInEpoch,
    gender: e.gender,
    dob: e.dob,
    bloodGroup: e.bloodGroup,
    citizenship: "",
    incomeGroup: e.incomeGroup,
    isCurrentAddressPermanent: true,
    communication: {
      emailId: e.emailId,
    },
    dp: url,}
    const  permanentAddress= {
      address: e.permanentlocation + " " + e.parmanentarea + " " + e.parmanentcity + " " + e.parmenentstate + " " + e.permanentCountry + " " + e.permanentPincode,
      location: e.permanentlocation,
      area: e.parmanentarea,
      city: e.parmanentcity,
      state: e.parmenentstate,
      country: e.permanentCountry,
      pincode: e.permanentPincode,
    }
   
 
   
    // const registrationInfo={
    //   registrationFeeStatus: 'PENDING_PAYMENT',
    //   registrationFeeRequired: true,
    //   registrationFee: 5000
    // }

  const schemaPassing:any  = {
    uhid: prismUHID,
    appUserDisplayId: prismUHID,
    appUserInfo: {
      ...generalDetails,
      personalInfo:personalInfo,
      identificationDetails:identificationDetails,
      temporaryAddress:temporaryAddress,
      permanentAddress:permanentAddress,
  },
  employerInfo: employerInfo,
  registrationInfo: {
        registrationFeeStatus: paymentPreference?.preferenceInfo
          ?.isRegistrationFeeRequired
          ? "PENDING_PAYMENT"
          : "NOT_REQUIRED",
        registrationFeeRequired: true,
        registrationFee: paymentPreference?.preferenceInfo
          ?.isRegistrationFeeRequired
          ? paymentPreference?.preferenceInfo?.registrationFee
          : 0,
      },
}

if(schemaData?.appId){
  schemaPassing["appId"] =schemaData?.appId
  schemaPassing["appUserId"] = schemaData?.appUserId
}

setSchemaData(schemaPassing)
    const values = getValues();
    postApiCallForRegistration(schemaPassing)
    console.log(schemaPassing, `111111`);
  }
console.log()
 
  function addressHide() {
    setHideParmanentAddress(!hideParmanentAddress);
    //console.log(setHideParmanentAddress,"ji");
  }
  //console.log(phnNumber, "phnNumber")
  const phnNumber = router.query?.userPhoneNumber;
  // const [personalInfo, setPersonalInfo] = useState<any>({
  //   relationType: "",
  //   relativeName: "",
  //   mothersName: "",
  //   religion: "",
  //   caste: "",
  //   maritalStatus: "",
  //   occupation: "",
  //   education: "",
  // });

  // const [identificationDetails, setIdentificationDetails] = useState<any>({
  //   aadharNumber: "",
  //   addressProof: "",
  //   addressProofNumber: "",
  // });

  // const [temporaryAddress, setTemporaryAddress] = useState<any>({
  //   address: "",
  //   location: "",
  //   area: "",
  //   city: "",
  //   state: "",
  //   country: "",
  //   pincode: "",
  // });

  // const [permanentAddress, setPermanentAddress] = useState<any>({
  //   address: "",
  //   location: "",
  //   area: "",
  //   city: "",
  //   state: "",
  //   country: "",
  //   pincode: "",
  // });

  const [generalDetails, setGeneralDetails] = useState<any>({
    title: "",
    mobileNumber: phnNumber,
    altMobileNumber: "",
    firstName: "",
    lastName: "",
    middleName: "",
    age: "",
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

  const videoConstraints = {
    width: 3000,
    height: 1000,
    facingMode: "user",
  };

  const nanoIdFun = customAlphabet("0123456789ABCDEGHIJKLMNOQRSTUVWYZ", 12);

  const genders = ["male", "female", "other"];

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
    console.log(result, `blobyrll`);
    setBlobUrl(result.data.data.blobUrl);

    let passUrlToMedex: any = {
      name: result?.data?.data?.extraInfo?.fileOriginalName,
      url: result?.data?.data?.blobUrl,
    };
    employerInfo?.documents.push(passUrlToMedex);
    // setEmployerInfo(employerInfo);
    console.log(passUrlToMedex, "passUrlToMedex");

    setPassUrlForMedex(passUrlToMedex);
    setDocsUrl(passUrlToMedex);

    let tempSchemaData={...schemaData}
    employerInfo.documents=passUrlToMedex
    tempSchemaData.employerInfo=employerInfo
    setSchemaData(tempSchemaData)

    // setApiSchemaData(apiSchemaData);
    setLoading(false);
  };



  const [url, setUrl] = useState<string | null>(null);
  const capture = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) {
      setUrl(imageSrc);
      generalDetails.dp = imageSrc;
    }

    console.log(imageSrc, "image url");
  }, [webcamRef]);

  const recapture = () => {
    generalDetails.dp = "";
    setUrl(null);
    capture();
  };

  const deleteDoc = (uploadedFile: any) => {
    // let newBlobUrl = employerInfo.documents?.filter(
    //   (value: any) => value.url !== uploadedFile.url
    // );
    // console.log(newBlobUrl,uploadedFile, `uploadedFile`);
    // employerInfo.documents = newBlobUrl;
   let tempSchemaData={...schemaData}
  //  if(newBlobUrl?.length){
  //    tempSchemaData.employerInfo.documents=newBlobUrl
  //  }else{
  //   tempSchemaData.employerInfo.documents={}
  //  }
employerInfo.documents=[]
setEmployerInfo(employerInfo)
   tempSchemaData.employerInfo=employerInfo
    setSchemaData(tempSchemaData)
    //  setEmployerInfo(employerInfo)
    //setDocsUrl([]);
  };
  console.log('redn')
  // useEffect(()=> {
  //   getRegisteredData()
  // },[])
  //console.log(new Date(1636309800*1000), "1636309800jdcbsjdhcbjds")

  useEffect(() => {
    (async () => {
      const sponsors = await iamService.getCorporates();
      setSponsorsList(sponsors?.data?.employers);

      const prismPreference = await iamService.getPreferenceByPreferenceType(
        PREFERENCE_TYPES.USER_PRISM_INTEGRATION
      );

      console.log(prismPreference,"prism data ")
      setPrsimPreference(prismPreference);

      const phoneNumber = await iamService.searchUserByPhoneNumber(
        PREFERENCE_TYPES.BILLING
      );
      setUsersData(phoneNumber);

      const paymentPreference = await iamService.getPreferenceByPreferenceType(
        PREFERENCE_TYPES.USER_REGISTRATION_FEE
      );
      setPayamentPreference(paymentPreference);

      console.log({
        sponsors: sponsors?.data?.employers,
        prismPreference,
        paymentPreference,
      });

      if (router.query?.prismUHId) {
        getDetailsByUhid(router.query?.prismUHId);
        
       
      } else {
        generateUHID(prismPreference);
      }
      //searchingHandler(phoneNumber);
      // getFormData();
    })();
  }, [router.query?.prismUHId]);


  const getDetailsByUhid = async (uhid: any) => {
    const patient = await iamService.getUserByUHID(uhid);
    setPrismUHID(uhid);
    setSchemaData(patient)
    console.log("get patient detaiuls by uhid", uhid, patient);
    getRegisteredData(patient)
  };

  let generateUHID: any = async (prismPreference: any) => {
    const nanoId = nanoIdFun();
    const uhid = prismPreference?.preferenceInfo?.prefix + nanoId;
    const patient = await iamService.getUserByUHID(uhid);

    //console.log("get patient detaiuls by uhid", uhid, patient);

    if (!patient) {
      setPrismUHID(uhid);
      return;
    }
    return generateUHID();
  };

  // const phnNumber:any = async(event:any) =>{
  //   if (event.target.value.length === 10) {
  //     const users = await iamService.searchUserByPhoneNumber(
  //       event.target.value
  //     )
  //     alert("phnNumber")
  //   console.log(users, "phnNumber")
  //   }
  //   return phnNumber();
  // }
  // const searchingHandler = async (event: any) => {
  //   console.log(event.target.value,'serached value')
  //   if (event?.target?.value.length === 10) {
  //     const users = await iamService.searchUserByPhoneNumber(
  //       event.target.value
  //     );
  //     console.log("userssssssdata", users);
  //     alert("hi");
  //      const prismUhid = await iamService.GetPrismID(event.target.value);
  //   }
  // };
  async function savePatient() {
    // console.log({ generalDetails });
    // console.log({ personalInfo });
    // console.log({ identificationDetails });
    // console.log({ temporaryAddress });
    // console.log({ permanentAddress });
    // console.log({ employerInfo });

    // const appUserInfo = {
    //   ...generalDetails,
    //   personalInfo,
    //   identificationDetails,
    //   temporaryAddress,
    //   permanentAddress,
    // }


    // const body = {
    //   uhid: prismUHID,
    //   appUserDisplayId: prismUHID,
    //   appUserInfo,
    //   employerInfo,
    //   registrationInfo: {
    //     registrationFeeStatus: paymentPreference?.preferenceInfo
    //       ?.isRegistrationFeeRequired
    //       ? "PENDING_PAYMENT"
    //       : "NOT_REQUIRED",
    //     registrationFeeRequired: true,
    //     registrationFee: paymentPreference?.preferenceInfo
    //       ?.isRegistrationFeeRequired
    //       ? paymentPreference?.preferenceInfo?.registrationFee
    //       : 0,
    //   },
    // };

   // console.log("bodyyy", body);

    // if (prismPreference && prismPreference?.preferenceInfo?.isRequired) {
    //   await iamService.pushPatientToPrism(body);
    // }

    //  await iamService.addUser(body);
  }

  var dateValue:any;

   const getRegisteredData = async(patient:any) => {
    setLoading(false);
    const schemaData=patient

     if(router?.query?.prismUHId){
      let tempSchemaData={...schemaData}
      let epochInDob=convertEpochToDob(schemaData?.appUserInfo?.dobInEpoch)
      tempSchemaData.appUserInfo.dob=epochInDob
      console.log(tempSchemaData,"temp schema data")
      setSchemaData(tempSchemaData)
      setUrl(schemaData?.appUserInfo?.dp)
      setGender(schemaData?.appUserInfo?.gender)
       reset({
        title:
        editStatus === "true"
        ? schemaData?.appUserInfo?.title
        :null,
        firstName:
        editStatus === "true"
        ? schemaData?.appUserInfo?.firstName
        :null,
        middleName:
        editStatus === "true"
        ? schemaData?.appUserInfo?.middleName
        :null,
        lastName:
        editStatus === "true"
        ? schemaData?.appUserInfo?.lastName
        :null,
        gender:
        editStatus === "true"
        ? schemaData?.appUserInfo?.gender
        :null,
        // dobInEpoch:
        // editStatus === "true"
        // ? convertEpochToDob(schemaData?.appUserInfo?.dobInEpoch)
        // :null,
        dobInEpoch:
        editStatus === "true"
        ? schemaData.appUserInfo.dobInEpoch
        :null,
        age:
        editStatus === "true"
        ? schemaData?.appUserInfo?.age
        :null,
        mobileNumber:
        editStatus === "true"
        ? schemaData?.appUserInfo?.mobileNumber
        :null,
        altMobileNumber:
        editStatus === "true"
        ? schemaData?.appUserInfo?.altMobileNumber
        :null,
        emailId:
        editStatus === "true"
        ? schemaData?.appUserInfo?.communication?.emailId
        :null,
        bloodGroup:
        editStatus === "true"
        ? schemaData?.appUserInfo?.bloodGroup
        :null,
        // dob:
        // editStatus === "true"
        // ? schemaData?.appUserInfo?.dob
        // :null,
        dob:
        editStatus === "true"
        ? schemaData?.appUserInfo?.dob
        :null,
        incomeGroup:
        editStatus === "true"
        ? schemaData?.appUserInfo?.incomeGroup
        :null,
        relationType:
        editStatus === "true"
        ? schemaData?.appUserInfo?.personalInfo?.relationType
        :null,
        relativeName:
        editStatus === "true"
        ? schemaData?.appUserInfo?.personalInfo?.relativeName
        :null,
        mothersName:
        editStatus === "true"
        ? schemaData?.appUserInfo?.personalInfo?.mothersName
        :null,
        religion:
        editStatus === "true"
        ? schemaData?.appUserInfo?.personalInfo?.religion
        :null,
        caste:
        editStatus === "true"
        ? schemaData?.appUserInfo?.personalInfo?.caste
        :null,
        MaritalStatus:
        editStatus === "true"
        ? schemaData?.appUserInfo?.personalInfo?.maritalStatus
        :null,
        occupation:
        editStatus === "true"
        ? schemaData?.appUserInfo?.personalInfo?.occupation
        :null,
        education:
        editStatus === "true"
        ? schemaData?.appUserInfo?.personalInfo?.education
        :null,
        addressProof:
        editStatus === "true"
        ? schemaData?.appUserInfo?.identificationDetails?.addressProof
        :null,
        aadharNumber:
        editStatus === "true"
        ? schemaData?.appUserInfo?.identificationDetails?.aadharNumber
        :null,
        IdentificationNumber:
        editStatus === "true"
        ? schemaData?.appUserInfo?.identificationDetails?.addressProofNumber
        :null,
        area:
        editStatus === "true"
        ? schemaData?.appUserInfo?.temporaryAddress?.area
        :null,
        location:
        editStatus === "true"
        ? schemaData?.appUserInfo?.temporaryAddress?.location
        :null,
        city:
        editStatus === "true"
        ? schemaData?.appUserInfo?.temporaryAddress?.city
        :null,
        state:
        editStatus === "true"
        ? schemaData?.appUserInfo?.temporaryAddress?.state
        :null,
        country:
        editStatus === "true"
        ? schemaData?.appUserInfo?.temporaryAddress?.country
        :null,
        pincode:
        editStatus === "true"
        ? schemaData?.appUserInfo?.temporaryAddress?.pincode
        :null,
        parmanentarea:
        editStatus === "true"
        ? schemaData?.appUserInfo?.permanentAddress?.area
        :null,
        permanentlocation:
        editStatus === "true"
        ? schemaData?.appUserInfo?.permanentAddress.location
        :null,
        parmanentcity:
        editStatus === "true"
        ? schemaData?.appUserInfo?.permanentAddress?.city
        :null,
        parmenentstate:
        editStatus === "true"
        ? schemaData?.appUserInfo?.permanentAddress?.state
        :null,
        permanentCountry:
        editStatus === "true"
        ? schemaData?.appUserInfo?.permanentAddress?.country
        :null,
        permanentPincode:
        editStatus === "true"
        ? schemaData?.appUserInfo?.permanentAddress?.pincode
        :null,
        employerName:
        editStatus === "true"
        ? schemaData?.employerInfo?.employerName
        :null,
        EmployeeId:
        editStatus === "true"
        ? schemaData?.employerInfo?.employeeId
        :null,
        employerId:
        editStatus === "true"
        ? schemaData?.employerInfo?.employerId
        :null,
        DocumentName:editStatus === "true"
        ? schemaData?.employerInfo?.documents?.name
        :null,
        DocumentUrl:editStatus === "true"
        ? schemaData?.employerInfo?.documents?.url
        :null,
        documents:
        editStatus === "true"
        ? schemaData?.employerInfo?.documents
        :null,
        // dp:
        // editStatus === "true"
        // ? schemaData?.appUserInfo?.dp
        // :null,
      });   
    }
   }
   var toSet=false;
   if(editStatus === "true"&&toSet==false){
     //alert("date in human form")
     dateValue=dateNewc(
      moment(schemaData?.appUserInfo?.dobInEpoch * 1000).unix()
    );
   }
   else{
    //alert("date in epoch form")
     dateValue=dateNewr(
      moment(generalDetails?.dobInEpoch * 1000).unix()
    );
   }


// console.log(schemaData,"schema data")

  return (
    <>
      <div className="flex flex-col h-screen">
        <div>
          <h1 className="p-6 text-2xl text-cyan-600">
            New Patient Registration
          </h1>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="bg-white px-4 py-5 shadow sm:rounded-lg sm:p-6">
            <div className="md:grid md:grid-cols-3 md:gap-6">
              <div className="md:col-span-1">
                <h3 className="text-lg font-medium leading-6 text-gray-900">
                  GENERAL DETAILS
                </h3>
              </div>
              <div className="mt-5 space-y-6 md:col-span-2 md:mt-0">
                <div className="rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                  <label
                    htmlFor="uhid"
                    className="block text-xs font-medium text-blue-500"
                  >
                    Prism UHID
                  </label>
                  <input
                    type="text"
                    name="uhid"
                    id="uhid"
                    className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm opacity-60 "
                    placeholder="Prism UHID"
                    value={prismUHID}
                    disabled
                  />
                </div>
                <div className="col-span-2  sm:col-span-6 lg:col-span-2">
                  <label
                    htmlFor="title"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Title<span className="text-red-700">*</span>
                  </label>
                  <Controller
                    render={({ field }) => (
                      <select
                        {...field}
                        id="title"
                        // autoComplete="title"
                        //checked= {title === schemaData?.appUserInfo?.title}
                        className="mt-1 block w-full rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                        onChange={(e:any) => {
                          setGeneralDetails({
                            ...generalDetails,
                            title: e.target.value,
                          });
                          field.onChange(e.target.value);
                        }}
                      >
                        <option>Select</option>
                        <option value="Mr.">Mr.</option>
                        <option value="Ms.">Ms.</option>
                        <option value="Mrs.">Mrs.</option>
                        <option value="Dr.">Dr.</option>
                        <option value="Master">Master</option>
                        <option value="Baby">Baby</option>
                      </select>
                    )}
                    name="title"
                    control={control}
                    rules={{ required: true }}
                  />
                  {errors.title && errors.title.type === "required" && (
                    <p role="alert" className="text-red-500">
                      Title is required
                    </p>
                  )}
                </div>
                <div className="relative rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                        id="firstName"
                        className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                        // onChange={(e) => field.onChange((ee:any) => {
                        //   return {...generalDetails, firstName: ee.target.value}
                        // })}
                        onChange={(e) => {
                          setGeneralDetails({
                            ...generalDetails,
                            firstName: e.target.value,
                          });
                          field.onChange(e.target.value);
                        }}
                        // value={field.value}
                        placeholder="First Name"
                      />
                    )}
                    name="firstName"
                    control={control}
                    rules={{ required: true }}
                  />
                  {errors.firstName && errors.firstName.type === "required" && (
                    <p role="alert" className="text-red-500">
                      First Name is required
                    </p>
                  )}
                </div>
                <div className="relative rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                        id="middleName"
                        onChange={(e) => {
                          setGeneralDetails({
                            ...generalDetails,
                            middleName: e.target.value,
                          });
                          field.onChange(e.target.value);
                        }}
                        className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                        placeholder="Middle Name"
                        value={field?.value}
                        //value={generalDetails?.middleName}
                      />
                    )}
                    name="middleName"
                    control={control}
                    rules={{ required: false }}
                  />
                </div>
                <div className="relative rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                        name="lastName"
                        id="lastName"
                        className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                        // onChange={(e) => {
                        //   setGeneralDetails({
                        //     ...generalDetails,
                        //     lastName: e.target.value,
                        //   });
                        //   field.onChange(e.target.value);
                        // }}
                        placeholder="Last Name"
                        // value={field?.value}
                      />
                    )}
                    name="lastName"
                    control={control}
                    rules={{ required: true }}
                  />
                  {errors.lastName && errors.lastName.type === "required" && (
                    <p role="alert" className="text-red-500">
                      Last Name is required
                    </p>
                  )}
                </div>
                <div>
                  <label className="text-xl font-medium text-gray-900">
                    Gender<span className="text-red-700">*</span>
                  </label>
                  <Controller
                    render={({ field }) => (
                      <fieldset className="mt-4">
                        <div className="space-y-4 sm:flex sm:items-center sm:space-y-0 sm:space-x-10">
                          {genders.map((gender) => (
                            <div key={gender} className="flex items-center">
                              <input
                                {...field}
                                id={gender}
                                //name="notification-method"
                                type="radio"
                                radioGroup="a"
                                // defaultChecked={gender === schemaData?.appUserInfo?.gender}
                                checked={gender === userGender }
                                className="h-4 w-4 border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                onChange={(e:any) => {
                                  setGeneralDetails({
                                    ...generalDetails,
                                    gender: e.target.value,
                                  });    
                                  setGender(e.target.value) 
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
                    rules={{ required: true }}
                  />
                  {(generalDetails?.gender === null ||
                    generalDetails?.gender === "" ||
                    generalDetails?.gender === undefined) &&
                    errors.gender &&
                    errors.gender.type === "required" && (
                      <p role="alert" className="text-red-500">
                        Gender is required
                      </p>
                    )}
                </div>

                <div className="mt-5 md:col-span-2 md:mt-0">
                  <div className="grid grid-cols-6 gap-6">
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="date-of-birth"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Date of Birth<span className="text-red-700">*</span>
                      </label>
                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            type="date"
                            name="dobInEpoch"
                            id="dobInEpoch"
                            onChange={(e) => {
                              setGeneralDetails({
                                ...generalDetails,
                                dob: (e.target.value),
                                dobInEpoch: moment(e.target.value).unix(),
                              });
                              field.onChange(moment(e.target.value).unix());
                            }}
                            // {...console.log(
                            //   moment(generalDetails?.dobInEpoch * 1000).unix(),
                            // )}
                           
                            //value={moment(generalDetails?.dobInEpoch).unix()}
                            // value={dateNewr(
                            //   moment(generalDetails?.dobInEpoch * 1000).unix()
                            // )}
                            value={dateValue}
                            {...console.log(dateValue,"tyu")}
                           
                            //autoComplete="date-of-birth"
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                          />
                        )}
                        name="dobInEpoch"
                        control={control}
                        rules={{ required: true }}
                      />
                      {errors.dobInEpoch &&
                        errors.dobInEpoch.type === "required" && (
                          <p role="alert" className="text-red-500">
                            Date of Birth is required
                          </p>
                        )}
                    </div>

                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="age"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Age<span className="text-red-700">*</span>
                      </label>
                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            type="text"
                            name="age"
                            id="age"
                            autoComplete="age"
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                            onChange={(e) => {
                              setGeneralDetails({
                                ...generalDetails,
                                age: e.target.value,
                              });
                              field.onChange(e.target.value);
                            }}
                            // value={field?.value}
                          />
                        )}
                        name="age"
                        control={control}
                        rules={{ required: true }}
                      />
                      {errors.age && errors.age.type === "required" && (
                        <p role="alert" className="text-red-500">
                          Age is required
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                <div className="mt-5 md:col-span-2 md:mt-0">
                  <div className="grid grid-cols-6 gap-6">
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="mobileNumber"
                        className="block text-sm font-medium text-gray-700"
                      >
                        10 Digit Mobile Number
                        <span className="text-red-700">*</span>
                      </label> 
                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            type="text"
                            name="mobileNumber"
                            disabled
                            maxLength={10}
                            id="mobileNumber"
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                            // onChange={(e) => {
                            //   setGeneralDetails({
                            //     ...generalDetails,
                            //     mobileNumber: e.target.value,
                            //   });
                            //   field.onChange(e.target.value);
                            // }}
                            value={router?.query?.userPhoneNumber ?router?.query?.userPhoneNumber:schemaData?.appUserInfo?.mobileNumber }
                          />
                        )}
                        name="mobileNumber"
                        control={control}
                        rules={{ required: false }}
                      />
                      {errors.mobileNumber &&
                        errors.mobileNumber.type === "required" && (
                          <p role="alert" className="text-red-500">
                            Mobile Number is required
                          </p>
                        )}
                    </div>

                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="mobileNumber"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Alternate Mobile Number
                      </label>
                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            type="text"
                            name="mobileNumber"
                            id="mobileNumber"
                            maxLength={10}
                            autoComplete="mobileNumber"
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                            onChange={(e) => {
                              setGeneralDetails({
                                ...generalDetails,
                                altMobileNumber: e.target.value,
                              });
                              field.onChange(e.target.value);
                            }}
                            // value={field?.value}
                          />
                        )}
                        name="altMobileNumber"
                        control={control}
                        rules={{ required: false }}
                      />
                    </div>
                  </div>
                </div>
                <div className="mt-5 md:col-span-2 md:mt-0">
                  <div className="grid grid-cols-8 gap-6">
                    <div className="col-span-6 sm:col-span-4">
                      <label
                        htmlFor="email-address"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Email address
                      </label>
                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            type="email"
                            name="email-address"
                            id="email-address"
                            autoComplete="email"
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                            onChange={(e) => {
                              setGeneralDetails({
                                ...generalDetails,
                                communication: { emailId: e.target.value },
                              });
                              field.onChange(e.target.value);
                            }}
                            // value={field?.value}
                          />
                        )}
                        name="emailId"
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
              <div className="mt-5 md:col-span-2 md:mt-0">
                <div className="grid grid-cols-6 gap-6"></div>
              </div>
            </div>
          </div>

          <div className="bg-white px-4 py-5 shadow sm:rounded-lg sm:p-6">
            <div className="md:grid md:grid-cols-3 md:gap-6">
              <div className="md:col-span-1">
                <h3 className="text-lg font-medium leading-6 text-gray-900">
                  IDENTIFICATION DETAILS
                </h3>
              </div>
              <div className="mt-5 space-y-6 md:col-span-2 md:mt-0">
                <div className="mt-5 md:col-span-2 md:mt-0">
                  <div className="grid grid-cols-6 gap-6">
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="addressProof"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Address Proof<span className="text-red-700">*</span>
                      </label>
                      <Controller
                        render={({ field }) => (
                          <select
                            {...field}
                            id="AddressProof"
                            name="AddressProof"
                            autoComplete="AddressProof"
                            placeholder="Address Proof"
                            className="mt-1 block w-full rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                            // onChange={(e) => {
                            //   setIdentificationDetails({
                            //     ...identificationDetails,
                            //     addressProof: e.target.value,
                            //   });
                            //   field.onChange(e.target.value);
                            // }}
                            // value={field?.value}
                          >
                            <option>SELECT</option>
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
                            <option value="Social Security">
                              Social Security
                            </option>
                            <option value="Voter ID">Voter ID</option>
                          </select>
                        )}
                        name="addressProof"
                        control={control}
                        rules={{ required: true }}
                      />
                      {errors.addressProof &&
                        errors.addressProof.type === "required" && (
                          <p role="alert" className="text-red-500">
                            Address Proof is required
                          </p>
                        )}
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="mobileNumber"
                        className="block text-sm font-medium text-gray-700"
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
                            autoComplete="IdentificationNumber"
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                            // onChange={(e) => {
                            //   setIdentificationDetails({
                            //     ...identificationDetails,
                            //     addressProofNumber: e.target.value,
                            //   });
                            //   field.onChange(e.target.value);
                            // }}
                            //value={identificationDetails?.addressProofNumber}
                            // value={field?.value}
                          />
                        )}
                        name="IdentificationNumber"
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
              <div className="md:col-span-1">
                <h3 className="text-lg font-medium leading-6 text-gray-900">
                  PERSONAL DETAILS
                </h3>
              </div>
              <div className="mt-5 space-y-6 md:col-span-1 md:mt-0">
                <div className="mt-5 md:col-span-1 md:mt-0">
                  <div className="grid grid-cols-9 gap-20">
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="MaritalStatus"
                        className="block text-sm font-medium text-gray-700"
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
                            className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                            // onChange={(e) => {
                            //   setPersonalInfo({
                            //     ...personalInfo,
                            //     maritalStatus: e.target.value,
                            //   });
                            //   field.onChange(e.target.value);
                            // }}
                            //value={personalInfo?.maritalStatus}
                            // value={field?.value}
                          >
                            <option>SELECT</option>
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
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="occupation"
                        className="block text-sm font-medium text-gray-700"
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
                            className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                            // onChange={(e) => {
                            //   setPersonalInfo({
                            //     ...personalInfo,
                            //     occupation: e.target.value,
                            //   });
                            //   field.onChange(e.target.value);
                            // }}
                            //value={personalInfo?.occupation}
                            // value={field?.value}
                          >
                            <option>SELECT</option>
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
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="religion"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Religion
                      </label>
                      <Controller
                        render={({ field }) => (
                          <select
                            {...field}
                            id="religion"
                            name="religion"
                            autoComplete="religion"
                            className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                            // onChange={(e) => {
                            //   setPersonalInfo({
                            //     ...personalInfo,
                            //     religion: e.target.value,
                            //   });
                            //   field.onChange(e.target.value);
                            // }}
                            // value={personalInfo?.religion}
                            // value={field?.value}
                          >
                            <option>SELECT</option>
                            <option value="Hindu">Hindu</option>
                            <option value="Muslim">Muslim</option>
                            <option value="Christian">Christian</option>
                            <option value="Sikh">Sikh</option>
                            <option value="Jain">Jain</option>
                            <option value="Zoroastrian">Zoroastrian</option>
                            <option value="Judah">Judah</option>
                          </select>
                        )}
                        name="religion"
                        control={control}
                        rules={{ required: false }}
                      />
                    </div>

                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="incomeGroup"
                        className="block text-sm font-medium text-gray-700"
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
                            className="mt-1 block  w-56  rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                            // onChange={(e) => {
                            //   setPersonalInfo({
                            //     ...personalInfo,
                            //     incomeGroup: e.target.value,
                            //   });
                            //   field.onChange(e.target.value);
                            // }}
                            // value={generalDetails?.incomeGroup}
                            // value={field?.value}
                          >
                            <option>SELECT</option>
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
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="education"
                        className="block text-sm font-medium text-gray-700"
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
                            className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                            // onChange={(e) => {
                            //   setPersonalInfo({
                            //     ...personalInfo,
                            //     education: e.target.value,
                            //   });
                            //   field.onChange(e.target.value);
                            // }}
                            // value={personalInfo?.education}
                            // value={field?.value}
                          >
                            <option>SELECT</option>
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
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="bloodGroup"
                        className="block text-sm font-medium text-gray-700"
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
                            className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                            // onChange={(e) => {
                            //   setPersonalInfo({
                            //     ...personalInfo,
                            //     bloodGroup: e.target.value,
                            //   });
                            //   field.onChange(e.target.value);
                            // }}
                            // value={generalDetails?.bloodGroup}
                            // value={field?.value}
                          >
                            <option>SELECT</option>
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
              <div className="md:col-span-1">
                <h3 className="text-lg font-medium leading-6 text-gray-900">
                  RELATIONAL DETAILS
                </h3>
              </div>
              <div className="mt-5 space-y-6 md:col-span-1 md:mt-0">
                <div className="mt-5 md:col-span-1 md:mt-0">
                  <div className="grid grid-cols-12 gap-20">
                    <div className="col-span-6 sm:col-span-3 ">
                      <label
                        htmlFor="relationType"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Relationship
                      </label>
                      <Controller
                        render={({ field }) => (
                          <select
                            {...field}
                            id="relationType"
                            name="relationType"
                            autoComplete="relationType"
                            className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                            // onChange={(e) => {
                            //   setPersonalInfo({
                            //     ...personalInfo,
                            //     relationType: e.target.value,
                            //   });
                            //   field.onChange(e.target.value);
                            // }}
                            // value={personalInfo?.relationType}
                            // value={field?.value}
                          >
                            <option>SELECT</option>
                            <option value="S/O">S/O</option>
                            <option value="D/O">D/O</option>
                            <option value="W/O">W/O</option>
                            <option value="H/O">H/O</option>
                          </select>
                        )}
                        name="relationType"
                        control={control}
                        rules={{ required: false }}
                      />
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="relativeName"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Relative Name
                      </label>
                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            id="relativeName"
                            name="relativeName"
                            autoComplete="relativeName"
                            className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                            // onChange={(e) => {
                            //   setPersonalInfo({
                            //     ...personalInfo,
                            //     relativeName: e.target.value,
                            //   });
                            //   field.onChange(e.target.value);
                            // }}
                            //value={personalInfo?.relativeName}
                            // value={field?.value}
                          />
                        )}
                        name="relativeName"
                        control={control}
                        rules={{ required: false }}
                      />
                    </div>
                    <div className="col-span-6 sm:col-span-6">
                      <label
                        htmlFor="mothersName"
                        className="block text-sm font-medium text-gray-700 flex"
                      >
                        Mother's Maiden Name
                      </label>
                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            id="mothersName"
                            name="mothersName"
                            autoComplete="mothersName"
                            className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                            // onChange={(e) => {
                            //   setPersonalInfo({
                            //     ...personalInfo,
                            //     mothersName: e.target.value,
                            //   });
                            //   field.onChange(e.target.value);
                            // }}
                            // value={personalInfo?.mothersName}
                            // value={field?.value}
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
              <div className="md:col-span-1">
                <h3 className="text-lg font-medium leading-6 text-gray-900">
                  PRESENT ADDRESS DETAILS
                </h3>
              </div>
              <div className="mt-5 space-y-6 md:col-span-1 md:mt-0">
                <div className="mt-5 md:col-span-1 md:mt-0">
                  <div className="grid grid-cols-9 gap-20">
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="location"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Location<span className="text-red-700">*</span>
                      </label>
                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            id="location"
                            name="location"
                            autoComplete="location"
                            className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                            // onChange={(e) => {
                            //   setTemporaryAddress({
                            //     ...temporaryAddress,
                            //     location: e.target.value,
                            //   });
                            //   field.onChange(e.target.value);
                            // }}
                            // value={field?.value}
                          />
                        )}
                        name="location"
                        control={control}
                        rules={{ required: true }}
                      />
                      {errors.location && errors.location.type === "required" && (
                        <p role="alert" className="text-red-500">
                          Location is required
                        </p>
                      )}
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="area"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Area
                      </label>
                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            id="area"
                            name="area"
                            autoComplete="area"
                            className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                            // onChange={(e) => {
                            //   setTemporaryAddress({
                            //     ...temporaryAddress,
                            //     area: e.target.value,
                            //   });
                            //   field.onChange(e.target.value);
                            // }}
                            // value={temporaryAddress?.area}
                            // value={field?.value}
                          />
                        )}
                        name="area"
                        control={control}
                        rules={{ required: false }}
                      />
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="city"
                        className="block text-sm font-medium text-gray-700"
                      >
                        City/Village<span className="text-red-700">*</span>
                      </label>
                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            id="city"
                            name="city"
                            autoComplete="city"
                            className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                            // onChange={(e) => {
                            //   setTemporaryAddress({
                            //     ...temporaryAddress,
                            //     city: e.target.value,
                            //   });
                            //   field.onChange(e.target.value);
                            // }}
                            // value={field?.value}
                          />
                        )}
                        name="city"
                        control={control}
                        rules={{ required: true }}
                      />
                      {errors.city && errors.city.type === "required" && (
                        <p role="alert" className="text-red-500">
                          City/Village is required
                        </p>
                      )}
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="State"
                        className="block text-sm font-medium text-gray-700"
                      >
                        State/Province<span className="text-red-700">*</span>
                      </label>
                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            id="state"
                            name="state"
                            autoComplete="state"
                            className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                            // onChange={(e) => {
                            //   setTemporaryAddress({
                            //     ...temporaryAddress,
                            //     state: e.target.value,
                            //   });
                            //   field.onChange(e.target.value);
                            // }}
                            value={field?.value}
                          />
                        )}
                        name="state"
                        control={control}
                        rules={{ required: true }}
                      />
                      {errors.state && errors.state.type === "required" && (
                        <p role="alert" className="text-red-500">
                          State/Province is required
                        </p>
                      )}
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="country"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Country
                      </label>
                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            id="country"
                            name="country"
                            autoComplete="country"
                            className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                            // onChange={(e) => {
                            //   setTemporaryAddress({
                            //     ...temporaryAddress,
                            //     country: e.target.value,
                            //   });
                            //   field.onChange(e.target.value);
                            // }}
                            // value={field?.value}
                          />
                        )}
                        name="country"
                        control={control}
                        rules={{ required: false }}
                      />
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="pincode"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Pin code
                      </label>
                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            id="pincode"
                            name="pincode"
                            autoComplete="pincode"
                            className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                            // onChange={(e) => {
                            //   setTemporaryAddress({
                            //     ...temporaryAddress,
                            //     pincode: e.target.value,
                            //   });
                            //   field.onChange(e.target.value);
                            // }}
                            // value={temporaryAddress?.pincode}
                            // value={field?.value}
                          />
                        )}
                        name="pincode"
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
              <div className="md:col-span-1">
                <h3 className="text-lg font-medium leading-6 text-gray-900">
                  PERMANENT ADDRESS DETAILS
                </h3>
              </div>
              <div className="mt-5 space-y-6 md:col-span-1 md:mt-0">
                <div>
                  <span className="text-xs text-gray-500">
                    SAME AS PRESENT ADDRESS -{" "}
                  </span>
                  <input onClick={() => addressHide()} type="checkbox" />
                </div>
                <div className="mt-5 md:col-span-1 md:mt-0">
                  {hideParmanentAddress ? null : (
                    <div className="grid grid-cols-9 gap-20">
                      <div className="col-span-6 sm:col-span-3">
                        <label
                          htmlFor="location"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Location
                        </label>
                        <Controller
                          render={({ field }) => (
                            <input
                              {...field}
                              id="location"
                              name="location"
                              autoComplete="location"
                              className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                              // onChange={(e) => {
                              //   setPermanentAddress({
                              //     ...permanentAddress,
                              //     location: e.target.value,
                              //   });
                              //   field.onChange(e.target.value);
                              // }}
                              // value={permanentAddress?.location}
                              value={field?.value}
                            />
                          )}
                          name="permanentlocation"
                          control={control}
                          rules={{ required: false }}
                        />
                      </div>
                      <div className="col-span-6 sm:col-span-3">
                        <label
                          htmlFor="area"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Area
                        </label>
                        <Controller
                          render={({ field }) => (
                            <input
                              {...field}
                              id="area"
                              name="area"
                              autoComplete="area"
                              className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                              // onChange={(e) => {
                              //   setPermanentAddress({
                              //     ...permanentAddress,
                              //     area: e.target.value,
                              //   });
                              //   field.onChange(e.target.value);
                              // }}
                              // value={permanentAddress?.area}
                              // value={field?.value}
                            />
                          )}
                          name="parmanentarea"
                          control={control}
                          rules={{ required: false }}
                        />
                      </div>
                      <div className="col-span-6 sm:col-span-3">
                        <label
                          htmlFor="city"
                          className="block text-sm font-medium text-gray-700"
                        >
                          City/Village
                        </label>
                        <Controller
                          render={({ field }) => (
                            <input
                              {...field}
                              id="city"
                              name="city"
                              autoComplete="city"
                              className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                              // onChange={(e) => {
                              //   setPermanentAddress({
                              //     ...permanentAddress,
                              //     city: e.target.value,
                              //   });
                              //   field.onChange(e.target.value);
                              // }}
                              // value={permanentAddress?.city}
                              // value={field?.value}
                            />
                          )}
                          name="parmanentcity"
                          control={control}
                          rules={{ required: false }}
                        />
                      </div>
                      <div className="col-span-6 sm:col-span-3">
                        <label
                          htmlFor="state"
                          className="block text-sm font-medium text-gray-700"
                        >
                          State/Province
                        </label>
                        <Controller
                          render={({ field }) => (
                            <input
                              {...field}
                              id="state"
                              name="state"
                              autoComplete="state"
                              className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                              // onChange={(e) => {
                              //   setPermanentAddress({
                              //     ...permanentAddress,
                              //     state: e.target.value,
                              //   });
                              //   field.onChange(e.target.value);
                              // }}
                              // value={permanentAddress?.state}
                              // value={field?.value}
                            />
                          )}
                          name="parmenentstate"
                          control={control}
                          rules={{ required: false }}
                        />
                      </div>
                      <div className="col-span-6 sm:col-span-3">
                        <label
                          htmlFor="country"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Country
                        </label>
                        <Controller
                          render={({ field }) => (
                            <input
                              {...field}
                              id="country"
                              name="country"
                              autoComplete="country"
                              className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                              // onChange={(e) => {
                              //   setPermanentAddress({
                              //     ...permanentAddress,
                              //     country: e.target.value,
                              //   });
                              //   field.onChange(e.target.value);
                              // }}
                              // value={permanentAddress?.country}
                              // value={field?.value}
                            />
                          )}
                          name="permanentCountry"
                          control={control}
                          rules={{ required: false }}
                        />
                      </div>
                      <div className="col-span-6 sm:col-span-3">
                        <label
                          htmlFor="pincode"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Pin code
                        </label>
                        <Controller
                          render={({ field }) => (
                            <input
                              {...field}
                              id="pincode"
                              name="pincode"
                              autoComplete="pincode"
                              className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                              // onChange={(e) => {
                              //   setPermanentAddress({
                              //     ...permanentAddress,
                              //     pincode: e.target.value,
                              //   });
                              //   field.onChange(e.target.value);
                              // }}
                              // value={permanentAddress?.pincode}
                            />
                          )}
                          name="permanentPincode"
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
              <div className="md:col-span-1">
                <h3 className="text-lg font-medium leading-6 text-gray-900">
                  SPONSOR DETAILS
                </h3>
              </div>
              <div className="mt-5 space-y-6 md:col-span-2 md:mt-0">
                <div className="mt-5 md:col-span-2 md:mt-0">
                  <div className="grid grid-cols-6 gap-6">
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="employerName"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Employee Sponsor
                      </label>
                      <Controller
                        render={({ field }) => (
                          <select
                            {...field}
                            id="employerName"
                            name="employerName"
                            autoComplete="employerName"
                            className="mt-1 block w-full rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                            // onChange={(e) => {
                            //   setEmployerInfo({
                            //     ...employerInfo,
                            //     employerName: e.target.value,
                            //   });
                            //   field.onChange(e.target.value);
                            // }}
                            // value={employerInfo?.employerName}
                            // value={field?.value}
                          >
                            {sponsorsList?.map((list: any) => (
                              <option>{list.employerName}</option>
                            ))}
                          </select>
                        )}
                        name="employerName"
                        control={control}
                        rules={{ required: false }}
                      />
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="EmployeeId"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Employee Id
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
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                            // onChange={(e) => {
                            //   setEmployerInfo({
                            //     ...employerInfo,
                            //     employeeId: e.target.value,
                            //   });
                            //   field.onChange(e.target.value);
                            // }}
                             //value={employerInfo?.employeeId}
                          />
                        )}
                        name="EmployeeId"
                        control={control}
                        rules={{ required: false }}
                      />
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="documentName"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Document Name
                      </label>
                      <div>
                      {schemaData?.employerInfo?.documents?.url ?
                        // schemaData?.employerInfo.documents.map((uploadedFile: any) => (
                            <div className="flex">
                              <div className="flex mt-4">

                              <PaperClipIcon
                                className="flex-shrink-0 h-5 w-5 text-gray-400 mr-1"
                                aria-hidden="true"
                                onClick={() => deleteDoc(schemaData?.employerInfo.documents)}
                              />
                              <a href={schemaData?.employerInfo.documents?.url} target="_blank">
                                {schemaData?.employerInfo.documents?.name}
                              </a>
                              </div>
                              <div className="ml-8 mt-1">
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke-width="1.5"
                                  stroke="currentColor"
                                  className="mt-3 w-6 h-6 cursor-pointer"
                                  onClick={() => deleteDoc(schemaData?.employerInfo.documents)}
                                >
                                  <path
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                    d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                                  />
                                </svg>
                              </div>
                            </div>
                          // ))
                        : null}
                    </div>
                      {/* <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            type="text"
                            name="DocumentName"
                            id="DocumentName"
                            placeholder="Document Name"
                            autoComplete="Document Name"
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                            // onChange={(e) => {
                            //   setEmployerInfo({
                            //     ...employerInfo,
                            //     name: e.target.value,
                            //   });
                            //   field.onChange(e.target.value);
                            // }}
                            // value={employerInfo?.documents.name}
                            // value={field?.value}
                         /> 
                        )}
                        name="DocumentName"
                        control={control}
                        rules={{ required: false }}
                      /> */}

                    </div>
                    {/* <div className="col-span-6 sm:col-span-3">
                    <span className="px-4 text-sm">
                        Add Supporting Documents
                      </span>
                      <input
                     
                        type="file"
                       
                        onChange={(e) => uploadDocuments(e)}
                      />
                    </div> */}


                    <div className="col-span-6 sm:col-span-3 mt-5 ">
                      {
                        !docsUrl?.length ? (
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
                              // defaultFile={blobUrl}
                              onChange={(e) => uploadDocuments(e)}
                            />
                          </label>
                        ) : null

                        // <Controller
                        //   render={({ field }) => (
                        //     <div className="flex-3">
                        //       <div>
                        //         <MedexDocuments
                        //           {...field}
                        //           array={docsUrl}
                        //           nameKey={"documentName"}
                        //           urlKey={"url"}
                        //           onChange={(e: any) => {
                        //             setEmployerInfo({
                        //               ...employerInfo,
                        //               documents: e.target.value,
                        //             });
                        //             field.onChange(e.target.value);
                        //           }}
                        //           value={field?.value}
                        //         />
                        //       </div>

                        //       <div>
                        //         <svg
                        //           xmlns="http://www.w3.org/2000/svg"
                        //           fill="none"
                        //           viewBox="0 0 24 24"
                        //           stroke-width="1.5"
                        //           stroke="currentColor"
                        //           className="mt-3 w-6 h-6 cursor-pointer"
                        //           onClick={deleteDoc}
                        //         >
                        //           <path
                        //             stroke-linecap="round"
                        //             stroke-linejoin="round"
                        //             d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                        //           />
                        //         </svg>
                        //       </div>
                        //     </div>
                        //   )}
                        //   name="uploadedDoc"
                        //   control={control}
                        //   rules={{ required: false }}
                        // />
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
          <div className="bg-white px-4 py-5 sm:rounded-lg sm:p-6">
            <div className="md:grid md:grid-cols-3 md:gap-6">
              <div className="md:col-span-1">
                <h3 className="text-lg font-medium leading-6 text-gray-900">
                  PROFILE
                </h3>
              </div>
              <div className="mt-5 space-y-6 md:col-span-2 md:mt-0">
                <div className="mt-5 md:col-span-2 md:mt-0">
                  <div className="grid grid-cols-3 gap-6">
                    {console.log(docsUrl, "docs url FORi ")}

                    <div>
                      {url === null ? (
                        <Webcam
                          audio={false}
                          width={640}
                          height={1460}
                          ref={webcamRef}
                          className="w-40"
                          screenshotFormat="image/jpeg"
                          // onChange={(e) => {
                          //   setImgUrl({...imgUrl, data: e.target.value})
                          //   field.onChange(e.target.value)
                          // }}
                          //value={field?.value}
                          //videoConstraints={videoConstraints}
                        />
                      ) : (
                        //   )}
                        //   name="data"
                        //   control={control}
                        //   rules={{ required: false }}
                        // />
                        <div>
                          <img src={url} alt="Capture" />
                        </div>
                      )}

                      {url === null ? (
                        <button
                          className="inline-flex items-center w-40 justify-center text-blue-500 rounded-md border border-gray-300 bg-white py-2 px-2 mt-1 text-sm font-medium leading-4 text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                          onClick={capture}
                        >
                          Capture
                        </button>
                      ) : (
                        <button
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

          <div className="bg-white px-4 py-5 sm:rounded-lg sm:p-6 justify-end flex mb-8">
            <button className="rounded-md p-4 mb-8 border border-gray-300 bg-white py-2 px-4 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">
              Cancel
            </button>
            <button
              className="ml-3 inline-flex justify-center rounded-md border border-transparent bg-indigo-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              // onClick={() => onSubmit()}
            >
              Submit
            </button>
          </div>
        </form>
      </div>
    </>
  );
};

export default RegistrationDashboard;