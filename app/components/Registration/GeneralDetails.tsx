import React from 'react';
import { useForm, Controller } from "react-hook-form";
import { DatePicker, Space } from "antd";
import moment, { utc } from "moment";


const GeneralDetails = ({router,prismUHID,setGenderRadioButton,salutionsTitles,genders,generalDetails,setGeneralDetails,
    setGender,BabyNameValidation,babyField,babyNameValidation,FNameValidation,getPatientName,fNameValidationMessage,
    MNameValidation,getMiddlename,mNameValidationMessage,lNameValidationMessage,LNameValidation,getLastName,
    isComingFromEditAsBaby,editStatus,dateValue,setIsDateAuthentic,getAge,AgeValidationFun,dayjs,
    dateFormatList,isDateAuthentic,dateAuthentic,dobValidation,newDateSelected,setAgeYear,setNewDateSelected,
    calculateDOBByYear,ageMonth,setAgeMonth,ageDay,setAgeDay,setTitleDatavalue,ageYear,setOpen,getValidMobileNumber,
    MobileNumberValidation,alternateNumberValidationMessage,inputDisabledEmail,schemaData,userGender,AgeValidationFunForBabyMonth,
    AgeValidationFunForBabyDay,isThreeYearsOlder,AgeValidationFunForMonth,AgeValidationFunForDay,disabled,sendEmail,setAlertMessage,setAlertMessageStatus
    }:any
    ) => {
    const {
        handleSubmit,
        control,
        getValues,
        reset,
        formState: { errors },
      } = useForm();

      let newDate:any = dateValue 
    return (
        <div>
            <div className="bg-white px-4 shadow sm:rounded-lg sm:p-6">
                <div className="md:grid mt-8 md:grid-cols-3 md:gap-2">
                    <div className="md:col-span-1 lg:-mt-6">
                        <h3 className="text-lg pb-2 font-medium leading-6 text-gray-900">
                            GENERAL DETAILS
                        </h3>
                    </div>
                    <div className="space-y-6 md:col-span-3">
                        <div className="md:col-span-1">
                            {router?.query?.prismUHId ? (
                                <div className="rounded-md h-8 col-span-6 sm:col-span-3 border-gray-300 px-3 focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                    <div className="flex">
                                        <div className="flex-initial">
                                            <label
                                                htmlFor="uhid"
                                                className="block text-s font-medium text-blue-500"
                                            >
                                                Prism UHID
                                            </label>
                                        </div>
                                        <div className="flex-initial pl-2 w-44">
                                            <input
                                                type="text"
                                                name="uhid"
                                                id="uhid"
                                                className=" block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm opacity-60 "
                                                placeholder="Prism UHID"
                                                value={prismUHID}
                                                disabled
                                            />
                                        </div>
                                    </div>
                                </div>
                            ) : null}
                            <div className="grid grid-cols-9 gap-x-20 gap-y-6">
                                <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                    <label
                                        htmlFor="title"
                                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                    >
                                        Title
                                        <span className="text-red-700">*</span>
                                    </label>
                                    <Controller
                                        render={({ field }) => (
                                            <select
                                                {...field}
                                                id="title"
                                                className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                onChangeCapture={(e) => setGenderRadioButton(e)}
                                            >
                                                <option hidden>Select</option>
                                                {salutionsTitles?.map((title: any, idx: any) => (
                                                    <option
                                                        key={idx}
                                                        value={title}
                                                        style={{ marginLeft: "20px" }}
                                                    >
                                                        {title}
                                                    </option>
                                                ))}
                                            </select>
                                        )}
                                        name="title"
                                        control={control}
                                        rules={{ required: true }}
                                    />
                                    {errors.title && errors.title.type === "required" && (
                                        <p role="alert" className="text-red-500 text-xs pt-1">
                                            Title is required
                                        </p>
                                    )}
                                </div>

                                <div className="col-span-6 sm:col-span-3 -mt-2">
                                    <label className="text-base font-semibold text-gray-900">
                                        Gender<span className="text-red-700">*</span>
                                    </label>
                                    <Controller
                                        render={({ field }) => (
                                            <fieldset className="mt-2">
                                                <div className="space-y-4 sm:flex sm:items-center sm:space-y-0 sm:space-x-10">
                                                    {genders.map((gender:any) => (
                                                        <div key={gender} className="flex items-center">
                                                            <input
                                                                {...field}
                                                                id={gender}
                                                                type="radio"
                                                                // disabled={
                                                                //   disabled ||
                                                                //   disableGenderRadioButtons
                                                                // }
                                                                radioGroup="a"
                                                                // defaultChecked={gender === schemaData?.appUserInfo?.gender}
                                                                checked={gender === userGender}
                                                                className="h-4 w-4 border-gray-300 -mt-2 text-indigo-600 focus:ring-indigo-500"
                                                                onChange={(e: any) => {
                                                                    setGeneralDetails({
                                                                        ...generalDetails,
                                                                        gender: e.target.value,
                                                                    });
                                                                    setGender(e.target.value);
                                                                    field.onChange(e.target.value);
                                                                }}
                                                                value={gender}
                                                                name={gender}
                                                            />

                                                            <label
                                                                htmlFor={gender}
                                                                className="ml-3 -mt-2 block text-sm font-medium text-gray-700 capitalize"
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
                                        rules={{ required: false }}
                                    />
                                    {(generalDetails?.gender === null ||
                                        generalDetails?.gender === "" ||
                                        generalDetails?.gender === undefined) &&
                                        errors.gender &&
                                        errors.gender.type === "required" && (
                                            <p role="alert" className="text-red-500 text-xs pt-1">
                                                Gender is required
                                            </p>
                                        )}
                                </div>
                                {/* )}
                      </>
                    )} */}
                                {babyField ? (
                                    <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                        <label
                                            htmlFor="BabyOf"
                                            className="absolute -top-2 left-2 -mt-px inline-block bg-onPrimary px-1 text-xs font-medium text-gray-900"
                                        >
                                            Baby's parent Name
                                            <span className="text-red-700">*</span>
                                        </label>
                                        <Controller
                                            render={({ field }) => (
                                                <input
                                                    {...field}
                                                    type="text"
                                                    name="babyOf"
                                                    // pattern="^[a-zA-Z' ]*$"
                                                    pattern="^(?:[A-Za-z]+(?:[\s.']|$))*[A-Za-z]+$"
                                                    maxLength={50}
                                                    // disabled={disabled}
                                                    onChangeCapture={(e) => BabyNameValidation(e)}
                                                    id="babyOf"
                                                    className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                    placeholder="Baby's parent Name"
                                                />
                                            )}
                                            name="babyOf"
                                            control={control}
                                            rules={{ required: true }}
                                        />
                                        {errors.babyOf && errors.babyOf.type === "required" && (
                                            <p role="alert" className="text-red-500 text-xs pt-1">
                                                This field is required
                                            </p>
                                        )}
                                        {
                                            <div className="text-red-500 pt-2 text-xs">
                                                {babyNameValidation}
                                            </div>
                                        }
                                    </div>
                                ) : //     )}
                                    //   </>
                                    null}

                                {babyField ? (
                                    <>
                                        <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                            <label
                                                htmlFor="firstName"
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
                                                        maxLength={50}
                                                        pattern="^(?:[A-Za-z]+(?:[\s.']|$))*[A-Za-z]+$"
                                                        onChangeCapture={(e) => FNameValidation(e)}
                                                        onInput={(e) => getPatientName(e)}
                                                        id="firstName"
                                                        className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                        placeholder="First Name"
                                                    />
                                                )}
                                                name="firstName"
                                                control={control}
                                                rules={{ required: false }}
                                            />
                                            {
                                                <div className="text-red-500 text-xs">
                                                    {fNameValidationMessage}
                                                </div>
                                            }
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <br></br>
                                        <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                                                        pattern="^(?:[A-Za-z]+(?:[\s.']|$))*[A-Za-z]+$"
                                                        maxLength={50}
                                                        onChangeCapture={(e) => FNameValidation(e)}
                                                        onInput={(e) => getPatientName(e)}
                                                        //  disabled={disabled}
                                                        id="firstName"
                                                        className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                        placeholder="First Name"
                                                    />
                                                )}
                                                name="firstName"
                                                control={control}
                                                rules={{ required: true }}
                                            />
                                            {
                                                <div className="text-red-500 text-xs">
                                                    {fNameValidationMessage}
                                                </div>
                                            }
                                            {errors.firstName &&
                                                errors.firstName.type === "required" && (
                                                    <p
                                                        role="alert"
                                                        className="text-red-500 text-xs pt-1"
                                                    >
                                                        First Name is required
                                                    </p>
                                                )}
                                        </div>
                                    </>
                                )}
                                {babyField ? (
                                    <>
                                        <div className="relative h-8 rounded-md border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                                                        // disabled={disabled}
                                                        pattern="^(?:[A-Za-z]+(?:[\s.']|$))*[A-Za-z]+$"
                                                        maxLength={50}
                                                        id="middleName"
                                                        onChangeCapture={(e) => MNameValidation(e)}
                                                        onInput={(e) => getMiddlename(e)}
                                                        // onChange={(e) => {
                                                        //   setGeneralDetails({
                                                        //     ...generalDetails,
                                                        //     middleName: e.target.value,
                                                        //   });
                                                        //   field.onChange(e.target.value);
                                                        // }}
                                                        className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                        placeholder="Middle Name"
                                                        value={field?.value}
                                                    />
                                                )}
                                                name="middleName"
                                                control={control}
                                                rules={{ required: false }}
                                            />
                                            {
                                                <div className="text-red-500 text-xs">
                                                    {mNameValidationMessage}
                                                </div>
                                            }
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className="relative h-8 rounded-md border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                                                        pattern="^(?:[A-Za-z]+(?:[\s.']|$))*[A-Za-z]+$"
                                                        maxLength={50}
                                                        id="middleName"
                                                        // disabled={disabled}
                                                        onChangeCapture={(e) => MNameValidation(e)}
                                                        onInput={(e) => getMiddlename(e)}
                                                        // onChange={(e) => {
                                                        //   setGeneralDetails({
                                                        //     ...generalDetails,
                                                        //     middleName: e.target.value,
                                                        //   });
                                                        //   field.onChange(e.target.value);
                                                        // }}
                                                        className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                        placeholder="Middle Name"
                                                        value={field?.value}
                                                    />
                                                )}
                                                name="middleName"
                                                control={control}
                                                rules={{ required: false }}
                                            />
                                            {
                                                <div className="text-red-500 text-xs">
                                                    {mNameValidationMessage}
                                                </div>
                                            }
                                        </div>
                                    </>
                                )}
                                {babyField ? (
                                    <>
                                        <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                            <label
                                                htmlFor="lastName"
                                                className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                            >
                                                Last Name
                                            </label>
                                            <Controller
                                                render={({ field }) => (
                                                    <input
                                                        {...field}
                                                        type="text"
                                                        pattern="^(?:[A-Za-z]+(?:[\s.']|$))*[A-Za-z]+$"
                                                        maxLength={50}
                                                        name="lastName"
                                                        id="lastName"
                                                        className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                        placeholder="Last Name"
                                                        onChangeCapture={(e) => LNameValidation(e)}
                                                        onInput={(e) => getLastName(e)}
                                                    />
                                                )}
                                                name="lastName"
                                                control={control}
                                                rules={{ required: false }}
                                            />
                                            {
                                                <div className="text-red-500 text-xs">
                                                    {lNameValidationMessage}
                                                </div>
                                            }
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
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
                                                        pattern="^(?:[A-Za-z]+(?:[\s.']|$))*[A-Za-z]+$"
                                                        name="lastName"
                                                        maxLength={50}
                                                        //  disabled={disabled}
                                                        id="lastName"
                                                        className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                        placeholder="Last Name"
                                                        onChangeCapture={(e) => LNameValidation(e)}
                                                        onInput={(e) => getLastName(e)}
                                                    />
                                                )}
                                                name="lastName"
                                                control={control}
                                                rules={{ required: true }}
                                            />
                                            {
                                                <div className="text-red-500 text-xs">
                                                    {lNameValidationMessage}
                                                </div>
                                            }
                                            {errors.lastName &&
                                                errors.lastName.type === "required" && (
                                                    <p
                                                        role="alert"
                                                        className="text-red-500 text-xs pt-1"
                                                    >
                                                        Last Name is required
                                                    </p>
                                                )}
                                        </div>
                                    </>
                                )}
                                {router?.query?.prismUHId ? (
                                    <>
                                        {babyField &&
                                            (isComingFromEditAsBaby || editStatus == true) ? (
                                            <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                                <div className="flex justify-between w-full">
                                                    <div className="flex-col">
                                                        <label
                                                            htmlFor="date-of-birth"
                                                            className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                                        >
                                                            Date of Birth
                                                            <span className="text-red-700">*</span>
                                                        </label>
                                                        <Controller
                                                            render={({ field }) => {
                                                                {
                                                                    console.log(
                                                                        "renderingOne",
                                                                        typeof field?.value,
                                                                        typeof dateValue,
                                                                        field?.value,
                                                                        dateValue
                                                                    );
                                                                }
                                                                return (
                                                                    <Space direction="vertical" size={12}>
                                                                        <DatePicker
                                                                            {...field}
                                                                            name="dobInEpoch"
                                                                            // dateFormat="DD/MM/YYYY"
                                                                            placeholder="DD/MM/YYYY"
                                                                            disabledDate={(current) => {
                                                                                let customDate =
                                                                                    moment().format("DD/MM/YYYY");
                                                                                return (
                                                                                    current &&
                                                                                    current >
                                                                                    moment(
                                                                                        customDate,
                                                                                        "DD/MM/YYYY"
                                                                                    ).endOf("day")
                                                                                ); // Allow today and any date before today
                                                                            }}
                                                                            // pattern="DD-MM-YYYY"
                                                                            // disabled={
                                                                            //   disabled && !isComingFromEditAsBaby
                                                                            // }
                                                                            id="dateEnd"
                                                                            onChange={(e) => {
                                                                                getAge(e),
                                                                                    setIsDateAuthentic(true),
                                                                                    setGeneralDetails({
                                                                                        ...generalDetails,
                                                                                        dob: e,
                                                                                        dobInEpoch: moment(e).unix(),
                                                                                    });
                                                                                //  field.value = { dateValue }
                                                                            }}
                                                                            // defaultValue={dateValue}
                                                                            value={
                                                                                typeof field?.value === "string"
                                                                                    ? dayjs(field.value)
                                                                                    : dayjs(dateValue)
                                                                            }
                                                                            onBlur={(e) => AgeValidationFun(e)}
                                                                            className="block w-full -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                                            format={dateFormatList}
                                                                        />
                                                                    </Space>
                                                                );
                                                            }}
                                                            name="dobInEpoch"
                                                            control={control}
                                                            rules={{ required: false }}
                                                        />
                                                        {dobValidation === "true" ? (
                                                            <div className="text-red-500 text-xs text">
                                                                Date of Birth is required
                                                            </div>
                                                        ) : null}
                                                        {errors.dobInEpoch &&
                                                            errors.dobInEpoch.type === "required" && (
                                                                <p
                                                                    role="alert"
                                                                    className="text-red-500 text-xs pt-1"
                                                                >
                                                                    Date of Birth is required
                                                                </p>
                                                            )}
                                                    </div>
                                                    <div className="flex-col">
                                                        {editStatus ? (
                                                            <input
                                                                className="ml-4 -mt-2"
                                                                onClick={() => {
                                                                    dateAuthentic();
                                                                }}
                                                                checked={isDateAuthentic}
                                                                type="checkbox"
                                                            // disabled={
                                                            //   disabled && !isComingFromEditAsBaby
                                                            // }
                                                            />
                                                        ) : (
                                                            <input
                                                                className="ml-4 -mt-2"
                                                                onClick={() => {
                                                                    dateAuthentic();
                                                                }}
                                                                checked={isDateAuthentic}
                                                                type="checkbox"
                                                            />
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                                <div className="flex justify-between w-full">
                                                    <div className="flex-col">
                                                        <label
                                                            htmlFor="date-of-birth"
                                                            className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                                        >
                                                            Date of Birth
                                                            <span className="text-red-700">*</span>
                                                        </label>
                                                        <Controller
                                                            render={({ field }) => {
                                                                {
                                                                    console.log(
                                                                        "renderingTwo",
                                                                        typeof field?.value,
                                                                        typeof dateValue,
                                                                        field?.value,
                                                                        dateValue
                                                                    );
                                                                }
                                                                return (
                                                                    <Space direction="vertical" size={12}>
                                                                        <DatePicker
                                                                            {...field}
                                                                            name="dobInEpoch"
                                                                            // dateFormat="DD/MM/YYYY"
                                                                            placeholder="DD/MM/YYYY"
                                                                            // disabled={
                                                                            //   disabled && !isComingFromEditAsBaby
                                                                            // }
                                                                            id="dateEnd"
                                                                            // max={
                                                                            //   new Date()
                                                                            //     .toISOString()
                                                                            //     .split("T")[0]
                                                                            // }
                                                                            disabledDate={(current) => {
                                                                                let customDate =
                                                                                    moment().format("DD/MM/YYYY");
                                                                                return (
                                                                                    current &&
                                                                                    current >
                                                                                    moment(
                                                                                        customDate,
                                                                                        "DD/MM/YYYY"
                                                                                    ).endOf("day")
                                                                                ); // Allow today and any date before today
                                                                            }}
                                                                            onChange={(e:any) => {
                                                                                let enteredDate = new Date(e)
                                                                                getAge(e),
                                                                                    setIsDateAuthentic(true),
                                                                                    setGeneralDetails({
                                                                                        ...generalDetails,
                                                                                        dob: e,
                                                                                        dobInEpoch: moment(enteredDate).unix(),
                                                                                    });
                                                                                //  field.value = { dateValue }
                                                                            }}
                                                                            // defaultValue={dateValue}
                                                                            value={
                                                                                typeof field?.value === "string"
                                                                                    ? dayjs(field?.value)
                                                                                    : dayjs(dateValue)
                                                                            }
                                                                            onBlur={(e) => AgeValidationFun(e)}
                                                                            className="block w-full -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                                            format={dateFormatList}
                                                                        />
                                                                    </Space>
                                                                );
                                                            }}
                                                            name="dobInEpoch"
                                                            control={control}
                                                            rules={{ required: false }}
                                                        />
                                                        {dobValidation ? (
                                                            <div className="text-red-500 text-xs text">
                                                                Date of Birth is required
                                                            </div>
                                                        ) : null}
                                                        {errors.dobInEpoch &&
                                                            errors.dobInEpoch.type === "required" && (
                                                                <p
                                                                    role="alert"
                                                                    className="text-red-500 text-xs pt-1"
                                                                >
                                                                    Date of Birth is required
                                                                </p>
                                                            )}
                                                    </div>
                                                    <div className="flex-col">
                                                        {editStatus ? (
                                                            <input
                                                                className="ml-4 -mt-2"
                                                                onClick={() => {
                                                                    dateAuthentic();
                                                                }}
                                                                checked={isDateAuthentic}
                                                                type="checkbox"
                                                            // disabled={
                                                            //   disabled && !isComingFromEditAsBaby
                                                            // }
                                                            />
                                                        ) : (
                                                            <input
                                                                className="ml-4 -mt-2"
                                                                onClick={() => {
                                                                    dateAuthentic();
                                                                }}
                                                                checked={isDateAuthentic}
                                                                type="checkbox"
                                                            />
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </>
                                ) : newDateSelected ? (
                                    <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                        <div className="flex justify-between w-full">
                                            <div className="flex-col">
                                                <label
                                                    htmlFor="date-of-birth"
                                                    className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                                >
                                                    Date of Birth
                                                    <span className="text-red-700">*</span>
                                                </label>
                                                <Controller
                                                    render={({ field }) => {
                                                       
                                                        return (
                                                            <Space direction="vertical" size={12}>
                                                                <DatePicker
                                                                    {...field}
                                                                    name="dobInEpoch"
                                                                    placeholder="DD/MM/YYYY"
                                                                    // dateFormat="DD/MM/YYYY"
                                                                    //value={dayjs(dateValue)}
                                                                    value={
                                                                        new Date(dateValue)
                                                                            ? ""
                                                                            : dayjs(dateValue)
                                                                    }
                                                                    // disabled={
                                                                    //   disabled && !isComingFromEditAsBaby
                                                                    // }
                                                                    //id="dobInEpoch"
                                                                    id="dateEnd"
                                                                    disabledDate={(current) => {
                                                                        let customDate =
                                                                            moment().format("DD/MM/YYYY");
                                                                        return (
                                                                            current &&
                                                                            current >
                                                                            moment(
                                                                                customDate,
                                                                                "DD/MM/YYYY"
                                                                            ).endOf("day")
                                                                        ); // Allow today and any date before today
                                                                    }}
                                                                    onChange={(e) => {
                                                                        getAge(e),
                                                                            setIsDateAuthentic(true),
                                                                            setGeneralDetails({
                                                                                ...generalDetails,
                                                                                dob: e,
                                                                                dobInEpoch: moment(e).unix(),
                                                                            }),
                                                                            setNewDateSelected(false);
                                                                    }}
                                                                    onBlur={(e) => AgeValidationFun(e)}
                                                                    className="block w-full -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                                    format={dateFormatList}
                                                                />
                                                            </Space>
                                                        );
                                                    }}
                                                    name="dobInEpoch"
                                                    control={control}
                                                    rules={{ required: false }}
                                                />
                                                {dobValidation === "true" ? (
                                                    <div className="text-red-500 text-xs text">
                                                        Date of Birth is required
                                                    </div>
                                                ) : (
                                                    <div className="">{null}</div>
                                                )}
                                            </div>
                                            <div className="flex-col">
                                                <input
                                                    className="ml-4 -mt-2"
                                                    onClick={() => {
                                                        dateAuthentic();
                                                    }}
                                                    checked={isDateAuthentic}
                                                    // disabled={disabled && !isComingFromEditAsBaby}
                                                    type="checkbox"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="relative  col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                        <div className="flex justify-between w-full">
                                            <div className="flex-col">
                                                <label
                                                    htmlFor="date-of-birth"
                                                    className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                                >
                                                    Date of Birth
                                                    <span className="text-red-700">*</span>
                                                </label>
                                                <Controller
                                                    render={({ field }) => {
                                                        
                                                        return (
                                                            <Space direction="vertical" size={12}>
                                                                <DatePicker
                                                                    {...field}
                                                                    name="dobInEpoch"
                                                                    // dateFormat="DD/MM/YYYY"
                                                                    placeholder="DD/MM/YYYY"
                                                                    value={
                                                                        new Date(dateValue)
                                                                            ? ""
                                                                            : dayjs(dateValue)
                                                                    }
                                                                    //value={dateValue}
                                                                    //id="dobInEpoch"
                                                                    // required
                                                                    id="dateEnd"
                                                                    // disabled={disabled}
                                                                    disabledDate={(current) => {
                                                                        let customDate =
                                                                            moment().format("DD/MM/YYYY");
                                                                        return (
                                                                            current &&
                                                                            current >
                                                                            moment(
                                                                                customDate,
                                                                                "DD/MM/YYYY"
                                                                            ).endOf("day")
                                                                        ); // Allow today and any date before today
                                                                    }}
                                                                    onChange={(e:any) => {
                                                                        let enteredDate = new Date(e)
                                                                        getAge(e),
                                                                            setIsDateAuthentic(true),
                                                                            setGeneralDetails({
                                                                                ...generalDetails,
                                                                                dob: e,
                                                                                dobInEpoch: moment(enteredDate).unix(),
                                                                            });

                                                                    }}
                                                                    onBlur={(e) => AgeValidationFun(e)}
                                                                    className="block w-full -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                                    format={dateFormatList}
                                                                />
                                                            </Space>
                                                        );
                                                    }}
                                                    name="dobInEpoch"
                                                    control={control}
                                                    rules={{ required: false }}
                                                />
                                                {dobValidation ? (
                                                    <div className="text-red-500 text-xs text">
                                                        Date of Birth is required
                                                    </div>
                                                ) : null}
                                                {errors.dobInEpoch &&
                                                    errors.dobInEpoch.type === "required" && (
                                                        <p
                                                            role="alert"
                                                            className="text-red-500 text-xs pt-1"
                                                        >
                                                            Date of Birth is required
                                                        </p>
                                                    )}
                                            </div>
                                            <div className="flex-col">
                                                <input
                                                    className="-mt-2"
                                                    onClick={() => {
                                                        dateAuthentic();
                                                    }}
                                                    // disabled={disabled && !isComingFromEditAsBaby}
                                                    checked={isDateAuthentic}
                                                    type="checkbox"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}
                                {babyField ? (
                                    <div className="relative col-span-6 h-8 sm:col-span-3 px-3 py-2 shadow-sm focus-within:ring-indigo-600">
                                        <div className="grid grid-cols-3 gap-6">
                                            <div className="flex -ml-3">
                                                <div className="col-span-6 sm:col-span-6 w-40">
                                                    <label
                                                        htmlFor="age"
                                                        className="absolute -top-1 pt-1 inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                                    >
                                                        Years<span className="text-red-700">*</span>
                                                    </label>
                                                    {console.log("renderingYearOne")}
                                                    <Controller
                                                        render={({ field }) => (
                                                            <input
                                                                {...field}
                                                                type="text"
                                                                name="age"
                                                                maxLength={3}
                                                                placeholder="Age is years"
                                                                disabled={isDateAuthentic}
                                                                
                                                                id="age"
                                                                onChange={(e: any) => {
                                                                    e.target.value <= 15
                                                                        ? (setAgeYear(e.target.value),
                                                                            calculateDOBByYear(e),
                                                                            e.target.value > 0
                                                                                ? (ageMonth > 11
                                                                                    ? setAgeMonth(0)
                                                                                    : ageMonth,
                                                                                    ageDay > 31
                                                                                        ? setAgeDay(0)
                                                                                        : ageDay)
                                                                                : 0)
                                                                        : (setTitleDatavalue(
                                                                            "Years should not be more then 15"
                                                                        ),
                                                                            setOpen(true));
                                                                }}
                                                                onBlur={(e) => AgeValidationFun(e)}
                                                                className="block w-24	pl-3 placeholder:text-xs ml-2 h-8 border-gray-300 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                                value={!ageYear ? "" : ageYear}
                                                            />
                                                        )}
                                                        name="age"
                                                        control={control}
                                                        rules={{ required: false }}
                                                    />
                                                    {errors.age && errors.age.type === "required" && (
                                                        <p
                                                            role="alert"
                                                            className="text-red-500 text-xs pt-1"
                                                        >
                                                            Year is required
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="w-40 col-span-6 sm:col-span-6 w-30">
                                                    <label
                                                        htmlFor="age"
                                                        className="absolute -top-1 ml-4 pt-1 inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                                    >
                                                        Months<span className="text-red-700">*</span>
                                                    </label>
                                                    <Controller
                                                        render={({ field }) => (
                                                            <div className="flex">
                                                                <input
                                                                    {...field}
                                                                    type="text"
                                                                    placeholder="Age in Months"
                                                                    name="age"
                                                                    disabled={isDateAuthentic}
                                                                    onChange={(e) => {
                                                                        AgeValidationFunForBabyMonth(e);
                                                                    }}
                                                                    id="age"
                                                                    className="block w-24	 placeholder:text-xs ml-2 border-gray-300 h-8 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                                    value={!ageMonth ? "" : ageMonth}
                                                                />
                                                            </div>
                                                        )}
                                                        name="age"
                                                        control={control}
                                                        rules={{ required: false }}
                                                    />
                                                    {errors.age && errors.age.type === "required" && (
                                                        <p
                                                            role="alert"
                                                            className="text-red-500 text-xs pt-1"
                                                        >
                                                            Month is required
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="w-40 col-span-6 sm:col-span-6 w-24">
                                                    <label
                                                        htmlFor="age"
                                                        className="absolute -top-1 ml-2 pt-1 inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                                    >
                                                        Days<span className="text-red-700">*</span>
                                                    </label>
                                                    <Controller
                                                        render={({ field }) => (
                                                            <div className="flex">
                                                                <input
                                                                    {...field}
                                                                    type="text"
                                                                    disabled={isDateAuthentic}
                                                                    name="age"
                                                                    maxLength={2}
                                                                    placeholder="Age in Days"
                                                                    onChange={(e) => {
                                                                        AgeValidationFunForBabyDay(e);
                                                                    }}
                                                                    id="age"
                                                                    className="block w-24	pl-3 placeholder:text-xs ml-2 h-8 border-gray-300 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                                    value={!ageDay ? "" : ageDay}
                                                                />
                                                            </div>
                                                        )}
                                                        name="age"
                                                        control={control}
                                                        rules={{ required: false }}
                                                    />
                                                    {errors.age && errors.age.type === "required" && (
                                                        <p
                                                            role="alert"
                                                            className="text-red-500 text-xs pt-1"
                                                        >
                                                            Day is required
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ) : isThreeYearsOlder ? (
                                    <div className="relative col-span-6 h-8  sm:col-span-3 px-3 py-2 shadow-sm focus-within:ring-indigo-600">
                                        <div className="grid grid-cols-3 gap-6">
                                            {/* age */}
                                            <div className="flex -ml-3">
                                                <div className="col-span-6 sm:col-span-6 w-40">
                                                    <label
                                                        htmlFor="age"
                                                        className="absolute -top-1 pt-1 inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                                    >
                                                        Years<span className="text-red-700">*</span>
                                                    </label>
                                                    {console.log("renderingYearTwo")}
                                                    <Controller
                                                        render={({ field }) => (
                                                            <input
                                                                {...field}
                                                                type="text"
                                                                name="age"
                                                                maxLength={3}
                                                                disabled={isDateAuthentic}
                                                                placeholder="Age is years"
                                                                //disabled={disabled ? disabled : true}
                                                                id="age"
                                                                onChange={(e: any) => {
                                                                    e.target.value <= 125
                                                                        ? (setAgeYear(e.target.value),
                                                                            calculateDOBByYear(e),
                                                                            e.target.value > 0
                                                                                ? (ageMonth > 11
                                                                                    ? setAgeMonth(0)
                                                                                    : ageMonth,
                                                                                    ageDay > 31
                                                                                        ? setAgeDay(0)
                                                                                        : ageDay)
                                                                                : 0)
                                                                        : (setTitleDatavalue(
                                                                            "Years should not be more then 125"
                                                                        ),
                                                                            setOpen(true));
                                                                }}
                                                                className="block w-24	pl-3 placeholder:text-xs ml-2 h-8 border-gray-300 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                                value={!ageYear ? "" : ageYear}
                                                            />
                                                        )}
                                                        name="age"
                                                        control={control}
                                                        rules={{ required: false }}
                                                    />
                                                    {errors.age && errors.age.type === "required" && (
                                                        <p
                                                            role="alert"
                                                            className="text-red-500 text-xs pt-1"
                                                        >
                                                            Year is required
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="col-span-6 sm:col-span-6 w-4">
                                                    <label
                                                        htmlFor="age"
                                                        className="absolute -top-1 ml-4 pt-1 inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                                    >
                                                        Months<span className="text-red-700">*</span>
                                                    </label>
                                                    <Controller
                                                        render={({ field }) => (
                                                            <div className="flex">
                                                                <input
                                                                    {...field}
                                                                    type="text"
                                                                    placeholder="Age in Months"
                                                                    name="age"
                                                                    disabled={isDateAuthentic}
                                                                    //disabled={disabled ? disabled : true}
                                                                    maxLength={2}
                                                                    // onChange={(e: any) => {
                                                                    //   setAgeMonth(e.target.value),
                                                                    //     calculateDOBByMonth(e);
                                                                    // }}
                                                                    onChange={(e) =>
                                                                        AgeValidationFunForMonth(e)
                                                                    }
                                                                    id="age"
                                                                    className="block w-24	pl-3 placeholder:text-xs ml-2 h-8 border-gray-300 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                                    // value={
                                                                    //   ageYear > 3
                                                                    //     ? ageMonth
                                                                    //     : ageMonth >= 3 && ageYear < 3
                                                                    //       ? ageMonth
                                                                    //       : 0
                                                                    // }
                                                                    value={!ageMonth ? "" : ageMonth}
                                                                />
                                                            </div>
                                                        )}
                                                        name="age"
                                                        control={control}
                                                        rules={{ required: false }}
                                                    />
                                                    {errors.age && errors.age.type === "required" && (
                                                        <p
                                                            role="alert"
                                                            className="text-red-500 text-xs pt-1"
                                                        >
                                                            Month is required
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="col-span-6 pl-24 sm:col-span-6 w-40">
                                                    <label
                                                        htmlFor="age"
                                                        className="absolute -top-1 ml-2 pt-1 inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                                    >
                                                        Days<span className="text-red-700">*</span>
                                                    </label>
                                                    <Controller
                                                        render={({ field }) => (
                                                            <div className="flex">
                                                                <input
                                                                    {...field}
                                                                    type="text"
                                                                    //disabled={disabled ? disabled : true}
                                                                    name="age"
                                                                    disabled={isDateAuthentic}
                                                                    maxLength={2}
                                                                    placeholder="Age in Days"
                                                                    // onChange={(e: any) => {
                                                                    //   setAgeDay(e.target.value),
                                                                    //     calculateDOBByDay(e);
                                                                    // }}
                                                                    onChange={(e) =>
                                                                        AgeValidationFunForDay(e)
                                                                    }
                                                                    id="age"
                                                                    className="block w-24	pl-3 placeholder:text-xs ml-2 h-8 border-gray-300 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                                    // value={
                                                                    //   ageYear > 3
                                                                    //     ? 0
                                                                    //     : ageMonth >= 3 && ageYear < 3
                                                                    //       ? ageDay - ageMonth * 30
                                                                    //       : ageDay > 0 && ageYear < 3
                                                                    //         ? ageDay
                                                                    //         : 0
                                                                    // }
                                                                    value={!ageDay ? "" : ageDay}
                                                                />
                                                            </div>
                                                        )}
                                                        name="age"
                                                        control={control}
                                                        rules={{ required: false }}
                                                    />
                                                    {errors.age && errors.age.type === "required" && (
                                                        <p
                                                            role="alert"
                                                            className="text-red-500 text-xs pt-1"
                                                        >
                                                            Day is required
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="relative col-span-6 h-8 -mt-2 sm:col-span-3 px-3 py-2 shadow-sm focus-within:ring-indigo-600">
                                        <div className="grid grid-cols-3 gap-6">
                                            {/* age */}
                                            <div className="flex -ml-3">
                                                <div className="col-span-6 sm:col-span-6 w-40">
                                                    <label
                                                        htmlFor="age"
                                                        className="absolute pt-1 -top-1 left-2  inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                                    >
                                                        Years<span className="text-red-700">*</span>
                                                    </label>
                                                    {console.log("renderingYearThree")}
                                                    <Controller
                                                        render={({ field }) => (
                                                            <input
                                                                {...field}
                                                                type="text"
                                                                name="age"
                                                                maxLength={3}
                                                                placeholder="Age in years"
                                                                disabled={isDateAuthentic}
                                                                id="age"
                                                                onChange={(e: any) => {
                                                                    e.target.value <= 125
                                                                        ? (setAgeYear(e.target.value),
                                                                            calculateDOBByYear(e),
                                                                            e.target.value > 0
                                                                                ? (ageMonth > 11
                                                                                    ? setAgeMonth(0)
                                                                                    : ageMonth,
                                                                                    ageDay > 31
                                                                                        ? setAgeDay(0)
                                                                                        : ageDay)
                                                                                : 0)
                                                                        : (setTitleDatavalue(
                                                                            "Years should not be more then 125"
                                                                        ),
                                                                            setOpen(true));
                                                                }}
                                                                className="block w-24	pl-3 placeholder:text-xs ml-2 h-8 border-gray-300 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                                // value={
                                                                //   ageYear >= 3 ? ageYear + " years" : 0
                                                                // }
                                                                // value={!ageYear ?'':ageYear <= 125?ageYear:(setTitleDatavalue("Years should not be more then 125"),
                                                                // setOpen(true))}
                                                                // value={!ageYear ? '' : ageYear}
                                                                value={!ageYear ? "" : ageYear}
                                                            // onBlur={!ageYear ? '' : ageYear <= 125 ? ageYear : (setTitleDatavalue("Years should not be more then 125"),
                                                            //   setOpen(true))}
                                                            />
                                                        )}
                                                        name="age"
                                                        control={control}
                                                        rules={{ required: false }}
                                                    />
                                                    {errors.age && errors.age.type === "required" && (
                                                        <p
                                                            role="alert"
                                                            className="text-red-500 text-xs pt-1"
                                                        >
                                                            Year is required
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="col-span-6 sm:col-span-6 w-40">
                                                    <label
                                                        htmlFor="age"
                                                        className="absolute pt-1 -top-1 ml-4 inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                                    >
                                                        Months<span className="text-red-700">*</span>
                                                    </label>
                                                    <Controller
                                                        render={({ field }) => (
                                                            <div className="flex">
                                                                <input
                                                                    {...field}
                                                                    type="text"
                                                                    name="age"
                                                                    // disabled={
                                                                    //   (disabled && !isComingFromEditAsBaby) ||
                                                                    //   isDateAuthentic
                                                                    // }
                                                                    disabled={isDateAuthentic}
                                                                    // maxLength={2}
                                                                    placeholder="Age in Months"
                                                                    // onChange={(e: any) => {
                                                                    //   setAgeMonth(e.target.value),
                                                                    //     calculateDOBByMonth(e);
                                                                    // }}

                                                                    onChange={(e) =>
                                                                        AgeValidationFunForMonth(e)
                                                                    }
                                                                    id="age"
                                                                    className="block w-24	pl-3 placeholder:text-xs ml-2 h-8 border-gray-300 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                                    // value={
                                                                    //   ageYear > 3
                                                                    //     ? 0
                                                                    //     : ageMonth >= 3 && ageYear < 3
                                                                    //       ? ageMonth + " months"
                                                                    //       : 0
                                                                    // }
                                                                    value={!ageMonth ? "" : ageMonth}
                                                                />
                                                            </div>
                                                        )}
                                                        name="age"
                                                        control={control}
                                                        rules={{ required: false }}
                                                    />
                                                    {errors.age && errors.age.type === "required" && (
                                                        <p
                                                            role="alert"
                                                            className="text-red-500 text-xs pt-1"
                                                        >
                                                            Month is required
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="col-span-6 sm:col-span-6 w-40">
                                                    <label
                                                        htmlFor="age"
                                                        className="absolute -top-1 ml-3 pt-1  inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                                    >
                                                        Days<span className="text-red-700">*</span>
                                                    </label>
                                                    <Controller
                                                        render={({ field }) => (
                                                            <div className="flex">
                                                                <input
                                                                    {...field}
                                                                    type="text"
                                                                    name="age"
                                                                    disabled={isDateAuthentic}
                                                                    maxLength={2}
                                                                    placeholder="Age in Days"
                                                                    // onChange={(e: any) => {
                                                                    //   setAgeDay(e.target.value),
                                                                    //     calculateDOBByDay(e);
                                                                    // }}
                                                                    onChange={(e) =>
                                                                        AgeValidationFunForDay(e)
                                                                    }
                                                                    id="age"
                                                                    className="block w-24	pl-3 placeholder:text-xs ml-2 h-8 border-gray-300 rounded-md p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                                    // value={
                                                                    //   ageYear > 3
                                                                    //     ? 0
                                                                    //     : ageMonth >= 3 && ageYear < 3
                                                                    //       ? ageDay - ageMonth * 30 + " days"
                                                                    //       : ageDay > 0 && ageYear < 3
                                                                    //         ? ageDay + "days"
                                                                    //         : 0
                                                                    // }
                                                                    value={!ageDay ? "" : ageDay}
                                                                />
                                                            </div>
                                                        )}
                                                        name="age"
                                                        control={control}
                                                        rules={{ required: false }}
                                                    />
                                                    {errors.age && errors.age.type === "required" && (
                                                        <p
                                                            role="alert"
                                                            className="text-red-500 text-xs pt-1"
                                                        >
                                                            Day is required
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                    <div className="grid grid-cols-3 gap-6">
                                        <div className="col-span-6 sm:col-span-4">
                                            <label
                                                htmlFor="preferredLanguage"
                                                className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                            >
                                                Preferred Language
                                            </label>
                                            <Controller
                                                render={({ field }) => (
                                                    <select
                                                        {...field}
                                                        id="preferredLanguage"
                                                        className="block w-full h-6 -mt-1 border-0 p-0 text-gray-500 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                    >
                                                        <option hidden>Select Language</option>
                                                        <option
                                                            value="English"
                                                            style={{ marginLeft: "20px" }}
                                                        >
                                                            English
                                                        </option>
                                                        <option
                                                            value="Hindi"
                                                            style={{ marginLeft: "20px" }}
                                                        >
                                                            Hindi
                                                        </option>
                                                        <option
                                                            value="Telugu"
                                                            style={{ marginLeft: "20px" }}
                                                        >
                                                            Telugu
                                                        </option>
                                                    </select>
                                                )}
                                                name="preferredLanguage"
                                                control={control}
                                                rules={{ required: false }}
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="relative col-span-6 h-8 sm:col-span-3 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                    <label
                                        htmlFor="mobileNumber"
                                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                    >
                                        Mobile Number<span className="text-red-700">*</span>
                                    </label>
                                    <Controller
                                        render={({ field }) => (
                                            <input
                                                {...field}
                                                type="text"
                                                maxLength={10}
                                                required
                                                //pattern="^[0-9]+$"
                                                pattern="[1-9]{1}[0-9]{9}"
                                                name="mobileNumber"
                                                disabled={disabled}
                                                id="mobileNumber"
                                                className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                placeholder="Mobile Number"
                                                value={getValidMobileNumber()}
                                            />
                                        )}
                                        name="mobileNumber"
                                        control={control}
                                        rules={{ required: false }}
                                    />
                                    {errors.mobileNumber &&
                                        errors.mobileNumber.type === "required" && (
                                            <p role="alert" className="text-red-500 text-xs pt-1">
                                                Mobile Number is required
                                            </p>
                                        )}
                                </div>
                                <div className="relative h-8 rounded-md border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                    <label
                                        htmlFor="mobileNumber"
                                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                    >
                                        Alternate Mobile Number
                                    </label>
                                    <Controller
                                        render={({ field }) => (
                                            <input
                                                {...field}
                                                type="text"
                                                name="mobileNumber"
                                                //pattern="^[0-9]+$"
                                                pattern="^\d{10}$"
                                                id="mobileNumber"
                                                maxLength={10}
                                                autoComplete="mobileNumber"
                                                placeholder="Mobile Number"
                                                className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                onChange={(e) => {
                                                    MobileNumberValidation(e),
                                                        setGeneralDetails({
                                                            ...generalDetails,
                                                            altMobileNumber: e.target.value,
                                                        });
                                                    field.onChange(e.target.value);
                                                }}
                                            />
                                        )}
                                        name="altMobileNumber"
                                        control={control}
                                        rules={{ required: false }}
                                    />
                                    {
                                        <div className="text-red-500 pt-3 text-sm">
                                            {alternateNumberValidationMessage}
                                        </div>
                                    }
                                </div>
                                {babyField ? (
                                    <>
                                        {inputDisabledEmail ? (
                                            <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                                <label
                                                    htmlFor="email-address"
                                                    className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                                >
                                                    Email address
                                                    <span className="text-red-700">*</span>
                                                </label>
                                                <Controller
                                                    render={({ field }) => (
                                                        <input
                                                            {...field}
                                                            type="text"
                                                            name="email-address"
                                                            pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
                                                            id="email-address"
                                                            autoComplete="email"
                                                            maxLength={75}
                                                            placeholder="Email"
                                                            // disabled={disabled}
                                                            className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                            onChange={(e) => {
                                                                setGeneralDetails({
                                                                    ...generalDetails,
                                                                    communication: {
                                                                        emailId: e.target.value,
                                                                    },
                                                                });
                                                                field.onChange(e.target.value);
                                                            }}
                                                        />
                                                    )}
                                                    name="emailId"
                                                    control={control}
                                                    rules={{ required: true }}
                                                />
                                                {errors.emailId &&
                                                    errors.emailId.type === "required" && (
                                                        <p
                                                            role="alert"
                                                            className="text-red-500 text-xs pt-1"
                                                        >
                                                            Email Address is required
                                                        </p>
                                                    )}
                                            </div>
                                        ) : (
                                            <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                                <label
                                                    htmlFor="email-address"
                                                    className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                                >
                                                    Email address
                                                    <span className="text-red-700">*</span>
                                                </label>
                                                <Controller
                                                    render={({ field }) => (
                                                        <input
                                                            {...field}
                                                            type="text"
                                                            name="email-address"
                                                            pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
                                                            id="email-address"
                                                            autoComplete="email"
                                                            maxLength={75}
                                                            placeholder="Email"
                                                            className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                            onChange={(e) => {
                                                                setGeneralDetails({
                                                                    ...generalDetails,
                                                                    communication: {
                                                                        emailId: e.target.value,
                                                                    },
                                                                });
                                                                field.onChange(e.target.value);
                                                            }}
                                                        />
                                                    )}
                                                    name="emailId"
                                                    control={control}
                                                    rules={{ required: true }}
                                                />
                                                {errors.emailId &&
                                                    errors.emailId.type === "required" && (
                                                        <p
                                                            role="alert"
                                                            className="text-red-500 text-xs pt-1"
                                                        >
                                                            Email Address is required
                                                        </p>
                                                    )}
                                            </div>
                                        )}
                                    </>
                                ) : inputDisabledEmail ? (
                                    <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                        <label
                                            htmlFor="email-address"
                                            className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                        >
                                            Email address<span className="text-red-700">*</span>
                                        </label>
                                        <Controller
                                            render={({ field }) => (
                                                <input
                                                    {...field}
                                                    type="text"
                                                    name="email-address"
                                                    pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
                                                    // disabled={disabled}
                                                    id="email-address"
                                                    maxLength={75}
                                                    autoComplete="email"
                                                    placeholder="Email"
                                                    className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                    onChange={(e) => {
                                                        setGeneralDetails({
                                                            ...generalDetails,
                                                            communication: { emailId: e.target.value },
                                                        });
                                                        field.onChange(e.target.value);
                                                    }}
                                                />
                                            )}
                                            name="emailId"
                                            control={control}
                                            rules={{ required: true }}
                                        />
                                        {schemaData?.appUserInfo?.communication
                                            .isEmailVerified === false ? (
                                            <div className="relative h-8 shadow-sm ">
                                                <span className="text-xs px-2 text-red-500 -mt-4">
                                                    Email not Verified
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        sendEmail(
                                                            schemaData?.appUserInfo?.communication.emailId
                                                        ),
                                                            setAlertMessage("Sent Mail Successfully"),
                                                            setAlertMessageStatus(true);
                                                    }}
                                                    className="-mt-2 inline-flex items-center rounded-md border border-transparent bg-indigo-600 px-1 py-1 text-xs leading-4 text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                                                >
                                                    Resend
                                                </button>
                                            </div>
                                        ) : schemaData?.appUserInfo?.communication
                                            .isEmailVerified ? (
                                            schemaData?.appUserInfo?.communication
                                                ?.isEmailVerified !== false &&
                                                router?.query?.prismUHId ? (
                                                <p className="text-xs py-3 text-lime-500">
                                                    Verified Email
                                                </p>
                                            ) : null
                                        ) : null}
                                        {errors.emailId &&
                                            errors.emailId.type === "required" && (
                                                <p
                                                    role="alert"
                                                    className="text-red-500 text-xs pt-1"
                                                >
                                                    Email Address is required
                                                </p>
                                            )}
                                    </div>
                                ) : (
                                    <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                        <label
                                            htmlFor="email-address"
                                            className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                        >
                                            Email address<span className="text-red-700">*</span>
                                        </label>
                                        <Controller
                                            render={({ field }) => (
                                                <input
                                                    {...field}
                                                    type="text"
                                                    name="email-address"
                                                    pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
                                                    //  disabled={disabled}
                                                    id="email-address"
                                                    maxLength={75}
                                                    autoComplete="email"
                                                    placeholder="Email"
                                                    className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                                    onChange={(e) => {
                                                        setGeneralDetails({
                                                            ...generalDetails,
                                                            communication: { emailId: e.target.value },
                                                        });
                                                        field.onChange(e.target.value);
                                                    }}
                                                />
                                            )}
                                            name="emailId"
                                            control={control}
                                            rules={{ required: true }}
                                        />
                                        {schemaData?.appUserInfo?.communication
                                            .isEmailVerified === false ? (
                                            <div className="relative h-8 shadow-sm ">
                                                <span className="text-xs px-2 text-red-500 -mt-4">
                                                    Email not Verified
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        sendEmail(
                                                            schemaData?.appUserInfo?.communication.emailId
                                                        ),
                                                            setAlertMessage("Sent Mail Successfully"),
                                                            setAlertMessageStatus(true);
                                                    }}
                                                    className="-mt-2 inline-flex items-center rounded-md border border-transparent bg-indigo-600 px-1 py-1 text-xs leading-4 text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                                                >
                                                    Resend
                                                </button>
                                            </div>
                                        ) : schemaData?.appUserInfo?.communication
                                            .isEmailVerified ? (
                                            schemaData?.appUserInfo?.communication
                                                ?.isEmailVerified !== false &&
                                                router?.query?.prismUHId ? (
                                                <p className="text-xs py-3 text-lime-500">
                                                    Verified Email
                                                </p>
                                            ) : null
                                        ) : null}
                                        {errors.emailId &&
                                            errors.emailId.type === "required" && (
                                                <p
                                                    role="alert"
                                                    className="text-red-500 text-xs pt-1"
                                                >
                                                    Email Address is required
                                                </p>
                                            )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default GeneralDetails;