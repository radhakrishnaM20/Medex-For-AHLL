import { useState } from "react";
import { Button, Form, Input, message, Select, Upload } from "antd";

import DebounceSelect from "../../../../common/DebounceSelect/DebounceSelect";
import sponsorsService from "../../../../services/sponsors.service";
import { useWatch } from "antd/lib/form/Form";
import { UploadOutlined } from "@ant-design/icons";
import blobService from "../../../../services/blob.service";
import { nanoid } from "nanoid";

const SponsorDetails = (props: any) => {
  const { loading, scopes, form } = props;
  const [empOptions, setEmpOptions] = useState<any[]>([]);

  async function fetchItems(val: any): Promise<any> {
    if (val.length > 2) {
      const result: any = await sponsorsService.getEmployersByName(val);
      let list: any = [...result?.data?.employers];
      list = list.map((item: any) => ({ ...item, value: item.employerId }));
      setEmpOptions(list);
      return [...list];
    }
    return [];
  }

  function optionRenderer(val: any) {
    if (val) {
      return (
        <div className="flex flex-col gap-1">
          <span className="text-md font-semibold">{val.employerName}</span>
          <span className="text-xs font-normal italic">{val.employerType}</span>
        </div>
      );
    }
    return <>No Employer(s) Found.</>;
  }

  function handleEmpSelection(e: any) {
    if (e) {
      let valItem: any = empOptions.find((item: any) => item.value === e.value);
      form.setFieldValue("employerId", e.value);
      form.setFieldValue("employer", valItem);
      form.setFieldValue("employerName", valItem.employerName);
      return;
    }
    form.setFieldValue("employerId", null);
    form.setFieldValue("employerName", null);
  }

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

  const checkEmployer = useWatch("employerName", form);

  return (
    <>
      <div className="grid grid-cols-3 gap-6">
        <div className="flex flex-col gap-1">
          <label htmlFor="sponsor" className="text-md font-normal">
            Employee Sponsor / TPA
          </label>
          <Form.Item name={"employerName"}>
            <DebounceSelect
              allowClear
              optionRender={optionRenderer}
              noFoundContent="No Employer(s) Found."
              fetchOptions={fetchItems}
              id="sponsor"
              className="w-full"
              placeholder="Search and Select Sponsor"
              onChange={(e: any) => handleEmpSelection(e)}
            />
          </Form.Item>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="insurance" className="text-md font-normal">
            Insurance
          </label>
          <Form.Item name={"insurance"}>
            <Select
              id="insurance"
              className="w-full "
              placeholder="Select Insurance"
            />
          </Form.Item>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="employeeId" className="text-md font-normal">
            Employee Id / Reference Id{" "}
            {checkEmployer && checkEmployer?.length > 3 && (
              <span className="text-red-500"> *</span>
            )}
          </label>
          <Form.Item
            name={"employeeId"}
            rules={[
              ({ getFieldValue }) => ({
                required: checkEmployer && checkEmployer.length > 3,
                message: "Employee ID is required",
              }),
            ]}
          >
            <Input
              id="employeeId"
              className="w-full rounded-md"
              placeholder="Enter Employee Id"
            />
          </Form.Item>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-6">
        <div className="flex flex-col gap-1">
          <label htmlFor="documents">Additional Documents</label>
          {/* <Form.Item name={"documents"}>
            <Upload
              id="documents"
              fileList={documents}
              customRequest={(e: any) => uploadHandler(e, "documents")}
              onRemove={(file) => handleRemove(file, "documents")}
              accept=".pdf,.jpg,.jpeg,.png"
              beforeUpload={(file) => {
                const allowedTypes = [
                  "application/pdf",
                  "image/jpeg",
                  "image/jpg",
                  "image/png",
                ];

                if (!allowedTypes.includes(file.type)) {
                  message.error("Only PDF, JPG, JPEG, PNG files are allowed.");
                  return Upload.LIST_IGNORE;
                }

                const isLt1MB = file.size / 1024 / 1024 < 1;
                if (!isLt1MB) {
                  message.error("File size must be less than 1MB.");
                  return Upload.LIST_IGNORE;
                }

                return false; // prevent auto upload (keeps file in list)
              }}
            >
              <Button
                className="flex items-center gap-1 rounded-md text-blue-400 border-blue-400"
                icon={<UploadOutlined />}
              >
                Upload Documents
              </Button>
            </Upload>
          </Form.Item> */}
          <Form.Item
            name="documents"
            valuePropName="fileList"
            getValueFromEvent={(e) => e?.fileList}
          >
            <Upload
              fileList={form.getFieldValue("documents") || []}
              onChange={() => {}}
              customRequest={(e) => uploadHandler(e, "documents")}
              onRemove={(file) => handleRemove(file, "documents")}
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
      <div className="hidden">
        <Form.Item name={"employerId"}></Form.Item>
        <Form.Item name={"employer"}></Form.Item>
      </div>
    </>
  );
};

export default SponsorDetails;
