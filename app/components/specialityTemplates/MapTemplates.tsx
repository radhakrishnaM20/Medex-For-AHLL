import { useEffect, useReducer, useState } from "react";
import Link from "next/link";
import {
  Breadcrumb,
  Button,
  message,
  Modal,
  Select,
  TableColumnsType,
  Tag,
  Tooltip,
} from "antd";
import { CloseCircleOutlined } from "@ant-design/icons";
import { TrashIcon } from "@heroicons/react/outline";

import DataTable from "../../common/DataTable/DataTableComponent";
import ratecardService from "../../services/ratecards.service";
import ordersService from "../../services/orders.service";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";

import "antd/dist/antd.css";

const templateState = {
  testsInfo: [],
};

const TemplateSelectionReducer = (state: any, action: any) => {
  switch (action.type) {
    case "testsInfo":
      return { ...state, testsInfo: action.payload };
    default:
      return { ...state, testsInfo: [] };
  }
};

const MapTemplates = () => {
  // redux states
  const loggedInUserInfo = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  // component states
  const [deparmentsList, setDepartmentsList] = useState<any[]>([]);
  const [templatesState, TemplatesDispatch] = useReducer(
    TemplateSelectionReducer,
    templateState
  );
  const [rateCards, setRateCards] = useState<any[]>([]);
  const [testsList, setTestsList] = useState<any[]>([]);
  const [activeTemplates, setActiveTemplates] = useState<any[]>([]);
  const [selectedTemplates, setSelectedTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedMapping, setSelectedMapping] = useState<any>({
    departmentId: null,
    departmentName: null,
    testId: null,
    testName: null,
  });
  const [deleteMap, setDeleteMap] = useState<any>({ open: false, record: null });

  // Fetch departments and rate cards
  useEffect(() => {
    (async () => {
      let depList: any = await iamService.getDepartmentsList();
      let prefList: any = await iamService.getPreferenceByPreferenceType(
        PREFERENCE_TYPES.RATE_CARDS
      );
      let rateCardIds: any = [];
      prefList?.preferenceInfo?.rateCards?.forEach((card: any) => {
        rateCardIds.push(card?.rateCardId);
      });
      setRateCards(rateCardIds);
      setDepartmentsList(depList?.data?.departments.reverse() || []);
    })();
  }, []);

  async function handleDepartmentChange(value: string, option: any) {
    setSelectedMapping((prev: any) => ({
      ...prev,
      departmentId: value,
      departmentName: option?.children,
      testId: null,
      testName: null,
      templateId: null,
      templateName: null,
    }));
    if (value) {
      let testsResponse: any = await ratecardService.rateCardSkusByDeptId(
        rateCards,
        value
      );
      const filteredSkus: any[] = [];
      testsResponse?.data?.rateCards?.forEach((ratecard: any) => {
        ratecard?.skus?.forEach((objSkus: any) => {
          if (!filteredSkus?.some((value) => value.skuId === objSkus?.skuId)) {
            filteredSkus.push({ ...objSkus });
          }
        });
      });
      setTestsList(filteredSkus);
    } else {
      setTestsList([]);
    }
  }

  async function handleTestChange(value: string, option: any) {
    setSelectedMapping((prev: any) => ({
      ...prev,
      testId: value,
      testName: option?.children,
      templateId: null,
      templateName: null,
    }));

    if (!value) {
      setActiveTemplates([]);
      setSelectedTemplates([]);
      return;
    }

    try {
      // Fetch template IDs for test
      const tempList: any = await ordersService.getMapTemplateForTest(
        value,
        selectedMapping?.departmentId
      );
      const allTempList: any = await ordersService.getTemplatesForFacility(
        selectedMapping?.departmentId
      );
      const templateIds = tempList?.data?.templateAssign?.templateIds || [];
      const templates = allTempList?.data?.templates || [];
      const payload: any = {
        testId: value,
        testName: option?.children,
        departmentId: selectedMapping?.departmentId,
        departmentName: selectedMapping?.departmentName,
        templatesList: templates as any[],
        templateIds: templateIds,
        defaultTemplateIds: templateIds,
      };
      let checkTestExists = templatesState.testsInfo.find(
        (test: any) => test.testId === value
      );
      let selectOptions = templates?.map((temp: any) => ({
        key: temp?.templateId,
        label: temp?.templateName,
        value: temp?.templateId,
      }));
      setActiveTemplates(selectOptions);
      const filteredTemplates = templates?.filter((temp: any) =>
        templateIds?.includes(temp?.templateId)
      );
      setSelectedTemplates(
        filteredTemplates.map((temp: any) => temp?.templateId) || []
      );
      if (checkTestExists) {
        let updatedTestsInfo = templatesState.testsInfo.map((test: any) => {
          if (test.testId === value) {
            return payload;
          }
          return test;
        });
        TemplatesDispatch({ type: "testsInfo", payload: updatedTestsInfo });
      } else {
        TemplatesDispatch({
          type: "testsInfo",
          payload: [...templatesState.testsInfo, payload],
        });
      }
    } catch (error) {
      console.error("Error while fetching templates:", error);
    }
  }

  function handleRemoveTemplate(templateId: string) {
    let updatedTestsInfo = templatesState.testsInfo.map((test: any) => {
      if (test.testId === selectedMapping?.testId) {
        const updatedTemplateIds = test.templateIds.filter(
          (id: string) => id !== templateId
        );
        return { ...test, templateIds: updatedTemplateIds };
      }
      return test;
    });
    TemplatesDispatch({ type: "testsInfo", payload: updatedTestsInfo });
    setSelectedTemplates((prev) => prev.filter((id) => id !== templateId));
  }

  const columns: TableColumnsType<any> = [
    {
      key: "key",
      title: "S.No",
      dataIndex: "key",
      render(value, record, index) {
        return <div className="w-8">{index + 1}</div>;
      },
    },
    {
      key: "departmentName",
      title: "Department Name",
      dataIndex: "departmentName",
      render(value, record, index) {
        return <div className="min-w-36">{value}</div>;
      },
    },
    {
      key: "testName",
      title: "Test Name",
      dataIndex: "testName",
      render(value, record, index) {
        return <div className="min-w-36">{value}</div>;
      },
    },
    {
      key: "templateName",
      title: "Template Name",
      dataIndex: "templateName",
      render(value, record, index) {
        const filteredTemplates = record?.templatesList?.filter((temp: any) =>
          record?.templateIds?.includes(temp?.templateId)
        );

        return (
          <div className="w-48 flex flex-wrap gap-1">
            {filteredTemplates.length > 0 ? filteredTemplates?.map((temp: any) => (
              <Tag
                key={temp?.templateId}
                color="blue"
                closable
                className="rounded-md text-md font-semibold py-1 flex items-center gap-4"
                closeIcon={
                  <Tooltip title="Remove">
                    <CloseCircleOutlined
                      style={{
                        color: "red",
                        fontSize: "18px",
                        display: "flex",
                      }}
                    />
                  </Tooltip>
                }
                onClose={(e: any) => {
                  e.preventDefault(); // prevents auto-removal
                  handleRemoveTemplate(temp?.templateId);
                }}
              >
                {temp?.templateName}
              </Tag>
            )) : "--"}
          </div>
        );
      },
    },
    {
      key: "actions",
      title: "Actions",
      align: "center",
      dataIndex: "actions",
      render(value, record, index) {
        return (
          <div className="w-full flex justify-center items-center">
            <Tooltip title="Remove Mapping">
              <Button
                icon={<TrashIcon width={20} height={20} />}
                type="text"
                className="p-0 m-0 flex items-center justify-center text-red-500"
                onClick={() => setDeleteMap({ open: true, record })}
              ></Button>
            </Tooltip>
          </div>
        );
      },
    },
  ];

  function handleSelectionTemplate(value: any) {
    setSelectedTemplates(value);
    let updatedTestsInfo = templatesState.testsInfo.map((test: any) => {
      if (test.testId === selectedMapping?.testId) {
        // merge old + new and deduplicate
        const uniqueTemplateIds = Array.from(
          new Set([...test.defaultTemplateIds, ...value])
        );
        return { ...test, templateIds: uniqueTemplateIds };
      }
      return test;
    });
    TemplatesDispatch({ type: "testsInfo", payload: updatedTestsInfo });
  }

  async function SubmitMapping() {
    if (templatesState.testsInfo.length === 0) {
      message.error("No mappings to submit", 2);
      return;
    } else {
      setLoading(true);
      let successCount = 0;
      let failureCount = 0;
      let failureMessages: string[] = [];
      for (const testTemplate of templatesState.testsInfo) {
        let templateIds: any = testTemplate?.templateIds || [];
        let payload: any = {
          testId: testTemplate?.testId,
          testName: testTemplate?.testName,
          departmentInfo: {
            departmentId: testTemplate?.departmentId,
            departmentName: testTemplate?.departmentName,
          },
          templateIds: templateIds,
        };
        const result: any = await ordersService.assignTemplatesToTest(payload);
        if (result?.data?.status === "Success") {
          successCount++;
        } else {
          failureCount++;
          failureMessages.push(
            `Failed to map templates for test ${testTemplate?.testName}`
          );
        }
      }
      setLoading(false);
      message.success(
        `Mapping completed. Success: ${successCount}, Failures: ${failureCount}`
      );
      if (failureMessages.length > 0) {
        failureMessages.forEach((msg) => message.error(msg));
      }
      // Reset state after submission
      TemplatesDispatch({ type: "testsInfo", payload: [] });
      setSelectedMapping({
        departmentId: null,
        departmentName: null,
        testId: null,
        testName: null,
      });
      setTestsList([]);
      setActiveTemplates([]);
      setSelectedTemplates([]);
    }
  }

  function handleMappingRemove() {
    if (deleteMap?.record) {
      let updatedTestsInfo = templatesState.testsInfo.filter(
        (test: any) => test.testId !== deleteMap?.record?.testId
      );
      TemplatesDispatch({ type: "testsInfo", payload: updatedTestsInfo });
      // If the deleted mapping is currently selected, reset selection
      if (selectedMapping?.testId === deleteMap?.record?.testId) {
        setSelectedMapping({
          departmentId: null,
          departmentName: null,
          testId: null,
          testName: null,
        });
        setTestsList([]);
        setActiveTemplates([]);
        setSelectedTemplates([]);
      }
      message.success("Mapping removed from the list");
      setDeleteMap({ open: false, record: null });
    }
  }

  return (
    <>
      <div className="flex flex-col h-full">
        <div className="py-3 px-2 border-1 bg-blue-50 flex items-center justify-between">
          <Breadcrumb className="font-semibold">
            <Breadcrumb.Item key={"home"}>
              <Link href={"/home"}>Home</Link>
            </Breadcrumb.Item>
            <Breadcrumb.Item key={"specialityTemplates"}>
              <Link href={`/specialityTemplates/templatesDashboard`}>
                Templates Dashboard
              </Link>
            </Breadcrumb.Item>
            <Breadcrumb.Item key={"add"}>Map Templates</Breadcrumb.Item>
          </Breadcrumb>
          <Button
            onClick={() => SubmitMapping()}
            className="rounded-md bg-blue-500 text-white border-blue-500 font-semibold"
          >
            Map Templates
          </Button>
        </div>
        <div className="content border-x p-2">
          <div className="flex gap-4 mb-4 items-center">
            {/* Department Select */}
            <div className="flex flex-col gap-1">
              <label htmlFor="department">Select Department</label>
              <Select
                id="department"
                showSearch
                className="w-60"
                allowClear
                filterOption={(input, option: any) =>
                  (option?.children ?? "")
                    .toLowerCase()
                    .includes(input.toLowerCase())
                }
                value={selectedMapping.departmentId}
                onChange={(value, option: any) =>
                  handleDepartmentChange(value, option)
                }
                placeholder="Select Department"
              >
                {deparmentsList?.map((dept) => (
                  <Select.Option
                    key={dept?.departmentId}
                    value={dept?.departmentId}
                  >
                    {dept?.departmentName}
                  </Select.Option>
                ))}
              </Select>
            </div>

            {/* Test Select */}
            <div className="flex flex-col gap-1">
              <label htmlFor="test">Select Test</label>
              <Select
                id="test"
                showSearch
                allowClear
                className="w-60"
                disabled={!selectedMapping.departmentId}
                filterOption={(input, option: any) =>
                  (option?.children ?? "")
                    .toLowerCase()
                    .includes(input.toLowerCase())
                }
                value={selectedMapping.testId}
                onChange={(value, option: any) => handleTestChange(value, option)}
                placeholder="Select Test"
              >
                {testsList.map((test: any) => (
                  <Select.Option key={test?.skuId} value={test?.skuId}>
                    {test?.skuName}
                  </Select.Option>
                ))}
              </Select>
            </div>

            {/* Template Select */}
            <div className="flex flex-col gap-1">
              <label htmlFor="templates">Select Templates</label>
              <Select
                id="templates"
                className="w-60"
                maxTagCount="responsive"
                mode="multiple"
                disabled={!selectedMapping.testId}
                value={selectedTemplates}
                options={activeTemplates}
                onChange={(value: any) => handleSelectionTemplate(value)}
                filterOption={(input, option: any) =>
                  (option?.label ?? "")
                    .toLowerCase()
                    .includes(input.toLowerCase())
                }
                placeholder="Select Templates"
              ></Select>
            </div>
          </div>
          <div>
            {/* Mapped templates display can be added here */}
            <DataTable
              columns={columns}
              dataSource={templatesState?.testsInfo || []}
              loading={false}
              rowKey={(item: any) => item.testId}
              scrollY={600}
              emptyText="No Mapping(s) Found"
            />
          </div>
        </div>
      </div>
      <Modal open={deleteMap?.open} onCancel={() => setDeleteMap({ open: false, record: null })} title="Delete Mapping" onOk={() => handleMappingRemove()} okText="Delete" okButtonProps={{ danger: true }}>
        <div className="p-2">
          Are you sure you want to delete the mapping for test "<strong>{deleteMap?.record?.testName}</strong>" in department "<strong>{deleteMap?.record?.departmentName}</strong>"?
        </div>
      </Modal>
    </>
  );
};

export default MapTemplates;
