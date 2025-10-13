import React, { lazy, Suspense } from "react";
import { paymentModeColors } from "../../../../models/MedexOrder";

const LazyBarChart = lazy(() =>
  import("@ant-design/plots").then((module) => ({ default: module.Bar }))
);

const PaymentBarChart = ({
  data,
  loading,
}: {
  data: Record<string, number>;
  loading: boolean;
}) => {
  const chartData = Object.entries(data)
    .map(([name, value]) => ({ paymentMode: name, amount: value }))
    .filter((d) => d.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  const config: any = {
    data: chartData,
    xField: "amount",
    yField: "paymentMode",
    seriesField: "paymentMode",
    color: "#13C2C2",
    legend: false,
    xAxis: {
      title: { text: "Amount (₹)" },
      label: {
        formatter: (v: string) => `₹${Number(v).toLocaleString()}`,
      },
    },
    yAxis: { title: { text: "Payment Mode" } },
    barStyle: { radius: [4, 4, 0, 0] },
    tooltip: {
      formatter: (datum: any) => ({
        name: datum.paymentMode,
        value: `₹${datum.amount.toLocaleString()}`,
      }),
    },
  };

  return (
    <>
      <Suspense fallback={null}>
        <LazyBarChart {...config} loading={loading} />
      </Suspense>
    </>
  );
};

export default PaymentBarChart;
