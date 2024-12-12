import { CalendarIcon, TrendingUpIcon } from "@heroicons/react/outline";
import { Button, Card, Statistic } from "antd";

import StoreIcon from "../../../../public/images/store_icon.svg";
import CorporateIcon from "../../../../public/images/corporate.svg";

const OrdersCount = () => {
  const ordersCountDisplay: any[] = [
    { key: "1", label: "Retail Orders", icon: <StoreIcon width={24} height={24} fill="#22c55e" />, color: "#22c55e", value: 20 },
    { key: "2", label: "Corporate Orders", icon: <CorporateIcon width={24} height={24} color="#facc15" />, color: "#facc15", value: 12 },
    { key: "3", label: "Appointments", icon: <CalendarIcon width={24} height={24} color="#ef4444" />, color: "#ef4444", value: 32 },
    { key: "4", label: "CAP Leads", color: "#a855f7", icon: <TrendingUpIcon width={24} height={24} color="#a855f7" />, value: 16 },
  ];

  return (
    <div className="grid grid-cols-4 lg:grid-cols-4 md:grid-cols-2 sm:grid-cols-2 gap-4">
      {ordersCountDisplay.map((item: any) => (
        <Card key={`${item.label}_${item.key}`} className="shadow-md" style={{ height: "90px", background: item.color, border: "none" }}>
          <div className="flex items-center justify-between" id="dashboardCard">
            <Statistic title={item.label} style={{ color: "white" }} value={item.value} valueStyle={{ color: "white" }} precision={0} />
            <Button icon={item.icon} className={`text-white p-4 w-10 h-10`} style={{ borderRadius: "50%", border: "none" }}></Button>
          </div>
        </Card>
      ))}
    </div>
  );
};

export default OrdersCount;
