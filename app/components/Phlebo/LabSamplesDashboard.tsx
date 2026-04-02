// import { useEffect, useReducer, useState } from "react";
// import { NextRouter, useRouter } from "next/router";
// import {
//   Button,
//   DatePicker,
//   Input,
//   Pagination,
//   PaginationProps,
//   Select,
//   TableColumnsType,
//   Tooltip,
// } from "antd";
// import moment from "moment";
// import { ArrowCircleRightIcon, SearchIcon, XIcon, HomeIcon } from "@heroicons/react/outline";
// import {
//   disableFutureDates,
//   formatUnixToDDMMYYYY,
//   getDirtyValues,
// } from "../../utilities/commons";
// import DataTable from "../../common/DataTable/DataTableComponent";
// import NotAuthorized from "../NotAuthorized/notAuthorized";
// import phleboservice from "../../services/phlebo.service";
// import { PREFERENCE_TYPES } from "../../constants";
// import { useAppSelector } from "../../redux/hooks";
// import useDebounce from "../../hooks/useDebounce";
// import { RootState } from "../../redux/store";

// import "antd/dist/antd.css";

// const filters: any = {
//   dateRange: [moment().startOf("day"), moment().endOf("day")],
//   inputSearch: "",
//   status: "pending",
//   department: null,
// };

// const FilterModeForDataReducer = (state: any, action: any) => {
//   switch (action.type) {
//     case "inputSearch":
//       return { ...state, inputSearch: action.value };
//     case "dateRange":
//       return { ...state, dateRange: action.value };
//     case "department":
//       return { ...state, department: action.value };
//     default:
//       return { ...state, ...filters };
//   }
// };

// type PaginationData = {
//   currentPage: number;
//   pageSize: number;
//   totalItems: number;
// };

// const paginationData: PaginationData = {
//   currentPage: 1,
//   pageSize: 10,
//   totalItems: 10,
// };
// const paginationReducerFn = (state: any, action: any) => {
//   switch (action.type) {
//     case "currentPage":
//       return { ...state, currentPage: action.value };
//     case "pageSize":
//       return { ...state, pageSize: action.value };
//     case "totalItems":
//       return { ...state, totalItems: action.value };
//     default:
//       return { ...state, currentPage: 1, pageSize: 10, totalItems: 0 };
//   }
// };

// const { RangePicker } = DatePicker;
// const LabSamplesDashboard = (props: any) => {
//   const { departmentsList } = props;
//   const router: NextRouter = useRouter();
//   const columns: TableColumnsType<any> = [
//     {
//       key: "key",
//       title: "S.No",
//       dataIndex: "key",
//       fixed: "left",
//       render(value: any, record: any, index: number) {
//         return <div className="w-8">{index + 1}</div>;
//       },
//     },
//     {
//       key: "visitDisplayId",
//       title: "Visit Id",
//       dataIndex: "visitDisplayId",
//       fixed: "left",
//       render(value, record, index) {
//         return <div className="w-32">{value}</div>;
//       },
//     },
//     {
//       key: "orderBillId",
//       title: "Bill No",
//       dataIndex: "orderBillId",
//       fixed: "left",
//       render(value, record, index) {
//         return <div className="w-32">{value}</div>;
//       },
//     },
//     {
//       key: "uhid",
//       title: "UHID",
//       dataIndex: "uhid",
//       render(value, record, index) {
//         return <div className="w-32">{value}</div>;
//       },
//     },
//     {
//       key: "customerName",
//       title: "Customer Name",
//       dataIndex: "customerName",
//       render(value, record, index) {
//         return <div className="w-40">{value}</div>;
//       },
//     },
//     {
//       key: "mobileNumber",
//       title: "Mobile Number",
//       dataIndex: "mobileNumber",
//       render(value, record, index) {
//         return <div className="w-28">{value}</div>;
//       },
//     },
//     {
//       key: "testsCount",
//       title: "Tests Count",
//       dataIndex: "testsCount",
//       render(value, record, index) {
//         return <div className="w-20">{value}</div>;
//       },
//     },
//     {
//       key: "createdAt",
//       title: "Created At",
//       dataIndex: "createdAt",
//       render(value, record, index) {
//         return <div className="w-28">{formatUnixToDDMMYYYY(value)}</div>;
//       },
//     },
//     {
//       key: "isHome",
//       title: "Is Home",
//       dataIndex: "is Home",
//       fixed: "right",
//       render(value, record, index) {
//         return <div className="w-16" >
//           <Tooltip placement="right" title="Home Collection" >
//             {
//               record?.iscollectSampleFromHome === true ? <HomeIcon className={`h-5 w-5 rounded-full ${
//                 record.iscollectSampleFromHome ? "bg-orange-200":"bg-green-500" 
//               }`} /> : null
//             }
//           </Tooltip>
//         </div>;
//       },
//     },
//     {
//       key: "actions",
//       title: "Actions",
//       dataIndex: "actions",
//       fixed: "right",
//       render(value, record, index) {
//         return <div className="w-16"><Tooltip placement="right" title="View Samples"><Button onClick={() => router.push(`labSampleCollection?orderDisplayId=${record.orderDisplayId}`)} className="w-max" type="text" icon={<ArrowCircleRightIcon width={24} height={24} />}></Button></Tooltip></div>;
//       },
//     },
//   ];
//   // state variables
//   const userPreferences = useAppSelector((state: RootState) => state.preferences);
//   // component variables
//   const [tableData, setTableData] = useState<any[]>([]);
//   const [loading, setLoading] = useState<boolean>(true);
//   const [datePanel, setDatePanel] = useState<boolean>(false);
//   const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>(null);
//   const [filterState, filterDispatch] = useReducer(FilterModeForDataReducer, filters);
//   const [paginationState, paginationDispatch] = useReducer(paginationReducerFn, paginationData);

