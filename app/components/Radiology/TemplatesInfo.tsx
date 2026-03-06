import React from "react";
import router, { useRouter } from "next/router";
import style from "../Billing/Billing.module.css";
import { dateNew } from "../Billing/ReUsableFunctions";
import { Fragment, useEffect, useState } from "react";
import TemplatesPreviewModal from "./TemplatesPreviewModal";
import { RadiologyStatus, Pacs_Proc_Priority } from "../../models/MedexOrder";
import { dobInEpochToAge } from "../../utilities/commons";
import moment from "moment";
import { useAppSelector } from "../../redux/hooks";
import { PREFERENCE_TYPES } from "../../constants";
import Notes from "./Notes";
import ConductingDoctorModal from "./ConductingDoctorModal";
import TechnicianRemarksModal from "./TechnicianRemarksModal";
import Loader from "./Loader";
import emrService from "../../services/emr.service";
import * as Handlebars from "handlebars";
import PatientConsentFormModal from "../Registration/PatientConsentFormModal";
import blobService from "../../services/blob.service";
import radiologyService from "../../services/radiology.service";
import iamService from "../../services/iam.service";
import RadiologyPrint from "../../common/Print-Formats/Radiology-Print";
import configService from "../../config";

function TemplatesInfo({
  radiologyData,
  apiBody,
  setRadiologyData,
  reversedReportNotes,
  setReversedReportNotes,
  reportBlobUrl,
  setReportBlobUrl,
  setFinalReport,
  finalReport,
  openCommentBox,
  setOpenCommentBox,
  getDiagnosisItems,
  updateRadiologyData,
  openDocModal,
  setOpenDocModal,
  setDisableSaveButton,
  disableSaveButton,
  isPacs,
  setIsPacsRequired,
  pacsRequired,
}: any) {
  const router = useRouter();
  const blobUrl: any = configService.blob().url;
  const [logo, setLogo] = useState<any>();
  const [templateModal, setTemplateModal] = useState(false);
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  const [printButton, setPrintButton] = useState(false);
  const [loading, setLoading] = useState(false);
  const exchangeToken = localStorage.getItem("exchangeToken");
  const [open, setOpen] = useState(false);
  const [technicianNotes, setTechnicianNotes] = useState("");
  const [openTechnicianModal, setOpenTechnicianModal] = useState(false);
  const [headerAndFooterState, setHeaderAndFooterState] = useState(true);
  const [getEmrResourceInfoFromEMR, setEmrResourceInfoFromEMR] =
    useState<any>();

  const [consentAcceptCheck, SetConsentAcceptCheck] = useState(false);
  const [submitButtonHide, setSubmitButtonHide] = useState(false);
  const [patientConsentModal, setPatientConsentModal] = useState(false);
  const [isConsentGiven, setIsConsentGiven] = useState(false);
  const [consentFormBloburl, setConsentFormBloburl] = useState("");
  // const [proc_Priority, setProc_Priority] = useState();
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const pacsPriority = new Pacs_Proc_Priority();
  const priorities = pacsPriority.Proc_Priority;

  const editTemplatePreview = () => {
    setLoading(true);
    setTemplateModal(true);
    setLoading(false);
  };

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }

    // if(radiologyData?.reportNotes?.length > 0)
    // {
    //   setPrintButton(true)
    // }
  }, [userPreferences]);

  async function downloadReport() {
    if (radiologyData?.outSourceReportUrl) {
      const blobName = radiologyData?.outSourceReportUrl.split(
        `${blobUrl}/blob/`
      );
      const result: any = await blobService.getShortLivedUrl(blobName[1]);
      window.open(result.url, "_blank");
    }
  }
  
  async function downloadPACSImage() {
    if (radiologyData?.pacsImageUrl) {
      window.open(radiologyData?.pacsImageUrl);
    }
  }

  useEffect(() => {
    if (radiologyData?.reportNotes?.length > 0) {
      setPrintButton(true);
    }
    if (apiBody?.conductingDoctorInfo) {
      getProviderDetails();
    }
  }, [radiologyData?.reportNotes, apiBody?.conductingDoctorInfo]);

  const getProviderDetails = async () => {
    let ResourceInfoFromEMRSchema: any;
    if (apiBody?.conductingDoctorInfo?.conductedById) {
      await iamService
        .getSignature(apiBody?.conductingDoctorInfo?.conductedById)
        .then((objDoc: any) => {
          if (objDoc?.data?.resource?.length > 0) {
            ResourceInfoFromEMRSchema = {
              qualification: objDoc?.data?.resource?.qualification,
              registrationId: objDoc?.data?.resource?.registrationId,
              fullName: objDoc?.data?.resource?.user_metadata?.fullName,
            };
          }
          // console.log(ResourceInfoFromEMRSchema, "ResourceInfoFromEMRSchema");
          setEmrResourceInfoFromEMR({ ...ResourceInfoFromEMRSchema });
        });
    }
    // await emrService.getEmrResourceInfo(radiologyData?.conductingDoctorInfo?.conductedById).then((res) => {
    //   // console.log(res?.data?.data, `ress===>1`)
    //   if (res?.data?.data?.length > 0) {
    //     let ResourceInfoFromEMRSchema: any = {};
    //     res?.data?.data?.map((item: any) => {
    //       if (apiBody?.conductingDoctorInfo?.conductedById === item?.attributes?.providerId) {
    //         ResourceInfoFromEMRSchema = {
    //           qualification: item?.attributes?.qualification,
    //           registrationId: item?.attributes?.registrationId,
    //           fullName: item?.attributes?.fullName
    //         }
    //         setEmrResourceInfoFromEMR({ ...ResourceInfoFromEMRSchema });
    //         // console.log("ResourceInfoFromEMRSchema-temp", ResourceInfoFromEMRSchema)
    //       }
    //     }
    //     );
    //   }
    // })
  };

  const getAhllAppScopes = async () => {
    let radiologyPreferences = userPreferences?.find(
      (AllScopes: any) =>
        AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
    );
    // console.log(radiologyPreferences, `radiologyPreferencess`);
    setOneHubUserPreferences(radiologyPreferences);

    if (userPreferences?.length > 0) {
      let Logo = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.RADIOLOGY_PRINT_LOGOS
      );
      setLogo(Logo);
    }
  };
  // console.log(
  //   radiologyData?.reportNotes?.length > 0 || apiBody?.reportNotes?.length > 0,
  //   "hello"
  // );
  // console.log("radiologyDataradiologyDataradiologyData", radiologyData)
  // const printAll = () => {
  //   let objReportNotes = apiBody?.reportNotes;
  //   let html = `<!DOCTYPE html>
  //   <html>
  //      <head>
  //         <title>Radiology Report</title>
  //         <style>
  //            @page {
  //            size: A4;
  //            margin: 0;
  //            }
  //            body {
  //            margin: 0;
  //            }
  //            .page-footer {
  //             position: fixed;
  //             height:100px;
  //             bottom: 0;
  //             width: 100%;
  //             }
  //             .page-header {
  //             position: fixed;
  //             height:100px;
  //             top: 0mm;
  //             width: 100%;
  //             }
  //            .center {
  //            text-align: center;
  //            }
  //            .page {
  //            page-break-after: always;
  //            }
  //            @media print {
  //            thead {
  //            display: table-header-group;
  //            }
  //            tfoot {
  //            display: table-footer-group;
  //            }
  //            button {
  //            display: none;
  //            }
  //            }
  //            .notes{
  //              padding-top: 20px;
  //            }
  //            .content{
  //              padding-left: 2rem;
  //              padding-right: 2rem;
  //            }
  //            .grid-container {
  //            display: grid;
  //            row-gap: 5px;
  //            grid-template-columns: repeat(4, 200px);
  //            }
  //            .p1 {
  //            font-family: "Times New Roman", Times, serif;
  //            }
  //            .grid-item {
  //            padding: 1px;
  //            text-align: left;
  //            }
  //            .left{
  //            text-align: left
  //            }
  //            .urlImg{
  //              height: 70px;
  //              width: 90px;
  //              padding-left: 42rem;
  //            }
  //            .right{
  //            text-align: right;
  //            font-weight: 900;
  //            }
  //            #background{
  //            position:fixed;
  //            z-index:0;
  //            color: #0d745e;
  //            font-size: 100px;
  //            font-weight: 400px;
  //            display: flex;
  //            justify-content: center;
  //            align-items: center;
  //            top: 0;
  //            left: 0;
  //            right: 0;
  //            bottom: 0;
  //            opacity: 0.2;
  //            }
  //            #bg-text
  //            {
  //            color:lightgrey;
  //            font-size:100px;
  //            transform:rotate(300deg);
  //            -webkit-transform:rotate(300deg);
  //            }
  //             .empty-footer {
  //             height:100px
  //             }
  //             .empty-header{
  //               height:140px
  //             }
  //         </style>
  //      </head>
  //      <body>
  //            <table style="width: 100%;">
  //             <thead>
  //               <th>
  //                 <td>
  //                   <div class="empty-header"></div>
  //                 </td>
  //               </th>
  //             </thead>
  //             <tbody>
  //               <tr>
  //                 <td>
  //                  <div class="content">
  //                   <div>
  //                   <div style="padding: 10px; font-size: 15px;">
  //                   <table style="width: 100%;">
  //                      <tr>
  //                         <td style="padding: 2px ; width: 20%; vertical-align: top">Patient Name</td>
  //                         <td style="padding: 2px ; width: 30%;vertical-align: top">:&nbsp${radiologyData?.customerInfo?.fullName}</td>
  //                         <td style="padding: 2px ; width: 20%;vertical-align: top">Age</td>
  //                         <td style="padding: 2px ; width: 30%;vertical-align: top">:&nbsp${dobInEpochToAge(dateNew(radiologyData?.customerInfo?.dobInEpoch))}</td>
  //                      </tr>
  //                      <tr>
  //                         <td style="padding: 2px ;vertical-align: top">UHID</td>
  //                         <td style="padding: 2px ;vertical-align: top">:&nbsp${radiologyData?.customerInfo?.appUserDisplayId}</td>
  //                         <td style="padding: 2px ;vertical-align: top">OP Visit No.</td>
  //                         <td style="padding: 2px ;vertical-align: top">:&nbsp${radiologyData?.orderInfo?.visitDisplayId}</td>
  //                      </tr>
  //                      <tr>
  //                         <td style="padding: 2px ;vertical-align: top">Printed On</td>
  //                         <td style="padding: 2px ;vertical-align: top">:&nbsp${moment(radiologyData?.reportNotes?.[radiologyData?.reportNotes?.length - 1]?.updatedAt * 1000).format("DD-MM-YYYY hh:mm A")}</td>
  //                         <td style="padding: 2px ;vertical-align: top">Adm/Consult Doctor</td>
  //                         <td style="padding: 2px ;vertical-align: top">:&nbsp${radiologyData?.conductingDoctorInfo?.conductedByName ? radiologyData?.conductingDoctorInfo?.conductedByName : "--"}</td>
  //                      </tr>
  //                      <tr>
  //                         <td style="padding: 2px ;vertical-align: top">Department</td>
  //                         <td style="padding: 2px ;vertical-align: top">:&nbsp${"Radiology"}</td>
  //                         <td style="padding: 2px ;vertical-align: top">Qualification</td>
  //                         <td style="padding: 2px ;vertical-align: top">:&nbsp${getEmrResourceInfoFromEMR?.qualification ? getEmrResourceInfoFromEMR?.qualification : "--"}</td>
  //                      </tr>
  //                      <tr>
  //                         <td style="padding:2px ;vertical-align: top">Registration No.</td>
  //                         <td style="padding:2px;vertical-align: top" colspan="3">:&nbsp${getEmrResourceInfoFromEMR?.registrationId ? getEmrResourceInfoFromEMR?.registrationId : "--"}</td>
  //                      </tr>
  //                   </table>
  //                </div>
  //                     <hr>
  //                     <div class="center ; p1">
  //                         ${radiologyData?.serviceType ==
  //       "AHLL_CARDIOLOGY_CONSULTATION"
  //       ? `<h3>DEPARTMENT OF CARDIOLOGY</h3>`
  //       : `<h3>DEPARTMENT OF RADIOLOGY</h3>`
  //     }
  //                         <hr>
  //                         <h4>${radiologyData?.testName
  //       ? radiologyData?.testName
  //       : "--"
  //     }</h4><hr>
  //                     </div>
  //                     <div>
  //                         <div>
  //                             <div id="background">
  //                                 ${radiologyData?.status !==
  //       "report_signed_off"
  //       ? `<p id="bg-text"> Provisional Report</p>`
  //       : ""
  //     }
  //                             </div>
  //                             <div class="notes; p1">
  //                                 ${objReportNotes?.[objReportNotes.length - 1]
  //       ?.notes
  //       ? objReportNotes?.[
  //         objReportNotes.length - 1
  //       ]?.notes
  //       : "No Reports Available"
  //     }
  //                             </div>
  //                             <p class="center">---End Of The Report---</p>
  //                             <div class="p1">
  //                                 ${radiologyData?.conductingDoctorInfo?.signUrl
  //       ? `<img class="urlImg" src="${radiologyData?.conductingDoctorInfo?.signUrl}"/>`
  //       : ""
  //     }
  //                                 <p class="right">
  //                                 ${radiologyData?.conductingDoctorInfo
  //       ?.conductedByName
  //       ? radiologyData?.conductingDoctorInfo
  //         ?.conductedByName
  //       : "--"
  //     }
  //                                 <div style="text-align: right;">
  //                                 ${getEmrResourceInfoFromEMR?.qualification ? getEmrResourceInfoFromEMR?.qualification ? getEmrResourceInfoFromEMR?.qualification : "--" : "--"}
  //                             </div>
  //                             <div style="text-align: right;">
  //                             ${"Radiology"}
  //                             </div>
  //                                 </p>

  //                             </div>
  //                         </div>
  //                     </div>
  //                   </div>
  //                  </div>
  //                 </td>
  //               </tr>
  //             </tbody>
  //             <tfoot>
  //             <tr>
  //             <td>
  //               <div class="empty-footer">&nbsp;</div>
  //             </td>
  //              </tr>
  //             </tfoot>
  //            </table>
  //            ${logo?.preferenceInfo?.headerLogo && headerAndFooterState
  //       ? `<div class="header">
  //             <img class="page-header" src="${logo?.preferenceInfo?.headerLogo}"/>
  //          </div> `
  //       : ""
  //     }
  //           ${logo?.preferenceInfo?.footerLogo && headerAndFooterState
  //       ? ` <div class="footer">
  //           <img class="page-footer"  src="${logo?.preferenceInfo?.footerLogo}"/>
  //        </div>`
  //       : ""
  //     }
  //      </body>
  //   </html>
  //   `;
  //   let finalTemplate = html;

  //   document.body.innerHTML = finalTemplate;

  //   const iframe: any = document.createElement("iframe");
  //   iframe.style.display = "none";

  //   document.body.appendChild(iframe);

  //   const iframeDocument =
  //     iframe.contentDocument || iframe.contentWindow.document;
  //   iframeDocument.open();
  //   iframeDocument.write(finalTemplate);
  //   iframeDocument.close();

  //   function applyStylesToIframeContent() {
  //     const style = iframeDocument.createElement('style');
  //     style.type = 'text/css';
  //     style.innerHTML = `
  //     body, p {
  //       margin: 0; /* Remove default margins */
  //       line-height: 1.5; /* Adjust the line-height as needed */
  //     }
  //     `;
  //     iframeDocument.head.appendChild(style);
  //   }

  //   // Wait for the iframe's content to load
  //   iframe.addEventListener("load", () => {
  //     applyStylesToIframeContent()
  //     iframe.contentWindow.addEventListener("afterprint", () => {
  //       location.reload();
  //     });
  //     iframe.contentWindow.print();
  //   });

  //   iframe.addEventListener("error", () => {
  //     document.body.removeChild(iframe);
  //     console.error("Failed to load the print template.");
  //   });

  //   // setFinalReport(finalTemplate);
  // };
  // console.log(radiologyData?.fulfillmentDisplayId, exchangeToken, "loggedInUser?.authToken");
  const printAll = () => {
    window.open(
      `/print/radiologyPdf?reportRefId=${radiologyData?.fulfillmentDisplayId}&authToken=${exchangeToken}&status=${headerAndFooterState}&facilityId=${radiologyData?.facilityInfo?.facilityId}`
    );
    // router.replace({
    //   query: `reportRefId=${radiologyData?.fulfillmentDisplayId}`,
    // });
  };

  const editDoctor = () => {
    setOpenDocModal(true);
  };
  const viewRemarksHandler = () => {
    setOpenTechnicianModal(true);
  };

  const headerAndFooterFunction = () => {
    // setHeaderAndFooterState(false);
    setHeaderAndFooterState(!headerAndFooterState);
  };

  const isPacsHandler = (e: any) => {
    setIsPacsRequired(e.target.checked);
  };

  console.log("apiBody?.reportNotes", radiologyData, apiBody);

  const acceptConsent = async () => {
    let consentFormFrame: any = document.getElementById("consentFormFrame");
    let frameContent =
      "<!DOCTYPE html>" +
      consentFormFrame.contentWindow.document.documentElement.innerHTML +
      "</html>";

    const data = {
      photoid: "123",
      thumbnailWidth: 65,
      thumbnailHeight: 65,
      file: frameContent,
    };

    const uploadResult = await blobService.uploadDocStringToBlob(frameContent);
    const result = JSON.parse(JSON.stringify(uploadResult));
    // setBlobUrl(result.data.data.blobUrl);
    setConsentFormBloburl(result.data.data.blobUrl);
    updateConsentFormData(result.data.data.blobUrl);
  };

  // console.log("consentFormBloburlconsentFormBloburl", consentFormBloburl)
  const submitHide = (e: any) => {
    if (e.target.checked) {
      setSubmitButtonHide(true);
      setIsConsentGiven(true);
      return;
    } else {
      setSubmitButtonHide(false);
      setIsConsentGiven(false);
      return;
    }
  };

  const onClosed = (e: any) => {
    SetConsentAcceptCheck(true);
    setPatientConsentModal(false);
    acceptConsent();
  };
  const closing = (e: any) => {
    SetConsentAcceptCheck(true);
    setPatientConsentModal(false);
  };

  const validatesignature = async () => {
    let validSign = false;
    let consentFormFrame: any = document.getElementById("consentFormFrame");
    let parser = new DOMParser();
    const doc = parser.parseFromString(
      consentFormFrame?.contentWindow?.document?.documentElement?.innerHTML,
      "text/html"
    );

    let signatureData: any = doc.getElementById("sig-dataUrl");
    if (
      signatureData?.innerHTML?.length > 0 &&
      signatureData?.innerHTML !== "Signature Url!"
    ) {
      validSign = true;
    }
    return validSign;
  };
  const updateConsentFormData = async (url: any) => {
    radiologyData.consentDocumentUrl = url;

    await radiologyService
      .addRadiologyReport({ radiologyData })
      .then((response: any) => {
        // console.log("next response", response);
        const message = "Updated Successfully";
      })
      .catch((err) => {
        const message = `Error Updating report status`;
        // console.log(message, err);
      });
    window.location.reload();
  };
  // console.log("radiologyDataradiologyDataradiologyData11133133", radiologyData)
  const consentForm = () => {
    setPatientConsentModal(true);
  };

  const printBlobUrl = (blobUrl: any) => {
    const xhr = new XMLHttpRequest();
    xhr.open("GET", blobUrl, true);
    xhr.responseType = "blob";
    xhr.onload = function () {
      if (this.status === 200) {
        const blob = this.response;
        const fileReader = new FileReader();
        fileReader.onload = function () {
          const printWindow: any = window.open();
          printWindow.document.write(
            '<iframe src="' +
            fileReader.result +
            '" frameborder="0" width="100%" height="100%"></iframe>'
          );
          printWindow.document.close();
          printWindow.onload = function () {
            printWindow.print();
          };
        };
        fileReader.readAsDataURL(blob);
      }
    };
    xhr.send();
  };

  const handleConsentFormDownload = () => {
    const pdfUrl = radiologyData.consentDocumentUrl;
    printBlobUrl(pdfUrl);
  };

  const ConsentFormContent = `<!DOCTYPE html>
  <html>
  <style>
  .body {
    width: 100%
    overflow: auto;
    padding-bottom: 120px;   
    margin: 0;
    padding: 0;
    font-family: Arial, sans-serif;
  }

  .sub-headings {
    font-weight: 700
  }

  .paragraph {
    padding-left: 16px
  }

  .grid-container {
    
    grid-template-columns: auto auto auto;
    max-width:100;
  }

  .grid-item1 {
    padding: 1px;
    text-align: justify;
    width:30%;
position:absolute;
  
  }

  .grid-item2 {
    padding: 1px;
    padding-left:3px;
  text-align: end;
  
  }
  .grid-item2-overlay { 
  text-align: justify;
  
  }

  #sig-canvas {
    border: 2px dotted #ccc;
    border-radius: 10px;
    cursor: crosshair
  }

  .display {
    display: none
  }

  .submit-buttons {
    padding: 2%
  }

  .sig-text {
    text-align: center;
    width: 100%
  }

  .finalSignImg {
    margin: 0;
    height: 3px;
    scale: 25%
  }

  .overlay {
    height: 0%;
    width: 100%;
    position: fixed;
    z-index: 1;
    top: 0;
    background-color: #fff;
    background-color: #fff;
    overflow-y: scroll;
  }

  .overlay-content {
    position: relative;
    top: 4%;
    width: 100%;
    text-align: center
  }

  .overlay a {
    padding: 8px;
    text-decoration: none;
    font-size: 36px;
    color: #000;
    display: block;
    transition: .3s
  }

  .overlay a:focus,
  .overlay a:hover {
    color: #000
  }
  .hr1111 {
    border: none;
    height: 2px;
    background-color: #333; /* Dark color for the line */
}


  .closebtn {
    position: absolute;
    top: 8px;
    right: 8px;
    font-size: 25px !important
  }
  .page-header{
    width:100% !important;
    height:100% !important;
  }
  .page-footer{
    width:100% !important;
    height:100px !important;
    position:fixed !important;
    bottom:0 !important;
  }

  
  @media screen and (max-height:450px) {
    .overlay {
      overflow-y: scroll !important;
    }

    @page {
      size: A4;
      margin: 0;
  }

    .overlay a {
      font-size: 40px
    }

    .closebtn {
      font-size: 15px !important;
      top: 10px;
      right: 10px
    }
  }
</style>
      <body class="content" >
         <div style="overflow-y: scroll; height: 700px;">
          <div id="myNav" class="overlay">
              <div class="overlay-content">
                  <div class="grid-container">
                      <div class="grid-item2-overlay">
                          <div class="container">
                              <div class="row sig-text" id="sig-text">
                                  <div>
                                      <div class="row">
                                          <div class="col-md-12">
                                              <canvas id="sig-canvas" width="1350" height="650">Error</canvas>
                                          </div>
                                      </div>
                                      <div class="row submit-buttons">
                                          <div class="col-md-12">
                                              <button class="btn btn-primary" style="background-color: #90ee90;" id="sig-submitBtn" onclick="closeNav()">Submit Signature</button>
                                              <button class="btn btn-default" style="background-color: #90ee90;" id="sig-clearBtn">Clear Signature</button>
                                          </div>
                                      </div>
                                      <br />
                                      <div class="row display">
                                          <div class="col-md-12">
                                              <textarea id="sig-dataUrl" class="form-control" rows="5">Signature Url!</textarea>
                                          </div>
                                      </div>
                                      <br />
                                      <span>
                                          <div class="finalSignImg">
                                              <img id="sig-image" />
                                          </div>
                                      </span>
                                  </div>
                              </div>
                          </div>
                          <br />
                      </div>
                  </div>
              </div>
          </div>
          <div class="empty-header"></div>
          <table style="width: 100%;">
    <thead>
        <tr>
            <td colspan="2" style="text-align: center;">
                <img class="page-header" src="${logo?.preferenceInfo?.headerLogo
    }" />
                <h1 style="margin-top: 10px; font-size: 20px;">Apollo Clinic</h1>
                <h3 style="font-size: 15px; margin-top: 0; margin-bottom: 0px;">CONSENT FORM</h3>
                <span class="hr1111"><hr /></span>
            </td>
        </tr>
    </thead>
    <tbody >
        <tr>
            <td style="padding: 10px; width: 50%; font-size: 15px; text-align: left;">
                <span style="font-weight: bold;">Patient Name</span>
                <span style="padding-right: 20px;">:</span>
                <span>${radiologyData?.customerInfo?.fullName}</span>
            </td>
            <td style="padding: 10px; width: 50%; font-size: 15px; text-align: left;">
                <span style="font-weight: bold; padding-right: 20px;">Age</span>
                <span style="padding-right: 20px;">:</span>
                <span>${dobInEpochToAge(
      dateNew(radiologyData?.customerInfo?.dobInEpoch)
    )}</span>
            </td>
        </tr>
        <tr>
            <td style="padding:5px; font-size: 15px; text-align: left;">
                <span style="font-weight: bold; padding-right: 20px;">UHID</span>
                <span>:</span>
                <span style="padding-left: 10px;">${radiologyData?.customerInfo?.appUserDisplayId
    }</span>
            </td>
            <td style="padding: 10px; font-size: 15px; text-align: left;">
                <span style="font-weight: bold; padding-right: 20px;">Company Name</span>
                <span>:</span>
                <span>${radiologyData?.employerInfo?.employerName || "--"
    }</span>
            </td>
        </tr>
        <tr>
            <td colspan="2">
                <div>
                    <p style=" line-height: 2; font-size: 15px;">
                        I, <b>${radiologyData?.customerInfo?.fullName
    }</b>, an employee of <b>${radiologyData?.employerInfo?.employerName
      ? radiologyData?.employerInfo?.employerName
      : "--"
    }</b> (Company), want to inform you that I am not interested
                        in getting <b>${radiologyData?.testName
    }</b> tests done, which is a part of my routine health check package. I claim the above statement in my full consciousness.
                    </p>
                </div>
            </td>
        </tr>
        <tr >
        <td style="font-size: 15px; white-space: nowrap;">
            <span style="display: inline-bock; font-weight: bold; height: 100px; padding-right: 20px; line-height: 100px;">Patient Signature :</span>
            <span style="display: inline-block;">
                <b><img id="main-sig-image" style="height: 100px; width: 200px; padding-left: 5px;" /></b>
            </span>
            <span class="btn btn-default" id="click-signBtn" style="font-size: 15px; cursor: pointer; color: #fff; background-color: SlateBlue; padding: 10px; line-height: 100px;  padding-top: 20px; " onclick="openNav()">
                Click here to capture signature
            </span>
        </td>
        <td style="padding: 10px; font-size: 15px; text-align: left;">
            <span style="font-weight: bold; padding-right: 20px;">Date:</span>
            <span id="todaysDate"></span>
        </td>
    </tr>
    </tbody>
    <tfoot>
        <tr>
            <td class="footer" colspan="2">
                <img class="page-footer" src="${logo?.preferenceInfo?.footerLogo
    }" />
            </td>
        </tr>
    </tfoot>
</table>
 <script>
              var today = new Date().toLocaleString("en-US");
              document.getElementById("todaysDate").textContent = today;
  
              (function () {
                  window.requestAnimFrame = (function (callback) {
                      return (
                          window.requestAnimationFrame ||
                          window.webkitRequestAnimationFrame ||
                          window.mozRequestAnimationFrame ||
                          window.oRequestAnimationFrame ||
                          window.msRequestAnimaitonFrame ||
                          function (callback) {
                              window.setTimeout(callback, 1000 / 60);
                          }
                      );
                  })();
                  var canvas = document.getElementById("sig-canvas");
                  var ctx = canvas.getContext("2d");
                  ctx.strokeStyle = "#222222";
                  ctx.lineWidth = 4;
                  var drawing = false;
                  var mousePos = {
                      x: 0,
                      y: 0,
                  };
                  var lastPos = mousePos;
                  canvas.addEventListener(
                      "mousedown",
                      function (e) {
                          drawing = true;
                          lastPos = getMousePos(canvas, e);
                      },
                      false
                  );
                  canvas.addEventListener(
                      "mouseup",
                      function (e) {
                          drawing = false;
                      },
                      false
                  );
                  canvas.addEventListener(
                      "mousemove",
                      function (e) {
                          mousePos = getMousePos(canvas, e);
                      },
                      false
                  );
                  canvas.addEventListener("touchstart", function (e) {}, false);
                  canvas.addEventListener(
                      "touchmove",
                      function (e) {
                          var touch = e.touches[0];
                          var me = new MouseEvent("mousemove", {
                              clientX: touch.clientX,
                              clientY: touch.clientY,
                          });
                          canvas.dispatchEvent(me);
                      },
                      false
                  );
                  canvas.addEventListener(
                      "touchstart",
                      function (e) {
                          mousePos = getTouchPos(canvas, e);
                          var touch = e.touches[0];
                          var me = new MouseEvent("mousedown", {
                              clientX: touch.clientX,
                              clientY: touch.clientY,
                          });
                          canvas.dispatchEvent(me);
                      },
                      false
                  );
                  canvas.addEventListener(
                      "touchend",
                      function (e) {
                          var me = new MouseEvent("mouseup", {});
                          canvas.dispatchEvent(me);
                      },
                      false
                  );
  
                  function getMousePos(canvasDom, mouseEvent) {
                      var rect = canvasDom.getBoundingClientRect();
                      return {
                          x: mouseEvent.clientX - rect.left,
                          y: mouseEvent.clientY - rect.top,
                      };
                  }
  
                  function getTouchPos(canvasDom, touchEvent) {
                      var rect = canvasDom.getBoundingClientRect();
                      return {
                          x: touchEvent.touches[0].clientX - rect.left,
                          y: touchEvent.touches[0].clientY - rect.top,
                      };
                  }
  
                  function renderCanvas() {
                      if (drawing) {
                          ctx.moveTo(lastPos.x, lastPos.y);
                          ctx.lineTo(mousePos.x, mousePos.y);
                          ctx.stroke();
                          lastPos = mousePos;
                      }
                  }
                  document.body.addEventListener(
                      "touchstart",
                      function (e) {
                          if (e.target == canvas) {
                              e.preventDefault();
                          }
                      },
                      false
                  );
                  document.body.addEventListener(
                      "touchend",
                      function (e) {
                          if (e.target == canvas) {
                              e.preventDefault();
                          }
                      },
                      false
                  );
                  document.body.addEventListener(
                      "touchmove",
                      function (e) {
                          if (e.target == canvas) {
                              e.preventDefault();
                          }
                      },
                      false
                  );
                  (function drawLoop() {
                      requestAnimFrame(drawLoop);
                      renderCanvas();
                  })();
  
                  function clearCanvas() {
                      canvas.width = canvas.width;
                  }
                  var sigText = document.getElementById("sig-dataUrl");
                  var sigImage = document.getElementById("sig-image");
                  var mainSigImg = document.getElementById("main-sig-image");
                  var clearBtn = document.getElementById("sig-clearBtn");
                  var submitBtn = document.getElementById("sig-submitBtn");
                  var clickBtn = document.getElementById("click-signBtn");
                  const finalSignUrl = document.getElementById("sig-image");
                  clearBtn.addEventListener(
                      "click",
                      function (e) {
                          clearCanvas();
                          sigText.innerHTML = "Data URL for your signature will go here!";
                          sigImage.setAttribute("src", "");
                          mainSigImg.setAttribute("src", "");
                      },
                      false
                  );
                  submitBtn.addEventListener(
                      "click",
                      function (e) {
                          var dataUrl = canvas.toDataURL();
                          sigText.innerHTML = dataUrl;
                          finalSignUrl.setAttribute("src", dataUrl);
                          sigImage.setAttribute("src", dataUrl);
                          mainSigImg.setAttribute("src", dataUrl);
                          document.getElementById("sig-canvas").style.display = "none";
                          submitBtn.style.display = "none";
                          clickBtn.style.display = "none";
                          clearBtn.style.display = "none";
                          bs64 = dataUrl;
                      },
                      false
                  );
              })();
  
              function openNav() {
                  document.getElementById("myNav").style.height = "100%";
              }
  
              function closeNav() {
                  document.getElementById("myNav").style.height = "0%";
              }
          </script>
          </div>
      </body>
  </html>`;

  const template: any = Handlebars.compile(ConsentFormContent);

  let finalConsentTemplate: any = template();

  const updatingPriority = (e: any) => {
    // setProc_Priority(e.target.value);
    apiBody.Req_Proc_Priority =
      e.target.value !== "Select Priority" ? e.target.value : null;
    setRadiologyData({
      ...radiologyData,
      Req_Proc_Priority:
        e.target.value !== "Select Priority" ? e.target.value : null,
    });
  };

  return (
    <>
      <PatientConsentFormModal
        title="patientConsentForm"
        onClose={onClosed}
        closing={closing}
        show={patientConsentModal}
        setIsConsentGiven={setIsConsentGiven}
        setSubmitButtonHide={setSubmitButtonHide}
        validatesignature={validatesignature}
      >
        <div className="bg-background shadow sm:rounded-lg">
          <iframe
            id="consentFormFrame"
            frameBorder="0"
            className="h-screen w-full"
            allowFullScreen
            srcDoc={finalConsentTemplate}
            src=""
          ></iframe>
        </div>
      </PatientConsentFormModal>
      <div className="border-b border-gray-200 px-4 ">
        <div className="border-b border-gray-200 p-2">
          <div className=" px-2 flex justify-between">
            <div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-3">
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">
                  Referral Type : {radiologyData?.referralInfo?.referralType}
                </dt>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">
                  Referral Name : {radiologyData?.referralInfo?.referralName}
                </dt>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">
                  Pacs Status :{" "}
                  {radiologyData?.isPacsRequired === true
                    ? "Item sent to PACS"
                    : ""}
                </dt>
              </div>
            </div>
          </div>
          <div className=" px-2 mt-6 flex justify-between">
            <div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-3">
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">
                  Test Name
                </dt>
                <dd className="mt-1 text-sm text-secondary-900">
                  {radiologyData?.testName}
                </dd>
              </div>

              <div className="pl-16 sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">
                  Department
                </dt>
                <dd className="mt-1 text-sm text-secondary-900">
                  {radiologyData?.departmentInfo?.departmentName}
                </dd>
              </div>

              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">
                  Conducting Doctor
                </dt>

                <div className="flex">
                  <div>
                    <dd className="mt-1 px-1 text-sm text-secondary-900">
                      {radiologyData?.conductingDoctorInfo?.conductedByName
                        ? radiologyData?.conductingDoctorInfo?.conductedByName
                        : "--"}
                    </dd>
                  </div>
                  {radiologyData?.conductingDoctorInfo?.conductedByName ? (
                    // || (radiologyData?.status === RadiologyStatus.ASSIGNED_TO_DOCTOR ||radiologyData?.status === RadiologyStatus.REPORT_REVERTED_FOR_ADDENDUM ||radiologyData?.status === RadiologyStatus.REPORT_REVERTED_FOR_AMENDMENT) ?
                    <div>
                      <button
                        className="bg-red"
                        onClick={() => editDoctor()}
                        disabled={
                          RadiologyStatus.REPORT_SIGNED_OFF ===
                          radiologyData?.status ||
                          radiologyData?.conductingDoctorInfo?.conductedById ===
                          loggedInUser?.resourceId
                        }
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth="1.5"
                          stroke="currentColor"
                          className="w-6 h-6"
                        >
                          <path
                            strokeLinecap="round"
                            stroke-linejoin="round"
                            d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"
                          />
                        </svg>
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
            <div className="flex justify-between items-end">
              {(pacsRequired === "true" || pacsRequired === true || radiologyData?.isPacsRequired === true) &&
                radiologyData?.status === RadiologyStatus?.PENDING ? (
                <>
                  <div className="text-right text-mm font-medium pr-7 text-primary-700">
                    <input
                      className="mr-2"
                      checked={isPacs}
                      onClick={(e) => isPacsHandler(e)}
                      type="checkbox"
                    />
                    Is PACS Required
                    <select
                      className="w-48 sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                      name="Proc_Priority"
                      value={radiologyData?.Req_Proc_Priority}
                      id="Proc_Priority"
                      onChange={(e) => updatingPriority(e)}
                    >
                      <option value="Select Priority" selected>
                        Select Priority
                      </option>
                      {priorities?.map((objPriority: any) => {
                        return (
                          <option value={objPriority}>{objPriority}</option>
                        );
                      })}
                    </select>
                  </div>

                </>
              ) : (
                <>
                  {radiologyData?.isPacsRequired === true ? (
                    <>
                    {radiologyData?.pacsImageUrl &&
                      radiologyData?.pacsImageUrl?.length > 0 && (
                        <button
                          className="float inline-flex m-4 p-4 py-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                          onClick={downloadPACSImage}
                        >
                          Download PACS Image
                        </button>
                      )}
                    </>
                  ) : (
                    <>
                      <div>
                        {/* {radiologyData} */}

                        {oneHubUserPreferences?.preferenceInfo.radiologyActions
                          .config.isRadiologyChooseTemplateEnable ? (
                          radiologyData?.status ===
                            RadiologyStatus.REPORT_REVERTED_FOR_ADDENDUM ||
                            (apiBody?.reportNotes?.length === 0 &&
                              radiologyData?.status ===
                              RadiologyStatus.PATIENT_ARRIVED) ? (
                            <div className="">
                              {loading ? (
                                <Loader />
                              ) : (
                                <button
                                  className="float inline-flex m-4 p-4 py-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                                  onClick={editTemplatePreview}
                                >
                                  Choose Template
                                </button>
                              )}
                            </div>
                          ) : (
                            <div className="">
                              <button
                                className="float inline-flex m-4 p-4 py-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md  bg-gray-400  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-300"
                                onClick={editTemplatePreview}
                                disabled={true}
                              >
                                Choose Template
                              </button>
                            </div>
                          )
                        ) : null}
                      </div>
                      <div>
                        {oneHubUserPreferences?.preferenceInfo?.radiologyActions
                          ?.config?.isRadiologyPrintReportEnable ? (
                          printButton ? (
                            <div className="">
                              {/* <RadiologyPrint printText={"Print Report"} reportRefId={radiologyData?.fulfillmentDisplayId} authToken={exchangeToken} status={headerAndFooterState} facilityId={radiologyData?.facilityInfo?.facilityId} /> */}
                              {/* <RadiologyPrint printText={"Print Report"} reportRefId={radiologyData?.fulfillmentDisplayId} authToken={exchangeToken} status={headerAndFooterState} facilityId={radiologyData?.facilityInfo?.facilityId} /> */}
                              <button
                                className="m-4 p-4 py-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                                onClick={() => printAll()}
                              >
                                Print Report
                              </button>
                            </div>
                          ) : (
                            <div className="">
                              <button
                                className="float inline-flex m-4 p-4 py-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md  bg-gray-400  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-300"
                                onClick={() => printAll()}
                                disabled={true}
                              >
                                Print Report
                              </button>
                            </div>
                          )
                        ) : null}
                      </div>
                      {radiologyData?.outSourceReportUrl &&
                        radiologyData?.outSourceReportUrl?.length > 0 && (
                          <button
                            className="float inline-flex m-4 p-4 py-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                            onClick={downloadReport}
                          >
                            Download Report
                          </button>
                        )}

                      {oneHubUserPreferences?.preferenceInfo?.radiologyActions
                        ?.config?.isRadiologyViewRemarksEnable ? (
                        <div className="">
                          <button
                            className="float inline-flex m-4 p-4 py-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                            onClick={viewRemarksHandler}
                          >
                            View Remarks
                          </button>
                        </div>
                      ) : null}
                    </>
                  )}
                </>
              )}

              {radiologyData?.status === RadiologyStatus?.REPORT_CANCELLED ? (
                <>
                  {
                    <div className="float inline-flex m-4 p-4 py-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
                      {radiologyData?.consentDocumentUrl ? (
                        <div
                          className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                          data-tip="Download Consent Form"
                        >
                          <button onClick={handleConsentFormDownload}>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                              strokeWidth={1.5}
                              stroke="currentColor"
                              className="w-6 h-6"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3"
                              />
                            </svg>
                          </button>
                        </div>
                      ) : null}

                      {!radiologyData?.consentDocumentUrl ? (
                        <div
                          className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                          data-tip="Consent Form"
                        >
                          <button onClick={consentForm} id="consentForm">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke-width="1.5"
                              stroke="currentColor"
                              className="w-6 h-6"
                            >
                              <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
                              />
                            </svg>
                          </button>
                        </div>
                      ) : (
                        ""
                      )}
                    </div>
                  }
                </>
              ) : null}
            </div>
          </div>
          <div className="text-right text-sm font-medium pr-7 text-primary-700">
            <input
              className="mr-2"
              checked={headerAndFooterState}
              onClick={() => headerAndFooterFunction()}
              type="checkbox"
            />
            Print Report with Header and Footer
          </div>
        </div>
        {radiologyData ? (
          <TemplatesPreviewModal
            open={templateModal}
            setOpen={setTemplateModal}
            loading={loading}
            radiologyData={radiologyData}
            setTechnicianNotes={setTechnicianNotes}
            technicianNotes={technicianNotes}
            apiBody={apiBody}
            setRadiologyData={setRadiologyData}
            reversedReportNotes={reversedReportNotes}
            setReversedReportNotes={setReversedReportNotes}
            setDisableSaveButton={setDisableSaveButton}
            disableSaveButton={disableSaveButton}
          ></TemplatesPreviewModal>
        ) : null}
        <ConductingDoctorModal
          open={openDocModal}
          setOpen={setOpenDocModal}
          // setRejectReason={setRejectReason}
          apiBody={apiBody}
          radiologyData={radiologyData}
          // setApiBody={setApiBody}
          updateRadiologyData={updateRadiologyData}
        // rejectDiscount={rejectDiscount}
        />
        <TechnicianRemarksModal
          open={openTechnicianModal}
          setOpen={setOpenTechnicianModal}
          apiBody={apiBody}
          radiologyData={radiologyData}
        />
      </div>
    </>
  );
}

export default TemplatesInfo;
