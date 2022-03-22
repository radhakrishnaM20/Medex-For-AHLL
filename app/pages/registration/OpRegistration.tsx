import axios from "axios";
import { useRouter } from "next/router";
import { exit } from "process";
import React, { useState } from "react";
import iamService from "../../services/iam.service";
import OPOrdersInfo from "../../services/OPordersinfo.service";
import regdata from "../../public/data/registration_masters.json";
//import { uuid } from "uuidv4";
import blobservice from "../../services/blob.service";
import { nanoid } from "nanoid";
import moment from "moment";
import { useForm } from "react-hook-form";
//require("moment-precise-range-plugin");

export default function OpRegistration() {
  //console.log(data.patregMasterData.Titles);
  const { register, handleSubmit, formState } = useForm();
  const { errors } = formState;
  const router = useRouter();
  const [PTitle, SetPTitle] = useState("");
  const [FName, SetFname] = useState("");
  const [MName, SetMname] = useState("");
  const [LName, SetLname] = useState("");
  const [Mnumber, SetMnumber] = useState("");
  const [Altnumber, SetAltnumber] = useState("");
  const [Dob, SetDob] = useState<any>("");
  const [Age, SetAge] = useState<any>("");
  const [Months, SetMonths] = useState("");
  const [Gender, SetGender] = useState("");
  // kin states
  const [Kinname, SetKinname] = useState("");
  const [Kinrelation, SetKinrelation] = useState("");
  const [Kinadd, SetKinadd] = useState("");
  const [Kinpno, SetKinpno] = useState("");
  // Additional Patient Information
  const [Address, SetAddress] = useState("");
  const [Area, SetArea] = useState("");
  const [City, SetCity] = useState("");
  const [State, SetState] = useState("");
  const [Country, SetCountry] = useState("");
  const [Pincode, SetPincode] = useState("");
  const [Bloodgroup, SetBloodgroup] = useState("");
  const [Mstatus, SetMstatus] = useState("");
  const [Religion, SetReligion] = useState("");
  const [fileList, setFileList] = useState<any>("");
  const [Membershiptype, SetMembershiptype] = useState("");
  const [Lang, SetLang] = useState("");
  const [Emailid, SetEmailid] = useState("");
  const [changesrc, setSrc] = useState("");
  const [isFilePicked, setIsSelected] = useState<any>("false");
  let orderdate = Math.round(new Date().getTime() / 1000).toString();
  console.log("mnths:" + Months);
  //calculating  Age Based on selected Date
  const calculateAge = async (dob: any) => {
    var today = new Date();
    var birthDate = new Date(dob);

    SetDob(birthDate);
    var Y = "Years";
    var M = "Months";
    var D = "Day's";
    var ddiff = Math.floor(today.getFullYear() - birthDate.getFullYear());
    var diff = Math.floor(today.getTime() - birthDate.getTime());

    var day = 1000 * 60 * 60 * 24;

    var days = Math.floor(diff / day);
    var months = Math.floor(days / 31);
    var years = Math.floor(months / 12);

    if (years > 0) {
      SetAge(ddiff);
      SetMonths(Y);
    } else if (months > 0 && months < 12) {
      SetAge(months);
      SetMonths(M);
    } else {
      SetAge(days);
      SetMonths(D);
    }
  };

  //Cancel Button Function
  const cancelClick = async () => {
    router.push("/");
  };

  //Convert Date into epoch
  const pdob = new Date(Dob).valueOf() / 1000;
  console.log("dob:" + pdob);
  console.log("dob1:" + Dob);

  //Document Upload Handle Change Function
  const handleChangeFiles = (event: any) => {
    setFileList(event.target.files);
    alert(event.target.files[0].name);
    alert(event.target.files[1].name);

    setIsSelected(true);
  };

  //saveRegistration Function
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
        age: Age + " " + Months,
        zipcode: Pincode,
        city: City,
        title: PTitle,
        dobInEpoch: pdob,
        gender: Gender,
        dp: "ii",
        centerId: "10",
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
          pincode: Pincode,
          nationality: "N/A",
          country: Country,
        },
        temporaryAddress: {
          address: Address,
          address1: Area,
          state: State,
          pincode: Pincode,
          nationality: "N/A",
          country: Country,
        },
        isCurrentAddressPermanent: false,
        heightInCm: "N/A",
        weightInKg: "N/A",
        bmi: 0,
        bloodGroup: Bloodgroup,
        communication: Lang,
        employment: true,
        isPriorityCase: true,
        capturePicture: "No",
      },
    };
    // console.log("obj:" + JSON.stringify(object));
    // upload multiple Documents

    //formData.append("uuid", uuid());
    alert(fileList.length);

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
      // alert(JSON.stringify(data));
      const imguploadresult = await blobservice.uploadBlob(data);
      const result1 = JSON.parse(JSON.stringify(imguploadresult));
      //console.log("imgresult:" + result1);
      setSrc(result1.data.data.blobUrl);
      alert(result1.data.data.blobUrl + i);
      //alert(result1.data.data.thumbnailUrl + i);
    }
    // upload multiple  Documents End

    const res = await iamService.addUser(object);
    const result = JSON.parse(JSON.stringify(res.data));

    //now performing the collection of OP Registration Fee
    let billingObject = {
      patientId: result.user.appUserId,
      itemList: [
        {
          itemId: "29671ec7-fbc3-4124-82c3-baf8c90dfd18",
          serviceType: {
            serviceTypeId: "1",
            serviceTypeName: "consultation",
          },
          itemDetails: {
            itemDetailsId: 100,
            itemDetailsName: "OP Registration",
            itemDetailsSpecification: "General Physician",
          },
          location: {
            locationId: "12",
            locationName: "KpHb Colony",
          },
          price: 650,
          quantity: 0,
          isPaymentRequired: "true",
          isRemoved: "false",
          others: "",
        },
      ],
      orderTotalPrice: "650",
      orderDate: orderdate,
      discountAmount: "0",
      couponDetails: "0",
      patientDetails: [
        {
          patientName: "RK",
          mobileNo: Mnumber,
          emailId: Emailid,
          address: Address + ", " + Area + ", " + Country,
        },
      ],
      status: "Open",
    };

    //calling registration fee collection method
    const billingres = await OPOrdersInfo.OPRegistrationFee(billingObject);
    // console.log(billingres);
    alert("AHLL Order Id : " + billingres.data.ahllOrderId);
    const searchResult = await iamService.searchUserByPhoneNumber(Mnumber);
    const pregdetails = JSON.parse(JSON.stringify(searchResult.data.users));
    localStorage.setItem(
      "pdetails",
      JSON.stringify(pregdetails[0].appUserInfo)
    );
    localStorage.setItem("appuserid", pregdetails[0].appUserId);
    // console.log("pdetails : "+localStorage.getItem('pdetails'));
    // console.log('appuserid : '+localStorage.getItem('appuserid'));
    //now redirecting the new order(visit) page
    router.push("/registration/PatientNewvisit");
  };
  // Save Registartion Function End

  return (
    <>
      <form onSubmit={handleSubmit(saveRegistration)}>
        <div className="bg-white">
          <div className="mx-auto py-6">
            <div className="mx-auto">
              <div className="max-full mx-auto">
                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-3 sm:px-6">
                  Pre Registration
                </h3>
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
                          Title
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
                          {regdata.patregMasterData.Titles.map(
                            (item: any, idx: any) => (
                              <option value={item}>{item}</option>
                            )
                          )}
                        </select>

                        <div className="invalid-feedback text-red-500">
                          {errors.title?.message}
                        </div>
                      </div>
                      <div className="col-span-12 sm:col-span-6 lg:col-span-3">
                        <label
                          htmlFor="Full Name"
                          className="block text-sm font-medium text-gray-700"
                        >
                          First Name
                        </label>
                        <input
                          type="text"
                          id="fullname"
                          autoComplete="address-level1"
                          {...register("firstname", {
                            required: "Enter Fristname",
                          })}
                          onChange={(e) => SetFname(e.target.value)}
                          className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${
                            errors.firstname ? "is-invalid" : ""
                          }`}
                        />
                        <div className="invalid-feedback text-red-500">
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
                          autoComplete="address-level2"
                          {...register("mname", {
                            required: "Enter Middle Name",
                          })}
                          onChange={(e) => SetMname(e.target.value)}
                          className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${
                            errors.mname ? "is-invalid" : ""
                          }`}
                        />
                        <div className="invalid-feedback text-red-500">
                          {errors.mname?.message}
                        </div>
                      </div>
                      <div className="col-span-12 sm:col-span-6 lg:col-span-3">
                        <label
                          htmlFor="Last Name"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Last Name
                        </label>
                        <input
                          type="text"
                          id="lname"
                          autoComplete="address-level3"
                          {...register("lname", {
                            required: "Enter Last Name",
                          })}
                          onChange={(e) => SetLname(e.target.value)}
                          className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${
                            errors.lname ? "is-invalid" : ""
                          }`}
                        />
                        <div className="invalid-feedback text-red-500">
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
                          Date Of Birth
                        </label>
                        <input
                          type="date"
                          id="dob"
                          autoComplete="Dob"
                          {...register("dob", {
                            required: "Select Date Of Birth",
                          })}
                          onChange={(e) => calculateAge(e.target.value)}
                          className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${
                            errors.dob ? "is-invalid" : ""
                          }`}
                        />
                        <div className="invalid-feedback text-red-500">
                          {errors.dob?.message}
                        </div>
                      </div>
                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                        <label
                          htmlFor="Age"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Age
                        </label>
                        <div className="mt-1 relative rounded-md shadow-sm">
                          <input
                            type="text"
                            name="age"
                            id="age"
                            autoComplete="Age"
                            defaultValue={Age}
                            className="block w-full border pl-3 border-gray-300 bg-white rounded-md shadow-sm py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            placeholder="Enter Age"
                            onChange={(e) => SetAge(e.target.value)}
                          />
                          <div className="absolute inset-y-0 right-0 flex items-center">
                            <select
                              id="months"
                              name="months"
                              autoComplete="months"
                              value={Months}
                              onChange={(e) => SetMonths(e.target.value)}
                              className="focus:ring-indigo-500 focus:border-indigo-500 h-full py-2 pl-3 pr-7 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            >
                              <option value="Years">Years</option>
                              <option value="Months">Months</option>
                              <option value="Day's">Day's</option>
                            </select>
                          </div>
                        </div>
                      </div>
                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                        <label
                          htmlFor="Gender"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Gender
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
                          {regdata.patregMasterData.Gender.map(
                            (item: any, idx: any) => (
                              <option value={item}>{item}</option>
                            )
                          )}
                        </select>
                        <div className="invalid-feedback text-red-500">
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
                          Mobile Number
                        </label>
                        <input
                          {...register("mobilenumber", {
                            required: "Enter Mobile Number",
                          })}
                          type="text"
                          id="mobilenumber"
                          maxLength={20}
                          autoComplete="Mobile Number"
                          //maxLength={10}
                          onChange={(e) => SetMnumber(e.target.value)}
                          className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${
                            errors.mobilenumber ? "is-invalid" : ""
                          }`}
                        />
                        <div className="invalid-feedback text-red-500">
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
                          onChange={(e) => SetAltnumber(e.target.value)}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          //required
                        />
                      </div>
                    </div>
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
                          onChange={(e) => SetKinname(e.target.value)}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          //required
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
                          onChange={(e) => SetKinrelation(e.target.value)}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          //required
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
                          //required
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
                          onChange={(e) => SetKinpno(e.target.value)}
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          // required
                        />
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
                          Address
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
                        <div className="invalid-feedback text-red-500">
                          {errors.location?.message}
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-12 gap-6 mb-3">
                      <div className="col-span-12 sm:col-span-3 lg:col-span-12">
                        <label
                          htmlFor="Area"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Area
                        </label>
                        <textarea
                          id="area"
                          autoComplete="Area"
                          {...register("area", {
                            required: "Enter Area",
                          })}
                          onChange={(e) => SetArea(e.target.value)}
                          className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${
                            errors.area ? "is-invalid" : ""
                          }`}
                        ></textarea>
                        <div className="invalid-feedback text-red-500">
                          {errors.area?.message}
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-12 gap-6 mb-3">
                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                        <label
                          htmlFor="City"
                          className="block text-sm font-medium text-gray-700"
                        >
                          City
                        </label>
                        <select
                          id="city"
                          autoComplete="City"
                          {...register("city", {
                            required: "Select City",
                          })}
                          onChange={(e) => SetCity(e.target.value)}
                          className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${
                            errors.city ? "is-invalid" : ""
                          }`}
                        >
                          <option value="">Select</option>
                          <option value="Hyderabad">Hyderabad</option>
                          <option value="Vijayawada">Vijayawada</option>
                        </select>

                        <div className="invalid-feedback text-red-500">
                          {errors.city?.message}
                        </div>
                      </div>
                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                        <label
                          htmlFor="State"
                          className="block text-sm font-medium text-gray-700"
                        >
                          State
                        </label>
                        <select
                          id="state"
                          autoComplete="State"
                          {...register("state", {
                            required: "Select State",
                          })}
                          onChange={(e) => SetState(e.target.value)}
                          className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${
                            errors.state ? "is-invalid" : ""
                          }`}
                        >
                          <option value="">Select</option>
                          <option value="Telangana">Telangana</option>
                          <option value="Andhrapadesh">Andhrapadesh</option>
                        </select>
                        <div className="invalid-feedback text-red-500">
                          {errors.state?.message}
                        </div>
                      </div>
                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                        <label
                          htmlFor="Country"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Country
                        </label>
                        <select
                          id="country"
                          {...register("country", {
                            required: "Select Country",
                          })}
                          autoComplete="Country"
                          onChange={(e) => SetCountry(e.target.value)}
                          className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${
                            errors.country ? "is-invalid" : ""
                          }`}
                        >
                          <option value="">Select</option>
                          <option value="India">India</option>
                        </select>
                        <div className="invalid-feedback text-red-500">
                          {errors.country?.message}
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-12 gap-6 mb-3">
                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                        <label
                          htmlFor="Pincode"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Pincode
                        </label>
                        <input
                          type="text"
                          id="pincode"
                          {...register("pincode", {
                            required: "Enter Pincode",
                          })}
                          autoComplete="Pincode"
                          maxLength={6}
                          onChange={(e) => SetPincode(e.target.value)}
                          className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${
                            errors.pincode ? "is-invalid" : ""
                          }`}
                        />
                        <div className="invalid-feedback text-red-500">
                          {errors.pincode?.message}
                        </div>
                      </div>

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
                          //required
                        >
                          <option value="">Select</option>
                          {regdata.patregMasterData.BloodGroups.map(
                            (item: any, idx: any) => (
                              <option value={item}>{item}</option>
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
                          //required
                        >
                          <option value="">Select</option>
                          {regdata.patregMasterData.Maritalstatus.map(
                            (item: any, idx: any) => (
                              <option value={item}>{item}</option>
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
                          //required
                        >
                          <option value="">Select</option>
                          {regdata.patregMasterData.Religion.map(
                            (item: any, idx: any) => (
                              <option value={item}>{item}</option>
                            )
                          )}
                        </select>
                      </div>
                    </div>
                    <h5 className="leading-6 font-medium text-gray-900 mb-2 mt-5">
                      Identification
                    </h5>
                    <div className="grid grid-cols-12 gap-6 mb-3">
                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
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
                      <div className="col-span-6 sm:col-span-3 lg:col-span-4">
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
                          //required
                        >
                          <option value="">Select</option>
                          {regdata.patregMasterData.MembershipTypes.map(
                            (item: any, idx: any) => (
                              <option value={item}>{item}</option>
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
                          //required
                        >
                          <option value="">Select</option>
                          {regdata.patregMasterData.PreferredLanguage.map(
                            (item: any, idx: any) => (
                              <option value={item}>{item}</option>
                            )
                          )}
                        </select>
                      </div>
                      <div className="col-span-6 sm:col-span-3 lg:col-span-6">
                        <label
                          htmlFor="email-address"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Email ID
                        </label>
                        <input
                          type="text"
                          id="emailaddress"
                          autoComplete="email-address"
                          {...register("emailaddress", {
                            pattern: {
                              value: /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}$/,
                              message: "Enter  Valid Email",
                            },
                          })}
                          onChange={(e) => SetEmailid(e.target.value)}
                          className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${
                            errors.emailaddress ? "is-invalid" : ""
                          }`}
                        />
                        <div className="invalid-feedback text-red-500">
                          {errors.emailaddress?.message}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="pt-5">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={cancelClick}
                      className="inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:col-start-1 sm:text-sm mr-2"
                    >
                      Cancel
                    </button>
                    <button
                      //onClick={saveRegistration}
                      type="submit"
                      className="bg-cyan-600 border border-transparent rounded-md shadow-sm py-2 px-4 inline-flex justify-center text-sm font-medium text-white hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500  shadow-lg shadow-cyan-500/50"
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
    </>
  );
}
