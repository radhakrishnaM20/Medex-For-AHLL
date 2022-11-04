
import { useRouter } from "next/router";
import CreditNotePdf from "../../components/Print/CreditNotePdf";

const creditNotePdf = () => {
  const { facilityId, authToken, creditNoteId }: any = useRouter().query;
  return <CreditNotePdf creditNoteID={creditNoteId} facilityId={facilityId} />;
};

export default creditNotePdf;