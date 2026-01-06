import { useEffect, useState, useReducer } from "react";
import {
  Badge,
  Button,
  Checkbox,
  DatePicker,
  Descriptions,
  Form,
  message,
  Modal,
  Pagination,
  PaginationProps,
  Select,
  TableProps,
  Tooltip,
} from "antd";
import DataTable from "../../common/DataTable/DataTableComponent";
import { SearchIcon, XIcon } from "@heroicons/react/outline";
import { NextRouter, useRouter } from "next/router";
import moment from "moment";

import {
  formatUnixToDDMMYYYYWithTime,
  getDirtyValues,
} from "../../utilities/commons";
import leadsService from "../../services/lead.service";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";
import useDebounce from "../../hooks/useDebounce";
import { PREFERENCE_TYPES } from "../../constants";
import ratecardService from "../../services/ratecards.service";
import usersService from "../../services/users.service";
import { ordersSchema } from "../../schemaFiles/orders";
import { MedexOrderStatus } from "../../models/MedexOrder";
import StatusBadge from "../../common/Status/StatusBadge";
import ordersService from "../../services/orders.service";
import { LeadStatus } from "../../models/Lead";

const filters: any = {
  dateRange: [moment().startOf("day"), moment().endOf("day")],
  selectType: null,
};
const selectOptions = [
  { label: "Created", value: "CREATED", color: "#22c55e" },
  { label: "Converted", value: "CONVERTED", color: "oklch(79.5% 0.184 86.047)" },
  { label: "Completed", value: "COMPLETED", color: "#3b82f6" },
  { label: "Cancelled", value: "CANCELLED", color: "oklch(63.7% 0.237 25.331)" },
];

