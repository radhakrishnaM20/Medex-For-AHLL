import React from "react";
import style from "../Billing/Billing.module.css";
import { dateNew } from "../Billing/ReUsableFunctions";
import { Fragment, useEffect, useState } from "react";
import TemplatesPreviewModal from "./TemplatesPreviewModal";
import { CardiologyStatus } from "../../models/MedexOrder";
import { dobInEpochToAge } from "../../utilities/commons";
import moment from "moment";
import { useAppSelector } from "../../redux/hooks";
import { PREFERENCE_TYPES } from "../../constants";
import Notes from "./Notes";
import ConductingDoctorModal from "./ConductingDoctorModal";
import TechnicianRemarksModal from "./TechnicianRemarksModal";
import Loader from "./Loader";
import emrService from "../../services/emr.service";
import cardiologyService from "../../services/cardiology.service";

import * as Handlebars from "handlebars";
import PatientConsentFormModal from "../Registration/PatientConsentFormModal";
import blobService from "../../services/blob.service";

function TemplatesInfo({
  cardiologyData,
  apiBody,
  setCardiologyData,
  reversedReportNotes,
  setReversedReportNotes,
  reportBlobUrl,
  setReportBlobUrl,
  setFinalReport,
  finalReport,
  openCommentBox,
  setOpenCommentBox,
  getDiagnosisItems,
  updateCardiologyData,
  openDocModal,
  setOpenDocModal,
}: any) {
  const [logo, setLogo] = useState<any>();
  const [templateModal, setTemplateModal] = useState(false);
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  const [printButton, setPrintButton] = useState(false);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [technicianNotes, setTechnicianNotes] = useState("");
  const [openTechnicianModal, setOpenTechnicianModal] = useState(false);
  const [headerAndFooterState, setHeaderAndFooterState] = useState(true);
  const [getEmrResourceInfoFromEMR, setEmrResourceInfoFromEMR] = useState<any>();

  const [consentAcceptCheck, SetConsentAcceptCheck] = useState(false);
  const [submitButtonHide, setSubmitButtonHide] = useState(false);
  const [patientConsentModal, setPatientConsentModal] = useState(false);
  const [isConsentGiven, setIsConsentGiven] = useState(false);
  const [consentFormBloburl, setConsentFormBloburl] = useState("");

  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const editTemplatePreview = () => {
    setLoading(true);
    setTemplateModal(true);

    setLoading(false);
  };

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }

    // if(cardiologyData?.reportNotes?.length > 0)
    // {
    //   setPrintButton(true)
    // }
  }, [userPreferences]);
  console.log("cardiologyDatacardiologyDatacardiologyDatacardiologyData", cardiologyData)
  useEffect(() => {
    if (cardiologyData?.reportNotes?.length > 0) {
      setPrintButton(true);
    }
    if (apiBody?.conductingDoctorInfo) {
      getDoctorInfo();
    }
  }, [cardiologyData, apiBody?.conductingDoctorInfo]);

  const getAhllAppScopes = () => {
    let cardiologyPreferences = userPreferences?.find(
      (AllScopes: any) =>
        AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
    );
    console.log(userPreferences, `cardiologyPreferencess`);
    setOneHubUserPreferences(cardiologyPreferences);
    if (userPreferences?.length > 0) {
      let Logo = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.CARDIOLOGY_PRINT_LOGOS
      );
      setLogo(Logo);
    }
  };
  console.log(
    cardiologyData?.reportNotes?.length > 0 || apiBody?.reportNotes?.length > 0,
    "hello"
  );


  const getDoctorInfo = async () => {
    await emrService.getEmrResourceInfo(cardiologyData?.conductingDoctorInfo?.conductedById).then((res) => {
      console.log(res?.data?.data, `ress===>1`)

      const ResourceInfoFromEMRSchema = res?.data?.data?.map((item: any) => ({
        qualification: item?.attributes?.qualification,
        registrationId: item?.attributes?.registrationId,
        fullName: item?.attributes?.fullName
      }));
      setEmrResourceInfoFromEMR(ResourceInfoFromEMRSchema)
    })


  }
  const printAll = () => {
    let objReportNotes = apiBody?.reportNotes;
    let html = `<!DOCTYPE html>
    <html>
       <head>
          <title>Cardiology Report</title>
          <style>
          
             @page {
             size: A4;
             margin: 0;
             }
             body {
             margin: 0;
             }
             .page-footer {
             position: fixed;
             height:100px;
             bottom: 0;
             width: 100%;
             }
             .page-header {
             position: fixed;
             height:100px;
             top: 0mm;
             width: 100%;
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
             }
             .notes{
              padding-top: 20px;
            }
            .header, .footer {
             position: fixed;
             height:100px;
             top: 0;
             }
             .footer {
               bottom:0
             }
             .content{
              padding-left: 2rem;
              padding-right: 2rem;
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
             .urlImg{
              height: 70px;
              width: 90px;
              padding-left: 42rem;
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
             .empty-footer {
              height:100px
              }
              .empty-header{
                height:140px
              }
          </style>
       </head>
       <body>
       <table>
        <thead>
          <th>
            <td>
              <div class="empty-header"></div>
            </td>
          </th>
        </thead>
        <tbody>
          <tr>
            <td>
             <div class="content">
              <div>
                <div class="grid-container ; p1">
                    <div class="grid-item">Patient Name</div>
                    <div class="grid-item">:&nbsp${cardiologyData?.customerInfo?.fullName
      }</div>
                    <div class="grid-item">Age</div>
                    <div class="grid-item">:&nbsp${dobInEpochToAge(
        dateNew(cardiologyData?.customerInfo?.dobInEpoch)
      )}</div>
                    <div class="grid-item">UHID</div>
                    <div class="grid-item">:&nbsp${cardiologyData?.customerInfo?.appUserDisplayId
      }</div>
                    <div class="grid-item">OP Visit No.</div>
                    <div class="grid-item">:&nbsp${cardiologyData?.orderInfo?.visitDisplayId
      }</div>
                    <div class="grid-item">Printed On</div>
                    <div class="grid-item">:&nbsp${moment(
        cardiologyData?.reportNotes?.[
          cardiologyData?.reportNotes?.length - 1
        ]?.updatedAt * 1000
      ).format("DD-MM-YYYY hh:mm A")}</div>
                    <div class="grid-item ml-2">Adm/Consult Doctor</div>
                    <div class="grid-item">:&nbsp${cardiologyData?.conductingDoctorInfo?.conductedByName
        ? cardiologyData?.conductingDoctorInfo?.conductedByName
        : "--"
      }</div>
                    <div class="grid-item ml-2">Department</div>
                    <div class="grid-item">:&nbsp${"Cardiology"}</div>
                    <div class="grid-item ml-2">Qualification</div>
                    <div class="grid-item">:&nbsp${getEmrResourceInfoFromEMR?.[0]?.qualification ?
        (getEmrResourceInfoFromEMR?.[0]?.qualification
          ? getEmrResourceInfoFromEMR?.[0]?.qualification
          : "--") : '--'}</div>
                       <div class="grid-item ml-2">Registration No.</div>
                       <div class="grid-item">:${getEmrResourceInfoFromEMR?.[0]?.registrationId ?
        getEmrResourceInfoFromEMR?.[0]?.registrationId
          ? getEmrResourceInfoFromEMR?.[0]?.registrationId
          : "--" : '--'}
                       </div>
                </div>
                <hr>
                <div class="center ; p1">
                    <hr>
                    ${cardiologyData?.serviceType ==
        "AHLL_CARDIOLOGY_CONSULTATION"
        ? `<h3>DEPARTMENT OF CARDIOLOGY</h3>`
        : `<h3>DEPARTMENT OF RADIOLOGY</h3>`
      }
                    <hr>
                    <h4>${cardiologyData?.testName ? cardiologyData?.testName : "--"
      }</h4>
                </div>
                <div>
                    <div>
                        <div id="background">
                            ${cardiologyData?.status !== "report_signed_off"
        ? `<p id="bg-text"> Provisional Report</p>`
        : ""
      }
                        </div>
                        <div class="notes; p1">
                            ${objReportNotes?.[objReportNotes.length - 1]?.notes
        ? objReportNotes?.[objReportNotes.length - 1]
          ?.notes
        : "No Reports Available"
      }
                        </div>
                        <p class="center">---End Of The Report---</p>
                        <div class="p1">
                            ${cardiologyData?.conductingDoctorInfo?.signUrl
        ? `<img class="urlImg" src="${cardiologyData?.conductingDoctorInfo?.signUrl}"/>`
        : ""
      }
                            <p class="right">${cardiologyData?.conductingDoctorInfo
        ?.conductedByName
        ? cardiologyData?.conductingDoctorInfo
          ?.conductedByName
        : "--"
      }</p>
                            <div style="text-align: right;">
                            ${getEmrResourceInfoFromEMR?.[0]?.qualification ? getEmrResourceInfoFromEMR?.[0]?.qualification ? getEmrResourceInfoFromEMR?.[0]?.qualification : "--" : "--"}
                        </div>
                        <div style="text-align: right;">
                        ${"Cardiology"}
                        </div>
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
          <div class="empty-footer">&nbsp;</div>
        </td>
         </tr>
        </tfoot>
       </table>
       ${logo?.preferenceInfo?.headerLogo && headerAndFooterState
        ? `<div class="header">
        <img class="page-header" src="${logo?.preferenceInfo?.headerLogo}"/>
     </div> `
        : ""
      }
      ${logo?.preferenceInfo?.footerLogo && headerAndFooterState
        ? ` <div class="footer">
      <img class="page-footer" src="${logo?.preferenceInfo?.footerLogo}"/>
   </div>`
        : ""
      }
 </body>
    </html>
    `;
    let finalTemplate = html;

    document.body.innerHTML = finalTemplate;

    const iframe: any = document.createElement("iframe");
    iframe.style.display = "none";

    document.body.appendChild(iframe);

    const iframeDocument =
      iframe.contentDocument || iframe.contentWindow.document;
    iframeDocument.open();
    iframeDocument.write(finalTemplate);
    iframeDocument.close();

    // Wait for the iframe's content to load
    iframe.addEventListener("load", () => {
      iframe.contentWindow.addEventListener("afterprint", () => {
        location.reload();
      });
      iframe.contentWindow.print();
    });

    iframe.addEventListener("error", () => {
      document.body.removeChild(iframe);
      console.error("Failed to load the print template.");
    });

    // setFinalReport(finalTemplate);
  };

  const editDoctor = () => {
    setOpenDocModal(true);
  };
  const viewRemarksHandler = () => {
    setOpenTechnicianModal(true);
  };

  const headerAndFooterFunction = () => {
    setHeaderAndFooterState(false);
    setHeaderAndFooterState(!headerAndFooterState);
  };

  const updateConsentFormData = async (url: any) => {
    let body: any = [];
    // body = {
    //   consentDocumentUrl: url,
    // };
    cardiologyData.consentDocumentUrl = url;

    await cardiologyService
    .addCardiologyReport({ cardiologyData })
    .then((response: any) => {
      console.log("next response", response);
      const message = "Updated Successfully";
    })
    .catch((err) => {
      const message = `Error Updating report status`;
      console.log(message, err);
    });
    window.location.reload();
  };
  console.log( cardiologyData,"cardiologyData111111")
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



  console.log("consentFormBloburlconsentFormBloburl", consentFormBloburl)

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

  const consentForm = () => {
    setPatientConsentModal(true);
  };

  const handleConsentFormDownload = () => {
    // Define the URL of the PDF file
    const pdfUrl = cardiologyData.consentDocumentUrl;

    window.open(pdfUrl, "_blank");

  };

  const ConsentFormContent = `<!DOCTYPE html>
  <html>
      <style>
            .body {
              width: 100%
            }
            @page {
              size: A3;
              margin: 0;
              }
  
            .grid-container {
  
              grid-template-columns: auto auto auto;
              max-width:80;
            }
  
            .content{
              padding-left: 2rem;
              padding-right: 2rem;
            }
  
            .grid-container1 {
              margin-top: 100px;
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              gap: 10px;
              }
              .p1 {
              font-family: "Times New Roman", Times, serif;
              font-size : 25px
              }
              .grid-item2 {
              padding: 5px;
              text-align: right;
              }
              .grid-item {
                padding: 1px;
                text-align: justify;
              }
            .grid-item2-overlay {
            text-align: right;
  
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
              text-align: right;
              width: 100%
            }
  
            .finalSignImg {
              align-items: center
              height: 3px;
              scale: 20%;
            }
  
            .main-sig-image {
              height: 100px;
               width: 150%
            }
            .overlay {
              height: 0%;
              width: 100%;
              position: fixed;
              z-index: 1;
              top: 0;
              background-color: #fff;
              background-color: #fff;
              overflow-y: hidden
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
  
            .closebtn {
              position: absolute;
              top: 8px;
              right: 8px;
              font-size: 25px !important
            }
  
            .container {
              max-width: 1200px;
              margin: 0 auto;
              padding: 20px;
            }
            table td {
              padding: 20px;
          }
  
            .header {
              position: fixed;
              height:100px;
              margin-bottom: 50px;
              top: 0;
              }
              .footer {
                position: fixed;
                height:100px;
                bottom:0;
              }
              .page-footer {
                position: fixed;
                height:100px;
                bottom: 0;
                width: 100%;
                }
                .page-header {
                position: fixed;
                height:100px;
                top: 0mm;
                width: 100%;
                }
  
            @media screen and (max-height:450px) {
              .overlay {
                overflow-y: auto
              }
  
              .overlay a {
                font-size: 20px
              }
  
              .closebtn {
                font-size: 40px !important;
                top: 10px;
                right: 10px
              }
            }
      </style>
      <body class="content">
          <div class="header">
              <img class="page-header" src="${logo?.preferenceInfo?.headerLogo}" />
          </div>
          <div id="myNav" class="overlay">
              <div class="overlay-content">
                  <div class="grid-container">
                      <div class="grid-item2-overlay">
                          <div class="container">
                              <div class="row sig-text" id="sig-text">
                                  <div>
                                      <div class="row">
                                          <div class="col-md-12">
                                              <canvas id="sig-canvas" width="1325" height="525">Error</canvas>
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
  
          <hr />
          <table style="width: 100%;">
              <thead>
                  <tr class="header" style="margin-bottom: 100px;">
                      <td colspan="2">
                          <img class="page-header" src="${logo?.preferenceInfo?.headerLogo}" />
                      </td>
                  </tr>
                  <tr>
                      <td colspan="2" style="text-align: center;">
                          <h1 style="margin-top: 60px; font-size: 60px;">Apollo Clinic</h1>
                      </td>
                  </tr>
                  <tr>
                      <td colspan="2" style="text-align: center;">
                          <h3 style="font-size: 45px; margin-top: 0; margin-bottom: 40px;">CONSENT FORM</h3>
                          <hr />
                      </td>
                  </tr>
              </thead>
              <tbody>
                  <tr style="margin-bottom: 30px;">
                      <td style="padding: 10px; width: 50%; font-size: 30px; text-align: left;">
                          <span style="font-weight: bold;">Patient Name</span>
                          <span style="padding-right: 20px;">:</span>
                          <span>${cardiologyData?.customerInfo?.fullName}</span>
                      </td>
                      <td style="padding: 10px; width: 50%; font-size: 30px; text-align: left;">
                          <span style="font-weight: bold; padding-right: 20px;">Age</span>
                          <span style="padding-right: 20px;">:</span>
                          <span>${dobInEpochToAge(dateNew(cardiologyData?.customerInfo?.dobInEpoch))}</span>
                      </td>
                  </tr>
                  <tr style="margin-top: 30px;">
                      <td style="padding: 10px; font-size: 30px; text-align: left;">
                          <span style="font-weight: bold; padding-right: 20px;">UHID</span>
                          <span>:</span>
                          <span style="padding-left: 10px;">${cardiologyData?.customerInfo?.appUserDisplayId}</span>
                      </td>
                      <td style="padding: 10px; font-size: 30px;">
                          <span style="font-weight: bold; padding-right: 20px;">Company Name</span>
                          <span>:</span>
                          <span>${cardiologyData?.employerInfo?.employerName || "--"}</span>
                      </td>
                  </tr>
              </tbody>
  
              <tfoot>
                  <tr>
                      <td class="footer" colspan="2">
                          <img class="page-footer" src="${logo?.preferenceInfo?.footerLogo}" />
                      </td>
                  </tr>
              </tfoot>
          </table>
          <div style="padding: 8px;">
              <p style="padding: 8px; line-height: 2; font-size: 30px;">
                  I,<b>${cardiologyData?.customerInfo?.fullName}</b>, an employee of <b>${cardiologyData?.employerInfo?.employerName ? cardiologyData?.employerInfo?.employerName : "--"}</b> (Company), want to inform you that I am not interested
                  in getting <b>${cardiologyData?.testName}</b> tests done, which is a part of my routine health check package. I claim the above statement in my full consciousness.
              </p>
          </div>
  
          <div style="padding: 0; justify-content: flex-start;">
              <table style="width: 100%;">
                  <tr style="margin-top: 30px;">
                      <td style="font-size: 30px; white-space: nowrap;">
                          <span style="display: inline-block; font-weight: bold; height: 100px; padding-right: 20px; line-height: 100px;">Patient Signature :</span>
                          <span style="display: inline-block;">
                              <b><img id="main-sig-image" style="height: 100px; width: 200px; padding-left: 5px;" /></b>
                          </span>
                          <span class="btn btn-default" id="click-signBtn" style="font-size: 20px; cursor: pointer; color: #fff; background-color: SlateBlue; padding: 10px; line-height: 100px;" onclick="openNav()">
                              Click here to capture signature
                          </span>
                      </td>
                      <td style="padding: 10px; font-size: 30px; text-align: left;">
                          <span style="font-weight: bold; padding-right: 20px;">Date:</span>
                          <span id="todaysDate"></span>
                      </td>
                  </tr>
              </table>
          </div>
  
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
      </body>
  </html>`;

  const template: any = Handlebars.compile(ConsentFormContent);
  let finalConsentTemplate: any = template();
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
                  Test Name
                </dt>
                <dd className="mt-1 text-sm text-secondary-900">
                  {cardiologyData?.testName}
                </dd>
              </div>

              <div className="pl-16 sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">
                  Department
                </dt>
                <dd className="mt-1 text-sm text-secondary-900">
                  {cardiologyData?.departmentInfo?.departmentName}
                </dd>
              </div>

              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">
                  Conducting Doctor
                </dt>

                <div className="flex">
                  <div>
                    <dd className="mt-1 px-1 text-sm text-secondary-900">
                      {cardiologyData?.conductingDoctorInfo?.conductedByName
                        ? cardiologyData?.conductingDoctorInfo?.conductedByName
                        : "--"}
                    </dd>
                  </div>
                  {cardiologyData?.conductingDoctorInfo?.conductedByName ? (
                    // || (cardiologyData?.status === CardiologyStatus.ASSIGNED_TO_DOCTOR ||cardiologyData?.status === CardiologyStatus.REPORT_REVERTED_FOR_ADDENDUM ||cardiologyData?.status === CardiologyStatus.REPORT_REVERTED_FOR_AMENDMENT) ?
                    <div>
                      <button
                        className="bg-red"
                        onClick={() => editDoctor()}
                        disabled={
                          CardiologyStatus.REPORT_SIGNED_OFF ===
                          cardiologyData?.status ||
                          cardiologyData?.conductingDoctorInfo?.conductedById ===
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
              <div>
                {/* {cardiologyData} */}

                {oneHubUserPreferences?.preferenceInfo.cardiologyActions.config
                  .isCardiologyChooseTemplateEnable ? (
                  cardiologyData?.status ===
                    CardiologyStatus.REPORT_REVERTED_FOR_ADDENDUM ||
                    (apiBody?.reportNotes?.length === 0 &&
                      cardiologyData?.status ===
                      CardiologyStatus.PATIENT_ARRIVED) ? (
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
                {oneHubUserPreferences?.preferenceInfo.cardiologyActions.config
                  .isCardiologyPrintReportEnable ? (
                  printButton ? (
                    <div className="">
                      <button
                        className=" m-4 p-4 py-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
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
              {oneHubUserPreferences?.preferenceInfo.cardiologyActions.config
                .isCardiologyViewRemarksEnable ? (
                <div className="">
                  <button
                    className="float inline-flex m-4 p-4 py-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                    onClick={viewRemarksHandler}
                  >
                    View Remarks
                  </button>
                </div>

              ) : null}
              {/* <div className="">
                <button
                  className="float inline-flex m-4 p-4 py-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                  onClick={consentForm}
                  id="consentForm"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                  </svg>
                </button>
              </div> */}
               {
                cardiologyData?.status === CardiologyStatus?.CANCELLED ?
                  <>{
                    <div className="float inline-flex m-4 p-4 py-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                    >
                      {
                        cardiologyData?.consentDocumentUrl ?
                        <div
                            className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                            data-tip="Download Consent Form"
                          >
                          <button onClick={handleConsentFormDownload}>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
                            </svg>
                          </button>
                          </div>
                          : null}

                      {
                        !cardiologyData?.consentDocumentUrl ?
                          <div
                            className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                            data-tip="Consent Form"
                          >
                            <button
                              onClick={consentForm}
                              id="consentForm"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" className="w-6 h-6">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                              </svg>
                            </button>
                          </div> : ''
                      }
                    </div>
                  }
                  </> : null
              }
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
        {cardiologyData ? (
          <TemplatesPreviewModal
            open={templateModal}
            setOpen={setTemplateModal}
            loading={loading}
            cardiologyData={cardiologyData}
            setTechnicianNotes={setTechnicianNotes}
            technicianNotes={technicianNotes}
            apiBody={apiBody}
            setCardiologyData={setCardiologyData}
            reversedReportNotes={reversedReportNotes}
            setReversedReportNotes={setReversedReportNotes}
          ></TemplatesPreviewModal>
        ) : null}
        <ConductingDoctorModal
          open={openDocModal}
          setOpen={setOpenDocModal}
          // setRejectReason={setRejectReason}
          apiBody={apiBody}
          cardiologyData={cardiologyData}
          // setApiBody={setApiBody}
          updateCardiologyData={updateCardiologyData}
        // rejectDiscount={rejectDiscount}
        />
        <TechnicianRemarksModal
          open={openTechnicianModal}
          setOpen={setOpenTechnicianModal}
          apiBody={apiBody}
          cardiologyData={cardiologyData}
        />
      </div>
    </>
  );
}

export default TemplatesInfo;
