//@ts-nocheck

import React, { useEffect, useState } from 'react'
import radiologyService from '../../services/radiology.service'
import ActionCentre from './ActionCentre'
import CustomerInfo from './CustomerInfo'
import TestInfo from './TestInfo'
import router from "next/router"
import { useAppSelector } from '../../redux/hooks'
import ordersService from '../../services/orders.service'
import { MedexDiagnosisStatus } from '../../models/MedexOrder'
import StatusActionCenter from './StatusActionCenter'
import TemplatesInfo from './TemplatesInfo'
import TemplateEditLog from './TemplateEditLog'
import { lineItemsSchema } from "../../schemaFiles/orderLineItems";
import {RadiologyReportSchema} from '../../schemaFiles/radiologySchema';

function Radiology() { 
  const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);
  const [facilityId , setFacilityId] = useState(loggedInUser?.decodedTokenInfo?.facility?.facilityId)
  const [lastObjAddendum, setLastObjAddendum] = useState({});
  const [radiologyData, setRadiologyData] = useState<any>();
  const [templatesList, setTemplatesList] = useState({});
  const [apiBody, setApiBody] = useState(
    {
      diagnosisId : router?.query?.diagnosisId,
      facilityId : facilityId,
      status: "",
      templateInfo: {
        templateId: "",
        templateContent: "",
        templateName:""
      },
      conductedInfo: {
        conductedByName: "",
        conductedAt: "",
        conductedById:""

      },
      reportDocuments: [],
      reportImages: []
    }
  )

  const [isValidated, setIsValidated] = useState(apiBody?.status === MedexDiagnosisStatus.VALIDATED? true: false)
  const [isComplete, setIsComplete] = useState(apiBody?.status === MedexDiagnosisStatus.COMPLETE ? true: false)
console.log(isComplete,apiBody?.status,`isComplete1212`)
  const [uploadedDocuments, setUploadedDocuments] = useState([]);
  const [uploadedImage, setUploadedImage] = useState([]);

  const getDiagnosisItems = async (reportId: any) => {
    let filters: any = {};
    filters["reportId"] = router?.query?.reportId;
    // filters["facilityId"] =
    //   loggedInUser?.decodedTokenInfo?.facility?.facilityId;
    const getData = await radiologyService.radiologyTestByReportId(reportId);
    setRadiologyData(getData?.data?.data);
    console.log(getData?.data?.data, "get data for radiology");

    // getData?.data?.data.map((res: any) => {

    //   if (res?.reportId === router?.query?.reportId) {
        // setRadiologyData(res)
        // apiBody.templateInfo.templateContent = res?.templateInfo?.templateContent
        // apiBody.templateInfo.templateId = res?.templateInfo?.templateId
        // apiBody.templateInfo.templateName= res?.templateInfo?.templateName
        // apiBody.status = res?.status
        // apiBody.reportDocuments = res?.reportDocuments
        // apiBody.reportImages = res?.reportImages
        // apiBody.conductedInfo.conductedByName = res?.conductedInfo?.conductedByName ? res?.conductedInfo?.conductedByName : ""
        // apiBody.conductedInfo.conductedById = res?.conductedInfo?.doctorId ? res?.conductedInfo?.doctorId : ""
        // apiBody.conductedInfo.conductedAt = res?.conductedInfo?.conductedAt ? res?.conductedInfo?.conductedAt : ""
        // setIsValidated(apiBody?.status === MedexDiagnosisStatus.VALIDATED || apiBody?.status === MedexDiagnosisStatus.COMPLETE ? true : false)
        // setIsComplete(apiBody?.status === MedexDiagnosisStatus.COMPLETE ? true : false)
        // setApiBody(apiBody)
    //   }
    // });
    // let templateFilter: any = {};
    // if (getData?.data?.data?.reportId) {
    //   templateFilter["testId"] = getData?.data?.data?.reportId?.[0]?.testId;
    //   templateFilter["facilityId"] =
    //     loggedInUser?.decodedTokenInfo?.facility?.facilityId;
    //   // const templates = await ordersService.getTemplatesByTest(templateFilter);
    //   let templates
    //   console.log(templates?.data?.templateAssign?.[0], `templatestemplates`);
    //   setTemplatesList(templates?.data?.templateAssign?.[0]);
    // } 
  };


  // const changeStatus = (e: any) => { 
  //   if (e === MedexDiagnosisStatus.COMPLETE){
  //     setIsComplete(true)
  //     setIsValidated(true)
  //   }
  //   else if (e === MedexDiagnosisStatus.VALIDATED){
  //     setIsComplete(false)
  //     setIsValidated(true)
  //   }
  //   else {
  //     setIsComplete(false)
  //     setIsValidated(false)
  //   }

  //   // apiBody.status = e;
  //   setApiBody((apiBody)=>({...apiBody,status:e}));
  //   // console.log("eeeeee", e, apiBody.status)
  // };
  
  useEffect(() => {
    setFacilityId(loggedInUser?.decodedTokenInfo?.facility?.facilityId)
    getDiagnosisItems(router?.query?.reportId)
  }, [router?.query?.reportId, loggedInUser])

  console.log(apiBody, radiologyData, `apiBodyapiBody`);
  console.log(radiologyData, `dattaaaaa`);

  return (
    <div>
      <StatusActionCenter radiologyData={radiologyData}
      getDiagnosisItems={getDiagnosisItems}/>
       <TemplatesInfo
      radiologyData={radiologyData}
      />
      {/* <CustomerInfo radiologyData={radiologyData} /> */}
      <div className='overflow-y-scroll lg:h-[32rem] mb-8 pb-4'>
 <TemplateEditLog
    //  lastObjAddendum={lastObjAddendum}
    //  setLastObjAddendum={setLastObjAddendum}
    //   radiologyData={radiologyData}
    //   templatesList={templatesList}
    //   apiBody={apiBody}
    //   setApiBody={setApiBody}
    //   changeStatus={changeStatus}
    //   uploadedDocuments={uploadedDocuments}
    //   setUploadedDocuments={setUploadedDocuments}
    //   uploadedImage={uploadedImage}
    //   setUploadedImage={setUploadedImage}
 />
      {/* <TestInfo
       lastObjAddendum={lastObjAddendum}
       setLastObjAddendum={setLastObjAddendum}
        radiologyData={radiologyData}
        templatesList={templatesList}
        apiBody={apiBody}
        setApiBody={setApiBody}
        changeStatus={changeStatus}
        uploadedDocuments={uploadedDocuments}
        setUploadedDocuments={setUploadedDocuments}
        uploadedImage={uploadedImage}
        setUploadedImage={setUploadedImage}
      /> */}
      {/* <ActionCentre
      lastObjAddendum={lastObjAddendum}
      setLastObjAddendum={setLastObjAddendum}
        radiologyData={radiologyData}
        apiBody={apiBody}
        setApiBody={setApiBody}
        changeStatus={changeStatus}
        isComplete={isComplete}
        setIsComplete={setIsComplete}
        isValidated={isValidated}
        setIsValidated={setIsValidated}
        uploadedDocuments={uploadedDocuments}
        uploadedImage={uploadedImage}
      /> */}
       </div>
    </div>
  );
}

export default Radiology;
