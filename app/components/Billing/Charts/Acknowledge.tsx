import { useEffect, useReducer, useState } from "react";
import { Button, Card, Col, DatePicker, InputNumber, message, Row, Statistic } from "antd";
import moment from "moment";

import { disableFutureDates } from "../../../utilities/commons";
import { OrderStatistics } from "../../../models/MedexOrder";
import { useAppSelector } from "../../../redux/hooks";
import { RootState } from "../../../redux/store";
import ahllCashAcknowledgmentService from "../../../services/cashAknowledgement.service";
import patientDepositService from "../../../services/patientDeposit.service";
import depositservice from "../../../services/deposit.service";
import { PAYMENT_MODES } from "../../../constants";
import { HandCoins } from "lucide-react";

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
  });
  const [filterState, filterDispatch] = useReducer(
    FilterModeForDataReducer,
    filters
  );
  const [denominations, setDenominations] = useState<Record<number, number>>({});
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
        const calculationsRes: any = calculateAmount(
          ordersList,
          depositsList,
          depositHistoryData,
          acknowledgeList
        );
        setAcknowledgeState((prev: any) => ({
          ...prev,
          ...calculationsRes,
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
              Number(items?.receivedAmount ? items?.receivedAmount : 0)
            );
          },
          0
        );
      }
    }
    return {
      totalCash: totalCashPaymentAmount,
      acknowledgedCash: acknowledgedCash,
      cashToAcknowledge: totalCashPaymentAmount - acknowledgedCash,
    };
  }

  function handleSubmit() {

  }

  return (
    <div className="flex flex-col gap-4">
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
            className="flex items-center gap-2 bg-emerald-500 border-emerald-500 text-white rounded-md"
            onClick={() => setShowDenominations((prev: boolean) => !prev)}
          >
            Acknowledge Cash
          </Button>
        </div>
      </div>
      {showDenominations && (
        <Card title="Enter Cash Denominations" className="mt-4 rounded-xl shadow-sm">
          <Row gutter={[16, 16]}>
            {availableNotes.map((note) => (
              <Col key={note} xs={12} sm={8} md={6} lg={4}>
                <Card size="small" className="text-center border border-gray-200 shadow-sm">
                  <div className="font-semibold mb-2">₹{note}</div>
                  <InputNumber
                    min={0}
                    style={{ width: "100%" }}
                    value={denominations[note] || 0}
                    onChange={(val: any) => handleValueChange(note, val)}
                  />
                </Card>
              </Col>
            ))}
          </Row>

          <div className="flex justify-between items-center mt-6">
            <div className="text-lg font-semibold">
              Total: <span className={`${total > acknowledgeState.cashToAcknowledge ? "text-red-600" : "text-blue-600"}`}>₹{total.toLocaleString()}</span>
            </div>
            <Button
              type="primary"
              className="rounded-md bg-blue-500 text-white font-semibold border-blue-500"
              disabled={total === 0 || total > acknowledgeState.cashToAcknowledge}
              onClick={handleSubmit}
            >
              Submit Acknowledgement
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};

export default CashAcknowledge;
