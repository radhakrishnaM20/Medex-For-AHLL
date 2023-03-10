import React from 'react'
import ActionCentre from './ActionCentre'
import CustomerInfo from './CustomerInfo'
import TestInfo from './TestInfo'

function Radiology() {
  return (
    <div>
        <CustomerInfo />
        <TestInfo />
        <ActionCentre />
    </div>
  )
}

export default Radiology