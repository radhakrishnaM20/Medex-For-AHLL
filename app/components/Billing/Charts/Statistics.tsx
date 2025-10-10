import { useEffect, useReducer, useState } from "react";
import { Button, Card, Col, DatePicker, message, Row, Statistic } from "antd";
import moment from "moment";

import { disableFutureDates } from "../../../utilities/commons";
import { MedexOrderType, OrderStatistics } from "../../../models/MedexOrder";
import { useAppSelector } from "../../../redux/hooks";
import { RootState } from "../../../redux/store";
import ahllCashAcknowledgmentService from "../../../services/cashAknowledgement.service";
import patientDepositService from "../../../services/patientDeposit.service";
import depositservice from "../../../services/deposit.service";
import { PAYMENT_MODES } from "../../../constants";
import PaymentBarChart from "./Graphs/PaymentBarCharts";
import OrderStatusHistogram from "./Graphs/OrderStatusHistogram";
import PaymentDonutChart from "./Graphs/PaymentDonutChart";
import OrdersDonutChart from "./Graphs/OrdersDonutChart";

const { RangePicker } = DatePicker;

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

const Statistics = (props: any) => {
  const { role } = props;
  // state variables
  const loggedInUserInfo = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  // component variables
  const [loading, setLoading] = useState<boolean>(true);
  const [datePanel, setDatePanel] = useState<boolean>(false);
  const [statistics, setStatistics] = useState<any>({
    orders: [],
    ordersByType: {
      "Retail Orders": 0,
      "Corporate Orders": 0,
      "Deposit Service": 0,
      "Deposit Patient History": 0,
      "Deposit Adjusted": 0,
      "Cancelled/ Refunded": 0,
    },
    statisticsCount: {
      orders: 0,
      depositService: 0,
      depositServiceHistory: 0,
      totalPrice: 0,
    },
    paymodesList: [],
  });
  const [filterState, filterDispatch] = useReducer(
    FilterModeForDataReducer,
    filters
  );

  // side-effects
  useEffect(() => {
    getStatistics();
  }, [role]);

  async function returnAmountBasedOnOrderType(
    orders: any,
    deposits: any,
    depositHistoryData: any,
    creditNotes: any,
    refundedAmount: any,
    filter: any
  ) {
    try {
      const startDate = moment(filter.dateRange[0]).startOf("day").unix();
      const endDate = moment(filter.dateRange[1]).endOf("day").unix();
      const retailOrderTypeCount = orders?.filter(
        (retailsOrders: any) =>
          retailsOrders.orderType === MedexOrderType.RETAIL
      );
      const corporateOrderTypeCount = orders?.filter(
        (corporateOrders: any) =>
          corporateOrders.orderType === MedexOrderType.CORPORATE_AGREEMENT
      );
      const depositPatientHistoryCount = depositHistoryData?.filter(
        (depositService: any) => depositService?.patientDepsoitHistoryId
      );
      let depositServiceCount: any;
      if (role === OrderStatistics?.FACITITY_MANAGER_STATISTICS) {
        let params = {
          facilityId: loggedInUserInfo?.decodedTokenInfo?.facility?.facilityId,
          from: startDate,
          to: endDate,
        };
        depositServiceCount = await depositservice.getDepositListForFDE(params);
      } else if (role === OrderStatistics?.FDE_STATISTICS) {
        let params = {
          facilityId: loggedInUserInfo?.decodedTokenInfo?.facility?.facilityId,
          userBy: loggedInUserInfo?.resourceId,
          from: startDate,
          to: endDate,
        };
        depositServiceCount = await depositservice.getDepositListForFDE(params);
      }
      let retailOrdersAllAmountTotal: number = 0;
      let corporateOrdersAllAmountTotal: number = 0;
      let depositServiceAllAmountTotal: number = 0;
      let depositPatientHistoryAllAmountTotal: number = 0;
      let depositAdjustAllAmountTotal: number = 0;
      if (retailOrderTypeCount.length > 0) {
        retailOrderTypeCount?.map((orders: any) => {
          if (orders?.payments?.length > 0) {
            let orderAmount = orders?.payments?.reduce(
              (accumulator: any, items: any) => {
                if (
                  items?.paymentGateway !== PAYMENT_MODES?.DEPOSITSERVICE &&
                  items?.paymentDate >= startDate &&
                  items?.paymentDate <= endDate
                ) {
                  return (
                    Number(accumulator) + Number(items?.paymentAmount / 100)
                  );
                } else {
                  return Number(accumulator) + 0;
                }
              },
              0
            );

            retailOrdersAllAmountTotal =
              Number(retailOrdersAllAmountTotal) + Number(orderAmount);
          }
        });
      }

      if (corporateOrderTypeCount.length > 0) {
        corporateOrderTypeCount?.map((orders: any) => {
          if (orders?.payments?.length > 0) {
            let orderAmount = orders?.payments?.reduce(
              (accumulator: any, items: any) => {
                if (
                  items?.paymentGateway !== PAYMENT_MODES?.DEPOSITSERVICE &&
                  items?.paymentDate >= startDate &&
                  items?.paymentDate <= endDate
                ) {
                  return (
                    Number(accumulator) + Number(items?.paymentAmount / 100)
                  );
                } else {
                  return Number(accumulator) + 0;
                }
              },
              0
            );

            corporateOrdersAllAmountTotal =
              Number(corporateOrdersAllAmountTotal) + Number(orderAmount);
          }
        });
      }
      if (depositPatientHistoryCount.length > 0) {
        depositPatientHistoryCount?.map((depositHistory: any) => {
          if (depositHistory?.paymentInfo?.length > 0) {
            let depositHistoryAmount = depositHistory?.paymentInfo?.reduce(
              (accumulator: any, items: any) => {
                if (
                  depositHistory?.transactionType === "credit" &&
                  items?.paymentDate >= startDate &&
                  items?.paymentDate <= endDate
                ) {
                  return (
                    Number(accumulator) + Number(items?.paymentAmount / 100)
                  );
                } else {
                  return Number(accumulator);
                }
              },
              0
            );

            depositPatientHistoryAllAmountTotal =
              Number(depositPatientHistoryAllAmountTotal) +
              Number(depositHistoryAmount);
          }
        });
      }

      if (depositPatientHistoryCount.length > 0) {
        depositPatientHistoryCount?.map((depositHistory: any) => {
          if (depositHistory?.paymentInfo?.length > 0) {
            let depositHistoryAmount = depositHistory?.paymentInfo?.reduce(
              (accumulator: any, items: any) => {
                if (
                  depositHistory?.transactionType === "debit" &&
                  items?.paymentDate >= startDate &&
                  items?.paymentDate <= endDate
                ) {
                  return (
                    Number(accumulator) + Number(items?.paymentAmount / 100)
                  );
                } else {
                  return Number(accumulator);
                }
              },
              0
            );

            depositAdjustAllAmountTotal =
              Number(depositAdjustAllAmountTotal) +
              Number(depositHistoryAmount);
          }
        });
      }

      if (depositServiceCount.data?.depositData?.length > 0) {
        let totalPaidAmount = 0;

        // Iterate over each deposit object and sum up the paidAmount
        depositServiceCount.data?.depositData?.forEach((deposit: any) => {
          totalPaidAmount += deposit.paidAmount;
        });
        depositServiceAllAmountTotal = totalPaidAmount;
        // console.log("Total paid amount:", totalPaidAmount);
      }
      return {
        "Retail Orders": retailOrdersAllAmountTotal,
        "Corporate Orders": corporateOrdersAllAmountTotal,
        "Deposit Service": depositServiceAllAmountTotal,
        "Deposit Patient History": depositPatientHistoryAllAmountTotal,
        "Deposit Adjusted": depositAdjustAllAmountTotal,
        "Cancelled/ Refunded": refundedAmount,
      };
    } catch (error: any) {
      console.error(error);
      message.error(`Something went wrong. Try again.`, 2);
    }
  }

  async function calculateAmount(
    orders: any[],
    depositsList: any[],
    depositHistory: any[],
    creditNotes: any[],
    filter: any
  ) {
    // Flatten all payments
    const allPayments = [
      ...(orders?.flatMap((o) => o?.payments || []) || []),
      ...(depositsList?.flatMap((d) => d?.payments || []) || []),
      ...(depositHistory?.flatMap((d) =>
        d?.paymentInfo && d?.transactionType === "credit" ? d.paymentInfo : []
      ) || []),
    ];

    const startDate = moment(filter.dateRange[0]).startOf("day").unix();
    const endDate = moment(filter.dateRange[1]).endOf("day").unix();

    const validPayments = allPayments.filter(
      (p) => p?.paymentDate >= startDate && p?.paymentDate <= endDate
    );

    // Initialize all modes with zero
    const allModes = Object.values(PAYMENT_MODES);
    const totals: Record<string, number> = allModes.reduce(
      (acc, mode) => ({ ...acc, [mode]: 0 }),
      {}
    );

    // Sum payments per mode
    validPayments.forEach((p) => {
      const mode = p?.paymentGateway;
      const amt = Number(p?.paymentAmount || 0) / 100;
      if (mode && totals.hasOwnProperty(mode)) totals[mode] += amt;
    });

    // Compute total paid & refund
    const paidOrdersAmount = validPayments.reduce((sum, p) => {
      if (p?.paymentGateway !== PAYMENT_MODES.DEPOSITSERVICE)
        return sum + Number(p?.paymentAmount || 0) / 100;
      return sum;
    }, 0);

    const refundedPayments =
      creditNotes?.flatMap((c) => c?.refundedInfo || []) || [];

    const refundedAmount = refundedPayments.reduce((sum, r) => {
      if (r?.transactionDate >= startDate && r?.transactionDate <= endDate) {
        return sum + Number(r?.refundedAmount || 0);
      }
      return sum;
    }, 0);

    const finalPaidAmount = paidOrdersAmount - refundedAmount;
    const ordersByType: any = await returnAmountBasedOnOrderType(
      orders,
      depositsList,
      depositHistory,
      creditNotes,
      refundedAmount,
      filter
    );
    return {
      totalsByMode: totals,
      paidOrdersAmount,
      refundedAmount,
      finalPaidAmount,
      ordersByType,
    };
  }

  async function getStatistics() {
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
        const creditNotesResponse =
          await ahllCashAcknowledgmentService.getCreditNotesByResourceId(
            payload
          );
        const ordersList = ordersResponse.data.orders;
        const depositHistoryData = depositsResponse.data.depositHistoryData;
        const depositsList = depositHistoryResponse.data.depositData;
        const creditNotesList: any = creditNotesResponse.data.creditNotes;
        const calculationsVal = await calculateAmount(
          ordersList,
          depositsList,
          depositHistoryData,
          creditNotesList,
          filterState
        );
        setStatistics((prev: any) => ({
          ...prev,
          orders: ordersList,
          statisticsCount: {
            orders: ordersList.length,
            depositService: depositsList.length,
            depositServiceHistory: depositHistoryData.length,
            totalPrice: calculationsVal.finalPaidAmount,
          },
          paymodesList: calculationsVal.totalsByMode,
          ordersByType: calculationsVal.ordersByType,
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
        const creditNotesResponse =
          await ahllCashAcknowledgmentService.getCreditNotesByResourceId(
            payload
          );
        const ordersList = ordersResponse.data.orders;
        const depositHistoryData = depositsResponse.data.depositHistoryData;
        const depositsList = depositHistoryResponse.data.depositData;
        const creditNotesList: any = creditNotesResponse.data.creditNotes;
        const calculationsVal = await calculateAmount(
          ordersList,
          depositsList,
          depositHistoryData,
          creditNotesList,
          filterState
        );
        setStatistics((prev: any) => ({
          ...prev,
          orders: ordersList,
          statisticsCount: {
            orders: ordersList.length,
            depositService: depositsList.length,
            depositServiceHistory: depositHistoryData.length,
            totalPrice: calculationsVal.finalPaidAmount,
          },
          paymodesList: calculationsVal.totalsByMode,
          ordersByType: calculationsVal.ordersByType,
        }));
      }
    } catch (error) {
      console.error(error);
      message.error(`Something went wrong. Try again.`, 2);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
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
          <label htmlFor="button">&nbsp;</label>
          <Button
            id="button"
            onClick={() => getStatistics()}
            className="rounded-md text-white bg-cyan-600 border-cyan-600 font-semibold"
          >
            Get Statistics
          </Button>
        </div>
      </div>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card className="rounded-md" bodyStyle={{ padding: "8px" }}>
            <Statistic
              title="Orders"
              loading={loading}
              value={statistics.statisticsCount.orders}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Card className="rounded-md" bodyStyle={{ padding: "8px" }}>
            <Statistic
              loading={loading}
              title="Deposit Service"
              value={statistics.statisticsCount.depositService}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Card className="rounded-md" bodyStyle={{ padding: "8px" }}>
            <Statistic
              loading={loading}
              title="Deposit Service History"
              value={statistics.statisticsCount.depositServiceHistory}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Card className="rounded-md" bodyStyle={{ padding: "8px" }}>
            <Statistic
              loading={loading}
              title="Total Price"
              value={statistics.statisticsCount.totalPrice}
              precision={2}
              prefix="₹"
            />
          </Card>
        </Col>
      </Row>

      {/* <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card className="rounded-md" bodyStyle={{ padding: "8px" }}>
            <h3 className="text-lg font-semibold mb-2">Revenue Breakdown</h3>
            <OrdersDonutChart
              data={statistics.ordersByType}
              loading={loading}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Card className="rounded-md" bodyStyle={{ padding: "8px" }}>
            <h3 className="text-lg font-semibold mb-2">Orders by Status</h3>
            <OrderStatusHistogram
              orders={statistics.orders}
              loading={loading}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Card className="rounded-md" bodyStyle={{ padding: "8px" }}>
            <h3 className="text-lg font-semibold mb-2">
              Revenue by Payment Mode
            </h3>
            <PaymentBarChart data={statistics.paymodesList} loading={loading} />
          </Card>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Card className="rounded-md" bodyStyle={{ padding: "8px" }}>
            <h3 className="text-lg font-semibold mb-2">
              Payment Amount Distribution
            </h3>
            <PaymentDonutChart
              data={statistics.paymodesList}
              loading={loading}
            />
          </Card>
        </Col>
      </Row> */}

      {/* Order Status Charts */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={24} md={12}>
          <Card className="rounded-md" bodyStyle={{ padding: "8px" }}>
            <h3 className="text-lg font-semibold mb-2">Revenue Breakdown</h3>
            <OrdersDonutChart
              data={statistics.ordersByType}
              loading={loading}
            />
          </Card>
        </Col>

        <Col xs={24} sm={24} md={12}>
          <Card className="rounded-md" bodyStyle={{ padding: "8px" }}>
            <h3 className="text-lg font-semibold mb-2">Orders by Status</h3>
            <OrderStatusHistogram
              orders={statistics.orders}
              loading={loading}
            />
          </Card>
        </Col>
      </Row>
      {/* Payment Mode Charts */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={24} md={12}>
          <Card className="rounded-md" bodyStyle={{ padding: "8px" }}>
            <h3 className="text-lg font-semibold mb-2">
              Revenue by Payment Mode
            </h3>
            <PaymentBarChart data={statistics.paymodesList} loading={loading} />
          </Card>
        </Col>

        <Col xs={24} sm={24} md={12}>
          <Card className="rounded-md" bodyStyle={{ padding: "8px" }}>
            <h3 className="text-lg font-semibold mb-2">
              Payment Amount Distribution
            </h3>
            <PaymentDonutChart
              data={statistics.paymodesList}
              loading={loading}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Statistics;
