import { useRef } from "react";
import { Button, Form, Input, Modal, ModalProps, Select, message } from "antd";

import { convertString } from "../../../../utilities/commons";
import PinCodeComponent from "../CustomerData/AddCustomer/PinCode";
import { addressFields } from "../../../../constants";
import { pharmacyFormProps } from "../../../../types";
import referralService from "../../../../services/referrals.service";

const ReferralDoctorPopUp = (props: any) => {
  const [form] = Form.useForm();
  const pincodeRef = useRef<any>(null);

  const fieldsList: any[] = [
    { key: "referralName", type: "input", required: true, regex: /^(?=.*[a-zA-Z])([a-zA-Z.]+(?: [a-zA-Z.]+)*)$/, maxLength: 128 },
    {
      key: "referralType",
      type: "select",
      options: [
        { label: "Doctor", value: "Doctor" },
        { label: "Hospitals", value: "Hospitals" },
        { label: "Internal", value: "Internal" },
      ],
      required: true,
    },
    { key: "email", type: "input", required: true, regex: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, maxLength: 128 },
    { key: "phoneNumber", type: "inputnumber", required: true, regex: /^\d{10}$/, maxLength: 10 },
  ];

  async function onSubmit(data: any) {
    try {
        form.validateFields();
        let payload: any = {
            referralName: data.referralName,
            referralType: data.referralType,
            contactInfo: {
                email: data.email,
                phoneNumber: data.phoneNumber,
                address: data.pincode ? `${data.area} ${data.city} ${data.state} ${data.country} ${data.pincode}` : "",
                location: data.location,
                pincode: data.pincode,
                area: data.area,
                city: data.city,
                state: data.state,
                country: data.country,
            }
        }
        let result: any = await referralService.addReferral(payload);
        if (result) {
            props.setIsOpen(false);
            message.success('Referral Created Successfully');
        }
    } catch (error: any) {
        message.error('Failed to add Referral');
    }
  }

  function renderFooter() {
    return (
        <div>
            <Button htmlType="reset" onClick={() => { form.resetFields() }} className="shadow-md rounded-md border-white font-semibold text-gray-900">Cancel</Button>
            <Button htmlType="submit"
          onClick={(e: any) => form.submit()} className="text-white rounded-md bg-primary-500 border-primary-500">Add</Button>
        </div>
    )
  }

  return (
    <Modal onCancel={(e: any) => props.setIsOpen(false)} className="w-max" title="Add Referral" open={props.open} footer={renderFooter()}>
      <Form form={form} name="customer-form" onFinish={onSubmit}>
        <div className="grid md:grid-cols-3 sm:grid-cols-1 gap-x-4">
          {fieldsList.map((inputField: any, index: number) => (
            <div key={`${inputField.key}_${index}`}>
              <label>
                {convertString(inputField.key)}
                {inputField.required && <span className="text-red-500">*</span>}
              </label>
              {(() => {
                switch (inputField.type) {
                  case "select":
                    return (
                      <Form.Item
                        name={`${inputField.key}`}
                        rules={[
                          {
                            required: inputField.required,
                            message: `${convertString(
                              inputField.key
                            )} is required`,
                          },
                        ]}
                      >
                        <Select
                          options={inputField.options}
                          placeholder={`Select ${convertString(
                            inputField.key
                          )}`}
                          className="flex items-center w-72"
                          style={{ height: "32px" }}
                        />
                      </Form.Item>
                    );
                  case "input":
                    return (
                      <Form.Item
                        name={`${inputField.key}`}
                        rules={[
                          {
                            required: inputField.required,
                            message: `${convertString(
                              inputField.key
                            )} is required`,
                          },
                          {
                            pattern: inputField.regex,
                            message: `${convertString(
                                inputField.key
                              )} is not valid`
                          }
                        ]}
                      >
                        <Input
                          maxLength={inputField.maxLength}
                          className="rounded-md w-72"
                          placeholder={`Enter ${convertString(inputField.key)}`}
                          style={{ height: "32px" }}
                        />
                      </Form.Item>
                    );
                  case "inputnumber":
                    return (
                      <Form.Item
                        name={`${inputField.key}`}
                        rules={[
                          {
                            required: inputField.required,
                            message: `${convertString(
                              inputField.key
                            )} is required`,
                          },
                          {
                            pattern: inputField.regex,
                            message: `${convertString(
                                inputField.key
                              )} is not valid`
                          },
                        ]}
                      >
                        <Input
                          maxLength={inputField.maxLength}
                          type="number"
                          className="rounded-md w-72"
                          placeholder={`Enter ${convertString(inputField.key)}`}
                          style={{ height: "32px" }}
                        />
                      </Form.Item>
                    );
                }
              })()}
            </div>
          ))}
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
                              customerInfo={{}}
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

export default ReferralDoctorPopUp;
