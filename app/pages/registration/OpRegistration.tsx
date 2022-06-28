import axios from "axios";
import iamService from "../../services/iam.service";
import OPOrdersInfo from "../../services/OPordersinfo.service";
import regdata from "../../public/data/registration_masters.json";
import blobservice from "../../services/blob.service";
import { nanoid } from "nanoid";
import moment from "moment";
import { useForm } from "react-hook-form";
import Webcam from "react-webcam";
import blobService from "../../services/blob.service";
import { Dialog, Transition } from "@headlessui/react";
import React, { Fragment, useEffect, useState } from "react";
import Router, { useRouter } from "next/router";
import searchloc from "../../services/locationsearch.service";
import Image from "next/image";
const videoConstraints = {
  width: 300,
  height: 200,
  facingMode: "user",
};

export default function OpRegistration({ color }: any) {
  let facilityId = localStorage.getItem("facilityId");
  //console.log(localStorage.getItem("facilityId"));
  const { register, handleSubmit, formState, setValue } = useForm();
  const { errors } = formState;
  const router = useRouter();
  const [PTitle, SetPTitle] = useState("");
  const [FName, SetFname] = useState("");
  const [MName, SetMname] = useState("");
  const [LName, SetLname] = useState("");
  const [Mnumber, SetMnumber] = useState<any>(router.query.mobileno);
  const [Altnumber, SetAltnumber] = useState("");
  const [Dob, SetDob] = useState<any>("");
  const [Age, SetAge] = useState<any>("");
  const [Days, SetDays] = useState<any>("");
  const [Mnths, SetMnths] = useState<any>("");
  const [Months, SetMonths] = useState<any>("");
  const [Gender, SetGender] = useState("");
  // kin states
  const [Kinname, SetKinname] = useState("");
  const [Kinrelation, SetKinrelation] = useState("");
  const [Kinadd, SetKinadd] = useState("");
  const [Kinpno, SetKinpno] = useState("");
  // Additional Patient Information
  const [Address, SetAddress] = useState("");
  const [Area, SetArea] = useState<any>("");
  const [city, SetCity] = useState("");
  const [State, SetState] = useState("");
  const [Country, SetCountry] = useState("India");
  const [pincode, SetPincode] = useState("");
  const [Bloodgroup, SetBloodgroup] = useState("");
  const [Mstatus, SetMstatus] = useState("");
  const [Religion, SetReligion] = useState("");
  const [fileList, setFileList] = useState<any>("");
  const [Membershiptype, SetMembershiptype] = useState("");
  const [Lang, SetLang] = useState("");
  const [Emailid, SetEmailid] = useState("");
  const [patientphotosrc, setSrc] = useState("");
  const [attchDoc, setSrcDoc] = useState("");
  const [isFilePicked, setIsSelected] = useState<any>("false");
  let orderdate = Math.round(new Date().getTime() / 1000).toString();
  const [inputValue1, setInputValue1] = React.useState<any>("");
  //picture popup
  const [openTab, setOpenTab] = React.useState(1);
  const webcamRef = React.useRef<any>(null);
  const [picture, setPicture] = useState(false);
  const [image, setImage] = useState<any>(undefined);
  const [LocationData, setLocationData] = useState([]);
  const [PincodeData, setPincodeData] = useState([]);
  // corporate employee
  const [corporateInfo, SetCorporateInfo] = useState([]);
  useEffect(() => {
    getCorporateInfo();
  }, []);

  //******Get Corporate Data API**********//
  const getCorporateInfo = async () => {
    const corpInfo = await iamService.getCorporates();
    const result = JSON.parse(JSON.stringify(corpInfo));
    SetCorporateInfo(result.data.employers);
    console.log("result :: ", result);
  };
  //***********END**************//
  const [Corpempname, SetCorpempname] = useState<any>("");
  const [Corpempid, SetCorpempid] = useState<any>("");
  const [Corpemptype, SetCorpemptype] = useState<any>("");
  const [CorpempFile, setcorpempFile] = useState<any>("");
  const [isFilePicked1, setIsSelected1] = useState<any>("false");
  const [Corpempupload, setCorpempupload] = useState<any>("");
  //  camera code
  const capture = React.useCallback(() => {
    const imageSrc = webcamRef.current.getScreenshot();
    setImage(imageSrc);
  }, [webcamRef]);

  const [selectedFile, setSelectedFile] = useState<any>();

  const changeHandler = (event: any) => {
    setSelectedFile(event.target.files[0]);
    setIsSelected(true);
  };

  //*****Code for uploading the captured webcam image file to blob server****//
  const handlePicture = async () => {
    let base64 = await fetch(image);
    let blob = await base64.blob();
    const formData = new FormData();
    formData.append("file", blob);
    const photoid = nanoid();
    const data = {
      photoid: photoid,
      thumbnailWidth: 65,
      thumbnailHeight: 65,
      file: formData,
    };
    const uploadResult = await blobService.uploadBlob(data);
    const result = JSON.parse(JSON.stringify(uploadResult));
    setSrc(result.data.data.blobUrl);
    setPicture(false);
  };
  //***Code for uploading the selected attachment image file to blob server****//
  const handleSubmission = async () => {
    const formData = new FormData();
    formData.append("file", selectedFile);
    const photoid = nanoid();
    const data = {
      photoid: photoid,
      thumbnailWidth: 65,
      thumbnailHeight: 65,
      file: formData,
    };
    const uploadResult = await blobService.uploadBlob(data);
    const result = JSON.parse(JSON.stringify(uploadResult));
    setSrc(result.data.data.blobUrl);
    setPicture(false);
  };
  //****calculating DOB Based on Age***//
  const CalculateDOB = async (patientage: any, agetype: any) => {
    let diffdays = "" as any;
    let newdob = "" as any;
    let finaldob = "" as any;
    SetMonths(agetype);
    if (agetype === "Years") {
      diffdays = patientage.Age * 365; //computing in days
      newdob = new Date(new Date().setDate(new Date().getDate() - diffdays));
    }
    if (agetype === "Months") {
      diffdays = patientage.Age * 30; //computing in days
      newdob = new Date(new Date().setDate(new Date().getDate() - diffdays));
    }
    if (agetype === "Day's") {
      diffdays = patientage.Age; //computing in days
      newdob = new Date(new Date().setDate(new Date().getDate() - diffdays));
    }
    finaldob = moment(newdob).format("yyyy-MM-DD");
    SetDob(finaldob);
  };

  //**** End calculating DOB By using Age****//

  //****calculating  Age Based on selected Date****//
  const calculateAge = async (dob: any) => {
    //alert(dob);
    SetDob(dob);
    const today = new Date();
    const newStartDate = new Date(dob);
    const newEndDate = new Date(today);
    let result = moment(newEndDate).diff(newStartDate, "days");

    //===days calculation==//
    if (result < 30) {
      //SetAge(Math.floor(result));
      SetDays(Math.floor(result));
      //SetMonths("Day's");
    }
    if (result > 30 && result < 365) {
      SetAge(Math.floor(result / 30));
      SetMonths("Months");
    }
    if (result > 365) {
      SetAge(Math.floor(result / 365));
      SetMonths("Years");
    }
  };
  console.log("mnths:" + Months);
  //****Cancel Button Function****//
  const cancelClick = async () => {
    router.push("/");
  };
  //**** Convert Date into epoch ****//
  const pdob = new Date(Dob).valueOf() / 1000;

  //***** Document Upload Handle Change Function ****//
  const handleChangeFiles = (event: any) => {
    setFileList(event.target.files);
    setIsSelected(true);
  };

  //***** Document corporate employee upload Change Function ****//
  const handleChangeFiles1 = (event: any) => {
    setcorpempFile(event.target.files[0]);
    setIsSelected1(true);
  };
  //************ Search Location Function Starts ***********//
  const searchLocation = async (e: any) => {
    SetArea(e.target.value);
    e.preventDefault();
    setLocationData([]);
    if (e.target.value !== "" && e.target.value.length >= 1) {
      const searchResult = await searchloc.searchlocName(e.target.value);

      const result = JSON.parse(JSON.stringify(searchResult));
      if (result.data.postal_locations.length > 0) {
        setLocationData([]);
        setLocationData(result.data.postal_locations);
      }
    }
  };
  const showLocationDetails = async (e: any) => {
    setLocationData([]);
    SetPincode(e.split("|")[4]);
    setValue("pincode", e.split("|")[4]);
    SetCity(e.split("|")[1]);
    SetState(e.split("|")[3]);
    SetArea(e.split("|")[0]);
  };
  //************Search Location Function End**************//

  //************Search Pincode Function Starts************//
  const searchpincode = async (e: any) => {
    SetPincode(e.target.value);
    e.preventDefault();
    setPincodeData([]);
    if (e.target.value !== "" && e.target.value.length >= 1) {
      const searchpResult = await searchloc.searchlocName(e.target.value);
      const presult = JSON.parse(JSON.stringify(searchpResult));
      if (presult.data.postal_locations.length > 0) {
        setPincodeData([]);
        setPincodeData(presult.data.postal_locations);
      }
    }
  };
  const showPincodeDetails = async (e: any) => {
    setPincodeData([]);
    SetPincode(e.split("|")[4]);
    SetCity(e.split("|")[1]);
    SetState(e.split("|")[3]);
    SetArea(e.split("|")[0]);
    setValue("area", e.split("|")[0]);
  };
  //*********** Search Pincode Function End ***************//
  console.log("MNumber : : " + Mnumber);
  //*********** Save Registration Function Starts *************//
  const saveRegistration = async () => {
    let object = {
      appUserInfo: {
        name: PTitle + "." + FName + " " + MName + " " + LName,
        firstName: FName,
        middleName: MName,
        lastName: LName,
        email: Emailid,
        mobileNumber: Mnumber,
        alternativeMobileNumber: Altnumber,
        age: Age + "," + Months,
        zipcode: pincode,
        city: city,
        title: PTitle,
        dobInEpoch: pdob,
        gender: Gender,
        dp: patientphotosrc,
        centerId: facilityId,
        personalInfo: {
          relationType: Kinrelation,
          relativeName: Kinname,
          mothersMaidenName: "N/A",
          religion: Religion,
          maritalStatus: Mstatus,
        },
        identificationDetails: {
          aadharNumber: "N/A",
          addressProof: "N/A",
        },
        personalIdentificationMarks: "N/A",
        incomeGroup: "N/A",
        citizenship: "N/A",
        permanentAddress: {
          address: Address,
          address1: Area,
          state: State,
          pincode: pincode,
          nationality: "N/A",
          country: Country,
        },
        temporaryAddress: {
          address: Address,
          address1: Area,
          state: State,
          pincode: pincode,
          nationality: "N/A",
          country: Country,
        },
        employerInfo: {
          employerId: Corpempid,
          employerName: Corpempname,
          employerType: Corpemptype,
          documents: Corpempupload,
        },
        isCurrentAddressPermanent: false,
        heightInCm: "N/A",
        weightInKg: "N/A",
        bmi: 0,
        bloodGroup: Bloodgroup,
        communication: Lang,
        employment: true,
        isPriorityCase: true,
        capturePicture: patientphotosrc,
      },
    };

    //********* upload multiple Documents Starts *********//
    for (let i = 0; i < fileList.length; i++) {
      var formData = new FormData();
      formData.append("file", fileList[i]);
      const photoid = nanoid();
      const data = {
        photoid: photoid,
        thumbnailWidth: 65,
        thumbnailHeight: 65,
        file: formData,
      };
      const imguploadresult = await blobservice.uploadBlob(data);
      const result1 = JSON.parse(JSON.stringify(imguploadresult));
    }
    //********** upload multiple  Documents End ********//
    var formData = new FormData();
    formData.append("file", CorpempFile);
    const photoid = nanoid();
    const data = {
      photoid: photoid,
      thumbnailWidth: 65,
      thumbnailHeight: 65,
      file: formData,
    };
    const corpdocument = await blobservice.uploadBlob(data);
    const corpempresult = JSON.parse(JSON.stringify(corpdocument));
    setCorpempupload(corpempresult.data.data.blobUrl);

    //********** Calling Patient Registration API *******//
    alert("object" + JSON.stringify(object));
    //console.log("obj:" + JSON.stringify(object));

    const res = await iamService.addUser(object);
    const result = JSON.parse(JSON.stringify(res.data));
    let appUserId = res.data.user.appUserId;

    //  console.log("appUserId : "+appUserId);
    //******** now performing the collection of OP Registration Fee *****//
    // let billingObject = {
    //   itemList: [
    //     {
    //       itemId: "69911134-68a8-42ef-9d63-6d4ea1afd7c8",
    //       serviceType: {
    //         serviceTypeId: "b05b8d86-c7a8-4db0-abfc-d46bb8ce27F3",
    //         serviceTypeName: "Others",
    //       },
    //       itemDetails: {
    //         itemDetailsId: "83dc406e-fe05-44a5-bbef-6e8af1fa7c99",
    //         itemDetailsName: "Registration",
    //         itemDetailsSpecification: "Registration",
    //       },
    //       location: {
    //         locationId: "93dc406e-fe05-44a5-bbef-6e8af1fa7c57",
    //         locationName: "KpHb Colony",
    //       },
    //       price: 100,
    //       quantity: 1,
    //       isPaymentRequired: "true",
    //       isRemoved: "false",
    //       others: "",
    //     },
    //   ],
    //   orderTotalPrice: "100",
    //   orderDate: orderdate,
    //   discountAmount: "0",
    //   couponDetails: "0",
    //   patientDetails: [
    //     {
    //       patientName: PTitle + "." + FName + " " + MName + " " + LName,
    //       mobileNo: Mnumber,
    //       emailId: Emailid,
    //       address: Address + ", " + Area + ", " + Country,
    //     },
    //   ],
    //   status: "Open",
    // };

    //******** calling registration fee collection API *******//
    //const billingres = await OPOrdersInfo.OPRegistrationFee(billingObject);
    //alert("/registration/PatientNewvisit?appuserid=" + appUserId);
    router.push("/registration/PatientNewvisit?appuserid=" + appUserId);
  };
  //*********** Save Registartion Function End ************//
  return (
    <>
      <form onSubmit={handleSubmit(saveRegistration)}>
        <div className="bg-white">
          <div className="mx-auto py-6">
            <div className="mx-auto">
              <div className="max-full mx-auto">
                <div className="flex item-center justify-between">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-3 sm:px-6">
                    Op Registration
                  </h3>
                  <div className="pr-6">
                    <img
                      className="w-20 h-20 bg-gray-300 rounded-full flex-shrink-0 m-auto"
                      src={patientphotosrc}
                      alt=""
                      onError={(e: any) => {
                        e.target.onerror = null;
                        e.target.src = "../images/df.png";
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setPicture(true)}
                      className="mt-3 inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-cyan-600 hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500"
                    >
                      Take Picture
                    </button>
                  </div>
                </div>
                <div className="bg-white  overflow-hidden sm:rounded-lg">
                  <div className="px-4 py-5 sm:px-6">
                    <h5 className="leading-6 font-medium text-gray-900 mb-3">
                      Basic Information
                    </h5>
                    <div className="grid grid-cols-12 gap-6 mb-3">
                      <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                        <label
                          htmlFor="Gender"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Title <span className="text-red-600">*</span>
                        </label>
                        <select
                          id="title"
                          autoComplete="title"
                          {...register("title", {
                            required: "Select Title",
                          })}
                          className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${
                            errors.title ? "in-valid" : ""
                          }`}
                          onChange={(e) => SetPTitle(e.target.value)}
                        >
                          <option value="">Select</option>
                          {regdata?.patregMasterData?.Titles.map(
                            (item: any, idx: any) => (
                              <option value={item} key={idx}>
                                {item}
                              </option>
                            )
                          )}
                        </select>

                        <div className="invalid-feedback text-red-500 text-sm">
                          {errors.title?.message}
                        </div>
                      </div>
                      <div className="col-span-12 sm:col-span-6 lg:col-span-3">
                        <label
                          htmlFor="Full Name"
                          className="block text-sm font-medium text-gray-700"
                        >
                          First Name <span className="text-red-600">*</span>
                        </label>
                        <input
                          type="text"
                          id="fullname"
                          autoComplete="address-level1"
                          {...register("firstname", {
                            required: "Enter First name",
                          })}
                          onKeyPress={(e) => {
                            e.key === "Enter" && e.preventDefault();
                          }}
                          onChange={(e) => SetFname(e.target.value)}
                          className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${
                            errors.firstname ? "is-invalid" : ""
                          }`}
                        />
                        <div className="invalid-feedback text-red-500 text-sm">
                          {errors.firstname?.message}
                        </div>
                      </div>
                      <div className="col-span-12 sm:col-span-6 lg:col-span-3">
                        <label
                          htmlFor="Middle Name"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Middle Name
                        </label>
                        <input
                          type="text"
                          id="mname"
                          onKeyPress={(e) => {
                            e.key === "Enter" && e.preventDefault();
                          }}
                          onChange={(e) => SetMname(e.target.value)}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        />
                      </div>
                      <div className="col-span-12 sm:col-span-6 lg:col-span-3">
                        <label
                          htmlFor="Last Name"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Last Name <span className="text-red-600">*</span>
                        </label>
                        <input
                          type="text"
                          id="lname"
                          autoComplete="address-level3"
                          {...register("lname", {
                            required: "Enter Last Name",
                          })}
                          onKeyPress={(e) => {
                            e.key === "Enter" && e.preventDefault();
                          }}
                          onChange={(e) => SetLname(e.target.value)}
                          className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${
                            errors.lname ? "is-invalid" : ""
                          }`}
                        />
                        <div className="invalid-feedback text-red-500 text-sm">
                          {errors.lname?.message}
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-12 gap-6 mb-3">
                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                        <label
                          htmlFor="Dob"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Date Of Birth <span className="text-red-600">*</span>
                        </label>
                        <input
                          type="date"
                          id="dob"
                          autoComplete="Dob"
                          onKeyPress={(e) => {
                            e.key === "Enter" && e.preventDefault();
                          }}
                          defaultValue={Dob}
                          onChange={(e) => calculateAge(e.target.value)}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        />
                      </div>

                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                        <div className="grid grid-cols-12 gap-6">
                          <div className="col-span-6 sm:col-span-12 lg:col-span-4">
                            <label
                              htmlFor="Years"
                              className="block text-sm font-medium text-gray-700"
                            >
                              Years <span className="text-red-600">*</span>
                            </label>
                            <input
                              type="text"
                              name="Years"
                              id="Years"
                              autoComplete="Years"
                              value={Age}
                              className="mt-1 block w-full border pl-3 border-gray-300 bg-white rounded-md shadow-sm py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            />
                          </div>
                          <div className="col-span-6 sm:col-span-12 lg:col-span-4">
                            <label
                              htmlFor="Months"
                              className="block text-sm font-medium text-gray-700"
                            >
                              Months <span className="text-red-600">*</span>
                            </label>
                            <input
                              type="text"
                              name="months"
                              id="months"
                              autoComplete="Months"
                              value={Age}
                              className="mt-1 block w-full border pl-3 border-gray-300 bg-white rounded-md shadow-sm py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            />
                          </div>
                          <div className="col-span-6 sm:col-span-12 lg:col-span-4">
                            <label
                              htmlFor="Days"
                              className="block text-sm font-medium text-gray-700"
                            >
                              Days <span className="text-red-600">*</span>
                            </label>
                            <input
                              type="text"
                              name="days"
                              id="days"
                              autoComplete="Days"
                              value={Days}
                              className="mt-1 block w-full border pl-3 border-gray-300 bg-white rounded-md shadow-sm py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            />
                          </div>
                        </div>

                        {/* <label
                          htmlFor="Age"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Age <span className="text-red-600">*</span>
                        </label>
                        <div className="mt-1 relative rounded-md shadow-sm">
                          <input
                            type="text"
                            name="age"
                            id="age"
                            autoComplete="Age"
                            value={Age}
                            className="block w-full border pl-3 border-gray-300 bg-white rounded-md shadow-sm py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            placeholder="Enter Age"
                            onKeyPress={(event) => {
                              if (!/[0-9]/.test(event.key)) {
                                event.preventDefault();
                              }
                            }}
                            onChange={(e) => SetAge(e.target.value)}
                            //onChange={(e) => calculatedob(e.target.value)}
                          />
                          <div className="absolute inset-y-0 right-0 flex items-center">
                            <select
                              id="months"
                              name="months"
                              autoComplete="months"
                              value={Months}
                              //onChange={(e) => SetMonths(e.target.value)}
                              onChange={(e) =>
                                CalculateDOB({ Age }, e.target.value)
                              }
                              className="h-full py-2 pl-3 pr-7 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            >
                              <option value="Years">Years</option>
                              <option value="Months">Months</option>
                              <option value="Days">Days</option>
                            </select>
                          </div>
                        </div> */}
                      </div>
                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                        <label
                          htmlFor="Gender"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Gender <span className="text-red-600">*</span>
                        </label>
                        <select
                          id="gender"
                          autoComplete="Gender"
                          {...register("gender", {
                            required: "Select Gender",
                          })}
                          onChange={(e) => SetGender(e.target.value)}
                          className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${
                            errors.gender ? "is-invalid" : ""
                          }`}
                        >
                          <option value="">Select</option>
                          {regdata?.patregMasterData?.Gender.map(
                            (item: any, idx: any) => (
                              <option value={item} key={idx}>
                                {item}
                              </option>
                            )
                          )}
                        </select>
                        <div className="invalid-feedback text-red-500 text-sm">
                          {errors.gender?.message}
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-12 gap-6 mb-3">
                      <div className="col-span-6 sm:col-span-3 lg:col-span-6">
                        <label
                          htmlFor=" Mobile Number"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Mobile Number <span className="text-red-600">*</span>
                        </label>
                        <input
                          type="text"
                          id="mobilenumber"
                          autoComplete="Mobile Number"
                          {...register("mobilenumber", {
                            required: "Enter Mobile Number",
                          })}
                          onKeyPress={(event) => {
                            if (!/[0-9]/.test(event.key)) {
                              event.preventDefault();
                            }
                          }}
                          maxLength={10}
                          onChange={(e) => SetMnumber(e.target.value)}
                          className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${
                            errors.mobilenumber ? "is-invalid" : ""
                          }`}
                          defaultValue={router.query.mobileno}
                        />
                        <div className="invalid-feedback text-red-500 text-sm">
                          {errors.mobilenumber?.message}
                        </div>
                      </div>

                      <div className="col-span-6 sm:col-span-3 lg:col-span-6">
                        <label
                          htmlFor="Alternate Number"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Alternate Number
                        </label>
                        <input
                          type="text"
                          name="alternatenumber"
                          id="alternatenumber"
                          autoComplete="Alternate Number"
                          onKeyPress={(event) => {
                            if (!/[0-9]/.test(event.key)) {
                              event.preventDefault();
                            }
                          }}
                          maxLength={10}
                          onChange={(e) => SetAltnumber(e.target.value)}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-12 gap-6 mb-3">
                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                        <label
                          htmlFor="Blood Group"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Blood Group
                        </label>
                        <select
                          name="bloodgroup"
                          id="bloodgroup"
                          autoComplete="Blood Group"
                          onChange={(e) => SetBloodgroup(e.target.value)}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        >
                          <option value="">Select</option>
                          {regdata?.patregMasterData?.BloodGroups.map(
                            (item: any, idx: any) => (
                              <option value={item} key={idx}>
                                {item}
                              </option>
                            )
                          )}
                        </select>
                      </div>
                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                        <label
                          htmlFor="Marital Status"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Marital Status
                        </label>
                        <select
                          id="maritalstatus"
                          name="maritalstatus"
                          autoComplete="Marital Status"
                          onChange={(e) => SetMstatus(e.target.value)}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        >
                          <option value="">Select</option>
                          {regdata?.patregMasterData?.Maritalstatus.map(
                            (item: any, idx: any) => (
                              <option value={item} key={idx}>
                                {item}
                              </option>
                            )
                          )}
                        </select>
                      </div>
                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                        <label
                          htmlFor="Religion"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Religion
                        </label>
                        <select
                          name="religion"
                          id="religion"
                          autoComplete="Religion"
                          onChange={(e) => SetReligion(e.target.value)}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        >
                          <option value="">Select</option>
                          {regdata?.patregMasterData?.Religion.map(
                            (item: any, idx: any) => (
                              <option value={item} key={idx}>
                                {item}
                              </option>
                            )
                          )}
                        </select>
                      </div>
                    </div>

                    <h5 className="leading-6 font-medium text-gray-900 mb-2 mt-5">
                      Additional Patient Information
                    </h5>
                    <div className="grid grid-cols-12 gap-6 mb-3">
                      <div className="col-span-12 sm:col-span-3 lg:col-span-12">
                        <label
                          htmlFor="Location"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Address <span className="text-red-600">*</span>
                        </label>
                        <textarea
                          id="location"
                          autoComplete="Location"
                          {...register("location", {
                            required: "Enter Address",
                          })}
                          onChange={(e) => SetAddress(e.target.value)}
                          className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${
                            errors.location ? "is-invalid" : ""
                          }`}
                        ></textarea>
                        <div className="invalid-feedback text-red-500 text-sm">
                          {errors.location?.message}
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-12 gap-6 mb-3">
                      <div className="col-span-6 sm:col-span-3 lg:col-span-6 relative">
                        <label
                          htmlFor="Area"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Area <span className="text-red-600">*</span>
                        </label>
                        <input
                          type="text"
                          id="area"
                          value={Area ? Area : ""}
                          onKeyPress={(e) => {
                            e.key === "Enter" && e.preventDefault();
                          }}
                          {...register("area", {
                            required: "Enter AREA",
                          })}
                          onChange={searchLocation}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        />
                        <div className="invalid-feedback text-red-500 text-sm">
                          {errors.area?.message}
                        </div>
                        {
                          //***** Binding Search Location API Data to Area textbox ********//
                          <>
                            <ul
                              role="list"
                              className="suggestions-list  absolute top-30"
                            >
                              {LocationData?.map((item: any, index) => {
                                return (
                                  <>
                                    <li
                                      key={item.index}
                                      onClick={(e) =>
                                        showLocationDetails(
                                          item?.localityName +
                                            "|" +
                                            item?.subDistrict +
                                            "|" +
                                            item?.district +
                                            "|" +
                                            item?.state +
                                            "|" +
                                            item?.pincode
                                        )
                                      }
                                    >
                                      {item?.localityName +
                                        "," +
                                        item?.subDistrict +
                                        "," +
                                        item?.district +
                                        "," +
                                        item?.state +
                                        "," +
                                        item?.pincode}
                                    </li>
                                  </>
                                );
                              })}
                            </ul>
                          </>
                        }
                      </div>

                      <div className="col-span-6 sm:col-span-3 lg:col-span-6 relative">
                        <label
                          htmlFor="Pincode"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Pincode <span className="text-red-600">*</span>
                        </label>
                        <input
                          type="text"
                          id="pincode"
                          autoComplete="pincode"
                          maxLength={6}
                          onKeyPress={(event) => {
                            if (!/[0-9]/.test(event.key)) {
                              event.preventDefault();
                            }
                          }}
                          value={pincode ? pincode : ""}
                          {...register("pincode", {
                            required: "Enter pincode",
                          })}
                          onChange={searchpincode}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        />
                        <div className="invalid-feedback text-red-500 text-sm">
                          {errors.pincode?.message}
                        </div>
                        {
                          //***** Binding Search Pincode API Data to  Pincode textbox ********//
                          <>
                            <ul
                              role="list"
                              className="suggestions-list  absolute top-30"
                            >
                              {PincodeData?.map((pitem: any, index) => {
                                return (
                                  <>
                                    <li
                                      key={pitem.index}
                                      onClick={(e) =>
                                        showPincodeDetails(
                                          pitem?.localityName +
                                            "|" +
                                            pitem?.subDistrict +
                                            "|" +
                                            pitem?.district +
                                            "|" +
                                            pitem?.state +
                                            "|" +
                                            pitem?.pincode
                                        )
                                      }
                                    >
                                      {pitem?.localityName +
                                        "," +
                                        pitem?.subDistrict +
                                        "," +
                                        pitem?.district +
                                        "," +
                                        pitem?.state +
                                        "," +
                                        pitem?.pincode}
                                    </li>
                                  </>
                                );
                              })}
                            </ul>
                          </>
                        }
                      </div>
                    </div>
                    {
                      <div className="grid grid-cols-12 gap-6 mb-3">
                        <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                          <label
                            htmlFor="City"
                            className="block text-sm font-medium text-gray-700"
                          >
                            City
                          </label>
                          <input
                            type="text"
                            id="city"
                            autoComplete="city"
                            value={city}
                            onKeyPress={(e) => {
                              e.key === "Enter" && e.preventDefault();
                            }}
                            onChange={(e) => SetCity(e.target.value)}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            disabled
                          />
                        </div>
                        <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                          <label
                            htmlFor="State"
                            className="block text-sm font-medium text-gray-700"
                          >
                            State
                          </label>
                          <input
                            type="text"
                            id="state"
                            value={State}
                            onKeyPress={(e) => {
                              e.key === "Enter" && e.preventDefault();
                            }}
                            onChange={(e) => SetState(e.target.value)}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            disabled
                          />
                        </div>
                        <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                          <label
                            htmlFor="Country"
                            className="block text-sm font-medium text-gray-700"
                          >
                            Country
                          </label>
                          <input
                            type="text"
                            id="country"
                            value={Country}
                            autoComplete="Country"
                            onKeyPress={(e) => {
                              e.key === "Enter" && e.preventDefault();
                            }}
                            onChange={(e) => SetCountry(e.target.value)}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            disabled
                          />
                        </div>
                      </div>
                    }

                    <h5 className="leading-6 font-medium text-gray-900 mb-2 mt-5">
                      Next of Kin Information
                    </h5>
                    <div className="grid grid-cols-12 gap-6 mb-3">
                      <div className="col-span-6 sm:col-span-3 lg:col-span-6">
                        <label
                          htmlFor="Next of Kin - Name"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Name
                        </label>
                        <input
                          type="text"
                          name="kinname"
                          id="kinname"
                          autoComplete="Next of Kin - Name"
                          onKeyPress={(e) => {
                            e.key === "Enter" && e.preventDefault();
                          }}
                          onChange={(e) => SetKinname(e.target.value)}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        />
                      </div>
                      <div className="col-span-6 sm:col-span-3 lg:col-span-6">
                        <label
                          htmlFor="Next of Kin - Relation"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Relation
                        </label>
                        <input
                          type="text"
                          name="kinrelation"
                          id="kinrelation"
                          autoComplete="Next of Kin - Relation"
                          onKeyPress={(e) => {
                            e.key === "Enter" && e.preventDefault();
                          }}
                          onChange={(e) => SetKinrelation(e.target.value)}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-12 gap-6 mb-3">
                      <div className="col-span-12 sm:col-span-3 lg:col-span-12">
                        <label
                          htmlFor="Next of Kin - Address"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Address
                        </label>
                        <textarea
                          name="kinaddress"
                          id="kinaddress"
                          onChange={(e) => SetKinadd(e.target.value)}
                          autoComplete="Next of Kin - Address"
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        ></textarea>
                      </div>
                    </div>
                    <div className="grid grid-cols-12 gap-6 mb-3">
                      <div className="col-span-6 sm:col-span-3 lg:col-span-6">
                        <label
                          htmlFor="Next of Kin - Phone Number"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Phone Number
                        </label>
                        <input
                          type="text"
                          name="kinphonenumber"
                          id="kinphonenumber"
                          autoComplete="Next of Kin - Phone Number"
                          onKeyPress={(event) => {
                            if (!/[0-9]/.test(event.key)) {
                              event.preventDefault();
                            }
                          }}
                          maxLength={10}
                          onChange={(e) => SetKinpno(e.target.value)}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        />
                      </div>
                    </div>

                    <h5 className="leading-6 font-medium text-gray-900 mb-2 mt-5">
                      Identification
                    </h5>
                    <div className="grid grid-cols-12 gap-6 mb-3">
                      <div className="col-span-6 sm:col-span-3 lg:col-span-6">
                        <label
                          htmlFor="docattach"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Documents To Attach
                        </label>
                        <input
                          type="file"
                          name="docattach"
                          multiple
                          id="docattach"
                          autoComplete="docattach"
                          onChange={handleChangeFiles}
                          className="mt-1"
                        />
                      </div>
                      <div className="col-span-6 sm:col-span-3 lg:col-span-6">
                        <label
                          htmlFor="Identification Type"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Membership Type
                        </label>
                        <select
                          id="identificationtype"
                          name="identificationtype"
                          autoComplete="Identification Type"
                          onChange={(e) => SetMembershiptype(e.target.value)}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        >
                          <option value="">Select</option>
                          {regdata?.patregMasterData?.MembershipTypes.map(
                            (item: any, idx: any) => (
                              <option value={item} key={idx}>
                                {item}
                              </option>
                            )
                          )}
                        </select>
                      </div>
                    </div>
                    <h5 className="leading-6 font-medium text-gray-900 mb-2 mt-5">
                      Communication
                    </h5>
                    <div className="grid grid-cols-12 gap-6 mb-3">
                      <div className="col-span-6 sm:col-span-3 lg:col-span-6">
                        <label
                          htmlFor="Preferred Language"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Preferred Language
                        </label>
                        <select
                          id="planguage"
                          name="planguage"
                          autoComplete="Preferred Language"
                          onChange={(e) => SetLang(e.target.value)}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        >
                          <option value="">Select</option>
                          {regdata?.patregMasterData?.PreferredLanguage.map(
                            (item: any, idx: any) => (
                              <option value={item} key={idx}>
                                {item}
                              </option>
                            )
                          )}
                        </select>
                      </div>
                      <div className="col-span-6 sm:col-span-3 lg:col-span-6">
                        <label
                          htmlFor="email-address"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Email ID <span className="text-red-600">*</span>
                        </label>
                        <input
                          type="text"
                          id="emailaddress"
                          autoComplete="email-address"
                          {...register("emailaddress", {
                            required: "Enter Email Id",
                            pattern: {
                              value: /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}$/,
                              message: "Enter  Valid Email",
                            },
                          })}
                          onKeyPress={(e) => {
                            e.key === "Enter" && e.preventDefault();
                          }}
                          onChange={(e) => SetEmailid(e.target.value)}
                          className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${
                            errors.emailaddress ? "is-invalid" : ""
                          }`}
                        />
                        <div className="invalid-feedback text-red-500 text-sm">
                          {errors.emailaddress?.message}
                        </div>
                      </div>
                    </div>

                    <h5 className="leading-6 font-medium text-gray-900 mb-2 mt-5">
                      Employer Info (For Coorporate Customers)
                    </h5>
                    <div className="grid grid-cols-12 gap-6 mb-3">
                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                        <label
                          htmlFor="Name of the Employer"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Name of the Employer{" "}
                          <span className="text-red-600">*</span>
                        </label>
                        <select
                          id="Corpempname"
                          autoComplete="Name of the Employer"
                          {...register("Corpempname", {
                            required: "Enter Employee Name",
                          })}
                          onChange={(e) => SetCorpempname(e.target.value)}
                          className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${
                            errors.Corpempname ? "is-invalid" : ""
                          }`}
                        >
                          <option value="">Select</option>
                          {corporateInfo?.map((corpdata: any, idx: any) => (
                            <option value={corpdata?.employerId} key={idx}>
                              {" "}
                              {corpdata?.employerName}
                            </option>
                          ))}
                        </select>

                        <div className="invalid-feedback text-red-500 text-sm">
                          {errors.Corpempname?.message}
                        </div>
                      </div>

                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                        <label
                          htmlFor="Employer Type"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Employer Type <span className="text-red-600">*</span>
                        </label>
                        <select
                          id="Corpemptype"
                          autoComplete="Employer Type"
                          {...register("Corpemptype", {
                            required: "Select Employer Type",
                          })}
                          onChange={(e) => SetCorpemptype(e.target.value)}
                          className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${
                            errors.Corpemptype ? "is-invalid" : ""
                          }`}
                        >
                          <option value="">Select</option>
                          <option value="Corporate">Corporate</option>
                          <option value="Private">Private</option>
                          <option value="Government">Government</option>
                        </select>

                        <div className="invalid-feedback text-red-500 text-sm">
                          {errors.Corpemptype?.message}
                        </div>
                      </div>

                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                        <label
                          htmlFor="Employee ID"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Employee ID <span className="text-red-600">*</span>
                        </label>
                        <input
                          type="text"
                          id="Corpempid"
                          autoComplete="Employee ID"
                          {...register("Corpempid", {
                            required: "Enter Employee Id",
                          })}
                          onChange={(e) => SetCorpempid(e.target.value)}
                          className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${
                            errors.Corpempid ? "is-invalid" : ""
                          }`}
                        />

                        <div className="invalid-feedback text-red-500 text-sm">
                          {errors.Corpempid?.message}
                        </div>
                      </div>
                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                        <label
                          htmlFor="Supportingdoc"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Supporting document for Proof
                        </label>
                        <input
                          type="file"
                          id="Supportingdoc"
                          {...register("Supportingdoc", {
                            required: "Attach Supporting document ",
                          })}
                          className="mt-1"
                          onChange={handleChangeFiles1}
                        />

                        <div className="invalid-feedback text-red-500 text-sm">
                          {errors.Supportingdoc?.message}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="pt-5 pr-5">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={cancelClick}
                      className="inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:col-start-1 sm:text-sm mr-2"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="bg-cyan-600 border border-transparent rounded-md shadow-sm py-2 px-4 inline-flex justify-center text-sm font-medium text-white hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500  shadow-cyan-500/50"
                    >
                      Save
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>

      {/* // picture modal */}

      <Transition.Root show={picture} as={Fragment}>
        <Dialog
          as="div"
          className="fixed z-10 inset-0 overflow-y-auto"
          onClose={setPicture}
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
            {/* This element is to trick the browser into centering the modal contents. */}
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
              <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-sm sm:w-full sm:p-6">
                <div>
                  <div className="mt-3 text-center sm:mt-5">
                    <Dialog.Title
                      as="h3"
                      className="text-lg leading-6 font-medium text-gray-900"
                    >
                      Change Photo
                    </Dialog.Title>
                    <div className="mt-2">
                      <div className="flex flex-wrap">
                        <div className="w-full">
                          <ul
                            className="flex mb-0 list-none flex-wrap pt-3 pb-4 flex-row"
                            role="tablist"
                          >
                            <li className="-mb-px mr-2 last:mr-0 flex-auto text-center">
                              <a
                                className={
                                  "text-xs font-bold uppercase px-5 py-3 shadow-lg rounded block leading-normal " +
                                  (openTab === 1
                                    ? "text-teal-500 bg-" + color + "-600"
                                    : "text-" + color + "-600 bg-white")
                                }
                                onClick={(e) => {
                                  e.preventDefault();
                                  setOpenTab(1);
                                }}
                                data-toggle="tab"
                                href="#link1"
                                role="tablist"
                              >
                                webcam
                              </a>
                            </li>
                            <li className="-mb-px mr-2 last:mr-0 flex-auto text-center">
                              <a
                                className={
                                  "text-xs font-bold uppercase px-5 py-3 shadow-lg rounded block leading-normal " +
                                  (openTab === 2
                                    ? "text-teal-500 bg-" + color + "-600"
                                    : "text-" + color + "-600 bg-white")
                                }
                                onClick={(e) => {
                                  e.preventDefault();
                                  setOpenTab(2);
                                }}
                                data-toggle="tab"
                                href="#link2"
                                role="tablist"
                              >
                                Attachment
                              </a>
                            </li>
                          </ul>
                          <div className="relative flex flex-col min-w-0 break-words bg-white w-full mb-6 shadow-lg rounded">
                            <div className="px-4 py-5 flex-auto">
                              <div className="tab-content tab-space">
                                <div
                                  className={openTab === 1 ? "block" : "hidden"}
                                  id="link1"
                                >
                                  <div>
                                    {!image ? (
                                      <div>
                                        <Webcam
                                          audio={false}
                                          ref={webcamRef}
                                          screenshotFormat="image/jpeg"
                                          videoConstraints={videoConstraints}
                                        />
                                      </div>
                                    ) : (
                                      <img src={image} alt="test-ilustartion" />
                                    )}
                                    <br />
                                    <button
                                      className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                                      onClick={() =>
                                        !image ? capture() : setImage(undefined)
                                      }
                                    >
                                      {!image ? "Capture photo" : "Take photo"}
                                    </button>
                                  </div>
                                  <div className="mt-5 sm:mt-6 flex">
                                    <button
                                      type="button"
                                      className="mr-3 inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                                      onClick={() => setPicture(false)}
                                    >
                                      Close
                                    </button>
                                    <button
                                      type="button"
                                      className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                                      onClick={handlePicture}
                                    >
                                      Upload
                                    </button>
                                  </div>
                                </div>
                                {/* tab1 */}
                                <div
                                  className={openTab === 2 ? "block" : "hidden"}
                                  id="link2"
                                >
                                  <input type="file" onChange={changeHandler} />
                                  <div className="mt-5 sm:mt-6 flex">
                                    <button
                                      type="button"
                                      className="mr-3 inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                                      onClick={() => setPicture(false)}
                                    >
                                      Close
                                    </button>
                                    <button
                                      type="button"
                                      className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                                      onClick={handleSubmission}
                                    >
                                      Upload
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition.Root>
    </>
  );
}
