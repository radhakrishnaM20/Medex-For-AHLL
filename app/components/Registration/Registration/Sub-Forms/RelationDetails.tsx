import { Form, Input } from "antd";
import PhoneInput from "react-phone-input-2";

import "react-phone-input-2/lib/style.css";

const { TextArea } = Input;
const RelationDetails = (props: any) => {
  return (
    <>
      <div className="grid grid-cols-3 gap-6">
        <div className="flex flex-col gap-1">
            <label htmlFor="motherMaidenName" className="text-md font-normal">Mother's Maiden Name</label>
            <Form.Item name={"mothersName"}>
                <Input maxLength={64} className="rounded-md w-full" id="motherMaidenName" placeholder="Enter Mother's Maiden Name" />
            </Form.Item>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-6">
        <div className="flex flex-col gap-1">
          <label htmlFor="nextToKinName" className="text-md font-normal">
            Next to Kin Name
          </label>
          <Form.Item name={"nextToKinName"}>
            <Input
              maxLength={64}
              id="nextToKinName"
              placeholder="Enter Kin Name"
              className="rounded-md w-full"
            />
          </Form.Item>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="nextToKinRelation" className="text-md font-normal">
            Next to Kin Relation
          </label>
          <Form.Item name={"nextToKinRelation"}>
            <Input
              maxLength={32}
              id="nextToKinRelation"
              placeholder="Enter Kin Relation"
              className="rounded-md w-full"
            />
          </Form.Item>
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="nextToKinPhoneNo" className="text-md font-normal">
            Next to Kin Mobile Number
          </label>
          <Form.Item name={"nextToKinPhoneNo"}>
            <PhoneInput
              country={"in"} // default country
              searchPlaceholder="Search Country Code"
              inputStyle={{
                width: "100%",
                height: "32px",
                marginTop: "4px",
                borderRadius: "6px",
                borderColor: "#d9d9d9",
              }}
              buttonStyle={{
                border: "none",
                background: "transparent",
              }}
              dropdownStyle={{ zIndex: 2000 }}
              enableSearch
              inputProps={{
                name: "phone",
                required: true,
                autoFocus: false,
              }}
            />
          </Form.Item>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-6">
        <div className="flex flex-col gap-1">
          <label htmlFor="nextToKinAddress" className="text-md font-normal">
            Next to Kin Address
          </label>
          <Form.Item name={"nextToKinAddress"}>
            <TextArea
              id="nextToKinAddress"
              maxLength={256}
              placeholder="Enter Kin Address..."
              className="rounded-md"
              style={{ height: 80, resize: "none" }}
            />
          </Form.Item>
        </div>
      </div>
    </>
  );
};

export default RelationDetails;
