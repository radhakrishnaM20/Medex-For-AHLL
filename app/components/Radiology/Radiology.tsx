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
import { REPORT_TYPE } from "../../constants/index";
import emrService from "../../services/emr.service";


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
  const [loading, setLoading] = useState(false);
  const [getEmrResourceInfoFromEMR, setEmrResourceInfoFromEMR] = useState<any>();
  const [disableSaveButton, setDisableSaveButton] = useState(false)
  const [reportStatus, setReportStatus] = useState(null);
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
    apiBody.isProHealth = getData?.isProHealth;
    setReportStatus(() => getData?.status);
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

  useEffect(async () => {
    setFacilityId(loggedInUser?.decodedTokenInfo?.facility?.facilityId);
    getDiagnosisItems(router?.query?.reportId);

    if (apiBody?.conductingDoctorInfo) {
      getDoctorResourceList();
    }

  }, [router?.query?.reportId, loggedInUser]);


  const getDoctorResourceList = async () => {
    await emrService.getEmrResourceInfo(apiBody?.conductingDoctorInfo?.conductedById).then((res) => {
      console.log(res?.data?.data, `ress===>1`)
      if (res?.data?.data?.length > 0) {
        let ResourceInfoFromEMRSchema: any = {};
        res?.data?.data?.map(item => {
          if (apiBody?.conductingDoctorInfo?.conductedById === item?.attributes?.providerId) {
            ResourceInfoFromEMRSchema = {
              qualification: item?.attributes?.qualification,
              registrationId: item?.attributes?.registrationId,
              fullName: item?.attributes?.fullName
            }
            setEmrResourceInfoFromEMR({ ...ResourceInfoFromEMRSchema });
            console.log("ResourceInfoFromEMRSchema", ResourceInfoFromEMRSchema)
          }
        }
        );
      }
    })
  }

  console.log("Latest updatedAt value:", moment(radiologyData?.reportNotes?.[radiologyData?.reportNotes?.length - 1]?.updatedAt * 1000).format("DD-MM-YYYY HH:mm"), radiologyData);
  console.log("radiologyDataradiologyData", radiologyData)
  const updateRadiologyData = async (e: any) => {

    if (reportStatus === RadiologyStatus?.ASSIGNED_TO_DOCTOR && apiBody?.conductingDoctorInfo) {
      apiBody.status = reportStatus;
    }
    else if (reportStatus === RadiologyStatus?.REPORT_SIGNED_OFF) {
      apiBody.status = reportStatus;
    } else if (apiBody?.status !== RadiologyStatus?.REPORT_CANCELLED) {
      apiBody.status = reportStatus;
    }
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

    let res = await emrService.getEmrResourceInfo(apiBody?.conductingDoctorInfo?.conductedById)
    // .then((res) => {
    //   console.log(res?.data?.data, `ress===>1`)

    //   const ResourceInfoFromEMRSchema = res?.data?.data?.map((item:any) => ({
    //     qualification: item?.attributes?.qualification,
    //     registrationId: item?.attributes?.registrationId,
    //     fullName: item?.attributes?.fullName
    //   }));

    console.log(radiologyData, getEmrResourceInfoFromEMR, "REPORT_SIGNED_OFF-123");

    if (radiologyData?.status === RadiologyStatus.REPORT_SIGNED_OFF) {
      //       let html = `<!DOCTYPE html>
      //     <html>
      //        <head>
      //           <title>Radiology Report</title>
      //           <style>
      //              @page {
      //              size: A4;
      //              margin: 0;
      //              }
      //              body {
      //              margin: 0;
      //              }
      //              .page-header,
      //              .page-header-space {
      //              height: 200px;
      //              }
      //              .page-footer,
      //              .page-footer-space {
      //              height: 100px;
      //              }
      //              .page-footer {
      //              position: fixed;
      //              bottom: 0;
      //              width: 100%;
      //              border-top: 1px solid black;
      //              }
      //              .page-header {
      //              position: fixed;
      //              top: 0mm;
      //              width: 100%;
      //              border-bottom: 1px solid black;
      //              }
      //              .center {
      //              text-align: center;
      //              }  
      //              .page {
      //              page-break-after: always;
      //              }
      //              @media print {
      //              thead {
      //              display: table-header-group;
      //              }
      //              tfoot {
      //              display: table-footer-group;
      //              }
      //              button {
      //              display: none;
      //              }
      //              body {
      //              margin: 0;
      //              }
      //              }
      //              .footer, .footer-space {
      //              height: 200px;
      //              }
      //              .header, .header-space{
      //              height: 100px;
      //              }
      //              .header {
      //              position: fixed;
      //              top: 0;
      //              }
      //              .footer {
      //              position: fixed;
      //              bottom: 0;
      //              }
      //              .content{
      //               padding-left: 2rem;
      //               padding-right: 2rem;
      //             }
      //              .grid-container {
      //              display: grid;
      //              row-gap: 5px;
      //              grid-template-columns: repeat(4, 200px);
      //              }
      //              .p1 {
      //              font-family: "Times New Roman", Times, serif;
      //              }
      //              .grid-item {
      //              padding: 1px;
      //              text-align: left;
      //              }
      //              .left{
      //              text-align: left
      //              }
      //              .right{
      //              text-align: right;
      //              font-weight: 900;
      //              }
      //              .urlImg{
      //               height: 70px;
      //               width: 90px;
      //               padding-left: 42rem;
      //             }
      //              #background{
      //              position:fixed;
      //              z-index:0;
      //              color: #0d745e;
      //              font-size: 100px;
      //              font-weight: 400px;
      //              display: flex;
      //              justify-content: center;
      //              align-items: center; 
      //              top: 0;
      //              left: 0;
      //              right: 0;
      //              bottom: 0;
      //              opacity: 0.2;
      //              }
      //              #bg-text
      //              {
      //              color:lightgrey;
      //              font-size:100px;
      //              transform:rotate(300deg);
      //              -webkit-transform:rotate(300deg);
      //              }
      //           </style>
      //        </head>
      //        <body>
      //           <table style="width: 100%;">
      //              <thead>
      //                 <tr>
      //                    <td>
      //                       <div class="header-space">&nbsp;</div>
      //           <hr>
      //                    </td>
      //                 </tr>
      //              </thead>
      //              <tbody>
      //    <tr>
      //       <td>
      //          <div class="content">
      //             <div>
      //             <div style="padding: 10px; font-size: 15px;">
      //             <table style="width: 100%; border-collapse: collapse;">
      //                <tr>
      //                   <td style="padding: 2px ; width: 20%; vertical-align: top">Patient Name</td>
      //                   <td style="padding: 2px ; width: 30%;vertical-align: top">:&nbsp${radiologyData?.customerInfo?.fullName}</td>
      //                   <td style="padding: 2px ; width: 20%;vertical-align: top">Age</td>
      //                   <td style="padding: 2px ; width: 30%;vertical-align: top">:&nbsp${dobInEpochToAge(dateNew(radiologyData?.customerInfo?.dobInEpoch))}</td>
      //                </tr>
      //                <tr>
      //                   <td style="padding: 2px ;vertical-align: top">UHID</td>
      //                   <td style="padding: 2px ;vertical-align: top">:&nbsp${radiologyData?.customerInfo?.appUserDisplayId}</td>
      //                   <td style="padding: 2px ;vertical-align: top">OP Visit No.</td>
      //                   <td style="padding: 2px ;vertical-align: top">:&nbsp${radiologyData?.orderInfo?.visitDisplayId}</td>
      //                </tr>
      //                <tr>
      //                   <td style="padding: 2px ;vertical-align: top">Printed On</td>
      //                   <td style="padding: 2px ;vertical-align: top">:&nbsp${moment(radiologyData?.reportNotes?.[radiologyData?.reportNotes?.length - 1]?.updatedAt * 1000).format("DD-MM-YYYY hh:mm A")}</td>
      //                   <td style="padding: 2px ;vertical-align: top">Adm/Consult Doctor</td>
      //                   <td style="padding: 2px ;vertical-align: top">:&nbsp${radiologyData?.conductingDoctorInfo?.conductedByName ? radiologyData?.conductingDoctorInfo?.conductedByName : "--"}</td>
      //                </tr>
      //                <tr>
      //                   <td style="padding: 2px ;vertical-align: top">Department</td>
      //                   <td style="padding: 2px ;vertical-align: top">:&nbsp${"Radiology"}</td>
      //                   <td style="padding: 2px ;vertical-align: top">Qualification</td>
      //                   <td style="padding: 2px ;vertical-align: top">:&nbsp${getEmrResourceInfoFromEMR?.qualification
      //           ? getEmrResourceInfoFromEMR?.qualification
      //           : "--"}</td>
      //                </tr>
      //                <tr>
      //                   <td style="padding:2px ;vertical-align: top">Registration No.</td>
      //                   <td style="padding:2px;vertical-align: top" colspan="3">:&nbsp${getEmrResourceInfoFromEMR?.registrationId
      //           ? getEmrResourceInfoFromEMR?.registrationId
      //           : "--"}</td>
      //                </tr>
      //             </table>
      //          </div>
      //                <div class="center ; p1">
      //                   ${radiologyData?.status !== "report_signed_off" ? `
      //                   <h2>Report</h2>
      //                   `: ""}
      //                   <hr>
      //                   ${radiologyData?.serviceType ==
      //           "AHLL_CARDIOLOGY_CONSULTATION"
      //           ? `
      //                   <h3>DEPARTMENT OF CARDIOLOGY</h3>
      //                   `
      //           : `
      //                   <h3>DEPARTMENT OF RADIOLOGY</h3>
      //                   `
      //         }
      //                   <hr>
      //                   <h4>
      //                      ${radiologyData?.testName
      //           ? radiologyData?.testName
      //           : "--"
      //         }
      //                      <hr>
      //                   </h4>
      //                </div>
      //                <div>
      //                   <div>
      //                      <div id="background">
      //                         ${radiologyData?.status !== "report_signed_off"
      //           ? `
      //                         <p id="bg-text"> Provisional Report</p>
      //                         `
      //           : ""
      //         }
      //                      </div>
      //                      <div class="p1">
      //                         <br>
      //                         ${radiologyData?.reportNotes?.[
      //           radiologyData?.reportNotes?.length - 1
      //         ]?.notes
      //           ? radiologyData?.reportNotes?.[
      //             radiologyData?.reportNotes
      //               ?.length - 1
      //           ]?.notes
      //           : "No Reports Available"
      //         }
      //                      </div>
      //                      <div class="grid-container ; p1">
      //                         <br/>
      //                      </div>
      //                      <p class="center">---End Of The Report---</p>
      //                      <div class="p1">
      //                         ${radiologyData?.conductingDoctorInfo?.signUrl ? `<img class="urlImg" src="${radiologyData?.conductingDoctorInfo?.signUrl}"/>` : ""}
      //                         <p class="right"> ${radiologyData?.conductingDoctorInfo
      //           ?.conductedByName
      //           ? radiologyData?.conductingDoctorInfo
      //             ?.conductedByName
      //           : "--"
      //         } 
      //                         </p>
      //                         <div style="text-align: right;">
      //                            ${getEmrResourceInfoFromEMR?.registrationId ? getEmrResourceInfoFromEMR?.registrationId : "--"}
      //                         </div>
      //                         <div style="text-align: right;">
      //                            ${"Radiology"}
      //                         </div>
      //                      </div>
      //                   </div>
      //                </div>
      //             </div>
      //          </div>
      //       </td>
      //    </tr>
      // </tbody>
      //              <tfoot>
      //                 <tr>
      //                    <td>
      //                       <div class="footer-space">&nbsp;</div>
      //                    </td>
      //                 </tr>
      //              </tfoot>
      //           </table>
      //           ${logo?.preferenceInfo?.headerLogo
      //           ? `<div class="header">
      //           <img class="" src="${logo?.preferenceInfo?.headerLogo}" alt="Header Logo" width="100%"/>
      //        </div>`
      //           : ""
      //         }

      //             ${logo?.preferenceInfo?.footerLogo
      //           ? `<div class="footer">
      //             <img class="page-footer" src="
      //            ${logo?.preferenceInfo?.footerLogo}
      //            " alt="Footer Logo" width="100%"/>
      //          </div>`
      //           : ""
      //         }
      //           </div>
      //        </body>
      //     </html>
      //     `;

      // let finalTemplate = html;
      // console.log(html, "html-pdf");
      // // saving the template details in blob
      // const uploadReport = await blobService.uploadDocStringToBlob(
      //   finalTemplate
      // );
      // const result = JSON.parse(JSON.stringify(uploadReport));
      // setReportBlobUrl(result.data.data.blobUrl);

      // console.log(
      //   finalTemplate,
      //   result.data.data.blobUrl,
      //   "createrecreatereportport"
      // );

      const createReportObj = {
        medexUid: radiologyData?.customerInfo?.medexUID,
        prismUHID: radiologyData?.customerInfo?.appUserDisplayId,
        reportDescription: "",
        reportType: REPORT_TYPE?.RADIOLOGY_REPORT,
        // radiologyData?.serviceType == "AHLL_CARDIOLOGY_CONSULTATION"
        //   ? "CARDIOLOGY_REPORT"
        //   : "RADIOLOGY_REPORT",
        additionalParams: {
          visitDisplayId: radiologyData?.orderInfo?.visitDisplayId,
          orderBillId: radiologyData?.orderInfo?.orderBillId

        },
        customerInfo: {
          email: radiologyData?.customerInfo?.email,
          fullName: radiologyData?.customerInfo?.fullName,
          mobileNumber: radiologyData?.customerInfo?.phone,
        },
        providerInfo: {
          doctorName: radiologyData?.conductingDoctorInfo?.conductedByName,
        },
        // reportUrl: result.data.data.blobUrl,
        reportData: {
          test: radiologyData?.testName,
          testId: radiologyData?.testId,
        },
        sourceInfo: {
          sourceName: "",
        },
        reportRefId: radiologyData?.fulfillmentDisplayId,
        isProHealth: radiologyData?.isProHealth
      };
      await ahllCustomerReports.createReports(createReportObj);
      console.log(createReportObj, "createreportcreatereport");
    }

    // console.log(radiologyData,"radiologyDataradiologyData")
  };
  console.log(radiologyData, "radiologyDataradiologyData")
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
        loading={loading}
        setLoading={setLoading}
        setReportStatus={setReportStatus}
        setRadiologyData={setRadiologyData}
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
        loading={loading}
        setLoading={setLoading}
        disableSaveButton={disableSaveButton}
        setDisableSaveButton={setDisableSaveButton}
      />

      <div className="overflow-y-scroll lg:h-full">
        <TemplateEditLog
          radiologyData={radiologyData}
          apiBody={apiBody}
          reversedReportNotes={reversedReportNotes}
          setRadiologyData={setRadiologyData}
          setReversedReportNotes={setReversedReportNotes}
          loading={loading}
          setLoading={setLoading}
          disableSaveButton={disableSaveButton}
          setDisableSaveButton={setDisableSaveButton}
        />
      </div>
      {console.log("hideScmTestInfo", hideScmTestInfo)}
      {hideScmTestInfo ? null : (
        <TestInfoSCM
          radiologyData={radiologyData}
          setRadiologyData={setRadiologyData}
          apiBody={apiBody}
          setReversedReportNotes={setReversedReportNotes}
          loading={loading}
          setLoading={setLoading}
        />
      )}
    </div>
  );
}

export default Radiology;
