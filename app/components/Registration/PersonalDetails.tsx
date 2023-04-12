import React from 'react';
import { useForm, Controller } from "react-hook-form";
import { Combobox } from "@headlessui/react";
import iamService from "../../services/iam.service";
const PersonalDetails = () => {
    const {
        handleSubmit,
        control,
        getValues,
        reset,
        formState: { errors },
    } = useForm();

    const occupationOptions = [
        { value: "Clerical/Shop Owner", label: "Clerical/Shop Owner" },
        { value: "Semi Professional", label: "Semi Professional" },
        { value: "Skilled Worker", label: "Skilled Worker" },
        { value: "Semi-Skilled Worker", label: "Semi-Skilled Worker" },
        { value: "Professional (white collar)", label: "Professional (white collar)" },
        { value: " Unskilled Worker", label: " Unskilled Worker" },
        { value: "Unemployed", label: "Unemployed" }
    ];


    return (
        <div>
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
                                                <option hidden >SELECT</option>
                                                <option value="Not applicable" style={{ marginLeft: "20px" }}>
                                                    Not applicable
                                                </option>
                                                <option value="Married" style={{ marginLeft: "20px" }}>Married</option>
                                                <option value="Unmarried" style={{ marginLeft: "20px" }}>Unmarried</option>
                                                <option value="Spouse Expired" style={{ marginLeft: "20px" }}>
                                                    Spouse Expired
                                                </option>
                                                <option value="Divorced" style={{ marginLeft: "20px" }}>Divorced</option>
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
                                                <option hidden >SELECT</option>
                                                {console.log("occupation",occupationOptions)}
                                                {/* {occupationOptions.map((option, index) => (
                                                    <option key={index}>
                                                        {option.value}
                                                    </option>
                                                ))} */}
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
                                                <option hidden >SELECT</option>
                                                <option value="HIGH" style={{ marginLeft: "20px" }}>HIGH</option>
                                                <option value="MIDDLE" style={{ marginLeft: "20px" }}>MIDDLE</option>
                                                <option value="LOW" style={{ marginLeft: "20px" }}>LOW</option>
                                                <option value="BPL" style={{ marginLeft: "20px" }}>BPL</option>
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
                                                <option hidden >SELECT</option>
                                                <option value="Graduate/Post Graduate" style={{ marginLeft: "20px" }}>
                                                    Graduate/Post Graduate
                                                </option>
                                                <option value="High School Certificate" style={{ marginLeft: "20px" }}>
                                                    High School Certificate
                                                </option>
                                                <option value="Intermediate or Post high School Diploma" style={{ marginLeft: "20px" }}>
                                                    Intermediate or Post high School Diploma
                                                </option>
                                                <option value="Middle School Certificate" style={{ marginLeft: "20px" }}>
                                                    Middle School Certificate
                                                </option>
                                                <option value="Professional Degree" style={{ marginLeft: "20px" }}>
                                                    Professional Degree
                                                </option>
                                                <option value="Primary School Certificate" style={{ marginLeft: "20px" }}>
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
                                                <option hidden >SELECT</option>
                                                <option value="Unknown" style={{ marginLeft: "20px" }}>Unknown</option>
                                                <option value="A+" style={{ marginLeft: "20px" }}>A+</option>
                                                <option value="A" style={{ marginLeft: "20px" }}>A-</option>
                                                <option value="B+" style={{ marginLeft: "20px" }}>B+</option>
                                                <option value="B" style={{ marginLeft: "20px" }}>B-</option>
                                                <option value="AB+" style={{ marginLeft: "20px" }}>AB+</option>
                                                <option value="AB" style={{ marginLeft: "20px" }}>AB-</option>
                                                <option value="O+" style={{ marginLeft: "20px" }}>O+</option>
                                                <option value="O" style={{ marginLeft: "20px" }}>O-</option>
                                            </select>
                                        )}
                                        name="bloodGroup"
                                        control={control}
                                        rules={{ required: true }}
                                    />
                                    {errors.bloodGroup &&
                                        errors.bloodGroup.type === "required" && (
                                            <p
                                                role="alert"
                                                className="text-red-500 text-xs pt-1"
                                            >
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
                                                <option hidden >SELECT</option>
                                                <option value="Not applicable">
                                                    Not applicable
                                                </option>
                                                <option value="Architecture and engineering" style={{ marginLeft: "20px" }}>Architecture and engineering</option>
                                                <option value="Arts, culture and entertainment" style={{ marginLeft: "20px" }}>Arts, culture and entertainment</option>
                                                <option value=" Business, management and administration" style={{ marginLeft: "20px" }}>
                                                    Business, management and administration
                                                </option>
                                                <option value=" Farming, fishing and forestry" style={{ marginLeft: "20px" }}> Farming, fishing and forestry</option>
                                                <option value="Government" style={{ marginLeft: "20px" }}>Government</option>
                                                <option value="Health and medicine" style={{ marginLeft: "20px" }}>Health and medicine</option>
                                                <option value="Law and public policy" style={{ marginLeft: "20px" }}>Law and public policy</option>
                                                <option value="Sales" style={{ marginLeft: "20px" }}>Sales</option>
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
        </div>
    );
};



export default PersonalDetails;