
import { useRouter } from "next/router";
import RefundedReceiptPDF from "../../components/Print/RefundedReceiptPDF";
 "../../components/Print/CreditNotePdf";

const refundedReceiptPDF = () => {
  const { facilityId, authToken, creditNoteId }: any = useRouter().query;
  return <RefundedReceiptPDF creditNoteID={creditNoteId} facilityId={facilityId} />;
};

export default refundedReceiptPDF;