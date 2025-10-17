import React, { useEffect, useState } from "react";
import { Drawer, Table, Typography, Button, message } from "antd";
import { Printer } from "lucide-react";
import depositService from "../../services/deposit.service";
import ordersService from "../../services/orders.service";
import PharmacyOrdersService from "../../services/pharmacyOrders.service";
import { useAppSelector } from "../../redux/hooks";
import StatusBadge from "../../common/Status/StatusBadge";
import blobService from "../../services/blob.service";

const { Title } = Typography;

const ViewDepositTransactions = ({
  show,
  setShow,
  depositId,
  creditNoteAPIData,
}: any) => {
  const authToken =
    typeof window !== "undefined" ? localStorage.getItem("exchangeToken") : "";
  const [loading, setLoading] = useState(false);
  const [paymentDetails, setPaymentDetails] = useState<any[]>([]);
  const pharmacyOrders = new PharmacyOrdersService();

  const fetchDepositData = async () => {
    try {
      setLoading(true);
      let payments: any[] = [];

      // Handle normal & pharmacy orders
      if (creditNoteAPIData?.orderId) {
        if (creditNoteAPIData?.orderType !== "pharmacy") {
          const res = await ordersService.getOrderByOrderId(
            creditNoteAPIData?.orderId,
            creditNoteAPIData?.facilityInfo?.facilityId
          );
          payments = res?.data?.order?.payments ?? [];
        } else {
          const res = await pharmacyOrders.getOrders({
            orderId: creditNoteAPIData?.orderId,
          });
          payments = res?.payments ?? [];
        }
      }

      // Handle deposit ID
      if (creditNoteAPIData?.depositId) {
        const res = await depositService.depositHistoryByDepositId(depositId);
        payments = res?.data?.depositData?.[0]?.payments ?? [];
      }

      setPaymentDetails(payments);
    } catch (err) {
      console.error(err);
      message.error("Failed to load transaction data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (show) fetchDepositData();
  }, [show]);

  const closeDrawer = () => setShow(false);

  const formatAmount = (amt: number) => (amt ? amt.toFixed(2) : "0.00");

  const columnsPayment: any = [
    {
      title: "S.No",
      dataIndex: "index",
      key: "index",
      width: 70,
      align: "center",
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: "Receipt No.",
      dataIndex: "paymentDisplayId",
      align: "center",
      render: (v: any) => v || "--",
    },
    {
      title: "Payment Method",
      dataIndex: "paymentMethod",
      align: "center",
      render: (v: any) => v || "--",
    },
    {
      title: "Payment Amount",
      dataIndex: "paymentAmount",
      align: "center",
      render: (v: any) => formatAmount(v / 100),
    },
    {
      title: "Payment Date",
      dataIndex: "paymentDate",
      align: "center",
      render: (v: any) => (v ? new Date(v * 1000).toLocaleString() : "--"),
    },
    {
      title: "Status",
      dataIndex: "paymentStatus",
      align: "center",
      render: (v: any) => {
        return <div>{v ? <StatusBadge status={v} /> : "--"}</div>;
      },
    },
  ];

  async function handleDownload(url: string) {
    try {
      const blobName = url.split("/blob/blob/");
      const result: any = await blobService.getShortLivedUrl(blobName[1]);
      window.open(result.url);
    } catch (error: any) {
      console.error(error);
      message.error(`Error while fetching report. Try again.`, 2);
    }
  }

  const columnsRefunded: any = [
    {
      title: "S.No",
      dataIndex: "index",
      key: "index",
      width: 70,
      align: "center",
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: "Receipt No.",
      dataIndex: "transactionReferenceNo",
      align: "center",
      render: (v: any) => v || "--",
    },
    {
      title: "Transaction No",
      dataIndex: "transactionDisplayId",
      align: "center",
      render: (v: any) => v || "--",
    },
    {
      title: "Refunded Mode",
      dataIndex: "refundedMode",
      align: "center",
      render: (v: any) =>
        v === "medex_patientDeposit" ? "Deposit" : v || "--",
    },
    {
      title: "Refunded Amount",
      dataIndex: "refundedAmount",
      align: "center",
      render: (v: any) => formatAmount(v),
    },
    {
      title: "Transaction Date",
      dataIndex: "transactionDate",
      align: "center",
      render: (v: any) => (v ? new Date(v * 1000).toLocaleString() : "--"),
    },
    {
      title: "Remark",
      dataIndex: "refundedRemarks",
      align: "center",
      render: (v: any) => v || "--",
    },
    {
      title: "Receipt",
      align: "center",
      render: (_: any, record: any) => (
        <Button
          type="text"
          icon={<Printer className="w-5 h-5 text-blue-600" />}
          onClick={() =>
            window.open(
              `/print/singleRefundedReceiptPDF?creditNoteId=${creditNoteAPIData?.creditNoteId}&transactionReferenceNo=${record?.transactionReferenceNo}&authToken=${authToken}`
            )
          }
        />
      ),
    },
    {
      title: "Attached File(s)",
      align: "center",
      render: (_: any, record: any) =>
        record?.uploadDoc?.url ? (
          <Button
            type="text"
            icon={<Printer className="w-5 h-5 text-green-600" />}
            onClick={() => handleDownload(record?.uploadDoc?.url)}
          />
        ) : (
          "--"
        ),
    },
  ];

  return (
    <Drawer
      title={
        <div className="flex justify-between items-center w-full">
          <Title level={4} className="!mb-0">
            Payment & Refunded Transactions
          </Title>
        </div>
      }
      open={show}
      onClose={closeDrawer}
      width={900}
      destroyOnClose
    >
      {!creditNoteAPIData?.patientDepositId && (
        <>
          <Title level={5} className="mt-2 mb-2">
            Payment Transactions
          </Title>
          <Table
            rowKey={(r) => r.paymentDisplayId || r.id}
            columns={columnsPayment}
            dataSource={paymentDetails}
            pagination={false}
            loading={loading}
            bordered
          />
        </>
      )}

      <Title level={5} className="mt-6 mb-2">
        Refunded Transactions
      </Title>
      <Table
        rowKey={(r) => r.transactionReferenceNo}
        columns={columnsRefunded}
        dataSource={creditNoteAPIData?.refundedInfo || []}
        pagination={false}
        bordered
      />
    </Drawer>
  );
};

export default ViewDepositTransactions;