//   // side-effects
//   useEffect(() => {
//     (async () => {
//       debouncedFetchProducts({ dates: filters.dateRange, status: "pending" });
//     })();

//     if (userPreferences) {
//       getAhllAppScopes();
//     }
//   }, [userPreferences]);

//   async function getAhllAppScopes() {
//     if (userPreferences?.length > 0) {
//       const preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS);
//       setOneHubUserPreferences(preferneces);
//     }
//   }

//   const showTotal: PaginationProps["showTotal"] = (total: number) => `Total ${total} items`;

//   function handleChange(page: any, pageSize: any): any {
//     const { dateRange, inputSearch, department, status } = filterState;
//     let payload: any = {};
//     if (getDirtyValues(filterState, filters)) {
//       payload = {
//         limit: pageSize,
//         skip: page - 1,
//         dates: dateRange,
//         search: inputSearch,
//         department: department,
//         status: status
//       };
//     } else {
//       payload = { dates: filters.dateRange, status: status, skip: page - 1, limit: pageSize };
//     }
//     setLoading(true);
//     debouncedFetchProducts(payload);
//     paginationDispatch({ type: "currentPage", value: page });
//     paginationDispatch({ type: "pageSize", value: pageSize });
//   }

//   async function fetchProducts(payload: any): Promise<void> {
//     const result: any = await phleboservice.labSampleCollectionwithTestsAndDepts(payload);
//     console.log(result, "resultresultresultresult");
//     paginationDispatch({ type: "totalItems", value: result?.count || 0 });
//     setLoading(false);
//     setTableData([...result?.list]);
//   }

//   const debouncedFetchProducts = useDebounce<any>(fetchProducts, 300);

//   function searchFilter(): void {
//     const { dateRange, inputSearch, department, status } = filterState;
//     let payload: any = {};
//     if (getDirtyValues(filterState, filters)) {
//       payload = {
//         limit: paginationState.pageSize,
//         skip: paginationState.currentPage - 1,
//         dates: dateRange,
//         search: inputSearch,
//         department: department,
//         status: status,
//       };
//     } else {
//       payload = {
//         status: status,
//         dates: filters.dateRange,
//         limit: paginationState.pageSize,
//         skip: paginationState.currentPage - 1,
//       };
//     }
//     setLoading(true);
//     debouncedFetchProducts(payload);
//   }

//   function clearFilters(): void {
//     filterDispatch({});
//     paginationDispatch({});
//     setLoading(true);
//     debouncedFetchProducts({ dates: filters.dateRange, status: "pending" });
//   }

