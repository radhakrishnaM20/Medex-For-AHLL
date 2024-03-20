//@ts-nocheck

import React, { useEffect, useState } from "react";
import cardiologyService from "../../services/cardiology.service";
import ActionCentre from "./ActionCentre";
import CustomerInfo from "./CustomerInfo";
import TestInfo from "./TestInfo";
import router from "next/router";
import { useAppSelector } from "../../redux/hooks";
import ordersService from "../../services/orders.service";
import {
  MedexDiagnosisStatus,
  CardiologyStatus,
} from "../../models/MedexOrder";
import StatusActionCenter from "./StatusActionCenter";
import TemplatesInfo from "./TemplatesInfo";
import TemplateEditLog from "./TemplateEditLog";
import { lineItemsSchema } from "../../schemaFiles/orderLineItems";
import { CardiologyReportSchema } from "../../schemaFiles/cardiologySchema";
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


function Cardiology() {
  const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);
  const [facilityId, setFacilityId] = useState(
    loggedInUser?.decodedTokenInfo?.facility?.facilityId
  );
  const [openCommentBox, setOpenCommentBox] = useState(false);
  const [cardiologyData, setCardiologyData] = useState<any>();
  const [reversedReportNotes, setReversedReportNotes] = useState<any>();
  const [reportBlobUrl, setReportBlobUrl] = useState({});
  const [finalReport, setFinalReport] = useState("");
  const [logo, setLogo] = useState<any>();
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  const [openDocModal, setOpenDocModal] = useState(false);
  const [hideScmTestInfo, setHideScmTestInfo] = useState(false);
  const [loading, setLoading] = useState(false);
  const [getEmrResourceInfoFromEMR, setEmrResourceInfoFromEMR] = useState<any>();


  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );
  const getAhllAppScopes = () => {
    let cardiologyPreferences = userPreferences?.find(
      (AllScopes: any) =>
        AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
    );
    console.log(cardiologyPreferences, `cardiologyPreferencess`);
    setOneHubUserPreferences(cardiologyPreferences);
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

  const apiBody = CardiologyReportSchema;
  const getDiagnosisItems = async (reportId: any) => {
    let filters: any = {};
    filters["reportId"] = router?.query?.reportId;
    const getData = await cardiologyService.cardiologyTestByReportId(reportId);
    console.log("getData444455", getData);
    setCardiologyData({ ...getData });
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
    if (apiBody?.conductingDoctorInfo) {
      getDoctorInfo();
    }
  }, [router?.query?.reportId, loggedInUser]);

  const getDoctorInfo = async () => {
    await emrService.getEmrResourceInfo(apiBody?.conductingDoctorInfo?.conductedById).then((res) => {
      console.log(res?.data?.data, `ress===>1`)

      const ResourceInfoFromEMRSchema = res?.data?.data?.map((item: any) => ({
        qualification: item?.attributes?.qualification,
        registrationId: item?.attributes?.registrationId,
        fullName: item?.attributes?.fullName
      }));
      setEmrResourceInfoFromEMR(() => ResourceInfoFromEMRSchema)
      console.log("ResourceInfoFromEMRSchema", ResourceInfoFromEMRSchema)
    })


  }

  const updateCardiologyData = async (e: any) => {
    setOpenCommentBox(false);
    setOpenDocModal(false);
    let cardiologyData = apiBody;
    console.log(cardiologyData?.status, `changedStatus`);
    await cardiologyService
      .addCardiologyReport({ cardiologyData })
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
    console.log(
      `cardiologyDatareport`,
      cardiologyData
    );
    await getDiagnosisItems(router?.query?.reportId);
    let res = await emrService.getEmrResourceInfo(apiBody?.conductingDoctorInfo?.conductedById)


    console.log(cardiologyData, getEmrResourceInfoFromEMR, "REPORT_SIGNED_OFF-123");
    if (cardiologyData?.status === CardiologyStatus.REPORT_SIGNED_OFF) {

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
                <div class="grid-item">:&nbsp${"Cardiology"
        }</div>
                <div class="grid-item ml-2">Qualification</div>
                <div class="grid-item">:${res?.data?.data?.[0]?.attributes?.qualification
          ? res?.data?.data?.[0]?.attributes?.qualification
          : "--"}
                </div>
                <div class="grid-item ml-2">Registration No.</div>
                <div class="grid-item">:${res?.data?.data?.[0]?.attributes?.registrationId
          ? res?.data?.data?.[0]?.attributes?.registrationId
          : "--"}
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
                              ${cardiologyData?.reportNotes?.[
          cardiologyData?.reportNotes?.length - 1
        ]?.notes
          ? cardiologyData?.reportNotes?.[
            cardiologyData?.reportNotes
              ?.length - 1
          ]?.notes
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
                              ${res?.data?.data?.[0]?.attributes?.qualification
          ? res?.data?.data?.[0]?.attributes?.qualification
          : "--"}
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
         ${logo?.preferenceInfo?.headerLogo
          ? `<div class="header">
          <img class="page-header" src="${logo?.preferenceInfo?.headerLogo}"/>
       </div> `
          : ""
        }
        ${logo?.preferenceInfo?.footerLogo
          ? ` <div class="footer">
        <img class="page-footer" src="${logo?.preferenceInfo?.footerLogo}"/>
     </div>`
          : ""
        }
   </body>
      </html>
      `;

      console.log(html, "html-pdf");
      let finalTemplate = html;
      // saving the template details in blob
      const uploadReport = await blobService.uploadDocStringToBlob(
        finalTemplate
      );
      const result = JSON.parse(JSON.stringify(uploadReport));
      setReportBlobUrl(result.data.data.blobUrl);



      const createReportObj = {
        medexUid: cardiologyData?.customerInfo?.medexUID,
        prismUHID: cardiologyData?.customerInfo?.appUserDisplayId,
        reportDescription: "",
        reportType: REPORT_TYPE?.CARDIOLOGY_REPORT,
        // cardiologyData?.serviceType == "AHLL_CARDIOLOGY_CONSULTATION"
        //   ? "CARDIOLOGY_REPORT"
        //   : "CARDIOLOGY_REPORT",
        additionalParams: {
          visitDisplayId: cardiologyData?.orderInfo?.visitDisplayId,
          orderBillId: cardiologyData?.orderInfo?.orderBillId

        },
        customerInfo: {
          fullName: cardiologyData?.customerInfo?.fullName,
          mobileNumber: cardiologyData?.customerInfo?.phone,
        },
        providerInfo: {
          doctorName: cardiologyData?.conductingDoctorInfo?.conductedByName,
        },
        reportUrl: result?.data?.data?.blobUrl,
        reportData: {
          test: cardiologyData?.testName,
        },
        sourceInfo: {
          sourceName: "",
        },
        reportRefId: cardiologyData?.fulfillmentDisplayId
      };
      await ahllCustomerReports.createReports(createReportObj);
      console.log(createReportObj, "createreportcreatereport");
    }
    if (cardiologyData?.status === CardiologyStatus.CANCELLED) {

      let html = `<!DOCTYPE html>
      <html>
      <head>
          <title>Apollo Clinic - CONSENT FORM</title>
          <style>
             
              .container {
                 
                  margin: 0 auto;
                  padding: 20px;
              }
              h1, h3 {
                  text-align: center;
              }
          
              .signature {
                  border-bottom: 1px solid #000;
                  width: 200px;
                  margin-top: 10px;
              }
              .grid-container {
                  display: grid;
                  grid-template-columns: auto auto;
                  grid-gap: 10px;
              }
              .grid-item {
                  padding: 5px;
              }
            
              .header, .footer {
                position: fixed;
                height:100px;
                top: 0;
                }
                .footer {
                  bottom:0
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
          </style>
      </head>
      <header>
      ${logo?.preferenceInfo?.headerLogo
        ? `<div class="header">
        <img class="page-header" src="${logo?.preferenceInfo?.headerLogo}"/>
     </div> `
        : ""
      }
      </header>
      <body>
      <div class="container">
          <h1>Apollo Clinic</h1>
          <h3>CONSENT FORM</h3>
          <hr/>
          <br/>
          <div class="content">
              <div class="section">
                  <div class="grid-container">
                      <div class="grid-item">Patient Name</div>
                      <div class="grid-item">:&nbsp${cardiologyData?.customerInfo?.fullName}</div>
                      <div class="grid-item">Age</div>
                      <div class="grid-item">:&nbsp${dobInEpochToAge(dateNew(cardiologyData?.customerInfo?.dobInEpoch))}</div>
                      <div class="grid-item">UHID</div>
                      <div class="grid-item">:&nbsp${cardiologyData?.customerInfo?.appUserDisplayId}</div>
                      <div class="grid-item">Company Name</div>
                      <div class="grid-item">:&nbsp${"______________________________"}</div>
                  </div>
                  <br/>
                  <br/>
              </div>
              <div class="section">
                  <div class="center">
                      <span class="label">I Mr/Mrs/Ms:&nbsp<b> ${cardiologyData?.customerInfo?.fullName}</b></span>
                      <br/>
                      <span class="label">Employee of:</span>
                      <span>..................................................................</span>
                      <br/>
                      <span class="label">(Company) Want to inform you that I am not interested in getting:&nbsp<b<${cardiologyData?.testName}</b></span>
                      <br/>
                      <span class="label">Tests done which is a part of my routine health check package. And I claim the above statement in my full consciousness.</span>
                  </div>
              </div>
              <div class="section">
                  <div class="center">
                      <br/>
                      <br/>
                      <br/>
                          <div class="grid-container">
                          <div class="grid-item">Patient Signature:</div>
                          <div class="grid-item">:&nbsp${"_______________________________"}</div>
                          <div class="grid-item">Date</div>
                          <div class="grid-item">:&nbsp${"_______________________________"}</div>
                      </div>
                  </div>
              </div>
          </div>
      </div>
      </body>
      <footer>
      ${logo?.preferenceInfo?.footerLogo
        ? ` <div class="footer">
      <img class="page-footer" src="${logo?.preferenceInfo?.footerLogo}"/>
   </div>`
        : ""
      }
      </footer>
      </html>
      `;

      console.log(html, "html-pdf");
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

    }
    // console.log(cardiologyData,"cardiologyDatacardiologyData")
  };




  console.log(openCommentBox, apiBody, `OpenCommentBox`);
  return (
    <div>
      <StatusActionCenter
        cardiologyData={cardiologyData}
        openCommentBox={openCommentBox}
        setOpenCommentBox={setOpenCommentBox}
        getDiagnosisItems={getDiagnosisItems}
        updateCardiologyData={updateCardiologyData}
        apiBody={apiBody}
        loading={loading}
        setLoading={setLoading}
      />
      <TemplatesInfo
        cardiologyData={cardiologyData}
        apiBody={apiBody}
        setCardiologyData={setCardiologyData}
        reversedReportNotes={reversedReportNotes}
        setReversedReportNotes={setReversedReportNotes}
        setReportBlobUrl={setReportBlobUrl}
        reportBlobUrl={reportBlobUrl}
        finalReport={finalReport}
        setFinalReport={setFinalReport}
        openCommentBox={openCommentBox}
        setOpenCommentBox={setOpenCommentBox}
        updateCardiologyData={updateCardiologyData}
        openDocModal={openDocModal}
        setOpenDocModal={setOpenDocModal}
        loading={loading}
        setLoading={setLoading}
      />

      <div className="overflow-y-scroll lg:h-full">
        <TemplateEditLog
          cardiologyData={cardiologyData}
          apiBody={apiBody}
          reversedReportNotes={reversedReportNotes}
          setCardiologyData={setCardiologyData}
          setReversedReportNotes={setReversedReportNotes}
          loading={loading}
          setLoading={setLoading}
        />
      </div>
      {/* {console.log("hideScmTestInfo", hideScmTestInfo)}
      {hideScmTestInfo ? null : (
        <TestInfoSCM
          cardiologyData={cardiologyData}
          setCardiologyData={setCardiologyData}
          apiBody={apiBody}
          setReversedReportNotes={setReversedReportNotes}
        />
      )} */}
    </div>
  );
}

export default Cardiology;
