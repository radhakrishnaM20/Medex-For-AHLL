import {
  Button,
  Descriptions,
  Form,
  Input,
  message,
  Modal,
  Select,
  Upload,
} from "antd";
import { useRouter } from "next/router";
import { UploadOutlined } from "@ant-design/icons";
import StatusBadge from "../../common/Status/StatusBadge";
import { formatUnixToDDMMYYYYWithTime } from "../../utilities/commons";
import fulfillmentService from "../../services/fulfillment.service";
import { nanoid } from "nanoid";
import blobService from "../../services/blob.service";
import { useCallback, useEffect } from "react";
import { ahllServiceTypes, MedexOrderType } from "../../models/MedexOrder";

enum Status {
  CREATED = "created",
  IN_PROGRESS = "in_progress",
  FULFILLED = "fulfilled",
  CANCELLED = "cancelled",
}
const { Option } = Select;
const UpdateFulfillmentModal = (props: any) => {
  const router = useRouter();
  const { open, setOpen, fulfillmentInfo, manualEntry, viewOrder, orderData } =
    props;
  const [form] = Form.useForm();
  const disabledStatuses: any = {
    [Status.CREATED]: [],
    [Status.IN_PROGRESS]: [Status.CREATED, Status.IN_PROGRESS],
    [Status.FULFILLED]: [Status.CREATED, Status.IN_PROGRESS, Status.CANCELLED],
    [Status.CANCELLED]: [Status.CREATED, Status.IN_PROGRESS, Status.FULFILLED],
  };

  useEffect(() => {
    form.resetFields();
    if (fulfillmentInfo?.outSourceReportUrl) {
      const url = fulfillmentInfo.outSourceReportUrl;
      const fileName = url.split("/").pop();

      form.setFieldsValue({
        manualReport: [
          {
            uid: "-1",
            name: fileName,
            status: "done",
            type: "application/pdf",
            url,
          },
        ],
      });
    }
  }, [fulfillmentInfo]);

  async function handleSubmit(values: any) {
   // debugger;
    try {
      let checkLimit: any = fulfillmentInfo.statusLog.filter(
        (item: any) => item.status === "fulfilled"
      );
      if (values.status === "fulfilled" && checkLimit.length > 2) {
        message.error(`Limit reached for updating.`, 2);
        return;
      } else {
        if (
          manualEntry.allowUpload &&
          values.status === "fulfilled" &&
          values.manualReport &&
          values.manualReport?.length > 0
        ) {
          let payload: any = {
            ...values,
            subStatus: values.subStatus || "",
          };
          const result: any =
            await fulfillmentService.updateFulfillmentReportStatus(
              fulfillmentInfo?.fulfillmentId,
              payload
            );
         // debugger;
          if (result) {
            message.success(`Fulfillment updated successfully.`, 2);
            setOpen(false);
            form.resetFields();
            viewOrder();
            if (orderData) {
              orderData(fulfillmentInfo?.orderInfo?.orderId);
            }
            if (fulfillmentInfo?.orderInfo?.orderType !== MedexOrderType?.CORPORATE_AGREEMENT) {
              router.push({
                pathname: "/billing/retailBill",
                query: { orderId: fulfillmentInfo?.orderInfo?.orderId },
              });
              router.reload();
            }
            if (fulfillmentInfo?.orderInfo?.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {
              router.push({
                pathname: "/billing/corporatebill",
                query: { orderId: fulfillmentInfo?.orderInfo?.orderId },
              });
              router.reload();
            }
          }
        } else {
          let payload: any = {
            ...values,
            subStatus: values.subStatus || "",
          };
          const result: any = await fulfillmentService.updateFulfillmentStatus(
            fulfillmentInfo?.fulfillmentId,
            payload
          );
          // debugger;
          if (result) {
            message.success(`Fulfillment Status updated successfully.`, 2);
            setOpen(false);
            form.resetFields();
            viewOrder();
            if (fulfillmentInfo?.orderInfo?.orderType !== MedexOrderType?.CORPORATE_AGREEMENT) {

              router.push({
                pathname: "/billing/retailBill",
                query: { orderId: fulfillmentInfo?.orderInfo?.orderId },
              });
              router.reload();
              // router.push(`./retailBill?orderId=${fulfillmentInfo?.orderInfo?.orderId}`);
            }
            if (fulfillmentInfo?.orderInfo?.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {

              router.push({
                pathname: "/billing/corporatebill",
                query: { orderId: fulfillmentInfo?.orderInfo?.orderId },
              });
              router.reload();
            }
          }
        }
      }
    } catch (error: any) {
      console.error(error);
      message.error(`Error while updating Status.`, 2);
    }
  }

  const validateSubStatus = (_: any, value: string) => {
    if (!value) return Promise.resolve();
    const trimmed = value.trim();
    const regex = /^[A-Za-z]+(?: [A-Za-z]+)*$/;
    if (!regex.test(trimmed)) {
      return Promise.reject(new Error("Entered Sub-Status is not valid"));
    }
    return Promise.resolve();
  };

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

  const beforeUpload = (file: any, fileList: any) => {
    // Allow only one file
    if (fileList.length > 1) {
      message.warning("You can upload only one file.");
      return Upload.LIST_IGNORE;
    }

    // Allow only PDF or Images
    const isAllowedType =
      file.type === "application/pdf" ||
      file.type === "image/jpeg" ||
      file.type === "image/png";

    if (!isAllowedType) {
      message.error("You can only upload PDF or image files!");
      return Upload.LIST_IGNORE;
    }

    // Size check (2MB)
    const isLt2M = file.size / 1024 / 1024 < 2;

    if (!isLt2M) {
      message.error("File must be smaller than 2MB!");
      return Upload.LIST_IGNORE;
    }

    return true; // allow upload
  };

  const renderView = useCallback(() => {
    if (manualEntry.allowUpload) {
      switch (fulfillmentInfo?.itemInfo?.serviceType) {
        case ahllServiceTypes.AHLL_RADIOLOGY_CONSULTATION:
        case ahllServiceTypes.AHLL_CARDIOLOGY_CONSULTATION:
        case ahllServiceTypes.AHLL_PROCEDURE:
          return true;
        default:
          return false;
      }
    } else {
      return false;
    }
  }, [manualEntry.allowUpload, fulfillmentInfo]);

  return (
    <Modal
      open={open}
      className="w-3/5"
      okText="Update"
      onOk={() => form.submit()}
      okButtonProps={{
        className: "rounded-md bg-green-600 border-green-600 font-semibold",
      }}
      cancelButtonProps={{
        className: "rounded-md text-gray-900 border-gray-300 font-semibold",
      }}
      onCancel={() => setOpen(false)}
      destroyOnClose={true}
      title="Update Fulfillment Status"
    >
      <div>
        <Descriptions layout="vertical">
          <Descriptions.Item label="Current Status">
            <StatusBadge status={fulfillmentInfo?.status} />
          </Descriptions.Item>
          <Descriptions.Item label="Current Sub-Status">
            {fulfillmentInfo?.statusLog?.[
              fulfillmentInfo?.statusLog?.length - 1
            ]?.subStatus || "--"}
          </Descriptions.Item>
          <Descriptions.Item label="Current Status Date">
            {fulfillmentInfo?.statusLog?.[
              fulfillmentInfo?.statusLog?.length - 1
            ]?.updatedAt
              ? formatUnixToDDMMYYYYWithTime(
                fulfillmentInfo?.statusLog[
                  fulfillmentInfo?.statusLog?.length - 1
                ]?.updatedAt
              )
              : "--"}
          </Descriptions.Item>
        </Descriptions>
        <Form
          form={form}
          layout="horizontal"
          initialValues={{
            status: null,
            subStatus: null,
          }}
          className="mt-4"
          onFinish={handleSubmit}
        >
          <div className="grid grid-cols-3 gap-4">
            <div className="flex flex-col gap-1">
              <label className="font-normal text-md" htmlFor="status">
                Status
                <span className="text-red-600 ml-1">*</span>
              </label>
              <Form.Item
                name="status"
                rules={[
                  {
                    required: true,
                    message: "Status is required",
                  },
                ]}
              >
                <Select
                  className="w-full"
                  id="status"
                  placeholder="Select Status"
                >
                  {Object.values(Status).map((status) => (
                    <Option
                      key={status}
                      value={status}
                      disabled={disabledStatuses[
                        fulfillmentInfo?.status
                      ]?.includes(status)}
                    >
                      {status.replace("_", " ").toUpperCase()}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-normal text-md" htmlFor="status">
                Sub-Status
              </label>
              <Form.Item
                name="subStatus"
                rules={[
                  { validator: validateSubStatus },
                  { max: 128, message: "Max 128 characters allowed" },
                ]}
                normalize={(value) => value?.replace(/\s+/g, " ") ?? ""}
              >
                <Input
                  className="w-full rounded-md"
                  id="status"
                  maxLength={128}
                  placeholder="Enter Sub-Status"
                />
              </Form.Item>
            </div>
            {renderView() && (
              <div className="flex flex-col gap-1">
                <label>Report (Manual Entry)</label>
                <Form.Item
                  name={"documents"}
                  valuePropName="fileList"
                  getValueFromEvent={(e) => {
                    if (Array.isArray(e)) return e;
                    return e?.fileList;
                  }}
                >
                  <Form.Item
                    name="manualReport"
                    valuePropName="fileList"
                    getValueFromEvent={(e) => e?.fileList}
                  >
                    <Upload
                      fileList={form.getFieldValue("manualReport") || []}
                      onChange={() => { }}
                      maxCount={1}
                      showUploadList={{
                        showRemoveIcon: manualEntry.allowModify,
                      }}
                      accept=".pdf,.jpg,.jpeg,.png"
                      customRequest={(e) => uploadHandler(e, "manualReport")}
                      onRemove={(file) => handleRemove(file, "manualReport")}
                      beforeUpload={(file, fileList) =>
                        beforeUpload(file, fileList)
                      }
                    >
                      <Button
                        className="rounded-md w-full flex justify-center items-center text-blue-400 border-blue-400"
                        disabled={
                          !manualEntry.allowModify &&
                          form.getFieldValue("manualReport")?.length === 1
                        }
                        icon={<UploadOutlined />}
                      >
                        Upload Report
                      </Button>
                    </Upload>
                  </Form.Item>
                </Form.Item>
              </div>
            )}
          </div>
        </Form>
      </div>
    </Modal>
  );
};

export default UpdateFulfillmentModal;