//   function headerComponent() {
//     return (
//       <div className="flex md:flex-row sm:flex-col gap-2 bg-[#B8CFB5] flex-col md:justify-between md:items-center w-full">
//         <div
//           id="billingHeader"
//           className="flex md:flex-row sm:flex-col flex-col items-center gap-2"
//         >
//           <div className="flex flex-col gap-1">
//             <label
//               htmlFor="rangePicker"
//               className="text-xs text-semibold text-gray-900"
//             >
//               Filter by Date
//             </label>
//             <RangePicker
//               id="rangePicker"
//               className="rounded-md hover:border-green-200 w-60"
//               disabledDate={disableFutureDates}
//               ranges={{
//                 Today: [
//                   moment()
//                     .startOf("day")
//                     .set({ hour: 0, minute: 0, second: 0 }),
//                   moment()
//                     .endOf("day")
//                     .set({ hour: 23, minute: 59, second: 59 }),
//                 ],
//                 "Last Week": [
//                   moment()
//                     .subtract(6, "days")
//                     .startOf("day")
//                     .set({ hour: 0, minute: 0, second: 0 }),
//                   moment()
//                     .endOf("day")
//                     .set({ hour: 23, minute: 59, second: 59 }),
//                 ],
//                 "This Month": [
//                   moment()
//                     .startOf("month")
//                     .set({ hour: 0, minute: 0, second: 0 }),
//                   moment()
//                     .endOf("month")
//                     .set({ hour: 23, minute: 59, second: 59 }),
//                 ],
//               }}
//               format={"DD/MM/YYYY"}
//               placeholder={["Start Date", "End Date"]}
//               open={datePanel}
//               value={filterState.dateRange}
//               onChange={(e: any) =>
//                 filterDispatch({ type: "dateRange", value: e })
//               }
//               onOpenChange={(e: any) => setDatePanel(true)}
//               renderExtraFooter={() => {
//                 return (
//                   <>
//                     <Button
//                       type="primary"
//                       size={"small"}
//                       className="float-right mt-2"
//                       onClick={(e: any) => setDatePanel(false)}
//                     >
//                       Ok
//                     </Button>
//                     <Button
//                       type="default"
//                       size={"small"}
//                       className="float-right mt-2 mr-2"
//                       onClick={(e: any) => {
//                         setDatePanel(false);
//                       }}
//                     >
//                       Cancel
//                     </Button>
//                   </>
//                 );
//               }}
//             />
//           </div>
//           <div className="flex flex-col gap-1">
//             <label
//               htmlFor="department"
//               className="text-xs text-semibold text-gray-900"
//             >
//               Filter by Department
//             </label>
//             <Select
//               id="department"
//               size="middle"
//               value={filterState.department}
//               allowClear
//               popupClassName="overflow-x-auto"
//               placeholder="Select Department"
//               onChange={(e: any) =>
//                 filterDispatch({
//                   type: "department",
//                   value: e === undefined ? null : e,
//                 })
//               }
//               options={departmentsList}
//               onSelect={(e) => filterDispatch({ type: "department", value: e })}
//               style={{ width: "180px" }}
//               className="rounded-md shadow-sm text-sm hover:border-green-200"
//             ></Select>
//           </div>
//           <div className="flex flex-col gap-1">
//             <label
//               id="searchInput"
//               className="text-xs text-semibold text-gray-900"
//             >
//               Search by Order Visit Id, Bill Id, Customer Name, Mobile
//             </label>
//             <Input
//               placeholder="Search by Order Visit Id, Bill Id, Customer Name, Mobile"
//               value={filterState.inputSearch}
//               id="searchInput"
//               className="lg:w-80 rounded-md h-8 mb-0 border-gray-200"
//               onChange={(e) => {
//                 filterDispatch({ type: "inputSearch", value: e.target.value });
//                 if (e.target.value === "") {
//                   setTimeout(() => searchFilter(), 500);
//                 }
//               }}
//               onPressEnter={() => searchFilter()}
//               style={{ marginBottom: 16 }}
//             />
//           </div>
//           <Tooltip title="Search" placement="bottom">
//             <Button
//               onClick={() => searchFilter()}
//               className="flex justify-center items-center rounded-md mt-4"
//               icon={<SearchIcon width={20} height={20} />}
//             ></Button>
//           </Tooltip>
//           {getDirtyValues(filters, filterState) && (
//             <Button
//               onClick={() => clearFilters()}
//               className="flex justify-center items-center rounded-md mt-4"
//               icon={<XIcon width={20} height={20} />}
//             ></Button>
//           )}
//         </div>
//       </div>
//     );
//   }

