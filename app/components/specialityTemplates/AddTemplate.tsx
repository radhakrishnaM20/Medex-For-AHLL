import { useEffect, useState } from "react";
import Link from "next/link";
import { Breadcrumb, Button, Form, Input, Select, message } from "antd";

import TipTapEditor from "../../common/TipTap-Editor/Editor";
import iamService from "../../services/iam.service";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";

import "antd/dist/antd.css";
import ordersService from "../../services/orders.service";

const AddTemplateComponent = (props: any) => {
  const { mode, templateId } = props;
  // state variables
  const loggedInUser = useAppSelector((state: RootState) => state.loggedInUserInfo);
  // component variables
  const [form] = Form.useForm();
  const [departmentsList, setDepartmentsList] = useState<any[]>([]);
  const [facilitiesList, setFacilitiesList] = useState<any[]>([]);
  const [editorContent, setEditorContent] = useState<string | null>(null);

  // side-effects
  useEffect(() => {
    if (mode === 'edit') {
      getMapFormValues();
    }
    getDepartmentsLists();
  }, []);

  async function getMapFormValues() {
    const templateInfo = await ordersService.getTemplatesList({templateIds : [templateId]});
    let templateItem = templateInfo?.templates?.templates[0];
    debugger
    form.setFieldsValue({ templateName: templateItem?.templateName, department: templateItem?.departmentInfo?.departmentId, facilities: templateItem.facilities.map((item: any) => item.facilityId) });
  }

  async function getDepartmentsLists() {
    let availableFacilities: any[] = loggedInUser?.facilities?.filter(
      (facility: any) => facility.facilityName !== ""
    );
    availableFacilities = [
      { facilityName: "Select All", facilityId: 1 },
      ...availableFacilities,
    ];
    setFacilitiesList(availableFacilities);
    const response: any = await iamService.getDepartmentsList();
    const departments: any[] = response?.data?.departments || [];
    setDepartmentsList(departments);
  }

  const handleSubmit = (values: any) => {
    if (!editorContent?.trim()) {
      message.error("Editor content is required.");
      return;
    }

    const payload = {
      ...values,
      content: editorContent,
    };

    console.log("Submit:", payload);
    message.success("Template created successfully.");
  };

  return (
    <div className="rounded-md border border-gray-200 shadow-md m-2">
      <div className="border-b-1 border-gray-200 p-4">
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
          <Breadcrumb.Item key={"add"}>{mode === 'add' ? 'Create' : 'Edit'} Template</Breadcrumb.Item>
        </Breadcrumb>
      </div>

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
              placeholder="Select Department"
              options={departmentsList.map((dept: any) => ({
                label: dept.departmentName,
                value: dept.departmentId,
              }))}
            />
          </Form.Item>

          <Form.Item
            label="Template Name"
            name="templateName"
            rules={[{ required: true, message: "Template name is not valid." }]}
            className="w-60"
          >
            <Input placeholder="Enter Template Name" className="rounded-md" />
          </Form.Item>

          <Form.Item
            label="Facility / Facilities"
            name="facilities"
            rules={[
              { required: true, message: "Selected Facility is not valid." },
            ]}
            className="w-60"
          >
            <Select
              mode="multiple"
              showSearch
              placeholder="Search and Select Facility"
              maxTagCount="responsive"
              options={facilitiesList.map((facility: any) => ({
                label: facility.facilityName,
                value: facility.facilityId,
              }))}
            />
          </Form.Item>

          <Form.Item label=" ">
            <Button
              htmlType="submit"
              className="rounded-md text-white font-semibold bg-green-600 border-green-600"
            >
              {mode === 'add' ? 'Create' : 'Update'} Template
            </Button>
          </Form.Item>
        </div>

        <div>
          <label className="text-sm text-gray-500 font-semibold mb-1 block">
            Template Content
          </label>
          <TipTapEditor editorContent={editorContent} onChange={setEditorContent} />
        </div>
      </Form>
    </div>
  );
};

export default AddTemplateComponent;
