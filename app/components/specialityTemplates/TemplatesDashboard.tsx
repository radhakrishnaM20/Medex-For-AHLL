import { useEffect, useReducer, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import {
  Button,
  DatePicker,
  Pagination,
  PaginationProps,
  Select,
  TableColumnsType,
  Tooltip,
} from "antd";
import { PencilAltIcon, SearchIcon, XIcon } from "@heroicons/react/outline";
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
};

const FilterModeForDataReducer = (state: any, action: any) => {
  switch (action.type) {
    case "department":
      return { ...state, department: action.value };
    case "dateRange":
      return { ...state, dateRange: action.value };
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
      const oneHubScopes = getScopes.find((item: any) => item.preferenceType === PREFERENCE_TYPES.ONEHUB_USER_RIGHTS);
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
      };
      list.push(obj);
    });
    return list;
  }

  async function fetchProducts(payload: any): Promise<void> {
    const result: any = await ordersService.getTemplatesList(payload);
    let response: any[] = convertResponseToTableObj(result.templates.templates);
    paginationDispatch({ type: "totalItems", value: result.templates.count });
    setLoading(false);
    setTemplatesList(response);
  }

  const debouncedFetchProducts = useDebounce<any>(fetchProducts, 300);

  async function getDepartmentsList() {
    const response: any = await iamService.getDepartmentsList();
    const departments: any[] = response?.data?.departments || [];
    setDepartmentsList(departments);
  }

  const columns: TableColumnsType<any> = [
    {
      key: "key",
      title: "S.No",
      dataIndex: "key",
      render(value, record, index) {
        return <div className="w-12">{value}</div>;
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
                disabled={!templateScopes?.isTemplatesActionEnable?.config?.isEditTemplatesEnable}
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
    const { dateRange, department } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: paginationState.pageSize,
        skip: paginationState.currentPage - 1,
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
      <div className="flex md:flex-row sm:flex-col gap-2 bg-[#B8CFB5] flex-col md:justify-between md:items-center w-full">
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
              className="rounded-md hover:border-green-200 w-60"
              disabledDate={disableFutureDates}
              ranges={{
                Today: [
                  moment()
                    .startOf("day")
                    .set({ hour: 0, minute: 0, second: 0 }),
                  moment()
                    .endOf("day")
                    .set({ hour: 23, minute: 59, second: 59 }),
                ],
                "Last Week": [
                  moment()
                    .subtract(6, "days")
                    .startOf("day")
                    .set({ hour: 0, minute: 0, second: 0 }),
                  moment()
                    .endOf("day")
                    .set({ hour: 23, minute: 59, second: 59 }),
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
              htmlFor="department"
              className="text-xs text-semibold text-gray-900"
            >
              Filter by Department
            </label>
            <Select
              id="department"
              showSearch
              filterOption={(input, option: any) =>
                (option?.label.toLowerCase() ?? "").includes(
                  input.toLowerCase()
                )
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
          </div>
          <Tooltip title="Search" placement="bottom">
            <Button
              onClick={() => searchFilter()}
              className="flex justify-center items-center rounded-md mt-5"
              icon={<SearchIcon width={20} height={20} />}
            ></Button>
          </Tooltip>
          {getDirtyValues(filters, filterState) && (
            <Button
              onClick={() => clearFilters()}
              className="flex justify-center items-center rounded-md mt-5"
              icon={<XIcon width={20} height={20} />}
            ></Button>
          )}
        </div>
      </div>
    );
  }

  const showTotal: PaginationProps["showTotal"] = (total: number) =>
    `Total ${total} items`;

  const handleChange = (page: any, pageSize: any): void => {
    const { dateRange, department } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: pageSize,
        skip: page - 1,
        from: dateRange ? moment(dateRange[0]).startOf("day").unix() : null,
        to: dateRange ? moment(dateRange[1]).endOf("day").unix() : null,
        departmentId: department,
      };
    } else {
      payload = { dates: filters.dateRange, skip: page - 1, limit: pageSize };
    }
    setLoading(true);
    debouncedFetchProducts(payload);
    paginationDispatch({ type: "currentPage", value: page });
    paginationDispatch({ type: "pageSize", value: pageSize });
  };

  function templateFooter() {
    return (
      <div className="bg-[#B8CFB5] p-2">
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
    <div className="p-2 h-full flex flex-col gap-2 bg-white">
      <div className="flex gap-2 justify-end">
        <Button
          className="bg-green-700 border-green-700 text-white font-semibold rounded-md"
          disabled={!templateScopes?.isTemplatesActionEnable?.config?.isAddTemplatesEnable}
          onClick={() => router.push(`/specialityTemplates/add`)}
        >
          Add Template
        </Button>
        <Button disabled={!templateScopes?.isTemplatesActionEnable?.config?.isMapTemplatesEnable} className="bg-blue-700 border-blue-700 text-white font-semibold rounded-md">
          Map Templates
        </Button>
        <Button disabled={!templateScopes?.isTemplatesActionEnable?.isEnabled} className="bg-gray-900 border-gray-900 text-white font-semibold rounded-md">
          View Mapped Templates
        </Button>
      </div>
      <DataTable
        title={templateHeader}
        footer={templateFooter}
        id="billingTable"
        scrollY={window.innerHeight - 200}
        styles={{ height: "calc(100vh - 156px)" }}
        className="rounded-md h-inherit"
        emptyText="No Templates Found"
        loading={loading}
        rowKey={"templateId"}
        dataSource={templatesList}
        columns={columns}
      />
      {/* <div className="-my-2 sm:-mx-6 lg:-mx-8 pb-12 ">
        <div className="py-2 align-middle sm:px-6 lg:px-8">
          <div className="p-2 bg-surface">
            <div className="flex ml-2 mb-2">
              <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                <label className="block text-gray-700 text-sm font-bold mb-2 ml-2">
                  Filter By Date
                </label>
                <RangePicker
                  className="datepicker relative form-floating mb-3 xl:w-64 flex h-10"
                  ranges={{
                    Today: [
                        moment().startOf("day").set({ hour: 0, minute: 0, second: 0 }),
                        moment().endOf("day").set({ hour: 23, minute: 59, second: 59 })
                    ],
                    "Last Week": [
                        moment().subtract(6, "days").startOf("day").set({ hour: 0, minute: 0, second: 0 }),
                        moment().endOf("day").set({ hour: 23, minute: 59, second: 59 })
                    ],
                    "This Month": [
                        moment().startOf("month").set({ hour: 0, minute: 0, second: 0 }),
                        moment().endOf("month").set({ hour: 23, minute: 59, second: 59 })
                    ]
                }}
                  open={openCalendar}
                  onChange={onDateChange}
                  onOpenChange={(value: boolean) => {
                    // console.log({ value });
                    value && setOpenCalendar(true);
                  }}
                  value={selectedDateRanges}
                  renderExtraFooter={() => {
                    return (
                      <>
                        <Button
                          type="primary"
                          size={"small"}
                          className="float-right mt-2"
                          onClick={addDateFilter}
                        >
                          Ok
                        </Button>
                        <Button
                          type="default"
                          size={"small"}
                          className="float-right mt-2 mr-2"
                          onClick={onDaterangeCancel}
                        >
                          Cancel
                        </Button>
                      </>
                    );
                  }}
                />
              </div>
              <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-5">
                <label className="block text-gray-700 text-sm font-bold mb-2 pl-2 ml-2">
                  Filter By Department
                </label>
                <select
                  onChange={(e: any) => filterDepartmentHandler(e)}
                  className="max-w-sm ml-2 h-10 lg:w-48 focus:ring-primary-500 cursor-pointer 
                focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                  value={deptVal}
                >
                  <option value="">Select Department</option>
                  {departmentsList?.map((department: any) => (
                    <option value={department?.departmentId}>
                      {" "}
                      {department?.departmentName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto flex items-center">
                <button
                  className="mx-1 bg-transparent hover:bg-primary-500 text-primary-700 
              font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-7"
                  onClick={resetFiltersHandler}
                >
                  Reset Filters
                </button>
                {oneHubUserPreferences?.preferenceInfo.templates.isTemplatesActionEnable.config.isMapTemplatesEnable ?
                <a
                  className="mx-1 bg-primary-500 text-primary-700 font-semibold text-white hover:text-white 
              py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-7"
                  href="/specialityTemplates/mapTemplates"
                >
                  Map Templates
                </a>
                :null}
                {oneHubUserPreferences?.preferenceInfo.templates.isTemplatesActionEnable.config.isAddTemplatesEnable ?
                <a
                  className="mx-1 bg-primary-500 text-primary-700 font-semibold text-white 
              hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-7"
                  // href="/billing/CkEditor"
                  href="/specialityTemplates/add"
                >
                  Add Template
                </a>
                :null }
                 <a
                  className="mx-1 bg-primary-500 text-primary-700 font-semibold text-white 
              hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-7"
              href="/specialityTemplates/viewMappedTemplates"
                >
                  View Mapped Templates
                </a>
              </div>
            </div>
          </div>
          <div className="mt-3 relative">
            {loading ? (
              <Loader open={loading} setOpen={setLoading} />
            ) : (displayOrderDetails?.length >= 10 ? (
              <div className="items-end ">
                <Pagination
                  postPerPage={postPerPage}
                  totalPosts={displayOrderDetails?.length}
                  paginate={paginate}
                  currentPage={currentPage}
                  setCurrentPage={setCurrentPage}
                  disablePrevious={disablePrevious}
                  setDisablePrevious={setDisablePrevious}
                  disableNext={disableNext}
                  setDisableNext={setDisableNext}
                />
              </div>
            ) : (
              ""
            ))}
            
          </div>
          <div className="overflow-x-auto max-h-[42rem] border-b border-gray-200 sm:rounded-lg shadow-lg">
            <table className="w-full p-2 m-1 divide-gray-200">
              <thead className="w-full bg-gray-100">
                <tr className="">
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    S.No
                  </th>

                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Template Name
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Department Name
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Created At
                  </th>

                  <th
                    colSpan={3}
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-onPrimary divide-y divide-gray-200">
                {currentPostInPage?.length > 0 ? (
                  currentPostInPage?.map((temp: any, idx: any) => (
                    <tr key={idx}>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {(currentPage - 1) * postPerPage + (idx + 1)}
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {temp?.templateName}
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {temp?.departmentInfo?.departmentName}
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500">
                        {temp?.metaInfo?.createdAt
                          ? dateNew(temp?.metaInfo?.createdAt)
                          : ""}
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm font-medium">
                        <div className="flex">
                        {oneHubUserPreferences?.preferenceInfo.templates.isTemplatesActionEnable.config.isEditTemplatesEnable ?
                          <div
                            className="space-x-3 space-y-3"
                            onClick={(template: any) =>
                              editTemplateHandler(temp)
                            }
                          >
                            <div
                              className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                              data-tip="Edit Template"
                            >
                              <a
                                href="#"
                                className="text-primary-600 hover:text-primary-900 transition duration-10 ease-in-out"
                                title="Edit"
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  strokeWidth="1.5"
                                  stroke="currentColor"
                                  className="w-6 h-6"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"
                                  />
                                </svg>
                              </a>
                            </div>
                          </div>
                          :null}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : currentPost ? (
                  currentPost?.map((temp: any, idx: any) => (
                    <tr key={idx}>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {(currentPage - 1) * postPerPage + (idx + 1)}
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {temp?.templateName}
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {temp?.departmentInfo?.departmentName}
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500">
                        {temp?.metaInfo?.createdAt
                          ? dateNew(temp?.metaInfo?.createdAt)
                          : ""}
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm font-medium">
                        <div className="flex">
                        {oneHubUserPreferences?.preferenceInfo.templates.isTemplatesActionEnable.config.isEditTemplatesEnable ?
                          <div
                            className="space-x-3 space-y-3"
                            onClick={(template: any) =>
                              editTemplateHandler(temp)
                            }
                          >
                            <div
                              className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                              data-tip="Edit Template"
                            >
                              <a
                                href="#"
                                className="text-primary-600 hover:text-primary-900 transition duration-10 ease-in-out"
                                title="Edit"
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  strokeWidth="1.5"
                                  stroke="currentColor"
                                  className="w-6 h-6"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"
                                  />
                                </svg>
                              </a>
                            </div>
                          </div>
                            // <div></div>
                          : null }
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <div className="ml-5 pt-2">
                    <p>No data</p>
                  </div>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <EditTemplateModal
        open={showModal}
        setOpen={setShowModal}
        templateInfo={templateInfo}
        setTemplateInfo={setTemplateInfo}
        getTemplate={getTemplate}
      /> */}
    </div>
  );
};

export default TemplatesDashboard;
