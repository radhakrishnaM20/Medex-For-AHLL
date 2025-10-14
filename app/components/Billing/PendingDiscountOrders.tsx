import { useEffect, useReducer, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import {
  Button,
  Input,
  Pagination,
  PaginationProps,
  Statistic,
  TableProps,
  Tooltip,
} from "antd";
import {
  ArrowCircleRightIcon,
  SearchIcon,
  XIcon,
} from "@heroicons/react/outline";

import { formatUnixToDDMMYYYY, getDirtyValues } from "../../utilities/commons";
import { ApprovalType, MedexOrderStatus } from "../../models/MedexOrder";
import DataTable from "../../common/DataTable/DataTableComponent";
import StatusBadge from "../../common/Status/StatusBadge";
import ordersService from "../../services/orders.service";
import { useAppSelector } from "../../redux/hooks";
import useDebounce from "../../hooks/useDebounce";
import { RootState } from "../../redux/store";

import "antd/dist/antd.css";

type PaginationData = {
  currentPage: number;
  pageSize: number;
  totalItems: number;
};

const filters = {
  inputSearch: null
};

const FilterModeForDataReducer = (state: any, action: any) => {
  switch (action.type) {
    case "inputSearch":
      return { ...state, inputSearch: action.value };
    default:
      return { ...state, ...filters };
  }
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

const PendingDiscountOrders = () => {
  const router: NextRouter = useRouter();
  const [loading, setLoading] = useState<boolean>(true);
  const [tableData, setTableData] = useState<any[]>([]);
  const [filterState, filterDispatch] = useReducer(FilterModeForDataReducer, filters);
  const [paginationState, paginationDispatch] = useReducer(paginationReducerFn, paginationData);
  const debouncedFetchProcedures = useDebounce<any>(fetchProcedures, 300);
  const loggedInUser = useAppSelector((state: RootState) => state.loggedInUserInfo);

  function convertRepsonseToTableObj(data: any) {
    let arr: any[] = [];
    data.forEach((item: any) => {
      let obj: any = {
        id: item.orderId,
        visitId: item.visitDisplayId,
        // billNo: item.orderBillId,
        openDate: item.openInfo.openedAt,
        patientName: item.customerInfo.fullName,
        mobileNumber: item.customerInfo.appUserInfo.mobileNumber,
        total: item.totalAfterDiscount,
        orderType: item.orderType,
        status: item.status,
      };
      arr.push(obj);
    });
    return arr;
  }

  useEffect(() => {
    debouncedFetchProcedures({ skip: 1, limit: 10 });
  }, []);

  async function fetchProcedures(payload: any): Promise<void> {
    const result: any = await ordersService.pendingApprovalsList({...payload, status: MedexOrderStatus.DISCOUNT_PENDING, email: loggedInUser.email, approvalType: ApprovalType.DISCOUNT_APPROVAL});
    let response: any = convertRepsonseToTableObj(result.approvalList.data);
    paginationDispatch({
      type: "totalItems",
      value: result.approvalList.totalCount,
    });
    setTableData(response);
    setLoading(false);
  }

  function searchFilter() {
    const { dateRange, inputSearch, orderType } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: paginationState.pageSize,
        skip: paginationState.currentPage,
        search: inputSearch,
      };
    } else {
      payload = {
        limit: paginationState.pageSize,
        skip: paginationState.currentPage,
      };
    }
    setLoading(true);
    debouncedFetchProcedures(payload);
  }

  function clearFilters() {
    filterDispatch({});
    paginationDispatch({});
    setLoading(true);
    debouncedFetchProcedures({
      limit: paginationState.pageSize,
      skip: paginationState.currentPage,
    });
  }

  const columnsList: TableProps<any>["columns"] = [
    {
      key: "id",
      title: "S.No",
      dataIndex: "id",
      render(value, record, index) {
        return <div className="w-8">{(paginationState.pageSize * (paginationState.currentPage - 1)) + index + 1}</div>;
      },
      fixed: "left",
    },
    {
      key: "visitId",
      title: "Visit Id",
      dataIndex: "visitId",
      render(value, record, index) {
        return <div className="w-28">{value || "--"}</div>;
      },
      fixed: "left",
    },
    // {
    //   key: "billNo",
    //   title: "Bill No.",
    //   dataIndex: "billNo",
    //   render(value, record, index) {
    //     return <div className="w-28">{value || "--"}</div>;
    //   },
    // },
    {
      key: "openDate",
      title: "Open Date",
      dataIndex: "openDate",
      render(value, record, index) {
        return <div className="w-24">{formatUnixToDDMMYYYY(value) || "--"}</div>;
      },
    },
    {
      key: "patientName",
      title: "Patient Name",
      dataIndex: "patientName",
      render(value, record, index) {
        return <div className="w-36">{value || "--"}</div>;
      },
    },
    {
      key: "mobileNumber",
      title: "Mobile Number",
      dataIndex: "mobileNumber",
      render(value, record, index) {
        return <div className="w-28">{value || "--"}</div>;
      },
    },
    {
      key: "total",
      title: "Order Price",
      dataIndex: "total",
      render(value, record, index) {
        return <div className="w-28"><Statistic
            prefix={"₹"}
            valueStyle={{ fontSize: "14px" }}
            value={value || 0}
            precision={2}
          /></div>;
      },
    },
    {
      key: "orderType",
      title: "Order Type",
      dataIndex: "orderType",
      render(value, record, index) {
        return <div className="w-24"><StatusBadge status={value} /></div>;
      },
    },
    {
      key: "status",
      title: "Status",
      dataIndex: "status",
      fixed: "right",
      render(value, record, index) {
        return (
          <div className="w-40">
            <StatusBadge status={value} />
          </div>
        );
      },
    },
    {
      key: "actions",
      title: "Actions",
      dataIndex: "actions",
      fixed: "right",
      render(value, record, index) {
        return (
          <Tooltip title="View Order Info">
            <Button
              className="flex items-center justify-center w-20"
              type="text"
              icon={<ArrowCircleRightIcon width={24} height={24} />}
              onClick={() =>
                router.push(
                  `/billing/discountApprovalPage?orderId=${record.id}&resetButtonDisable=${true}`
                )
              }
            ></Button>
          </Tooltip>
        );
      },
    },
  ];

  const title = () => (
    <div className="flex md:flex-row sm:flex-col gap-2 flex-col md:justify-between md:items-center w-full">
      <div className="flex md:flex-row sm:flex-col flex-col items-center gap-2">
        <Input
          placeholder="Search by Visit Id, Patient Name, Mobile No"
          value={filterState.inputSearch}
          className="lg:w-96 rounded-md h-8 mb-0 border-gray-200"
          onChange={(e) => {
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

  const showTotal: PaginationProps["showTotal"] = (total: number) => `Total ${total} items`;

  const handleChange = (page: any, pageSize: any): void => {
    const { dateRange, inputSearch, orderType } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: pageSize,
        skip: page,
        search: inputSearch,
      };
    } else {
      payload = {
        skip: page,
        limit: pageSize,
      };
    }
    setLoading(true);
    debouncedFetchProcedures(payload);
    paginationDispatch({ type: "currentPage", value: page });
    paginationDispatch({ type: "pageSize", value: pageSize });
  };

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

  return (
    <div className="flex-1 overflow-auto">
      <DataTable
        title={title}
        footer={null}
        loading={loading}
        rowKey={(item: any) => `${item.id}`}
        columns={columnsList}
        dataSource={tableData}
        emptyText="No Data Found"
        scrollY={window.innerHeight - 400}
        styles={{ height: "calc(100vh - 256px)" }}
      />
      {footer()}
    </div>
  );
};

export default PendingDiscountOrders;
