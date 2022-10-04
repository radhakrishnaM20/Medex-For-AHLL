import { useEffect, useState } from "react";
import { nanoid, customAlphabet } from "nanoid"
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



const RegistrationDashboard = ({ apiSchemaData, setApiSchemaData }: any) => {
  const router = useRouter();
  const {
    handleSubmit,
    register,
    control,
    reset,
    formState: { errors },
  } = useForm();

  const onSubmit = (e: any) => {
   alert("hi")
  }
  const [loading, setLoading] = useState(false);
  const [employeeDocuments, setEmployeeDocuments] = useState({});
  const [blobUrl, setBlobUrl] = useState({});
  const [passUrlForMedex, setPassUrlForMedex] = useState(
    apiSchemaData?.discountInfo?.documentsForDiscount
  );
  const [hideParmanentAddress, setHideParmanentAddress] = useState<any>(false);
  const [docsUrl, setDocsUrl] = useState([]);
  const [sponsorsList, setSponsorsList] = useState(null);
  const [prismUHID, setPrismUHID] = useState<any>('');
  const [editStatus] = useState(router.query?.editStatus);
  const [isViewMode, setIsViewMode] = useState();
  // const [paymentPreference, setPayamentPreference] = useState<any>(null);
  // const [prismPreference, setPrsimPreference] = useState<any>(null);
  const [isCaptureEnable, setCaptureEnable] = useState<boolean>(false);
  const webcamRef = useRef<Webcam>(null);

  const [personalInfo, setPersonalInfo] = useState<any>({
    "relationType": "",
    "relativeName": "",
    "mothersName": "",
    "religion": "",
    "caste": "",
    "maritalStatus": "",
    "occupation": "",
    "education": ""
  })

  const [identificationDetails, setIdentificationDetails] = useState<any>({
    "aadharNumber": '',
    "addressProof": "",
    "addressProofNumber": ""
  })

  const [temporaryAddress, setTemporaryAddress] = useState<any>({
    "address": "",
    "location": "",
    "area": "",
    "city": "",
    "state": "",
    "country": "",
    "pincode": ""
  })

  const [permanentAddress, setPermanentAddress] = useState<any>({
    "address": "",
    "location": "",
    "area": "",
    "city": "",
    "state": "",
    "country": "",
    "pincode": ""
  });

  const [generalDetails, setGeneralDetails] = useState<any>({
    "title": "",
    "mobileNumber": "",
    "altMobileNumber": "",
    "firstName": "",
    "lastName": "",
    "middleName": "",
    "age": '',
    "dobInEpoch": '',
    "gender": "",
    "dob": '',
    "bloodGroup": "",
    "citizenship": "",
    "incomeGroup": "",
    "isCurrentAddressPermanent": true,
    "communication": {
      "emailId": ""
    },
    "dp": ""
  });

  const [employerInfo, setEmployerInfo] = useState<any>({
    "employerName": "",
    "employeeId": "",
    "employerId": "",
    "documents": [
      {
        "name": "",
        "url": ""
      }
    ]
  })

  const [registrationInfo, setRegistrationInfo] = useState<any>({
    "registrationFeeRequired": true,
    "registrationFee": "5000"
  })


  const videoConstraints = {
    width: 3000,
    height: 1000,
    facingMode: "user",
  };

  const nanoIdFun = customAlphabet('0123456789ABCDEGHIJKLMNOQRSTUVWYZ', 12);
  let paymentPreference: any;
  let prismPreference: any;


  const gender = [
    { id: "male", title: "Male" },
    { id: "female", title: "Female" },
    { id: "other", title: "Other" },
  ];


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
    let passUrlToMedex: any = [
      {
        documentName: result?.data?.data?.extraInfo?.fileOriginalName,
        url: result?.data?.data?.blobUrl,
      },
    ];
    console.log(passUrlToMedex, "passUrlToMedex");

    setPassUrlForMedex(passUrlToMedex);
    setDocsUrl(passUrlToMedex);

    // setApiSchemaData(apiSchemaData);
    // setLoading(false);
  };
  const [url, setUrl] = useState<string | null>(null);
  const capture = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) {
      setUrl(imageSrc);
    }
  }, [webcamRef]);

  const recapture = () => {
    setUrl(null);
    capture();
  };

  console.log(url, "image url");

  const deleteDoc = () => {
    setDocsUrl([]);
  };

  useEffect(() => {
    (async () => {
      setLoading(true)
      console.log("testingggggggggggggggggggggg")
      const sponsors = await iamService.getCorporates();
      setSponsorsList(sponsors?.data?.employers);

      prismPreference = await iamService.getPreferenceByPreferenceType(PREFERENCE_TYPES.USER_PRISM_INTEGRATION);
      paymentPreference = await iamService.getPreferenceByPreferenceType(PREFERENCE_TYPES.USER_REGISTRATION_FEE);

      
      console.log({sponsors: sponsors?.data?.employers, prismPreference: prismPreference?.data?.preference, paymentPreference: paymentPreference?.data?.preference})

      generateUHID();
      // getFormData();
    })()
  }, [isViewMode])

  let generateUHID: any = async () => {
    const nanoId = nanoIdFun();
    const uhid = prismPreference?.preferenceInfo?.prefix + nanoId;
    const patient = await iamService.getUserByUHID(uhid);

    console.log(uhid, patient)
    if(!patient) {
      setPrismUHID(uhid);
      return
    }
    return generateUHID()
  }

  function savePatient() {
    console.log({generalDetails});
    console.log({personalInfo});
    console.log({identificationDetails});
    console.log({temporaryAddress});
    console.log({permanentAddress});
    console.log({employerInfo})

    if(prismPreference && prismPreference?.preferenceInfo?.isRequired) {
      //Need to push to prism server;
    }

    if(paymentPreference && paymentPreference?.preferenceInfo?.isRegistrationFeeRequired) {
      //Send to pending users api
    }
    else {
      // send to register user
    }
  }

  
  return (
    <>
      <div className="flex flex-col h-screen">
        <div>
          <h1 className="p-6 text-2xl text-sky-400">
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
                    name="name"
                    id="name"
                    className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm opacity-60 "
                    placeholder="Prism UHID"
                    value={prismUHID}
                    disabled
                  />
                </div>
                <Controller
                        render={({ field }) => (
                          <select
                            {...field}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            value={field.value}
                            disabled={isViewMode}
                          >
                            <option value="">none</option>
                              <option
                               
                                value="title"
                              //  hidden={category?.hidden}
                               // selected={category.value === field.value}
                              >
                                {/* {category.label} */} title
                              </option>
                          
                          </select>
                        )}
                        name="planType"
                        control={control}
                        rules={{ required: true }}
                      />

                      {errors.planType && errors.planType.type === "required" && (
                        <p role="alert" className="text-red-500">
                          Plan-Type is required
                        </p>
                      )}

                <div className="col-span-2  sm:col-span-6 lg:col-span-2">
                  <label
                    htmlFor="title"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Title
                  </label>
                  <Controller
                    render={({ field }) => (
                  <select
                    {...field}
                    id="title"
                    disabled={isViewMode}
                    // name="title"
                    autoComplete="title"
                    className="mt-1 block w-full rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                   // onChange={(e) => setGeneralDetails({...field, title: e.target.value})}
                    value={field.value}
                  >
                    <option>Select</option>
                    <option value='Mr.'>Mr.</option>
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
                    htmlFor="name"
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
                        id="firstName"
                        className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                        // onChange={(e) => setGeneralDetails({...generalDetails, firstName: e.target.value})}
                        value={field?.value}
                        placeholder="First Name"
                        disabled={isViewMode}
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
                    htmlFor="name"
                    className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                  >
                    Middle Name
                  </label>
                  <input
                    type="text"
                    name="middleName"
                    id="middleName"
                    // onChange={(e) => setGeneralDetails({...generalDetails, middleName: e.target.value})}
                    className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                    placeholder="Middle Name"
                    value={generalDetails?.middleName}
                  />

                </div>
                <div className="relative rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                  <label
                    htmlFor="name"
                    className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                  >
                    Last Name
                  </label>
                  <Controller
                    render={({ field }) => (
                  <input
                  {...field}
                    type="text"
                    name="lastName"
                    id="lastName"
                    className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                    // onChange={(e) => setGeneralDetails({...generalDetails, lastName: e.target.value})}
                    value={generalDetails?.lastName}
                    placeholder="Last Name"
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
                    Gender
                  </label>
                  <fieldset className="mt-4">
                    <div className="space-y-4 sm:flex sm:items-center sm:space-y-0 sm:space-x-10">
                      {gender.map((gender) => (
                        <div key={gender.id} className="flex items-center">
                           {/* <Controller
                            render={({ field }) => ( */}
                          <input
                          // {...field}
                            id={gender.id}
                            name="notification-method"
                            type="radio"
                            //defaultChecked={gender.id === "email"}
                            className="h-4 w-4 border-gray-300 text-indigo-600 focus:ring-indigo-500"
                            // onChange={(e) => setGeneralDetails({...generalDetails, gender: e.target.value})}
                            // value={field?.value}
                          />
                          {/* )}
                          name="gender"
                          control={control}
                          rules={{ required: true }}
                      />
                      {errors.gender && errors.gender.type === "required" && (
                            <p role="alert" className="text-red-500">
                              Gender is required
                            </p>
                      )} */}
                          <label
                            htmlFor={gender.id}
                            className="ml-3 block text-sm font-medium text-gray-700"
                          >
                            {gender.title}
                          </label>
                        </div>
                      ))}
                    </div>
                  </fieldset>
                </div>
                <div className="mt-5 md:col-span-2 md:mt-0">
                  <div className="grid grid-cols-6 gap-6">
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="date-of-birth"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Date of Birth
                      </label>
                      <Controller
                        render={({ field }) => (
                      <input
                      {...field}
                        type="date"
                        name="date-of-birth"
                        id="date-of-birth"
                        // onChange={(e) => setGeneralDetails({...generalDetails, dobInEpoch: e.target.value})}
                        value={field?.value}
                        autoComplete="date-of-birth"
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                      />
                      )}
                      name="dobInEpoch"
                      control={control}
                      rules={{ required: true }}
                  />
                  {errors.dobInEpoch && errors.dobInEpoch.type === "required" && (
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
                        Age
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
                        // onChange={(e) => setGeneralDetails({...generalDetails, age: e.target.value})}
                        value={field?.value}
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
                        htmlFor="mobile-number"
                        className="block text-sm font-medium text-gray-700"
                      >
                        10 Digit Mobile Number
                      </label>
                      <Controller
                        render={({ field }) => (
                      <input
                      {...field}
                        type="text"
                        name="mobile-number"
                        id="mobile-number"
                        autoComplete="mobile-number"
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                        // onChange={(e) => setGeneralDetails({...generalDetails, mobileNumber: e.target.value})}
                        value={field?.value}
                      />
                      )}
                      name="mobileNumber"
                      control={control}
                      rules={{ required: true }}
                  />
                  {errors.mobileNumber && errors.mobileNumber.type === "required" && (
                        <p role="alert" className="text-red-500">
                          Mobile Number is required
                        </p>
                  )}
                    </div>

                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="mobile-number"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Alternate Mobile Number
                      </label>
                      <input
                        type="text"
                        name="mobile-number"
                        id="mobile-number"
                        autoComplete="mobile-number"
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                        onChange={(e) => setGeneralDetails({...generalDetails, altMobileNumber: e.target.value})}
                        value={generalDetails?.altMobileNumber}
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
                      <input
                        type="text"
                        name="email-address"
                        id="email-address"
                        autoComplete="email"
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                        onChange={(e) => setGeneralDetails({...generalDetails, emailId: e.target.value})}
                        value={generalDetails?.emailId}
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
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Address Proof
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
                        // onChange={(e) => setIdentificationDetails({...identificationDetails, addressProof: e.target.value})}
                        value={field?.value}
                      >
                        <option value="No ID Proof Available">No ID Proof Available</option>
                        <option value="Aadhar Number">Aadhar Number</option>
                        <option value="Driving License">Driving License</option>
                        <option value="Pan Card">Pan Card</option>
                        <option value="Passport">Passport</option>
                        <option value="Ration Card">Ration Card</option>
                        <option value="Social Security">Social Security</option>
                        <option value="Voter ID">Voter ID</option>
                      </select>
                      )}
                      name="addressProof"
                      control={control}
                      rules={{ required: true }}
                  />
                  {errors.addressProof && errors.addressProof.type === "required" && (
                        <p role="alert" className="text-red-500">
                          Address Proof is required
                        </p>
                  )}
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="mobile-number"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Identification Number
                      </label>
                      <input
                        type="text"
                        name="IdentificationNumber"
                        id="IdentificationNumber"
                        placeholder="Identification Number"
                        autoComplete="IdentificationNumber"
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                        onChange={(e) => setIdentificationDetails({...identificationDetails, addressProofNumber: e.target.value})}
                        value={identificationDetails?.addressProofNumber}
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
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Marital Status
                      </label>
                      <select
                        id="title"
                        name="title"
                        autoComplete="MaritalStatus"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                        onChange={(e) => setPersonalInfo({...personalInfo, maritalStatus: e.target.value})}
                        value={personalInfo?.maritalStatus}
                      >
                        <option value="Not applicable">Not applicable</option>
                        <option value="Married">Married</option>
                        <option value="Unmarried">Unmarried</option>
                        <option value="Spouse Expired">Spouse Expired</option>
                        <option value="Divorced">Divorced</option>
                      </select>
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Occupation
                      </label>
                      <select
                        id="title"
                        name="title"
                        autoComplete="title"
                        placeholder="Address Proof"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                        onChange={(e) => setPersonalInfo({...personalInfo, occupation: e.target.value})}
                        value={personalInfo?.occupation}
                      >
                        <option value="Clerical/Shop Owner">Clerical/Shop Owner</option>
                        <option value="Semi Professional">Semi Professional</option>
                        <option value="Skilled Worker">Skilled Worker</option>
                        <option value="Semi-Skilled Worker">Semi-Skilled Worker</option>
                        <option value="Professional (white collar)">Professional (white collar)</option>
                        <option value="Unskilled Worker">Unskilled Worker</option>
                        <option value="Unemployed">Unemployed</option>
                      </select>
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Religion
                      </label>
                      <select
                        id="title"
                        name="title"
                        autoComplete="title"
                        placeholder="Address Proof"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                        onChange={(e) => setPersonalInfo({...personalInfo, religion: e.target.value})}
                        value={personalInfo?.religion}
                      >
                        <option value="Hindu">Hindu</option>
                        <option value="Muslim">Muslim</option>
                        <option value="Christian">Christian</option>
                        <option value="Sikh">Sikh</option>
                        <option value="Jain">Jain</option>
                        <option value="Zoroastrian">Zoroastrian</option>
                        <option value="Judah">Judah</option>
                      </select>
                    </div>

                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Income Group
                      </label>
                      <select
                        id="incomeGroup"
                        name="incomeGroup"
                        autoComplete="incomeGroup"
                        className="mt-1 block  w-56  rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                        onChange={(e) => setGeneralDetails({...generalDetails, incomeGroup: e.target.value})}
                        value={generalDetails?.incomeGroup}
                      >
                        <option value="HIGH">HIGH</option>
                        <option value="MIDDLE">MIDDLE</option>
                        <option value="LOW">LOW</option>
                        <option value="BPL">BPL</option>
                      </select>
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Education
                      </label>
                      <select
                        id="title"
                        name="title"
                        autoComplete="title"
                        placeholder="Address Proof"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                        onChange={(e) => setPersonalInfo({...personalInfo, education: e.target.value})}
                        value={personalInfo?.education}
                      >
                        <option value="Graduate/Post Graduate">Graduate/Post Graduate</option>
                        <option value="High School Certificate">High School Certificate</option>
                        <option value="Intermediate or Post high School Diploma">
                          Intermediate or Post high School Diploma
                        </option>
                        <option value="Middle School Certificate">Middle School Certificate</option>
                        <option value="Professional Degree">Professional Degree</option>
                        <option value="Primary School Certificate">Primary School Certificate</option>
                      </select>
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Blood Group
                      </label>
                      <select
                        id="title"
                        name="title"
                        autoComplete="title"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                        onChange={(e) => setGeneralDetails({...generalDetails, bloodGroup: e.target.value})}
                        value={generalDetails?.bloodGroup}
                      >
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
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Relationship
                      </label>
                      <select
                        id="title"
                        name="title"
                        autoComplete="title"
                        placeholder="Address Proof"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                        onChange={(e) => setPersonalInfo({...personalInfo, relationType: e.target.value})}
                        value={personalInfo?.relationType}
                      >
                        <option value="S/O">S/O</option>
                        <option value="D/O">D/O</option>
                        <option value="W/O">W/O</option>
                        <option value="H/O">H/O</option>
                      </select>
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Relative Name
                      </label>
                      <input
                        id="title"
                        name="title"
                        autoComplete="title"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                        onChange={(e) => setPersonalInfo({...personalInfo, relativeName: e.target.value})}
                        value={personalInfo?.relativeName}
                      />
                    </div>
                    <div className="col-span-6 sm:col-span-6">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700 flex"
                      >
                        Mother's Maiden Name
                      </label>
                      <input
                        id="title"
                        name="title"
                        autoComplete="title"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                        onChange={(e) => setPersonalInfo({...personalInfo, mothersName: e.target.value})}
                        value={personalInfo?.mothersName}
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
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Location
                      </label>
                      <Controller
                    render={({ field }) => (
                      <input
                      {...field}
                        id="title"
                        name="title"
                        autoComplete="title"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                        // onChange={(e) => setTemporaryAddress({...temporaryAddress, location: e.target.value})}
                        value={field?.value}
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
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Area
                      </label>
                      <input
                        id="title"
                        name="title"
                        autoComplete="title"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                        onChange={(e) => setTemporaryAddress({...temporaryAddress, area: e.target.value})}
                        value={temporaryAddress?.area}
                      />
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        City/Village
                      </label>
                      <Controller
                        render={({ field }) => (
                      <input
                      {...field}
                        id="title"
                        name="title"
                        autoComplete="title"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                        // onChange={(e) => setTemporaryAddress({...temporaryAddress, city: e.target.value})}
                        value={field?.value}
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
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        State/Province
                      </label>
                      <Controller
                        render={({ field }) => (
                      <input
                        id="title"
                        name="title"
                        autoComplete="title"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                        // onChange={(e) => setTemporaryAddress({...temporaryAddress, state: e.target.value})}
                        value={field?.value}
                      />
                      )}
                      name="state"
                      control={control}
                      rules={{ required: true }}
                  />
                  {errors.firstName && errors.firstName.type === "required" && (
                        <p role="alert" className="text-red-500">
                          State/Province is required
                        </p>
                  )}
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Country
                      </label>
                      <input
                        id="title"
                        name="title"
                        autoComplete="title"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                        onChange={(e) => setTemporaryAddress({...temporaryAddress, country: e.target.value})}
                        value={temporaryAddress?.country}
                      />
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Pin code
                      </label>
                      <input
                        id="title"
                        name="title"
                        autoComplete="title"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                        onChange={(e) => setTemporaryAddress({...temporaryAddress, pincode: e.target.value})}
                        value={temporaryAddress?.pincode}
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
                  <input 
                  onClick={() => setHideParmanentAddress(true)}
                  type="checkbox" />
                </div>
                <div className="mt-5 md:col-span-1 md:mt-0">
                  { hideParmanentAddress ? <div className="grid grid-cols-9 gap-20">
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Location
                      </label>
                      <input
                        id="location"
                        name="location"
                        autoComplete="location"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                        onChange={(e) => setPermanentAddress({...permanentAddress, location: e.target.value})}
                        value={permanentAddress?.location}
                      />
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Area
                      </label>
                      <input
                        id="title"
                        name="title"
                        autoComplete="title"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                        onChange={(e) => setPermanentAddress({...permanentAddress, area: e.target.value})}
                        value={permanentAddress?.area}
                      />
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        City/Village
                      </label>
                      <input
                        id="title"
                        name="title"
                        autoComplete="title"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                        onChange={(e) => setPermanentAddress({...permanentAddress, city: e.target.value})}
                        value={permanentAddress?.city}
                      />
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        State/Province
                      </label>
                      <input
                        id="title"
                        name="title"
                        autoComplete="title"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                        onChange={(e) => setPermanentAddress({...permanentAddress, state: e.target.value})}
                        value={permanentAddress?.state}
                      />
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Country
                      </label>
                      <input
                        id="title"
                        name="title"
                        autoComplete="title"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                        onChange={(e) => setPermanentAddress({...permanentAddress, country: e.target.value})}
                        value={permanentAddress?.country}
                      />
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Pin code
                      </label>
                      <input
                        id="title"
                        name="title"
                        autoComplete="title"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                        onChange={(e) => setPermanentAddress({...permanentAddress, pincode: e.target.value})}
                        value={permanentAddress?.pincode}
                      />
                    </div>
                  </div> : null }
                  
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
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Employee Sponsor
                      </label>
                      <select
                        id="title"
                        name="title"
                        autoComplete="title"
                        placeholder="Address Proof"
                        className="mt-1 block w-full rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                        onChange={(e) => setEmployerInfo({...employerInfo, employerName: e.target.value})}
                        value={employerInfo?.employerName}
                      >
                        <option>{setSponsorsList}</option>
                        {/* <option>MineTree</option>
                        <option>TechMahindra</option>
                        <option>TCS</option>
                        <option>Qtechnologies</option>
                        <option>Version</option>
                        <option>ZenPact</option>
                        <option>Poloris</option>
                        <option>TCS</option>
                        <option>Infosys</option>
                        <option>TCS</option>
                        <option>TCS</option> */}
                      </select>
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="mobile-number"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Employee Id
                      </label>
                      <input
                        type="text"
                        name="Employee Id"
                        id="Employee Id"
                        placeholder="Employee Id"
                        autoComplete="Employee Id"
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                        onChange={(e) => setEmployerInfo({...employerInfo, employeeId: e.target.value})}
                        value={employerInfo?.employeeId}
                      />
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="mobile-number"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Document Name
                      </label>
                      <input
                        type="text"
                        name="Document Name"
                        id="Document Name"
                        placeholder="Document Name"
                        autoComplete="Document Name"
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                        onChange={(e) => setEmployerInfo({...employerInfo, documents: e.target.value})}
                        value={employerInfo?.documents.name}
                      />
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

                    {console.log(docsUrl, "docs url FOR ")}

                    <div className="col-span-6 sm:col-span-3 mt-5 ">
                      {!docsUrl?.length ? (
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
                      ) : (
                        <div className="flex-3">
                          <div>
                            <MedexDocuments
                              array={docsUrl}
                              nameKey={"documentName"}
                              urlKey={"url"}
                            />
                          </div>
                          <div>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke-width="1.5"
                              stroke="currentColor"
                              className="mt-3 w-6 h-6 cursor-pointer"
                              onClick={deleteDoc}
                            >
                              <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                              />
                            </svg>
                          </div>
                        </div>
                      )}
                    </div>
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
                    {console.log(docsUrl, "docs url FOR ")}

                    <div>
                      {url === null ? (
                        <Webcam
                          audio={false}
                          width={640}
                          height={1460}
                          ref={webcamRef}
                          className="w-40"
                          screenshotFormat="image/jpeg"
                          //videoConstraints={videoConstraints}
                        />
                      ) : (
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
                    <div></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white px-4 py-5 sm:rounded-lg sm:p-6 justify-end flex mb-8">
            <button
              className="rounded-md p-4 mb-8 border border-gray-300 bg-white py-2 px-4 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            >
              Cancel
            </button>
            <button
              className="ml-3 inline-flex justify-center rounded-md border border-transparent bg-indigo-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              //onClick={() => savePatient()}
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