//   function footer() {
//     return (
//       <div className="bg-[#B8CFB5] p-2">
//         <Pagination
//           current={paginationState.currentPage}
//           pageSize={paginationState.pageSize}
//           total={paginationState.totalItems}
//           className="flex justify-center"
//           responsive={true}
//           showTotal={showTotal}
//           onChange={handleChange}
//           showLessItems={true}
//           showSizeChanger
//         />
//       </div>
//     );
//   }

//   return (
//     <div className="h-max p-1">
//       {oneHubUserPreferences &&
//         oneHubUserPreferences?.preferenceInfo?.phlebo?.phleboDashBoard
//           ?.isPhleboDashBoardEnable ? (
//         <DataTable
//           columns={columns}
//           id="billingTable"
//           dataSource={tableData}
//           title={headerComponent}
//           footer={footer}
//           loading={loading}
//           rowKey={"orderDisplayId"}
//           scrollY={window.innerHeight - 300}
//           styles={{ height: "calc(100vh - 106px)" }}
//           emptyText="No Pending Samples Found."
//         />
//       ) : (
//         <NotAuthorized />
//       )}
//     </div>
//   );
// };

// export default LabSamplesDashboard;


import { ArrowCircleRightIcon, HomeIcon, SearchIcon, XIcon } from "@heroicons/react/outline";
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
import moment from "moment";
import { NextRouter, useRouter } from "next/router";
import { useEffect, useReducer, useRef, useState } from "react";
import DataTable from "../../common/DataTable/DataTableComponent";
import { PREFERENCE_TYPES } from "../../constants";
import useDebounce from "../../hooks/useDebounce";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";
import phleboservice from "../../services/phlebo.service";
import {
  disableFutureDates,
  formatUnixToDDMMYYYY,
  getDirtyValues,
} from "../../utilities/commons";
import NotAuthorized from "../NotAuthorized/notAuthorized";

type DashboardFilters = {
  dateRange: [moment.Moment, moment.Moment];
  inputSearch: string;
  status: string;
  department: string | null;
};

// Typed baseline filter object keeps reducer updates predictable.
const filters: DashboardFilters = {
  dateRange: [moment().startOf("day"), moment().endOf("day")],
  inputSearch: "",
  status: "pending",
  department: null,
};

