import React, { useEffect, useState } from "react";
import { nanoid, customAlphabet } from "nanoid";
import blobService from "../../services/blob.service";
import { useForm, Controller } from "react-hook-form";
import moment from "moment";
import Loader from "../Billing/Loader";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import AlertMesseages from "../Billing/AlertMesseages";
import { useAppSelector } from "../../redux/hooks";
// import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
// import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
// import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
// import TextField from '@mui/material/TextField';
// import dayjs, { Dayjs } from 'dayjs';
import usersService from "../../services/users.service";
import { useRouter } from "next/router";
// import Datetime from 'react-datetime';

import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
// import "react-datepicker/dist/react-datepicker.css";
// import 'bootstrap/dist/css/bootstrap.min.css';

import ahllWalletService from "../../services/walletService.service";

const PatientDeath = () => {
    const {
        handleSubmit,
        control,
        getValues,
        reset,
        formState: { errors },
    } = useForm();
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    // const [value, setValue] = useState<Dayjs | null>(null);//dayjs(new Date())
    const [patientDeath, setPatientDeath] = useState<any>({ deactivateType: "", remarks: "", documents: [], deactivatedAt: "", deathInEpoch: moment(new Date()).unix(), reason: "", reportedBy: "", mobileNo: "", address: "", relation: "", appId: "", appUserId: "", medexUID: "", isApproximate: false });
    const [patientDeathEnable, setPatientDeathEnable] = useState<any>(false);
    const [hidePatientDeath, setHidePatientDeath] = useState<any>(false);
    const [deathReasons, setDeathReasons] = useState([]);
    const [hours, setHours] = useState<any>([]);
    const [minutes, setMinutes] = useState<any>([]);
    const [displayDateTimePicker, setDisplayDateTimePicker] = useState(false);
    const [titleDataValue, setTitleDatavalue] = useState("");
    const [open, setOpen] = useState(false);
    var now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());

    const [deathDateValue, setDeathDateValue] = useState(new Date());//now.toISOString().slice(0, 16) //moment(new Date()).format("DD/MM/yyyy hh:mm")
    const [alertMessage, setAlertMessage] = useState("");
    const [alertMessageStatus, setAlertMessageStatus] = useState(false);

    var dateValue: any;
    console.log(deathDateValue, "deathDateValue");
    const uploadDeathDocuments = async (event: any) => {
        setLoading(true);
        const file = event.target.files;
        let reader = new FileReader();
        reader.readAsDataURL(file[0]);
        reader.onload = (e) => {
            const imageData = { file: e.target?.result };
            setPatientDeath({ ...patientDeath, deathCertificate: imageData });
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
        let docSchema = {
            name: result?.data?.data?.extraInfo?.fileOriginalName,
            url: result?.data?.data?.blobUrl
        }
        patientDeath.documents.push(docSchema);
        setPatientDeath(patientDeath);
        console.log(patientDeath, result, "patientDeath");
        setLoading(false);
        if (result?.data?.data?.blobUrl === '' || result?.data?.data?.blobUrl === undefined || result?.data?.data?.blobUrl === null) {
            setAlertMessage("Failed to upload a file.Please try again");
            setAlertMessageStatus(true);
        }
        else {
            setAlertMessage("File uploaded successfully.");
            setAlertMessageStatus(true);
        }

    };

    const handleChange = (date: any) => {
        var now = new Date();
        now.setMinutes(now.getMinutes() - now.getTimezoneOffset());

        let nowEpoch = moment(now.toISOString().slice(0, 16)).unix();
        let DeathDateTime = moment(date).unix();
        if (nowEpoch < DeathDateTime) {
            setTitleDatavalue("Future dates are not allowed");
            setOpen(true);
            // console.log(JSON.stringify(moment(date)), nowEpoch, DeathDateTime, "deathDateValue01");
            // alert(JSON.stringify(moment(date).toISOString().slice(0, 16)));
        }
        else {
            setPatientDeath({ ...patientDeath, deathInEpoch: moment(date).unix() });
            console.log(JSON.stringify(date), nowEpoch, DeathDateTime, "deathDateValue11");
            setDeathDateValue(date);
        }
    }


    const dateHandler = (time: any) => {
        // setValue(time)
        //     setPatientDeath({ ...patientDeath, deathInEpoch: moment(time?.$d).unix() });
        //     // alert(moment(time?.$d).unix());
        //     console.log(moment(time?.$d), time, "length");
        //     var now = new Date();
        //     now.setMinutes(now.getMinutes() - now.getTimezoneOffset());

        //    let nowEpoch= moment(now.toISOString().slice(0, 16)).unix();
        //    let DeathDateTime= moment(time?.$d).unix();

        //    const dt = new Date(time);
        //    dt.setMinutes(dt.getMinutes() - dt.getTimezoneOffset());
        //    console.log(dt,"deathDateValue01");

        //    if(nowEpoch<=DeathDateTime)
        //    {
        //     console.log(JSON.stringify(moment(time?.$d)),nowEpoch,DeathDateTime, "deathDateValue1");
        //     alert(JSON.stringify(moment(time?.$d).toISOString().slice(0, 16)));
        //    }
        //    else{
        //     console.log(JSON.stringify(time?.$d),nowEpoch,DeathDateTime, "deathDateValue11");
        //    }
        console.log(moment(time).unix(), "deathDateValue1");
        setDeathDateValue(time);
    }
    const getHours = async () => {
        for (let i = 0; i < 24; i++) {
            hours.push(i);
        }
        setHours(hours);
    }
    const getMinutes = async () => {
        for (let i = 5; i < 60; i = i + 5) {
            minutes.push(i);
        }
        setMinutes(minutes);
    }

    let getScopes: any = [];

    getScopes = useAppSelector(
        (state: any) => state?.preferences
    );

    const getPreferencesByDeathReason = async () => {

        if (getScopes?.length > 0) {
            const scopesFromPreference = getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.DEATH_REASON);
            console.log(scopesFromPreference, " preferenceTypes");
            setDeathReasons(scopesFromPreference?.[0]?.preferenceInfo?.reasons)
        }


        //     const preferenceTypes = await iamService.getPreferenceByPreferenceType(
        //         PREFERENCE_TYPES.DEATH_REASON
        //     );
        //     console.log(preferenceTypes?.preferenceInfo?.reasons, "preferenceTypes");
        //     setDeathReasons(preferenceTypes?.preferenceInfo?.reasons);
    }

    const getUserDetailsByMedexID = async (medexId: any) => {
        const getUserData = await usersService.getMedexUser(medexId);
        setPatientDeath({ ...patientDeath, appId: getUserData?.appId, appUserId: getUserData?.appUserId, medexUID: getUserData?.medexUID });
    }

    function checkIsApproximate(e: any) {
        setPatientDeath({ ...patientDeath, isApproximate: e.target.checked });
    }
    const onChangeMobileNo = async (e: any) => {
        var regex = /^[0-9]*$/;
        let isValid = regex.test(e);

        if (isValid === true) {
            setPatientDeath({ ...patientDeath, mobileNo: e });
        }
        else {
            setPatientDeath({ ...patientDeath, mobileNo: '' });
            setAlertMessage("Please Enter Numeric Values Only");
            setAlertMessageStatus(true);
        }
    }

    useEffect(() => {
        getPreferencesByDeathReason();
        getUserDetailsByMedexID(router?.query?.medexUid);
        getHours();
        getMinutes();
    }, [getScopes?.length])

    function cancelEvent() {
        router.push(`/customer/${patientDeath?.medexUID}`);
        // setPatientDeath({...patientDeath, remarks: "", deathCertificate: "", deathCertificateUrl: "", deathDate: "", deathInEpoch: "", deathReason: "", reportedBy: "", mobileNo: "", address: "", relation: "",isApproximate:false })
        // alert('cancelled');
        // console.log(patientDeath,"cnacelled");
    }

    const updatePatientDeath = async (e: any) => {
        // alert(e);
        console.log(e, "EEE");
        let currentDateTime = moment().unix();

        setLoading(true);
        if (patientDeath?.deactivateType === null || patientDeath?.deactivateType === undefined || patientDeath?.deactivateType === "") {
            setAlertMessage("Please Select Deactivate Type");
            setAlertMessageStatus(true);
            setLoading(false);
            return;
        }
        else if (patientDeath?.deathInEpoch === "" || patientDeath?.deathInEpoch === null || patientDeath?.deathInEpoch === undefined) {
            setAlertMessage("Please Select Death Date");
            setAlertMessageStatus(true);
            setLoading(false);
            return;
        }
        else if (patientDeath?.deathInEpoch > currentDateTime) {
            setAlertMessage("Death Date Should Not Be More Then Today");
            setAlertMessageStatus(true);
            setLoading(false);
            return;
        }
        else if (patientDeath?.deathReason === null || patientDeath?.deathReason === undefined || patientDeath?.deathReason === "") {
            setAlertMessage("Please Select Death Reason");
            setAlertMessageStatus(true);
            setLoading(false);
            return;
        }
        else if (patientDeath?.reportedBy === null || patientDeath?.reportedBy === undefined || patientDeath?.reportedBy === "") {
            setAlertMessage("Please Enter Reported By");
            setAlertMessageStatus(true);
            setLoading(false);
            return;
        }
        else if (patientDeath?.mobileNo === null || patientDeath?.mobileNo === undefined || patientDeath?.mobileNo === "") {
            setAlertMessage("Please Enter Mobile No");
            setAlertMessageStatus(true);
            setLoading(false);
            return;
        }
        else {
            const patientDeathSchema = {
                appId: patientDeath?.appId,
                appUserId: patientDeath?.appUserId,
                medexUID: patientDeath?.medexUID,
                deactivatedInfo: {
                    type: patientDeath?.deactiveType,
                    deactivatedAt: patientDeath?.deathInEpoch,
                    reason: patientDeath?.deathReason,
                    remarks: patientDeath?.remarks,
                    reportedBy: {
                        name: patientDeath?.reportedBy,
                        mobileNo: patientDeath?.mobileNo,
                        address: patientDeath?.address,
                        relation: patientDeath?.relation
                    },
                    isApproximate: patientDeath?.isApproximate,
                    documents: patientDeath?.documents,
                }
            }
            console.log(patientDeathSchema, 'patientDeathSchema');
            const addUser = await usersService.addUser(patientDeathSchema);
            console.log(addUser, "addUser");
            if (addUser?.appId === "" || addUser?.appId === null || addUser?.appId === undefined) {
                setAlertMessage("Death Information Is Failed To Update.Please Try Again Once.");
                setAlertMessageStatus(true);
            }
            else {
                setAlertMessage("Death Information Updated Successfully.");
                setAlertMessageStatus(true);
            }
        }
        setLoading(false);
        router.push(`/customer/${patientDeath?.medexUID}`);
    }
    return (
        <>
            <form
                onSubmit={handleSubmit(updatePatientDeath)}
                className="space-y-6 pb-8 container mt-4"
            >
                <div className="bg-white px-4 py-5 shadow sm:rounded-lg sm:p-6">
                    <div className="mt-5 space-y-6 md:col-span-3 md:mt-0">
                        <div className="mt-5 md:col-span-1 md:mt-0">
                            <div className="grid grid-cols-9 gap-x-20 gap-y-6">
                                <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                    <label
                                        htmlFor="deactivateType"
                                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                    >
                                        Deactivate Type<span className="text-red-700">*</span>
                                    </label>
                                    <Controller
                                        render={({ field }) => (
                                            <select
                                                {...field}
                                                id="deactivateType"
                                                name="deactivateType"
                                                autoComplete="deactivateType"
                                                onChange={(e) => {
                                                    setPatientDeath({ ...patientDeath, deactivateType: e.target.value }); field.onChange(
                                                        e.target.value
                                                    );
                                                }}
                                                className="block w-full border-0 p-0 text-sm text-gray-500 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                            >
                                                <option value="">SELECT</option>
                                                <option value="Death">Death</option>
                                                <option value="Others">Others</option>
                                            </select>
                                        )}
                                        name="deactivateType"
                                        control={control}
                                        rules={{ required: true }}
                                    />
                                    {errors.deactivateType && errors.deactivateType.type === "required" && (
                                        <p role="alert" className="text-red-500 text-sm pt-3">
                                            Deactivate Type is required
                                        </p>
                                    )}
                                </div>
                                <div className="relative col-span-6 sm:col-span-3 px-3 py-2 ">
                                    <div>

                                        <label
                                            htmlFor="deactivateType"
                                            className="absolute -top-2 left-2 -mt-px inline-block  px-1 text-xs font-medium text-gray-900"
                                        >
                                            Deactivate Date<span className="text-red-700">*</span>
                                        </label>

                                        <Controller
                                            render={({ field }) => (
                                                <div>
                                                    <DatePicker className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                        selected={deathDateValue}
                                                        onChange={(e) => { handleChange(e) }}
                                                        showTimeSelect
                                                        timeFormat="HH:mm"
                                                        timeIntervals={15}
                                                        timeCaption="time"
                                                        dateFormat="dd/MM/yyyy hh:mm aa"
                                                        maxDate={new Date()}
                                                    />
                                                    {/* <Datetime value={deathDateValue} onOpen={() => console.log('calender Open')} onChange={(e) => { dateHandler(e) }} />
                                                    <svg onClick={() => setDisplayDateTimePicker(true)} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6">
                                                        <path stroke-linecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                                                    </svg> */}
                                                </div>
                                                // <input type="datetime-local" id="meeting-time"
                                                //     name="meeting-time"
                                                //     onChange={(e) => {
                                                //         dateHandler(e)
                                                //     }}
                                                // ></input>
                                                // <input type="datetime-local" id="deactivate-datetime"
                                                //     className="rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm capitalize"
                                                //     name="appointment-datetime"
                                                //     placeholder='select date and time'
                                                //     value={deathDateValue}
                                                //     onChange={(newValue) => {
                                                //         dateHandler(newValue)
                                                //     }}
                                                // />
                                            )}
                                            name="deactivateAt"
                                            control={control}
                                            rules={{ required: true }}
                                        />

                                        {((errors.deathInEpoch) && errors.deathInEpoch?.type === "required") && (
                                            <p role="alert" className="text-red-500 text-sm pt-3">
                                                deactive Date is required
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                    <label
                                        htmlFor="deathReason"
                                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                    >
                                        Death Reason<span className="text-red-700">*</span>
                                    </label>
                                    <Controller
                                        render={({ field }) => (
                                            <select
                                                {...field}
                                                id="deathReason"
                                                name="deathReason"
                                                autoComplete="deathReason"
                                                onChange={(e) => {
                                                    setPatientDeath({ ...patientDeath, deathReason: e.target.value }); field.onChange(
                                                        e.target.value
                                                    );
                                                }}
                                                className="block w-full border-0 p-0 text-sm text-gray-500 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                            >
                                                <option value="">SELECT</option>
                                                {deathReasons?.map((list: any, idx: any) => (
                                                    <option key={idx} value={list}>
                                                        {list}
                                                    </option>
                                                ))}
                                            </select>
                                        )}
                                        name="deathReason"
                                        control={control}
                                        rules={{ required: true }}
                                    />
                                    {errors.deathReason && errors.deathReason.type === "required" && (
                                        <p role="alert" className="text-red-500 text-sm pt-3">
                                            death Reason is required
                                        </p>
                                    )}
                                </div>

                            </div>
                        </div>
                        <div className="mt-5 md:col-span-1 md:mt-0">
                            <div className="grid grid-cols-9 gap-x-20 gap-y-6">
                                <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                    <label
                                        htmlFor="remarks"
                                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                    >
                                        Remarks
                                    </label>

                                    <Controller
                                        render={({ field }) => (
                                            <input
                                                {...field}
                                                value={field?.value}
                                                id="remarks"
                                                type="text"
                                                name="remarks"
                                                autoComplete="remarks"
                                                onChange={(e) => {
                                                    setPatientDeath({ ...patientDeath, remarks: e.target.value }); field.onChange(
                                                        e.target.value
                                                    );
                                                }}
                                                placeholder="remarks"
                                                className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"

                                            />
                                        )}
                                        name="remarks"
                                        control={control}
                                        rules={{ required: false }}
                                    />
                                </div>
                                <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                    <label
                                        htmlFor="reportedBy"
                                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                    >
                                        Reported By<span className="text-red-700">*</span>
                                    </label>

                                    <Controller
                                        render={({ field }) => (
                                            <input
                                                {...field}
                                                value={field?.value}
                                                id="reportedBy"
                                                type="text"
                                                name="reportedBy"
                                                autoComplete="reportedBy"
                                                onChange={(e) => {
                                                    setPatientDeath({ ...patientDeath, reportedBy: e.target.value }); field.onChange(
                                                        e.target.value
                                                    );
                                                }}
                                                placeholder="Reported By"
                                                className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"

                                            />
                                        )}
                                        name="reportedBy"
                                        control={control}
                                        rules={{ required: true }}
                                    />
                                    {errors.reportedBy && errors.reportedBy.type === "required" && (
                                        <p role="alert" className="text-red-500 text-sm pt-3">
                                            reported By is required
                                        </p>
                                    )}
                                </div>
                                <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                    <label
                                        htmlFor="mobileNo"
                                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                    >
                                        Mobile No<span className="text-red-700">*</span>
                                    </label>

                                    <Controller
                                        render={({ field }) => (
                                            <input
                                                {...field}
                                                value={field?.value}
                                                id="mobileNo"
                                                type="text"
                                                maxLength={10}
                                                // pattern="[0-9]*"
                                                name="mobileNo"
                                                autoComplete="mobileNo"
                                                onKeyPress={(event) => {
                                                    if (!/[0-9]/.test(event.key)) {
                                                        event.preventDefault();
                                                    }
                                                }}
                                                onChange={(e) => {
                                                    setPatientDeath({ ...patientDeath, mobileNo: e.target.value });
                                                    field.onChange(
                                                        e.target.value
                                                    );
                                                }}
                                                placeholder="Mobile No"
                                                className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"

                                            />
                                        )}
                                        name="mobileNo"
                                        control={control}
                                        rules={{ required: true }}
                                    />
                                    {errors.mobileNo && errors.mobileNo.type === "required" && (
                                        <p role="alert" className="text-red-500 text-sm pt-3">
                                            mobile No is required
                                        </p>
                                    )}
                                </div>
                                <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                    <label
                                        htmlFor="address"
                                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                    >
                                        Address
                                    </label>

                                    <Controller
                                        render={({ field }) => (
                                            <input
                                                {...field}
                                                value={field?.value}
                                                id="address"
                                                type="text"
                                                name="address"
                                                autoComplete="address"
                                                onChange={(e) => {
                                                    setPatientDeath({ ...patientDeath, address: e.target.value }); field.onChange(
                                                        e.target.value
                                                    );
                                                }}
                                                placeholder="Address"
                                                className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"

                                            />
                                        )}
                                        name="address"
                                        control={control}
                                        rules={{ required: false }}
                                    />
                                </div>
                                <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                    <label
                                        htmlFor="relation"
                                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                    >
                                        Relation
                                    </label>
                                    <Controller
                                        render={({ field }) => (
                                            <select
                                                {...field}
                                                id="relation"
                                                name="relation"
                                                autoComplete="relation"
                                                onChange={(e) => {
                                                    setPatientDeath({ ...patientDeath, relation: e.target.value }); field.onChange(
                                                        e.target.value
                                                    );
                                                }}
                                                className="block w-full border-0 p-0 text-sm text-gray-500 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                            >
                                                <option value="">SELECT</option>
                                                <option value="Daughter">Daughter</option>
                                                <option value="Father">Father</option>
                                                <option value="Father-In-Law">Father-In-Law</option>
                                                <option value="Friend">Friend</option>
                                                <option value="Mother">Mother</option>
                                                <option value="Mother-In-Law">Mother-In-Law</option>
                                                <option value="Nephew">Nephew</option>
                                                <option value="niece">Niece</option>
                                                <option value="neighbour">Neighbour</option>
                                                <option value="Others">Others</option>
                                                <option value="Son">Son</option>
                                                <option value="Spouse">Spouse</option>
                                            </select>
                                        )}
                                        name="relation"
                                        control={control}
                                        rules={{ required: false }}
                                    />
                                </div>
                                <div className="relative rounded-md h-10  col-span-6 sm:col-span-3  px-3 py-2 ">
                                    <input
                                        onClick={(e) => checkIsApproximate(e)}
                                        checked={patientDeath.isApproximate}
                                        type="checkbox"
                                    />
                                    <span className="text-xs ml-2 text-gray-500">
                                        - Check If Death Date is Approximate
                                    </span>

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
                                                onChange={(e) => uploadDeathDocuments(e)}
                                            />
                                        </label>
                                    }
                                </div>
                                <div className="col-span-6 sm:col-span-3">
                                    <button
                                        type="button"
                                        className="rounded-md p-4 mb-8 border border-gray-300 bg-white py-2 px-4 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2" onClick={cancelEvent}
                                    >
                                        Cancel
                                    </button>
                                    <button className="ml-3 mb-8 inline-flex justify-center rounded-md border border-transparent bg-indigo-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2" onClick={updatePatientDeath}>
                                        Submit
                                    </button>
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
            </form>
            <AlertMesseages
                open={alertMessageStatus}
                setOpen={setAlertMessageStatus}
                message={alertMessage}
            />
        </>
    )
}
export default PatientDeath

