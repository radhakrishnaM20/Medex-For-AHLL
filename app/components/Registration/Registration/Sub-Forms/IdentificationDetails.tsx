import {
  Checkbox,
  DatePicker,
  Form,
  Input,
  Radio,
  Select,
  Upload,
  Typography,
  Button,
  message,
} from "antd";
import { useWatch } from "antd/lib/form/Form";
import { UploadOutlined } from "@ant-design/icons";

import { disablePastDates } from "../../../../utilities/commons";
import { nanoid } from "nanoid";
import blobService from "../../../../services/blob.service";
import { useState } from "react";

const { Title } = Typography;
const { TextArea } = Input;
const IdentificationDetails = (props: any) => {
  const { loading, scopes, form } = props;

  const [filesList, setFilesList] = useState<any>({
    vipDocs: [],
    mlcDocs: [],
    intDocs: [],
  });

  const options: any[] = [
    {
      key: 1,
      label: "No ID Proof Available",
      value: "No ID Proof Available",
    },
    { key: 2, label: "Aadhar Number", value: "Aadhar Number" },
    { key: 3, label: "Driving License", value: "Driving License" },
    { key: 4, label: "Pan Card", value: "Pan Card" },
    { key: 5, label: "Passport", value: "Passport" },
    { key: 6, label: "Ration Card", value: "Ration Card" },
    { key: 7, label: "Voter Id", value: "Voter Id" },
  ];

  const customerOptions: any[] = [
    { key: 1, label: "Domestic", value: "Domestic" },
    { key: 2, label: "International / NRI", value: "International" },
  ];

  const showValue = useWatch("addressProof", form);
  const numberTitle = useWatch("addressProof", form);
  const customerIdentity = useWatch("customerIdentity", form);
  const isCustomerMlc = useWatch("isCustomerMlc", form);
  const isCustomerVip = useWatch("isCustomerVip", form);

  async function uploadHandler(
    { file, onSuccess, onError }: any,
    type: string
  ) {
    try {
      const formData = new FormData();
      formData.append("file", file);
      const photoid = nanoid();
      const uploadResult = await blobService.uploadBlob({
        photoid,
        thumbnailWidth: 65,
        thumbnailHeight: 65,
        file: formData,
      });
      // Get current list from form
      file.url = uploadResult.data.data.blobUrl;

      onSuccess("ok", file);
      message.success(`File uploaded successfully.`);
    } catch (err) {
      onError(err);
      message.error("Upload failed.");
    }
  }

  const handleRemove = (file: any, type: any) => {
    const currentList = form.getFieldValue(type) || [];
    const updated = currentList.filter((x: any) => x.uid !== file.uid);
    form.setFieldsValue({
      [type]: updated,
    });

    return updated;
  };

  const beforeUpload = (file: any) => {
    const isAllowedType =
      file.type === "application/pdf" || file.type.startsWith("image/"); // PDF or images only
    if (!isAllowedType) {
      message.error("You can only upload PDF or image files!");
    }
    const isLt2M = file.size / 1024 / 1024 < 2; // max 2MB
    if (!isLt2M) {
      message.error("File must be smaller than 2MB!");
    }
    return isAllowedType && isLt2M;
  };

  return (
    <>
      <div className="grid grid-cols-3 gap-6">
        <div className="flex flex-col gap-1">
          <label htmlFor="identificationProof" className="text-md font-normal">
            Identification Proof<span className="text-red-500"> *</span>
          </label>
          <Form.Item
            name={"addressProof"}
            rules={[
              { required: true, message: "Identification Proof is required" },
            ]}
          >
            <Select
              id="identificationProof"
              loading={loading}
              allowClear
              showSearch
              options={options}
              placeholder="Select Identification Proof"
              className="w-full"
            />
          </Form.Item>
        </div>
        {showValue && showValue !== "No ID Proof Available" && (
          <div className="flex flex-col gap-1">
            <label
              htmlFor="identificationProof"
              className="text-md font-normal"
            >
              {numberTitle}
              <span className="text-red-500"> *</span>
            </label>
            <Form.Item
              name={"addressProofNumber"}
              rules={[
                { required: true, message: "Identification Proof is required" },
              ]}
            >
              <Input
                id="identificationProof"
                allowClear
                maxLength={32}
                placeholder={`Enter ${numberTitle}`}
                className="w-full rounded-md"
              />
            </Form.Item>
          </div>
        )}
      </div>
      <Title className="text-base pb-2 border-b">Customer Identity</Title>
      <div className="grid grid-cols-3 pt-2">
        <div className="flex flex-col gap-1">
          <Form.Item name={"customerIdentity"}>
            <Radio.Group options={customerOptions}></Radio.Group>
          </Form.Item>
        </div>
        <div className="flex gap-4">
          <Form.Item name={"isCustomerMlc"} valuePropName="checked">
            <Checkbox>MLC</Checkbox>
          </Form.Item>
          <Form.Item name={"isCustomerVip"} valuePropName="checked">
            <Checkbox>VIP</Checkbox>
          </Form.Item>
        </div>
      </div>
      {customerIdentity === "International" && (
        <>
          <div className="grid grid-cols-3 gap-6">
            <div className="flex flex-col gap-1">
              <label className="text-md font-normal" htmlFor="passportNumber">
                Passport Number<span className="text-red-500"> *</span>
              </label>
              <Form.Item
                name={"passportNumber"}
                rules={[
                  { required: true, message: "Passport Number is required" },
                  {
                    pattern: /^[A-Za-z0-9]{6,9}$/,
                    message: "Passport Number is not valid",
                  },
                ]}
              >
                <Input
                  id="passportNumber"
                  maxLength={32}
                  placeholder="Enter Passport Number"
                  className="rounded-md w-full"
                />
              </Form.Item>
            </div>
            <div className="flex flex-col gap-1">
              <label
                className="text-md font-normal"
                htmlFor="passportExpiryDate"
              >
                Passport Expiry Date<span className="text-red-500"> *</span>
              </label>
              <Form.Item
                name={"passportExpiryDate"}
                rules={[
                  {
                    required: true,
                    message: "Passport expiry date is required",
                  },
                ]}
              >
                <DatePicker
                  id="passportExpiryDate"
                  className="w-full rounded-md"
                  format={"DD/MM/YYYY"}
                  placeholder="Select Passport Expiry"
                  disabledDate={disablePastDates}
                />
              </Form.Item>
            </div>
            <div className="flex flex-col gap-1">
              <label
                htmlFor="addressAsPerPassportNumber"
                className="text-md font-normal"
              >
                Address as per Passport<span className="text-red-500"> *</span>
              </label>
              <Form.Item
                name={"addressAsPerPassportNumber"}
                rules={[{ required: true, message: "Address is required" }]}
              >
                <TextArea
                  id="addressAsPerPassportNumber"
                  placeholder="Enter Address as per Passport..."
                  maxLength={256}
                  className="rounded-md"
                  style={{ height: 80, resize: "none" }}
                />
              </Form.Item>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-6">
            <div className="flex flex-col gap-1">
              <label htmlFor="docsForInterationalCustomer">
                Additional Docs for International Customer
              </label>
              <Form.Item
                name="docsForInterationalCustomer"
                valuePropName="fileList"
                getValueFromEvent={(e) => e?.fileList}
              >
                <Upload
                  fileList={
                    form.getFieldValue("docsForInterationalCustomer") || []
                  }
                  onChange={() => {}}
                  customRequest={(e) =>
                    uploadHandler(e, "docsForInterationalCustomer")
                  }
                  onRemove={(file) =>
                    handleRemove(file, "docsForInterationalCustomer")
                  }
                  beforeUpload={beforeUpload}
                >
                  <Button
                    className="rounded-md flex items-center text-blue-400 border-blue-400"
                    icon={<UploadOutlined />}
                  >
                    Upload Documents
                  </Button>
                </Upload>
              </Form.Item>
            </div>
          </div>
        </>
      )}
      {isCustomerMlc && (
        <>
          <div className="grid grid-cols-3 gap-6">
            <div className="flex flex-col gap-1">
              <label className="text-md font-normal" htmlFor="accompaniedBy">
                Accompanied By
              </label>
              <Form.Item name={"accompaniedBy"}>
                <Input
                  className="rounded-md w-full"
                  id="accompaniedBy"
                  maxLength={64}
                  placeholder="Enter Accompanied By"
                />
              </Form.Item>
            </div>
            <div className="flex flex-col gap-1">
              <label
                className="text-md font-normal"
                htmlFor="policeBatchNumber"
              >
                Police Batch Number
              </label>
              <Form.Item name={"policeBatchNumber"}>
                <Input
                  maxLength={32}
                  id="policeBatchNumber"
                  placeholder="Enter Police batch number"
                  className="rounded-md w-full"
                />
              </Form.Item>
            </div>
            <div className="flex flex-col gap-1">
              <label
                className="text-md font-normal"
                htmlFor="additionalIformation"
              >
                Additional Information
              </label>
              <Form.Item name={"additionalIformation"}>
                <Input
                  maxLength={32}
                  id="additionalIformation"
                  placeholder="Enter Additional information"
                  className="rounded-md w-full"
                />
              </Form.Item>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-6">
            <div className="flex flex-col gap-1">
              <label
                className="text-md font-normal"
                htmlFor="docsForMlcCustomer"
              >
                Documents for MLC
              </label>
              <Form.Item
                name="docsForMlcCustomer"
                valuePropName="fileList"
                getValueFromEvent={(e) => e?.fileList}
              >
                <Upload
                  fileList={form.getFieldValue("docsForMlcCustomer") || []}
                  onChange={() => {}}
                  customRequest={(e) => uploadHandler(e, "docsForMlcCustomer")}
                  onRemove={(file) => handleRemove(file, "docsForMlcCustomer")}
                  beforeUpload={beforeUpload}
                >
                  <Button
                    className="rounded-md flex items-center text-blue-400 border-blue-400"
                    icon={<UploadOutlined />}
                  >
                    Upload Documents
                  </Button>
                </Upload>
              </Form.Item>
            </div>
          </div>
        </>
      )}
      {isCustomerVip && (
        <div className="grid grid-cols-3 gap-6">
          <div className="flex flex-col gap-1">
            <label htmlFor="docsForVipCustomer">
              Documents for VIP Customer
            </label>
            <Form.Item
              name="docsForVipCustomer"
              valuePropName="fileList"
              getValueFromEvent={(e) => e?.fileList}
            >
              <Upload
                fileList={form.getFieldValue("docsForVipCustomer") || []}
                onChange={() => {}}
                customRequest={(e) => uploadHandler(e, "docsForVipCustomer")}
                onRemove={(file) => handleRemove(file, "docsForVipCustomer")}
                beforeUpload={beforeUpload}
              >
                <Button
                  className="rounded-md flex items-center text-blue-400 border-blue-400"
                  icon={<UploadOutlined />}
                >
                  Upload Documents
                </Button>
              </Upload>
            </Form.Item>
          </div>
        </div>
      )}
    </>
  );
};

export default IdentificationDetails;
