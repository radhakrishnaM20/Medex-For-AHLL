import { Fragment } from "react";
import Billinfo from "./Billinfo";
import BillingDetails from "./billingDetails";
import ItemsList from "./ItemsList";
import BillTotal from "./BillTotal";

const AllComponentView = () => {
    return <div className="overflow-x-hidden">
        <div>
            <Billinfo />
        </div>
        <div>
            <BillingDetails />
        </div>
        <div className='mb-4'>
            <ItemsList />
        </div>
        <div className="mb-4">
            <BillTotal />
        </div>
    </div>

}
export default AllComponentView;
