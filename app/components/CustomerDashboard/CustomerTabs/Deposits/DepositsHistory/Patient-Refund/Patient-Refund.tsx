import { Button, Form, Input, message, Modal, Select } from "antd";
import { useEffect, useState } from "react";
import { useAppSelector } from "../../../../../../redux/hooks";
import { RootState } from "../../../../../../redux/store";
import { PREFERENCE_TYPES } from "../../../../../../constants";
import { convertString } from "../../../../../../utilities/commons";
import patientDepositService from "../../../../../../services/patientDeposit.service";
import creditNoteService from "../../../../../../services/creditNote.service";

const PatientRefundModal = (props: any) => {
  const { show, setShow, depositData, loggedInUser, customerInfo, setPatientDepositInfo } = props;
  // state variables
  const getScopes = useAppSelector((state: RootState) => state.preferences);
  // component varables
  const [form] = Form.useForm();
  const [reasonsList, setReasonsList] = useState<any[]>([]);
  const refundInfoItems: any[] = [
    {
      id: 1,
      label: "accountHolderName",
      type: "input",
      maxLength: 100,
      required: true,
      rules: [
        { required: true, message: "Account Holder Name is required" },
        {
          pattern: /^[A-Za-z]+(?: [A-Za-z]+)*$/,
          message: "Account Holder Name is not valid.",
        },
        {
          min: 2,
          message: "Account Holder Name should be at least 2 characters",
        },
      ],
    },
    {
      id: 2,
      label: "accountNumber",
      type: "input",
      maxLength: 20,
      required: true,
      rules: [
        { required: true, message: "Account Number is required" },
        {
          pattern: /^[0-9]{8,20}$/,
          message: "Account Number must be 8-20 digits",
        },
      ],
    },
    {
      id: 3,
      label: "ifscCode",
      type: "input",
      maxLength: 11,
      required: true,
      rules: [
        { required: true, message: "IFSC Code is required" },
        {
          pattern: /^[A-Z0-9]{8,}$/,
          message: "Invalid IFSC Code format",
        },
      ],
    },
    {
      id: 4,
      label: "bankName",
      type: "input",
      maxLength: 100,
      required: true,
      rules: [
        { required: true, message: "Bank Name is required" },
        {
          pattern: /^[A-Za-z]+(?: [A-Za-z]+)*$/,
          message: "Bank Name is not valid.",
        },
      ],
    },
    {
      id: 5,
      label: "accountType",
      type: "select",
      required: true,
      options: [
        { label: "Savings", value: 1 },
        { label: "Current", value: 2 },
      ],
      rules: [{ required: true, message: "Account Type is required" }],
    },
  ];

  useEffect(() => {
    if (getScopes?.length > 0) {
      const scopesFromPreference = getScopes?.filter(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.CANCELLATION_REASONS
      );
      let list: any =
        scopesFromPreference[0]?.preferenceInfo?.cancellationReasons;
      list = list.map((item: string) => ({
        id: item,
        label: item,
        value: item,
      }));
      setReasonsList(list);
    }
  }, [getScopes]);

  async function onSubmit(values: any) {
    try {
      let depositPayload: any = {
        ...depositData,
        refundInfo: {
          refundMode: "refundable",
          accountName: values.accountHolderName,
          accountNo: values.accountNumber,
          refundRemarks: values.refundRemarks,
          ifsc: values.ifscCode,
          bankName: values.bankName,
          accountType: values.accountType,
        },
        transactionAmount: Number(values.refundAmount) * 100,
        transactionType: "debit",
        refundReason: values.refundReason,
        facilityInfo: loggedInUser?.decodedTokenInfo.facility,
      };
      const objHoldFunds = await patientDepositService.updateHoldFunds(
        depositPayload
      );
      if (
        objHoldFunds?.data?.ahllPatientDeposit ===
        "No sufficient funds available....!"
      ) {
        message.error(`${objHoldFunds?.data?.ahllPatientDeposit}`, 2);
      } else {
        let creditNotePayload: any = {
          invoiceId: "",
          patientDepositId: depositPayload?.patientDepositId,
          clientId: depositPayload?.clientId,
          status: "initiated",
          customerInfo: depositPayload?.customerInfo,
          facilityInfo: {
            facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
            facilityName:
              loggedInUser?.decodedTokenInfo?.facility?.facilityName,
            facilityType:
              loggedInUser?.decodedTokenInfo?.facility?.facilityType,
          },
          lineItems: [],
          totalAmount: Number(depositPayload?.totalBalance) / 100,
          creditAmount: Number(depositPayload?.transactionAmount) / 100,
          creditTo: {
            name: depositPayload?.customerInfo?.fullName,
            address: depositPayload?.customerInfo?.address,
          },
          templateInfo: { templateId: "", templateName: "" },
          notes: depositPayload?.refundReason,
          employerInfo: customerInfo?.employerInfo,
          refundInfo: depositPayload?.refundInfo,
          transactionRequestedMode: depositPayload?.refundInfo?.refundMode,
          refundedInfo: [],
          visitDisplayId: depositPayload?.visitDisplayId,
        };
        const result: any = await creditNoteService.createCreditNote(
          creditNotePayload
        );
        if (result) {
          message.success(`Refund initiated successfully.`, 2);
          let result: any =
            await patientDepositService.getPatientDepositByAppUserDisplayId(
              customerInfo?.appUserDisplayId
            );
          setPatientDepositInfo(result.data.singlePatientDepositData);
          setShow(false);
        }
      }
    } catch (error: any) {
      console.error(error);
      message.error(`Something went wrong. Try again.`, 2);
    }
  }

  // render custom footer component
  function renderFooter() {
    return (
      <div className="w-full justify-end border-gray-200 pt-2 flex gap-2">
        <Button
          htmlType="reset"
          className="border-none rounded-md shadow-md"
          onClick={() => setShow(false)}
        >
          Cancel
        </Button>
        <Button
          htmlType="submit"
          className={`rounded-md bg-red-500 border-none text-white`}
          onClick={() => form.submit()}
        >
          Refund
        </Button>
      </div>
    );
  }

  return (
    <>
      <Modal
        className="w-max"
        destroyOnClose={true}
        title="Refund Deposit Amount"
        open={show}
        onCancel={() => setShow(false)}
        footer={renderFooter()}
      >
        <Form form={form} name="control-hooks" onFinish={onSubmit}>
          <div className="flex gap-5">
            <div className="flex flex-col gap-1">
              <label className="flex items-center gap-1">
                {convertString("refundAmount")}
                <span className="text-red-500">*</span>
              </label>
              <Form.Item
                name={`refundAmount`}
                rules={[
                  {
                    required: true,
                    message: `${convertString("refundAmount")} is required`,
                  },
                  {
                    validator: async (_rule, value) => {
                      if (!value) return Promise.resolve(); // skip if empty (handled by 'required')
                      if (Number(value) <= 0) {
                        return Promise.reject(
                          new Error("Amount must be greater than 0")
                        );
                      }

                      if (Number(value) > depositData.totalBalance / 100) {
                        return Promise.reject(
                          new Error("Amount exceeds total balance")
                        );
                      }

                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <Input
                  placeholder={`Enter ${convertString("refundAmount")}`}
                  className="flex items-center rounded-md w-60"
                  type="number"
                  style={{ height: "32px" }}
                />
              </Form.Item>
            </div>
            <div className="flex flex-col gap-1">
              <label className="flex items-center gap-1">
                {convertString("refundReason")}
                <span className="text-red-500">*</span>
              </label>
              <Form.Item
                name={`refundReason`}
                rules={[
                  {
                    required: true,
                    message: `${convertString("refundReason")} is required`,
                  },
                ]}
              >
                <Select
                  options={reasonsList}
                  placeholder={`Select ${convertString("refundReason")}`}
                  className="flex items-center w-60"
                  style={{ height: "32px" }}
                />
              </Form.Item>
            </div>
            <div className="flex flex-col gap-1">
              <label className="flex items-center gap-1">
                {convertString("refundRemarks")}
              </label>
              <Form.Item
                name={`refundRemarks`}
                rules={[
                  {
                    required: false,
                    message: `${convertString("refundRemarks")} is required`,
                  },
                ]}
              >
                <Input
                  placeholder={`Select ${convertString("refundRemarks")}`}
                  className="flex items-center rounded-md w-60"
                  style={{ height: "32px" }}
                />
              </Form.Item>
            </div>
          </div>
          <div>
            Bank Details:
            <div className="grid gap-x-5 grid-cols-4">
              {refundInfoItems.map((refundItem: any) => (
                <div key={refundItem.id} className="flex flex-col gap-1">
                  <label
                    htmlFor={refundItem.label}
                    className="flex items-center gap-1"
                  >
                    {convertString(refundItem.label)}
                    {refundItem.required && (
                      <span className="text-red-500">*</span>
                    )}
                  </label>

                  <Form.Item name={refundItem.label} rules={refundItem.rules}>
                    {refundItem.type === "input" ? (
                      <Input
                        id={refundItem.label}
                        placeholder={`Enter ${convertString(refundItem.label)}`}
                        maxLength={refundItem.maxLength}
                        className="rounded-md w-60"
                        style={{ height: 32 }}
                      />
                    ) : (
                      <Select
                        id={refundItem.label}
                        options={refundItem.options}
                        placeholder={`Select ${convertString(
                          refundItem.label
                        )}`}
                        className="w-60"
                        style={{ height: 32 }}
                      />
                    )}
                  </Form.Item>
                </div>
              ))}
            </div>
          </div>
        </Form>
      </Modal>
    </>
  );
};

export default PatientRefundModal;
