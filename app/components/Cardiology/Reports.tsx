import React, { useEffect, useState } from "react";
import radiologyService from "../../services/radiology.service";

import router from "next/router";
import { useAppSelector } from "../../redux/hooks";
import ordersService from "../../services/orders.service";
import CustomerInfo from "../Radiology/CustomerInfo";
import ReportsInfo from "../Radiology/ReportsInfo";
import DoctorActionCenter from "./DoctorActionCenter";
import RevertLog from "../Radiology/RevertLog";

function Reports() {
  const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);
  const facilityId = loggedInUser?.decodedTokenInfo?.facility?.facilityId;

  const [radiologyData, setRadiologyData] = useState<any>();
  const [templatesList, setTemplatesList] = useState({});
  const [apiBody, setApiBody] = useState({
    diagnosisId: router?.query?.diagnosisId,
    facilityId: facilityId,
    status: "",
    templateInfo: {
      templateId: "",
      templateContent: "",
      templateName: "",
    },
    conductedInfo: {
      conductedByName: "",
      conductedAt: "",
      conductedById: "",
    },
    reportDocuments: [],
    handedOver:false
  });

  const getDiagnosisItems = async (diagnosisId: any) => {
    let filters: any = {};
    filters["diagnosisId"] = router?.query?.diagnosisId;
    filters["facilityId"] =
      loggedInUser?.decodedTokenInfo?.facility?.facilityId;
    const getData = await radiologyService.getDiagnosisItems(filters);

    getData?.data?.diadnosisItems.map((res: any) => {
      if (res?.diagnosisId === router?.query?.diagnosisId) {
        console.log(res?.templateInfo, "get data for radiology");
        setRadiologyData(res);
        apiBody.templateInfo.templateId = res?.templateInfo?.templateId;
        apiBody.templateInfo.templateName = res?.templateInfo?.templateName;
        apiBody.templateInfo.templateContent =
          res?.templateInfo?.templateContent;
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
