import React, { useState } from 'react'
import SpecialDiscountModel from './specialDiscountModel'
function SpecialDiscount({discountFromOrder, setDiscountForOrder,updateHandler}:any) {
    const [open,setOpen]=useState(false)
  return (
    <div className=''>
        <div className='shadow-lg cursor-pointer' onClick={()=>setOpen(true)}>
        Apply for special discount
        </div>
        <div>

        <SpecialDiscountModel open={open} setOpen={setOpen} discountFromOrder={discountFromOrder} setDiscountForOrder={setDiscountForOrder} updateHandler={updateHandler} />
        </div>
    </div>
  )
}

export default SpecialDiscount