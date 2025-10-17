import React, { lazy, Suspense } from "react";
import { MedexOrderStatus } from "../../../../models/MedexOrder";
import { useFormatLabel } from "../../../../hooks/useFormatLabel";

const LazyColumn = lazy(() =>
  import("@ant-design/plots").then((module) => ({ default: module.Column }))
);

const OrderStatusHistogram = ({
  orders,
  loading,
}: {
  orders: any[];
  loading: boolean;
}) => {
  const { snakeToSentence } = useFormatLabel();
  // === Status color mapping ===
  const statusColorMap: Record<string, string> = {
    [MedexOrderStatus.NEW]: "#722ED1",
    [MedexOrderStatus.OPEN]: "#52C41A", // green
    [MedexOrderStatus.PENDING]: "#FAAD14", // yellow
    [MedexOrderStatus.DISCOUNT_PENDING]: "#FAAD14",
    [MedexOrderStatus.CLOSED]: "#1677FF",
    [MedexOrderStatus.SELFCREDIT]: "#722ED1",
    [MedexOrderStatus.CANCELLATION_IN_PROGRESS]: "#FA8C16", // orange
    [MedexOrderStatus.VALUE_TRANSFER_APPROVAL_PENDING]: "#722ED1", // purple
    [MedexOrderStatus.CANCELLED_WITH_VALUE_TRANSFER]: "#FF7875", // soft red
    [MedexOrderStatus.PARTIALLY_CANCELLED]: "#FF4D4F",
    [MedexOrderStatus.CANCELLED]: "#FF4D4F",
    [MedexOrderStatus.POSTBILL_DISCOUNT]: "#7CB305",
  };

  // === Aggregate data ===
  const statusCountMap: Record<string, number> = {};

  orders?.forEach((order) => {
    const status = order.status || "Unknown";
    statusCountMap[status] = (statusCountMap[status] || 0) + 1;
  });

  // === Prepare and sort data ===
  const data = Object.keys(statusCountMap)
    .map((status) => ({
      status,
      count: statusCountMap[status],
    }))
    .sort((a, b) => b.count - a.count); // ⬅️ Sort descending by count

  // === Chart config (AntD v4 compatible) ===
  const config: any = {
    data,
    xField: "status",
    yField: "count",
    columnWidthRatio: 0.3,
    color: ({ status }: any) => statusColorMap[status] || "#1677ff",
    label: {
      visible: true,
      formatter: (datum: any) => `${datum.count}`,
      style: { fill: "#595959", fontSize: 12 },
    },
    xAxis: {
      title: { visible: true, text: "Order Status" },
      label: { autoHide: true, autoRotate: true, formatter: (text: string) => snakeToSentence(text) },
    },
    yAxis: {
      title: { visible: true, text: "Number of Orders" },
    },
    tooltip: {
      formatter: (datum: any) => ({
        name: snakeToSentence(datum.status),
        value: datum.count,
      }),
    },
  };

  return (
    <Suspense fallback={null}>
      <LazyColumn {...config} loading={loading} />
    </Suspense>
  );
};

export default OrderStatusHistogram;
