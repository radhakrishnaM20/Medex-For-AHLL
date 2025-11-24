import { Form, Select } from "antd";

const PersonalDetails = (props: any) => {
    const { loading, scopes } = props;
    const maritalOptions: any = [
        { key: 1, label: "Not Applicable", value: "Not Applicable" },
        { key: 2, label: "Married", value: "Married" },
        { key: 3, label: "Unmarried", value: "Unmarried" },
        { key: 4, label: "Spouse Expired", value: "Spouse Expired" },
        { key: 5, label: "Divorced", value: "Divorced" },
    ];
    const occupationOptions: any[] = [
        { key: 1, label: "Clerical / Shop Owner", value: "Clerical/Shop Owner" },
        { key: 2, label: "Semi Professional", value: "Semi Professional" },
        { key: 3, label: "Skilled Worker", value: "Skilled Worker" },
        { key: 4, label: "Semi-Skilled Worker", value: "Semi-Skilled Worker" },
        { key: 5, label: "Professional(White Collar)", value: "Professional(White Collar)" },
        { key: 6, label: "Unskilled Worker", value: "Unskilled Worker" },
        { key: 7, label: "Unemployed", value: "Unemployed" },
    ];
    const incomeGroupOptions: any[] = [
        { key: 1, label: "High Income Group (H.I.G.)", value: "HIGH" },
        { key: 2, label: "Middle Income Group (M.I.G.)", value: "MIDDLE" },
        { key: 3, label: "Low Income Group (L.I.G.)", value: "LOW" },
        { key: 4, label: "Below Poverty Line (B.P.L.)", value: "BPL" },
    ];
    const educationOptions: any[] = [
        { key: 1, label: "Graduate / Post Graduate", value: "Graduate/Post Graduate" },
        { key: 2, label: "High School Certificate", value: "High School Certificate" },
        { key: 3, label: "Intermediate or Post High School Diploma", value: "Intermediate or Post High School Diploma" },
        { key: 4, label: "Middle School Certificate", value: "Middle School Certificate" },
        { key: 5, label: "Professional Degree", value: "Professional Degree" },
        { key: 6, label: "Primary School Certificate", value: "Primary School Certificate" },
    ];
    const bloodGroupOptions: any[] = [
        { key: 1, label: "O+", value: "O+" },
        { key: 2, label: "O-", value: "O-" },
        { key: 3, label: "A+", value: "A+" },
        { key: 4, label: "A-", value: "A-" },
        { key: 5, label: "B+", value: "B+" },
        { key: 6, label: "B-", value: "B-" },
        { key: 7, label: "AB+", value: "AB+" },
        { key: 8, label: "AB-", value: "AB-" },
        { key: 9, label: "Not Known", value: "Not Known" }
    ];
    const workSectorOptions: any[] = [
        { key: 1, label: "Architecture and Engineering", value: "Architecture and engineering" },
        { key: 2, label: "Arts, Culture and Entertainment", value: "Arts, culture and entertainment" },
        { key: 3, label: "Business, Management and Administration", value: "Business, management and administration" },
        { key: 4, label: "Farming, Fishing and Forestry", value: "Farming, fishing and forestry" },
        { key: 5, label: "Government", value: "Government" },
        { key: 6, label: "Health and Medicine", value: "Health and medicine" },
        { key: 7, label: "Law and Public Services", value: "Law and Public Services" },
        { key: 7, label: "Sales", value: "Sales" }
    ]

    
    return (
        <>
            <div className="grid grid-cols-3 gap-6">
                <div className="flex flex-col gap-1">
                    <label htmlFor="maritalStatus" className="text-md font-normal">Marital Status</label>
                    <Form.Item name={"maritalStatus"}>
                        <Select id="maritalStatus" options={maritalOptions} allowClear placeholder="Select Marital Status" className="w-full" />
                    </Form.Item>
                </div>
                <div className="flex flex-col gap-1">
                    <label htmlFor="occupation" className="text-md font-normal">Occupation</label>
                    <Form.Item name={"occupation"}>
                        <Select id="occupation" options={occupationOptions} allowClear placeholder="Select Occupation" className="w-full" />
                    </Form.Item>
                </div>
                <div className="flex flex-col gap-1">
                    <label htmlFor="incomeGroup" className="text-md font-normal">Income Group</label>
                    <Form.Item name={"incomeGroup"}>
                        <Select id="incomeGroup" options={incomeGroupOptions} allowClear placeholder="Select Income Group" className="w-full" />
                    </Form.Item>
                </div>
            </div>
            <div className="grid grid-cols-3 gap-6">
                <div className="flex flex-col gap-1">
                    <label htmlFor="education" className="text-md font-normal">Education</label>
                    <Form.Item name={"education"}>
                        <Select id="education" options={educationOptions} allowClear placeholder="Select Education" className="w-full" />
                    </Form.Item>
                </div>
                <div className="flex flex-col gap-1">
                    <label htmlFor="bloodGroup" className="text-md font-normal">Blood Group<span className="text-red-500"> *</span></label>
                    <Form.Item name={"bloodGroup"}>
                        <Select id="bloodGroup" options={bloodGroupOptions} allowClear placeholder="Select Blood Group" className="w-full" />
                    </Form.Item>
                </div>
                <div className="flex flex-col gap-1">
                    <label htmlFor="workSector" className="text-md font-normal">Work Sector</label>
                    <Form.Item name={"workSector"}>
                        <Select id="workSector" options={workSectorOptions} allowClear placeholder="Select Work Sector" className="w-full" />
                    </Form.Item>
                </div>
            </div>
        </>
    )
};

export default PersonalDetails;