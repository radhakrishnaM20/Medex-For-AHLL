import { Fragment } from "react";
import Billinfo from "./Billinfo";
import BillingDetails from "./billingDetails";
import ItemsList from "./ItemsList";
import BillTotal from "./BillTotal";

interface Props {
  disablePost?: boolean;
}
const AllComponentView = ({ disablePost }: any) => {
  return (
    <div className="overflow-x-hidden">
      <div>
        <Billinfo />
      </div>
      <div>
        <BillingDetails />
      </div>
      <div className="mb-4">
        <ItemsList disablePost={disablePost} />
      </div>
      <div className="mb-4">
        <BillTotal disablePost={disablePost} />
      </div>
    </div>
  );
};
export default AllComponentView;
