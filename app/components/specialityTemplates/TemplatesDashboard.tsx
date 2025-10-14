import { useEffect, useReducer, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import {
  Button,
  DatePicker,
  Input,
  Pagination,
  PaginationProps,
  Select,
  TableColumnsType,
  Tooltip,
} from "antd";
import {
  NewspaperIcon,
  PencilAltIcon,
  SearchIcon,
  XIcon,
} from "@heroicons/react/outline";
import moment from "moment";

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
import { PREFERENCE_TYPES } from "../../constants";

const filters = {
  dateRange: [moment().startOf("day"), moment().endOf("day")],
  department: null,
  inputSearch: null
};

const FilterModeForDataReducer = (state: any, action: any) => {
  switch (action.type) {
    case "department":
      return { ...state, department: action.value };
    case "dateRange":
      return { ...state, dateRange: action.value };
    case "inputSearch":
      return { ...state, inputSearch: action.value };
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

const { RangePicker } = DatePicker;

const TemplatesDashboard = () => {
  // class Constants {
  //   static FIRSTPAGE = "firstPage";
  //   static NEXTPAGE = "nextPage";
  //   static PREVIOUSPAGE = "previousPage";
  //   static LASTPAGE = "lastPage";
  //   static ITEMS_PER_PAGE = 10;
  // }
  // const DEFAULT_DATE_RANGE: any = [
  //   moment.tz("Asia/Kolkata").startOf('day'),
  //   moment.tz("Asia/Kolkata").endOf('day')
  // ];

  // const [openCalendar, setOpenCalendar] = useState<boolean>(false);

  // const [templateList, setTemplateList] = useState<any>();
  // const [templateListByDept, setTemplateListByDeptId] = useState([]);
  // const [templateInfo, setTemplateInfo] = useState<any>();
  // const [loading, setLoading] = useState(false);
  // const [showModal, setShowModal] = useState<any>(false);
  // const [filteredList, setFilteredList] = useState([]);
  // const [deptVal, setDeptVal] = useState("");
  // const [departmentsList, setDepartmentsList] = useState([]);
  // const [displayOrderDetails, setDisplayOrderDetails] = useState([]);
  // const [currentPage, setCurrentPage] = useState(1);
  // const [disablePrevious, setDisablePrevious] = useState(false);
  // const [disableNext, setDisableNext] = useState(false);
  // const [postPerPage, setPostPerPage] = useState(10);

  // const [dateFilters, setDateFilters] = useState<any>({
  //   from: moment.tz(DEFAULT_DATE_RANGE[0], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").startOf('day').unix(),//DEFAULT_DATE_RANGE[0].unix(),
  //   to: moment.tz(DEFAULT_DATE_RANGE[1], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").endOf('day').unix(), //DEFAULT_DATE_RANGE[1].unix(),
  // });
  // // console.log("dateFiltersdateFilters1",dateFilters)

  // const [selectedDateRanges, setSelectedDateRanges] =
  //   useState<any>(DEFAULT_DATE_RANGE);

  // const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);
  // const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>()
  // const userPreferences: any = useAppSelector(
  //   (state: any) => state.preferences
  // );

  // useEffect(() => {
  //   if (userPreferences) {
  //     getAhllAppScopes();
  //   }
  // }, [userPreferences]);
  // const getAhllAppScopes = async () => {

  //   if (userPreferences?.length > 0) {
  //     let preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS)
  //     setOneHubUserPreferences(preferneces)
  //   }

  // };
  // const editTemplateHandler = (template: any) => {
  //   setShowModal(true);
  //   setTemplateInfo(template);
  // };
  // const onDateChange = (dates: any, dateStrings: any) => {
  //   setSelectedDateRanges(dates);
  //   if (!dates) {
  //     setOpenCalendar(false);
  //     setDateFilters({});
  //   }
  // };
  // const addDateFilter = () => {
  //   const dates = selectedDateRanges;
  //   if (dates && dates.length === 2) {
  //     const dateFilters = {
  //       from: moment.unix(dates[0] / 1000).tz('Asia/Kolkata').startOf('day').unix(),
  //       to: moment.unix(dates[1] / 1000).tz('Asia/Kolkata').endOf('day').unix(),
  //     };
  //     setDateFilters(dateFilters);
  //   } else {
  //     setDateFilters({});
  //   }
  //   setOpenCalendar(false);
  // };

  // const onDaterangeCancel = () => {
  //   setOpenCalendar(false);
  //   // setting api last used date ranges in calendar UI accordingly
  //   if (!dateFilters.from || !dateFilters.to) {
  //     setSelectedDateRanges(null);
  //   } else {
  //     setSelectedDateRanges([
  //       moment(dateFilters.from * 1000),
  //       moment(dateFilters.to * 1000),
  //     ]);
  //   }
  // };

  // const filterDepartmentHandler = (e: any) => {
  //   setDeptVal(e.target.value);
  //   if (e.target.value != "") {
  //     const tempByDept = templateList?.filter(
  //       (template: any) =>
  //         e.target.value === template?.departmentInfo?.departmentId
  //     );
  //     setTemplateListByDeptId(tempByDept);
  //     setDisplayOrderDetails(tempByDept);
  //   } else {
  //     setTemplateListByDeptId(templateList);
  //     setDisplayOrderDetails(templateList);
  //   }
  // };

  // const currentPost = paginateIndex(
  //   currentPage,
  //   postPerPage,
  //   displayOrderDetails
  // );

  // const paginate = (pageNumber: number) => {
  //   setCurrentPage(pageNumber),
  //     setDisablePrevious(false),
  //     setDisableNext(false),
  //     pageNumber * postPerPage >= totalOrderscount
  //       ? setDisableNext(true)
  //       : setDisableNext(false),
  //     pageNumber <= 1 ? setDisablePrevious(true) : setDisablePrevious(false);
  //   //orderDataByFilter.length
  // };

  // let indexOfLastPost = currentPage * postPerPage;
  // let indexOfFirstPost = indexOfLastPost - postPerPage;
  // let currentPostInPage = displayOrderDetails?.slice(
  //   indexOfFirstPost,
  //   indexOfLastPost
  // );

  // const getTemplate = async () => {
  //   setLoading(true)
  //   let filters: any = {};

  //   filters["startepoch"] = dateFilters?.from;
  //   filters["endepoch"] = dateFilters?.to;
  //   // filters["facilityId"] =
  //   //   loggedInUser?.decodedTokenInfo?.facility?.facilityId;

  //   Promise.all([await ordersService.getTemplatesList(filters)])
  //     .then(([res]: any) => {
  //       NProgress.done();
  //       setTemplateList(res?.data?.templates);
  //       setTemplateListByDeptId(res?.data?.templates);
  //       setDisplayOrderDetails(res?.data?.templates);
  //       setLoading(false)
  //     })

  //     .catch((err) => {
  //       NProgress.done();
  //       const message = `Error Fetching Fulfillmets`;
  //       // toast.error(message);
  //     });
  // };

  // const getDepartmentsList = async () => {
  //   let deptList = [];
  //   await iamService.getDepartmentsList().then((res: any) => {
  //     // setAllDepartmentsList(res?.departments)
  //     res?.data?.departments?.map((department: any) => {
  //       // if (
  //       //   department?.departmentName?.toLowerCase().includes("radiology") ||
  //       //   department?.departmentName?.toLowerCase().includes("cardiology")
  //       // ) {
  //       deptList.push(department);
  //       // console.log("deptName", departmentsList);
  //       // }
  //     });
  //     // setDepartmentsList(deptList);
  //     setDepartmentsList(deptList.sort((a: any, b: any) => a?.departmentName.localeCompare(b?.departmentName)));

  //   });
  //   totalOrderscount = departmentsList?.length;
  // };
  // useEffect(() => {
  //   getTemplate();
  //   // filterDepartmentHandler()
  // }, [dateFilters, loggedInUser]);
  // useEffect(() => {
  //   getDepartmentsList();
  // }, [loggedInUser]);

  // const resetFiltersHandler = () => {
  //   setTemplateListByDeptId(templateList);
  //   setDeptVal("");
  //   location.reload();
  // };

  const router: NextRouter = useRouter();
  // state variables
  const getScopes = useAppSelector((state: RootState) => state.preferences);
  // component variables
  const [loading, setLoading] = useState<boolean>(true);
  const [templatesList, setTemplatesList] = useState<any[]>([]);
  const [templateScopes, setTemplateScopes] = useState<any>(false);
  const [datePanel, setDatePanel] = useState<boolean>(false);
  const [filterState, filterDispatch] = useReducer(
    FilterModeForDataReducer,
    filters
  );
  const [paginationState, paginationDispatch] = useReducer(
    paginationReducerFn,
    paginationData
  );
  const [departmentsList, setDepartmentsList] = useState<any[]>([]);

  // side-effects
  useEffect(() => {
    if (getScopes) {
      const oneHubScopes = getScopes.find(
        (item: any) =>
          item.preferenceType === PREFERENCE_TYPES.ONEHUB_USER_RIGHTS
      );
      let tempScopes = oneHubScopes?.preferenceInfo?.templates;
      setTemplateScopes(tempScopes);
      getDepartmentsList();
      debouncedFetchProducts({
        from: moment(filters.dateRange[0]).startOf("day").unix(),
        to: moment(filters.dateRange[1]).endOf("day").unix(),
        limit: 10,
        skip: 0,
      });
    }
  }, [getScopes]);

  function convertResponseToTableObj(data: any[]): any[] {
    let list: any[] = [];
    data.forEach((item: any, index: number) => {
      let obj = {
        key:
          paginationState.pageSize * (paginationState.currentPage - 1) +
          (index + 1),
        templateId: item?.templateId,
        templateName: item?.templateName || "--",
        departmentName: item?.departmentInfo?.departmentName || "--",
        createdAt: item?.metaInfo?.createdAt || null,
        updatedAt: item?.metaInfo?.updatedAt || null,
      };
      list.push(obj);
    });
    return list;
  }

  async function fetchProducts(payload: any): Promise<void> {
    const result: any = await ordersService.getTemplatesList(payload);
    let response: any[] = convertResponseToTableObj(
      result?.templates?.templates || []
    );
    paginationDispatch({
      type: "totalItems",
      value: result?.templates?.count || 0,
    });
    setLoading(false);
    setTemplatesList(response);
  }

  const debouncedFetchProducts = useDebounce<any>(fetchProducts, 300);

  async function getDepartmentsList() {
    const response: any = await iamService.getDepartmentsList();
    let departments: any[] = response?.data?.departments || [];
    departments = departments.sort((a, b) =>
      a.departmentName.localeCompare(b.departmentName)
    );
    setDepartmentsList(departments);
  }

  const columns: TableColumnsType<any> = [
    {
      key: "key",
      title: "S.No",
      dataIndex: "key",
      render(value, record, index) {
        return <div className="w-12">{(paginationState.pageSize * (paginationState.currentPage - 1)) + index + 1}</div>;
      },
    },
    {
      key: "templateName",
      title: "Template Name",
      dataIndex: "templateName",
      render(value, record, index) {
        return <div className="w-96">{value}</div>;
      },
    },
    {
      key: "departmentName",
      title: "Department",
      dataIndex: "departmentName",
      render(value, record, index) {
        return <div className="w-40">{value}</div>;
      },
    },
    {
      key: "createdAt",
      title: "Created At",
      dataIndex: "createdAt",
      render(value, record, index) {
        return <div className="w-40">{formatUnixToDDMMYYYY(value)}</div>;
      },
    },
    {
      key: "updatedAt",
      title: "Updated At",
      dataIndex: "updatedAt",
      render(value, record, index) {
        return <div className="w-40">{formatUnixToDDMMYYYY(value)}</div>;
      },
    },
    {
      key: "templateId",
      title: "Actions",
      dataIndex: "templateId",
      align: "center",
      render(value, record, index) {
        return (
          <div className="w-24 flex justify-center">
            <Tooltip title="Edit Template">
              <Button
                className="flex items-center justify-center"
                disabled={
                  !templateScopes?.isTemplatesActionEnable?.config
                    ?.isEditTemplatesEnable
                }
                onClick={() => router.push(`/specialityTemplates/${value}`)}
                type="text"
                icon={<PencilAltIcon width={24} height={24} />}
              ></Button>
            </Tooltip>
          </div>
        );
      },
    },
  ];

  function searchFilter(): void {
    const { dateRange, department, inputSearch } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: paginationState.pageSize,
        skip: paginationState.currentPage - 1,
        search: inputSearch,
        from: dateRange ? moment(dateRange[0]).startOf("day").unix() : null,
        to: dateRange ? moment(dateRange[1]).endOf("day").unix() : null,
        departmentId: department,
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

  function clearFilters(): void {
    filterDispatch({});
    paginationDispatch({});
    setLoading(true);
    debouncedFetchProducts({
      from: moment(filters.dateRange[0]).startOf("day").unix(),
      to: moment(filters.dateRange[1]).endOf("day").unix(),
      limit: 10,
      skip: 0,
    });
  }

  function templateHeader() {
    return (
      <div className="flex md:flex-row sm:flex-col gap-2 flex-col md:justify-between md:items-center w-full">
        <div
          id="billingHeader"
          className="flex md:flex-row sm:flex-col flex-col items-center gap-2"
        >
          <RangePicker
            id="rangePicker"
            className="rounded-md hover:border-green-200 w-60"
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
          <Select
            id="department"
            showSearch
            filterOption={(input, option: any) =>
              (option?.label.toLowerCase() ?? "").includes(input.toLowerCase())
            }
            size="middle"
            value={filterState.department}
            allowClear
            popupClassName="overflow-x-auto"
            placeholder="Select Department"
            options={departmentsList.map((item: any) => ({
              label: item.departmentName,
              value: item.departmentId,
            }))}
            onChange={(e: any) =>
              filterDispatch({
                type: "department",
                value: e === undefined ? null : e,
              })
            }
            onSelect={(e) => filterDispatch({ type: "department", value: e })}
            style={{ width: "200px" }}
            className="rounded-md shadow-sm text-sm hover:border-green-200"
          ></Select>
          <Input
              placeholder="Search by Template Name"
              value={filterState.inputSearch}
              id="searchInput"
              className="lg:w-60 rounded-md h-8 mb-0"
              onChange={(e: any) => {
                filterDispatch({ type: "inputSearch", value: e.target.value });
                if (e.target.value === "") {
                  setTimeout(() => searchFilter(), 500);
                }
              }}
              onPressEnter={() => searchFilter()}
              style={{ marginBottom: 16 }}
            />
          <Tooltip title="Search" placement="bottom">
            <Button
              onClick={() => searchFilter()}
              className="flex justify-center items-center rounded-md"
              icon={<SearchIcon width={20} height={20} />}
            ></Button>
          </Tooltip>
          {getDirtyValues(filters, filterState) && (
            <Button
              onClick={() => clearFilters()}
              className="flex justify-center items-center rounded-md"
              icon={<XIcon width={20} height={20} />}
            ></Button>
          )}
        </div>
      </div>
    );
  }

  const showTotal: PaginationProps["showTotal"] = (total: number) => `Total ${total} items`;

  const handleChange = (page: any, pageSize: any): void => {
    const { dateRange, department, inputSearch } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: pageSize,
        skip: page - 1,
        search: inputSearch,
        from: dateRange ? moment(dateRange[0]).startOf("day").unix() : null,
        to: dateRange ? moment(dateRange[1]).endOf("day").unix() : null,
        departmentId: department,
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
  };

  function templateFooter() {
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

  return (
    <div className="h-full flex flex-col bg-white m-2 border-t rounded-md shadow-md">
      <div className="py-4 px-2 border-b flex items-center justify-between">
        <div className="flex gap-2 w-full items-center justify-end">
          <Button
            className="bg-green-700 border-green-700 text-white font-semibold rounded-md"
            disabled={
              !templateScopes?.isTemplatesActionEnable?.config
                ?.isAddTemplatesEnable
            }
            onClick={() => router.push(`/specialityTemplates/add`)}
          >
            Add Template
          </Button>
          <Button
            onClick={() => router.push(`/specialityTemplates/mapTemplates`)}
            disabled={
              !templateScopes?.isTemplatesActionEnable?.config
                ?.isMapTemplatesEnable
            }
            className="bg-blue-700 border-blue-700 text-white font-semibold rounded-md"
          >
            Map Templates
          </Button>
          <Button
            onClick={() =>
              router.push(`/specialityTemplates/viewMappedTemplates`)
            }
            disabled={!templateScopes?.isTemplatesActionEnable?.isEnabled}
            className="bg-gray-900 border-gray-900 text-white font-semibold rounded-md"
          >
            View Mapped Templates
          </Button>
        </div>
      </div>
      <div className="flex-1 overflow-auto">
        <DataTable
          title={templateHeader}
          footer={null}
          scrollY={window.innerHeight - 380}
          styles={{ height: "calc(100vh - 260px)" }}
          className="rounded-md h-inherit"
          emptyText="No Templates Found"
          loading={loading}
          rowKey={"templateId"}
          dataSource={templatesList}
          columns={columns}
        />
        {templateFooter()}
      </div>
    </div>
  );
};

export default TemplatesDashboard;
