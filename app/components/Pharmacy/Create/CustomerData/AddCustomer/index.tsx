import { useEffect, useReducer, useRef, useState } from "react";
import {
  Button,
  DatePicker,
  Form,
  Input,
  message,
  Modal,
  Radio,
  RadioChangeEvent,
  Select,
} from "antd";
import moment from "moment";

import {
  addressFields,
  genderFields,
  inputFields,
  PREFERENCE_TYPES,
} from "../../../../../constants";
import {
  convertString,
  convertStringToEpoch,
  disableFutureDates,
} from "../../../../../utilities/commons";
import PharmacyUsersService from "../../../../../services/pharmacyUsers.service";
import { useAppDispatch, useAppSelector } from "../../../../../redux/hooks";
import { tagUserToOrder } from "../../../../../redux/slices/pharmacyorders";
import { AddCustomerProps, pharmacyFormProps } from "../../../../../types";
import { AppDispatch, RootState } from "../../../../../redux/store";
import PinCodeComponent from "./PinCode";

import "antd/dist/antd.css";

const reducerFn = (state: any, action: any): any => {
  switch (action.type) {
    case "dob":
      return { ...state, dob: action.value };
    case "gender":
      return { ...state, gender: action.value };
    case "reset":
      return { state, dob: "", gender: "" };
    default:
      return state;
  }
};

