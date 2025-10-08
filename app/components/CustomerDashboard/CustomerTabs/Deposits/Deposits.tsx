import { Spin, Tabs } from "antd";
import { lazy, Suspense } from "react";

const DepositsTable = lazy(() => import("./DepositsTable/DepositsTable"));
const DepositsHistory = lazy(() => import("./DepositsHistory/DepositsHistory"));

const Deposits = () => {
  const tabItems: any[] = [
    {
      key: "1",
      label: "Deposit Services",
      children: (
        <Suspense fallback={<Spin size="large" />}>
          <DepositsTable />
        </Suspense>
      ),
    },
    {
      key: "2",
      label: "Deposits History",
      children: (
        <Suspense fallback={<Spin size="large" />}>
          <DepositsHistory />
        </Suspense>
      ),
    },
  ];

  return <Tabs destroyInactiveTabPane={true} items={tabItems} />;
};

export default Deposits;
