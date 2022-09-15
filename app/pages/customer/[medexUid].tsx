//@ts-nocheck
import { Dialog, Transition, Listbox } from "@headlessui/react";
import {
    CheckIcon,
    ChevronDownIcon,
    PaperClipIcon,
} from "@heroicons/react/outline";

import Router, { useRouter } from "next/router";
import React, { Fragment, useEffect, useState } from "react";
import userinfo from "../../services/getAppUserId.service";
import regdata from "../../public/data/registration_masters.json";
import OPOrdersInfo from "../../services/OPordersinfo.service";
import iamService from "../../services/iam.service";
import moment from "moment";
import { useForm } from "react-hook-form";
import searchloc from "../../services/locationsearch.service";
import { Tab, Tabs, TabList, TabPanel } from "react-tabs";
import "react-tabs/style/react-tabs.css";
//import { route } from "next/dist/server/router";
import blobservice from "../../services/blob.service";
import { nanoid } from "nanoid";
import { dateNew } from "../../components/Billing/ReUsableFunctions";
import { MedexOrderType } from "../../models/MedexOrder";
import Openorders from "../registration/Openorders";
import { useAppSelector } from "../../redux/hooks";
import Wallet from "../../components/wallet/wallet";
import DepositPanel from "../../components/Deposits/DepositPanel";
import CustomerWalletHistory from "../../components/Billing/CustomerWalletHistory";
import { dobInEpochToAge } from "../../utilities/commons";
import { email } from "@sideway/address";

class TabNames {
    static CUSTOMER_DETAILS = "Customer Details";
    static ORDERS = "Orders";
    static DEPOSITS = "Deposits";
    static Wallet = "Wallet";
    static Appointments = "Appointments";
}