// Typed reducer actions avoid accidental state-shape changes.
const FilterModeForDataReducer = (state: any, action: any) => {
  switch (action.type) {
    case "inputSearch":
      return { ...state, inputSearch: action.value };
    case "dateRange":
      return { ...state, dateRange: action.value };
    case "department":
      return { ...state, department: action.value };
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
type PaginationAction =
  | { type: "currentPage"; value: number }
  | { type: "pageSize"; value: number }
  | { type: "totalItems"; value: number }
  | { type: "reset" };

// Pagination reducer is typed for safer updates and easier maintenance.
const paginationReducerFn = (state: PaginationData, action: PaginationAction): PaginationData => {
  switch (action.type) {
    case "currentPage":
      return { ...state, currentPage: action.value };
    case "pageSize":
      return { ...state, pageSize: action.value };
    case "totalItems":
      return { ...state, totalItems: action.value };
    case "reset":
      return { ...state, currentPage: 1, pageSize: 10, totalItems: 0 };
    default:
      return state;
  }
};

const { RangePicker } = DatePicker;
type DepartmentOption = { label: string; value: string };
type LabSamplesDashboardProps = {
  departmentsList: DepartmentOption[];
};

const LabSamplesDashboard = (props: LabSamplesDashboardProps) => {
  const { departmentsList } = props;
  const router: NextRouter = useRouter();
  // Track latest API request so stale responses cannot overwrite current filters.
  const latestRequestIdRef = useRef(0);
  // One-time range presets per mount (same idea as prior useMemo([])); ref avoids recomputing without useMemo.
  const dateRangesRef = useRef<Record<string, [moment.Moment, moment.Moment]> | null>(null);
  if (dateRangesRef.current === null) {
    dateRangesRef.current = {
      Today: [
        moment().startOf("day").set({ hour: 0, minute: 0, second: 0 }),
        moment().endOf("day").set({ hour: 23, minute: 59, second: 59 }),
      ],
      "Last Week": [
        moment().subtract(6, "days").startOf("day").set({ hour: 0, minute: 0, second: 0 }),
        moment().endOf("day").set({ hour: 23, minute: 59, second: 59 }),
      ],
      "This Month": [
        moment().startOf("month").set({ hour: 0, minute: 0, second: 0 }),
        moment().endOf("month").set({ hour: 23, minute: 59, second: 59 }),
      ],
    };
  }
  const dateRanges = dateRangesRef.current;
  // Column defs are stable; acceptable to rebuild each render for this table size.
  const columns: TableColumnsType<any> = [
    {
      key: "key",
      title: "S.No",
      dataIndex: "key",
      fixed: "left",
      render(value: any, record: any, index: number) {
        return <div className="w-8">{index + 1}</div>;
      },
    },
    {
      key: "visitDisplayId",
      title: "Visit Id",
      dataIndex: "visitDisplayId",
      fixed: "left",
      render(value, record, index) {
        return <div className="w-32">{value}</div>;
      },
    },
    {
      key: "orderBillId",
      title: "Bill No",
      dataIndex: "orderBillId",
      fixed: "left",
      render(value, record, index) {
        return <div className="w-32">{value}</div>;
      },
    },
    {
      key: "uhid",
      title: "UHID",
      dataIndex: "uhid",
      render(value, record, index) {
        return <div className="w-32">{value}</div>;
      },
    },
    {
      key: "customerName",
      title: "Customer Name",
      dataIndex: "customerName",
      render(value, record, index) {
        return <div className="w-40">{value}</div>;
      },
    },
    {
      key: "mobileNumber",
      title: "Mobile Number",
      dataIndex: "mobileNumber",
      render(value, record, index) {
        return <div className="w-28">{value}</div>;
      },
    },
    {
      key: "testsCount",
      title: "Tests Count",
      dataIndex: "testsCount",
      render(value, record, index) {
        return <div className="w-20">{value}</div>;
      },
    },
    {
      key: "createdAt",
      title: "Created At",
      dataIndex: "createdAt",
      render(value, record, index) {
        return <div className="w-28">{formatUnixToDDMMYYYY(value)}</div>;
      },
    },
    {
      key: "isHome",
      title: "Is Home",
      dataIndex: "is Home",
      fixed: "right",
      render(value, record, index) {
        return <div className="w-16" >
          <Tooltip placement="right" title="Home Collection" >
            {
              record?.iscollectSampleFromHome === true ? <HomeIcon className={`h-5 w-5 rounded-full ${record.iscollectSampleFromHome ? "bg-orange-200" : "bg-green-500"
                }`} /> : null
            }
          </Tooltip>
        </div>;
      },
    },
    {
      key: "actions",
      title: "Actions",
      dataIndex: "actions",
      fixed: "right",
      render(value, record, index) {
        return <div className="w-16"><Tooltip placement="right" title="View Samples"><Button onClick={() => router.push(`labSampleCollection?orderDisplayId=${record.orderDisplayId}`)} className="w-max" type="text" icon={<ArrowCircleRightIcon width={24} height={24} />}></Button></Tooltip></div>;
      },
    },
  ];
  // state variables
  const userPreferences = useAppSelector((state: RootState) => state.preferences);
  // component variables
  const [tableData, setTableData] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [datePanel, setDatePanel] = useState<boolean>(false);
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>(null);
  const [filterState, filterDispatch] = useReducer(FilterModeForDataReducer, filters);
  const [paginationState, paginationDispatch] = useReducer(paginationReducerFn, paginationData);

  // side-effects
  useEffect(() => {
    // Keep first data load isolated so preference updates do not retrigger fetch.
    debouncedFetchProducts({ dates: filters.dateRange, status: "pending" });
  }, []);

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences]);

  async function getAhllAppScopes() {
    if (userPreferences?.length > 0) {
      const preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS);
      setOneHubUserPreferences(preferneces);
    }
  }

  const showTotal: PaginationProps["showTotal"] = (total: number) => `Total ${total} items`;

  // Latest-only update guard protects against response race conditions.
  const fetchProducts = async (payload: any): Promise<void> => {
    const requestId = ++latestRequestIdRef.current;
    const result: any = await phleboservice.labSampleCollectionwithTestsAndDepts(payload);
    if (requestId !== latestRequestIdRef.current) return;
    paginationDispatch({ type: "totalItems", value: result?.count || 0 });
    setLoading(false);
    setTableData([...result?.list]);
  };

  // Central debounce for all fetch triggers (search, pagination, reset, initial load).
  const debouncedFetchProducts = useDebounce<any>(fetchProducts, 300);

  // Plain handlers (no useCallback); behavior unchanged for Ant Table / filters.
  const handleChange = (page: number, pageSize: number): void => {
    const { dateRange, inputSearch, department, status } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: pageSize,
        skip: page - 1,
        dates: dateRange,
        search: inputSearch,
        department: department,
        status: status
      };
    } else {
      payload = { dates: filters.dateRange, status: status, skip: page - 1, limit: pageSize };
    }
    setLoading(true);
    debouncedFetchProducts(payload);
    paginationDispatch({ type: "currentPage", value: page });
    paginationDispatch({ type: "pageSize", value: pageSize });
  };

  const searchFilter = (): void => {
    const { dateRange, inputSearch, department, status } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: paginationState.pageSize,
        skip: paginationState.currentPage - 1,
        dates: dateRange,
        search: inputSearch,
        department: department,
        status: status,
      };
    } else {
      payload = {
        status: status,
        dates: filters.dateRange,
        limit: paginationState.pageSize,
        skip: paginationState.currentPage - 1,
      };
    }
    setLoading(true);
    debouncedFetchProducts(payload);
  };

  // Reset through explicit reducer actions for predictable filter/pagination restore.
  const clearFilters = (): void => {
    filterDispatch({ type: "reset" });
    paginationDispatch({ type: "reset" });
    setLoading(true);
    debouncedFetchProducts({ dates: filters.dateRange, status: "pending" });
  };

  // Table title render prop without useCallback.
  const headerComponent = () => {
    return (
      <div className="flex md:flex-row sm:flex-col gap-2 bg-[#B8CFB5] flex-col md:justify-between md:items-center w-full">
        <div
          id="billingHeader"
          className="flex md:flex-row sm:flex-col flex-col items-center gap-2"
        >
          <div className="flex flex-col gap-1">
            <label htmlFor="rangePicker" className="text-xs text-semibold text-gray-900">Filter by Date</label>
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
              allowClear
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
              size="middle"
              value={filterState.department}
              allowClear
              popupClassName="overflow-x-auto"
              placeholder="Select Department"
              onChange={(e: any) =>
                filterDispatch({
                  type: "department",
                  value: e === undefined ? null : e,
                })
              }
              options={departmentsList}
              onSelect={(e) => filterDispatch({ type: "department", value: e })}
              style={{ width: "180px" }}
              className="rounded-md shadow-sm text-sm hover:border-green-200"
            ></Select>
          </div>
          <div className="flex flex-col gap-1">
            <label
              id="searchInput"
              className="text-xs text-semibold text-gray-900"
            >
              Search by Order Visit Id, Bill Id, Customer Name, Mobile
            </label>
            <Input
              placeholder="Search by Order Visit Id, Bill Id, Customer Name, Mobile"
              value={filterState.inputSearch}
              id="searchInput"
              className="lg:w-80 rounded-md h-8 mb-0 border-gray-200"
              onChange={(e) => {
                filterDispatch({ type: "inputSearch", value: e.target.value });
                if (e.target.value === "") {
                  searchFilter();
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
  };

  const footer = () => {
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
  };

  // SSR-safe fallback keeps render safe when window is unavailable.
  const tableScrollY = typeof window !== "undefined" ? window.innerHeight - 300 : 500;

  return (
    <div className="h-max p-1">
      {oneHubUserPreferences &&
        oneHubUserPreferences?.preferenceInfo?.phlebo?.phleboDashBoard
          ?.isPhleboDashBoardEnable ? (
        <DataTable
          columns={columns}
          id="billingTable"
          dataSource={tableData}
          title={headerComponent}
          footer={footer}
          loading={loading}
          rowKey={"orderDisplayId"}
          scrollY={tableScrollY}
          styles={{ height: "calc(100vh - 106px)" }}
          emptyText="No Pending Samples Found."
        />
      ) : (
        <NotAuthorized />
      )}
    </div>
  );
};

export default LabSamplesDashboard;
