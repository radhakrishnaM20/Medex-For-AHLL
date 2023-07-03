//@ts-nocheck

import { stringify } from "querystring";
import React from "react";
import { PREFERENCE_TYPES } from "../../constants";
import { Fragment, useEffect, useState } from "react";
import TemplatesModal from "./TemplatesModal";
import * as Handlebars from "handlebars";
import { dobInEpochToAge } from "../../utilities/commons";
import { dateNew } from "../Billing/ReUsableFunctions";
import moment from "moment";
import RevertTemplatesModal from "./RevertTemplatesModal";
import { useAppSelector } from "../../redux/hooks";

function RevertLog({ radiologyData, templatesList, apiBody, setApiBody }: any) {
  const [loading, setLoading] = useState(false);
  const [templateModal, setTemplateModal] = useState(false);
  const [logo, setLogo] = useState("");
  const [templateInfo, setTemplateInfo] = useState("");
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences]);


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

  const printAll = (item: any) => {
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
    <div class="p1"  id="content">
    ${item?.templateInfo?.templateContent}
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
             padding: 5px;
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
                                  <div class="p1">
                                     ${apiBody?.templateInfo?.templateContent}
                                  </div>
                                    <div class="grid-container ; p1"> 
                                    
    <p class="left">Printed On: ${moment(data?.printedOn).toLocaleString().replace(" GMT+0530", "")} </p>
    <p class="center"> ---End Of The Report--- </p>
    </div>
    <div class="p1">  <p class="right">${ radiologyData?.conductedInfo?.conductedByName}</p></div>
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


    console.log("apireportsdata1111", item);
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

    // var finalHeader = reportHeader(data);
    // var finalFooter = reportFooter(data);

    let finalTemplate = html;

    // console.log(finalTemplate, finalFooter, "report template11111");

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

  const editPreview = (item: any) => {
    console.log(apiBody, `EditEditEdit`);
    setTemplateModal(true);
    setLoading(true);
    setTemplateInfo(item?.templateInfo?.templateContent);
    setLoading(false);
  };
  console.log(radiologyData?.revertLog, "logggg");

  console.log(radiologyData, "radiology data");
  return (
    <div>
      <div></div>
      <div className="">
        <h1 className="font-bold px-6 py-3 text-left text-xs text-black uppercase tracking-wider">
          Revert Info:
        </h1>
        <div className="-my-2 sm:-mx-6 lg:-mx-8 pb-12">
          <div className="py-2 align-middle sm:px-6 lg:px-8">
            <div className="overflow-x-auto max-h-[42rem] border-b border-gray-200 sm:rounded-lg shadow-lg">
              <table className="w-full table-auto p-2 m-1 divide-gray-200">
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
                      Template Name
                    </th>
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                    >
                      Revert Type
                    </th>
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                    >
                      Reverted At
                    </th>
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                    >
                      Revert Remarks
                    </th>

                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                    >
                      View
                    </th>
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                    >
                      Print
                    </th>
                  </tr>
                </thead>
                {radiologyData?.revertLog?.length > 0 ? (
                  <tbody className="bg-onPrimary divide-y divide-gray-200">
                    {radiologyData?.revertLog?.length &&
                      radiologyData?.revertLog?.map((item: any, idx: any) => (
                        <tr key={idx}>
                          {console.log("revert infoo", item)}
                          <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {idx + 1}
                          </td>
                          <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {item?.templateInfo?.templateName}
                          </td>
                          <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {item?.revertType}
                          </td>
                          <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500q">
                            <p className="text-sm">
                              {moment
                                .unix(item?.revertedAt)
                                .format(" MMM Do, YYYY, h:mm A")}
                               
                            </p>
                          </td>
                          <td className="break-all w-52 text-left px-6 py-4 text-sm text-gray-500">
                            <p className="">{item?.revertRemarks}</p>
                          </td>

                          {item?.templateInfo?.templateName ? (
                            <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-blue-500">
                              <button
                                onClick={() => editPreview(item)}
                                disabled={radiologyData?.status === "cancelled"}
                              >
                                View
                              </button>
                            </td>
                          ) : (
                            <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              Template not selected
                            </td>
                          )}

                          {item?.templateInfo?.templateName &&
                          item?.revertType == "Addendum" ? (
                            <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-blue-500">
                              <a
                                target="_blank"
                                // onClick={printAll}
                                onClick={() => printAll(item)}
                                disabled={radiologyData?.status === "cancelled"}
                              >
                                Print
                              </a>
                            </td>
                          ) : (
                            <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              --
                            </td>
                          )}
                        </tr>
                      ))}
                  </tbody>
                ) : (
                  <h4 className="font-bold p-8 py-3 text-left text-xs text-black uppercase tracking-wider">
                    No data Found
                  </h4>
                )}
              </table>
            </div>
          </div>
        </div>
      </div>

      <RevertTemplatesModal
        open={templateModal}
        setOpen={setTemplateModal}
        templateInfo={templateInfo}
        apiBody={apiBody}
        setApiBody={setApiBody}
        loading={loading}
      ></RevertTemplatesModal>
    </div>
  );
}

export default RevertLog;
