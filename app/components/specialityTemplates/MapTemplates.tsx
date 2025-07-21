import { useEffect, useState } from "react";
import Link from "next/link";
import { Breadcrumb, Button, Form, Select, TableProps, } from "antd";

import DataTable from "../../common/DataTable/DataTableComponent";
import ratecardService from "../../services/ratecards.service";
import ordersService from "../../services/orders.service";
import iamService from "../../services/iam.service";
import { useAppSelector } from "../../redux/hooks";
import { PREFERENCE_TYPES } from "../../constants";
import { RootState } from "../../redux/store";

import "antd/dist/antd.css";

const { Option } = Select;
export const MapTemplates = () => {
  // state variables
  const getScopes = useAppSelector((state: RootState) => state.preferences);
  // component variables
  const [form] = Form.useForm();
  const [selectedMapping, setSelectedMapping] = useState<any>({
    departmentInfo: null,
    testName: null,
    templateIds: [],
  });
  const [testsList, setTestsList] = useState<any[]>([]);
  const [templatesList, setTemplatesList] = useState<any[]>([]);
  const [rateCards, setRateCards] = useState<any[]>([]);
  const [departmentsList, setDepartmentsList] = useState<any[]>([]);
  const [disableOptions, setDisableOptions] = useState<any>({
    disableTests: true,
    disableTemplates: true,
  });

  const columns: TableProps<any>["columns"] = [
    { key: "key", title: "S.No", dataIndex: "key", width: 50 },
    { key: "departmentInfo", title: "Department", dataIndex: "departmentInfo", render: (text: any) => text?.departmentName || "-" },
    { key: "testName", title: "Test Name", dataIndex: "testName", render: (text: any) => text || "-" },
    { key: "templateIds", title: "Templates", dataIndex: "templateIds", render: (text: any) => text?.length > 0 ? text.join(", ") : "-" },
    { key: "action", title: "Action", dataIndex: "action", render: () => (
      <Button
        type="primary"
        className="rounded-md text-white font-semibold bg-red-600 border-red-600"
        onClick={() => {
          // Handle delete action here
        }}
      >
        Delete
        </Button>)
    }
  ]

  // side effects
  useEffect(() => {
    if (getScopes) {
      getDepartmentsLists();
    }
  }, [getScopes]);

  async function getDepartmentsLists() {
    let ratecardscopes = getScopes.find(
      (item: any) => item.preferenceType === PREFERENCE_TYPES.RATE_CARDS
    );
    setRateCards(ratecardscopes?.preferenceInfo?.rateCards);
    const response: any = await iamService.getDepartmentsList();
    let departments: any[] = response?.data?.departments || [];
    departments = departments.sort((a, b) =>
      a.departmentName.localeCompare(b.departmentName)
    );
    setDepartmentsList(departments);
  }

  async function handleDepartmentSelection(val: any) {
    if (val) {
      setDisableOptions((prev: any) => ({ ...prev, disableTests: false }));
      let ratecards = rateCards.map((item: any) => item.rateCardId);
      setSelectedMapping((prev: any) => ({
        ...prev, departmentInfo: departmentsList.find((dept: any) => dept.departmentId === val),
        testName: null, templateIds: []
      }));
      let testsResponse: any = await ratecardService.rateCardSkusByDeptId(
        ratecards.join(","),
        val
      );
      let testList: any[] = [];
      testsResponse?.data?.rateCards.forEach((item: any) => {
        item.skus.forEach((child: any) => {
          testList.push({
            ...child,
            ratecardId: item.rateCardId,
            ratecardName: item.rateCardName,
          });
        });
      });
      setTestsList(testList);
    } else {
      setSelectedMapping((prev: any) => ({
        ...prev, departmentInfo: null, testName: null, templateIds: []
      }));
      setTemplatesList([]);
      setTestsList([]);
      setDisableOptions((prev: any) => ({
        ...prev,
        disableTests: true,
        disableTemplates: true,
      }));
    }
    form.setFieldsValue({ testName: null, templates: [] });
  }

  async function handleTestSelection(val: any) {
    setSelectedMapping((prev: any) => ({
      ...prev, testName: val
    }));
    if (val) {
      const tempRes: any = await ordersService.getTemplateByDeptId(selectedMapping?.departmentInfo?.departmentId);
      let response: any = tempRes?.data?.templates?.templates || [];
      setTemplatesList(response);
      setDisableOptions((prev: any) => ({ ...prev, disableTemplates: false }));
    } else {
      setDisableOptions((prev: any) => ({ ...prev, disableTemplates: true }));
    }
    form.setFieldsValue({ templates: [] });
  };

  function handleSubmit() {}

  const renderOptionLabel = (option: any) => {
    return (
      <div className="flex flex-col gap-1 items-start">
        <span className="font-semibold text-sm">{option.skuName}</span>
        <span className="font-normal italic text-xs">
          {option.ratecardName}
        </span>
      </div>
    );
  };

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
                filterOption={(input: any, option: any) =>
                  (option?.label ?? "")
                    .toLowerCase()
                    .includes(input.toLowerCase())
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
                disabled={disableOptions.disableTests}
                value={selectedMapping.testName}
                placeholder="Search and Select Test Name"
                optionLabelProp="label"
                onChange={(e: any) => handleTestSelection(e)}
              >
                {testsList.map((option: any) => (
                  <Option
                    key={`${option.skuId}-${option.ratecardId}`}
                    value={`${option.skuId}-${option.ratecardId}`}
                    label={option.skuName} 
                  >
                    {renderOptionLabel(option)} 
                  </Option>
                ))}
              </Select>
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
                value={form.getFieldValue("templates")}
                filterOption={(input: any, option: any) =>
                  (option?.label ?? "")
                    .toString()
                    .toLowerCase()
                    .includes(input.toLowerCase())
                }
              >
                {templatesList.map((option: any) => (
                  <Option
                    key={`${option.templateId}`}
                    value={`${option.templateId}`}
                    label={option.templateName} 
                  >
                    {option.templateName}
                  </Option>
                ))}
              </Select>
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
              Mapped Templates List
            </label>
            <div></div>
            {/* <DataTable loading={false} rowKey={"templateId"} dataSource={[]} columns={columns} emptyText="No Mapped Templates Found" scrollY={500} /> */}
          </div>
        </Form>
      </div>
    </div>
  );
};
