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
import { UploadOutlined } from "@ant-design/icons";
import StatusBadge from "../../common/Status/StatusBadge";
import { formatUnixToDDMMYYYYWithTime } from "../../utilities/commons";
import fulfillmentService from "../../services/fulfillment.service";

enum Status {
  CREATED = "created",
  IN_PROGRESS = "in_progress",
  FULFILLED = "fulfilled",
  CANCELLED = "cancelled",
}
const { Option } = Select;
const UpdateFulfillmentModal = (props: any) => {
  const { open, setOpen, fulfillmentInfo, manualEntry } = props;
  const [form] = Form.useForm();
  const disabledStatuses: any = {
    [Status.CREATED]: [],
    [Status.IN_PROGRESS]: [Status.CREATED, Status.IN_PROGRESS],
    [Status.FULFILLED]: [Status.CREATED, Status.IN_PROGRESS, Status.FULFILLED],
    [Status.CANCELLED]: [Status.CREATED, Status.IN_PROGRESS, Status.FULFILLED],
  };

  async function handleSubmit(values: any) {
    try {
      let payload: any = {
        ...values,
      };
      const result: any = await fulfillmentService.updateFulfillmentStatus(
        fulfillmentInfo?.fulfillmentId,
        payload
      );
      if (result) {
        message.success(`Fulfillment Status updated successfully.`, 2);
        setOpen(false);
        form.resetFields();
        // await getFulfillmentInfo(fulfillmentInfo?.fulfillmentId);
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

  async function handleFileUpload(e:any) {
    try {
      
    } catch (error: any) {
      console.error(error);
      message.error(`Error while uploading Document`, 2);
    }
    debugger    
  }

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
            {fulfillmentInfo?.statusLog[fulfillmentInfo?.statusLog?.length - 1]
              ?.subStatus || "--"}
          </Descriptions.Item>
          <Descriptions.Item label="Current Status Date">
            {fulfillmentInfo?.statusLog[fulfillmentInfo?.statusLog?.length - 1]
              ?.updatedAt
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
            {manualEntry.allowUpload && (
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
                  <Upload customRequest={handleFileUpload} accept=".pdf,.jpg,.jpeg,.png">
                    <Button
                      className="flex justify-center items-center rounded-md w-full"
                      icon={<UploadOutlined />}
                    >
                      Upload Report
                    </Button>
                  </Upload>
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
