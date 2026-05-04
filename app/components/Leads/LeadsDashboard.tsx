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
import {
  DiscountType,
  LineItemStatus,
  MedexOrderStatus,
} from "../../models/MedexOrder";
import StatusBadge from "../../common/Status/StatusBadge";
import ordersService from "../../services/orders.service";
import iamService from "../../services/iam.service";
import { Sku_Type } from "../../models/MedexSku";
import { LeadStatus } from "../../models/Lead";

const filters: any = {
  dateRange: [moment().startOf("day"), moment().endOf("day")],
  selectType: null,
};
const selectOptions = [
  { label: "Created", value: "CREATED", color: "#22c55e" },
  { label: "Converted", value: "CONVERTED", color: "#3b82f6" },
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
  const { decodedTokenInfo } = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  // component variables
  const [showModal, setShowModal] = useState<boolean>(false);
  const [checkedKeys, setCheckedKeys] = useState<any>([]);
  const [rawLeads, setRawLeads] = useState<any[]>([]);
  const [leadsList, setLeadsList] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [viewLead, setViewLead] = useState<any>(null);
  const [datePanel, setDatePanel] = useState<boolean>(false);
  const [rateCards, setRateCards] = useState<any[]>([]);
  const [consultationRateCards, setConsultationRateCards] = useState<any[]>([]);
  const [filterState, filterDispatch] = useReducer(
    FilterModeForDataReducer,
    filters
  );
  const [paginationState, paginationDispatch] = useReducer(
    paginationReducerFn,
    paginationData
  );
  const loggedInUser = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  const [parameters, setParameters] = useState<any>([]);
  const [attachmentInfo, setAttachementInfo] = useState<any>([]);
  const [showButtons, setShowButtons] = useState<any>({
    view: false,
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
        return (
          <div className="w-40">
            <StatusBadge status={value} />
          </div>
        );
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
        return <StatusBadge status={value} />;
      },
    },
    {
      key: "leadId",
      title: "Actions",
      dataIndex: "leadId",
      fixed: "right",
      render(value, record, index) {       
        function showLeadInfo() {
          if (record?.status !== LeadStatus?.CREATED) {
            router.push(
              `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/retailBill?orderId=${record?.orderInfo?.orderId}`
            );
          } else {
            setShowModal(true);
            const leadInfo = rawLeads?.find((item: any) => item?.leadId === value);
            setViewLead(leadInfo);
          }
        }

        return (
          <Button
            onClick={() => showLeadInfo()}
            disabled={!showButtons.convert}
            className="bg-purple-50 border-purple-500 rounded-md text-purple-500 font-semibold"
          >
            View
          </Button>
        );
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
  }, []);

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
        orderInfo: item?.orderInfo,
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
    setShowButtons((prev: any) => ({
      ...prev,
      convert:
        prefInfo?.preferenceInfo?.leads?.config?.isConvertLeadEnable || false,
    }));
    const rateCardsList: any = accessPrefInfo?.preferenceInfo?.rateCards.map(
      (item: any) => ({ label: item.rateCardName, value: item.rateCardId })
    );

    const objConsultRateCards: any = getScopes.find(
      (item: any) =>
        item.preferenceType === PREFERENCE_TYPES.CONSULTATION_RATE_CARDS
    );

    const consultRateCardsList: any =
      objConsultRateCards?.preferenceInfo?.rateCards?.map((item: any) => ({
        label: item?.doctorRateCardName,
        value: item?.doctorRateCardId,
      }));

    setRateCards(rateCardsList);
    setConsultationRateCards(consultRateCardsList);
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
    setLoading(true);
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
        setShowModal(false);
        let orderPayload: any = {
          appointmentId: viewLead?.leadId,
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

        // debugger;
        viewLead.lineItems?.forEach(async (objItems: any) => {
          // debugger;
          if (values[`${objItems.itemId}_isCheck`]) {
            orderPayload.lineItems.push({
              itemId: objItems?.itemId,
              ratecardId: values[`${objItems.itemId}_ratecard`],
            });
          }
        });
        console.log(
          orderPayload,
          "orderPayloadorderPayloadorderPayloadorderPayload"
        );
        // const result: any = await ordersService.createOrdersData(orderPayload);
        const obj = await leadsService.convertCCLead(orderPayload);
        if (obj?.data?.orderId) {
          message.success(`lead is converted successfully...!!!`);
          // debugger;
          router.push({
            pathname: "../billing/retailBill",
            query: { orderId: obj?.data?.orderId },
          });
        } else {
          message.warning(`${obj}`);
        }
        setLoading(false);
        return;

        //#region
        // let items: any = {};
        // if (objItems?.itemCategory !== 'doctor_consultation') {
        // items = await ratecardService.getDoctorsFromRatecardByText(
        //     values[`${objItems.itemId}_ratecard`],
        //     "", null, objItems.itemId
        //   )
        // } else {
        //   debugger;
        // const getSkuData = await iamService.getSkuDetailsFromSkuIdAndRateCardId(
        //     values[`${objItems.itemId}_ratecard`],
        //     objItems.itemId
        //   );
        //   debugger;
        //   items = getSkuData?.data?.ratecardSku;
        // }

        // if (items?.sku?.parameters?.length > 0) {
        //   items?.sku?.parameters?.map((params: any) => {
        //     let objparamsSchema: any = {
        //       parameterType: params,
        //       parameterValue: "",
        //     };
        //     parameters.push(objparamsSchema);
        //     objparamsSchema = {
        //       parameterType: "",
        //       parameterValue: "",
        //     };
        //   });
        //   setParameters(parameters);
        // }

        // if (items?.sku?.attachments?.length > 0) {
        //   items?.sku?.attachments?.map((params: any) => {
        //     let objAttachsSchema = {
        //       documentType: params,
        //       documentUrl: "",
        //     };
        //     attachmentInfo.push(objAttachsSchema);
        //     objAttachsSchema = {
        //       documentType: "",
        //       documentUrl: "",
        //     };
        //   });
        //   setAttachementInfo(attachmentInfo);
        // }
        // const group: any = {
        //   groupId: items?.skuGroup?.skuGroupId
        //     ? items?.skuGroup?.skuGroupId
        //     : items?.sku?.skuGroup?.skuGroupId,
        //   groupName: items?.skuGroup?.skuGroupName
        //     ? items?.skuGroup?.skuGroupName
        //     : items?.sku?.skuGroup?.skuGroupName
        //       ? items?.sku?.skuGroup?.skuGroupName
        //       : "Consultation",
        //   sacNumber: items?.sku?.sacCode
        //     ? items?.sku?.sacCode
        //     : items?.sku?.skuGroup?.sacNumber,
        // };

        // const subGroup = {
        //   subGroupId: items?.skuSubGroup?.skuSubGroupId
        //     ? items?.skuSubGroup?.skuSubGroupId
        //     : items?.sku?.skuSubGroup?.skuSubGroupId,
        //   subGroupName: items?.skuSubGroup?.skuSubGroupName
        //     ? items?.skuSubGroup?.skuSubGroupName
        //     : items?.sku?.skuSubGroup?.skuSubGroupName
        //       ? items?.sku?.skuSubGroup?.skuSubGroupName
        //       : items?.speciality,
        // };

        // const targetFacilityInfo = items?.targetFacilityInfo?.facilityId
        //   ? items?.targetFacilityInfo
        //   : {
        //     facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        //     facilityName:
        //       loggedInUser?.decodedTokenInfo?.facility?.facilityName,
        //     facilityDisplayId:
        //       loggedInUser?.decodedTokenInfo?.facility?.facilityDisplayId,
        //     facilityCode:
        //       loggedInUser?.decodedTokenInfo?.facility?.facilityCode,
        //   };
        // const chargeHeadInfo = {
        //   chargeHeadId: items?.sku?.chargeHeadInfo?.chargeHeadId
        //     ? items?.sku?.chargeHeadInfo?.chargeHeadId
        //     : items?.chargeHeadInfo?.chargeHeadId,
        //   chargeHeadName: items?.sku?.chargeHeadInfo?.chargeHeadName
        //     ? items?.sku?.chargeHeadInfo?.chargeHeadName
        //     : items?.chargeHeadInfo?.chargeHeadName,
        // };
        // const careProviderInfo = {
        //   careProviderId: items?.doctorId,
        //   careProviderName: items?.doctorName,
        //   careProviderDisplayId: items?.doctorDisplayId,
        //   specialityInfo: {
        //     specialityId: items?.specialityInfo?.specialityId,
        //     specialityName: items?.specialityInfo?.specialityName
        //       ? items?.specialityInfo?.specialityName
        //       : items?.speciality,
        //   },
        //   visitType: items?.typeOfVisit,
        // };

        // let discountApplicableInfo = {
        //   isDiscountApplicable: items?.sku?.isDiscountApplicable
        //     ? items?.sku?.isDiscountApplicable
        //     : items?.isDiscountApplicable
        //       ? items?.isDiscountApplicable
        //       : false,
        //   discountType: DiscountType.PERCENTAGE,
        //   discount: items?.sku?.discountPercent ? items?.sku?.discountPercent : 0,
        // };

        // let lineItemsSchema: any = {
        //   rateCardInfo: {
        //     rateCardId: items?.rateCardId,
        //     rateCardName: items?.rateCardName,
        //   },

        //   itemId: items?.skuId
        //     ? items?.skuId
        //     : items?.sku?.skuId
        //       ? items?.sku?.skuId
        //       : items?.doctorId,
        //   itemName: items?.skuName
        //     ? items?.skuName
        //     : items?.sku?.skuName
        //       ? items?.sku?.skuName
        //       : items?.doctorName,
        //   itemCode: items?.skuCode ? items?.skuCode : items?.sku?.skuCode,
        //   itemDisplayId: items?.doctorDisplayId
        //     ? items?.doctorDisplayId
        //     : items?.skuDisplayId
        //       ? items?.skuDisplayId
        //       : items?.sku?.skuDisplayId,
        //   isIncrementAllowed: items?.isIncrementAllowed
        //     ? items?.isIncrementAllowed
        //     : items?.sku?.isIncrementAllowed,
        //   isDecrementAllowed: items?.isDecrementAllowed
        //     ? items?.isDecrementAllowed
        //     : items?.sku?.isDecrementAllowed,
        //   consumptionItems: items?.sku?.consumptionItems,
        //   itemDescription: items?.skuDescription
        //     ? items?.skuDescription
        //     : items?.sku?.skuDescription,
        //   itemType: items?.sku?.skuType ? items?.sku?.skuType : items?.skuType,
        //   serviceType: items?.sku?.serviceType
        //     ? items?.sku?.serviceType
        //     : items?.serviceType,
        //   chargeHeadInfo: chargeHeadInfo,
        //   sampleTypeInfo: {
        //     sampleTypeId: items?.sku?.sampleTypeInfo?.sampleTypeId
        //       ? items?.sku?.sampleTypeInfo?.sampleTypeId
        //       : items?.sampleTypeInfo?.sampleTypeId,
        //     sampleTypeName: items?.sku?.sampleTypeInfo?.sampleTypeName
        //       ? items?.sku?.sampleTypeInfo?.sampleTypeName
        //       : items?.sampleTypeInfo?.sampleTypeName,
        //   },
        //   departmentInfo: {
        //     departmentId: items?.sku?.departmentInfo?.departmentId
        //       ? items?.sku?.departmentInfo?.departmentId
        //       : items?.departmentInfo?.departmentId,
        //     departmentName: items?.sku?.departmentInfo?.departmentName
        //       ? items?.sku?.departmentInfo?.departmentName
        //       : items?.departmentInfo?.departmentName,
        //   },
        //   contrast: items?.sku?.contrast,
        //   requiredFilms: items?.sku?.requiredFilms,
        //   suggestedScmItems: items?.sku?.suggestedScmItems,
        //   filmsUsed: items?.sku?.filmsUsed,
        //   isHomeCollectionApplicable: items?.sku?.isHomeCollectionApplicable,
        //   isConsentRequired: items?.sku?.isConsentRequired,
        //   isCombinedTest: items?.sku?.isCombinedTest,
        //   careProviderInfo: careProviderInfo,
        //   status: LineItemStatus.CREATED,
        //   cancelRequestRaised: false,
        //   parameters: parameters,
        //   attachments: attachmentInfo,
        //   inclusions: items?.sku?.inclusions
        //     ? items?.sku?.inclusions
        //     : items?.inclusions
        //       ? items?.inclusions
        //       : [],

        //   unitPrice: items?.sku?.skuPrice,
        //   quantity: items?.skuQuantity ? items?.sku?.itemQuantity : 1,
        //   price:
        //     items?.skuPrice * (items?.quantity ? items?.quantity : 1)
        //       ? items?.skuPrice * (items?.quantity ? items?.quantity : 1)
        //       : items?.sku?.skuPrice
        //         ? items?.sku?.skuPrice *
        //         (items?.sku?.quantity ? items?.sku?.quantity : 1)
        //         : items?.visitCharge * 1
        //           ? items?.visitCharge * 1
        //           : items?.skuPrice,
        //   group: group,
        //   subGroup: subGroup,
        //   taxGroupInfo: {
        //     taxGroupId: items?.sku?.taxGroup?.taxGroupId
        //       ? items?.sku?.taxGroup?.taxGroupId
        //       : items?.taxGroup?.taxGroupId,
        //     taxGroupName: items?.sku?.taxGroup?.taxGroupName
        //       ? items?.sku?.taxGroup?.taxGroupName
        //       : items?.taxGroup?.taxGroupName,
        //   },
        //   priceAfterDiscount:
        //     items?.sku?.isDiscountApplicable &&
        //       items?.sku?.discountPercent
        //       ? items?.sku?.skuPrice * items?.sku?.skuQuantity -
        //       (items?.sku?.skuPrice *
        //         items?.sku?.skuQuantity *
        //         items?.sku?.discountPercent) /
        //       100
        //       : items?.sku?.skuPrice
        //         ? items?.sku?.skuPrice
        //         : items?.visitCharge,
        //   discountInfo: discountApplicableInfo,
        //   targetFacilityInfo: targetFacilityInfo,
        //   remarks: "",
        //   isCancelledAfterPostBill: false,
        //   taxAmount: 0,
        //   taxAfterDiscount: 0,
        //   sponsorshipAmount: 0,
        //   baseUnitPrice: items?.sku?.skuPrice,
        //   discountAmount: 0,
        //   sponsorshipInfo: {
        //     sponsorship: '',
        //     // selectedAgreement?.sponsershipPercentage
        //     //   ? selectedAgreement?.sponsershipPercentage
        //     //   : selectedAgreement?.sponsorshipPercent,
        //   },
        //   packageCategory: items?.sku?.packageCategory,
        //   isZenApplicable: items?.sku?.isZenApplicable,
        // };

        // if (lineItemsSchema.isIncrementAllowed === true) {
        //   lineItemsSchema.minimumUnitPrice = lineItemsSchema?.unitPrice;
        // }
        // if (lineItemsSchema.isDecrementAllowed === true) {
        //   lineItemsSchema.maximumUnitPrice = lineItemsSchema?.unitPrice;
        // }

        // if (
        //   items?.sku?.skuType === Sku_Type.PACKAGE ||
        //   items?.sku?.skuType === Sku_Type?.PROHEALTH_PACKAGE
        // ) {
        //   let inclusions: any = [];
        //   for (let j = 0; j < items?.sku?.inclusions?.length; j++) {
        //     let objInclusionsSchema: any = {};
        //     objInclusionsSchema.itemDisplayId =
        //       items?.sku?.inclusions?.[j]?.skuDisplayId;
        //     objInclusionsSchema.itemId = items?.sku?.inclusions?.[j]?.skuId;
        //     objInclusionsSchema.itemName = items?.sku?.inclusions?.[j]?.skuName;
        //     objInclusionsSchema.itemCode = items?.sku?.inclusions?.[j]?.skuCode;
        //     objInclusionsSchema.isCombinedTest =
        //       items?.sku?.inclusions?.[j]?.isCombinedTest;
        //     objInclusionsSchema.isConsentRequired =
        //       items?.sku?.inclusions?.[j]?.isConsentRequired;
        //     objInclusionsSchema.chargeHeadInfo =
        //       items?.sku?.inclusions?.[j]?.chargeHeadInfo;
        //     objInclusionsSchema.itemDescription =
        //       items?.sku?.inclusions?.[j]?.skuDescription;
        //     objInclusionsSchema.itemType = items?.sku?.inclusions?.[j]?.skuType;
        //     objInclusionsSchema.status = LineItemStatus.CREATED;
        //     (objInclusionsSchema.cancelRequestRaised = false),
        //       (objInclusionsSchema.statusLog = []);
        //     objInclusionsSchema.unitPrice =
        //       items?.sku?.inclusions?.[j]?.skuPrice;
        //     objInclusionsSchema.quantity = items?.sku?.inclusions?.[j]?.quantity
        //       ? items?.sku?.inclusions?.[j]?.quantity
        //       : 1;
        //     (objInclusionsSchema.requiredFilms =
        //       items?.sku?.inclusions?.[j]?.requiredFilms),
        //       (objInclusionsSchema.suggestedScmItems =
        //         items?.sku?.inclusions?.[j]?.suggestedScmItems),
        //       (objInclusionsSchema.price =
        //         items?.sku?.inclusions?.[j]?.skuPrice * 1);
        //     objInclusionsSchema.group = {
        //       groupId: items?.sku?.inclusions?.[j]?.skuGroup?.skuGroupId,
        //       groupName: items?.sku?.inclusions?.[j]?.skuGroup?.skuGroupName,
        //     };
        //     objInclusionsSchema.subGroup = {
        //       subGroupId:
        //         items?.sku?.inclusions?.[j]?.skuSubGroup?.skuSubGroupId,
        //       subGroupName:
        //         items?.sku?.inclusions?.[j]?.skuSubGroup?.skuSubGroupName,
        //     };

        //     objInclusionsSchema.taxGroupInfo = items?.sku?.inclusions?.[j]
        //       .taxGroup
        //       ? items?.sku?.inclusions?.[j].taxGroup
        //       : "";
        //     (objInclusionsSchema.serviceType = items?.sku?.inclusions?.[j]
        //       ?.serviceType
        //       ? items?.sku?.inclusions?.[j]?.serviceType
        //       : items?.inclusions?.[j].serviceType),
        //       (objInclusionsSchema.sampleTypeInfo = {
        //         sampleTypeId: items?.sku?.inclusions?.[j]?.sampleTypeInfo
        //           ?.sampleTypeId
        //           ? items?.sku?.inclusions?.[j]?.sampleTypeInfo?.sampleTypeId
        //           : items?.inclusions?.[j].sampleTypeInfo?.sampleTypeId,
        //         sampleTypeName: items?.sku?.inclusions?.[j]?.sampleTypeInfo
        //           ?.sampleTypeName
        //           ? items?.sku?.inclusions?.[j]?.sampleTypeInfo?.sampleTypeName
        //           : items?.inclusions?.[j].sampleTypeInfo?.sampleTypeName,
        //       }),
        //       (objInclusionsSchema.departmentInfo = {
        //         departmentId: items?.sku?.inclusions?.[j]?.departmentInfo
        //           ?.departmentId
        //           ? items?.sku?.inclusions?.[j]?.departmentInfo?.departmentId
        //           : items?.inclusions?.[j].departmentInfo?.departmentId,
        //         departmentName: items?.sku?.inclusions?.[j]?.departmentInfo
        //           ?.departmentName
        //           ? items?.sku?.inclusions?.[j]?.departmentInfo?.departmentName
        //           : items?.inclusions?.[j].departmentInfo?.departmentName,
        //       }),
        //       (objInclusionsSchema.taxGroupInfo = items?.sku?.inclusions?.[j]
        //         .taxGroup
        //         ? items?.sku?.inclusions?.[j].taxGroup
        //         : "");
        //     inclusions.push(objInclusionsSchema);
        //   }

        //   lineItemsSchema.inclusions = inclusions;
        // }

        // orderPayload.lineItems.push({ ...lineItemsSchema });
        //#endregion
      }
    } else {
      message.error(`Select at least one line item to proceed.`);
      return;
    }
  }

  const FormRateCardRow = ({ item, rateCards, consultationRateCards }: any) => {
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
                if (value && item?.itemCategory !== "doctor_consultation") {
                  const check: any = await ratecardService.rateCardSkuByText({
                    searchText: item.itemName,
                    ratecardIds: value,
                  });

                  if (check?.data?.skus?.length > 0) {
                    return Promise.resolve();
                  }

                  return Promise.reject(
                    new Error("Item not found in Rate card")
                  );
                } else if (
                  value &&
                  item?.itemCategory === "doctor_consultation"
                ) {
                  const check: any =
                    await ratecardService.getConsultationDetailsByDoctorId(
                      value,
                      loggedInUser?.clientId,
                      item.itemId
                    );

                  if (check?.data?.ratecards?.length > 0) {
                    return Promise.resolve();
                  }

                  return Promise.reject(
                    new Error("Item not found in Consultation Rate card")
                  );
                }
                return Promise.resolve();
              },
            },
          ]}
        >
          {item?.itemCategory !== "doctor_consultation" ? (
            <Select
              placeholder="Select Rate Card"
              options={rateCards}
              disabled={!isChecked}
              allowClear
            />
          ) : (
            <Select
              placeholder="Select Rate Card"
              options={consultationRateCards}
              disabled={!isChecked}
              allowClear
            />
          )}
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
          onOk={() => {
            form.submit();
            setShowModal(false);
          }}
          okText={
            "Create Order"
            // viewLead?.appointmentType === "retail"
            //   ? "Create Retail Order"
            //   : "Create Corporate Order"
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
                  consultationRateCards={consultationRateCards}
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
