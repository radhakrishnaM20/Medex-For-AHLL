import React, { useEffect, useState } from "react";
import radiologyService from "../../services/radiology.service";

import router from "next/router";
import { useAppSelector } from "../../redux/hooks";
import ordersService from "../../services/orders.service";
import CustomerInfo from "../Radiology/CustomerInfo";
import TestInfo from "../Radiology/TestInfo";
import ActionCentre from "../Radiology/ActionCentre";

function Cardiology() {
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
    reportImages: [],
  });

  const [isValidated, setIsValidated] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  const [uploadedDocuments, setUploadedDocuments] = useState([]);
  const [uploadedImage, setUploadedImage] = useState([]);

  const getDiagnosisItems = async (diagnosisId: any) => {
    let filters: any = {};
    filters["diagnosisId"] = router?.query?.diagnosisId;
    filters["facilityId"] =
      loggedInUser?.decodedTokenInfo?.facility?.facilityId;
    const getData = await radiologyService.getDiagnosisItems(filters);
    console.log(getData?.data, "get data for radiology");
    getData?.data?.diadnosisItems.map((res: any) => {
      if (res?.diagnosisId === router?.query?.diagnosisId) {
        setRadiologyData(res);
        apiBody.templateInfo.templateContent =
          res?.templateInfo?.templateContent;
        apiBody.templateInfo.templateId = res?.templateInfo?.templateId;
        apiBody.templateInfo.templateName = res?.templateInfo?.templateName;
        apiBody.status = res?.status;
        apiBody.reportDocuments = res?.reportDocuments;
        apiBody.reportImages = res?.reportImages;
        setIsValidated(
          apiBody?.status === "Validated" || apiBody?.status === "Completed"
            ? true
            : false
        );
        setIsComplete(apiBody?.status === "Completed" ? true : false);
        setApiBody(apiBody);
      }
    });
    let templateFilter: any = {};
    if (getData?.data?.diadnosisItems) {
      templateFilter["testId"] = getData?.data?.diadnosisItems?.[0]?.testId;
      templateFilter["facilityId"] =
        loggedInUser?.decodedTokenInfo?.facility?.facilityId;
      const templates = await ordersService.getTemplatesByTest(templateFilter);
      console.log(templates?.data?.templateAssign?.[0], `templatestemplates`);
      setTemplatesList(templates?.data?.templateAssign?.[0]);
    }
  };

  const changeStatus = (e: any) => {
    apiBody.status = e;
    setApiBody(apiBody);
  };

  console.log(apiBody, radiologyData, `apiBodyapiBody`);
  useEffect(() => {
    getDiagnosisItems(router?.query?.diagnosisId);
  }, [router?.query?.diagnosisId, loggedInUser]);

  return (
    <div>
      <CustomerInfo radiologyData={radiologyData} />
      <TestInfo
        radiologyData={radiologyData}
        templatesList={templatesList}
        apiBody={apiBody}
        setApiBody={setApiBody}
        changeStatus={changeStatus}
        uploadedDocuments={uploadedDocuments}
        setUploadedDocuments={setUploadedDocuments}
        uploadedImage={uploadedImage}
        setUploadedImage={setUploadedImage}
      />
      <ActionCentre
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
      />
    </div>
  );
}

export default Cardiology;
