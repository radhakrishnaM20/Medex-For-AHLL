import { useEffect, useReducer, useRef, useState } from "react";
import { Button, DatePicker, Form, Input, Modal, Radio, Select } from "antd";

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

const customerKeys: string[] = [
  "firstName",
  "lastName",
  "salutation",
  "gender",
  "phoneNumber",
];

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

const AddCustomer = ({ phoneNumber, showUserModal, dispatchFn, setIsModalOpen, setShowUserModal, messageApi }: AddCustomerProps) => {
  const [form] = Form.useForm();
  // state variables
  const appDispatch: AppDispatch = useAppDispatch();
  const getScopes = useAppSelector((state: RootState) => state?.preferences);
  const customerInfo = useAppSelector((state: RootState) => state.loggedInUserInfo);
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
  }, [phoneNumber]);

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
    let dateVals = convertStringToEpoch(radioState.dob);
    let payload: any = {
      salutation: data.salutation,
      gender: data.gender,
      firstName: data.firstName,
      lastName: data.lastName,
      dob: dateVals.formattedDate,
      dobEpoch: dateVals.epochTime,
      phoneNumber: data.phoneNumber,
      addressInfo: {
        location: data.location,
        pincode: data.pincode,
        area: data.area,
        city: data.city,
        state: data.state,
        country: data.country,
      },
      facilityInfo: {
        ...customerInfo.decodedTokenInfo.facility,
      },
    };
    let result = await new PharmacyUsersService().addNewUser(payload);
    if (result) {
      messageApi.open({
        type: "success",
        content: "Customer Added Successfully",
      });
      appDispatch(tagUserToOrder(result));
      dispatch({ type: "reset" });
      form.resetFields();
      dispatchFn({ type: "input", value: "" });
      pincodeRef.current.updateValue("");
      setShowUserModal(false);
      setIsModalOpen(false);
    }
  }

  function handleChanges() {}

  function changeDatePicker(e: any): void {
    form.setFieldValue("dateOfBirth", e);
    dispatch({ type: "dob", value: e });
  }

  const titleTemplate = () => (
    <div className="text-2xl pb-2">Create Customer</div>
  );

  return (
    <Modal
      title={titleTemplate()}
      open={showUserModal}
      onCancel={() => setShowUserModal(false)}
      footer=""
      className="w-max"
    >
      <Form
        form={form}
        name="customer-form"
        onFieldsChange={handleChanges}
        onFinish={onSubmit}
      >
        <div className="mb-2 text-lg border-b-2 border-gray-200">
          Basic Details
        </div>
        <div className="grid md:grid-cols-3 sm:grid-cols-1 gap-x-4">
          {inputFields.map(
            (inputField: {
              label: keyof pharmacyFormProps;
              field: string;
              type: string;
              maxLength?: number;
              required: boolean;
            }) => (
              <div>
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
                          ]}
                        >
                          <Input
                            maxLength={inputField.maxLength}
                            className="rounded-md"
                            placeholder={`Enter ${convertString(
                              inputField.label
                            )}`}
                            style={{ height: "32px" }}
                          />
                        </Form.Item>
                      );
                    case "radio":
                      return (
                        <Form.Item name={`${inputField.label}`} rules={[{ required: true, message: "Gender is required" }]}>
                          <Radio.Group
                            id={inputField.label}
                            value={radioState.gender}
                            onChange={(e) => {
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
            (inputField: {
              label: keyof pharmacyFormProps;
              field: string;
              maxLength?: number;
              required: boolean;
            }) => (
              <Form.Item
                key={inputField.label}
                className={`w-80 lg:w-64 md:w-52 sm:w-40 mb-0`}
              >
                <label>
                  {convertString(inputField.label)}
                  {inputField.required && (
                    <span className="text-red-500">*</span>
                  )}
                </label>
                {(() => {
                  switch (inputField.field) {
                    case "input":
                      return (
                        <>
                          {inputField.label === "pincode" ? (
                            <Form.Item name={`${inputField.label}`}>
                              <PinCodeComponent
                                ref={pincodeRef}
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
              </Form.Item>
            )
          )}
        </div>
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
            className={`bg-emerald-700 rounded-md text-white font-semibold border-emerald-700 `}
          >
            Submit
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

export default AddCustomer;
