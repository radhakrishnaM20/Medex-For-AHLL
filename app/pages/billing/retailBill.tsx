import React from 'react'
import RetailBill from '../../components/Billing/RetailBill'

function retailBill({props}:any) {
  alert(props?.ip);
  return (
    <div>
       <RetailBill />

    </div>
  )
}

export default retailBill

