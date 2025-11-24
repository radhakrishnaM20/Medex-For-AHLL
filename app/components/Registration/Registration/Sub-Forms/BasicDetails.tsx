import { useEffect, useState } from "react";
import {
  DatePicker,
  Form,
  Input,
  InputNumber,
  Radio,
  Select,
  Space,
} from "antd";
import PhoneInput from "react-phone-input-2";
import { useWatch } from "antd/lib/form/Form";
import parsePhoneNumberFromString from "libphonenumber-js";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import duration from "dayjs/plugin/duration";
import isLeapYear from "dayjs/plugin/isLeapYear";

import { disableFutureDates } from "../../../../utilities/commons";
import { PREFERENCE_TYPES } from "../../../../constants";

import "react-phone-input-2/lib/style.css";

dayjs.extend(customParseFormat);
dayjs.extend(duration);
dayjs.extend(isLeapYear);

const BasicDetails = (props: any) => {
  const { loading, scopes, form, editMode } = props;
  const [salutations, setSalutations] = useState<any[]>([]);
  const genderOptions: any[] = [
    { key: 1, label: "Male", value: "Male" },
    { key: 2, label: "Female", value: "Female" },
    { key: 3, label: "Others", value: "Others" },
  ];
  const communicationMobileOptions: any[] = [
    { key: 1, label: "Primary", value: "primary" },
    { key: 2, label: "Alternate", value: "alternate" },
  ];
  const languagePrefOptions: any[] = [
    { key: 1, label: "English", value: "English" },
    { key: 2, label: "Hindi", value: "Hindi" },
    { key: 3, label: "Telugu", value: "Telugu" },
    { key: 4, label: "Tamil", value: "Tamil" },
    { key: 5, label: "Kannada", value: "Kannada" },
    { key: 6, label: "Malayalam", value: "Malayalam" },
    { key: 7, label: "Marathi", value: "Marathi" },
  ];

  // side-effects
  useEffect(() => {
    if (scopes) {
      const prefInfo: any = scopes.find(
        (item: any) => item.preferenceType === PREFERENCE_TYPES.SALUTATIONS
      );
      const salList: any = prefInfo?.preferenceInfo?.salutations.map(
        (item: any, index: number) => ({
          key: index + 1,
          label: item,
          value: item,
        })
      );
      setSalutations(salList);
    }
  }, [scopes]);

  // when date of birth changes, update age
  const handleDateChange = (date: any | null) => {
    if (!date) {
      form.setFieldsValue({
        age: {
          years: null,
          months: null,
          days: null,
        },
      });
      return;
    }

    const now = dayjs();
    if (date.isAfter(now, "day")) return; // prevent future DOB

    // Use clone() so original date remains intact
    let tempDate = date.clone();

    const years = now.diff(tempDate, "year");
    tempDate = tempDate.add(years, "year");

    const months = now.diff(tempDate, "month");
    tempDate = tempDate.add(months, "month");

    const days = now.diff(tempDate, "day");

    form.setFieldsValue({
      age: {
        years,
        months,
        days,
      },
    });
  };

  // when age changes, update date of birth
  const handleAgeChange = () => {
    const age = form.getFieldValue("age") || {};
    // parse ints and default to 0
    let years = Number(age.years) || 0;
    let months = Number(age.months) || 0;
    let days = Number(age.days) || 0;
    // sanitize negatives
    if (years < 0) years = 0;
    if (months < 0) months = 0;
    if (days < 0) days = 0;

    // normalize months -> years if months >= 12
    if (months >= 12) {
      const extraYears = Math.floor(months / 12);
      years += extraYears;
      months = months % 12;
    }

    // clamp days to a reasonable max (we'll further validate below)
    if (days > 365) days = 365;

    // Build DOB by subtracting from "today" step-by-step using clones
    const today = dayjs().startOf("day");

    // Stepwise subtraction (immutable)
    let dob = today.subtract(years, "year");
    dob = dob.subtract(months, "month");

    // Now ensure 'days' does not exceed days-in-month relative to current dob context.
    // If days is larger than the days in dob's month, we allow it (it will go back into previous month),
    // but we should still prevent wildly large values (we already clamped above).

    dob = dob.subtract(days, "day");

    // Final sanity: if dob ends up in future (shouldn't), clamp to today
    if (dob.isAfter(today)) {
      dob = today;
    }

    // Now update the form's dateOfBirth with a dayjs object (or formatted string depending on your DatePicker)
    // If your DatePicker expects a dayjs instance, set that. If string, format accordingly.
    form.setFieldsValue({
      dateOfBirth: dob,
      age: { years: years, months: months, days: days },
    });
  };

  const showParentName = useWatch("title", form) === "Baby.";
  const showAltMobileMandatory =
    useWatch("communicationMobileType", form) === "Alternate";

  return (
    <>
      <div className="grid grid-cols-3 gap-6">
        <div className="flex flex-col gap-1">
          <label htmlFor="title" className="text-md font-normal">
            Title<span className="text-red-500"> *</span>
          </label>
          <Form.Item
            name={"title"}
            rules={[{ required: true, message: "Title is required" }]}
          >
            <Select
              id="title"
              showSearch
              loading={loading}
              className="w-full"
              allowClear
              placeholder="Select Title"
              options={salutations}
            />
          </Form.Item>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="gender" className="text-md font-normal">
            Gender<span className="text-red-500"> *</span>
          </label>
          <Form.Item
            name={"gender"}
            rules={[
              {
                required: true,
                message: "Gender is required",
              },
            ]}
          >
            <Radio.Group
              className="w-full"
              id="gender"
              options={genderOptions}
            ></Radio.Group>
          </Form.Item>
        </div>
        {showParentName && (
          <div className="flex flex-col gap-1">
            <label htmlFor="parentName" className="text-md font-normal">
              Baby's Parent Name<span className="text-red-500"> *</span>
            </label>
            <Form.Item
              name={"parentName"}
              rules={[
                {
                  required: true,
                  message: "Baby's parent name is required",
                },
                {
                  pattern: /^[A-Za-z]+(?: [A-Za-z]+)*$/,
                  message: "Baby's parent name is not valid",
                },
              ]}
            >
              <Input
                id="parentName"
                maxLength={32}
                className="w-full rounded-md"
                placeholder="Enter Baby's Parent Name"
              />
            </Form.Item>
          </div>
        )}
      </div>
      <div className="grid grid-cols-3 gap-6">
        <div className="flex flex-col gap-1">
          <label htmlFor="firstName" className="text-md font-normal">
            First Name<span className="text-red-500"> *</span>
          </label>
          <Form.Item
            name={"firstName"}
            rules={[
              { required: true, message: "First name is required" },
              { pattern: /^[A-Za-z]+$/, message: "First name is not valid" },
            ]}
          >
            <Input
              className="w-full rounded-md"
              id="firstName"
              maxLength={32}
              placeholder="Enter First Name"
            />
          </Form.Item>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="middleName" className="text-md font-normal">
            Middle Name
          </label>
          <Form.Item
            name={"middleName"}
            rules={[
              {
                pattern: /^[A-Za-z]+(?: [A-Za-z]+)*$/,
                message: "Middle name is not valid",
              },
            ]}
          >
            <Input
              className="w-full rounded-md"
              maxLength={32}
              id="middleName"
              placeholder="Enter Middle Name"
            />
          </Form.Item>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="lastName" className="text-md font-normal">
            Last Name
          </label>
          <Form.Item
            name={"lastName"}
            rules={[
              {
                pattern: /^[A-Za-z]+(?: [A-Za-z]+)*$/,
                message: "Last name is not valid",
              },
            ]}
          >
            <Input
              id="lastName"
              maxLength={32}
              className="w-full rounded-md"
              placeholder="Enter Last Name"
            />
          </Form.Item>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-6">
        <div className="flex flex-col gap-1">
          <label htmlFor="dateOfBirth" className="text-md font-normal">
            Date Of Birth<span className="text-red-500"> *</span>
          </label>
          <Form.Item
            name={"dateOfBirth"}
            rules={[{ required: true, message: "Date Of Birth is required" }]}
          >
            <DatePicker
              format={"DD/MM/YYYY"}
              id="dateOfBirth"
              disabledDate={disableFutureDates}
              onChange={handleDateChange}
              className="w-full rounded-md"
              placeholder="Select Date of Birth"
            />
          </Form.Item>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="age" className="text-md font-normal">
            Age<span className="text-red-500">*</span>
          </label>
          <Form.Item tooltip="Enter years, months, and days">
            <Space className="w-full">
              <Form.Item name={["age", "years"]} noStyle>
                <InputNumber
                  placeholder="Years"
                  className="rounded-md w-full"
                  min={0}
                  max={120}
                  onChange={handleAgeChange}
                />
              </Form.Item>

              <Form.Item name={["age", "months"]} noStyle>
                <InputNumber
                  placeholder="Months"
                  className="rounded-md w-full"
                  min={0}
                  max={11}
                  onChange={handleAgeChange}
                />
              </Form.Item>

              <Form.Item name={["age", "days"]} noStyle>
                <InputNumber
                  placeholder="Days"
                  className="rounded-md w-full"
                  min={0}
                  max={30}
                  onChange={handleAgeChange}
                />
              </Form.Item>
            </Space>
          </Form.Item>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="preferredLanguage" className="text-md font-normal">
            Preferred Language
          </label>
          <Form.Item name={"preferredLanguage"}>
            <Select
              className="w-full rounded-md"
              allowClear
              showSearch
              id="preferredLanguage"
              options={languagePrefOptions}
              placeholder="Select Preferred Language"
            />
          </Form.Item>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-6">
        <div className="flex flex-col gap-2">
          <label htmlFor="mobileNumber" className="text-md font-normal">
            Primary Mobile Number<span className="text-red-500"> *</span>
          </label>
          <Form.Item
            name={"mobileNumber"}
            rules={[
              { required: true, message: "Mobile Number is required" },
              {
                validator: async (_, value) => {
                  // react-phone-input-2 gives value like "919876543210" (without "+")
                  if (value) {
                    const formatted = value.includes("+") ? value : "+" + value;

                    const phoneNumber = parsePhoneNumberFromString(formatted);
                    if (!phoneNumber) {
                      return Promise.reject("Invalid phone number format");
                    }

                    // Check if the number is valid for that country
                    if (!phoneNumber.isValid()) {
                      return Promise.reject(
                        "Please enter a complete and valid number"
                      );
                    }

                    // Optional: ensure number length looks complete
                    // Some countries allow short formats, so check if it’s likely complete
                    const nationalNumber = phoneNumber.nationalNumber || "";
                    if (nationalNumber.length < 6) {
                      return Promise.reject(
                        "Please enter a complete phone number"
                      );
                    }
                  }

                  return Promise.resolve();
                },
              },
            ]}
          >
            <PhoneInput
              country={"in"} // default country
              searchPlaceholder="Search Country Code"
              disabled={editMode}
              inputStyle={{
                width: "100%",
                height: "32px",
                marginTop: "4px",
                borderRadius: "6px",
                borderColor: "#d9d9d9",
              }}
              buttonStyle={{
                border: "none",
                background: "transparent",
              }}
              dropdownStyle={{ zIndex: 2000 }}
              enableSearch
              inputProps={{
                name: "phone",
                required: true,
                autoFocus: false,
              }}
            />
          </Form.Item>
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="altMobileNumber" className="text-md font-normal">
            Alternate Mobile Number
            {showAltMobileMandatory && <span className="text-red-500"> *</span>}
          </label>
          <Form.Item
            name={"altMobileNumber"}
            rules={
              showAltMobileMandatory
                ? [
                    {
                      required: true,
                      message: "Alternate Mobile Number is required",
                    },
                    {
                      validator: async (_, value) => {
                        // react-phone-input-2 gives value like "919876543210" (without "+")
                        if (value && value.length > 3) {
                          const formatted = value.includes("+")
                            ? value
                            : "+" + value;

                          const phoneNumber =
                            parsePhoneNumberFromString(formatted);
                          if (!phoneNumber) {
                            return Promise.reject(
                              "Invalid phone number format"
                            );
                          }

                          // Check if the number is valid for that country
                          if (!phoneNumber.isValid()) {
                            return Promise.reject(
                              "Please enter a complete and valid number"
                            );
                          }

                          // Optional: ensure number length looks complete
                          // Some countries allow short formats, so check if it’s likely complete
                          const nationalNumber =
                            phoneNumber.nationalNumber || "";
                          if (nationalNumber.length < 6) {
                            return Promise.reject(
                              "Please enter a complete phone number"
                            );
                          }
                        }

                        return Promise.resolve();
                      },
                    },
                  ]
                : [
                    {
                      validator: async (_, value) => {
                        // react-phone-input-2 gives value like "919876543210" (without "+")
                        if (value && value.length > 3) {
                          const formatted = value.includes("+")
                            ? value
                            : "+" + value;

                          const phoneNumber =
                            parsePhoneNumberFromString(formatted);
                          if (!phoneNumber) {
                            return Promise.reject(
                              "Invalid phone number format"
                            );
                          }

                          // Check if the number is valid for that country
                          if (!phoneNumber.isValid()) {
                            return Promise.reject(
                              "Please enter a complete and valid number"
                            );
                          }

                          // Optional: ensure number length looks complete
                          // Some countries allow short formats, so check if it’s likely complete
                          const nationalNumber =
                            phoneNumber.nationalNumber || "";
                          if (nationalNumber.length < 6) {
                            return Promise.reject(
                              "Please enter a complete phone number"
                            );
                          }
                        }

                        return Promise.resolve();
                      },
                    },
                  ]
            }
          >
            <PhoneInput
              country={"in"} // default country
              searchPlaceholder="Search Country Code"
              inputStyle={{
                width: "100%",
                height: "32px",
                marginTop: "4px",
                borderRadius: "6px",
                borderColor: "#d9d9d9",
              }}
              buttonStyle={{
                border: "none",
                background: "transparent",
              }}
              dropdownStyle={{ zIndex: 2000 }}
              enableSearch
              inputProps={{
                name: "phone",
                required: true,
                autoFocus: false,
              }}
            />
          </Form.Item>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="email" className="text-md font-normal">
            Email Address<span className="text-red-500"> *</span>
          </label>
          <Form.Item
            name={"email"}
            rules={[
              { required: true, message: "Email Address is required" },
              {
                pattern: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/,
                message: `Email Address is not valid`,
              },
            ]}
          >
            <Input
              id="email"
              className="w-full rounded-md"
              maxLength={128}
              placeholder="Enter Email Address"
            />
          </Form.Item>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-6">
        <div className="flex flex-col gap-2">
          <label
            htmlFor="communicationMobileType"
            className="text-md font-normal"
          >
            Communication Mobile Type<span className="text-red-500"> *</span>
          </label>
          <Form.Item name={"communicationMobileType"}>
            <Radio.Group
              className="w-full"
              id="communicationMobileType"
              options={communicationMobileOptions}
            />
          </Form.Item>
        </div>
      </div>
    </>
  );
};

export default BasicDetails;
