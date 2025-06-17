import { useEffect, useState } from "react";
import {
  Button,
  Checkbox,
  Collapse,
  DatePicker,
  Form,
  Input,
  message,
  Radio,
  Upload,
  UploadProps,
} from "antd";
import { UploadIcon } from "@heroicons/react/outline";
import dayjs from "dayjs";
import configService from "../../../config";
import { nanoid } from "nanoid";

const customerTypeInfo: any = {
  customerType: "domestic",
  isCustomerMLC: false,
  isCustomerVIP: false,
};

const { Panel } = Collapse;
const CustomerTypeInfo = (props: any) => {
  const { form } = props;
  const customerType = Form.useWatch("customerType", form);
  const isCustomerMLC = Form.useWatch("isCustomerMLC", form);
  const isCustomerVIP = Form.useWatch("isCustomerVIP", form);
  const [customerState, setCustomerState] = useState<any>(customerTypeInfo);
  const blobConfig = configService.blob();

  const uploadProps: UploadProps = {
    name: "file",
    action: `${blobConfig.url}/${
      blobConfig.path.uploadBlob
    }?id=${nanoid()}&thumbnailWidth=${65}&thumbnailHeight=${65}`,
    method: "POST",
    headers: {
      authorization: `Bearer ${localStorage.getItem("exchangeToken")}`,
    },
    accept: ".jpg,.jpeg,.png,.pdf",
    onChange(info) {
      if (info.file.status !== "uploading") {
        console.log(info.file, info.fileList);
      }
      if (info.file.status === "done") {
        message.success(`${info.file.name} file uploaded successfully`);
      } else if (info.file.status === "error") {
        message.error(`${info.file.name} file upload failed.`);
      }
    },
  };

  useEffect(() => {
    let value = {
      customerType: customerType,
      isCustomerMLC: isCustomerMLC,
      isCustomerVIP: isCustomerVIP,
    };
    setCustomerState(value);
  }, [customerType, isCustomerMLC, isCustomerVIP]);

  function disablePastDates(current: any) {
    return current && current < dayjs().startOf("day");
  }

  return (
    <Collapse defaultActiveKey={["1"]} className="mb-4">
      <Panel header="Type Of Customer" key="1">
        <div className="grid grid-cols-3 gap-4">
          <Form.Item label={""} name={"customerType"} required={true}>
            <Radio.Group>
              <Radio value={"domestic"}>Domestic</Radio>
              <Radio value={"international"}>International/ NRI</Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item label="" valuePropName="checked" name={"isCustomerMLC"}>
            <Checkbox>MLC</Checkbox>
          </Form.Item>
          <Form.Item label="" valuePropName="checked" name={"isCustomerVIP"}>
            <Checkbox>VIP</Checkbox>
          </Form.Item>
        </div>
        {customerState.customerType === "international" && (
          <>
            <div className="grid grid-cols-3 gap-4">
              <Form.Item
                label={"Passport Number"}
                name={"passportNumber"}
                required={true}
                rules={[
                  { required: true, message: "Passport Number is required" },
                  {
                    pattern: /^[A-Z0-9]{6,9}$/,
                    message: "Passport Number is not valid",
                  },
                ]}
              >
                <Input
                  maxLength={64}
                  className="rounded-md border-gray-300 h-8"
                  placeholder="Enter Passport Number"
                />
              </Form.Item>
              <Form.Item
                label="Passport Exipry Date"
                name={"passportExpiryDate"}
                required={true}
                rules={[
                  {
                    required: true,
                    message: "Passport Expiry Date is required",
                  },
                ]}
              >
                <DatePicker
                  format={{ format: "YYYY-MM-DD" }}
                  className="w-full"
                  placeholder="Select Expiry Date"
                  disabledDate={disablePastDates}
                />
              </Form.Item>
              <Form.Item
                label="Address as per Passport"
                name={"passportAddress"}
                required={true}
                rules={[
                  { required: true, message: "Passport Address is required" },
                  {
                    pattern: /^[A-Za-z]+([A-Za-z/-]*[A-Za-z]+)*$/,
                    message: "Passport Address is not valid",
                  },
                ]}
              >
                <Input
                  maxLength={256}
                  className="rounded-md border-gray-300 h-8"
                  placeholder="Enter Address as per Passport"
                />
              </Form.Item>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <Form.Item
                label="Passport related Documents"
                name={"passportRelatedDocuments"}
                valuePropName="fileList"
              >
                <Upload {...uploadProps}>
                  <Button
                    className="w-full"
                    icon={<UploadIcon width={20} height={20} />}
                  >
                    Click to Upload
                  </Button>
                </Upload>
              </Form.Item>
            </div>
          </>
        )}
        {customerState.isCustomerMLC && (
          <>
            <div className="grid grid-cols-3 gap-4">
              <Form.Item
                label={"Accompanied By"}
                name={"accompaniedBy"}
                rules={[
                  {
                    pattern: /^[A-Za-z]+([A-Za-z/-]*[A-Za-z]+)*$/,
                    message: "Accompanied By is not valid",
                  },
                ]}
              >
                <Input
                  maxLength={64}
                  className="rounded-md border-gray-300 h-8"
                  placeholder="Enter Accompanied Person"
                />
              </Form.Item>
              <Form.Item
                label="Police Batch Number"
                name={"policeBatchNumber"}
                rules={[
                  {
                    pattern: /^(?=.*[A-Za-z])[A-Za-z0-9/-]*$/,
                    message: "Police Batch Number is not valid",
                  },
                ]}
              >
                <Input
                  maxLength={64}
                  className="rounded-md border-gray-300 h-8"
                  placeholder="Enter Police Batch Number"
                />
              </Form.Item>
              <Form.Item
                label="Additional Information"
                name={"additionalInformation"}
                rules={[
                  {
                    pattern: /^[A-Za-z]+([A-Za-z/-]*[A-Za-z]+)*$/,
                    message: "Additional Information is not valid",
                  },
                ]}
              >
                <Input
                  maxLength={256}
                  className="rounded-md border-gray-300 h-8"
                  placeholder="Enter Additional Information"
                />
              </Form.Item>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <Form.Item
                label="MLC related Documents"
                name={"mlcRelatedDocuments"}
                valuePropName="fileList"
              >
                <Upload {...uploadProps}>
                  <Button
                    className="w-full"
                    icon={<UploadIcon width={20} height={20} />}
                  >
                    Click to Upload
                  </Button>
                </Upload>
              </Form.Item>
            </div>
          </>
        )}
        {customerState.isCustomerVIP && (
          <div className="grid grid-cols-3 gap-4">
            <Form.Item
              label="VIP related Documents"
              name={"vipRelatedDocuments"}
              valuePropName="fileList"
            >
              <Upload {...uploadProps}>
                <Button
                  className="w-full"
                  icon={<UploadIcon width={20} height={20} />}
                >
                  Click to Upload
                </Button>
              </Upload>
            </Form.Item>
          </div>
        )}
      </Panel>
    </Collapse>
  );
};

export default CustomerTypeInfo;
