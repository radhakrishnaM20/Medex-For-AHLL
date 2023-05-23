import React, { useEffect, useState } from "react";
import radiologyService from "../../services/radiology.service";
import ActionCentre from "./ActionCentre";
import CustomerInfo from "./CustomerInfo";
// import TestInfo from "./TestInfo";
import router from "next/router";
import { useAppSelector } from "../../redux/hooks";
import ordersService from "../../services/orders.service";
import ReportsInfo from "./ReportsInfo";
import DoctorActionCenter from "./DoctorActionCenter";
import RevertLog from "./RevertLog";

function Reports() {
  const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);
  const facilityId = loggedInUser?.decodedTokenInfo?.facility?.facilityId;

  const [radiologyData, setRadiologyData] = useState<any>();
  const [templatesList, setTemplatesList] = useState({});

  const [apiBody, setApiBody] = useState(
    {
      diagnosisId : router?.query?.diagnosisId,
      facilityId:facilityId,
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
      reportImages:[],
      revertLog:[],
      handedOver:false
    }
  )

  const getDiagnosisItems = async (diagnosisId: any) => {
    let filters: any = {};
    filters["diagnosisId"] = router?.query?.diagnosisId;
    filters["facilityId"] =
      loggedInUser?.decodedTokenInfo?.facility?.facilityId;
    const getData = await radiologyService.getDiagnosisItems(filters);

    getData?.data?.diadnosisItems.map((res: any) => {
      if (res?.diagnosisId === router?.query?.diagnosisId) {
        console.log(res, 'get data for radiology')
        
        setRadiologyData(res)
        apiBody.templateInfo.templateId = res?.templateInfo?.templateId
        apiBody.templateInfo.templateName = res?.templateInfo?.templateName
        apiBody.templateInfo.templateContent = res?.templateInfo?.templateContent
        apiBody.status = res?.status
        apiBody.reportDocuments = res?.reportDocuments
        apiBody.conductedInfo.conductedByName = res?.conductedInfo?.conductedByName ? res?.conductedInfo?.conductedByName : ""
        apiBody.conductedInfo.conductedById = res?.conductedInfo?.conductedById ? res?.conductedInfo?.conductedById : ""
        apiBody.conductedInfo.conductedAt = res?.conductedInfo?.conductedAt ? res?.conductedInfo?.conductedAt : ""
        apiBody.reportImages = res?.reportImages,
        apiBody.revertLog= res?.revertLog ? res?.revertLog :[]
        // apiBody.handedOver = res?.handedOver
        

      }
    });
  };

  useEffect(() => {
    getDiagnosisItems(router?.query?.diagnosisId);
  }, [router?.query?.diagnosisId, loggedInUser]);
  return (
    <div>
      <CustomerInfo radiologyData={radiologyData} />
      <div className='overflow-y-scroll lg:h-[32rem] mb-8 pb-4'>
      <ReportsInfo
        radiologyData={radiologyData}
        templatesList={templatesList}
        apiBody={apiBody}
        setApiBody={setApiBody}
      />
      <RevertLog
      radiologyData={radiologyData}
      templatesList={templatesList}
      apiBody={apiBody}
      setApiBody={setApiBody}
      />
      <DoctorActionCenter
        radiologyData={radiologyData}
        apiBody={apiBody}
        setApiBody={setApiBody}
      />
          </div>
    </div>
  );
}

export default Reports;
