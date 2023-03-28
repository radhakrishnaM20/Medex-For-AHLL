import React, { useEffect, useState } from 'react'
import radiologyService from '../../services/radiology.service'
import ActionCentre from './ActionCentre'
import CustomerInfo from './CustomerInfo'
import TestInfo from './TestInfo'
import router from "next/router"
import { useAppSelector } from '../../redux/hooks'
import { getTemplateVariables } from '@novu/shared'
import te from 'date-fns/esm/locale/te/index.js'
import ordersService from '../../services/orders.service'

function Radiology() {
  const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);

  const [radiologyData, setRadiologyData] = useState<any>();
  const [templatesList, setTemplatesList] = useState({});
  const [apiBody, setApiBody] = useState(
    {
      status: "",
      templateInfo: {
        templateId: "",
        templateContent: "",
      },
      conductedBy: {
        conductedByName: "",
        conductedAt: "",
        conductedById:""

      },
      reportDocuments: []
    }
  )


  const getDiagnosisItems = async (diagnosisId: any) => {
    let filters: any = {}
    filters["diagnosisId"] = router?.query?.diagnosisId
    filters["facilityId"] = loggedInUser?.decodedTokenInfo?.facility?.facilityId
    const getData = await radiologyService.getDiagnosisItems(filters)
    console.log(getData?.data?.diadnosisItems, 'get data for radiology')
    getData?.data?.diadnosisItems.map((res: any) => {
      if (res?.diagnosisId === router?.query?.diagnosisId) {
        setRadiologyData(res)
      }
    }

    )
    let templateFilter: any = {}
    if (getData?.data?.diadnosisItems) {
      templateFilter['testId'] = getData?.data?.diadnosisItems?.[0]?.testId
      templateFilter["facilityId"] = loggedInUser?.decodedTokenInfo?.facility?.facilityId
      const templates = await ordersService.getTemplatesByTest(templateFilter)
      console.log(templates?.data?.templateAssign?.[0], `templatestemplates`)
      setTemplatesList(templates?.data?.templateAssign?.[0]);
    }


  }
  console.log(apiBody, "templatesList");


  console.log(radiologyData, 'radiologyData in customer of parent')

  useEffect(() => {
    getDiagnosisItems(router?.query?.diagnosisId)
    apiBody.conductedBy.conductedByName = loggedInUser?.user_metadata?.fullName
    apiBody.conductedBy.conductedById = loggedInUser?.user_metadata?.appId

  }, [router?.query?.diagnosisId, loggedInUser])
  return (
    <div>
      <CustomerInfo radiologyData={radiologyData} />
      <TestInfo
        radiologyData={radiologyData}
        templatesList={templatesList}
        apiBody={apiBody}
        setApiBody={setApiBody} />
      <ActionCentre
        radiologyData={radiologyData}
        apiBody={apiBody}
        setApiBody={setApiBody}
      />
    </div>
  )
}

export default Radiology