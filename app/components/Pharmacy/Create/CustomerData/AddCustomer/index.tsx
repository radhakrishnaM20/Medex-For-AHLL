import { useEffect, useReducer, useRef, useState } from "react";
import { Button, DatePicker, Form, Modal, Radio } from "antd";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";

import { addressFields, customerDefaultValues, genderFields, inputFields, PREFERENCE_TYPES } from "../../../../../constants";
import { convertString, convertStringToEpoch, disableFutureDates, getDifferences } from "../../../../../utilities/commons";
import PharmacyUsersService from "../../../../../services/pharmacyUsers.service";
import { AddCustomerProps, pharmacyFormProps } from "../../../../../types";
import schemas from "../../../../../utilities/validationSchema";
import { useAppSelector } from "../../../../../redux/hooks";
import { RootState } from "../../../../../redux/store";
import PinCodeComponent from "./PinCode";

import "antd/dist/antd.css";

const customerKeys: string[] = ["firstName", "lastName", "salutation", "gender", "dateOfBirth", "phoneNumber", "pincode", "area", "city", "state", "country"];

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
  };
};

const AddCustomer = ({ phoneNumber,showUserModal, dispatchFn, setShowUserModal, messageApi }: AddCustomerProps) => {
  // state variables
  const getScopes = useAppSelector((state: RootState) => state?.preferences);
  const customerInfo = useAppSelector((state: RootState) => state.loggedInUserInfo);
  // component variables
  const pincodeRef = useRef<any>(null);
  const [salutionsTitles, setSalutionsTitles] = useState<any[]>([]);
  const [toggleSubmitBtn, setToggleSubmitBtn] = useState<boolean>(true);
  const [radioState, dispatch] = useReducer(reducerFn, { dob: "", gender: "" });
  const { register, handleSubmit, setValue, reset, formState, getValues, trigger } = useForm<pharmacyFormProps>({ defaultValues: customerDefaultValues, mode: "onChange", resolver: yupResolver(schemas.pharmacyUserSchema)});
  
  // side-effects
  useEffect(() => {
    getSalutationsFromPreference(); // get the default salutations available
    Object.keys(customerDefaultValues).map((item: any) => {
      register(item, { required: true });
    })
  }, []);

  useEffect(() => {
    setValue("phoneNumber", phoneNumber);
  },[phoneNumber]);

  useEffect(() => {
    let presentValues = getValues();
    let result: any = getDifferences(customerDefaultValues, presentValues);
    let count: string[] = customerKeys.filter((item: string) => !Object.keys(result).includes(item));
    if (count.length === 0) {
      setToggleSubmitBtn(false);
    } else {
      setToggleSubmitBtn(true);
    }
  }, [formState]);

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
        ...customerInfo.decodedTokenInfo.facility
      }
    };
    let result = await new PharmacyUsersService().addNewUser(payload);
    if (result) {
      messageApi.open({
        type: 'success',
        content: 'Customer Added Successfully',
      });
      dispatch({ type: "reset" });
      reset();
      dispatchFn({ type: "input", value: "" });
      pincodeRef.current.updateValue("");
      setShowUserModal(false);
      setToggleSubmitBtn(true);
    }
  };

  function changeDatePicker(e: any): void {
    let result = convertStringToEpoch(e);
    setValue("dateOfBirth", result.formattedDate);
    dispatch({ type: "dob", value: e });
  };

  const titleTemplate = () => ( <div className="text-2xl pb-2">Create Customer</div>);

  return (
    <Modal
      title={titleTemplate()}
      open={showUserModal}
      onCancel={() => setShowUserModal(false)}
      footer=""
      className="w-max"
    >
      <Form layout="vertical" onFinish={handleSubmit(onSubmit)}>
        <div className="mb-2 text-lg border-b-2 border-gray-200">
          Basic Details
        </div>
        <div className="grid md:grid-cols-3 sm:grid-cols-1 gap-x-4">
          {inputFields.map(
            (inputField: {
              label: keyof pharmacyFormProps;
              field: string;
              type: string;
            }) => (
              <Form.Item key={inputField.label} className={`w-80 lg:w-64 md:w-52 sm:w-40 mb-0`}>
                <label>
                  {convertString(inputField.label)}
                  <span className="text-red-500">*</span>
                </label>
                {(() => {
                  switch (inputField.field) {
                    case "dropdown":
                      return (
                        <select
                          id={inputField.label}
                          {...register(inputField.label)}
                          className="w-full border-1 border-gray-200 rounded-md"
                        >
                          <option
                            disabled
                            value={""}
                            selected
                          >{`Select ${convertString(
                            inputField.label
                          )}`}</option>
                          {salutionsTitles.map((title: any) => (
                            <option key={title.value} value={title.value}>{title.label}</option>
                          ))}
                        </select>
                      );
                    case "input":
                      return (
                        <input
                          id={inputField.label}
                          type={inputField.type}
                          className={`w-full border-1 border-gray-200 rounded-md`}
                          {...register(inputField.label)}
                          placeholder={`Enter ${convertString(
                            inputField.label
                          )}`}
                        />
                      );
                    case "radio":
                      return (
                        <Radio.Group
                          id={inputField.label}
                          {...register(inputField.label)}
                          value={radioState.gender}
                          onChange={(e) => {
                            dispatch({
                              type: inputField.label,
                              value: e.target.value,
                            });
                            setValue("gender", e.target.value);
                          }}
                          className="w-full mt-2"
                        >
                          {genderFields.map((gender: string) => (
                            <Radio key={gender} value={gender}>{gender}</Radio>
                          ))}
                        </Radio.Group>
                      );
                    case "datePicker":
                      return (
                        <DatePicker
                          // {...register(inputField.label)}
                          disabledDate={disableFutureDates}
                          value={radioState.dob}
                          onChange={(e) => changeDatePicker(e)}
                          className="w-full h-10 border-1 border-gray-200 rounded-md"
                          id={inputField.label}
                          placeholder="Enter the DOB"
                        />
                      );
                  }
                })()}
                <small className="text-red-500 text-xs">
                  {formState.errors[inputField.label]?.message}&nbsp;
                </small>
              </Form.Item>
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
              required: boolean;
            }) => (
              <Form.Item key={inputField.label} className={`w-80 lg:w-64 md:w-52 sm:w-40 mb-0`}>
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
                        <select
                          id={inputField.label}
                          {...register(inputField.label)}
                          className="w-full border-1 border-gray-200 rounded-md"
                          placeholder={`Select ${convertString(
                            inputField.label
                          )}`}
                        >
                          {salutionsTitles.map((title: any) => (
                            <option key={title.value} value={title.value}>{title.label}</option>
                          ))}
                        </select>
                      );
                    case "input":
                      return (
                        <>
                          {inputField.label === "pincode" ? (
                            <PinCodeComponent ref={pincodeRef} setValue={setValue} trigger={trigger} />
                          ) : (
                            <input
                              id={inputField.label}
                              type="text"
                              className={`w-full border-1 border-gray-200 rounded-md`}
                              {...register(inputField.label)}
                              placeholder={`Enter ${convertString(
                                inputField.label
                              )}`}
                            />
                          )}
                        </>
                      );
                    case "radio":
                      return (
                        <Radio.Group
                          id={inputField.label}
                          {...register(inputField.label)}
                          className="w-full mt-2"
                        >
                          {genderFields.map((gender: string) => (
                            <Radio key={gender} value={gender}>{gender}</Radio>
                          ))}
                        </Radio.Group>
                      );
                    case "datePicker":
                      return (
                        <DatePicker
                          className="w-full"
                          id={inputField.label}
                          placeholder="Enter the DOB"
                        />
                      );
                  }
                })()}
                <small className="text-red-500 text-xs">
                  {formState.errors[inputField.label]?.message}&nbsp;
                </small>
              </Form.Item>
            )
          )}
        </div>
        <div className="flex justify-end gap-2">
          <Button
            htmlType="reset"
            onClick={() => {
              dispatch({ type: "reset" });
              reset();
              setShowUserModal(false);
              setToggleSubmitBtn(true);
            }}
            className="rounded-md font-semibold bg-white text-black border-white focus:border-white shadow-md"
          >
            Cancel
          </Button>
          <Button
            htmlType="submit"
            disabled={toggleSubmitBtn}
            className={`bg-emerald-700 rounded-md text-white font-semibold border-emerald-700 ${
              toggleSubmitBtn ? "opacity-50" : ""
            }`}
          >
            Submit
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

export default AddCustomer;