export default function MedexUid({ color }: any, e: any) {
    let facilityId = localStorage.getItem("facilityId");
    //console.log(localStorage.getItem("facilityId"));
    const { register, handleSubmit, formState, setValue } = useForm();
    const { errors } = formState;
    const [Otype, SetOtype] = useState("");
    const [userdatafull, setUserData] = useState<any>("");
    const [AppUserId, SetAppUserId] = useState<string>();
    const [MedexUid, SetMedexUid] = useState<string>();
    const [AppUserDisplayId, SetAppUserDisplayId] = useState<string>();
    const [PTitle, SetPTitle] = useState<string>();
    const [FName, SetFname] = useState<string>();
    const [MName, SetMname] = useState<string>();
    const [LName, SetLname] = useState<string>();
    const [Dob, SetDob] = useState<any>();
    const [Age, SetAge] = useState<any>();
    const [Months, SetMonths] = useState<string>();
    const [Gender, SetGender] = useState<string>();
    const [Mnumber, SetMnumber] = useState<string>();
    const [Altnumber, SetAltnumber] = useState<string>();
    const [Kinname, SetKinname] = useState<string>();
    const [Kinrelation, SetKinrelation] = useState<string>();
    const [kinaddress, SetKinadd] = useState<string>("");
    const [kinphno, SetKinpno] = useState<string>("");
    const [Address, SetAddress] = useState<string>();
    const [Area, SetArea] = useState<string>();
    const [Pincode, SetPincode] = useState<string>("");
    const [City, SetCity] = useState<string>();
    const [State, SetState] = useState<string>();
    const [Country, SetCountry] = useState<string>();
    const [Bloodgroup, SetBloodgroup] = useState<string>();
    const [Mstatus, SetMstatus] = useState<string>();
    const [Religion, SetReligion] = useState<string>();
    const [attcheddoc, SetDocattach] = useState<string>("");
    const [membertype, SetMembershiptype] = useState<string>("");
    const [DpPhoto, SetDpPhoto] = useState<string>("");
    const [Lang, SetLanguage] = useState<string>();
    const [Emailid, SetEmailid] = useState<string>();
    const [LocationData, setLocationData] = useState([]);
    const [PincodeData, setPincodeData] = useState([]);
    const [Prisamuhid, SetPrisamuhid] = useState("");
    const [getFlowType, setGetFlowType] = useState("");
    const [selectedCheckout, setSelectedCheckout] = useState({});
    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );

    //router check
    const routerNew = useRouter();
    routerNew.query?.showPackage;

    // Tabs
    const [tabs, setTabs] = useState<any>([
        { name: TabNames.CUSTOMER_DETAILS, href: '#', current: true },
        { name: TabNames.ORDERS, href: '#', current: false },
        { name: TabNames.DEPOSITS, href: '#', current: false },
        { name: TabNames.Wallet, href: '#', current: false },
        { name: TabNames.Appointments, href: '#', current: false },
    ]);


    // corporate

    const [Corpempname, SetCorpempname] = useState<any>("");
    const [Corpempid, SetCorpempid] = useState<any>("");
    const [Corpemptype, SetCorpemptype] = useState<any>("");
    const [CorpempFile, setcorpempFile] = useState<any>("");
    const [isFilePicked1, setIsSelected1] = useState<any>("false");
    const [corporateInfo, SetCorporateInfo] = useState([]);
    const [Corpempupload, setCorpempupload] = useState<any>([]);
    const [patientData, setPatientData] = useState([]);
    const [registrationInfo, setRegistrationInfo] = useState<any>();
    //******Get Corporate Data API**********//

    const getCorporateInfo = async () => {
        const corpInfo = await iamService.getCorporates();
        const result = JSON.parse(JSON.stringify(corpInfo));
        SetCorporateInfo(result.data.employers);
        console.log("result :: ", result);
    };
    const handleChangeFiles1 = (event: any) => {
        setcorpempFile(event.target.files[0]);
        setIsSelected1(true);
    };
    const router = useRouter();
    console.log(router, "router");

    const patientNumber = patientData?.data?.user?.appUserInfo?.mobileNumber;

    const displayuserDetails = async () => {
        const { medexUid } = router.query;
        const userInfo = await userinfo.getMedexUser(medexUid);
        // const userInfo = await userinfo.getAppUserInfo(router.query.appuserid);
        const patientData = JSON.parse(JSON.stringify(userInfo));
        setPatientData(patientData);
        console.log("patient dataaaaaaaa", patientData);
        if (patientData?.data?.user?.employerInfo) {
            SetOtype(MedexOrderType.CORPORATE_AGREEMENT);
            setSelectedCheckout({
                title: "Corporate",
                disabled: true,
                value: null,
            });
        } else {
            SetOtype(MedexOrderType.RETAIL);
            setSelectedCheckout({
                title: "Retail",
                disabled: true,
                value: null,
            });
        }

        SetAppUserId(patientData?.data?.user?.appUserId);
        SetAppUserDisplayId(patientData?.data?.user?.appUserDisplayId);
        SetMedexUid(patientData?.data?.user?.medexUID);
        SetPTitle(patientData?.data?.user?.appUserInfo?.title);
        SetFname(patientData?.data?.user?.appUserInfo?.firstName);
        SetMname(patientData?.data?.user?.appUserInfo?.middleName);
        SetLname(patientData?.data?.user?.appUserInfo?.lastName);
        SetDob(patientData?.data?.user?.appUserInfo?.dobInEpoch);
        SetGender(patientData?.data?.user?.appUserInfo?.gender);
        SetMnumber(patientData?.data?.user?.appUserInfo?.mobileNumber);
        console.log(Mnumber, `patientData?.data?.user?.appUserInfo?.mobileNumber`)
        SetAltnumber(patientData?.data?.user?.appUserInfo?.alternativeMobileNumber);
        SetKinname(
            patientData?.data?.user?.appUserInfo?.personalInfo?.relativeName
        );
        SetKinrelation(
            patientData?.data?.user?.appUserInfo?.personalInfo?.relationType
        );
        SetAddress(patientData?.data?.user?.appUserInfo?.permanentAddress?.address);
        SetArea(patientData?.data?.user?.appUserInfo?.permanentAddress?.address1);
        SetPincode(patientData?.data?.user?.appUserInfo?.permanentAddress?.pincode);
        SetCity(patientData?.data?.user?.appUserInfo?.city);
        SetState(patientData?.data?.user?.appUserInfo?.permanentAddress?.state);
        SetCountry(patientData?.data?.user?.appUserInfo?.permanentAddress?.country);
        SetBloodgroup(patientData?.data?.user?.appUserInfo?.bloodGroup);
        SetMstatus(
            patientData?.data?.user?.appUserInfo?.personalInfo?.maritalStatus
        );
        SetReligion(patientData?.data?.user?.appUserInfo?.personalInfo?.religion);
        SetLanguage(patientData?.data?.user?.appUserInfo?.communication);
        SetEmailid(
            patientData?.data?.user?.appUserInfo?.communication?.emailId
                ? patientData?.data?.user?.appUserInfo?.communication?.emailId
                : patientData?.data?.user?.appUserInfo?.email
        );
        SetCorpempname(patientData?.data?.user?.employerInfo?.employerName);
        SetCorpempid(patientData?.data?.user?.employerInfo?.employerId);
        SetCorpemptype(
            patientData?.data?.user?.appUserInfo?.employerInfo?.employerType
        );
        setCorpempupload(patientData?.data?.user?.employerInfo?.documents);
        SetDpPhoto(
            patientData?.data?.user?.appUserInfo?.dp ||
            patientData?.data?.user?.appUserInfo?.capturePicture
        );
        const patage = patientData?.data?.user?.appUserInfo?.age
            .toString()
            .split(",");
        // alert(patage);
        SetAge(patage[0]);
        console.log("age:" + Age);
        SetMonths("Years" || patage[1]);
        // setUserData
        // (userInfo.data.user);
        SetPrisamuhid(patientData?.data?.user?.prismUHID);
        setRegistrationInfo({ registrationFeeRequired: patientData?.data?.user?.registrationInfo?.registrationFeeRequired, registrationFee: patientData?.data?.user?.registrationInfo?.registrationFee })
    };
    console.log("puhid:" + Prisamuhid);
    //**** calculating DOB Based on Age***//
    const CalculateDOB = async (patientage: any, agetype: any) => {
        //alert("ok"+agetype);
        let diffdays = "" as any;
        let newdob = "" as any;
        let finaldob = "" as any;
        SetMonths(agetype);
        if (agetype === "Years") {
            diffdays = patientage.Age * 365; //computing in days
            newdob = new Date(new Date().setDate(new Date().getDate() - diffdays));
        }
        if (agetype === "Months") {
            // alert("patientage.Age " + patientage.Age);
            diffdays = patientage.Age * 30; //computing in days
            newdob = new Date(new Date().setDate(new Date().getDate() - diffdays));
        }
        if (agetype === "Day's") {
            diffdays = patientage.Age; //computing in days
            newdob = new Date(new Date().setDate(new Date().getDate() - diffdays));
        }
        finaldob = moment(newdob).format("yyyy-MM-DD");
        SetDob(finaldob);
        // alert("New Dob : " + Dob);
    };


    console.log(Mnumber, `Mnumber`)


    //***Calculating Patient Age****//
    const editPatientdob = async (dob: any) => {
        const today = new Date();
        const newStartDate = new Date(dob);
        const newEndDate = new Date(today);
        let result = moment(newEndDate).diff(newStartDate, "days");
        // alert(result);
        //****days calculation****//
        if (result < 30) {
            SetAge(Math.floor(result));
            SetMonths("Day's");
        }
        if (result > 30 && result < 365) {
            SetAge(Math.floor(result / 30));
            SetMonths("Months");
        }
        if (result > 365) {
            SetAge(Math.floor(result / 365));
            SetMonths("Years");
        }
        const pedob = new Date(dob).valueOf() / 1000;
        // alert("Months : "+Months)
        SetDob(pedob);
    };
    console.log("Set DpPhoto :: " + DpPhoto);
    const [open, setOpen] = useState(false);
    const [copen, csetOpen] = useState(false);
    //picture popup
    //****Convert Date into epoch***//

    //************** Search Location  Function Starts ***********//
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
        SetCity(e.split("|")[1]);
        SetState(e.split("|")[3]);
        SetPincode(e.split("|")[4]);
        setValue("pincode", e.split("|")[4]);
        SetArea(e.split("|")[0]);
    };
    //********** Search Location Function End ***********//

    //********* Search Pincode Function Starts **********//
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

    //********** Search Pincode Function End ************//
    //********** Update Patient Information Function Starts **********//
    const updatePatientinfo = async () => {
        let object = {
            appUserId: AppUserId || "{}",
            appUserInfo: {
                name: PTitle + "." + FName + " " + MName + " " + LName,
                firstName: FName,
                middleName: MName,
                lastName: LName,
                email: Emailid,
                mobileNumber: Mnumber,
                alternativeMobileNumber: Altnumber,
                age: Age + "," + Months,
                zipcode: Pincode,
                city: City,
                title: PTitle,
                dobInEpoch: Dob,
                gender: Gender,
                dp: DpPhoto,
                centerId: facilityId,
                personalInfo: {
                    maritalStatus: Mstatus,
                    mothersMaidenName: "N/A",
                    religion: Religion,
                    relationType: Kinrelation,
                    relativeName: Kinname,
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
                    pincode: Pincode,
                    state: State,
                    nationality: "N/A",
                    country: Country,
                },
                temporaryAddress: {
                    address: Address,
                    address1: Area,
                    pincode: Pincode,
                    state: State,
                    nationality: "N/A",
                    country: Country,
                },
                employerInfo: {
                    employeeId: Corpempid,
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
                capturePicture: DpPhoto,
            },
        };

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
        //********** upload multiple  Documents End ********//

        //    alert("appuserid : " + JSON.stringify(object));
        //****** Calling Update Patient Inforamtion API ******//
        //const res = await iamService.updateUser(object);
        alert(JSON.stringify(object));
        //const result = JSON.parse(JSON.stringify(res.data));
        //alert(result.message);
        Router.push("/registration/Info?appuserid=" + AppUserId);
        setOpen(false);
    };
    //********* Update Patient Information Function End *******//

    console.log(`mobileNumberMnumber`, Mnumber)


    useEffect(() => {
        displayuserDetails();
        getCorporateInfo();

    }, [router]);

    const Placeorder = async (e: any) => {
        console.log(e.value, "tagetValue")
        let flowName = e.value;
        // let flowName = e.target.value;
        console.log(flowName, "values of flow");
        let employerInfo: any = null;
        if (flowName === MedexOrderType.CORPORATE_AGREEMENT) {
            employerInfo = {
                employerId: Corpempid,
                employerName: Corpempname,
                //employerType: Corpemptype,
                employerAddress: "",
                employeeIdentityDocuments: Corpempupload,
            };
        }
        let billingObject = {
            patientId: AppUserId,
            patientDetails: [
                {
                    patientName: FName + " " + LName,
                    mobileNo: Mnumber,
                    emailId: Emailid,
                    age: Age + "," + Months,
                    gender: Gender,
                    address:
                        Address +
                        ", " +
                        Area +
                        ", " +
                        State +
                        ", " +
                        City +
                        ", " +
                        Country +
                        ", " +
                        Pincode,
                    medexUid: MedexUid,
                    appUserId: AppUserId,
                    appUserDisplayId: AppUserDisplayId,

                    //prisamuhid: Prisamuhid,
                },
            ],
            orderType: flowName,
            employerInfo: employerInfo,
            facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
            registrationInfo: {
                registrationFee: registrationInfo?.registrationFee,
                registrationFeeRequired: registrationInfo?.registrationFeeRequired
            }
        };
        console.log(billingObject, "billingObject")
        const visitdetails = await OPOrdersInfo.PatientNewVisit(billingObject);

        //alert("billingObject : " + JSON.stringify(billingObject));
        //alert("AHLL Visit Id : " + visitdetails.data.ahllVisitId);
        // Router.push(
        //   "../billing/AllComponentViewPage?visitId=" + visitdetails.data.ahllVisitId
        // );
        // alert("AHLL Visit Id : " + flowName);
        if (flowName === MedexOrderType.DEPOSIT) {
            Router.push({
                pathname: "/Deposits/createDeposit",
                query: { visitId: visitdetails.data.ahllVisitId },

            });
        }

        if (flowName === MedexOrderType.RETAIL) {
            Router.push(
                "../billing/retailBill?visitId=" + visitdetails.data.ahllVisitId
            );
        }
        // alert("AHLL Visit Id : " + flowName);

        if (flowName === MedexOrderType.CORPORATE_AGREEMENT) {
            Router.push(
                "../billing/corporatebill?visitId=" + visitdetails.data.ahllVisitId
            );
        }

        if (flowName === MedexOrderType.CUSTOM) {
            Router.push(
                "../billing/viewCustomPage?visitId=" + visitdetails.data.ahllVisitId
            );
        }
    };


    function classNames(...classes: any) {
        return classes.filter(Boolean).join(" ");
    }

    const myDate = new Date(Dob * 1000);
    const pedate = moment(myDate).utc(true).format("YYYY-MM-DD");

    function onTabSelected(tab) {
        setTabs(tabs.map((t) => {
            t.current = t.name === tab.name
            return t;
        }))
    }

    const renderSelectedTab = () => {
        const selectedTab = tabs.find(t => t.current)
        switch (selectedTab.name) {
            case TabNames.CUSTOMER_DETAILS:
                return <div className="p-2 grid grid-cols-4">
                    <div className="bg-white shadow overflow-hidden sm:rounded-lg mb-4 col-span-4 mx-2">
                        {/*<div className="px-4 py-5 sm:px-6">*/}
                        {/*    <h3 className="text-lg font-medium leading-6 text-gray-900">Customer Information</h3>*/}
                        {/*    <p className="mt-1 max-w-2xl text-sm text-gray-500">Personal details of the customer.</p>*/}
                        {/*</div>*/}
                        <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
                            <dl className="sm:divide-y sm:divide-gray-200">
                                <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:py-5">
                                    <dt className="text-sm font-medium text-gray-500">Full name</dt>
                                    <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">{FName}</dd>
                                </div>
                                <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:py-5">
                                    <dt className="text-sm font-medium text-gray-500">UHID</dt>
                                    <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">{Prisamuhid}</dd>
                                </div>
                                <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:py-5">
                                    <dt className="text-sm font-medium text-gray-500">Contact Details</dt>
                                    <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">{Mnumber} | {Emailid}</dd>
                                </div>
                                <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:py-5">
                                    <dt className="text-sm font-medium text-gray-500">Gender & Age</dt>
                                    <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">{Gender} | {dobInEpochToAge(Dob)}</dd>
                                </div>
                                <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:py-5">
                                    <dt className="text-sm font-medium text-gray-500">Address</dt>
                                    <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
                                        {Address}
                                    </dd>
                                </div>
                            </dl>
                        </div>
                    </div>

                    {Otype === MedexOrderType.CORPORATE_AGREEMENT ? (
                        <div className="bg-white shadow overflow-hidden sm:rounded-lg col-span-4 mx-2">
                            <div className="px-4 py-5 sm:px-6">
                                <h3 className="text-lg leading-6 font-medium text-gray-900">
                                    Sponsor Information
                                </h3>
                                <p className="mt-1 max-w-2xl text-sm text-gray-500">
                                    Customer can avail packages sponsored by the Employer.
                                </p>
                            </div>
                            <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
                                <dl className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-">
                                    <div className="sm:col-span-1">
                                        <dt className="text-sm font-medium text-gray-500">
                                            Sponsor Name
                                        </dt>
                                        <dd className="mt-1 text-sm text-gray-900">
                                            {Corpempname}
                                        </dd>
                                    </div>
                                    <div className="sm:col-span-1">
                                        <dt className="text-sm font-medium text-gray-500">
                                            Employee ID
                                        </dt>
                                        <dd className="mt-1 text-sm text-gray-900">
                                            {" "}
                                            {Corpempid}
                                        </dd>
                                    </div>
                                    <div className="sm:col-span-2">
                                        <dt className="text-sm font-medium text-gray-500">
                                            Supporting Documents
                                        </dt>
                                        <dd className="mt-1 text-sm text-gray-900">
                                            {Corpempupload.map((doc) => (
                                                <ul
                                                    role="list"
                                                    className="border border-gray-200 rounded-md divide-y divide-gray-200"
                                                >
                                                    <li className="pl-3 pr-4 py-3 flex items-center justify-between text-sm">
                                                        <div className="w-0 flex-1 flex items-center">
                                                            <PaperClipIcon
                                                                className="flex-shrink-0 h-5 w-5 text-gray-400"
                                                                aria-hidden="true"
                                                            />
                                                            <span className="ml-2 flex-1 w-0 truncate">
                                                                {doc.name}
                                                            </span>
                                                        </div>
                                                        <div className="ml-4 flex-shrink-0">
                                                            <a
                                                                href={doc.url}
                                                                target="_blank"
                                                                className="font-medium text-indigo-600 hover:text-indigo-500"
                                                            >
                                                                Open
                                                            </a>
                                                        </div>
                                                    </li>
                                                </ul>
                                            ))}
                                        </dd>
                                    </div>
                                </dl>
                            </div>
                        </div>
                    ) : null}
                </div>
            case TabNames.ORDERS:
                return <Openorders
                    patientData={patientData}
                    getFlowType={setGetFlowType}
                />
            case TabNames.DEPOSITS:
                return <DepositPanel Mnumber={Mnumber} />
            case TabNames.Wallet:
                return <CustomerWalletHistory patientDatqa={patientData} patientNumber={patientNumber} />
            case TabNames.Appointments:
                return <div></div>
        }
    }

    return (
        <>
            <div className="bg-background h-full">
                <div className="bg-primary-100 border-b">
                    <div className="p-6 grid grid-cols-7 gap-4">
                        <div className="sm:col-span-2">
                            <dt className="text-sm font-medium text-gray-500">
                                Customer Name
                            </dt>
                            <dd className="mt-1 text-2xl text-gray-900">
                                {FName + " " + LName}
                            </dd>
                        </div>
                        <div className="sm:col-span-2">
                            <dt className="text-sm font-medium text-gray-500">
                                UHID
                            </dt>
                            <dd className="mt-1 text-sm text-gray-900">
                                {Prisamuhid}
                                {/* {PTitle + "." + FName + " " + MName + " " + LName} */}
                            </dd>
                        </div>
                        <div className="sm:col-span-2">
                            <dt className="text-sm font-medium text-gray-500">
                                Date Of Birth
                            </dt>
                            <dd className="mt-1 text-sm text-gray-900 capitalize">
                                {" "}
                                {Gender} | {dobInEpochToAge(Dob)}
                            </dd>
                        </div>
                        <div className="sm:col-span-1 flex justify-items-end ml-20">
                            <button
                                type="button"
                                onClick={() =>
                                    router.push({
                                        pathname: `https://users.play.medeintegra.app/user/edit/${MedexUid}`,
                                        query: AppUserId,
                                    })
                                }
                                className="text-white bg-cyan-500 hover:bg-cyan-800 focus:ring-4 focus:ring-cyan-300 font-medium rounded-full text-sm p-2.5 text-center inline-flex items-center mr-2 dark:bg-cyan-600 dark:hover:bg-cyan-700 dark:focus:ring-cyan-800"
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-4 w-4"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                    />
                                </svg>
                                <span className="px-4">Edit</span>
                            </button>
                        </div>
                    </div>
                </div>

                <div className=" bg-white p-4 border-b border-gray-200 pb-5 sm:flex sm:items-center sm:justify-between">
                    <h3 className="text-lg font-medium leading-6 text-gray-900">Customer Dashboard</h3>
                    <div className="mt-3 sm:mt-0 sm:ml-4 flex flex-row gap-x-4">
                        <button
                            value={MedexOrderType.DEPOSIT}
                            onClick={(e) => {
                                Placeorder(e.target);
                            }}
                            className="inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                        >
                            Create Deposit
                        </button>
                        <button
                            value={MedexOrderType.CUSTOM}
                            onClick={(e) => {
                                Placeorder(e.target);
                            }}
                            type="button"
                            className="inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                        >
                            Custom Bill
                        </button>
                        {
                            Otype === MedexOrderType.CORPORATE_AGREEMENT ? <button
                                value={MedexOrderType.CORPORATE_AGREEMENT}
                                onClick={(e) => {
                                    Placeorder(e.target);
                                }}
                                type="button"
                                className="inline-flex items-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                            >
                                Corporate Bill
                            </button> : ""
                        }
                        <button
                            value={MedexOrderType.RETAIL}
                            onClick={(e) => {
                                Placeorder(e.target);
                            }}
                            type="button"
                            className="inline-flex items-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                        >
                            Retail Bill
                        </button>
                    </div>
                </div>

                <div className="mx-auto h-full bg-background overflow-hidden grid grid-cols-8 gap-6 mb-4">
                    <div className="col-span-8 sm:col-span-8 lg:col-span-8">
                        <div className="text-left" style={{ minHeight: "350px" }}>
                            <div>
                                <div className="sm:hidden">
                                    <label htmlFor="tabs" className="sr-only">
                                        Select a tab
                                    </label>
                                    {/* Use an "onChange" listener to redirect the user to the selected tab URL. */}
                                    <select
                                        id="tabs"
                                        name="tabs"
                                        className="block w-full rounded-md border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                                        defaultValue={tabs.find((tab) => tab.current).name}
                                    >
                                        {tabs.map((tab) => (
                                            <option key={tab.name}>{tab.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="hidden sm:block">
                                    <nav
                                        className="relative z-0 flex divide-x divide-gray-200 rounded-lg shadow"
                                        aria-label="Tabs">
                                        {tabs.map((tab, tabIdx) => (
                                            <a
                                                key={tab.name}
                                                onClick={() => onTabSelected(tab)}
                                                className={classNames(
                                                    tab.current ? 'text-gray-900' : 'text-gray-500 hover:text-gray-700',
                                                    tabIdx === 0 ? 'rounded-l-lg' : '',
                                                    tabIdx === tabs.length - 1 ? 'rounded-r-lg' : '',
                                                    'group relative min-w-0 flex-1 overflow-hidden bg-white py-4 px-4 text-sm font-medium text-center hover:bg-gray-50 focus:z-10'
                                                )}
                                                aria-current={tab.current ? 'page' : undefined}
                                            >
                                                <span>{tab.name}</span>
                                                <span
                                                    aria-hidden="true"
                                                    className={classNames(
                                                        tab.current ? 'bg-indigo-500' : 'bg-transparent',
                                                        'absolute inset-x-0 bottom-0 h-0.5'
                                                    )}
                                                />
                                            </a>
                                        ))}
                                    </nav>
                                </div>
                            </div>

                            <div>
                                {renderSelectedTab()}
                            </div>
                        </div>
                    </div>
                    <div className="h-full col-span-12 sm:col-span-12 lg:col-span-3">
                        <div className="bg-white shadow rounded-md">
                            {routerNew.query?.showPackage === "hide" ? <div /> : null}
                        </div>
                    </div>
                </div>
            </div>

            <Transition.Root show={open} as={Fragment}>
                <Dialog
                    as="div"
                    className="fixed z-10 inset-0 overflow-y-auto"
                    onClose={() => null}
                >
                    <div
                        className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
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
                            <div
                                className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle max-w-5xl sm:p-6">
                                <form onSubmit={handleSubmit(updatePatientinfo)}>
                                    <div>
                                        <div className="mt-3 text-left sm:mt-5 mb-3">
                                            <Dialog.Title
                                                as="h3"
                                                className="text-lg leading-6 font-medium text-gray-900"
                                            >
                                                Edit Patient Details
                                            </Dialog.Title>
                                        </div>
                                    </div>
                                    <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                                        <div className="px-4 py-5 sm:px-6">
                                            <h5 className="leading-6 font-medium text-gray-900 mb-3">
                                                Basic Information :{" "}
                                                {PTitle + "." + FName + " " + MName + " " + LName}
                                            </h5>

                                            <div className="flex justify-end my-3">
                                                <img
                                                    className="w-20 h-20 bg-gray-300 rounded-full flex-shrink-0 shadow-md"
                                                    src={DpPhoto}
                                                    alt=""
                                                    onError={(e: any) => {
                                                        e.target.onerror = null;
                                                        e.target.src = "../images/df.png";
                                                    }}
                                                />
                                            </div>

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
                                                        defaultValue={PTitle}
                                                        {...register("title", {
                                                            required: "Select Title",
                                                        })}
                                                        onChange={(e) => SetPTitle(e.target.value)}
                                                        className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${errors.title ? "in-valid" : ""
                                                            }`}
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
                                                        defaultValue={FName}
                                                        autoComplete="address-level1"
                                                        {...register("firstname", {
                                                            required: "Enter Frist Name",
                                                        })}
                                                        onKeyPress={(e) => {
                                                            e.key === "Enter" && e.preventDefault();
                                                        }}
                                                        onChange={(e) => SetFname(e.target.value)}
                                                        className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${errors.firstname ? "is-invalid" : ""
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
                                                        defaultValue={MName}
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
                                                        defaultValue={LName}
                                                        autoComplete="address-level3"
                                                        {...register("lname", {
                                                            required: "Enter Last Name",
                                                        })}
                                                        onChange={(e) => SetLname(e.target.value)}
                                                        onKeyPress={(e) => {
                                                            e.key === "Enter" && e.preventDefault();
                                                        }}
                                                        className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${errors.lname ? "is-invalid" : ""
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
                                                        Date Of Birth{" "}
                                                        <span className="text-red-600">*</span>
                                                    </label>
                                                    <input
                                                        type="date"
                                                        id="dob"
                                                        autoComplete="Dob"
                                                        defaultValue={pedate}
                                                        {...register("dob", {
                                                            required: "Select Date Of Birth",
                                                        })}
                                                        onChange={(e) => editPatientdob(e.target.value)}
                                                        onKeyPress={(e) => {
                                                            e.key === "Enter" && e.preventDefault();
                                                        }}
                                                        className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${errors.dob ? "is-invalid" : ""
                                                            }`}
                                                    />
                                                    <div className="invalid-feedback text-red-500 text-sm">
                                                        {errors.dob?.message}
                                                    </div>
                                                </div>
                                                <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                                                    <label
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
                                                            className="block w-full border pl-3 border-gray-300 bg-white rounded-md shadow-sm py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                                            placeholder="Enter Age"
                                                            onKeyPress={(event) => {
                                                                if (!/[0-9]/.test(event.key)) {
                                                                    event.preventDefault();
                                                                }
                                                            }}
                                                            value={Age}
                                                            //value={Age}
                                                            onChange={(e) => SetAge(e.target.value)}
                                                        />
                                                        <div className="absolute inset-y-0 right-0 flex items-center">
                                                            <label htmlFor="months" className="sr-only">
                                                                Months
                                                            </label>
                                                            <select
                                                                id="months"
                                                                name="months"
                                                                autoComplete="months"
                                                                defaultValue={Months}
                                                                value={Months}
                                                                // onChange={(e) => SetMonths(e.target.value)}
                                                                onChange={(e) =>
                                                                    CalculateDOB({ Age }, e.target.value)
                                                                }
                                                                className="focus:ring-indigo-500 focus:border-indigo-500 h-full py-2 pl-3 pr-7 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                                            >
                                                                <option value="Years">Years</option>
                                                                <option value="Months">Months</option>
                                                                <option value="Day's">Day&#39;s</option>
                                                            </select>
                                                        </div>
                                                    </div>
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
                                                        defaultValue={Gender}
                                                        {...register("gender", {
                                                            required: "Select Gender",
                                                        })}
                                                        onChange={(e) => SetGender(e.target.value)}
                                                        className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${errors.gender ? "is-invalid" : ""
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
                                                        Mobile Number{" "}
                                                        <span className="text-red-600">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        id="mobilenumber"
                                                        autoComplete="Mobile Number"
                                                        defaultValue={Mnumber}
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
                                                        className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${errors.mobilenumber ? "is-invalid" : ""
                                                            }`}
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
                                                        defaultValue={Altnumber}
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
                                                        defaultValue={Bloodgroup}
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
                                                        defaultValue={Mstatus}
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
                                                        defaultValue={Religion}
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
                                                        defaultValue={Address}
                                                        {...register("location", {
                                                            required: "Enter Address",
                                                        })}
                                                        onChange={(e) => SetAddress(e.target.value)}
                                                        className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${errors.location ? "is-invalid" : ""
                                                            }`}
                                                    ></textarea>
                                                    <div className="invalid-feedback text-red-500 text-sm">
                                                        {errors.location?.message}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-12 gap-6 mb-3">
                                                <div className="col-span-6 sm:col-span-3 lg:col-span-6">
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
                                                        {...register("area", {
                                                            required: "Enter Area",
                                                        })}
                                                        onKeyPress={(e) => {
                                                            e.key === "Enter" && e.preventDefault();
                                                        }}
                                                        onChange={searchLocation}
                                                        className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                                    />
                                                    <div className="invalid-feedback text-red-500 text-sm">
                                                        {errors.area?.message}
                                                    </div>
                                                    {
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
                                                        value={Pincode ? Pincode : ""}
                                                        {...register("pincode", {
                                                            required: "Enter Pincode",
                                                        })}
                                                        onChange={searchpincode}
                                                        className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                                    />
                                                    <div className="invalid-feedback text-red-500 text-sm">
                                                        {errors.pincode?.message}
                                                    </div>
                                                    {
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
                                                    x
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
                                                    <input
                                                        type="text"
                                                        id="city"
                                                        value={City}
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
                                                        defaultValue={Kinname}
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
                                                        defaultValue={Kinrelation}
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
                                                        onKeyPress={(e) => {
                                                            e.key === "Enter" && e.preventDefault();
                                                        }}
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
                                                        id="docattach"
                                                        autoComplete="docattach"
                                                        onChange={(e) => SetDocattach(e.target.value)}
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
                                                        defaultValue={Lang}
                                                        onChange={(e) => SetLanguage(e.target.value)}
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
                                                        defaultValue={Emailid}
                                                        {...register("emailaddress", {
                                                            required: "Enter Email Id",
                                                            pattern: {
                                                                value:
                                                                    /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}$/,
                                                                message: "Enter  Valid Email",
                                                            },
                                                        })}
                                                        onKeyPress={(e) => {
                                                            e.key === "Enter" && e.preventDefault();
                                                        }}
                                                        onChange={(e) => SetEmailid(e.target.value)}
                                                        className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${errors.emailaddress ? "is-invalid" : ""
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
                                                        defaultValue={Corpempname}
                                                        autoComplete="Name of the Employer"
                                                        {...register("Corpempname", {
                                                            required: "Enter Employee Name",
                                                        })}
                                                        onChange={(e) => SetCorpempname(e.target.value)}
                                                        className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${errors.Corpempname ? "is-invalid" : ""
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
                                                        Employer Type{" "}
                                                        <span className="text-red-600">*</span>
                                                    </label>
                                                    <select
                                                        id="Corpemptype"
                                                        autoComplete="Employer Type"
                                                        defaultValue={Corpemptype}
                                                        {...register("Corpemptype", {
                                                            required: "Select Employer Type",
                                                        })}
                                                        onChange={(e) => SetCorpemptype(e.target.value)}
                                                        className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${errors.Corpemptype ? "is-invalid" : ""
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
                                                        defaultValue={Corpempid}
                                                        autoComplete="Employee ID"
                                                        {...register("Corpempid", {
                                                            required: "Enter Employee Id",
                                                        })}
                                                        onChange={(e) => SetCorpempid(e.target.value)}
                                                        className={`mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm${errors.Corpempid ? "is-invalid" : ""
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
                                    <div className="flex justify-end mt-5">
                                        <button
                                            type="button"
                                            className="mr-2 inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 sm:mt-0 sm:col-start-1 sm:text-sm"
                                            onClick={() => setOpen(false)}
                                        >
                                            Cancel
                                        </button>
                                        {/* edit process               */}
                                        <button
                                            type="submit"
                                            className="bg-cyan-600 border border-transparent rounded-md shadow-sm py-2 px-4 inline-flex justify-center text-sm font-medium text-white hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500"
                                        >
                                            Save
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </Transition.Child>
                    </div>
                </Dialog>
            </Transition.Root>
            <Transition.Root show={copen} as={Fragment}>
                <Dialog
                    as="div"
                    className="fixed z-10 inset-0 overflow-y-auto"
                    onClose={() => null}
                >
                    <div
                        className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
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
                            <div
                                className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle max-w-5xl sm:p-6">
                                <Dialog.Title
                                    as="h3"
                                    className="text-lg leading-6 font-medium text-gray-900 mb-4"
                                >
                                    Communication Settings
                                </Dialog.Title>
                                <div className="grid grid-cols-12 gap-6 mb-4">
                                    <div className="col-span-6 sm:col-span-4">
                                        <label
                                            htmlFor="first-name"
                                            className="block text-sm font-medium text-gray-700"
                                        >
                                            Preferred Language
                                        </label>
                                        <select
                                            className="mt-1 block w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
                                            <option value="Telugu">Telugu</option>
                                            <option value="Hindi">Hindi</option>
                                        </select>
                                    </div>
                                </div>
                                <h3 className="text-lg my-4">Registration</h3>
                                <div className="flex flex-col">
                                    <div className="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
                                        <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
                                            <div
                                                className="shadow overflow-hidden border-b border-gray-200 sm:rounded-lg">
                                                <table className="min-w-full divide-y divide-gray-200">
                                                    <thead className="bg-gray-50">
                                                        <tr>
                                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                                Communication
                                                            </th>
                                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                                <input type="checkbox" /> SMS
                                                            </th>
                                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                                <input type="checkbox" /> Email
                                                            </th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        <tr>
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                                New IP Patient Welcome Message
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                                <input type="checkbox" />
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                                <input type="checkbox" />
                                                            </td>
                                                        </tr>
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <h3 className="text-lg my-4">Billing</h3>
                                <div className="flex flex-col">
                                    <div className="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
                                        <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
                                            <div
                                                className="shadow overflow-hidden border-b border-gray-200 sm:rounded-lg">
                                                <table className="min-w-full divide-y divide-gray-200">
                                                    <thead className="bg-gray-50">
                                                        <tr>
                                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                                Communication
                                                            </th>
                                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                                <input type="checkbox" /> SMS
                                                            </th>
                                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                                <input type="checkbox" /> Email
                                                            </th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        <tr>
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                                Email Bills (Manually)
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                                <input type="checkbox" />
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                                <input type="checkbox" />
                                                            </td>
                                                        </tr>
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
                                    <button
                                        type="button"
                                        className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                                        onClick={() => csetOpen(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="button"
                                        className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                                    >
                                        Save
                                    </button>
                                </div>
                            </div>
                        </Transition.Child>
                    </div>
                </Dialog>
            </Transition.Root>
        </>
    );
}
