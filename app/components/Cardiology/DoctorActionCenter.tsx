//@ts-nocheck
import React, { useEffect, useState } from "react";
import { PREFERENCE_TYPES } from "../../constants";
import iamService from "../../services/iam.service";
import ratecardService from "../../services/ratecards.service";
import { CheckIcon, SelectorIcon } from "@heroicons/react/solid";
import { Combobox } from "@headlessui/react";
import { ahllServiceTypes } from "../../models/MedexOrder";
import moment from "moment";
import radiologyService from "../../services/radiology.service";
import { useAppSelector } from "../../redux/hooks";
import router from "next/router";
import { toast } from "react-toastify";
import * as Handlebars from "handlebars";
import RemarksModel from "../Radiology/RemarksModel";
import blobService from "../../services/blob.service";
import ahllCustomerReports from "../../services/reports.service";


import {
  MedexDiagnosisStatus,
  medexDiagnosisStatusDisplayName,
} from "../../models/MedexOrder";
import { dobInEpochToAge } from "../../utilities/commons";
import { dateNew } from "../Billing/ReUsableFunctions";
function classNames(...classes: (string | boolean)[]) {
  return classes.filter(Boolean).join(" ");
}

function DoctorActionCenter({
  radiologyData,
  apiBody,
  setApiBody,
  changeStatus,
  isComplete,
  setIsComplete,
  isValidated,
  setIsValidated,
  uploadedDocuments,
  uploadedImage,
}: any) {

  const [getDocsFromSearch, setGetDocsFromSearch] = useState([]);
  const [openCommentBox, setOpenCommentBox] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [open, setOpen] = useState(false);
  const [logo, setLogo] = useState("");
  const [lastObjAddendum, setLastObjAddendum] = useState({});
  const [blobUrl, setBlobUrl] = useState({});
  const [consentFormBloburl, setConsentFormBloburl] = useState("");
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  console.log(loggedInUser, "loggedInUser");
  console.log(rejectReason,"rejected reasonnn")

  let getScopes: any = [];

  getScopes = useAppSelector((state: any) => state?.preferences);
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>()
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences]);

  useEffect(() => {
    checkLastObj();
  }, [radiologyData]);
  const getAhllAppScopes = async () => {

    if (userPreferences?.length > 0) {
      let preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS)
      setOneHubUserPreferences(preferneces)
    }
    if (userPreferences?.length > 0) {
      let Logo = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.PRINT_LOGOS
      );
      setLogo(Logo);
    }

  };
  console.log(oneHubUserPreferences, `onhubusers111`)

  const getConsultationRateCards = async (searchText: any) => {
    console.log("searchTextsearchText", searchText);
    let passingRateCards: any;
    if (getScopes?.length > 0) {
      const scopesFromPreference = getScopes?.filter(
        (AllScopes: any) =>
          AllScopes?.preferenceType ===
          PREFERENCE_TYPES?.CONSULTATION_RATE_CARDS
      );

      console.log(scopesFromPreference, "app scopes from preference");

      scopesFromPreference?.[0]?.preferenceInfo?.rateCards?.map((id: any) => {
        passingRateCards = id?.doctorRateCardId
          ? passingRateCards?.length
            ? passingRateCards + "," + id?.doctorRateCardId
            : id?.doctorRateCardId
          : passingRateCards?.length
            ? passingRateCards + "," + id?.rateCardId
            : id?.rateCardId;
      });
    }
 

    const doctorFromIam = await ratecardService.getDoctorsFromRatecardByText(
      passingRateCards,
      searchText,
      ahllServiceTypes.AHLL_RADIOLOGY_CONSULTATION
    );

    console.log(doctorFromIam?.data?.ratecards, "doctorFromIam");
    setGetDocsFromSearch(doctorFromIam?.data?.ratecards);
  };
  const doctorHandler = (items: any) => {
    console.log("item9865787568", items);
    apiBody.conductedInfo.conductedByName = items?.doctorName;
    apiBody.conductedInfo.conductedById = items?.doctorId;
    apiBody.conductedInfo.conductedAt = moment().unix();
    setApiBody(apiBody);
  };
  const postDiagnosisData = async (args: { isReloadRequired: boolean }) => {
    console.log(apiBody, `apiBodypost`);
    apiBody.facilityId = loggedInUser?.decodedTokenInfo?.facility?.facilityId;
    apiBody.status = radiologyData?.status;
    apiBody.conductedInfo.conductedByName = radiologyData?.conductedInfo.conductedByName;
    apiBody.conductedInfo.conductedById = radiologyData?.conductedInfo.conductedById;
    apiBody.conductedInfo.conductedAt = radiologyData?.conductedInfo.conductedAt ? radiologyData?.conductedInfo.conductedAt : moment().unix();
    apiBody.revertLog = radiologyData?.revertLog; 
    const postData = await radiologyService
      .updateDiagnosisItems(apiBody)
      .then((response: any) => {
        console.log("next response", response);
        toast.success(response?.data?.message);
        if (args.isReloadRequired) location.reload();
      })
      .catch((err) => {
        const message = `Error Updating`;
        console.log(message, err);
        toast.error(message);
      });

    console.log(postData, `postDatapostData`);
  };
  const printAll = async() => {
    // printArray();


    // if(radiologyData?.status == "Completed"){

    //   let body: any = {};

    //   body = {
    //     diagnosisId: radiologyData?.diagnosisId,
    //     facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
    //     status: "Completed",
  
    //     verifiedInfo: {
    //       verifiedBy: loggedInUser?.email,
    //       verifiedId: loggedInUser?.resourceId,
    //       verifiedAt: moment().unix(),
    //     },
    //     templateInfo: radiologyData?.templateInfo,
    //     conductedInfo: radiologyData?.conductedInfo,
    //     revertLog: radiologyData?.revertLog,
    //     handedOver: true
    //   };
  
    //   console.log(body, "bodyyy");
    //   const updateStatus = await radiologyService.updateDiagnosisItems(body);
    //   console.log(updateStatus, `postDatapostData`);



    // }

    let header = `<!DOCTYPE html>
    <html>
    <head>
    <style>
    .grid-container {
      display: grid;
      row-gap: 2px;
      grid-template-columns: auto auto auto auto;
      padding: 2px;
    }

    .p1 {
      font-family: "Times New Roman", Times, serif;
    }
    
    
    .grid-item {
      padding: 2px;
      text-align: left;
    }
    .center {
      text-align: center;
    }
    </style>
    </head>
    <body>
    <img  src="{{headerLogo}}" alt="Left Logo" width=100%/>
    
    <div class="grid-container ; p1">
      <div class="grid-item">Patient Name</div>
      <div class="grid-item">:{{patientName}}</div>
      <div class="grid-item">Age</div>  
      <div class="grid-item">:{{age}}</div>
      <div class="grid-item">UHID</div>
      <div class="grid-item">:{{uhid}}</div>  
      <div class="grid-item">OP Visit No.</div>
      <div class="grid-item">: {{visitId}}</div>
      <div class="grid-item">Reported On</div>
      <div class="grid-item">:{{reportedOn}}</div>
       <div class="grid-item">Printed On</div>
      <div class="grid-item">: {{printedOn}}</div>
      <div class="grid-item">Adm/Consult Doctor</div>
      <div class="grid-item">:{{consultDoctor}}</div>
      <div class="grid-item">Ref Doctor</div>
      <div class="grid-item">:{{refDoctor}}</div>
    </div>
    
    <div class="center ; p1">
  ${radiologyData?.status !== "Completed" ? `<h2>Provisional Report</h2>` : `<h2>Report</h2>`}
   

    <hr>
    
    ${radiologyData?.serviceType == "AHLL_CARDIOLOGY_CONSULTATION" ? `<h3>DEPARTMENT OF CARDIOLOGY</h3>` : `<h3>DEPARTMENT OF RADIOLOGY</h3>`}
   
    
    <hr>
    <h4>{{testName}}</h4>
    </div>
    
    
    </body>
    </html>
    `;

    let footer = `<!DOCTYPE html>
    <html>
    <style>
        .grid-container {
          display: grid;
          row-gap: 2px;
          grid-template-columns: auto auto auto auto;
          padding: 2px;
        }
    
        .p1 {
          font-family: "Times New Roman", Times, serif;
        }
        
        
        .grid-item {
          padding: 2px;
          text-align: left;
        }
        .center {
          text-align: center;
        }
        .left{
        text-align: left
        }
        .right{
        text-align: right;
        font-weight: 900;
        }
        </style>
    <body class="p1">
    <footer>
    <div class="grid-container ; p1"> 
    <p class="left">Printed On: {{printedOn}} </p>
    <p class="center"> ---End Of The Report--- </p>
    </div>
    <div class="p1">  <p class="right"> {{consultDoctor}}</p></div>
    </footer>
    <div>
    <img  src="{{footerLogo}}" alt="Left Logo" width=100%/>
    </div>
    </body>
    </html>
    `;
    let body = `
    <html>
    <style>
    #background{
      padding-top:10%;
     position:fixed;
     z-index:0;
     color: #0d745e;
    font-size: 100px;
    font-weight: 400px;
    display: grid;
    justify-content: center;
    align-content: center;
    opacity: 0.2;
  }
  
  // #content{
  //    position:absolute;
  //    z-index:1;
  // }
  
  #bg-text
  {
     color:lightgrey;
     font-size:100px;
     transform:rotate(300deg);
     -webkit-transform:rotate(300deg);
  }


    .p1 {
      font-family: "Times New Roman", Times, serif;
    }
    </style>
    <body> 
    <div id="background">
    ${radiologyData?.status !== "Completed" ? `<p id="bg-text">Provisional Report</p>` : ""}
   
  <br>
 
	</div>

  ${
    lastObjAddendum?.revertType
      ? ` 
      <hr> ${lastObjAddendum?.templateInfo?.templateContent}   <hr>`
      : ``
  }

  ${
    lastObjAddendum?.revertType
      ? `<h3>Addendum Done By: {{revertedBy}}</h3>
         <h3>Addendum Done At: {{revertedAt}}</h3> <hr>`
      : ``
  }

<br>
    <div class="p1">
<h3>NEW REPORT:</h3>
    <br>
    ${apiBody?.templateInfo?.templateContent}
    </div>
<hr>
    </body>
    </html>
    `;

    let html = `<!DOCTYPE html>
    <html>
       <head>
          <title>Your Page Title</title>
          <style>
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
             height: 50px;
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
             grid-template-columns: auto auto auto auto;
             padding: 2px;
             }
             .p1 {
             font-family: "Times New Roman", Times, serif;
             }
             .grid-item {
             padding: 5px;
             text-align: left;
             }
             .center {
             text-align: center;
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
             display: grid;
             justify-content: center;
             align-content: center;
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
                               <div class="grid-item">:${radiologyData?.customerInfo?.fullName}</div>
                               <div class="grid-item">Age</div>
                               <div class="grid-item">:${dobInEpochToAge(dateNew(radiologyData?.customerInfo?.dobInEpoch))}</div>
                               <div class="grid-item">UHID</div>
                               <div class="grid-item">:${radiologyData?.customerInfo?.appUserDisplayId}</div>
                               <div class="grid-item">OP Visit No.</div>
                               <div class="grid-item">: ${radiologyData?.orderInfo?.orderDisplayId}</div>
                               <div class="grid-item">Reported On</div>
                               <div class="grid-item">:${"-"}</div>
                               <div class="grid-item">Printed On</div>
                               <div class="grid-item">: ${moment(new Date()).unix()}</div>
                               <div class="grid-item">Adm/Consult Doctor</div>
                               <div class="grid-item">:${radiologyData?.conductedInfo?.conductedByName}</div>
                               <div class="grid-item">Ref Doctor</div>
                               <div class="grid-item">:${"-"}</div>
                            </div>
                            
            <div class="center ; p1">
  ${radiologyData?.status !== "Completed" ? `<h2>Provisional Report</h2>` : `<h2>Report</h2>`}
   

    <hr>
    
    ${radiologyData?.serviceType == "AHLL_CARDIOLOGY_CONSULTATION" ? `<h3>DEPARTMENT OF CARDIOLOGY</h3>` : `<h3>DEPARTMENT OF RADIOLOGY</h3>`}
   
    
    <hr>
    <h4>${radiologyData?.testName}</h4>
    </div>
    
                            <div>
                               <div>
                                  <div id="background">
                                     ${
                                     radiologyData?.status !== "Completed"
                                     ? `
                                     <p id="bg-text">Provisional Report</p>
                                     `
                                     : ""
                                     }
                                     <br>
                                  </div>
                                  ${
                                  lastObjAddendum?.revertType
                                  ? `   
                                  <hr>
                                  ${lastObjAddendum?.templateInfo?.templateContent}   
                                  <hr>
                                  `
                                  : ``
                                  }
                                  ${
                                  lastObjAddendum?.revertType
                                  ? `
                                  <h3>Addendum Done By: {{revertedBy}}</h3>
                                  <h3>Addendum Done At: {{revertedAt}}</h3>
                                  <hr>
                                  `
                                  : ``
                                  }
                                  <br>
                                  <div class="p1">
                                     <h3>NEW REPORT:</h3>
                                     <br>
                                     ${apiBody?.templateInfo?.templateContent}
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
             <img class="" src="${logo?.preferenceInfo?.headerLogo}" alt="Header Logo" width="100%"/>
          </div>
          <div class="footer">
             <img class="page-footer" src="${logo?.preferenceInfo?.footerLogo}" alt="Footer Logo" width="100%"/>
          </div>
          </div>
       </body>
    </html>`;
    
    console.log("apireportsdata", apiBody, radiologyData);
    let data: any = {
      patientName: radiologyData?.customerInfo?.fullName,
      age: dobInEpochToAge(dateNew(radiologyData?.customerInfo?.dobInEpoch)),
      uhid: radiologyData?.customerInfo?.appUserDisplayId,
      visitId: radiologyData?.orderInfo?.orderDisplayId,
      reportedOn: "",
      printedOn: moment(new Date()).unix(),
      consultDoctor: radiologyData?.conductedInfo?.conductedByName
        ? radiologyData?.conductedInfo?.conductedByName
        : "--",
      refDoctor: "",
      testName: radiologyData?.testName,
      headerLogo: logo?.preferenceInfo?.headerLogo,
      footerLogo: logo?.preferenceInfo?.footerLogo,
      revertedBy: lastObjAddendum?.revertedBy
      ? lastObjAddendum?.revertedBy
      : "",
    revertedAt: lastObjAddendum?.revertedAt,
    revertRemarks: lastObjAddendum?.revertRemarks,
    templateContent: lastObjAddendum?.templateInfo?.templateContent,
    };
    radiologyData?.changelog?.filter((res) => {
      data.reportedOn = `${dateNew(res?.updatedAt)} ${moment(
        new Date(res?.updatedAt * 1000)
      )
        .utc(true)
        .format("hh:mm:ss A")} `;
    });
    data.printedOn = `${dateNew(data?.printedOn)} ${moment(
      new Date(data?.printedOn * 1000)
    )
      .utc(true)
      .format("hh:mm:ss A")}`;

    console.log(data, "fefeeeeee");

    var reportHeader = Handlebars.compile(header);
    var reportFooter = Handlebars.compile(footer);
    var reportBody = Handlebars.compile(body);
    var finalHeader = reportHeader(data);
    var finalFooter = reportFooter(data);
    var finalBody = reportBody(data);
    let finalTemplate = finalHeader + finalBody + finalFooter;

    console.log(finalTemplate, finalFooter, "report template11111");

    // const printContents = document.getElementById("report").innerHTML;
    // alert(JSON.stringify(printContents));
    // console.log(printContents, "printContents");
    // const originalContents = document.body.innerHTML;
    // document.body.innerHTML = originalContents;

    document.body.innerHTML = finalTemplate;

    const iframe = document.createElement("iframe");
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
        console.log("reloading....");
        location.reload();
      });
      console.log("opening print");
      iframe.contentWindow.print();

    });

    iframe.addEventListener("error", () => {
      document.body.removeChild(iframe);
      console.error("Failed to load the print template.");
      console.log("Failed to load the print template. Please try again.");
    });
    
  };
  const SignoffPrint = async() => {
    // printArray();

    let header = `<!DOCTYPE html>
    <html>
    <head>
    <style>
    .grid-container {
      display: grid;
      row-gap: 2px;
      grid-template-columns: auto auto auto auto;
      padding: 2px;
    }

    .p1 {
      font-family: "Times New Roman", Times, serif;
    }
    
    
    .grid-item {
      padding: 2px;
      text-align: left;
    }
    .center {
      text-align: center;
    }
    </style>
    </head>
    <body>
    <img  src="{{headerLogo}}" alt="Left Logo" width=100%/>
    <div class="grid-container ; p1">
      <div class="grid-item">Patient Name</div>
      <div class="grid-item">:{{patientName}}</div>
      <div class="grid-item">Age</div>  
      <div class="grid-item">:{{age}}</div>
      <div class="grid-item">UHID</div>
      <div class="grid-item">:{{uhid}}</div>  
      <div class="grid-item">OP Visit No.</div>
      <div class="grid-item">: {{visitId}}</div>
      <div class="grid-item">Reported On</div>
      <div class="grid-item">:{{reportedOn}}</div>
       <div class="grid-item">Printed On</div>
      <div class="grid-item">: {{printedOn}}</div>
      <div class="grid-item">Adm/Consult Doctor</div>
      <div class="grid-item">:{{consultDoctor}}</div>
      <div class="grid-item">Ref Doctor</div>
      <div class="grid-item">:{{refDoctor}}</div>
    </div>
    
    <div class="center">
  <h2>Report</h2>
   

    <hr>
    
    ${radiologyData?.serviceType == "AHLL_CARDIOLOGY_CONSULTATION" ? `<h3>DEPARTMENT OF CARDIOLOGY</h3>` : `<h3>DEPARTMENT OF RADIOLOGY</h3>`}
   
    
    <hr>
    <h4>{{testName}}</h4>
    </div>
    
    
    </body>
    </html>
    `;

    let footer = `<!DOCTYPE html>
    <html>
    <style>
        .grid-container {
          display: grid;
          row-gap: 2px;
          grid-template-columns: auto auto auto auto;
          padding: 2px;
        }
    
        .p1 {
          font-family: "Times New Roman", Times, serif;
        }
        
        
        .grid-item {
          padding: 2px;
          text-align: left;
        }
        .center {
          text-align: center;
        }
        .left{
        text-align: left
        }
        .right{
        text-align: right;
        font-weight: 900;
        }
        </style>
    <body class="p1">
    <footer>
    <div class="grid-container ; p1"> 
    <p class="left">Printed On: {{printedOn}} </p>
    <p class="center"> ---End Of The Report--- </p>
    </div>
    <div class="p1">  <p class="right"> {{consultDoctor}}</p></div>
    </footer>
    <div>
    <img  src="{{footerLogo}}" alt="Left Logo" width=100%/>
    </div>
    </body>
    </html>
    `;
    let body = `
    <html>
    <style>
    
  
  

    .p1 {
      font-family: "Times New Roman", Times, serif;
    }
    </style>
    <body> 
   

    ${
      lastObjAddendum?.revertType
        ? `     <hr> ${lastObjAddendum?.templateInfo?.templateContent}     <hr>`
        : ``
    }

    ${
      lastObjAddendum?.revertType
        ? `<h3>Addendum Done By: {{revertedBy}}</h3>
           <h3>Addendum Done At: {{revertedAt}}</h3>
           <hr>`
        : ``
    }

  <br>
      <div class="p1">
  <h3>NEW REPORT:</h3>
      <br>
      ${apiBody?.templateInfo?.templateContent}
      </div>
  <hr>
    </body>
    </html>
    `;

    let html = `<!DOCTYPE html>
    <html>
       <head>
          <title>Your Page Title</title>
          <style>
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
             height: 50px;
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
             grid-template-columns: auto auto auto auto;
             padding: 2px;
             }
             .p1 {
             font-family: "Times New Roman", Times, serif;
             }
             .grid-item {
             padding: 5px;
             text-align: left;
             }
             .center {
             text-align: center;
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
             display: grid;
             justify-content: center;
             align-content: center;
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
                               <div class="grid-item">:${radiologyData?.customerInfo?.fullName}</div>
                               <div class="grid-item">Age</div>
                               <div class="grid-item">:${dobInEpochToAge(dateNew(radiologyData?.customerInfo?.dobInEpoch))}</div>
                               <div class="grid-item">UHID</div>
                               <div class="grid-item">:${radiologyData?.customerInfo?.appUserDisplayId}</div>
                               <div class="grid-item">OP Visit No.</div>
                               <div class="grid-item">: ${radiologyData?.orderInfo?.orderDisplayId}</div>
                               <div class="grid-item">Reported On</div>
                               <div class="grid-item">:${"-"}</div>
                               <div class="grid-item">Printed On</div>
                               <div class="grid-item">: ${moment(data?.printedOn).toLocaleString().replace(" GMT+0530", "")}</div>
                               <div class="grid-item">Adm/Consult Doctor</div>
                               <div class="grid-item">:${radiologyData?.conductedInfo?.conductedByName}</div>
                               <div class="grid-item">Ref Doctor</div>
                               <div class="grid-item">:${"-"}</div>
                            </div>
                            <div class="p1,center">
                ${radiologyData?.status !== "Completed" ? `
                <h2>Report</h2>
                ` : ""}
                <hr />
                ${radiologyData?.serviceType == "AHLL_CARDIOLOGY_CONSULTATION" ? `
                <h3>DEPARTMENT OF CARDIOLOGY</h3>
                ` : `
                <h3>DEPARTMENT OF RADIOLOGY</h3>
                `}
                <hr />
                <h4>${radiologyData?.testName}</h4>
            </div>

                            <div>
                               <div>
                                  <div id="background">
                                     ${
                                     radiologyData?.status !== "Completed"
                                     ? `
                                     <p id="bg-text">Provisional Report</p>
                                     `
                                     : ""
                                     }
                                     <br>
                                  </div>
                                  ${
                                  lastObjAddendum?.revertType
                                  ? `   
                                  <hr>
                                  ${lastObjAddendum?.templateInfo?.templateContent}   
                                  <hr>
                                  `
                                  : ``
                                  }
                                  ${
                                  lastObjAddendum?.revertType
                                  ? `
                                  <h3>Addendum Done By: {{revertedBy}}</h3>
                                  <h3>Addendum Done At: {{revertedAt}}</h3>
                                  <hr>
                                  `
                                  : ``
                                  }
                                  <br>
                                  <div class="p1">
                                     <h3>NEW REPORT:</h3>
                                     <br>
                                     ${apiBody?.templateInfo?.templateContent}
                                  </div>
                                  <div class="grid-container ; p1"> 
    <p class="left">Printed On: ${moment(data?.printedOn).toLocaleString().replace(" GMT+0530", "")} </p>
    <p class="center"> ---End Of The Report--- </p>
    </div>
    <div class="p1">  <p class="right"> ${radiologyData?.conductedInfo?.conductedByName}</p></div>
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
             <img class="" src="${logo?.preferenceInfo?.headerLogo}" alt="Header Logo" width="100%"/>
          </div>
          <div class="footer">
             <img class="page-footer" src="${logo?.preferenceInfo?.footerLogo}" alt="Footer Logo" width="100%"/>
          </div>
          </div>
       </body>
    </html>`;

    
    console.log("apireportsdata", apiBody, radiologyData);
    let data: any = {
      patientName: radiologyData?.customerInfo?.fullName,
      age: dobInEpochToAge(dateNew(radiologyData?.customerInfo?.dobInEpoch)),
      uhid: radiologyData?.customerInfo?.appUserDisplayId,
      visitId: radiologyData?.orderInfo?.orderDisplayId,
      reportedOn: "",
      printedOn: moment(new Date()).unix(),
      consultDoctor: radiologyData?.conductedInfo?.conductedByName
        ? radiologyData?.conductedInfo?.conductedByName
        : "--",
      refDoctor: "",
      testName: radiologyData?.testName,
      headerLogo: logo?.preferenceInfo?.headerLogo,
      footerLogo: logo?.preferenceInfo?.footerLogo,
      revertedBy: lastObjAddendum?.revertedBy
      ? lastObjAddendum?.revertedBy
      : "",
    revertedAt: lastObjAddendum?.revertedAt,
    revertRemarks: lastObjAddendum?.revertRemarks,
    templateContent: lastObjAddendum?.templateInfo?.templateContent,
    };
    radiologyData?.changelog?.filter((res) => {
      data.reportedOn = `${dateNew(res?.updatedAt)} ${moment(
        new Date(res?.updatedAt * 1000)
      )
        .utc(true)
        .format("hh:mm:ss A")} `;
    });
    data.printedOn = `${dateNew(data?.printedOn)} ${moment(
      new Date(data?.printedOn * 1000)
    )
      .utc(true)
      .format("hh:mm:ss A")}`;

    console.log(data, "fefeeeeee");
    // var reportHeader = Handlebars.compile(header);
    // var reportFooter = Handlebars.compile(footer);
    // var reportBody = Handlebars.compile(body);
    // var finalHeader = reportHeader(data);
    // var finalFooter = reportFooter(data);
    // var finalBody = reportBody(data);
    let finalTemplate = html;
    // console.log(finalTemplate, finalFooter, "report template11111");

    //saving the template details in blob
    const uploadReport = await blobService.uploadDocStringToBlob(finalTemplate);

    console.log(finalTemplate,"finalTemplateREPORTS")
    console.log('uploadReport', uploadReport)
    const result = JSON.parse(JSON.stringify(uploadReport));
    setBlobUrl(result.data.data.blobUrl);
    console.log(result.data.data.blobUrl, "result.data.data.blobUrl")
    setConsentFormBloburl(result.data.data.blobUrl);

    // console.log(finalTemplate, finalFooter, "report template11111");



    // const printContents = document.getElementById("report").innerHTML;
    // alert(JSON.stringify(printContents));
    // console.log(printContents, "printContents");
    // const originalContents = document.body.innerHTML;
    // document.body.innerHTML = originalContents;

    document.body.innerHTML = finalTemplate;
    // if(radiologyData?.status == "Completed"){
      const createReportObj = {
        "medexUid": radiologyData?.customerInfo?.medexUID,
        "prismUHID": radiologyData?.customerInfo?.medexUIDappUserDisplayId,
        "reportDescription": "",
        "reportType":radiologyData?.serviceType == "AHLL_CARDIOLOGY_CONSULTATION" ? "CARDIOLOGY_REPORT" : "RADIOLOGY_REPORT",
        "additionalParams":{
            "visitDisplayId": ""
        },
        "customerInfo": {
            "fullName": radiologyData?.customerInfo?.fullName,
            "mobileNumber": radiologyData?.customerInfo?.phone,
        },
        "providerInfo": {
            "doctorName": radiologyData?.conductedInfo?.conductedByName
        },
        "reportUrl":result.data.data.blobUrl,
        "reportData": {
            "test": radiologyData?.testName
        },
        "sourceInfo": {
            "sourceName": "",
        }
    }
      await ahllCustomerReports.createReports(createReportObj);
    
      console.log(createReportObj,"createReportObj")
    
    
    // }

    const iframe = document.createElement("iframe");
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
        console.log("reloading....");
        location.reload();
      });
      console.log("opening print");
      iframe.contentWindow.print();

    });

    iframe.addEventListener("error", () => {
      document.body.removeChild(iframe);
      console.error("Failed to load the print template.");
      console.log("Failed to load the print template. Please try again.");
    });
    
  };

  const saveAndPrintHandler = async () => {
    await postDiagnosisData();
    printAll();
  };

  const selectingDoctor = (e: any) => {
    console.log(e.target.value, "selected Doctor");
  };

  const signOffUpdate = async () => {
    console.log("hello");
    let body: any = {};

    body = {
      diagnosisId: radiologyData?.diagnosisId,
      facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      status: "Completed",

      verifiedInfo: {
        verifiedBy: loggedInUser?.email,
        verifiedId: loggedInUser?.resourceId,
        verifiedAt: moment().unix(),
      },
      templateInfo: radiologyData?.templateInfo,
      conductedInfo: radiologyData?.conductedInfo,
      revertLog: radiologyData?.revertLog,

    };

    console.log(body, "bodyyy");
    const updateStatus = await radiologyService.updateDiagnosisItems(body);
    console.log(updateStatus, `postDatapostData`);

    console.log(body, "body of api");
    location.reload();
    // if(radiologyData?.templateInfo?.templateName){
    //   SignoffPrint();
    // }

  
  };
  const signOffPrintUpdate = async () => {
    
    console.log("hello");
    let body: any = {};

    body = {
      diagnosisId: radiologyData?.diagnosisId,
      facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      status: "Completed",

      
      verifiedInfo: {
        verifiedBy: loggedInUser?.email,
        verifiedId: loggedInUser?.resourceId,
        verifiedAt: moment().unix(),
      },
      templateInfo: radiologyData?.templateInfo,
      conductedInfo: radiologyData?.conductedInfo,
      revertLog: radiologyData?.revertLog,
      handedOver: true
    };

    console.log(body, "bodyyy");
    const updateStatus = await radiologyService.updateDiagnosisItems(body);
    console.log(updateStatus, `postDatapostData`);

    console.log(body, "body of api");
    // location.reload();
    // if(radiologyData?.templateInfo?.templateName){
      SignoffPrint();
    // }

  
  };


  const amendment = async () => {
    console.log("hello");
    let revertInfo = radiologyData?.revertLog ? radiologyData?.revertLog : [];
  console.log("hello",revertInfo);

  const revertLogSchema = {
    revertedBy: loggedInUser?.resourceId,
  revertedAt: moment().unix(),
  revertRemarks: rejectReason,
  conductedInfo: radiologyData?.conductedInfo,
  templateInfo: radiologyData?.templateInfo,
  revertType:"Amendment"
  }
  revertInfo?.push(revertLogSchema);

    let body: any = {};

    body = {
      diagnosisId: radiologyData?.diagnosisId,
      facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      status: "in_progress",
      templateInfo: radiologyData?.templateInfo,
      conductedInfo: radiologyData?.conductedInfo,
      revertLog: revertInfo,
      handedOver:false
    };

    console.log(body, "bodyyy");
    const updateStatus = await radiologyService.updateDiagnosisItems(body);
    console.log(updateStatus, `postDatapostData`);

    console.log(body, "body of api");
    setOpenCommentBox(false);
    location.reload();
  };
  const addendum = async () => {
    console.log("hello");
    let revertInfo = radiologyData?.revertLog ? radiologyData?.revertLog : [];
  console.log("hello",revertInfo);

  const revertLogSchema = {
    revertedBy: loggedInUser?.resourceId,
  revertedAt: moment().unix(),
  revertRemarks: rejectReason,
  conductedInfo: radiologyData?.conductedInfo,
  templateInfo: radiologyData?.templateInfo,
  revertType:"Addendum"
  }
  revertInfo?.push(revertLogSchema);

    let body: any = {};

    body = {
      diagnosisId: radiologyData?.diagnosisId,
      facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      status: "in_progress",
      // templateInfo: radiologyData?.templateInfo,
      conductedInfo: radiologyData?.conductedInfo,
      revertLog: revertInfo,
      handedOver:false
    };

    console.log(body, "bodyyy");
    const updateStatus = await radiologyService.updateDiagnosisItems(body);
    console.log(updateStatus, `postDatapostData`);

    console.log(body, "body of api");
    setOpenCommentBox(false);
    location.reload();
  };

  


  const routeToReports = (diagnosisId: any) => {
    router.query.diagnosisId = diagnosisId;
    router.push(`./reports?diagnosisId=${diagnosisId}`);
  };
  const routeToTests = (diagnosisId: any) => {
    router.query.diagnosisId = diagnosisId;
    router.push(`./cardiology?diagnosisId=${diagnosisId}`);
  };

  const reportStatusHandler = (event) => {
    if (event.target.value === "completed") {
      setIsComplete(!isComplete);
      setIsValidated(!isValidated);
      changeStatus("Completed");
      // apiBody.status = "Completed"
      // setApiBody(apiBody)
    } else if (event.target.value === "validate") {
      changeStatus("Validated");
      setIsValidated(!isValidated);
      // apiBody.status = "Validated"
      // setApiBody(apiBody)
    }

    // showStatus()
  };
  const checkLastObj = () => {
    const lastObject =
      radiologyData?.revertLog?.[radiologyData?.revertLog?.length - 1];
    console.log(lastObject, "lastObject");
    // Check if the revertType field has the desired values
    if (lastObject && lastObject.revertType === "Addendum") {
      console.log("The last object's revertType has addendum");
      setLastObjAddendum(lastObject);
    } else {
      console.log("The last object's revertType does not have addendum");
      setLastObjAddendum({});
    }
  };
  return (
    <>
    <div>
      <div>
        <div className="flex justify-between">
          <div className="flex mb-4 ">
            <div className=" flex px-4">
              {/* {radiologyData?.status == "Completed" ? null : ( */}
                <div>
                  {radiologyData?.status !== "Completed" ?
                  oneHubUserPreferences?.preferenceInfo.cardiologyActions.config.isCardiologySaveEnable ?
                  <button
                  disabled={radiologyData?.status === "cancelled"}
                  onClick={() => {
                    postDiagnosisData({ isReloadRequired: true });
                  }}
                  className="bg-transparent hover:bg-blue-500 text-blue-700 font-semibold hover:text-white py-1 px-4 border border-blue-500 hover:border-transparent rounded"
                >
                  Save
                </button>
                :null
                : 
                null
                }
                  

                  {(radiologyData?.templateInfo?.templateId  && radiologyData?.status !== "Completed") ? (
                    oneHubUserPreferences?.preferenceInfo.cardiologyActions.config.isCardiologySaveAndPrintEnable ?
                    <button
                      disabled={radiologyData?.status === "cancelled"}
                      onClick={saveAndPrintHandler}
                      className="bg-transparent ml-4 hover:bg-blue-500 text-blue-700 font-semibold hover:text-white py-1 px-4 border border-blue-500 hover:border-transparent rounded"
                    >
                      Save & Print
                    </button> :null
                  ) : null}
                </div>
              {/* )} */}

              {radiologyData?.status == "Completed" ? (
                <div>
                  {oneHubUserPreferences?.preferenceInfo.cardiologyActions.config.isCardiologyRevertSignOffEnable ?
                  <button
                    disabled={radiologyData?.status === "cancelled"}
                    className="bg-transparent ml-4 hover:bg-blue-500 text-blue-700 font-semibold hover:text-white py-1 px-4 border border-blue-500 hover:border-transparent rounded"
                    onClick={()=> setOpenCommentBox(true)} 
                  >
                    Revert Sign Off
                  </button>
                  :null}
                </div>
              ) : null}

              {radiologyData?.status == "Complete" ? (
                <div>
                  {radiologyData?.templateInfo?.templateName ?
                  oneHubUserPreferences?.preferenceInfo.cardiologyActions.config.isCardiologySignOffAndPrintEnable ?
                  <button
                  disabled={radiologyData?.status === "cancelled"}
                  className="bg-transparent ml-4 hover:bg-blue-500 text-blue-700 font-semibold hover:text-white py-1 px-4 border border-blue-500 hover:border-transparent rounded"
                  onClick={() => signOffPrintUpdate()}
                >
                  Sign Off & Print
                </button>
                :null
                :
                <h2
                className="bg-transparent ml-4 hover:bg-red-500 text-red-700  hover:text-white py-1 px-4 border border-red-500 hover:border-transparent rounded"
                // onClick={() => signOffUpdate()}
                  disabled={true}
                >
                  Please select a Template before signing off
                </h2>
                }
          
                </div>
              ) : null}

                    {radiologyData?.status == "Complete" ? (
                <div>
                  {radiologyData?.templateInfo?.templateName ?
                  oneHubUserPreferences?.preferenceInfo.cardiologyActions.config.isCardiologySignOffEnable ?
                  <button
                  disabled={radiologyData?.status === "cancelled"}
                  className="bg-transparent ml-4 hover:bg-blue-500 text-blue-700 font-semibold hover:text-white py-1 px-4 border border-blue-500 hover:border-transparent rounded"
                  onClick={() => signOffUpdate()}
                >
                  Sign Off
                </button>
                :null
                :
             null
                }
          
                </div>
              ) : null}

            </div>
            
            


            <div
              className="mt-2 flex ml-2"
              onClick={() => routeToReports(radiologyData?.diagnosisId)}
            >
              <a className="text-blue-500 cursor-pointer ">Manage Cardiology Reports</a>
            </div>

            <p className=" mt-2 px-3">|</p>

            <div
              className="mt-2 flex "
              onClick={() => routeToTests(radiologyData?.diagnosisId)}
            >
              <a className="text-blue-500 cursor-pointer ">Report Details</a>
            </div>
          </div>

          <div className="mr-6 mb-4">
            {/* <select
              name=""
              id=""
              className="z-10 cursor-pointer  bg-white divide-y divide-gray-100 rounded-lg shadow w-44 dark:bg-gray-700"
            >
              <option value="" hidden>
                Select
              </option>
              <option value="">1</option>
              <option value="">2</option>
              <option value="">3</option>
            </select> */}
          </div>
        </div>
      </div>
    </div>
      <RemarksModel
      open={openCommentBox}
      setOpen={setOpenCommentBox}
      setRejectReason={setRejectReason}
      // revertSignOffUpdate={revertSignOffUpdate}
      amendment={amendment}
      addendum={addendum}
      // rejectDiscount={rejectDiscount}
    />
    </>
  );
}

export default DoctorActionCenter;
