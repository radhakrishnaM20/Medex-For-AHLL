import { useEffect, useMemo, useRef, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import Link from "next/link";
import {
  Breadcrumb,
  Button,
  Checkbox,
  Form,
  Input,
  Select,
  Space,
  message,
} from "antd";

import TipTapEditor from "../../common/TipTap-Editor/Editor";
import ordersService from "../../services/orders.service";
import iamService from "../../services/iam.service";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";

import "antd/dist/antd.css";

const AddTemplateComponent = (props: any) => {
  const { mode, templateId } = props;
  // state variables
  const loggedInUser = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  // component variables
  const router: NextRouter = useRouter();
  const editorRef = useRef<any>(null);
  const [form] = Form.useForm();
  const [selectedTemplate, setSelectedTemplate] = useState<{
    departmentInfo: any;
    facilities: any;
    templateName: string | null;
    templateContent: string | null;
  }>({
    departmentInfo: null,
    facilities: [],
    templateName: null,
    templateContent: null,
  });
  const [departmentsList, setDepartmentsList] = useState<any[]>([]);
  const [facilitiesList, setFacilitiesList] = useState<any[]>([]);

  // side-effects
  useEffect(() => {
    if (mode === "edit") {
      getMapFormValues();
    }
    getDepartmentsLists();
  }, []);

  async function getMapFormValues() {
    const templateInfo = await ordersService.getTemplatesList({
      templateIds: [templateId],
    });
    let templateItem = templateInfo?.templates?.templates[0];
    setSelectedTemplate((prev: any) => ({
      ...prev,
      departmentInfo: templateItem?.departmentInfo,
      facilities: templateItem?.facilities || [],
    }));
    form.setFieldsValue({
      templateName: templateItem?.templateName,
      department: templateItem?.departmentInfo?.departmentId,
      facilities: templateItem.facilities.map((item: any) => item.facilityId),
    });
    editorRef.current?.setContent(templateItem?.templateContent);
  }

  async function getDepartmentsLists() {
    let availableFacilities: any[] = loggedInUser?.facilities?.filter(
      (facility: any) => facility.facilityName !== ""
    );
    setFacilitiesList(availableFacilities);
    const response: any = await iamService.getDepartmentsList();
    let departments: any[] = response?.data?.departments || [];
    departments = departments.sort((a, b) =>
      a.departmentName.localeCompare(b.departmentName)
    );
    setDepartmentsList(departments);
  }

  const handleSubmit = async (values: any) => {
    const html = editorRef.current?.getHTML();
    if (html?.trim() === "<p></p>") {
      message.error("Editor content is required.");
      return;
    }
    if (mode === "edit") {
      let facilitiesItems = values.facilities.map((item: any) => {
        if (item !== "select_all") {
          return { facilityId: item };
        }
      });

      const payload = {
        templateId: templateId,
        templateName: values.templateName,
        departmentInfo: selectedTemplate.departmentInfo,
        facilities: facilitiesItems,
        templateContent: html,
        isActive: true,
      };
      const result: any = await ordersService.createTemplate(payload);
      console.log("Submit:", result);
      message.success("Template updated successfully.");
    } else {
      let facilitiesItems = values.facilities.map((item: any) => {
        if (item !== "select_all") {
          return { facilityId: item };
        }
      });
      const payload = {
        templateName: values.templateName,
        departmentInfo: selectedTemplate.departmentInfo,
        facilities: facilitiesItems,
        templateContent: html,
        isActive: true,
      };
      const result: any = await ordersService.createTemplate(payload);
      console.log("Submit:", result);
      message.success("Template created successfully.");
    }
    router.push(`/specialityTemplates/templatesDashboard`);
  };

  function handleDepartmentSelection(e: any) {
    if (e) {
      let department: any = departmentsList.find(
        (item: any) => item.departmentId === e
      );
      setSelectedTemplate((prev: any) => ({
        ...prev,
        departmentInfo: {
          departmentId: department?.departmentId || "",
          departmentName: department?.departmentName || "",
        },
      }));
    } else {
      setSelectedTemplate((prev: any) => ({
        ...prev,
        departmentInfo: null,
      }));
    }
  }

  const allIds = useMemo(
    () => facilitiesList.map((item) => item.facilityId),
    [facilitiesList]
  );

  const handleFacilitySelection = (selectedValues: (string | number)[]) => {
    const prevSelected = form.getFieldValue("facilities") || [];
    const checkIfPrevouslySelectAll =
      prevSelected.includes("select_all") && prevSelected.length > 1;
    const hasClickedSelectAll = selectedValues.includes("select_all");
    if (hasClickedSelectAll) {
      if (selectedValues.includes("select_all") && !checkIfPrevouslySelectAll) {
        const isAllSelected = prevSelected.length === allIds.length;
        form.setFieldsValue({ facilities: isAllSelected ? [] : allIds });
      } else {
        if (checkIfPrevouslySelectAll) {
          form.setFieldsValue({ facilities: [] });
          return;
        }
      }
    } else {
      // User selected/deselected individual options
      const filtered = selectedValues.filter((val) => val !== "select_all");
      form.setFieldsValue({ facilities: filtered });
    }
  };

  const renderOptionLabel = (label: string, value: string | number) => {
    const selected = form.getFieldValue("facilities") || [];
    const isAllSelected =
      selected.includes("select_all") && selected.length === allIds.length;

    if (value === "select_all") {
      return (
        <Space>
          <Checkbox
            checked={isAllSelected}
            onClick={(e) => {
              e.stopPropagation(); // Prevent double trigger
            }}
          />
          {label}
        </Space>
      );
    }

    return label; // No checkbox for individual options
  };

  return (
    <div
      className="rounded-md border border-gray-200 shadow-md m-2 flex flex-col"
    >
      {/* Sticky Header */}
      <div className="header border-b border-gray-200 p-4 bg-white sticky top-0 z-10">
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
          <Breadcrumb.Item key={"add"}>
            {mode === "add" ? "Create" : "Edit"} Template
          </Breadcrumb.Item>
        </Breadcrumb>
      </div>

      {/* Scrollable Form */}
      <div className="flex-1 overflow-auto px-4 py-2">
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          className="flex flex-col gap-2"
        >
          <div className="flex flex-wrap gap-4">
            <Form.Item
              label="Department"
              name="department"
              rules={[
                {
                  required: true,
                  message: "Selected Department is not valid.",
                },
              ]}
              className="w-60"
            >
              <Select
                allowClear
                showSearch
                value={selectedTemplate?.departmentInfo?.departmentId || null}
                filterOption={(input, option) =>
                  (option?.label ?? "")
                    .toLowerCase()
                    .includes(input.toLowerCase())
                }
                placeholder="Select Department"
                options={departmentsList.map((dept: any) => ({
                  label: dept.departmentName,
                  value: dept.departmentId,
                }))}
                onChange={(e: any) => handleDepartmentSelection(e)}
              />
            </Form.Item>

            <Form.Item
              label="Template Name"
              name="templateName"
              rules={[
                { required: true, message: "Template name is not valid." },
              ]}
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
                maxTagCount="responsive"
                placeholder="Search and select facilities"
                onChange={handleFacilitySelection}
                value={form.getFieldValue("facilities")}
                options={[
                  {
                    label: renderOptionLabel("Select All", "select_all"),
                    value: "select_all",
                  },
                  ...facilitiesList.map((f) => ({
                    label: renderOptionLabel(f.facilityName, f.facilityId),
                    value: f.facilityId,
                  })),
                ]}
                filterOption={(input, option) =>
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
                {mode === "add" ? "Create" : "Update"} Template
              </Button>
            </Form.Item>
          </div>

          {/* Tiptap Editor */}
          <div className="w-full flex flex-col items-center">
            <label htmlFor="editor" className="text-sm text-gray-500 font-semibold mb-1 block">
              Template Content
            </label>
            <TipTapEditor id="editor" mode={"edit"} ref={editorRef} />
          </div>
        </Form>
      </div>
    </div>
  );
};

export default AddTemplateComponent;
