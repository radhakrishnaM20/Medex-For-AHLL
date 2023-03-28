import React, { useEffect, useState } from 'react'
import radiologyService from '../../services/radiology.service'
import ActionCentre from './ActionCenter'
import CustomerInfo from './CustomerInfo'
import TestInfo from '../Radiology/TestInfo'
import router from "next/router"
import { useAppSelector } from '../../redux/hooks'
import { getTemplateVariables } from '@novu/shared'
import te from 'date-fns/esm/locale/te/index.js'
import ordersService from '../../services/orders.service'

function Radiology() {
  const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);

  const [radiologyData,setRadiologyData]=useState<any>();
  const [templatesList, setTemplatesList] = useState({});

console.log(router?.query?.radiologyTestId,'router details')

  const getDiagnosisItems=async(diagnosisId:any)=>{
    let filters:any = {}
    filters["diagnosisId"] = router?.query?.diagnosisId
    filters["facilityId"] = loggedInUser?.decodedTokenInfo?.facility?.facilityId
    const getData=await radiologyService.getDiagnosisItems(filters)
    console.log(getData?.data?.diadnosisItems,'get data for radiology')
    getData?.data?.diadnosisItems.map((res:any)=>{
      if(res?.diagnosisId === router?.query?.diagnosisId){
        setRadiologyData(res)
      }
    }
    
    )
    let templateFilter:any ={}
    if(getData?.data?.diadnosisItems){
      templateFilter['testId'] = getData?.data?.diadnosisItems?.[0]?.testId
      templateFilter["facilityId"] = loggedInUser?.decodedTokenInfo?.facility?.facilityId
      const templates = await ordersService.getTemplatesByTest(templateFilter)
      console.log(templates?.data?.templateAssign?.[0],`templatestemplates`)
      setTemplatesList(templates?.data?.templateAssign?.[0]);
    }
    
    
  } 
  console.log(templatesList, "templatesList");


  console.log(radiologyData,'radiologyData in customer of parent')

  useEffect(()=>{
    getDiagnosisItems(router?.query?.diagnosisId)

  },[router?.query?.diagnosisId, loggedInUser])
  return (
    <div>
        <CustomerInfo radiologyData={radiologyData}/>
        <TestInfo radiologyData={radiologyData}
        templatesList={templatesList} />
        <ActionCentre radiologyData={radiologyData}/>
    </div>
  )
}

export default Radiology