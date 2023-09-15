//@ts-nocheck

import React, { useEffect, useState } from "react";
import radiologyService from "../../services/radiology.service";
import ActionCentre from "./ActionCentre";
import CustomerInfo from "./CustomerInfo";
import TestInfo from "./TestInfo";
import router from "next/router";
import { useAppSelector } from "../../redux/hooks";
import ordersService from "../../services/orders.service";
import { MedexDiagnosisStatus, RadiologyStatus } from "../../models/MedexOrder";
import StatusActionCenter from "./StatusActionCenter";
import TemplatesInfo from "./TemplatesInfo";
import TemplateEditLog from "./TemplateEditLog";
import { lineItemsSchema } from "../../schemaFiles/orderLineItems";
import { RadiologyReportSchema } from "../../schemaFiles/radiologySchema";
import { toast } from "react-toastify";
import TestInfoSCM from "./TestInfoSCM";
import blobService from "../../services/blob.service";
import { dobInEpochToAge } from "../../utilities/commons";
import { dateNew } from "../Billing/ReUsableFunctions";
import moment from "moment";
import { PREFERENCE_TYPES } from "../../constants";
import ahllCustomerReports from "../../services/reports.service";

function Radiology() {
  const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);
  const [facilityId, setFacilityId] = useState(
    loggedInUser?.decodedTokenInfo?.facility?.facilityId
  );
  const [openCommentBox, setOpenCommentBox] = useState(false);
  const [radiologyData, setRadiologyData] = useState<any>();
  const [reversedReportNotes, setReversedReportNotes] = useState<any>();
  const [reportBlobUrl, setReportBlobUrl] = useState({});
  const [finalReport, setFinalReport] = useState("");
  const [logo, setLogo] = useState<any>();
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  const [openDocModal, setOpenDocModal] = useState(false);
  const [hideScmTestInfo, setHideScmTestInfo] = useState(false);

  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );
  const getAhllAppScopes = () => {
    let radiologyPreferences = userPreferences?.find(
      (AllScopes: any) =>
        AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
    );
    console.log(radiologyPreferences, `radiologyPreferencess`);
    setOneHubUserPreferences(radiologyPreferences);
    if (userPreferences?.length > 0) {
      let Logo = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.PRINT_LOGOS
      );
      setLogo(Logo);
    }
  };
  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences]);

  const apiBody = RadiologyReportSchema;
  const getDiagnosisItems = async (reportId: any) => {
    let filters: any = {};
    filters["reportId"] = router?.query?.reportId;
    const getData = await radiologyService.radiologyTestByReportId(reportId);
    console.log("getData444455", getData);
    setRadiologyData({ ...getData });
    (apiBody.clientId = getData?.clientId),
      (apiBody.reportId = reportId),
      (apiBody.status = getData?.status);
    apiBody.conductingDoctorInfo = getData?.conductingDoctorInfo;
    apiBody.customerInfo = getData?.customerInfo;
    apiBody.departmentInfo = getData?.departmentInfo;
    apiBody.facilityInfo = getData?.facilityInfo;
    apiBody.fulfillmentDisplayId = getData?.fulfillmentDisplayId;
    apiBody.fulfillmentId = getData?.fulfillmentId;
    apiBody.group = getData?.group;
    apiBody.orderInfo = getData?.orderInfo;
    apiBody.reportDocuments = getData?.reportDocuments;
    apiBody.reportImages = getData?.reportImages;
    apiBody.reportNotes = getData?.reportNotes?.length
      ? getData?.reportNotes
      : [];
    apiBody.serviceType = getData?.serviceType;
    apiBody.statusLog = getData?.statusLog;
    apiBody.subGroup = getData?.subGroup;
    apiBody.technicianNotes = getData?.technicianNotes;
    apiBody.testCode = getData?.testCode;
    apiBody.testId = getData?.testId;
    apiBody.testName = getData?.testName;
    apiBody.testType = getData?.testType;
    apiBody.requiredFilms = getData?.requiredFilms;
    apiBody.suggestedScmItems = getData?.suggestedScmItems
      ? getData?.suggestedScmItems
      : [];
    apiBody.scmItemsUsed = getData?.scmItemsUsed ? getData?.scmItemsUsed : [];
    console.log("apiBodyapiBody", getData?.reportNotes, apiBody?.reportNotes);
    if (getData?.reportNotes?.length > 0) {
      let reportNotes: any = getData?.reportNotes;
      setReversedReportNotes([...reportNotes]?.reverse());
    }

    if (getData?.conductingDoctorInfo?.conductedById) {
      if (
        getData?.conductingDoctorInfo?.conductedById ===
        loggedInUser?.resourceId
      ) {
        setHideScmTestInfo(true);
      } else {
        setHideScmTestInfo(false);
      }
    } else {
      setHideScmTestInfo(false);
    }
  };

  useEffect(() => {
    setFacilityId(loggedInUser?.decodedTokenInfo?.facility?.facilityId);
    getDiagnosisItems(router?.query?.reportId);
  }, [router?.query?.reportId, loggedInUser]);

  const updateRadiologyData = async (e: any) => {
    setOpenCommentBox(false);
    setOpenDocModal(false);
    let radiologyData = apiBody;
    console.log(e, `changedStatus`);
    await radiologyService
      .addRadiologyReport({ radiologyData })
      .then((response: any) => {
        console.log("next response", response);
        const message = "Updated Successfully";
        toast.success(message);
      })
      .catch((err) => {
        const message = `Error Updating report status`;
        console.log(message, err);
        toast.error(message);
      });
    getDiagnosisItems(router?.query?.reportId);

    if (radiologyData?.status === RadiologyStatus.REPORT_SIGNED_OFF) {
      let html = `<!DOCTYPE html>
    <html>
       <head>
          <title>Radiology Report</title>
          <style>
             @page {
             size: A4;
             margin: 0;
             }
             body {
             margin: 0;
             }
             .page-header,
             .page-header-space {
             height: 200px;
             }
             .page-footer,
             .page-footer-space {
             height: 100px;
             }
             .page-footer {
             position: fixed;
             bottom: 0;
             width: 100%;
             border-top: 1px solid black;
             }
             .page-header {
             position: fixed;
             top: 0mm;
             width: 100%;
             border-bottom: 1px solid black;
             }
             .center {
             text-align: center;
             }  
             .page {
             page-break-after: always;
             }
             @media print {
             thead {
             display: table-header-group;
             }
             tfoot {
             display: table-footer-group;
             }
             button {
             display: none;
             }
             body {
             margin: 0;
             }
             }
             .footer, .footer-space {
             height: 200px;
             }
             .header, .header-space{
             height: 100px;
             }
             .header {
             position: fixed;
             top: 0;
             }
             .footer {
             position: fixed;
             bottom: 0;
             }
             .grid-container {
             display: grid;
             row-gap: 5px;
             grid-template-columns: repeat(4, 200px);
             }
             .p1 {
             font-family: "Times New Roman", Times, serif;
             }
             .grid-item {
             padding: 8px;
             text-align: left;
             }
             .left{
             text-align: left
             }
             .right{
             text-align: right;
             font-weight: 900;
             }
             #background{
             position:fixed;
             z-index:0;
             color: #0d745e;
             font-size: 100px;
             font-weight: 400px;
             display: flex;
             justify-content: center;
             align-items: center; 
             top: 0;
             left: 0;
             right: 0;
             bottom: 0;
             opacity: 0.2;
             }
             #bg-text
             {
             color:lightgrey;
             font-size:100px;
             transform:rotate(300deg);
             -webkit-transform:rotate(300deg);
             }
          </style>
       </head>
       <body>
          <table>
             <thead>
                <tr>
                   <td>
                      <div class="header-space">&nbsp;</div>
          <hr><hr>
                   </td>
                </tr>
             </thead>
             <tbody>
                <tr>
                   <td>
                      <div class="content">
                        
                         <div>
                            <div class="grid-container ; p1">
                               <div class="grid-item">Patient Name</div>
                               <div class="grid-item">:${
                                 radiologyData?.customerInfo?.fullName
                               }
                               </div>
                               <div class="grid-item">Age</div>
                               <div class="grid-item">:${dobInEpochToAge(
                                 dateNew(
                                   radiologyData?.customerInfo?.dobInEpoch
                                 )
                               )}
                               </div>
                               <div class="grid-item">UHID</div>
                               <div class="grid-item">:${
                                 radiologyData?.customerInfo?.appUserDisplayId
                               }
                               </div>
                               <div class="grid-item">OP Visit No.</div>
                               <div class="grid-item">: ${
                                 radiologyData?.orderInfo?.orderDisplayId
                               }
                               </div>
                               <div class="grid-item">Printed On</div>
                               <div class="grid-item">: ${moment(
                                 radiologyData?.reportNotes?.[
                                   radiologyData?.reportNotes?.length - 1
                                 ]?.updatedAt
                               )
                                 .toLocaleString()
                                 .replace(" GMT+0530", "")}
                               </div>
                               <div class="grid-item ml-2">Adm/Consult Doctor</div>
                               <div class="grid-item">:${
                                 radiologyData?.conductingDoctorInfo
                                   ?.conductedByName
                                   ? radiologyData?.conductingDoctorInfo
                                       ?.conductedByName
                                   : "--"
                               }
                               </div>
                            </div>
                            <hr>
                            <div class="center ; p1">
                               ${
                                 radiologyData?.status !== "report_signed_off"
                                   ? `
                               <h2>Report</h2>
                               `
                                   : ""
                               }
                               <hr>
                               ${
                                 radiologyData?.serviceType ==
                                 "AHLL_CARDIOLOGY_CONSULTATION"
                                   ? `
                               <h3>DEPARTMENT OF CARDIOLOGY</h3>
                               `
                                   : `
                               <h3>DEPARTMENT OF RADIOLOGY</h3>
                               `
                               }
                               <hr>
                               <h4>${
                                 radiologyData?.testName
                                   ? radiologyData?.testName
                                   : "--"
                               }
                               </h4>
                            </div>
                            <div>
                               <div>
                               <div id="background">
                               ${
                                 radiologyData?.status !== "report_signed_off"
                                   ? `<p id="bg-text"> Provisional Report</p>`
                                   : ""
                               }
                    
                            </div>
                                  <div class="p1">
                                     <br>
                                     ${
                                       radiologyData?.reportNotes?.[
                                         radiologyData?.reportNotes?.length - 1
                                       ]?.notes
                                         ? radiologyData?.reportNotes?.[
                                             radiologyData?.reportNotes
                                               ?.length - 1
                                           ]?.notes
                                         : "No Reports Available"
                                     }
                                  </div>
                                  <div class="grid-container ; p1">
                                     <p class="left">Printed On: ${moment(
                                       radiologyData?.reportNotes?.[
                                         radiologyData?.reportNotes?.length - 1
                                       ]?.updatedAt
                                     )
                                       .toLocaleString()
                                       .replace(" GMT+0530", "")} 
                                     </p>
                                     <br/>
                                     <p class="center"> ---End Of The Report--- </p>
                                  </div>
                                  <div class="p1">
                                     <p class="right"> ${
                                       radiologyData?.conductingDoctorInfo
                                         ?.conductedByName
                                         ? radiologyData?.conductingDoctorInfo
                                             ?.conductedByName
                                         : "--"
                                     } 
                                     </p>
                                  </div>
                               </div>
                            </div>
                         </div>
                      </div>
                   </td>
                </tr>
             </tbody>
             <tfoot>
                <tr>
                   <td>
                      <div class="footer-space">&nbsp;</div>
                   </td>
                </tr>
             </tfoot>
          </table>
          <div class="header">
             <img class="" src="${
               logo?.preferenceInfo?.headerLogo
             }" alt="Header Logo" width="100%"/>
          </div>

          // <div class="footer">
            //  <img class="page-footer" src="
            //  ${logo?.preferenceInfo?.footerLogo}
             " alt="Footer Logo" width="100%"/>
          // </div>
          </div>
          
       </body>
    </html>
    `;

      let finalTemplate = html;
      // saving the template details in blob
      const uploadReport = await blobService.uploadDocStringToBlob(
        finalTemplate
      );
      const result = JSON.parse(JSON.stringify(uploadReport));
      setReportBlobUrl(result.data.data.blobUrl);

      console.log(
        finalTemplate,
        result.data.data.blobUrl,
        "createrecreatereportport"
      );

      const createReportObj = {
        medexUid: radiologyData?.customerInfo?.medexUID,
        prismUHID: radiologyData?.customerInfo?.medexUIDappUserDisplayId,
        reportDescription: "",
        reportType:
          radiologyData?.serviceType == "AHLL_CARDIOLOGY_CONSULTATION"
            ? "CARDIOLOGY_REPORT"
            : "RADIOLOGY_REPORT",
        additionalParams: {
          visitDisplayId: "",
        },
        customerInfo: {
          fullName: radiologyData?.customerInfo?.fullName,
          mobileNumber: radiologyData?.customerInfo?.phone,
        },
        providerInfo: {
          doctorName: radiologyData?.conductingDoctorInfo?.conductedByName,
        },
        reportUrl: result.data.data.blobUrl,
        reportData: {
          test: radiologyData?.testName,
        },
        sourceInfo: {
          sourceName: "",
        },
      };
      await ahllCustomerReports.createReports(createReportObj);
      console.log(createReportObj, "createreportcreatereport");
    }

    // console.log(radiologyData,"radiologyDataradiologyData")
  };

  console.log(openCommentBox, apiBody, `OpenCommentBox`);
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
        apiBody={apiBody}
        setRadiologyData={setRadiologyData}
        reversedReportNotes={reversedReportNotes}
        setReversedReportNotes={setReversedReportNotes}
        setReportBlobUrl={setReportBlobUrl}
        reportBlobUrl={reportBlobUrl}
        finalReport={finalReport}
        setFinalReport={setFinalReport}
        openCommentBox={openCommentBox}
        setOpenCommentBox={setOpenCommentBox}
        updateRadiologyData={updateRadiologyData}
        openDocModal={openDocModal}
        setOpenDocModal={setOpenDocModal}
      />

      <div className="overflow-y-scroll lg:h-full">
        <TemplateEditLog
          radiologyData={radiologyData}
          apiBody={apiBody}
          reversedReportNotes={reversedReportNotes}
          setRadiologyData={setRadiologyData}
          setReversedReportNotes={setReversedReportNotes}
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
      {console.log("hideScmTestInfo", hideScmTestInfo)}
      {hideScmTestInfo ? null : (
        <TestInfoSCM
          radiologyData={radiologyData}
          setRadiologyData={setRadiologyData}
          apiBody={apiBody}
          setReversedReportNotes={setReversedReportNotes}
        />
      )}
    </div>
  );
}

export default Radiology;
