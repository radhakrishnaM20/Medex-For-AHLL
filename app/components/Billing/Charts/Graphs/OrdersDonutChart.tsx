import React, { lazy, Suspense } from "react";
import { roundToTwo } from "../../../../utilities/commons";

const LazyPie = lazy(() =>
  import("@ant-design/plots").then((module) => ({ default: module.Pie }))
);

const OrdersDonutChart = ({
  data,
  loading,
}: {
  data: Record<string, number>;
  loading: boolean;
}) => {
  // Prepare chart data
  const chartData = Object.entries(data)
    .map(([name, value]) => ({ category: name, amount: roundToTwo(value) }))
    .filter((d) => d.amount > 0); // hide zero amounts

  const total = Object.entries(data).reduce(
    (sum, item: any) =>
      item[0] === "Cancelled/ Refunded" ? sum - item[1] : sum + item[1],
    0
  );

  const config: any = {
    data: chartData.length > 0 ? chartData : [{ key: "1", category: "No Category", amount: 0 }],
    angleField: "amount",
    colorField: "category", // AntD auto-assigns colors
    radius: 0.8,
    innerRadius: 0.6, // donut shape
    label: {
      type: "outer",
      content: "{name}: {percentage}",
    },
    tooltip: {
      formatter: (datum: any) => ({
        name: datum.category,
        value: `₹${datum.amount.toLocaleString()}`,
      }),
    },
    legend: {
      position: "bottom",
      layout: "horizontal",
      flipPage: true,
      itemName: {
        formatter: (text: string, item: any) => {
          const found = Object.entries(data).find((d: any) => d[0] === text);
          const formattedValue = found ? `₹${found[1].toLocaleString()}` : "";
          return `${text} (${formattedValue})`;
        },
      },
    },
    statistic: {
      title: {
        offsetY: -4,
        customHtml: () => "Total Amount",
      },
      content: {
        offsetY: 4,
        customHtml: () => `₹${total.toLocaleString()}`,
        style: { fontWeight: 600, fontSize: 18 },
      },
    },
  };

  return (
    <Suspense fallback={null}>
      <LazyPie {...config} loading={loading} />
    </Suspense>
  );
};

export default OrdersDonutChart;
