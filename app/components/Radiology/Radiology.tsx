import React, { useEffect, useState } from 'react'
import radiologyService from '../../services/radiology.service'
import ActionCentre from './ActionCentre'
import CustomerInfo from './CustomerInfo'
import TestInfo from './TestInfo'
import router from "next/router"

function Radiology() {

  const [radiologyData,setRadiologyData]=useState<any>()

console.log(router?.query?.radiologyTestId,'router details')

  const getDiagnosisItems=async(diagnosisId:any)=>{
    const getData=await radiologyService.getDiagnosisItems(`diagnosisId=${router?.query?.diagnosisId}`)
    console.log(getData?.data?.diadnosisItems,'get data for radiology')
    setRadiologyData(getData?.data?.diadnosisItems)
  }



  console.log(radiologyData,'radiologyData in customer of parent')

  useEffect(()=>{
    getDiagnosisItems(router?.query?.diagnosisId)
  },[router?.query?.diagnosisId])
  return (
    <div>
        <CustomerInfo radiologyData={radiologyData}/>
        <TestInfo radiologyData={radiologyData} />
        <ActionCentre radiologyData={radiologyData}/>
    </div>
  )
}

export default Radiology