const AddCustomer = ({
  phoneNumber,
  showUserModal,
  dispatchFn,
  setIsModalOpen,
  setShowUserModal,
  messageApi,
  mode = "create",
  customerInfo = {},
}: AddCustomerProps) => {
  const [form] = Form.useForm();
  // state variables
  const appDispatch: AppDispatch = useAppDispatch();
  const getScopes = useAppSelector((state: RootState) => state?.preferences);
  const customerDataInfo = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  // component variables
  const pincodeRef = useRef<any>(null);
  const [salutionsTitles, setSalutionsTitles] = useState<any[]>([]);
  const [radioState, dispatch] = useReducer(reducerFn, { dob: "", gender: "" });

  // side-effects
  useEffect(() => {
    getSalutationsFromPreference(); // get the default salutations available
  }, []);

  useEffect(() => {
    form.setFieldValue("phoneNumber", phoneNumber);
    if (mode === "edit") {
      let fields: string[] = [
        "salutation",
        "gender",
        "firstName",
        "lastName",
        "dateOfBirth",
      ];
      fields.forEach((field: string) => {
        if (field === "dateOfBirth") {
          let dob = customerInfo?.appUserInfo?.dob;
          form.setFieldValue(
            field,
            dob === undefined || dob === "Invalid date"
              ? null
              : moment(dob, "DD/MM/YYYY")
          );
          dispatch({
            type: "dob",
            value:
              dob === undefined || dob === "Invalid date"
                ? null
                : moment(dob, "DD/MM/YYYY"),
          });
        } else if (field === "salutation") {
          form.setFieldValue(field, customerInfo?.appUserInfo?.title);
        } else {
          form.setFieldValue(field, customerInfo?.appUserInfo?.[field]);
        }
      });
    }
  }, [phoneNumber, showUserModal]);

  // functions
  const getSalutationsFromPreference = async (): Promise<void> => {
    if (getScopes?.length > 0) {
      const scopesFromPreference = getScopes?.filter(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.SALUTATIONS
      );
      let objSort = scopesFromPreference?.[0]?.preferenceInfo?.salutations; //?.sort((a: any, b: any) => a?.localeCompare(b))
      let array = objSort.map((item: string, index: number) => ({
        label: item,
        value: item,
      }));
      setSalutionsTitles(array);
    }
  };

  async function onSubmit(data: any): Promise<void> {
    try {
      form.validateFields();
      let dateVals = convertStringToEpoch(radioState.dob);
      let payload: any = {
        appUserInfo: {
          title: data.salutation,
          gender: data.gender,
          firstName: data.firstName,
          lastName: data.lastName,
          fullName: `${data.salutation} ${data.firstName} ${data.lastName}`,
          dob: dateVals.formattedDate,
          dobInEpoch: dateVals.epochTime,
          mobileNumber: data.phoneNumber,
          temporaryAddress: {
            address: data.pincode
              ? `${data.area} ${data.city} ${data.state} ${data.country} ${data.pincode}`
              : "",
            location: data.location,
            pincode: data.pincode,
            area: data.area,
            city: data.city,
            state: data.state,
            country: data.country,
          },
        },
        facilities: {
          ...customerDataInfo.decodedTokenInfo.facility,
        },
      };
      if (mode === "edit") {
        payload = {
          ...customerInfo,
          ...payload,
        };
        delete payload._id;
      }
      let result = await new PharmacyUsersService().addNewUser(payload);
      if (result) {
        if (mode !== "edit") {
          messageApi.open({
            type: "success",
            content: "Customer Added Successfully",
          });
          appDispatch(tagUserToOrder(result));
          dispatch({ type: "reset" });
          dispatchFn({ type: "input", value: "" });
        } else {
          appDispatch(tagUserToOrder(result));
          message.success("Customer updated successfully.");
        }
        form.resetFields();
        pincodeRef.current.updateValue("");
        setShowUserModal(false);
        setIsModalOpen(false);
      }
    } catch (error: any) {
      console.error(error);
      return error;
    }
  }

  function changeDatePicker(e: any): void {
    form.setFieldValue("dateOfBirth", e);
    dispatch({ type: "dob", value: e });
  }

  const titleTemplate = () => (
    <div className="text-lg font-semibold">
      {mode === "create" ? "Create Customer" : "Edit Customer"}
    </div>
  );

  function renderFooter() {
    return (
      <div className="flex justify-end gap-2">
        <Button
          htmlType="reset"
          onClick={() => {
            dispatch({ type: "reset" });
            form.resetFields();
            setShowUserModal(false);
          }}
          className="rounded-md font-semibold bg-white text-black border-white focus:border-white shadow-md"
        >
          Cancel
        </Button>
        <Button
          htmlType="submit"
          onClick={() => form.submit()}
          className={`bg-[#007a9e] rounded-md text-white font-semibold border-[#007a9e]`}
        >
          Submit
        </Button>
      </div>
    );
  }

  return (
    <Modal
      title={titleTemplate()}
      open={showUserModal}
      onCancel={() => setShowUserModal(false)}
      footer={renderFooter()}
      className="w-max"
    >
      <Form form={form} name="customer-form" onFinish={onSubmit}>
        <div className="mb-2 text-lg border-b-2 border-gray-200">
          Basic Details
        </div>
        <div className="grid md:grid-cols-3 sm:grid-cols-1 gap-x-4">
          {inputFields.map(
            (
              inputField: {
                label: keyof pharmacyFormProps;
                field: string;
                type: string;
                maxLength?: number;
                required: boolean;
                regex?: RegExp;
              },
              index: number
            ) => (
              <div key={`${inputField.label}_${index}`}>
                <label>
                  {convertString(inputField.label)}
                  {inputField.required && (
                    <span className="text-red-500">*</span>
                  )}
                </label>
                {(() => {
                  switch (inputField.field) {
                    case "dropdown":
                      return (
                        <Form.Item
                          name={`${inputField.label}`}
                          rules={[
                            {
                              required: inputField.required,
                              message: `${convertString(
                                inputField.label
                              )} is required`,
                            },
                          ]}
                        >
                          <Select
                            options={salutionsTitles}
                            placeholder={`Select ${convertString(
                              inputField.label
                            )}`}
                            className="flex items-center"
                            style={{ height: "32px" }}
                          />
                        </Form.Item>
                      );
                    case "input":
                      return (
                        <Form.Item
                          name={`${inputField.label}`}
                          rules={[
                            {
                              required: inputField.required,
                              message: `${convertString(
                                inputField.label
                              )} is required`,
                            },
                            ...(inputField.label === "phoneNumber"
                              ? [
                                  {
                                    pattern: /^\d{10}$/,
                                    message:
                                      "Phone number must be exactly 10 digits",
                                  },
                                ]
                              : inputField?.regex
                              ? [
                                  {
                                    pattern: inputField?.regex,
                                    message: `${convertString(
                                      inputField.label
                                    )} is not valid.`,
                                  },
                                ]
                              : []),
                          ]}
                        >
                          <Input
                            maxLength={inputField.maxLength}
                            className="rounded-md"
                            disabled={
                              inputField.label === "phoneNumber" &&
                              mode === "edit"
                            }
                            placeholder={`Enter ${convertString(
                              inputField.label
                            )}`}
                            style={{ height: "32px" }}
                          />
                        </Form.Item>
                      );
                    case "radio":
                      return (
                        <Form.Item
                          name={`${inputField.label}`}
                          rules={[
                            { required: true, message: "Gender is required" },
                          ]}
                        >
                          <Radio.Group
                            id={inputField.label}
                            value={radioState.gender}
                            onChange={(e: RadioChangeEvent) => {
                              dispatch({
                                type: inputField.label,
                                value: e.target.value,
                              });
                              form.setFieldValue("gender", e.target.value);
                            }}
                            className="w-full mt-2"
                          >
                            {genderFields.map((gender: string) => (
                              <Radio key={gender} value={gender}>
                                {gender}
                              </Radio>
                            ))}
                          </Radio.Group>
                        </Form.Item>
                      );
                    case "datePicker":
                      return (
                        <Form.Item name={inputField.label}>
                          <DatePicker
                            disabledDate={disableFutureDates}
                            value={radioState.dob}
                            onChange={(e) => changeDatePicker(e)}
                            className="w-full rounded-md"
                            id={inputField.label}
                            placeholder="Enter the DOB"
                          />
                        </Form.Item>
                      );
                  }
                })()}
              </div>
            )
          )}
        </div>
        <div className="mb-2 text-lg border-b-2 border-gray-200">
          Address Details
        </div>
        <div className="grid md:grid-cols-3 sm:grid-cols-1 gap-x-4">
          {addressFields.map(
            (
              inputField: {
                label: keyof pharmacyFormProps;
                field: string;
                maxLength?: number;
                required: boolean;
              },
              index: number
            ) => (
              <div key={`${inputField.label}_${index}`}>
                <label>
                  {convertString(inputField.label)}
                  {inputField.required && (
                    <span className="text-red-500">*</span>
                  )}
                </label>
                {(() => {
                  if (inputField.field === "input") {
                    return (
                      <>
                        {inputField.label === "pincode" ? (
                          <Form.Item name={`${inputField.label}`}>
                            <PinCodeComponent
                              ref={pincodeRef}
                              customerInfo={customerInfo}
                              mode="edit"
                              setValue={form.setFieldValue}
                            />
                          </Form.Item>
                        ) : (
                          <Form.Item name={`${inputField.label}`}>
                            <Input
                              maxLength={inputField.maxLength}
                              className="rounded-md"
                              placeholder={`Enter ${convertString(
                                inputField.label
                              )}`}
                              style={{ height: "32px" }}
                            />
                          </Form.Item>
                        )}
                      </>
                    );
                  }
                })()}
              </div>
            )
          )}
        </div>
      </Form>
    </Modal>
  );
};

export default AddCustomer;