const FilterModeForDataReducer = (state: any, action: any) => {
  switch (action.type) {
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

const { RangePicker } = DatePicker;
const { Option } = Select;

function LeadsDashboard(props: any) {
  const { prefInfo } = props;
  const [form] = Form.useForm();
  const router: NextRouter = useRouter();
  // state variables
  const getScopes = useAppSelector((state: RootState) => state.preferences);
  const { decodedTokenInfo } = useAppSelector((state: RootState) => state.loggedInUserInfo);
  // component variables
  const [showModal, setShowModal] = useState<boolean>(false);
  const [rawLeads, setRawLeads] = useState<any[]>([]);
  const [leadsList, setLeadsList] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [viewLead, setViewLead] = useState<any>(null);
  const [datePanel, setDatePanel] = useState<boolean>(false);
  const [rateCards, setRateCards] = useState<any[]>([]);
  const [filterState, filterDispatch] = useReducer(
    FilterModeForDataReducer,
    filters
  );
  const [paginationState, paginationDispatch] = useReducer(
    paginationReducerFn,
    paginationData
  );
  const [showButtons, setShowButtons] = useState<any>({
    convert: false,
    print: false,
  });

  const columns: TableProps<any>["columns"] = [
    {
      key: "key",
      title: "S. No",
      dataIndex: "key",
      fixed: "left",
      render(value, record, index) {
        return <div className="w-12">{value}</div>;
      },
    },
    {
      key: "customerName",
      title: "Patient Name",
      dataIndex: "customerName",
      fixed: "left",
      render(value, record, index) {
        return <div className="w-40">{value}</div>;
      },
    },
    {
      key: "patientUHID",
      title: "Patient UHID",
      dataIndex: "patientUHID",
      render(value, record, index) {
        return <div className="w-36">{value}</div>;
      },
    },
    {
      key: "leadDoctor",
      title: "Lead Doctor",
      dataIndex: "leadDoctor",
      render(value, record, index) {
        return <div className="w-40">{value}</div>;
      },
    },
    {
      key: "appointmentType",
      title: "Appointment Type",
      dataIndex: "appointmentType",
      render(value, record, index) {
        return <div className="w-40"><StatusBadge status={value} /></div>;
      },
    },
    {
      key: "leadDate",
      title: "Lead Date and Time",
      dataIndex: "leadDate",
      render(value, record, index) {
        return (
          <div className="w-44">{formatUnixToDDMMYYYYWithTime(value)}</div>
        );
      },
    },
    {
      key: "status",
      title: "Status",
      dataIndex: "status",
      fixed: "right",
      render(value, record, index) {
        return (
          <StatusBadge status={value} />
        )
      },
    },
    {
      key: "leadId",
      title: "Actions",
      dataIndex: "leadId",
      fixed: "right",
      render(value, record, index) {
        if (record.status === LeadStatus.CREATED) {
          function showLeadInfo() {
            setShowModal(true);
            const leadInfo = rawLeads.find((item: any) => item.leadId === value);
            setViewLead(leadInfo);
          }

          return (
            <Button
              onClick={() => showLeadInfo()}
              disabled={!showButtons.convert}
              className="bg-purple-50 border-purple-500 rounded-md text-purple-500 font-semibold"
            >
              Convert
            </Button>
          );
        }
      },
    },
  ];

  // side-effects
  useEffect(() => {
    getLeadsScopes();
    debouncedFetchProducts({
      from: moment(filters.dateRange[0]).startOf("day").unix(),
      to: moment(filters.dateRange[1]).endOf("day").unix(),
      limit: paginationState.pageSize,
      page: paginationState.currentPage,
    });
  }, [prefInfo]);

  function convertResponseToTableObj(data: any[]): any {
    let tableData: any[] = data?.map((item: any, index: number) => {
      let obj = {
        key: index + 1,
        leadId: item?.leadId,
        visitId: item?.visitId,
        customerName: item.customerInfo?.name || "--",
        appointmentType: item?.appointmentType || "--",
        patientUHID: item.customerInfo.UHID || "--",
        leadDoctor: item?.doctorInfo?.doctorName || "--",
        leadSource: item?.leadType || "--",
        leadDate: item?.leadTime || null,
        status: item?.leadStatus,
      };
      return obj;
    });
    return tableData;
  }

  async function fetchProducts(payload: any): Promise<void> {
    payload = {
      ...payload,
      leadType: "billing",
    };
    const result: any = await leadsService.leadsList(payload);
    let response = convertResponseToTableObj(result?.data?.leads?.list);
    setRawLeads(result?.data?.leads?.list || []);
    paginationDispatch({
      type: "totalItems",
      value: result?.data?.leads?.count,
    });
    setLoading(false);
    setLeadsList(response);
  }

  const debouncedFetchProducts = useDebounce<any>(fetchProducts, 300);

  async function getLeadsScopes() {
    const accessPrefInfo: any = getScopes.find(
      (item: any) => item.preferenceType === PREFERENCE_TYPES.RATE_CARDS
    );
    setShowButtons((prev: any) => ({ ...prev, convert: prefInfo?.preferenceInfo?.leads?.config?.isConvertLeadEnable || false }));
    const rateCardsList: any = accessPrefInfo?.preferenceInfo?.rateCards.map(
      (item: any) => ({ label: item.rateCardName, value: item.rateCardId })
    );
    setRateCards(rateCardsList);
  }

  function searchFilter(): void {
    const { dateRange, selectType } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: paginationState.pageSize,
        page: paginationState.currentPage,
        from: moment(dateRange[0]).startOf("day").unix(),
        to: moment(dateRange[1]).endOf("day").unix(),
        billType: selectType,
      };
    } else {
      payload = {
        from: moment(filters.dateRange[0]).startOf("day").unix(),
        to: moment(filters.dateRange[1]).endOf("day").unix(),
        limit: paginationState.pageSize,
        page: paginationState.currentPage,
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
      limit: paginationState.pageSize,
      page: paginationState.currentPage,
    });
  }

  function leadHeader() {
    return (
      <div className="flex md:flex-row sm:flex-col gap-2 flex-col md:justify-between md:items-center w-full">
        <div className="flex md:flex-row sm:flex-col flex-col items-center gap-2">
          <RangePicker
            className="rounded-md border-gray-200"
            // disabledDate={disableFutureDates}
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
            size="middle"
            value={filterState.selectType}
            allowClear
            popupClassName="overflow-x-auto"
            placeholder="Select Lead Status"
            onChange={(e: any) =>
              filterDispatch({
                type: "selectType",
                value: e === undefined ? null : e,
              })
            }
            onSelect={(e) => filterDispatch({ type: "selectType", value: e })}
            style={{ width: "180px" }}
            className="rounded-md shadow-sm text-sm"
          >
            {selectOptions.map((item: any) => (
              <Option
                label={item.label}
                value={item.value}
                key={item.label}
                className="flex items-center"
              >
                <Tooltip title={item.label}>
                  <div className="flex items-center w-max space-x-2">
                    <span
                      className={`h-2 w-2 rounded-md`}
                      style={{ backgroundColor: item.color }}
                    ></span>
                    <span>{item.label}</span>
                  </div>
                </Tooltip>
              </Option>
            ))}
          </Select>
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

  function handleChange(page: any, pageSize: any): void {
    const { dateRange, selectType } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        limit: pageSize,
        page: page,
        from: moment(dateRange[0]).startOf("day").unix(),
        to: moment(dateRange[1]).endOf("day").unix(),
        billType: selectType,
      };
    } else {
      payload = {
        from: moment(filters.dateRange[0]).startOf("day").unix(),
        to: moment(filters.dateRange[1]).endOf("day").unix(),
        page: page,
        limit: pageSize,
      };
    }
    setLoading(true);
    debouncedFetchProducts(payload);
    paginationDispatch({ type: "currentPage", value: page });
    paginationDispatch({ type: "pageSize", value: pageSize });
  }

  const showTotal: PaginationProps["showTotal"] = (total: number) =>
    `Total ${total} items`;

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

  async function submitForm(values: any) {
    let checkSomeTrue = viewLead.lineItems.some(
      (item: any) => values[`${item.itemId}_isCheck`]
    );
    if (checkSomeTrue) {
      let checkUserInfo: any = await usersService.getUserByUHID(
        viewLead.customerInfo?.UHID
      );
      if (!checkUserInfo) {
        message.error(
          `Patient Details not Found in One Hub. Register Patient Details.`
        );
        router.push(
          `/Registrations/registrationDashboard?prismUHID=${viewLead.customerInfo?.UHID}`
        );
        return;
      } else {
        let orderPayload: any = {
          ...ordersSchema,
          orderType: viewLead.appointmentType,
          customerInfo: {
            medexUID: checkUserInfo?.medexUID || "",
            appUserId: checkUserInfo?.appUserId,
            appUserDisplayId: checkUserInfo?.appUserDisplayId,
            fullName: checkUserInfo?.appUserInfo?.fullName,
            dobInEpoch: checkUserInfo?.appUserInfo?.dobInEpoch,
            gender: checkUserInfo?.appUserInfo?.gender,
            email: checkUserInfo?.appUserInfo?.email,
            phone: checkUserInfo?.appUserInfo?.mobileNumber,
            address:
              checkUserInfo?.appUserInfo?.temporaryAddress?.address ||
              checkUserInfo?.appUserInfo?.permanentAddress?.address ||
              "",
            reg_Date: checkUserInfo?.metaInfo?.createdAt,
            appUserInfo: {
              ...checkUserInfo?.appUserInfo,
            },
          },
          status: MedexOrderStatus.OPEN,
          facilityInfo: {
            facilityId: decodedTokenInfo?.facility?.facilityId,
            facilityName: decodedTokenInfo?.facility?.facilityName,
            facilityCode: decodedTokenInfo?.facility?.facilityCode,
            facilityDisplayId: decodedTokenInfo?.facility?.facilityDisplayId,
            facilityType: decodedTokenInfo?.facility?.facilityType,
          },
          lineItems: [],
        };
        // const result: any = await ordersService.createOrdersData(orderPayload);
        // await leadsService.convertLead({ orderId: result.orderId }, viewLead.leadId);

      }
    } else {
      message.error(`Select at least one line item to proceed.`);
      return;
    }
  }

  const FormRateCardRow = ({ item, rateCards }: any) => {
    // Watch isCheck
    const isChecked = Form.useWatch(`${item.itemId}_isCheck`, form);

    return (
      <div className="grid grid-cols-2 gap-2">
        <Form.Item name={`${item.itemId}_isCheck`} valuePropName="checked">
          <Checkbox>{item.itemName}</Checkbox>
        </Form.Item>
        <Form.Item
          name={`${item.itemId}_ratecard`}
          dependencies={[`${item.itemId}_isCheck`]}
          rules={[
            {
              required: isChecked,
              message: "Rate Card is required",
            },
            {
              async validator(_, value) {
                if (!isChecked) return Promise.resolve();
                if (value) {
                  const check: any = await ratecardService.rateCardSkuByText({
                    searchText: item.itemName,
                    ratecardIds: value,
                  });

                  if (check?.data?.skus) {
                    return Promise.resolve();
                  }

                  return Promise.reject(
                    new Error("Item not found in Rate card")
                  );
                }
                return Promise.resolve();
              },
            },
          ]}
        >
          <Select
            placeholder="Select Rate Card"
            options={rateCards}
            disabled={!isChecked}
            allowClear
          />
        </Form.Item>
      </div>
    );
  };

  return (
    <>
      <div className="bg-white shadow-md">
        <DataTable
          title={leadHeader}
          footer={footer}
          dataSource={leadsList}
          loading={loading}
          rowKey={"leadId"}
          scrollY={500}
          emptyText="No Leads Found"
          columns={columns}
        />
        <Modal
          title={"Lead Info"}
          destroyOnClose
          width={"70%"}
          open={showModal}
          onOk={() => form.submit()}
          okText={
            viewLead?.appointmentType === "retail"
              ? "Create Retail Order"
              : "Create Corporate Order"
          }
          okButtonProps={{
            className: "rounded-md bg-green-600 border-green-600 font-semibold",
          }}
          cancelButtonProps={{
            className:
              "rounded-md bg-white border-gray-300 text-gray-900 font-semibold",
          }}
          onCancel={() => {
            setShowModal(false);
            form.resetFields();
          }}
        >
          <div className="flex flex-col gap-2">
            <Descriptions bordered>
              <Descriptions.Item label={"Patient Name"}>
                {viewLead?.customerInfo?.name || "--"}
              </Descriptions.Item>
              <Descriptions.Item label={"Patient UHID"}>
                {viewLead?.customerInfo?.UHID || "--"}
              </Descriptions.Item>
              <Descriptions.Item label={"Age | Gender"}>
                {viewLead?.customerInfo?.age || "--"} |{" "}
                {viewLead?.customerInfo?.gender || "--"}
              </Descriptions.Item>
              <Descriptions.Item label={"Doctor Name"}>
                {viewLead?.doctorInfo?.doctorName || "--"}
              </Descriptions.Item>
              <Descriptions.Item label={"Doctor Speciality"}>
                {viewLead?.doctorInfo?.speciality || "--"}
              </Descriptions.Item>
            </Descriptions>
            <div className="font-semibold">LineItems:</div>
            <Form form={form} layout="vertical" onFinish={submitForm}>
              {viewLead?.lineItems?.map((item: any) => (
                <FormRateCardRow
                  key={item.itemId}
                  item={item}
                  rateCards={rateCards}
                />
              ))}
            </Form>
          </div>
        </Modal>
      </div>
    </>
  );
}

export default LeadsDashboard;
