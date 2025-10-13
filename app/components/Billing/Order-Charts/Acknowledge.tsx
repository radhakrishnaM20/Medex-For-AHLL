import { useEffect, useMemo, useReducer, useState } from "react";
import { Badge, Button, DatePicker, Input, message, Statistic } from "antd";
import moment from "moment";
import { HandCoins } from "lucide-react";

import {
  disableFutureDates,
  formatUnixToDDMMYYYYWithTime,
  roundToTwo,
} from "../../../utilities/commons";
import ahllCashAcknowledgmentService from "../../../services/cashAknowledgement.service";
import patientDepositService from "../../../services/patientDeposit.service";
import DataTable from "../../../common/DataTable/DataTableComponent";
import depositservice from "../../../services/deposit.service";
import { OrderStatistics } from "../../../models/MedexOrder";
import DenominationAcknowledgement from "./Denominations";
import { useAppSelector } from "../../../redux/hooks";
import { PAYMENT_MODES } from "../../../constants";
import { RootState } from "../../../redux/store";
import CashAcknowledgementCharts from "./Graphs/CashAcknowledgementCharts";

const filters = {
  dateRange: [moment().startOf("day"), moment().endOf("day")],
};

const FilterModeForDataReducer = (state: any, action: any) => {
  switch (action.type) {
    case "dateRange":
      return { ...state, dateRange: action.value };
    default:
      return { ...state, ...filters };
  }
};

const { RangePicker } = DatePicker;

