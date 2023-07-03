//@ts-nocheck

import { stringify } from "querystring";
import React from "react";
import { Fragment, useEffect, useState } from "react";
import TemplatesModal from "./TemplatesModal";
import * as Handlebars from "handlebars";
import { dobInEpochToAge } from "../../utilities/commons";
import { dateNew } from "../Billing/ReUsableFunctions";
import moment from "moment";

import radiologyService from "../../services/radiology.service";
import blobService from "../../services/blob.service";
import ahllCustomerReports from "../../services/reports.service";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";

function ReportsInfo({
  radiologyData,
  templatesList,
  apiBody,
  setApiBody,
}: any) {
  const [loading, setLoading] = useState(false);
  const [templateModal, setTemplateModal] = useState(false);
  const [templateInfo, setTemplateInfo] = useState("");
  const [blobUrl, setBlobUrl] = useState({});
  const [consentFormBloburl, setConsentFormBloburl] = useState("");
  const [logo, setLogo] = useState("");
  const [lastObjAddendum, setLastObjAddendum] = useState({});
  const [sentTosignOffDetails, setSentTosignOffDetails] = useState({});
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );
  let getScopes: any = [];

  getScopes = useAppSelector((state: any) => state?.preferences);


  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences]);

  useEffect(() => {
    checkLastObj();
  }, [radiologyData]);


  const getAhllAppScopes = async () => {
    console.log(userPreferences, "userPreferences in card");

    if (userPreferences?.length > 0) {
      let Logo = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.PRINT_LOGOS
      );
      setLogo(Logo);
    }
  };

  const printAll = async () => {
    if (radiologyData?.status == "Completed") {
      let body: any = {};

      body = {
        diagnosisId: radiologyData?.diagnosisId,
        facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        status: "Completed",
        conductedInfo: radiologyData?.conductedInfo,
        verifiedInfo: {
          verifiedBy: loggedInUser?.email,
          verifiedId: loggedInUser?.resourceId,
          verifiedAt: moment().unix(),
        },
        templateInfo: radiologyData?.templateInfo,
        revertLog: radiologyData?.revertLog,
        handedOver: true,
      };

      console.log(body, "bodyyy");
      const updateStatus = await radiologyService.updateDiagnosisItems(body);
      console.log(updateStatus, `postDatapostData`);
    }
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
    
    <div class="center ; p1">
  
  ${
    radiologyData?.status !== "Completed"
      ? `<h2>Provisional Report</h2>`
      : `<h2>Report</h2>`
  }

    <hr>
    ${
      radiologyData?.serviceType == "AHLL_CARDIOLOGY_CONSULTATION"
        ? `<h3>DEPARTMENT OF CARDIOLOGY</h3>`
        : `<h3>DEPARTMENT OF RADIOLOGY</h3>`
    }
   
    <hr>
    <h4>{{testName}}</h4>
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
    ${
      radiologyData?.status !== "Completed"
        ? `<p id="bg-text">Provisional Report</p>`
        : ""
    }
   
  <br>
 
	</div>

  ${
    lastObjAddendum?.revertType
      ? `  <hr> ${lastObjAddendum?.templateInfo?.templateContent}   <hr>`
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
    <div class="p1">  <p class="right">{{consultDoctor}}</p></div>
    </footer>
    <div>
    <img  src="{{footerLogo}}" alt="Left Logo" width=100%/>
    </div>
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
                            <div class="p1">
                ${radiologyData?.status !== "Completed" ? `
                <h2>Provisional Report</h2>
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
                                  <div class="p1">  <p class="right">${radiologyData?.conductedInfo?.conductedByName}</p></div>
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
    </html>`


    console.log("apireportsdata1111", radiologyData);
    let data: any = {
      patientName: radiologyData?.customerInfo?.fullName,
      age: dobInEpochToAge(dateNew(radiologyData?.customerInfo?.dobInEpoch)),
      uhid: radiologyData?.customerInfo?.appUserDisplayId,
      visitId: radiologyData?.orderInfo?.orderDisplayId,
      reportedOn: "",
      printedOn: moment(new Date()).unix(),
      consultDoctor: radiologyData?.conductedInfo?.conductedByName,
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
    // let finalTemplate = finalHeader + finalBody + finalFooter;
    let finalTemplate = html;

    console.log(finalTemplate, "report template11111");

    //saving the template details in blob
    if (radiologyData?.status == "Completed") {
      const uploadReport = await blobService.uploadDocStringToBlob(
        finalTemplate
      );

      console.log("uploadReport", uploadReport);
      const result = JSON.parse(JSON.stringify(uploadReport));
      setBlobUrl(result.data.data.blobUrl);
      console.log(result.data.data.blobUrl, "result.data.data.blobUrl");
      setConsentFormBloburl(result.data.data.blobUrl);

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
          doctorName: radiologyData?.conductedInfo?.conductedByName,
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

      console.log(createReportObj, "createReportObj");
    }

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

  const editPreview = () => {
    console.log(apiBody, `EditEditEdit`);
    setTemplateModal(true);
    setLoading(true);
    setTemplateInfo(apiBody?.templateInfo?.templateContent);
    setLoading(false);
  };

  const signoffSentByDetails = () => {
    if (radiologyData?.changeLog?.length > 0) {
      let sentDetails = radiologyData?.changeLog?.filter(
        (details: any) => details?.status === "Complete"
      );
      console.log(sentDetails?.[sentDetails?.length - 1], "sentDetails");
      setSentTosignOffDetails(sentDetails?.[sentDetails?.length - 1]);
      // setFootersLogo(footerLogo);
    }
  };

  useEffect(() => {
    signoffSentByDetails();
  }, [radiologyData]);

  console.log(radiologyData, "radiology data");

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
    <div>
      <div className="pt-4">
        <h1 className="font-bold px-4 py-3 text-left text-xs text-red-900  tracking-wider">
          ! Sent to sign off by{" "}
          <span className="font-bold text-black underline ">
            {sentTosignOffDetails?.emailId}
          </span>{" "}
          at{" "}
          {moment
            .unix(sentTosignOffDetails?.updatedAt)
            .format(" MMM Do, YYYY, h:mm A")}
        </h1>
      </div>
      <div className="pt-4">
        <h1 className="font-bold px-6 py-3 text-left text-xs text-black uppercase tracking-wider">
          Reports Info:
        </h1>
        <div className="-my-2 sm:-mx-6 lg:-mx-8 pb-12">
          <div className="py-2 align-middle sm:px-6 lg:px-8">
            <div className="overflow-x-auto max-h-[42rem] border-b border-gray-200 sm:rounded-lg shadow-lg">
              <table className="w-full p-2 m-1 divide-gray-200">
                <thead className="w-full bg-gray-100">
                  <tr className="">
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                    >
                      S.No
                    </th>

                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                    >
                      Test Name
                    </th>
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                    >
                      Status
                    </th>
                    {radiologyData?.status == "Completed" &&
                    radiologyData?.handedOver ? (
                      <th
                        scope="col"
                        className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                      >
                        Report Status
                      </th>
                    ) : null}

                    {radiologyData?.status == "Completed" ? (
                      <th
                        scope="col"
                        className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                      >
                        View
                      </th>
                    ) : (
                      <th
                        scope="col"
                        className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                      >
                        Test Result
                      </th>
                    )}

                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                    >
                      Print
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-onPrimary divide-y divide-gray-200">
                  <tr>
                    <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      1
                    </td>

                    <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {radiologyData?.testName}
                    </td>
                    <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {radiologyData?.status}
                    </td>
                    {radiologyData?.handedOver ? (
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <h2 className="text-green-700 font-semibold">
                          Handed Over
                        </h2>
                      </td>
                    ) : null}

                    {radiologyData?.templateInfo?.templateName ? (
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-blue-500">
                        {radiologyData?.status == "Completed" ? (
                          <button
                            onClick={editPreview}
                            disabled={radiologyData?.status === "cancelled"}
                          >
                            View
                          </button>
                        ) : (
                          <button
                            onClick={editPreview}
                            disabled={radiologyData?.status === "cancelled"}
                          >
                            Edit
                          </button>
                        )}
                      </td>
                    ) : (
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        Template not selected
                      </td>
                    )}

                    {radiologyData?.templateInfo?.templateName ? (
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-blue-500">
                        <a
                          target="_blank"
                          onClick={printAll}
                          disabled={radiologyData?.status === "cancelled"}
                        >
                          Print
                        </a>
                      </td>
                    ) : (
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        Template not selected
                      </td>
                    )}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <TemplatesModal
        radiologyData={radiologyData}
        open={templateModal}
        setOpen={setTemplateModal}
        templateInfo={templateInfo}
        apiBody={apiBody}
        setApiBody={setApiBody}
        loading={loading}
      ></TemplatesModal>
    </div>
  );
}

export default ReportsInfo;
