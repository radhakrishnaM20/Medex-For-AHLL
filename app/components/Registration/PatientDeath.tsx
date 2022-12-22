import React, { useEffect, useState } from "react";
import { nanoid, customAlphabet } from "nanoid";
import blobService from "../../services/blob.service";
import { useForm, Controller } from "react-hook-form";
import moment from "moment";
import Loader from "../Billing/Loader";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import AlertMesseages from "../Billing/AlertMesseages";
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import TextField from '@mui/material/TextField';
import dayjs, { Dayjs } from 'dayjs';
import usersService from "../../services/users.service";
import { useRouter } from "next/router";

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
    const [value, setValue] = useState<Dayjs | null>();//dayjs(new Date())
    const [patientDeath, setPatientDeath] = useState<any>({ remarks: "", deathCertificate: "", deathCertificateUrl: "", deathDate: "", deathInEpoch: "", deathReason: "", reportedBy: "", mobileNo: "", address: "", relation: "", appId: "", appUserId: "", medexUID: "",isApproximate:false });
    const [patientDeathEnable, setPatientDeathEnable] = useState<any>(false);
    const [hidePatientDeath, setHidePatientDeath] = useState<any>(false);
    const [deathReasons, setDeathReasons] = useState([]);
    const [hours, setHours] = useState<any>([]);
    const [minutes, setMinutes] = useState<any>([]);
    const [deathDateValue, onChange] = useState(new Date());
    const [alertMessage, setAlertMessage] = useState("");
    const [alertMessageStatus, setAlertMessageStatus] = useState(false);
    
    var dateValue: any;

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

        setPatientDeath({ ...patientDeath, deathCertificate: result?.data?.data?.extraInfo?.fileOriginalName, deathCerificateUrl: result?.data?.data?.blobUrl })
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
    const dateHandler = (time: any) => {
        setValue(time)
        setPatientDeath({ ...patientDeath, deathInEpoch: moment(time?.$d).unix() });
        // alert(moment(time?.$d).unix());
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
    const getPreferencesByDeathReason = async () => {
        const preferenceTypes = await iamService.getPreferenceByPreferenceType(
            PREFERENCE_TYPES.DEATH_REASON
        );
        console.log(preferenceTypes?.preferenceInfo?.reasons, "preferenceTypes");
        setDeathReasons(preferenceTypes?.preferenceInfo?.reasons);
    }

    const getUserDetailsByMedexID = async (medexId: any) => {
        const getUserData = await usersService.getMedexUser(medexId);
        setPatientDeath({ ...patientDeath, appId: getUserData?.appId, appUserId: getUserData?.appUserId, medexUID: getUserData?.medexUID });
    }

    function checkIsApproximate(e: any) {
        setPatientDeath({...patientDeath,isApproximate: e.target.checked});
    }

    useEffect(() => {
        getPreferencesByDeathReason();
        getUserDetailsByMedexID(router?.query?.medexUid);
        getHours();
        getMinutes();
    }, [])

    const updatePatientDeath = async (e: any) => {
        setLoading(true);
        if(patientDeath?.deathInEpoch===""||patientDeath?.deathInEpoch===null||patientDeath?.deathInEpoch===undefined){
            setAlertMessage("Please Select Death Date");
            setAlertMessageStatus(true);
            return;
        }
        else{
            const patientDeathSchema = {
                appId: patientDeath?.appId,
                appUserId: patientDeath?.appUserId,
                medexUID: patientDeath?.medexUID,
                deathInfo: {
                    deathDate: patientDeath?.deathInEpoch,
                    deathReason: patientDeath?.deathReason,
                    remarks: patientDeath?.remarks,
                    reportedBy: {
                        name: patientDeath?.reportedBy,
                        mobileNo: patientDeath?.mobileNo,
                        address: patientDeath?.address,
                        relation: patientDeath?.relation
                    },
                    isApproximate:patientDeath?.isApproximate,
                    deathCertificate: patientDeath?.deathCerificateUrl,
                }
            }
            console.log(patientDeathSchema, 'patientDeathSchema');
            const addUser = await usersService.addUser(patientDeathSchema);
            console.log(addUser,"addUser");
            if(addUser?.appId===""||addUser?.appId===null||addUser?.appId===undefined){
                setAlertMessage("Death Information Is Failed To Update.Please Try Again Once.");
                setAlertMessageStatus(true);
            }
            else{
                setAlertMessage("Death Information Updated Successfully.");
                setAlertMessageStatus(true);
            }
        }
        setLoading(false);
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
                                <div className="relative col-span-6 sm:col-span-3 px-3 py-2 shadow-sm ">
                                    <div>
                                        <Controller
                                            render={({ field }) => (
                                                <LocalizationProvider dateAdapter={AdapterDayjs}>
                                                    <DateTimePicker
                                                        maxDate={new Date().toISOString().split("T")[0]}
                                                        renderInput={(props) => <TextField {...props} />}
                                                        label="Death Date *"
                                                        value={value}
                                                        onChange={(newValue) => {
                                                            dateHandler(newValue)
                                                        }}
                                                    />
                                                </LocalizationProvider>
                                            )}
                                            name="deathDate"
                                            control={control}
                                            rules={{ required: true }}
                                        />

                                        {(errors.deathInEpoch===null||errors.deathInEpoch) && errors.deathInEpoch.type === "required" && (
                                            <p role="alert" className="text-red-500 text-sm pt-3">
                                                death Date is required
                                            </p>
                                        )}
                                    </div>

                                    {/* <Controller
                                        render={({ field }) => (
                                            <input
                                                {...field}
                                                type="date"
                                                name="deathInEpoch"
                                                id="deathInEpoch"
                                                max={new Date().toISOString().split("T")[0]}

                                                onChange={(e) => {
                                                    setPatientDeath({
                                                        ...patientDeath,
                                                        deathDate: e.target.value,
                                                        deathInEpoch: moment(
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
                                        name="deathInEpoch"
                                        control={control}
                                        rules={{ required: true }}
                                    /> */}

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
                                {/* <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                    <label
                                        htmlFor="hours"
                                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                    >
                                        Hour(s)
                                    </label>
                                    <Controller
                                        render={({ field }) => (
                                            <select
                                                {...field}
                                                id="hours"
                                                name="hours"
                                                autoComplete="hours"
                                                className="block w-full border-0 p-0 text-sm text-gray-500 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                            >
                                                <option>SELECT</option>
                                                {hours?.map((list: any, idx: any) => (
                                                    <option key={idx} value={list}>
                                                        {list}
                                                    </option>
                                                ))}
                                            </select>
                                        )}

                                        name="hours"
                                        control={control}
                                        rules={{ required: false }}
                                    />



                                </div> */}
                                {/* <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                    <label
                                        htmlFor="minutes"
                                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                    >
                                        Minute(s)
                                    </label>
                                    <Controller
                                        render={({ field }) => (
                                            <select
                                                {...field}
                                                id="minutes"
                                                name="minutes"
                                                autoComplete="minutes"
                                                className="block w-full border-0 p-0 text-sm text-gray-500 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                            >
                                                <option>SELECT</option>
                                                {minutes?.map((list: any, idx: any) => (
                                                    <option key={idx} value={list}>
                                                        {list}
                                                    </option>
                                                ))}
                                            </select>
                                        )}
                                        name="minutes"
                                        control={control}
                                        rules={{ required: false }}
                                    />
                                </div> */}
                            </div>
                        </div>
                        <div className="mt-5 md:col-span-1 md:mt-0">
                            <div className="grid grid-cols-9 gap-x-20 gap-y-6">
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
                                                // pattern="/^[0-9]+$/"
                                                name="mobileNo"
                                                autoComplete="mobileNo"
                                                onChange={(e) => {
                                                    setPatientDeath({ ...patientDeath, mobileNo: e.target.value }); field.onChange(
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
                                        className="rounded-md p-4 mb-8 border border-gray-300 bg-white py-2 px-4 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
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