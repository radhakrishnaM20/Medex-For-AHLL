import { Fragment } from "react";
import Billinfo from './Billinfo';
import BillingDetails from './billingDetails';
import ItemsList from './ItemsList';
import BillTotal from './BillTotal';

const AllComponentView=()=>{
    return<Fragment>
        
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
    </Fragment>
}
export default AllComponentView;