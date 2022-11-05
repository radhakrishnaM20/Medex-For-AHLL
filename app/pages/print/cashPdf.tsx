import CashPdf from "../../components/Print/CashPdf";
import { useRouter } from "next/router";

const cashPdf = () => {
  const { orderId, authToken, objPaymentId }: any = useRouter().query;
  return <CashPdf  paymentId={objPaymentId} />;
  
};

export default cashPdf;
