import { Card } from "antd";
import RefundDashboard from "../../components/RefundDashboard/RefundDashboard";

const refundDashboard = () => {
  return (
    <>
      <div className="text-base font-semibold px-2 py-3 bg-green-50 shadow-md flex gap-1 items-center text-green-900">
        <img
          src="/icons/refund-svgrepo.svg"
          alt="Empty Icon"
          width={25}
          height={25}
        />
        Refund Dashboard
      </div>
       <Card bodyStyle={{ padding: "0" }} className="m-2 rounded-md shadow-md">
        <RefundDashboard />
      </Card>
    </>
  );
};
export default refundDashboard;
