
import { useRouter } from "next/router";
import SingleRefundedReceiptPDF from "../../components/Print/SingleRefundedReceiptPDF";
 "../../components/Print/CreditNotePdf";

const singleRefundedReceiptPDF = () => {
  const { facilityId, authToken, creditNoteId }: any = useRouter().query;
  return <SingleRefundedReceiptPDF creditNoteID={creditNoteId} facilityId={facilityId} />;
};

export default singleRefundedReceiptPDF;