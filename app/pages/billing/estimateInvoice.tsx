import React from 'react';
import EstimationInvoice from "../../components/InvoiceTemplates/estimationInvoice"

const estimateInvoice = () => {
    return(
<div>
    <iframe srcDoc={ EstimationInvoice() }/>

</div>


    )
}

export default estimateInvoice