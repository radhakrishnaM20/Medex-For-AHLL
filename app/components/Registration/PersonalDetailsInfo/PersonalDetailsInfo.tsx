import { Collapse, Form, Select } from "antd";

type OptionsType = {
  label: string;
  value: string;
};

const maritalOptions: OptionsType[] = [
  { label: "Not Applicable", value: "Not Applicable" },
  { label: "Married", value: "Married" },
  { label: "UnMarried", value: "UnMarried" },
  { label: "Spouse Expired", value: "Spouse Expired" },
  { label: "Divorced", value: "Divorced" },
];

const professionalRoles: OptionsType[] = [
  { label: "Clerical/ Shop Owner", value: "Clerical/Shop Owner" },
  { label: "Semi Professional", value: "Semi Professional" },
  { label: "Skilled Worker", value: "Skilled Worker" },
  { label: "Semi-Skilled Worker", value: "Semi-Skilled Worker" },
  { label: "Professional(White Collar)", value: "Professional(White Collar)" },
  { label: "Unskilled Worker", value: "Unskilled Worker" },
  { label: "Unemployed", value: "Unemployed" },
];

const incomeGroups: OptionsType[] = [
  { label: "High Income Group", value: "High" },
  { label: "Middle Income Group", value: "Middle" },
  { label: "Low Income Group", value: "Low" },
  { label: "Below Poverty Line", value: "BPL" },
];

const educationList: OptionsType[] = [
  { label: "Graduate/ Post Graduate", value: "Graduate/Post Graduate" },
  { label: "High School Certificate", value: "High School Certificate" },
  {
    label: "Intermediate or Post High School Diploma",
    value: "Intermediate or Post High School Diploma",
  },
  { label: "Middle School Certificate", value: "Middle School Certificate" },
  { label: "Professional Degree", value: "Professional Degree" },
  { label: "Primary School Certificate", value: "Primary School Certificate" },
];

const bloodGroups: OptionsType[] = [
  { label: "A+", value: "A+" },
  { label: "A-", value: "A-" },
  { label: "B+", value: "B+" },
  { label: "B-", value: "B-" },
  { label: "AB+", value: "AB+" },
  { label: "AB-", value: "AB-" },
  { label: "O+", value: "O+" },
  { label: "O-", value: "O-" },
];

const workSectorGroups: OptionsType[] = [
  { label: "Not Applicable", value: "Not Applicable" },
  {
    label: "Architecture and Engineering",
    value: "Architecture and Engineering",
  },
  {
    label: "Arts, Culture and Entertainment",
    value: "Arts, Culture and Entertainment",
  },
  {
    label: "Business, Management and Administration",
    value: "Business, Management and Administration",
  },
  {
    label: "Farming, Fishing and Forestry",
    value: "Farming, Fishing and Forestry",
  },
  { label: "Government", value: "Government" },
  { label: "Health and Medicine", value: "Health and Medicine" },
  { label: "Law and Public Policy", value: "Law and Public Policy" },
  { label: "Sales", value: "Sales" },
];

const { Panel } = Collapse;
const PersonalDetailsInfo = (props: any) => {
  return (
    <Collapse defaultActiveKey={["1"]} className="mb-4">
      <Panel header="Personal Details" key="1">
        <div className="grid grid-cols-3 gap-4">
          <Form.Item label={"Marital Status"} name={"maritalStatus"}>
            <Select
              placeholder="Select Marital Status"
              options={maritalOptions}
              className="rounded-md border-gray-300 h-8"
            />
          </Form.Item>
          <Form.Item label={"Occupation"} name={"occupation"}>
            <Select
              placeholder="Select Occupation"
              options={professionalRoles}
              className="rounded-md border-gray-300 h-8"
            />
          </Form.Item>
          <Form.Item label={"Income Group"} name={"incomeGroup"}>
            <Select
              options={incomeGroups}
              placeholder="Select Income Group"
              className="rounded-md border-gray-300 h-8"
            />
          </Form.Item>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <Form.Item label={"Education"} name={"education"}>
            <Select
              options={educationList}
              placeholder="Select Education"
              className="rounded-md border-gray-300 h-8"
            />
          </Form.Item>
          <Form.Item
            label={"Blood Group"}
            required={true}
            name={"bloodGroup"}
            rules={[{ required: true, message: "Blood Group is required" }]}
          >
            <Select
              options={bloodGroups}
              placeholder="Select Blood Group"
              className="rounded-md border-gray-300 h-8"
            />
          </Form.Item>
          <Form.Item label={"Work Sector"} name={"workSector"}>
            <Select
              options={workSectorGroups}
              placeholder="Select Work Sector"
              className="rounded-md border-gray-300 h-8"
            />
          </Form.Item>
        </div>
      </Panel>
    </Collapse>
  );
};

export default PersonalDetailsInfo;
