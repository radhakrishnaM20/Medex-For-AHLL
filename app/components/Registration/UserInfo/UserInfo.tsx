import { useEffect, useState } from "react";
import {
  Collapse,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Radio,
  Select,
  Skeleton,
} from "antd";

import {
  calculateAgeInDays,
  calculateDateOfBirth,
} from "../../../utilities/commons";
import { PREFERENCE_TYPES } from "../../../constants";
import { useAppSelector } from "../../../redux/hooks";
import { RootState } from "../../../redux/store";
import { NextRouter, useRouter } from "next/router";

const languageOptions: any[] = [
  { label: "English", value: "English" },
  { label: "Hindi", value: "Hindi" },
  { label: "Telugu", value: "Telugu" },
  { label: "Tamil", value: "Tamil" },
  { label: "Kannada", value: "Kannada" },
  { label: "Malayalam", value: "Malayalam" },
];

const { Panel } = Collapse;
const UserInfo = (props: any) => {
  const router: NextRouter = useRouter();
  const { form, loading } = props;
  // state variables
  const getScopes = useAppSelector((state: RootState) => state.preferences);
  // component variables
  const [salutations, setSalutions] = useState<any[]>([]);
  const title: string = Form.useWatch("title", form);
  const dateOfBirth: any = Form.useWatch("dateOfBirth", form);
  const communicationMobileType: string = Form.useWatch(
    "communicationMobileType",
    form
  );
  const [age, setAge] = useState<any>({
    ageYear: 0,
    ageMonth: 0,
    ageDay: 0,
    showBabyParent: false,
    communicationMobileType: false,
  });

  useEffect(() => {
    let result: any = calculateAgeInDays(dateOfBirth);
    if (result) {
      setAge((prevState: any) => ({ ...prevState, ...result }));
      Object.keys(result).map((item: any) =>
        form.setFieldValue(item, result[item])
      );
    } else {
      setAge((prevState: any) => ({
        ...prevState,
        ageYear: 0,
        ageMonth: 0,
        ageDay: 0,
      }));
      let fields: string[] = ["ageYear", "ageMonth", "ageDay"];
      fields.map((item: any) => form.setFieldValue(item, result[item]));
    }
  }, [dateOfBirth]);

  useEffect(() => {
    setAge((prevState: any) => ({
      ...prevState,
      showBabyParent: title === "Baby." ? true : false,
    }));
  }, [title]);

  useEffect(() => {
    setAge((prevState: any) => ({
      ...prevState,
      communicationMobileType: communicationMobileType !== "primary" ? true: false,
    }));
  }, [communicationMobileType]);

  useEffect(() => {
    if (getScopes?.length > 0) {
      const scopesFromPreference = getScopes?.filter(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.SALUTATIONS
      );
      let objSort = scopesFromPreference?.[0]?.preferenceInfo?.salutations;
      objSort = objSort.map((item: any) => {
        return { label: item, value: item };
      });
      setSalutions(objSort);
    }
  }, [getScopes]);

  const disableFutureDates = (current: any) => {
    // Disable dates that are after today (including tomorrow)
    return current && current.isAfter(new Date(), "day");
  };

  const handleAgeChange = (field: string, val: any) => {
    let value: number = val;
    if (field === "ageDay") {
      value = Math.min(Math.max(value, 0), 31); // Restrict ageDay to 0-31
    }
    if (field === "ageMonth") {
      value = Math.min(Math.max(value, 0), 12); // Restrict ageMonth to 0-12
    }
    if (field === "ageYear") {
      value = Math.max(value, 0); // Restrict ageYear to 0+
    }
    setAge((prevState: any) => ({ ...prevState, [field]: value }));
    let data = { ...age, [field]: value };
    const { ageYear, ageMonth, ageDay } = data;
    const calculatedDob = calculateDateOfBirth(ageYear, ageMonth, ageDay);
    form.setFieldValue("dateOfBirth", calculatedDob);
  };

  function handleDateChange(e: any) {
    form.setFieldValue("dateOfBirth", e);
    let result: any = calculateAgeInDays(dateOfBirth);
    if (result) {
      setAge((prevState: any) => ({ ...prevState, ...result }));
      Object.keys(result).map((item: any) =>
        form.setFieldValue(item, result[item])
      );
    } else {
      setAge((prevState: any) => ({
        ...prevState,
        ageYear: 0,
        ageMonth: 0,
        ageDay: 0,
      }));
      let fields: string[] = ["ageYear", "ageMonth", "ageDay"];
      fields.map((item: any) => form.setFieldValue(item, result[item]));
    }
  }

  return (
    <Collapse defaultActiveKey={["1"]} className="mb-4">
      <Panel header="General Details" key="1">
        <div className="grid grid-cols-3 gap-4">
          <Form.Item label={"Title"} name={"title"} required={true}>
            { loading ? <Skeleton.Input active className="w-full" /> : <Select
              options={salutations}
              className="rounded-md border-gray-300 h-8"
              placeholder="Select Title"
            />}
          </Form.Item>
          <Form.Item label={"Gender"} name={"gender"} required={true}>
            <Radio.Group>
              <Radio value="Male">Male</Radio>
              <Radio value="Female">Female</Radio>
              <Radio value={"Others"}>Others</Radio>
            </Radio.Group>
          </Form.Item>
          {age.showBabyParent ? (
            <Form.Item
              label="Baby's Parent Name"
              name={"babysParentName"}
              required={true}
              rules={[
                { required: true, message: "Baby's Parent Name is required" },
                {
                  pattern: /^[A-Za-z]+( [A-Za-z]+)*$/,
                  message: "Baby's Parent Name is not valid",
                },
              ]}
            >
              { loading ? <Skeleton.Input active className="w-full" /> : <Input
                placeholder="Enter Baby's Parent Name"
                maxLength={128}
                className="rounded-md border-gray-300 h-8"
              />}
            </Form.Item>
          ) : (
            <div className="w-full"></div>
          )}
        </div>
        <div className="grid grid-cols-3 gap-4">
          <Form.Item
            label={"First Name"}
            name={"firstName"}
            required={true}
            rules={[
              { required: true, message: "First Name is required" },
              { pattern: /^[A-Za-z]+$/, message: "First Name is not valid" },
            ]}
          >
            { loading ? <Skeleton.Input active className="w-full" /> : <Input
              placeholder="Enter First Name"
              maxLength={128}
              className="rounded-md border-gray-300 h-8"
            />}
          </Form.Item>
          <Form.Item
            label={"Middle Name"}
            name={"middleName"}
            rules={[
              {
                pattern: /^[A-Za-z]+( [A-Za-z]+)*$/,
                message: "Middle Name is not valid",
              },
            ]}
          >
            {loading ? <Skeleton.Input active className="w-full" /> : <Input
              placeholder="Enter Middle Name"
              maxLength={128}
              className="rounded-md border-gray-300 h-8"
            />}
          </Form.Item>
          <Form.Item
            label={"Last Name"}
            name={"lastName"}
            required={true}
            rules={[
              { required: true, message: "Last Name is required" },
              {
                pattern: /^[A-Za-z]+( [A-Za-z]+)*$/,
                message: "Middle Name is not valid",
              },
            ]}
          >
            { loading ? <Skeleton.Input active className="w-full" /> : <Input
              placeholder="Enter Last Name"
              maxLength={128}
              className="rounded-md border-gray-300 h-8"
            />}
          </Form.Item>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <Form.Item
            label={"Date Of Birth"}
            required={true}
            name={"dateOfBirth"}
            rules={[{ required: true, message: "Date of Birth is required" }]}
          >
            { loading ? <Skeleton.Input active className="w-full" /> : <DatePicker
              disabledDate={disableFutureDates}
              format={{ format: "DD/MM/YYYY" }}
              allowClear={false}
              onChange={(e: any) => handleDateChange(e)}
              className="w-full"
            />}
          </Form.Item>
          <div className="grid grid-cols-3 gap-2">
            <Form.Item
              name={"ageYear"}
              label="Years"
              required={true}
            >
              { loading ? <Skeleton.Input active /> : <InputNumber
                placeholder="Years"
                className="rounded-md border-gray-300 w-full h-8"
                value={age.ageYear}
                max={120}
                onChange={(e) => handleAgeChange("ageYear", e)}
              />}
            </Form.Item>
            <Form.Item
              name={"ageMonth"}
              label="Months"
              required={true}
            >
              { loading ? <Skeleton.Input active /> : <InputNumber
                value={age.ageMonth}
                placeholder="Months"
                className="rounded-md border-gray-300 w-full h-8"
                max={12}
                onChange={(e) => handleAgeChange("ageMonth", e)}
              />}
            </Form.Item>
            <Form.Item
              name={"ageDay"}
              label="Days"
              required={true}
            >
              { loading ? <Skeleton.Input active  /> : <InputNumber
                placeholder="Days"
                className="rounded-md border-gray-300 w-full h-8"
                max={31}
                value={age.ageDay.toString()}
                onChange={(e) => handleAgeChange("ageDay", e)}
              />}
            </Form.Item>
          </div>
          <Form.Item label={"Preferred Language"} name={"preferredLanguage"}>
          { loading ? <Skeleton.Input active className="w-full" /> : <Select
              className="rounded-md border-gray-300 h-8"
              placeholder="Select Language"
              options={[...languageOptions]}
            />}
          </Form.Item>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <Form.Item
            label={"Mobile Number"}
            name={"mobileNumber"}
            required={true}
            rules={[
              { required: true, message: "Mobile Number is required" },
              { pattern: /^[0-9]{10}$/, message: "Mobile Number is not valid" },
            ]}
          >
            { loading ? <Skeleton.Input active className="w-full" /> : <InputNumber
              minLength={10}
              maxLength={10}
              disabled={router.query?.prismUHId ? true : false}
              placeholder="Enter Mobile Number"
              className="rounded-md border-gray-300 w-full h-8"
            />}
          </Form.Item>
          <Form.Item
            label={"Alternate Mobile Number"}
            name={"altMobileNumber"}
            required={age.communicationMobileType}
            rules={[
              { required: age.communicationMobileType, message: "Alternate Mobile Number is required" },
              {
                pattern: /^[0-9]{10}$/,
                message: "Alternate Mobile Number is not valid",
              },
            ]}
          >
            { loading ? <Skeleton.Input active className="w-full" /> : <InputNumber
              placeholder="Enter Alternate Mobile Number"
              minLength={10}
              maxLength={10}
              className="rounded-md border-gray-300 w-full h-8"
            />}
          </Form.Item>
          <Form.Item
            label={"Email Address"}
            required={true}
            name={"email"}
            rules={[
              { required: true, message: "Email Address is required" },
              {
                pattern: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/,
                message: "Email Address is not valid",
              },
            ]}
          >
            { loading ? <Skeleton.Input active className="w-full" /> : <Input
              maxLength={128}
              placeholder="Enter Email Address"
              className="rounded-md border-gray-300 w-full h-8"
            />}
          </Form.Item>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <Form.Item
            label={"Communication Mobile Number"}
            name={"communicationMobileType"}
            required={true}
          >
            <Radio.Group>
              <Radio value="primary">Primary</Radio>
              <Radio value="alternate">Alternate</Radio>
            </Radio.Group>
          </Form.Item>
        </div>
      </Panel>
    </Collapse>
  );
};

export default UserInfo;
