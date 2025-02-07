import { useEffect, useReducer, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import {
  Badge,
  Button,
  ConfigProvider,
  Empty,
  Input,
  Statistic,
  Table,
  TableProps,
  Tooltip,
} from "antd";
import { ArrowCircleRightIcon, SearchIcon, XIcon } from "@heroicons/react/outline";

import PharmacyOrdersService from "../../../../services/pharmacyOrders.service";
import {
  formatUnixToDDMMYYYY,
  getDirtyValues,
} from "../../../../utilities/commons";
import { SampleDataType } from "../../../../types";
import { ApprovalType } from "../../../../models/MedexOrder";
import { useAppSelector } from "../../../../redux/hooks";
import { RootState } from "../../../../redux/store";
import ordersService from "../../../../services/orders.service";
import useDebounce from "../../../../hooks/useDebounce";

import "antd/dist/antd.css";

const filters = { dateRange: "", inputSearch: "" };

const FilterModeForDataReducer = (state: any, action: any) => {
  switch (action.type) {
    case "inputSearch":
      return { ...state, inputSearch: action.value };
    case "dateRange":
      return { ...state, dateRange: action.value };
    default:
      return { ...state, ...filters };
  }
};

const DiscountApproval = () => {
  const router: NextRouter = useRouter();
  const [cancellationInProgress, setCancellationInProgress] = useState([]);
  const [filterState, filterDispatch] = useReducer(
    FilterModeForDataReducer,
    filters
  );

  const columns: TableProps<SampleDataType>["columns"] = [
    {
      title: "S.NO",
      dataIndex: "key",
      key: "key",
      render: (value: any, record: any, index: number) => (
        <div className="min-w-12 w-12 max-w-12">{index + 1}</div>
      ),
      fixed: "left",
    },
    {
      title: "Order ID",
      dataIndex: "orderDisplayId",
      key: "orderDisplayId",
      render: (value: any, record: any) => (
        <div className="min-w-32 w-32">{record.orderDisplayId}</div>
      ),
      fixed: "left",
    },
    {
      title: "Mobile Number",
      dataIndex: "mobileNumber",
      key: "mobileNumber",
      render: (text) => <div className="min-w-32 w-32">{text}</div>,
    },
    {
      title: "Date",
      dataIndex: "date",
      key: "date",
      render: (text) => (
        <div className="min-w-24 w-24">{formatUnixToDDMMYYYY(text)}</div>
      ),
    },
    {
      title: "Customer",
      dataIndex: "customer",
      key: "customer",
      render: (text: string) => (
        <div
          className="min-w-40 w-42 capitalise max-w-60 overflow-hidden text-ellipsis whitespace-nowrap"
          title={text}
        >
          {text}
        </div>
      ),
    },
    {
      title: "Payment",
      dataIndex: "payment",
      className: "w-40",
      key: "payment",
      render(value) {
        switch (value) {
          case "Discount_Pending":
          case "partial_paid":
            return (
              <Badge
                color="yellow"
                text={
                  value === "partial_paid"
                    ? "Partial Paid"
                    : "Discount Approval Pending"
                }
                className={`border-2 border-yellow-500 px-2 bg-yellow-50 text-yellow-500 rounded-md ${
                  value === "partial_paid" ? "w-max" : "w-36"
                }`}
              />
            );
          case "Cancellation_In_Progress":
            return (
              <Badge
                status="warning"
                text="Return In Progress"
                className="border-2 w-36 border-orange-500 px-2 bg-orange-50 text-orange-500 rounded-md"
              />
            );
          case "closed":
          case "cancelled":
            return (
              <Badge
                status="error"
                text="Returned"
                className="border-2 w-max border-red-500 px-2 bg-red-50 text-red-500 rounded-md"
              />
            );
          case "success":
            return (
              <Badge
                status="success"
                text="Success"
                className="border-2 w-max border-green-500 px-2 bg-green-50 text-green-500 rounded-md"
              />
            );
          case "new":
            return (
              <Badge
                status="processing"
                text="Draft"
                className="border-2 w-max border-blue-500 px-2 bg-blue-50 text-blue-500 rounded-md"
              />
            );
          default:
            break;
        }
      },
    },
    {
      title: "Amount Paid",
      dataIndex: "total",
      key: "total",
      render(value: any) {
        return (
          <div className="flex items-center w-24">
            <Statistic
              valueStyle={{ fontSize: "14px" }}
              value={value}
              precision={2}
            />
          </div>
        );
      },
    },
    {
      title: "Items",
      dataIndex: "items",
      key: "items",
      render(value: any) {
        return <div className="min-w-12">{value}</div>;
      },
    },
    {
      title: "Action",
      key: "action",
      fixed: "right",
      render(value: any, record: any, index: number) {
        function handleRouteChange() {
          router.push(
            `/pharmacy/orders/discount/approve?orderId=${record.orderId}`
          );
        }

        return (
          <div className="w-16 flex justify-start gap-2 items-center">
            <Tooltip placement="bottom" title="View Order Info">
              <Button
                onClick={() => handleRouteChange()}
                className="flex items-center justify-center"
                type="text"
                icon={<ArrowCircleRightIcon width={24} height={24} />}
              ></Button>
            </Tooltip>
          </div>
        );
      },
    },
  ];
  const pharmacyOrdersService = new PharmacyOrdersService();
  const [loading, setLoading] = useState<boolean>(false);
  const loggedInUser = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );

  function convertResponseToTableObj(data: any[]): any {
    let tableData: any[] = data?.map((item: any) => {
      let obj = {
        customer: item.customerInfo?.appUserInfo?.fullName || "--",
        prismUHID: item.customerInfo.prismUHID || "",
        mobileNumber: item.customerInfo?.appUserInfo?.mobileNumber || item.customerInfo.phoneNumber,
        date: item.metaInfo.createdAt,
        items: item.lineItems.length,
        orderId: item.orderId,
        billId: item.orderBillId,
        orderDisplayId: item.orderDisplayId,
        payment: item.status,
        changelog: item.changelog,
        total: item.amountPaid,
      };
      return obj;
    });
    return tableData;
  }

  useEffect(() => {
    debouncedFetchProducts({ search: "" });
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);

  const renderEmpty = (componentName: any) => {
    if (componentName === "Table.filter") {
      return (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="No Filter(Custom)"
        />
      );
    }
  };

  async function fetchProducts(payload: any): Promise<void> {
    let approvals: any[] = [];
    let { search = "" } = payload;
    const pharmacyApprovalResponse = await ordersService.pendingApprovalsList(
      loggedInUser.email,
      ApprovalType?.PHARMACY_DISCOUNT_APPROVAL
    );
    const pharmacyApprovalList =
    pharmacyApprovalResponse?.data?.approvalList || [];
    approvals = [...pharmacyApprovalList];
    let cancellationInProgress: any = [...approvals];
    if (search !== "") {
      cancellationInProgress = cancellationInProgress.filter((item: any) => {
        return (
          item.orderDisplayId.toLowerCase().startsWith(search.toLowerCase()) ||
          (item?.customerInfo?.name || item.customerInfo?.appUserInfo?.fullName)
          .toLowerCase()
          .startsWith(search.toLowerCase()) ||
          (item?.customerInfo?.phoneNumber || item?.customerInfo?.appUserInfo?.mobileNumber).includes(search)
        );
      });
    }
    let data = convertResponseToTableObj(cancellationInProgress)
    setCancellationInProgress(
      data
    );
    setLoading(false);
  }

  const debouncedFetchProducts = useDebounce<any>(fetchProducts, 300);

  function searchFilter(): void {
    const { dateRange, inputSearch } = filterState;
    let payload: any = { orderType: "Cancellation_In_Progress" };
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: 10,
        skip: 0,
        dates: dateRange,
        search: inputSearch,
        orderType: "Cancellation_In_Progress",
      };
    }
    setLoading(true);
    debouncedFetchProducts(payload);
  }

  function clearFilters(): void {
    filterDispatch({});
    setLoading(true);
    debouncedFetchProducts({
      search: "",
      orderType: "Cancellation_In_Progress",
    });
  }

  function titleRenderer() {
    return (
      <div className="flex items-center gap-2">
        <Input
          value={filterState.inputSearch}
          className="w-64 rounded-md"
          placeholder="Search"
          onChange={(e) => {
            filterDispatch({ type: "inputSearch", value: e.target.value });
            if (e.target.value === "") {
              setTimeout(() => searchFilter(), 500);
            }
          }}
          onPressEnter={() => searchFilter()}
        />
        <Button
          onClick={() => searchFilter()}
          className="rounded-md flex items-center justify-center"
          icon={<SearchIcon width={20} height={20} />}
        ></Button>
        {getDirtyValues(filters, filterState) && (
          <Button
            onClick={() => clearFilters()}
            className="flex justify-center items-center rounded-md"
            icon={<XIcon width={20} height={20} />}
          ></Button>
        )}
      </div>
    );
  }

  return (
    <div className="m-2 p-2 bg-white shadow-md rounded-md">
      <ConfigProvider renderEmpty={renderEmpty}>
        <Table
          columns={columns}
          loading={loading}
          id="pharmacy_order_table"
          title={titleRenderer}
          rowKey={(record: any) => `${record.itemCode}+${record.batchNo}`}
          bordered
          scroll={{ x: "max-content" }}
          pagination={false}
          dataSource={cancellationInProgress}
          rowClassName={""}
          className="rounded-md h-max"
          locale={{
            emptyText: (
              <div className="flex flex-col items-center justify-center my-4">
                <img src="/icons/emptystate.svg" alt="Empty Icon" width={100} height={100} />
                <span className="font-semibold mt-2 text-gray-900">No Orders Found.</span>
            </div>
            ),
          }}
        />
      </ConfigProvider>
    </div>
  );
};

export default DiscountApproval;
