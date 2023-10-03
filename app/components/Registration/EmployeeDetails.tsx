import React, { useState } from 'react';
import { Combobox } from "@headlessui/react";
import classNames from 'classnames';
import { useForm, Controller } from "react-hook-form";
import { PaperClipIcon } from "@heroicons/react/outline";
import Loader from "../Billing/Loader";
import Select from "react-select";


const EmployeeDetails = ({ selectedSponsor, employerIdInfo, filteringSerachForEmployer, sponsorsList, schemaData, clearData,
    employeeNumberRequired, inputValueForInsurance, setInputValueForInsurance, insuranceData, inputValueForEmpId,
    setInputValueForEmpId, deleteDoc, itemInfoEndRef, uploadDocuments, loading }: any) => {
    const {
        handleSubmit,
        control,
        getValues,
        reset,
        formState: { errors },
    } = useForm();

    const [selectedEmployeeName, setSelectedEmployeeName] = useState<any>()

    const handleChange = (selectedOption:any) => {
        setSelectedEmployeeName(selectedOption?.employerName);
        // Handle selected sponsor as needed
      };

    console.log("sponsorsList", sponsorsList)
    return (

        <div>
            <div className="bg-white px-4 py-5 shadow sm:rounded-lg sm:p-6">
                <div className="md:grid md:grid-cols-3 md:gap-6 -mb-4">
                    <div className="md:col-span-1 lg:-mt-6">
                        <h3 className="text-lg font-medium leading-6 text-gray-900">
                            SPONSOR DETAILS
                        </h3>
                    </div>
                    <div className="mt-5 space-y-6 md:col-span-3 md:mt-0">
                        <div className="mt-5 md:col-span-1 md:mt-0">
                            <div className="grid grid-cols-9 gap-x-20 gap-y-6 -mt-3">
                                <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                    <label
                                        htmlFor="employerName"
                                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                    >
                                        Employee Sponsor/TPA
                                    </label>
                                    {/* <Combobox
                        value={selectedSponsor}
                        onChange={(item: any) => {
                          employerIdInfo(item);
                        }}
                      >
                        <Combobox.Input
                          id="Sponsor"
                          name="Sponsor"
                          type="text"
                          autoComplete="off"
                          placeholder="Sponsor"
                          onChange={(e: any) => filteringSerachForEmployer(e)}
                          className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                        />
                        <Combobox.Options className="overflow-y-auto h-80">
                          {sponsorsList?.map((item: any, idx: any) => (
                            <Combobox.Option
                              key={idx}
                              value={item}
                              className={({ active }) =>
                                classNames(
                                  "relative hover:bg-indigo-600 hover:text-white text-gray-900 cursor-default select-none py-2 pl-3 pr-9 bg-gray-200 rounded-md z-50",
                                  active
                                    ? "hover:bg-indigo-600 text-gray-900 bg-gray-200"
                                    : "text-gray-900 bg-gray-200"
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
                      </Combobox> */}
                                    <div className="md:flex md:items-center">
                                    
                                        <Controller
                                            render={({ field }) => (
                                                <Select
                                                    value={selectedEmployeeName}
                                                    onChange={()=>{employerIdInfo(),handleChange}}
                                                    options={sponsorsList}
                                                     isSearchable={true} // Enable searching
                                                    placeholder="Select Sponsor"
                                                    getOptionLabel={(option: any) => option.employerName}
                                                    getOptionValue={(option) => option.employeeId}
                                                    required
                                                    isMulti={false}
                                                    name="reportTemplateCategory"
                                                    className="w-64"
                                                />
                                            )}
                                            name="reportTemplateCategory"
                                            control={control}
                                            rules={{ required: false }}
                                        />
                                        {errors.reportTemplateCategory &&
                                            errors.reportTemplateCategory.type === "required" && (
                                                <p role="alert" className="text-red-500 text-xs italic">
                                                    Rport Template Category is required
                                                </p>
                                            )}
                                    </div>


                                    {schemaData?.deactivatedInfo?.deactivatedAt ? null : (
                                        <button
                                            className=" text-xs underline"
                                            onClick={clearData}
                                            type="button"
                                        >
                                            Clear Sponsor Data
                                        </button>
                                    )}
                                </div>

                                <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                                                disabled={!employeeNumberRequired}
                                                autoComplete="insurance"
                                                value={inputValueForInsurance}
                                                // onChangeCapture={(e) =>
                                                //     // setInputValueForInsurance(e.target.value)
                                                // }
                                                className="block w-full h-6 -mt-1 border-0 p-0 text-gray-500 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                            >
                                                {inputValueForInsurance?.length ? (
                                                    <option>{inputValueForInsurance}</option>
                                                ) : (
                                                    <option hidden>{"Select"}</option>
                                                )}
                                                {insuranceData?.map((insuranceData: any) => (
                                                    <option
                                                        key={insuranceData?.insuranceCompanyId}
                                                        value={insuranceData?.insuranceCompanyName}
                                                    >
                                                        {insuranceData?.insuranceCompanyName}
                                                    </option>
                                                ))}
                                            </select>
                                        )}
                                        name="insurance"
                                        control={control}
                                        rules={{ required: false }}
                                    />
                                </div>
                                {employeeNumberRequired ? (
                                    <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                        <label
                                            htmlFor="EmployeeId"
                                            className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                        >
                                            Employee Id/Reference Id
                                            <span className="text-red-700">*</span>
                                        </label>
                                        <Controller
                                            render={({ field }) => (
                                                <input
                                                    {...field}
                                                    type="text"
                                                    name="EmployeeId"
                                                    required
                                                    disabled={!employeeNumberRequired}
                                                    id="EmployeeId"
                                                    placeholder="EmployeeId"
                                                    autoComplete="EmployeeId"
                                                    value={inputValueForEmpId}
                                                    // onChangeCapture={(e) =>
                                                    //     setInputValueForEmpId(e?.target?.value)
                                                    // }
                                                    className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                />
                                            )}
                                            name="EmployeeId"
                                            control={control}
                                            rules={{ required: true }}
                                        />
                                        {errors.EmployeeId &&
                                            errors.EmployeeId.type === "required" && (
                                                <p
                                                    role="alert"
                                                    className="text-red-500 text-sm pt-3"
                                                >
                                                    EmployeeId is required
                                                </p>
                                            )}
                                    </div>
                                ) : (
                                    <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                                                    disabled={!employeeNumberRequired}
                                                    value={inputValueForEmpId}
                                                    // onChangeCapture={(e) =>
                                                    //     setInputValueForEmpId(e.target.value)
                                                    // }
                                                    placeholder="EmployeeId"
                                                    autoComplete="EmployeeId"
                                                    className="block h-6 -mt-1 w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                />
                                            )}
                                            name="EmployeeId"
                                            control={control}
                                            rules={{ required: false }}
                                        />
                                    </div>
                                )}

                                <div className="relative col-span-6 sm:col-span-3 px-3 py-2">
                                    <label
                                        htmlFor="documentName"
                                        className="absolute  left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                    >
                                        Document Name
                                    </label>
                                    <div className="text-xs text-sky-500">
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
                                                <div className="ml-8 mt-1 text-black">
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
                                        <label className="mt-1 block flex border h-8 justify-center pt-1 cursor-pointer hover:bg-slate-100 w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm">
                                            <svg
                                                className="h-6 -mt-0.5"
                                                fill="currentColor"
                                                xmlns="http://www.w3.org/2000/svg"
                                                viewBox="0 0 20 20"
                                            >
                                                <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z" />
                                            </svg>
                                            <span className="px-4 text-sm">Add Documents</span>
                                            <input
                                                type="file"
                                                ref={itemInfoEndRef}
                                                className="hidden h-6 -mt-1"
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

        </div>
    );
}

export default EmployeeDetails;