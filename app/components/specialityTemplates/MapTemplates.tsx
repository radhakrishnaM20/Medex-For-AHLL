import { useEffect, useState } from "react";
import Link from "next/link";
import { Breadcrumb, Button, Form, Input, Select } from "antd";

import iamService from "../../services/iam.service";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";

import 'antd/dist/antd.css';

export const MapTemplates = () => {
  // state variables
  const getScopes = useAppSelector((state: RootState) => state.preferences);
  // component variables
  const [form] = Form.useForm();
  const [selectedMapping, setSelectedMapping] = useState<any>({
    departmentInfo: null,
    testName: null,
    templateIds: []
  });
  const [testsList, setTestsList] = useState<any[]>([]);
  const [departmentsList, setDepartmentsList] = useState<any[]>([]);
  const [disableOptions, setDisableOptions] = useState<any>({ disableTests: true, disableTemplates: true });

  useEffect(() => {
    if (getScopes) {
      getDepartmentsLists();
    }
  },[getScopes]);

  async function getDepartmentsLists() {
    const response: any = await iamService.getDepartmentsList();
    let departments: any[] = response?.data?.departments || [];
    departments = departments.sort((a, b) => a.departmentName.localeCompare(b.departmentName));
    setDepartmentsList(departments);
  }

  async function handleDepartmentSelection(val: any) {
    if (val) {
      setDisableOptions((prev: any) => ({ ...prev, disableTests: false }));
      // let testsList: any = await 
    }
  };

  function handleSubmit() {

  }

  return (
    <div className="m-2 flex flex-col gap-2 border bg-white shadow-md rounded-md">
      <div className="header px-2 py-4 border-b">
        <Breadcrumb className="font-semibold">
          <Breadcrumb.Item key={"home"}>
            <Link href={"/home"}>
              <span className="cursor-pointer">Home</span>
            </Link>
          </Breadcrumb.Item>
          <Breadcrumb.Item key={"specialityTemplates"}>
            <Link href={`/specialityTemplates/templatesDashboard`}>
              <span className="cursor-pointer">Templates Dashboard</span>
            </Link>
          </Breadcrumb.Item>
          <Breadcrumb.Item key={"add"}>Map Templates to Tests</Breadcrumb.Item>
        </Breadcrumb>
      </div>
      <div className="content">
        <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        className="px-4 py-2 flex flex-col gap-2"
      >
        <div className="flex flex-wrap gap-4">
          <Form.Item
            label="Department"
            name="department"
            rules={[
              { required: true, message: "Selected Department is not valid." },
            ]}
            className="w-60"
          >
            <Select
              allowClear
              showSearch
              value={selectedMapping?.departmentInfo?.departmentId || null}
              filterOption={(input: any, option: any) =>
                (option?.label ?? "").toLowerCase().includes(input.toLowerCase())
              }
              placeholder="Search and Select Department"
              options={departmentsList.map((dept: any) => ({
                label: dept.departmentName,
                value: dept.departmentId,
              }))}
              onChange={(e: any) => handleDepartmentSelection(e)}
            />
          </Form.Item>

          <Form.Item
            label="Test Name"
            name="testName"
            rules={[{ required: true, message: "Test name is not valid." }]}
            className="w-60"
          >
            <Select
              allowClear
              showSearch
              value={selectedMapping?.testName || null}
              filterOption={(input: any, option: any) =>
                (option?.label ?? "").toLowerCase().includes(input.toLowerCase())
              }
              disabled={disableOptions.disableTests}
              placeholder="Search and Select Test Name"
              options={testsList.map((dept: any) => ({
                label: dept.departmentName,
                value: dept.departmentId,
              }))}
              onChange={(e: any) => handleDepartmentSelection(e)}
            />
          </Form.Item>

          <Form.Item
            label="Templates"
            name="templates"
            rules={[
              { required: true, message: "Selected Template is not valid." },
            ]}
            className="w-60"
          >
            <Select
              mode="multiple"
              showSearch
              disabled={disableOptions.disableTemplates}
              maxTagCount="responsive"
              placeholder="Search and Select Templates"
              // onChange={handleFacilitySelection}
              value={form.getFieldValue("facilities")}
              // options={[
              //   {
              //     label: renderOptionLabel("Select All", "select_all"),
              //     value: "select_all",
              //   },
              //   ...facilitiesList.map((f) => ({
              //     label: renderOptionLabel(f.facilityName, f.facilityId),
              //     value: f.facilityId,
              //   })),
              // ]}
              filterOption={(input: any, option: any) =>
                (option?.label ?? "")
                  .toString()
                  .toLowerCase()
                  .includes(input.toLowerCase())
              }
            />
          </Form.Item>

          <Form.Item label=" ">
            <Button
              htmlType="submit"
              className="rounded-md text-white font-semibold bg-green-600 border-green-600"
            >
              Map Templates
            </Button>
          </Form.Item>
        </div>

        <div>
          <label className="text-sm text-gray-500 font-semibold mb-1 block">
            Template Content
          </label>
        </div>
      </Form>
      </div>
    </div>
  )
};
