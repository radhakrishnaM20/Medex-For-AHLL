import { useEffect, useState } from "react";
import {
  Button,
  DatePicker,
  Form,
  Input,
  message,
  Modal,
  Select,
  Upload,
} from "antd";
import { UploadIcon } from "lucide-react";
import dayjs from "dayjs";
import { nanoid } from "nanoid";

import blobService from "../../../services/blob.service";
import { PREFERENCE_TYPES } from "../../../constants";
import { useAppDispatch, useAppSelector } from "../../../redux/hooks";
import { AppDispatch, RootState } from "../../../redux/store";
import usersService from "../../../services/users.service";
import { setActiveCustomer } from "../../../redux/slices/customer";

const DeactivateCustomer = (props: any) => {
  const { open, setOpen } = props;
  // state variables
  const dispatch: AppDispatch = useAppDispatch();
  const { customerInfo } = useAppSelector((state: RootState) => state.customer);
  const scopes = useAppSelector((state: RootState) => state.preferences);
  // component variables
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState<any[]>([]);
  const [deathReasons, setDeathReasons] = useState<any[]>([]);
  const deactivationType = [
    { key: "1", label: "Death", value: "death" },
    { key: "2", label: "Others", value: "others" },
  ];
  const relationsList = [
    { key: "1", label: "Son", value: "Son" },
    { key: "2", label: "Daughter", value: "Daughter" },
    { key: "3", label: "Spouse", value: "Spouse" },
    { key: "4", label: "Father", value: "Father" },
    { key: "5", label: "Mother", value: "Mother" },
    { key: "6", label: "Father-In-Law", value: "Father-In-Law" },
    { key: "7", label: "Mother-In-Law", value: "Mother-In-Law" },
    { key: "8", label: "Nephew", value: "Nephew" },
    { key: "9", label: "Niece", value: "Niece" },
    { key: "10", label: "Neighbor", value: "Neighbor" },
    { key: "11", label: "Friend", value: "Friend" },
  ];

  // side-effects
  useEffect(() => {
    if (scopes) {
      const scopesFromPreference = scopes?.filter(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.DEATH_REASON
      );
      let list: any = scopesFromPreference?.[0]?.preferenceInfo?.reasons;
      list = list.map((item: string, index: number) => ({
        key: `${index + 1}`,
        label: item,
        value: item,
      }));
      setDeathReasons(list);
    }
  }, [scopes]);

  async function handleSubmit(values: any) {
    try {
      const payload: any = {
        appId: customerInfo?.appId,
        appUserId: customerInfo?.appUserId,
        medexUID: customerInfo?.medexUID,
        deactivatedInfo: {
          type: values?.deactivationType,
          deactivatedAt: Math.floor(
            new Date(values.deactivationDate).getTime() / 1000
          ),
          reason: values?.deactivationReason,
          remarks: values?.remarks,
          reportedBy: {
            name: values?.reportedBy,
            mobileNo: values?.mobileNumber,
            address: values?.address,
            relation: values?.relation,
          },
          isApproximate: true,
          documents: values?.documents.map((item: any) => ({
            url: item.url,
            documentName: item.name,
          })),
        },
      };
      const addUser = await usersService.addUser(payload);
      if (
        addUser?.appId === "" ||
        addUser?.appId === null ||
        addUser?.appId === undefined
      ) {
        message.error(`Failed to Deactivate Patient. Try again.`, 2);
      } else {
        message.success(`Patient Deactivated Successfully.`, 2);
        setOpen(false);
        form.resetFields();
        setFileList([]);
        let result: any = await usersService.getMedexUser(customerInfo?.medexUID);
        dispatch(setActiveCustomer(result));
      }
    } catch (error: any) {
      console.error(error);
      message.error(`Something went wrong. Try again.`, 2);
    }
  }

  const beforeUpload = (file: any) => {
    const isAllowedType =
      file.type === "application/pdf" || file.type.startsWith("image/");
    if (!isAllowedType) {
      message.error("You can only upload PDF or image files!");
      return Upload.LIST_IGNORE; // stop everything
    }

    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) {
      message.error("File must be smaller than 2MB!");
      return Upload.LIST_IGNORE;
    }

    return true; // allow upload
  };

  const handleCustomUpload = async ({ file, onSuccess, onError }: any) => {
    try {
      const formData = new FormData();
      formData.append("file", file);
      const photoid = nanoid();
      const data = {
        photoid,
        thumbnailWidth: 65,
        thumbnailHeight: 65,
        file: formData,
      };
      const uploadResult: any = await blobService.uploadBlob(data);
      // update fileList to show uploaded file in Form
      setFileList([
        {
          uid: file.uid,
          name: file.name,
          status: "done",
          url: uploadResult.data.data.blobUrl, // ensure blobService returns a URL
        },
      ]);
      message.success(`File uploaded successfully`);
      onSuccess("ok");
    } catch (error) {
      console.error(error);
      message.error(`File upload failed.`);
      onError({ error });
    }
  };

  const handleChange = (info: any) => {
    // Only update fileList manually to prevent auto uploads
    setFileList(info.fileList.filter((f: any) => f.status !== "error"));
  };

  return (
    <Modal
      open={open}
      onCancel={() => {
        form.resetFields();
        setFileList([]);
        setOpen(false);
      }}
      onOk={() => form.submit()}
      okText={"Submit"}
      okButtonProps={{
        className: "rounded-md bg-red-500 border-red-500 font-semibold",
      }}
      cancelButtonProps={{
        className: "rounded-md text-gray-600 font-semibold border-gray-300",
      }}
      title="Deactivate Customer"
      className="w-max"
    >
      <Form
        form={form}
        initialValues={{
          deactivationType: null,
          deactivationReason: null,
          deactivationDate: dayjs(),
          remarks: null,
          reportedBy: null,
          mobileNumber: null,
          relation: null,
          address: null,
          documents: [],
        }}
        onFinish={handleSubmit}
        layout="horizontal"
      >
        <div className="flex gap-5">
          <div className="flex flex-col gap-1">
            <label className="text-md font-normal">
              Deactivation Type <span className="text-red-500">*</span>
            </label>
            <Form.Item
              name={"deactivationType"}
              rules={[
                {
                  required: true,
                  message: `Deactivation Type is required`,
                },
              ]}
            >
              <Select
                options={deactivationType}
                placeholder="Select Deactivation Type"
                className="w-60"
              />
            </Form.Item>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="deactivationReason" className="text-md font-normal">
              Deactivation Reason <span className="text-red-500">*</span>
            </label>
            <Form.Item
              className="mb-0 pb-0"
              shouldUpdate={(prevValues: any, currentValues: any) =>
                prevValues.deactivationType !== currentValues.deactivationType
              }
            >
              {({ getFieldValue }) => {
                const value = getFieldValue("deactivationType");
                const isDeath = value === "death";

                return (
                  <Form.Item
                    name="deactivationReason"
                    rules={[
                      {
                        required: true,
                        message: "Deactivation Reason is required",
                      },
                    ]}
                  >
                    {isDeath ? (
                      <Select
                        options={deathReasons}
                        id="deactivationReason"
                        placeholder="Select Deactivation Reason"
                        className="w-60"
                      />
                    ) : (
                      <Input
                        placeholder="Enter Deactivation Reason"
                        id="deactivationReason"
                        className="rounded-md w-60"
                      />
                    )}
                  </Form.Item>
                );
              }}
            </Form.Item>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="deactivationDate" className="text-md font-normal">
              Deactivation Date <span className="text-red-500">*</span>
            </label>
            <Form.Item name="deactivationDate">
              <DatePicker
                id="deactivationDate"
                showTime={{
                  use12Hours: true,
                  format: "hh:mm A",
                }}
                format="DD/MM/YYYY hh:mm A"
                className="rounded-md w-60"
                style={{ width: "100%" }}
                allowClear={false}
                placeholder="Select date and time"
                disabledDate={(current: any) =>
                  current && current > dayjs().endOf("day")
                }
                disabledTime={(current: any) => {
                  const now: any = dayjs();
                  if (current && current.isSame(now, "day")) {
                    return {
                      disabledHours: () =>
                        Array.from({ length: 24 }, (_, i) =>
                          i > now.hour() ? i : -1
                        ).filter((i) => i !== -1),
                      disabledMinutes: () =>
                        current.hour() === now.hour()
                          ? Array.from({ length: 60 }, (_, i) =>
                              i > now.minute() ? i : -1
                            ).filter((i) => i !== -1)
                          : [],
                      disabledSeconds: () =>
                        current.hour() === now.hour() &&
                        current.minute() === now.minute()
                          ? Array.from({ length: 60 }, (_, i) =>
                              i > now.second() ? i : -1
                            ).filter((i) => i !== -1)
                          : [],
                    };
                  }
                  return {};
                }}
              />
            </Form.Item>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="remakrs">Remarks</label>
            <Form.Item name="remarks">
              <Input
                id="remarks"
                placeholder="Enter Remarks"
                className="rounded-md w-60"
              />
            </Form.Item>
          </div>
        </div>
        <div className="flex gap-5">
          <div className="flex flex-col gap-1">
            <label htmlFor="reportedBy" className="text-md font-normal">
              Reported By <span className="text-red-500">*</span>
            </label>
            <Form.Item
              name="reportedBy"
              rules={[
                {
                  required: true,
                  message: `Reported By is required`,
                },
              ]}
            >
              <Input
                id="reportedBy"
                className="w-60 rounded-md"
                placeholder="Enter Reported by"
              />
            </Form.Item>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="mobileNo" className="text-md font-normal">
              Mobile Number <span className="text-red-500">*</span>
            </label>
            <Form.Item
              name="mobileNo"
              rules={[
                {
                  required: true,
                  message: `Mobile Number is required`,
                },
              ]}
            >
              <Input
                id="mobileNo"
                maxLength={10}
                onKeyPress={(event) => {
                  if (!/[0-9]/.test(event.key)) {
                    event.preventDefault();
                  }
                }}
                className="w-60 rounded-md"
                placeholder="Enter Mobile Number"
              />
            </Form.Item>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="relation" className="text-md font-normal">
              Relation <span className="text-red-500">*</span>
            </label>
            <Form.Item
              name="relation"
              rules={[
                {
                  required: true,
                  message: `Relation is required`,
                },
              ]}
            >
              <Select
                id="relation"
                options={relationsList}
                className="rounded-md w-60"
                placeholder="Select Relation"
              />
            </Form.Item>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="address" className="text-md font-normal">
              Address
            </label>
            <Form.Item>
              <Input
                id="address"
                placeholder="Enter Address"
                className="rounded-md w-60"
              />
            </Form.Item>
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="" className="text-md font-normal">
            Upload Document(s)
          </label>
          <Form.Item
            name="documents"
            valuePropName="fileList"
            getValueFromEvent={(e) => e?.fileList}
          >
            <Upload
              name="documents"
              className="w-60 overflow-auto"
              beforeUpload={beforeUpload}
              customRequest={handleCustomUpload}
              listType="text"
              onChange={handleChange}
              disabled={fileList.length > 0}
              fileList={fileList}
              showUploadList={true}
              maxCount={1}
            >
              <Button
                className="w-60 flex justify-center items-center text-blue-500 border-blue-500 rounded-md gap-2"
                disabled={fileList.length > 0}
                icon={<UploadIcon size={"16"} />}
              >
                Click to Upload
              </Button>
            </Upload>
          </Form.Item>
        </div>
      </Form>
    </Modal>
  );
};

export default DeactivateCustomer;