const CashAcknowledge = (props: any) => {
  const { role } = props;
  // state variables
  const loggedInUserInfo = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  // component variables
  const [loading, setLoading] = useState<boolean>(true);
  const [datePanel, setDatePanel] = useState<boolean>(false);
  const [showDenominations, setShowDenominations] = useState<boolean>(false);
  const [acknowledgeState, setAcknowledgeState] = useState<any>({
    totalCash: 0,
    acknowledgedCash: 0,
    cashToAcknowledge: 0,
    list: [],
  });
  const [filterState, filterDispatch] = useReducer(
    FilterModeForDataReducer,
    filters
  );
  const [denominations, setDenominations] = useState<Record<number, number>>(
    {}
  );
  const [total, setTotal] = useState(0);

  const availableNotes = [2000, 500, 200, 100, 50, 20, 10, 5, 2, 1];

  // side-effects
  useEffect(() => {
    getAcknowledgements();
  }, []);

  const handleValueChange = (note: number, count: number | null) => {
    const updated = { ...denominations, [note]: count || 0 };
    setDenominations(updated);

    const newTotal = Object.entries(updated).reduce(
      (sum, [key, val]) => sum + Number(key) * Number(val),
      0
    );

    setTotal(newTotal);

    if (newTotal > acknowledgeState.cashToAcknowledge) {
      message.error("Amount cannot exceed Cash to Acknowledge!");
    }
  };

  async function getAcknowledgements() {
    try {
      setLoading(true);
      if (role === OrderStatistics.FACITITY_MANAGER_STATISTICS) {
        let payload: any = {
          facilityId: loggedInUserInfo.decodedTokenInfo.facility.facilityId,
          fromDate: moment(filterState.dateRange[0]).startOf("day").unix(),
          toDate: moment(filterState.dateRange[1]).endOf("day").unix(),
        };

        const ordersResponse: any =
          await ahllCashAcknowledgmentService.getOrdersByResourceId(payload);
        const depositsResponse: any =
          await patientDepositService.getPatientDepositHistories(
            loggedInUserInfo.decodedTokenInfo.facility.facilityId,
            moment(filterState.dateRange[0]).startOf("day").unix(),
            moment(filterState.dateRange[1]).endOf("day").unix()
          );
        const depositHistoryResponse: any =
          await depositservice.getDepositHistories(
            loggedInUserInfo.decodedTokenInfo.facility.facilityId,
            moment(filterState.dateRange[0]).startOf("day").unix(),
            moment(filterState.dateRange[1]).endOf("day").unix()
          );
        const acknowledgeResponse: any =
          await ahllCashAcknowledgmentService.getCashAcknowledgeFilters(
            payload
          );
        const ordersList: any = ordersResponse?.data?.orders;
        const depositHistoryData = depositsResponse.data.depositHistoryData;
        const depositsList = depositHistoryResponse.data.depositData;
        const acknowledgeList: any = acknowledgeResponse?.data?.cashReport;
        // const totalAmount =
        const calculationsRes: any = calculateAmount(
          ordersList,
          depositsList,
          depositHistoryData,
          acknowledgeList
        );
        setAcknowledgeState((prev: any) => ({
          ...prev,
          ...calculationsRes,
          list: acknowledgeList,
        }));
      } else if (role === OrderStatistics.FDE_STATISTICS) {
        let payload: any = {
          facilityId: loggedInUserInfo.decodedTokenInfo.facility.facilityId,
          resourceId: loggedInUserInfo.resourceId,
          fromDate: moment(filterState.dateRange[0]).startOf("day").unix(),
          toDate: moment(filterState.dateRange[1]).endOf("day").unix(),
        };
        const ordersResponse: any =
          await ahllCashAcknowledgmentService.getOrdersByResourceId(payload);
        const depositsResponse: any =
          await patientDepositService.getPatientDepositHistories(
            loggedInUserInfo.decodedTokenInfo.facility.facilityId,
            moment(filterState.dateRange[0]).startOf("day").unix(),
            moment(filterState.dateRange[1]).endOf("day").unix(),
            loggedInUserInfo.resourceId
          );
        const depositHistoryResponse: any =
          await depositservice.getDepositHistories(
            loggedInUserInfo.decodedTokenInfo.facility.facilityId,
            moment(filterState.dateRange[0]).startOf("day").unix(),
            moment(filterState.dateRange[1]).endOf("day").unix(),
            loggedInUserInfo.resourceId
          );
        const acknowledgeResponse: any =
          await ahllCashAcknowledgmentService.getCashAcknowledgeFilters(
            payload
          );
        const ordersList: any = ordersResponse?.data?.orders;
        const depositHistoryData = depositsResponse.data.depositHistoryData;
        const depositsList = depositHistoryResponse.data.depositData;
        const acknowledgeList: any = acknowledgeResponse?.data?.cashReport;
        const calculationsRes: any = calculateAmount(
          ordersList,
          depositsList,
          depositHistoryData,
          acknowledgeList
        );
        setAcknowledgeState((prev: any) => ({
          ...prev,
          ...calculationsRes,
          list: acknowledgeList,
        }));
      }
    } catch (error: any) {
      console.error(error);
      message.error(`Something went wrong. Try again.`, 2);
    } finally {
      setLoading(false);
    }
  }

  function calculateAmount(
    orders: any,
    deposits: any,
    depositHistory: any,
    ackList: any
  ) {
    // Flatten all payments
    const allPayments = [
      ...(orders?.flatMap((o: any) => o?.payments || []) || []),
      ...(deposits?.flatMap((d: any) => d?.payments || []) || []),
      ...(depositHistory?.flatMap((d: any) =>
        d?.paymentInfo && d?.transactionType === "credit" ? d.paymentInfo : []
      ) || []),
    ];

    const startDate = moment(filterState.dateRange[0]).startOf("day").unix();
    const endDate = moment(filterState.dateRange[1]).endOf("day").unix();
    let totalCashPaymentAmount: number = 0;
    let acknowledgedCash: number = 0;
    if (role === OrderStatistics.FDE_STATISTICS) {
      totalCashPaymentAmount = allPayments
        .filter(
          (p) =>
            p?.paymentGateway === PAYMENT_MODES?.CASH &&
            p?.paymentDate >= startDate &&
            p?.paymentDate <= endDate &&
            p?.paymentReceivedBy === loggedInUserInfo?.resourceId
        )
        .reduce(
          (total: any, payment: any) => total + payment.paymentAmount / 100,
          0
        );
      if (ackList.length > 0) {
        let fdeTableDataForAcknowledged = ackList
          ?.filter(
            (report: any) =>
              report?.acknowledgeStatus === "acknowledged" ||
              (report?.acknowledgeStatus === "Collected" &&
                report.acknowledgedBy?.resourceId ===
                  loggedInUserInfo?.resourceId)
          )
          ?.sort(
            (a: any, b: any) =>
              b.cashAcknowledgeTimeStamp - a.cashAcknowledgeTimeStamp
          );

        acknowledgedCash = fdeTableDataForAcknowledged?.reduce(
          (accumulator: any, items: any) => {
            return (
              accumulator +
              Number(items?.roundOffAmount ? items?.roundOffAmount : 0)
            );
          },
          0
        );
      }
    }
    if (role === OrderStatistics.FACITITY_MANAGER_STATISTICS) {
      let list: any = ackList.filter(
        (item: any) => item.acknowledgeStatus === "Collected"
      );
      totalCashPaymentAmount = list.reduce(
        (accm: any, item: any) =>
          (accm += item.roundOffAmount || item.receivedAmount),
        0
      );
      let transFerList: any = ackList.filter(
        (item: any) => item.acknowledgeStatus === "transfered"
      );
      acknowledgedCash = transFerList.reduce(
        (accm: any, item: any) =>
          (accm += item.roundOffAmount || item.receivedAmount),
        0
      );
    }
    return {
      totalCash: totalCashPaymentAmount,
      acknowledgedCash: acknowledgedCash,
      cashToAcknowledge: totalCashPaymentAmount - acknowledgedCash,
    };
  }

  async function handleSubmit(values: any) {
    try {
      setLoading(true);
      const denominationList = Object.entries(denominations)
        .filter(([_, count]) => count > 0)
        .map(([note, count]) => ({
          varient: Number(note),
          count: Number(count),
        }));

      const denominationCount = denominationList.reduce(
        (acc, d) => acc + d.count,
        0
      );
      let payload: any = {
        facilityInfo: {
          facilityId: loggedInUserInfo?.decodedTokenInfo?.facility?.facilityId,
          facilityName:
            loggedInUserInfo?.decodedTokenInfo?.facility?.facilityName,
          facilityType:
            loggedInUserInfo?.decodedTokenInfo?.facility?.facilityType,
        },
        acknowledgedBy: {
          resourceId: loggedInUserInfo?.decodedTokenInfo?.sub,
          name: loggedInUserInfo?.user_metadata?.fullName,
          email: loggedInUserInfo?.decodedTokenInfo?.email,
        },
        acknowledgeStatus:
          role === OrderStatistics.FDE_STATISTICS
            ? "acknowledged"
            : "transfered",
        denominations: denominationList,
        totalCashReset: roundToTwo(
          acknowledgeState.cashToAcknowledge - values.total
        ),
        denominationCount: denominationCount,
        totalCash: acknowledgeState.totalCash,
        expectedCash: acknowledgeState.cashToAcknowledge,
        availableCash: values.total,
        receivedAmount: values.total,
        roundOffAmount: values.roundOffAmount || values.total,
        receivedAt: moment().unix(),
        cashAcknowledgeTimeStamp: moment().unix(),
        remarks: values.remarks || "",
      };
      const result: any =
        await ahllCashAcknowledgmentService.createCashAknowledgeDetails({
          acknowledge: payload,
        });
      if (result?.data?.status === "Success") {
        message.success(`Acknowledged Successfully.`, 2);
        setShowDenominations(false);
        setDenominations({});
        setTotal(0);
        await getAcknowledgements();
      }
    } catch (error: any) {
      console.error(error);
      message.error(`Something went wrong. Try again.`, 2);
    } finally {
      setLoading(false);
    }
  }

  const columns: any = useMemo(() => {
    if (role === OrderStatistics.FDE_STATISTICS) {
      return [
        {
          key: "key",
          dataIndex: "key",
          title: "S. No",
          render(value: any, record: any, index: number) {
            return <div className="w-8">{index + 1}</div>;
          },
        },
        {
          key: "acknowledgedBy",
          dataIndex: "acknowledgedBy",
          title: "Acknowledge By",
          render(value: any) {
            return <div className="w-40">{value.name}</div>;
          },
        },
        {
          key: "cashAcknowledgeTimeStamp",
          dataIndex: "cashAcknowledgeTimeStamp",
          title: "Acknowledged At",
          render(value: any) {
            return (
              <div className="w-44">{formatUnixToDDMMYYYYWithTime(value)}</div>
            );
          },
        },
        {
          key: "receivedAmount",
          dataIndex: "receivedAmount",
          title: "Acknowledged Cash",
          render(value: any) {
            return (
              <div className="w-40">
                <Statistic
                  value={value}
                  precision={2}
                  valueStyle={{ fontSize: "14px" }}
                />
              </div>
            );
          },
        },
        {
          key: "roundOffAmount",
          dataIndex: "roundOffAmount",
          title: "Round-Off Amount",
          render(value: any) {
            return (
              <div className="w-40">
                <Statistic
                  value={value}
                  precision={2}
                  valueStyle={{ fontSize: "14px" }}
                />
              </div>
            );
          },
        },
        {
          key: "remarks",
          dataIndex: "remarks",
          title: "Remarks",
          render(value: any) {
            return <div className="w-40">{value || "--"}</div>;
          },
        },
      ];
    }
    return [
      {
        key: "key",
        dataIndex: "key",
        title: "S. No",
        render(value: any, record: any, index: number) {
          return <div className="w-8">{index + 1}</div>;
        },
      },
      {
        key: "acknowledgedBy",
        dataIndex: "acknowledgedBy",
        title: "Acknowledge By",
        render(value: any) {
          return <div className="w-40">{value.name}</div>;
        },
      },
      {
        key: "cashAcknowledgeTimeStamp",
        dataIndex: "cashAcknowledgeTimeStamp",
        title: "Acknowledged At",
        render(value: any) {
          return (
            <div className="w-44">{formatUnixToDDMMYYYYWithTime(value)}</div>
          );
        },
      },
      {
        key: "receivedAmount",
        dataIndex: "receivedAmount",
        title: "Acknowledged Cash",
        render(value: any) {
          return (
            <div className="w-40">
              <Statistic
                value={value}
                precision={2}
                valueStyle={{ fontSize: "14px" }}
              />
            </div>
          );
        },
      },
      {
        key: "roundOffAmount",
        dataIndex: "roundOffAmount",
        title: "Round-Off Amount",
        render(value: any) {
          return (
            <div className="w-40">
              <Statistic
                value={value}
                precision={2}
                valueStyle={{ fontSize: "14px" }}
              />
            </div>
          );
        },
      },
      {
        key: "remarks",
        dataIndex: "remarks",
        title: "Remarks",
        render(value: any) {
          return <div className="w-40">{value || "--"}</div>;
        },
      },
      {
        key: "",
        dataIndex: "remarks",
        title: "Actions",
        align: "center",
        render(value: any, record: any, index: number) {
          if (record.acknowledgeStatus === "Collected") {
            return (
              <Badge
                color="green"
                className="bg-green-50 px-2 border-green-500 border-2 rounded-md"
                text={record.acknowledgeStatus}
              />
            );
          }

          if (record.acknowledgeStatus === "transfered") {
            return (
              <Badge
                color="blue"
                className="bg-blue-50 px-2 border-blue-500 border-2 rounded-md"
                text={"Transferred"}
              />
            );
          }

          async function collectAcknowledge() {
            try {
              setLoading(true);
              let payload: any = {
                ...record,
                acknowledgeStatus: "Collected",
              };
              const result: any =
                await ahllCashAcknowledgmentService.updateCashAcknowledgement(
                  record?.acknowledgmentId,
                  payload
                );
              if (result?.data?.status === "Success") {
                message.success(`Acknowledgement Collected Successfully.`, 2);
                await getAcknowledgements();
              }
            } catch (error: any) {
              console.error(error);
              message.error(`Something went wrong. Try again.`, 2);
            } finally {
              setLoading(false);
            }
          }

          return (
            <div className="w-full">
              <Button
                onClick={() => collectAcknowledge()}
                className="w-full flex items-center justify-center rounded-md text-white font-semibold bg-[#fbb900] border-[#fbb900]"
              >
                Collect
              </Button>
            </div>
          );
        },
      },
    ];
  }, [role]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-between items-center">
        <div className="flex gap-4 items-center">
          <div className="flex flex-col gap-1">
            <label htmlFor="rangePicker" className="font-normal text-md">
              Filter by Date
            </label>
            <RangePicker
              id="rangePicker"
              allowClear={false}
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
            <label htmlFor="getTotal" className="font-normal text-md">
              &nbsp;
            </label>
            <Button
              id="getTotal"
              onClick={() => getAcknowledgements()}
              className="bg-cyan-600 border-cyan-600 text-white font-semibold rounded-md"
            >
              Get Total Cash
            </Button>
          </div>
        </div>
        <div className="flex justify-center gap-8 mt-2 mb-2">
          <Statistic
            loading={loading}
            title="Collected Cash"
            precision={2}
            valueStyle={{
              display: "flex",
              justifyContent: "flex-end",
              fontSize: 18,
            }}
            value={acknowledgeState.totalCash}
            prefix="₹"
          />
          <Statistic
            loading={loading}
            title="Acknowledged Cash"
            precision={2}
            valueStyle={{
              display: "flex",
              justifyContent: "flex-end",
              fontSize: 18,
            }}
            value={acknowledgeState.acknowledgedCash}
            prefix="₹"
          />
          <Statistic
            loading={loading}
            title="Cash to Acknowledge"
            precision={2}
            valueStyle={{
              display: "flex",
              justifyContent: "flex-end",
              fontSize: 18,
              color: "#1677ff",
            }}
            value={acknowledgeState.cashToAcknowledge}
            prefix="₹"
          />
          <div className="flex flex-col">
            <label>&nbsp;</label>
            <Button
              icon={<HandCoins size={18} />}
              disabled={
                acknowledgeState.cashToAcknowledge === 0 ||
                moment().startOf("day").unix() !==
                  moment(filterState.dateRange[0]).startOf("day").unix()
              }
              className="flex items-center gap-2 bg-emerald-500 border-emerald-500 text-white rounded-md"
              onClick={() => setShowDenominations((prev: boolean) => !prev)}
            >
              Acknowledge Cash
            </Button>
          </div>
        </div>
      </div>
      {showDenominations && (
        <DenominationAcknowledgement
          availableNotes={availableNotes}
          denominations={denominations}
          acknowledgeState={acknowledgeState}
          total={total}
          handleValueChange={handleValueChange}
          handleSubmitAcknowledgement={handleSubmit}
        />
      )}
      {acknowledgeState.list.length > 0 && (
        <DataTable
          loading={loading}
          emptyText="No Acknowledgements Found."
          columns={columns}
          dataSource={acknowledgeState.list}
          scrollY={500}
          rowKey={"acknowledgmentId"}
          expandable={{
            expandedRowRender: (record: any) => (
              <div style={{ paddingLeft: 20 }}>
                <b>Denominations:</b>
                <ul>
                  {record.denominations.map((item: any) => (
                    <li key={item.varient}>
                      ₹{item.varient}: {item.count} notes → ₹
                      {Number(item.varient) * item.count}
                    </li>
                  ))}
                </ul>
              </div>
            ),
            rowExpandable: (record: any) => record.denominations.length > 0,
          }}
        />
      )}
      {role === OrderStatistics.FACITITY_MANAGER_STATISTICS && (
        <>
          <CashAcknowledgementCharts data={acknowledgeState.list} />
        </>
      )}
    </div>
  );
};

export default CashAcknowledge;
