import React, { lazy, Suspense, useMemo } from "react";
import { Card, Col, Row } from "antd";

const LazyPie = lazy(() =>
  import("@ant-design/plots").then((module) => ({ default: module.Pie }))
);

const LazyColumn = lazy(() =>
  import("@ant-design/plots").then((module) => ({ default: module.Column }))
);

interface Denomination {
  varient: string;
  count: number;
}

interface UserData {
  acknowledgedBy: { name: string };
  denominations: Denomination[];
}

interface Props {
  data: UserData[];
}

const ManagerCashDashboard: React.FC<Props> = ({ data, loading }: any) => {
  // Prepare donut chart data (overall denomination totals)
  const donutData = useMemo(() => {
    const totals: Record<string, number> = {};
    data = data.filter((item: any) => item.acknowledgeStatus !== 'transfered');
    data.forEach((user: any) => {
      user.denominations.forEach((den: any) => {
        if (den.count > 0) {
          totals[den.varient] =
            (totals[den.varient] || 0) + Number(den.varient) * den.count;
        }
      });
    });
    return Object.entries(totals).map(([varient, value]) => ({
      type: `₹${varient}`,
      value,
    }));
  }, [data]);

  // Flatten data for stacked column
  const columnData = useMemo(() => {
    const result: any[] = [];
    data = data.filter((item: any) => item.acknowledgeStatus !== 'transfered');
    data.forEach((user: any) => {
      user.denominations.forEach((den: any) => {
        if (den.count > 0) {
          result.push({
            user: user.acknowledgedBy?.name || "--",
            denomination: `₹${den.varient}`,  
            amount: Number(den.varient) * den.count,
            count: den.count,
          });
        }
      });
    });
    return result;
  }, [data]);

  const config = {
    data: columnData,
    xField: "user", // X-axis = user
    yField: "amount", // Y-axis = total cash collected
    seriesField: "denomination", // Stack segments = denominations
    isStack: true, // stacked bars
    color: ["#22c55e", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6"],
    label: {
      position: "middle" as const,
      style: { fill: "#fff", opacity: 0.9 },
      formatter: (datum: any) => `₹${datum.amount}`,
    },
    tooltip: {
      shared: true,
      showMarkers: true,
      customContent: (title: string, items: any[]) => (
        <div style={{ padding: 8 }}>
          <h4>{title}</h4>
          {items.map((item: any) => {
            const { name, color, origin } = item;
            return (
              <div
                key={name}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: 4,
                }}
              >
                <div style={{ display: "flex", alignItems: "center" }}>
                  <span
                    style={{
                      display: "inline-block",
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      backgroundColor: color,
                      marginRight: 6,
                    }}
                  ></span>
                  <span>
                    {name} ({item.data.count} notes)
                  </span>
                </div>
                <b>₹{item.data.amount.toLocaleString()}</b>
              </div>
            );
          })}
        </div>
      ),
    },
    interactions: [{ type: "active-region" }],
  };

  // 4️⃣ Donut Chart Config (Overall Denomination Distribution)
  const pieConfig = {
    data: donutData,
    angleField: "value",
    colorField: "type",
    radius: 0.8,
    appendPadding: 10,
    label: {
      type: "inner",
      offset: "-30%",
      content: "{name}: {value}",
      style: { textAlign: "center", fontSize: 12 },
    },
    tooltip: {
      formatter: (datum: any) => ({
        name: datum.type,
        value: `₹${datum.value.toLocaleString()}`,
      }),
    },
    interactions: [{ type: "element-active" }],
  };

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} sm={24} md={12}>
        <Card className="rounded-md" bodyStyle={{ padding: "8px" }}>
          <h3 className="text-lg font-semibold mb-2">
            Cash Acknowledged Per Desk Executive
          </h3>
          <Suspense fallback={null}>
            <LazyColumn {...config} loading={loading} />
          </Suspense>
        </Card>
      </Col>
      <Col xs={24} sm={24} md={12}>
        <Card className="rounded-md" bodyStyle={{ padding: "8px" }}>
          <h3 className="text-lg font-semibold mb-2">
            Overall Denomination Distribution
          </h3>
          <Suspense fallback={null}>
            <LazyPie {...pieConfig} loading={loading} />
          </Suspense>
        </Card>
      </Col>
    </Row>
  );
};

export default ManagerCashDashboard;
