import React, { useEffect, useState } from 'react'
import radiologyService from '../../services/radiology.service'
import ActionCentre from './ActionCentre'
import CustomerInfo from './CustomerInfo'
import TestInfo from './TestInfo'
import router from "next/router"

function Radiology() {

  const [radiologyData,setRadiologyData]=useState<any>()

console.log(router?.query?.radiologyTestId,'router details')

  const getRadiologyByRadiologyTestId=async(radiloygTestId:any)=>{
    const getData=await radiologyService.getRadiologyByRadiologyTestId(radiloygTestId)
    console.log(getData?.data?.getRadiologyByRadiologyOrder,'get data for radiology')
    setRadiologyData(getData?.data?.getRadiologyByRadiologyOrder)
  }

  console.log(radiologyData,'radiologyData in customer of parent')

  useEffect(()=>{
    getRadiologyByRadiologyTestId(router?.query?.radiologyTestId)
  },[router?.query?.radiologyTestId])
  return (
    <div className="flex flex-col h-screen overflow-scroll pb-4">
        <CustomerInfo radiologyData={radiologyData}/>
        <TestInfo radiologyData={radiologyData} />
        <ActionCentre radiologyData={radiologyData}/>
    </div>
  )
}

export default Radiology