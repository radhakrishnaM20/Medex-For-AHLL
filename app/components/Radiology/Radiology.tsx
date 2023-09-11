//@ts-nocheck

import React, { useEffect, useState } from "react";
import radiologyService from "../../services/radiology.service";
import ActionCentre from "./ActionCentre";
import CustomerInfo from "./CustomerInfo";
import TestInfo from "./TestInfo";
import router from "next/router";
import { useAppSelector } from "../../redux/hooks";
import ordersService from "../../services/orders.service";
import { MedexDiagnosisStatus } from "../../models/MedexOrder";
import StatusActionCenter from "./StatusActionCenter";
import TemplatesInfo from "./TemplatesInfo";
import TemplateEditLog from "./TemplateEditLog";
import { lineItemsSchema } from "../../schemaFiles/orderLineItems";
import { RadiologyReportSchema } from "../../schemaFiles/radiologySchema";
import { toast } from "react-toastify";
import TestInfoSCM from "./TestInfoSCM";

function Radiology() {
  const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);
  const [facilityId, setFacilityId] = useState(
    loggedInUser?.decodedTokenInfo?.facility?.facilityId
  );
  const [openCommentBox, setOpenCommentBox] = useState(false);
  const [radiologyData, setRadiologyData] = useState<any>();
  const [reversedReportNotes, setReversedReportNotes] = useState<any>();


  const apiBody = RadiologyReportSchema
  const getDiagnosisItems = async (reportId: any) => {
    let filters: any = {};
    filters["reportId"] = router?.query?.reportId;
    const getData = await radiologyService.radiologyTestByReportId(reportId);
    console.log("getData444455", getData)
    setRadiologyData({...getData});
    apiBody.clientId = getData?.clientId,
    apiBody.reportId = reportId, 
    apiBody.status = getData?.status;
    apiBody.conductingDoctorInfo = getData?.conductingDoctorInfo;
    apiBody.customerInfo= getData?.customerInfo;
    apiBody.departmentInfo= getData?.departmentInfo;
    apiBody.facilityInfo = getData?.facilityInfo;
    apiBody.fulfillmentDisplayId = getData?.fulfillmentDisplayId;
    apiBody.fulfillmentId = getData?.fulfillmentId;
    apiBody.group = getData?.group;
    apiBody.orderInfo = getData?.orderInfo;
    apiBody.reportDocuments = getData?.reportDocuments;
    apiBody.reportImages = getData?.reportImages;
    apiBody.reportNotes = getData?.reportNotes?.length ? getData?.reportNotes : [];
    apiBody.serviceType = getData?.serviceType;
    apiBody.statusLog = getData?.statusLog;
    apiBody.subGroup  =getData?.subGroup;
    apiBody.technicianNotes = getData?.technicianNotes;
    apiBody.testCode = getData?.testCode;
    apiBody.testId = getData?.testId;
    apiBody.testName = getData?.testName;
    apiBody.testType =getData?.testType

    console.log("apiBodyapiBody", getData?.reportNotes, apiBody?.reportNotes)
    if (getData?.reportNotes?.length > 0){
      let reportNotes:any = getData?.reportNotes
    setReversedReportNotes([...reportNotes]?.reverse())
    }
    

  };

  useEffect(() => {
    setFacilityId(loggedInUser?.decodedTokenInfo?.facility?.facilityId);
    getDiagnosisItems(router?.query?.reportId);
  }, [router?.query?.reportId, loggedInUser]);

  const updateRadiologyData = async (e:any) => {
    setOpenCommentBox(false);
    let radiologyData = apiBody
    console.log(e, `changedStatus`);
    await radiologyService
      .addRadiologyReport({ radiologyData })
      .then((response: any) => {
        console.log("next response", response);
        const message = "Status Updated Successfully";
        toast.success(message);
      })
      .catch((err) => {
        const message = `Error Updating report status`;
        console.log(message, err);
        toast.error(message);
      });
    getDiagnosisItems(router?.query?.reportId);
    
  };
console.log(openCommentBox,`OpenCommentBox`)
  return (
    <div>
      <StatusActionCenter
        radiologyData={radiologyData}
        openCommentBox={openCommentBox}
        setOpenCommentBox={setOpenCommentBox}
        getDiagnosisItems={getDiagnosisItems}
        updateRadiologyData={updateRadiologyData}
        apiBody={apiBody}
      />
      <TemplatesInfo 
      radiologyData={radiologyData} 
      apiBody = {apiBody}
      setRadiologyData = {setRadiologyData}
      reversedReportNotes = {reversedReportNotes}
      setReversedReportNotes = {setReversedReportNotes}
      />
      {/* <CustomerInfo radiologyData={radiologyData} /> */}
      <div className="overflow-y-scroll lg:h-[32rem] mb-8 pb-4">
        <TemplateEditLog
          radiologyData={radiologyData}
          //  lastObjAddendum={lastObjAddendum}
          //  setLastObjAddendum={setLastObjAddendum}
          //   radiologyData={radiologyData}
          //   templatesList={templatesList}
            apiBody={apiBody}
            reversedReportNotes = {reversedReportNotes}
            setRadiologyData = {setRadiologyData}
            setReversedReportNotes = {setReversedReportNotes}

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

      <TestInfoSCM
      radiologyData={radiologyData}
      apiBody = {apiBody}
      setReversedReportNotes = {setReversedReportNotes}
      />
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
