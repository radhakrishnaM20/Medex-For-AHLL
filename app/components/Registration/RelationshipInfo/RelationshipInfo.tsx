import { Divider, Form, Input, InputNumber } from "antd";

const RelationshipInfo = () => {
  
  return (
    <div className="px-2">
      <div className="text-base">Relation Details</div>
      <Divider className="bg-gray-200 py-0 my-2" />
      <div className="grid grid-cols-3 gap-4">
        <Form.Item label={"Next to Kin Name"} rules={[{ pattern: /^[A-Za-z]+([A-Za-z/-]*[A-Za-z]+)*$/, message: "Next to Kin Name is not valid" }]} name={"kinName"}>
          <Input
            placeholder="Enter Kin Name"
            className="rounded-md border-gray-300 h-8"
          />
        </Form.Item>
        <Form.Item label={"Next to Kin Relation"} rules={[{ pattern: /^[A-Za-z]+([A-Za-z/-]*[A-Za-z]+)*$/, message: "Next to Kin Relation is not valid" }]} name={"kinRelation"}>
          <Input
            placeholder="Enter Kin Relation"
            className="rounded-md border-gray-300 h-8"
          />
        </Form.Item>
        <Form.Item label={"Next to Kin Phone Number"} rules={[{pattern: /^[0-9]{10}$/, message: "Next to Kin Phone Number is not valid"}]} name={"kinPhoneNumber"}>
          <InputNumber
            placeholder="Enter Kin Phone Number"
            className="rounded-md border-gray-300 w-full h-8"
          />
        </Form.Item>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <Form.Item label={"Next to Kin Address"} name={"kinAddress"} rules={[{ pattern: /^[A-Za-z]+([A-Za-z/-]*[A-Za-z]+)*$/, message: "Next to Kin Address is not valid" }]}>
          <Input
            placeholder="Enter Kin Address"
            className="rounded-md border-gray-300 h-8"
          />
        </Form.Item>
        <div></div>
        <div></div>
      </div>
    </div>
  );
};

export default RelationshipInfo;
