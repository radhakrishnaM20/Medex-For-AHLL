import React, { useState } from 'react'
import SpecialDiscountModel from './SpecialDiscountModel'
function SpecialDiscount({discountFromOrder, setDiscountForOrder,updateHandler}:any) {
    const [open,setOpen]=useState(false)
  return (
    <div className=''>
        <div className='shadow-sm  cursor-pointer' onClick={()=>setOpen(true)}>
         Post Billing Discount
        </div>
        <div>
        <SpecialDiscountModel open={open} setOpen={setOpen} ApischemaData={discountFromOrder} setApiSchemaData={setDiscountForOrder} updateHandler={updateHandler} />
        </div>
    </div>
  )
}

export default SpecialDiscount