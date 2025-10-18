import { useEffect, useReducer, useState } from "react";
import Link from "next/link";
import {
  Breadcrumb,
  Button,
  DatePicker,
  Input,
  message,
  Modal,
  Pagination,
  PaginationProps,
  Select,
  TableColumnsType,
  Tag,
  Tooltip,
} from "antd";
import { SearchIcon, TrashIcon, XIcon } from "@heroicons/react/outline";
import moment from "moment";
import { CloseCircleOutlined } from "@ant-design/icons";

import {
  disableFutureDates,
  formatUnixToDDMMYYYY,
  getDirtyValues,
} from "../../utilities/commons";
import DataTable from "../../common/DataTable/DataTableComponent";
import ordersService from "../../services/orders.service";
import iamService from "../../services/iam.service";
import { useAppSelector } from "../../redux/hooks";
import useDebounce from "../../hooks/useDebounce";
import { RootState } from "../../redux/store";

import "antd/dist/antd.css";

const filters = {
  dateRange: [moment().startOf("day"), moment().endOf("day")],
  inputSearch: "",
  orderType: null,
};

const selectOptions: any[] = [];

const FilterModeForDataReducer = (state: any, action: any) => {
  switch (action.type) {
    case "inputSearch":
      return { ...state, inputSearch: action.value };
    case "dateRange":
      return { ...state, dateRange: action.value };
    case "selectType":
      return { ...state, selectType: action.value };
    default:
      return { ...state, ...filters };
  }
};

type PaginationData = {
  currentPage: number;
  pageSize: number;
  totalItems: number;
};

const paginationData: PaginationData = {
  currentPage: 1,
  pageSize: 10,
  totalItems: 10,
};

const paginationReducerFn = (state: any, action: any) => {
  switch (action.type) {
    case "currentPage":
      return { ...state, currentPage: action.value };
    case "pageSize":
      return { ...state, pageSize: action.value };
    case "totalItems":
      return { ...state, totalItems: action.value };
    default:
      return { ...state, currentPage: 1, pageSize: 10, totalItems: 0 };
  }
};

const { Option } = Select;
const { RangePicker } = DatePicker;

