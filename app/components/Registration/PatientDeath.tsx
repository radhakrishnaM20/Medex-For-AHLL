import { useEffect, useState } from "react";
import { nanoid, customAlphabet } from "nanoid";
import blobService from "../../services/blob.service";
import { useForm, Controller } from "react-hook-form";
import moment from "moment";
import Loader from "../Billing/Loader";

const PatientDeath = () => {
    const {
        handleSubmit,
        control,
        getValues,
        reset,
        formState: { errors },
    } = useForm();
    const [loading, setLoading] = useState(false);
    const [patientDeath, setPatientDeath] = useState<any>({ remarks: "", deathCertificate: "", deathCertificateUrl: "", deathDate: "", deathInEpoch: "" });
    const [patientDeathEnable, setPatientDeathEnable] = useState<any>(false);
    const [hidePatientDeath, setHidePatientDeath] = useState<any>(false);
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
        console.log(patientDeath, "patientDeath");
        setLoading(false);
    };
    return (
        <> <div className="bg-white px-4 py-5 shadow sm:rounded-lg sm:p-6">
            <div className="mt-5 space-y-6 md:col-span-3 md:mt-0">
                <div className="mt-5 md:col-span-1 md:mt-0">
                    <div className="grid grid-cols-9 gap-x-20 gap-y-6">
                        <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                            <label
                                htmlFor="Death Date"
                                className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                            >
                                Death Date
                            </label>

                            <Controller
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
                            />
                        </div>
                        <div className="relative rounded-md h-10  border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                            <label
                                htmlFor="Remarks"
                                className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                            >
                                Remarks<span className="text-red-700">*</span>
                            </label>

                            <Controller
                                render={({ field }) => (
                                    <input
                                        {...field}
                                        value={field?.value}
                                        id="Remarks"
                                        type="text"
                                        name="Remarks"
                                        autoComplete="Remarks"
                                        onChange={(e) => {
                                            setPatientDeath({ ...patientDeath, remarks: e.target.value }); field.onChange(
                                                e.target.value
                                            );
                                        }}
                                        placeholder="Remarks"
                                        className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"

                                    />
                                )}
                                name="Remarks"
                                control={control}
                                rules={{ required: false }}
                            />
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
                        {loading ? (
                            <div className="mb-8 ml-4">
                                <Loader />
                            </div>
                        ) : null}
                    </div>
                    <div className="grid grid-cols-9 gap-x-20 gap-y-6">
                        <label
                            htmlFor="Death Date"
                            className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                        >
                            Information Provided By
                        </label>

                        <Controller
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
                        />
                    </div>


                </div>

            </div>
        </div>
        </>
    )
}
export default PatientDeath