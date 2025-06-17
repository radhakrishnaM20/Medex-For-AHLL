import { useEffect, useState } from "react";
import { Collapse, Form, Input, Select } from "antd";

const { Panel } = Collapse;
const IdentificationInfo = (props: any) => {
  const { form } = props;
  const identitySelection = Form.useWatch("addressProof", form);
  const options: { label: string; value: string }[] = [
    { label: "No ID Proof Available", value: "No ID Proof Available" },
    { label: "Aadhar Number", value: "Aadhar Number" },
    { label: "Driving License", value: "Driving License" },
    { label: "Pan Card", value: "Pan Card" },
    { label: "Passport", value: "Passport" },
    { label: "Ration Card", value: "Ration Card" },
    { label: "Voter ID", value: "Voter ID" },
  ];
  const [showIdentificationValue, setShowIdentificationValue] =
    useState<boolean>(false);

  useEffect(() => {
    if (identitySelection !== "No ID Proof Available") {
      setShowIdentificationValue(true);
    } else {
      setShowIdentificationValue(false);
    }
  }, [identitySelection]);

  return (
    <Collapse defaultActiveKey={["1"]} className="mb-4">
      <Panel header="Identification Details" key="1">
        <div className="grid grid-cols-3 gap-4">
          <Form.Item
            label={"Address Proof"}
            name={"addressProof"}
            required={true}
            rules={[{ required: true, message: "Address Proof is required" }]}
          >
            <Select options={options} placeholder={"Select Adress Proof"} />
          </Form.Item>
          {showIdentificationValue ? (
            <Form.Item
              name={"identificationNumber"}
              label="Identification Number"
              required={true}
              rules={[
                {
                  required: true,
                  message: "Identification Number is required",
                },
              ]}
            >
              <Input
                className="rounded-md border-gray-300 h-8"
                placeholder="Enter Identification Number"
              />
            </Form.Item>
          ) : (
            <></>
          )}
        </div>
      </Panel>
    </Collapse>
  );
};

export default IdentificationInfo;