const ViewMappedTemplates = () => {
  // state variables
  const getScopes = useAppSelector((state: RootState) => state.preferences);
  const loggedInUserInfo = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  // component variables
  const [loading, setLoading] = useState<boolean>(true);
  const [deleteMapping, setDeleteMapping] = useState<any>({
    open: false,
    record: null,
    view: "one",
  });
  const [tableData, setTableData] = useState<any[]>([]);
  const [datePanel, setDatePanel] = useState<boolean>(false);
  const [filterState, filterDispatch] = useReducer(
    FilterModeForDataReducer,
    filters
  );
  const [paginationState, paginationDispatch] = useReducer(
    paginationReducerFn,
    paginationData
  );

  // side effects
  useEffect(() => {
    if (getScopes) {
      getDepartmentsLists();
      debouncedFetchProducts({
        from: moment(filters.dateRange[0]).startOf("day").unix(),
        to: moment(filters.dateRange[1]).endOf("day").unix(),
        limit: 10,
        skip: 0,
      });
    }
  }, [getScopes]);

  async function getDepartmentsLists() {
    const response: any = await iamService.getDepartmentsList();
    let departments: any[] = response?.data?.departments || [];
    departments = departments.sort((a, b) =>
      a.departmentName.localeCompare(b.departmentName)
    );
    selectOptions.push(
      ...departments.map((item) => ({
        label: item.departmentName,
        value: item.departmentId,
      }))
    );
  }

  async function fetchProducts(payload: any): Promise<void> {
    const result: any = await ordersService.getAllTestsTemplates(payload);
    const list = convertResponseToTableObj(result?.templateAssign?.list || []);
    paginationDispatch({
      type: "totalItems",
      value: result?.templateAssign?.count || 0,
    });
    setLoading(false);
    setTableData([...list]);
  }

  const debouncedFetchProducts = useDebounce<any>(fetchProducts, 300);

  const columns: TableColumnsType<any> = [
    {
      key: "key",
      title: "S.No",
      dataIndex: "key",
      width: 100,
      align: "center",
      fixed: "left",
      render(value, record, index) {
        return (
          <div className="w-12">
            {paginationState.pageSize * (paginationState.currentPage - 1) +
              index +
              1}
          </div>
        );
      },
    },
    {
      key: "testName",
      title: "Test Name",
      dataIndex: "testName",
      width: 260,
      render(value, record, index) {
        return <div className="w-60">{value}</div>;
      },
    },
    {
      key: "templates",
      title: "Templates Count(All)",
      dataIndex: "templates",
      align: "center",
      width: 180,
      render(value, record, index) {
        return (
          <Button type="text" className="w-max">
            {value.length || 0}
          </Button>
        );
      },
    },
    {
      key: "templatesList",
      title: "Templates Count(Facility Level)",
      dataIndex: "templatesList",
      align: "center",
      width: 240,
      render(value, record, index) {
        return (
          <Button
            type="text"
            className="w-max"
            onClick={() =>
              setDeleteMapping({
                open: true,
                record: { ...record, deleteSelection: [] },
                type: "one",
              })
            }
          >
            {value.length || 0}
          </Button>
        );
      },
    },
    {
      key: "departmentInfo",
      title: "Department",
      dataIndex: "departmentInfo",
      width: 200,
      render(value, record, index) {
        return <div className="w-48">{value.departmentName || "--"}</div>;
      },
    },
    {
      key: "createdAt",
      title: "Created At",
      dataIndex: "createdAt",
      width: 120,
      render(value, record, index) {
        return <div>{value ? formatUnixToDDMMYYYY(value) : "--"}</div>;
      },
    },
    {
      key: "updatedAt",
      title: "Updated At",
      dataIndex: "updatedAt",
      width: 120,
      render(value, record, index) {
        return <div>{value ? formatUnixToDDMMYYYY(value) : "--"}</div>;
      },
    },
    {
      key: "testId",
      title: "Actions",
      align: "center",
      dataIndex: "testId",
      render(value, record, index) {
        return (
          <div className="w-20 flex justify-center gap-2">
            <Tooltip title="Delete Mapping">
              <Button
                onClick={() =>
                  setDeleteMapping({ open: true, record, view: "all" })
                }
                type="text"
                className="text-red-500 flex items-center justify-center"
                icon={<TrashIcon width={24} height={24} />}
              ></Button>
            </Tooltip>
          </div>
        );
      },
    },
  ];

  function convertResponseToTableObj(data: any[]): any[] {
    let list: any[] = [];
    data.forEach((item: any, index: number) => {
      let obj = {
        key:
          paginationState.pageSize * paginationState.currentPage + (index + 1),
        testId: item?.testId,
        testName: item?.testName || "--",
        departmentInfo: item?.departmentInfo || "--",
        templates: item?.templateIds || [],
        templatesList: item?.templatesList.filter((item: any) => item !== null),
        createdAt: item?.metaInfo?.createdAt || null,
        updatedAt: item?.metaInfo?.updatedAt || null,
      };
      list.push(obj);
    });
    return list;
  }

  function searchFilter() {
    const { dateRange, selectType, inputSearch } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: paginationState.pageSize,
        skip: paginationState.currentPage - 1,
        from: dateRange ? moment(dateRange[0]).startOf("day").unix() : null,
        to: dateRange ? moment(dateRange[1]).endOf("day").unix() : null,
        departmentId: selectType,
        search: inputSearch,
      };
    } else {
      payload = {
        from: moment(filters.dateRange[0]).startOf("day").unix(),
        to: moment(filters.dateRange[1]).endOf("day").unix(),
        limit: paginationState.pageSize,
        skip: paginationState.currentPage - 1,
      };
    }
    setLoading(true);
    debouncedFetchProducts(payload);
  }

  function clearFilters() {
    filterDispatch({});
    paginationDispatch({});
    setLoading(true);
    debouncedFetchProducts({
      from: moment(filters.dateRange[0]).startOf("day").unix(),
      to: moment(filters.dateRange[1]).endOf("day").unix(),
    });
  }

  const title = () => (
    <div className="flex md:flex-row sm:flex-col gap-2 bg-white flex-col md:justify-between md:items-center w-full">
      <div
        id="billingHeader"
        className="flex md:flex-row sm:flex-col flex-col items-center gap-2"
      >
        <div className="flex flex-col gap-1">
          <label
            htmlFor="rangePicker"
            className="text-xs text-semibold text-gray-900"
          >
            Filter by Date
          </label>
          <RangePicker
            id="rangePicker"
            className="rounded-md hover:border-blue-500 w-60"
            disabledDate={disableFutureDates}
            ranges={{
              Today: [
                moment().startOf("day").set({ hour: 0, minute: 0, second: 0 }),
                moment().endOf("day").set({ hour: 23, minute: 59, second: 59 }),
              ],
              "Last Week": [
                moment()
                  .subtract(6, "days")
                  .startOf("day")
                  .set({ hour: 0, minute: 0, second: 0 }),
                moment().endOf("day").set({ hour: 23, minute: 59, second: 59 }),
              ],
              "This Month": [
                moment()
                  .startOf("month")
                  .set({ hour: 0, minute: 0, second: 0 }),
                moment()
                  .endOf("month")
                  .set({ hour: 23, minute: 59, second: 59 }),
              ],
            }}
            format={"DD/MM/YYYY"}
            placeholder={["Start Date", "End Date"]}
            open={datePanel}
            value={filterState.dateRange}
            onChange={(e: any) =>
              filterDispatch({ type: "dateRange", value: e })
            }
            onOpenChange={(e: any) => setDatePanel(true)}
            renderExtraFooter={() => {
              return (
                <>
                  <Button
                    type="primary"
                    size={"small"}
                    className="float-right mt-2"
                    onClick={(e: any) => setDatePanel(false)}
                  >
                    Ok
                  </Button>
                  <Button
                    type="default"
                    size={"small"}
                    className="float-right mt-2 mr-2"
                    onClick={(e: any) => {
                      setDatePanel(false);
                    }}
                  >
                    Cancel
                  </Button>
                </>
              );
            }}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label
            htmlFor="orderStatus"
            className="text-xs text-semibold text-gray-900"
          >
            Filter by Department
          </label>
          <Select
            id="orderStatus"
            size="middle"
            value={filterState.selectType}
            allowClear
            popupClassName="overflow-x-auto"
            placeholder="Select Department"
            onChange={(e: any) =>
              filterDispatch({
                type: "selectType",
                value: e === undefined ? null : e,
              })
            }
            onSelect={(e) => filterDispatch({ type: "selectType", value: e })}
            style={{ width: "200px" }}
            className="rounded-md shadow-sm text-sm"
          >
            {selectOptions.map((item) => (
              <Option
                label={item.label}
                value={item.value}
                key={item.label}
                className="flex items-center"
              >
                <Tooltip title={item.label}>
                  <div className="flex items-center w-max">
                    <span>{item.label}</span>
                  </div>
                </Tooltip>
              </Option>
            ))}
          </Select>
        </div>
        <div className="flex flex-col gap-1">
          <label
            id="searchInput"
            className="text-xs text-semibold text-gray-900"
          >
            Search by Test Name
          </label>
          <Input
            placeholder="Search by Test Name"
            value={filterState.inputSearch}
            id="searchInput"
            className="lg:w-80 rounded-md h-8 mb-0 border-gray-200"
            onChange={(e) => {
              filterDispatch({ type: "inputSearch", value: e.target.value });
              if (e.target.value === "") {
                setTimeout(() => searchFilter(), 500);
              }
            }}
            onPressEnter={() => searchFilter()}
            style={{ marginBottom: 16 }}
          />
        </div>

        <Tooltip title="Search" placement="bottom">
          <Button
            onClick={() => searchFilter()}
            className="flex justify-center items-center rounded-md mt-4"
            icon={<SearchIcon width={20} height={20} />}
          ></Button>
        </Tooltip>
        {getDirtyValues(filters, filterState) && (
          <Button
            onClick={() => clearFilters()}
            className="flex justify-center items-center rounded-md mt-4"
            icon={<XIcon width={20} height={20} />}
          ></Button>
        )}
      </div>
    </div>
  );

  const showTotal: PaginationProps["showTotal"] = (total: number) =>
    `Total ${total} items`;

  function handleChange(page: any, pageSize: any): any {
    const { dateRange, inputSearch, selectType } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: pageSize,
        skip: page - 1,
        from: dateRange ? moment(dateRange[0]).startOf("day").unix() : null,
        to: dateRange ? moment(dateRange[1]).endOf("day").unix() : null,
        search: inputSearch,
        departmentId: selectType,
      };
    } else {
      payload = {
        from: moment(filters.dateRange[0]).startOf("day").unix(),
        to: moment(filters.dateRange[1]).endOf("day").unix(),
        skip: page - 1,
        limit: pageSize,
      };
    }
    setLoading(true);
    debouncedFetchProducts(payload);
    paginationDispatch({ type: "currentPage", value: page });
    paginationDispatch({ type: "pageSize", value: pageSize });
  }

  function footer() {
    return (
      <div className="bg-gray-200 p-2">
        <Pagination
          current={paginationState.currentPage}
          pageSize={paginationState.pageSize}
          total={paginationState.totalItems}
          className="flex justify-center"
          responsive={true}
          showTotal={showTotal}
          onChange={handleChange}
          showLessItems={true}
          showSizeChanger
        />
      </div>
    );
  }

  async function handleDeleteMapping() {
    let activeRecord: any = { ...deleteMapping?.record };
    if (deleteMapping?.view === "one") {
      if (
        !activeRecord?.deleteSelection ||
        activeRecord?.deleteSelection?.length === 0
      ) {
        message.error("No Templates marked for deletion.", 2);
        return;
      } else {
        setLoading(true);
        let updatedList: any = activeRecord?.templates.filter(
          (item: any) =>
            !activeRecord?.deleteSelection?.some(
              (child: any) => child.templateId === item
            )
        );
        let payload: any = {
          testId: activeRecord?.testId,
          testName: activeRecord?.testName,
          departmentInfo: {
            ...activeRecord?.departmentInfo,
          },
          templateIds: updatedList,
        };
        const result: any = await ordersService.assignTemplatesToTest(payload);
        if (result?.data?.status === "Success") {
          message.success("Mapping deleted successfully.", 2);
        } else {
          message.error("Error while deleting mapped templated.", 2);
        }
        setDeleteMapping({ open: false, record: null, view: "one" });
        debouncedFetchProducts({
          from: moment(filters.dateRange[0]).startOf("day").unix(),
          to: moment(filters.dateRange[1]).endOf("day").unix(),
          limit: 10,
          skip: 0,
        });
        setLoading(false);
      }
    } else {
      if (activeRecord.templatesList.length === 0) {
        message.error("No templates available for deletion.", 2);
      } else {
        let updatedList: any = activeRecord?.templates.filter(
          (item: any) =>
            !activeRecord?.templatesList?.some(
              (child: any) => child.templateId === item
            )
        );
        let payload: any = {
          testId: activeRecord?.testId,
          testName: activeRecord?.testName,
          departmentInfo: {
            ...activeRecord?.departmentInfo,
          },
          templateIds: updatedList,
        };
        const result: any = await ordersService.assignTemplatesToTest(payload);
        if (result?.data?.status === "Success") {
          message.success("Mapping deleted successfully.", 2);
        } else {
          message.error("Error while deleting mapped templated.", 2);
        }
        setDeleteMapping({ open: false, record: null, view: "one" });
        debouncedFetchProducts({
          from: moment(filters.dateRange[0]).startOf("day").unix(),
          to: moment(filters.dateRange[1]).endOf("day").unix(),
          limit: 10,
          skip: 0,
        });
        setLoading(false);
      }
    }
  }

  function handleRemoveTemplate(template: any) {
    let updatedList: any = deleteMapping?.record?.templatesList.filter(
      (item: any) => item !== null && item.templateId !== template.templateId
    );
    let change = {
      ...deleteMapping.record,
      templatesList: [...updatedList],
      deleteSelection: [
        ...(deleteMapping.record?.deleteSelection || []),
        template,
      ],
    };
    setDeleteMapping((prev: any) => ({ ...prev, record: change }));
  }

  function handleReverseTemplate(template: any) {
    let updatedList: any = deleteMapping?.record?.deleteSelection.filter(
      (item: any) => item !== null && item.templateId !== template.templateId
    );
    let change = {
      ...deleteMapping.record,
      deleteSelection: [...updatedList],
      templatesList: [...(deleteMapping.record?.templatesList || []), template],
    };
    setDeleteMapping((prev: any) => ({ ...prev, record: change }));
  }

  useEffect(() => {}, [deleteMapping]);

  return (
    <>
      <div className="">
        <div className="bg-blue-50 shadow-md border-x border-t px-2 py-4">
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
            <Breadcrumb.Item key={"add"}>View Mapped Templates</Breadcrumb.Item>
          </Breadcrumb>
        </div>
        <div className="flex-1 overflow-auto p-2">
          <DataTable
            title={title}
            footer={null}
            rowKey={"templateId"}
            loading={loading}
            dataSource={tableData}
            columns={columns}
            scrollY={window.innerHeight - 360}
            styles={{ height: "calc(100vh - 200px)" }}
            className="rounded-md h-inherit border-none"
            emptyText="No Mapped Templates Found"
          />
          {footer()}
        </div>
      </div>
      <Modal
        open={deleteMapping.open}
        onCancel={() =>
          setDeleteMapping({ open: false, record: null, view: "one" })
        }
        title="Delete Template Mapping"
        okText="Delete"
        onOk={() => handleDeleteMapping()}
        okButtonProps={{ danger: true }}
      >
        {deleteMapping?.view === "all" ? (
          <div className="flex flex-col gap-2">
            <span>
              Are you sure you want to delete the "
              <strong>
                {loggedInUserInfo?.decodedTokenInfo?.facility?.facilityName}
              </strong>
              " facility template mapping for test "
              <strong>{deleteMapping?.record?.testName}</strong>" in department
              "
              <strong>
                {deleteMapping?.record?.departmentInfo.departmentName}
              </strong>
              "?
            </span>
            <span>This Action cannot be undone.</span>
          </div>
        ) : (
          <div className="flex flex-col flex-wrap gap-1">
            <div className="flex flex-col gap-1">
              <label className="font-semibold">Available Templates:</label>
              <div className="flex flex-wrap gap-2">
                {deleteMapping?.record?.templatesList?.length > 0 ? (
                  deleteMapping?.record?.templatesList?.map(
                    (temp: any) =>
                      temp !== null && (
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
                            handleRemoveTemplate(temp);
                          }}
                        >
                          {temp?.templateName}
                        </Tag>
                      )
                  )
                ) : (
                  <>No Templates available to delete.</>
                )}
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-semibold">
                Templates marked for Deletion:
              </label>
              <div className="flex flex-wrap gap-2">
                {deleteMapping?.record?.deleteSelection?.length > 0 ? (
                  deleteMapping?.record?.deleteSelection?.map((temp: any) => (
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
                        handleReverseTemplate(temp);
                      }}
                    >
                      {temp?.templateName}
                    </Tag>
                  ))
                ) : (
                  <>No Templates selected to delete.</>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
};

export default ViewMappedTemplates;
