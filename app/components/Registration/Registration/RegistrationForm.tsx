import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Breadcrumb, Button, Card, Form, message } from "antd";
import _ from "lodash";

import {
  convertFormDataToPatientObj,
  convertPatientDataToFormData,
} from "../../../utilities/commons";
import IdentificationDetails from "./Sub-Forms/IdentificationDetails";
import RelationDetails from "./Sub-Forms/RelationDetails";
import PersonalDetails from "./Sub-Forms/PersonalDetails";
import AddressDetails from "./Sub-Forms/AddressDetails";
import SponsorDetails from "./Sub-Forms/SponsorDetails";
import ConsentDetails from "./Sub-Forms/ConsentDetails";
import BasicDetails from "./Sub-Forms/BasicDetails";
import usersService from "../../../services/users.service";
import { useAppSelector } from "../../../redux/hooks";
import { RootState } from "../../../redux/store";

const RegistrationForm = (props: any) => {
  const { loading, setLoading, patientUHID, editMode, router, userPhoneNumber } = props;
  // state variables
  const { patientInfo } = useAppSelector((state: RootState) => state.customer);
  const customerInfo = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  const scopes = useAppSelector((state: RootState) => state.preferences);
  // component variables
  const [form] = Form.useForm();
  const [currentStep, setCurrentStep] = useState<number>(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const stepItems = [
    {
      title: "Basic Details",
      subTitle: "Patient’s basic information",
      required: true,
    },
    {
      title: "Address Details",
      subTitle: "Permanent and communication address",
      required: true,
    },
    {
      title: "Identification Details",
      subTitle: "Identity verification details",
      required: true,
    },
    {
      title: "Personal Details",
      subTitle: "Additional personal information",
      required: true,
    },
    {
      title: "Relation Details",
      subTitle: "Family or relation information",
      required: false,
    },
    {
      title: "Sponsor Details",
      subTitle: "Corporate or sponsor details",
      required: false,
    },
    {
      title: "Consent Details",
      subTitle: "Patient consent information",
      required: true,
    },
  ];

  // refs for each section
  const sectionRefs = useRef<HTMLDivElement[]>([]);

  // scroll to a section when clicked
  const handleStepClick = (index: number) => {
    setCurrentStep(index);
    sectionRefs.current[index]?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  // track active section on scroll
  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const scrollTop = container.scrollTop;
    const offsets = sectionRefs.current.map((ref) => ref?.offsetTop || 0);
    const currentIndex = offsets.findIndex((offset, i) => {
      const nextOffset = offsets[i + 1] || Infinity;
      return scrollTop >= offset - 100 && scrollTop < nextOffset - 100;
    });

    if (currentIndex !== -1 && currentIndex !== currentStep) {
      setCurrentStep(currentIndex);
    }
  }, [currentStep]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (container) container.addEventListener("scroll", handleScroll);
    return () => container?.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  useEffect(() => {
    if (!form) return;

    if (!editMode && userPhoneNumber) {
      setTimeout(() => {
        form.setFieldsValue({
          mobileNumber: `+91 ${userPhoneNumber}`,
          dateOfBirth: null,
        });
      }, 0);
    }
  }, [editMode, userPhoneNumber, form]);

  const renderTitle = () => (
    <div className="flex items-center justify-between">
      <Breadcrumb>
        <Breadcrumb.Item>
          <Link href={"/home"}>Home</Link>
        </Breadcrumb.Item>
        {editMode ? (
          <Breadcrumb.Item>
            <Link href={`/customer/${patientInfo?.medexUID}`}>
              Customer Dashboard
            </Link>
          </Breadcrumb.Item>
        ) : (
          <Breadcrumb.Item>Patient Registration Form</Breadcrumb.Item>
        )}
        {editMode ? <Breadcrumb.Item>{patientUHID}</Breadcrumb.Item> : <Breadcrumb.Item>Create</Breadcrumb.Item>}
      </Breadcrumb>
      <div className="flex items-center gap-2">
        <Button
          htmlType="reset"
          onClick={() => form.resetFields()}
          className="rounded-md text-black font-semibold border-gray-300"
        >
          Cancel
        </Button>
        <Button
          onClick={() => form.submit()}
          className="rounded-md bg-cyan-600 text-white font-semibold border-cyan-600"
        >
          Submit
        </Button>
      </div>
    </div>
  );

  async function handleSubmit(values: any) {
    try {
      setLoading(true);
      const defaultValues: any = convertPatientDataToFormData(patientInfo);
      let modifedKeys: any = _.keys(
        _.pickBy(values, (v, k) => !_.isEqual(v, defaultValues[k]))
      );
      if (modifedKeys.length > 0) {
        const payload: any = convertFormDataToPatientObj(
          values,
          patientInfo,
          customerInfo.decodedTokenInfo
        );
        const result: any = await usersService.addUser(payload);
        if (result) {
          message.success(`User updated successfully.`, 2);
          router.push(`/customer/${result.medexUID}`);
          setLoading(false);
          return;
        }
      } else {
        message.error(`No Fields modified to perform action.`, 2);
        setLoading(false);
        return;
      }
    } catch (error: any) {
      message.error(`Error while saving Patient Details.`, 2);
      console.error(error);
    }
  }

  useEffect(() => {
    if (patientInfo && Object.keys(patientInfo).length > 0) {
      const values = convertPatientDataToFormData(patientInfo);
      form.setFieldsValue(values);
    }
  }, [patientInfo]);

  return (
    <div className="bg-[#F0F2F4] flex h-[calc(100vh-81px)] overflow-hidden">
      {/* Form Content */}
      {<Card
        title={renderTitle()}
        loading={loading}
        className="w-full"
        headStyle={{ background: "#fafafa", borderBottom: "1px solid #f0f0f0" }}
        bodyStyle={{ padding: 0 }}
      >
        <div
          ref={scrollContainerRef}
          className="overflow-y-auto px-4 py-2 h-[80vh] scroll-smooth"
        >
          <Form form={form} layout="vertical" onFinish={handleSubmit}>
            {stepItems.map((step, index) => (
              <div
                key={`${step.title}-${index}`}
                ref={(el) => (sectionRefs.current[index] = el!)}
                className="mb-2"
              >
                <h3 className="text-lg font-semibold mb-3 text-gray-800 border-b pb-2">
                  {step.title}
                </h3>
                {index === 0 && (
                  <BasicDetails
                    scopes={scopes}
                    loading={loading}
                    form={form}
                    editMode={editMode}
                  />
                )}
                {index === 1 && (
                  <AddressDetails
                    scopes={scopes}
                    loading={loading}
                    form={form}
                  />
                )}
                {index === 2 && (
                  <IdentificationDetails
                    scopes={scopes}
                    loading={loading}
                    form={form}
                  />
                )}
                {index === 3 && (
                  <PersonalDetails
                    form={form}
                    scopes={scopes}
                    loading={loading}
                  />
                )}
                {index === 4 && (
                  <RelationDetails
                    form={form}
                    scopes={scopes}
                    loading={loading}
                  />
                )}
                {index === 5 && (
                  <SponsorDetails
                    form={form}
                    scopes={scopes}
                    loading={loading}
                  />
                )}
                {index === 6 && (
                  <ConsentDetails
                    form={form}
                    scopes={scopes}
                    loading={loading}
                    editMode={editMode}
                  />
                )}
              </div>
            ))}
          </Form>
        </div>
      </Card>}
      {/* Sidebar */}
      <div className="w-80 flex flex-col gap-2 overflow-y-auto pl-2 py-2 sticky top-0 self-start">
        {stepItems.map((step, index) => {
          const isActive = index === currentStep;
          return (
            <div
              key={index}
              onClick={() => handleStepClick(index)}
              className={`cursor-pointer flex items-start gap-3 rounded-lg p-3 transition-all border 
                ${
                  isActive
                    ? "bg-blue-50 border-blue-400"
                    : "bg-white border-gray-200 hover:border-blue-300"
                }`}
            >
              <div>
                <div className="font-medium text-gray-800 flex items-center">
                  {step.title}
                  {step.required && (
                    <span className="text-red-500 ml-1">*</span>
                  )}
                </div>
                {step.subTitle && (
                  <div className="text-xs text-gray-500">{step.subTitle}</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RegistrationForm;
