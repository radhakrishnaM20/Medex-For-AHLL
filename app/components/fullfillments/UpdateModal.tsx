import { Descriptions, Form, Input, message, Modal, Select } from "antd";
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
  const { open, setOpen, fulfillmentInfo, getFulfillmentInfo } = props;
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
            ...values
        };
        const result: any = await fulfillmentService.updateFulfillmentStatus(fulfillmentInfo?.fulfillmentId, payload);
        if (result) {
            message.success(`Fulfillment Status updated successfully.`, 2);
            setOpen(false);
            form.resetFields();
            await getFulfillmentInfo(fulfillmentInfo?.fulfillmentId);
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
      return Promise.reject(
        new Error("Entered Sub-Status is not valid.")
      );
    }
    return Promise.resolve();
  };

  return (
    <Modal
      open={open}
      className="w-3/6"
      okText="Update"
      onOk={() => form.submit()}
      okButtonProps={{
        className: "rounded-md bg-cyan-600 border-cyan-600 font-semibold",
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
          <div className="flex items-center gap-4">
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
                    message: "Status is required.",
                  },
                ]}
              >
                <Select
                  className="w-60"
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
                  className="w-60 rounded-md"
                  id="status"
                  maxLength={128}
                  placeholder="Enter Sub-Status"
                />
              </Form.Item>
            </div>
          </div>
        </Form>
      </div>
    </Modal>
  );
};

export default UpdateFulfillmentModal;
