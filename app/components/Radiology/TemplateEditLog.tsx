//@ts-nocheck

import React from "react";
import { Fragment, useEffect, useState } from "react";
import AlertMesseages from "../Billing/AlertMesseages";
import TemplatesModal from "./TemplatesModal";
import ordersService from "../../services/orders.service";
import { useAppSelector } from "../../redux/hooks";
import Loader from "../Billing/Loader";
import { nanoid } from "nanoid";
import { Printer } from "heroicons-react";
import { dobInEpochToAge } from "../../utilities/commons";
import { dateNew } from "../Billing/ReUsableFunctions";

import blobService from "../../services/blob.service";
import { PaperClipIcon } from "@heroicons/react/outline";
import {
  MedexDiagnosisStatus,
  medexDiagnosisStatusDisplayName,
} from "../../models/MedexOrder";
import scmService from "../../services/scm.service";
import DailogBox from "../Billing/DailogBox";
import radiologyService from "../../services/radiology.service";
import { toast } from "react-toastify";
import { PREFERENCE_TYPES } from "../../constants";
import RemarksModel from "./RemarksModel";
import Notes from "./Notes";
import * as Handlebars from "handlebars";
import moment from "moment";

// import AddDocumentModal from "./addDocumentModal";

function TemplateEditLog({
  radiologyData,
  templatesList,
  apiBody,
  setApiBody,
  changeStatus,
  uploadedDocuments,
  setUploadedDocuments,
  setUploadedImage,
  uploadedImage,
  lastObjAddendum,
  setLastObjAddendum,
}: any) {
  const conductionStatus = [
    "Patient Arrived",
    "Conduction completed",
    "Scheduled for transcriptionist",
    "Report in Progress",
    "Report Completed",
    "Validated",
    "Complete",
  ];
  const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);
  const [loading, setLoading] = useState(false);
  const [logo, setLogo] = useState("");

  const [templateModal, setTemplateModal] = useState(false);
  const [templateInfo, setTemplateInfo] = useState("");

  const [showDocumentDiv, setShowDocumentDiv] = useState(false);
  const [showImageUpload, setShowImageUpload] = useState(false);

  const [imgName, setImgName] = useState("");
  const [docName, setDocName] = useState("");

  const [usedFilms, setUsedFilms] = useState("");
  const [usedFilmType, setUsedFilmType] = useState({
    id: 0,
    item_Name: "",
  });
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [open, setOpen] = useState(false);
  const [buttonHide, setButtonHide] = useState(false);
  const [quantityButtonHide, setQuantityButtonHide] = useState(false);
  const [availableQuantity, setAvailableQuantity] = useState(0);

  const [openCommentBox, setOpenCommentBox] = useState(false);
  // const [open, setOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );

  console.log(lastObjAddendum, "lastObjAddendum in test info")
  console.log("radiologyData", radiologyData)
  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences]);
  const getAhllAppScopes = async () => {
    if (userPreferences?.length > 0) {
      let preferneces = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      setOneHubUserPreferences(preferneces);
    }
    if (userPreferences?.length > 0) {
      let Logo = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.PRINT_LOGOS
      );
      setLogo(Logo);
    }
  };

  const notes = (e: any) => {
    apiBody.notes = rejectReason;
    console.log("notess", rejectReason);
    setOpenCommentBox(false);
  };

  const editPreview = (notes) => {
    setTemplateModal(true);
    setLoading(true);
    setTemplateInfo(notes);
    setLoading(false);
  };

  const printAll = (notes: any) => {
    // printArray();

    //     let header = `<!DOCTYPE html>
    //     <html>
    //     <head>
    //     <style>

    //     .grid-container {
    //       display: grid;
    //       row-gap: 2px;
    //       grid-template-columns: auto auto auto auto;
    //       padding: 2px;
    //     }

    //     .p1 {
    //       font-family: "Times New Roman", Times, serif;
    //     }


    //     .grid-item {
    //       padding: 2px;
    //       text-align: left;
    //     }
    //     .center {
    //       text-align: center;
    //     }

    //     </style>
    //     </head>
    //     <body>

    //     <img  src="{{headerLogo}}" alt="Left Logo" width=100%/>
    //     <div class="grid-container ; p1">
    //       <div class="grid-item">Patient Name</div>
    //       <div class="grid-item">:{{patientName}}</div>
    //       <div class="grid-item">Age</div>  
    //       <div class="grid-item">:{{age}}</div>
    //       <div class="grid-item">UHID</div>
    //       <div class="grid-item">:{{uhid}}</div>  
    //       <div class="grid-item">OP Visit No.</div>
    //       <div class="grid-item">: {{visitId}}</div>
    //        <div class="grid-item">Printed On</div>
    //       <div class="grid-item">: {{printedOn}}</div>
    //       <div class="grid-item">Adm/Consult Doctor</div>
    //       <div class="grid-item">:{{consultDoctor}}</div>
    //     </div>

    //     <div class="center ; p1">
    //   ${radiologyData?.status !== "Completed" ? `<h4>Provisional Report</h4>` : ""}


    //     <hr>
    //     ${radiologyData?.serviceType == "AHLL_CARDIOLOGY_CONSULTATION" ? `<h3>DEPARTMENT OF CARDIOLOGY</h3>` : `<h3>DEPARTMENT OF RADIOLOGY</h3>`}
    //     <hr>
    //     <h4>{{testName}}</h4>
    //     </div>


    //     </body>
    //     </html>
    //     `;
    //     let footer = `<!DOCTYPE html>
    //     <html>
    //     <style>
    //         .grid-container {
    //           display: grid;
    //           row-gap: 2px;
    //           grid-template-columns: auto auto auto auto;
    //           padding: 2px;
    //         }

    //         .p1 {
    //           font-family: "Times New Roman", Times, serif;
    //         }


    //         .grid-item {
    //           padding: 2px;
    //           text-align: left;
    //         }
    //         .center {
    //           text-align: center;
    //         }
    //         .left{
    //         text-align: left
    //         }
    //         .right{
    //         text-align: right;
    //         font-weight: 900;
    //         }
    //         </style>
    //     <body class="p1">
    //     <footer>
    //     <div class="grid-container ; p1"> 
    //     <p class="left">Printed On: {{printedOn}} </p>
    //     <p class="center"> ---End Of The Report--- </p>
    //     </div>
    //     <div class="p1">  <p class="right"> {{consultDoctor}} </p></div>
    //     </footer>
    //     <div>
    //     <img  src="{{footerLogo}}" alt="Left Logo" width=100%/>
    //     </div>
    //     </body>
    //     </html>
    //     `;
    //     let body = `
    //     <html>
    //     <style>
    //     #background{
    //       padding-top:10%;
    //      position:fixed;
    //      z-index:0;
    //      color: #0d745e;
    //     font-size: 100px;
    //     font-weight: 400px;
    //     display: grid;
    //     justify-content: center;
    //     align-content: center;
    //     opacity: 0.2;
    //   }

    //   // #content{
    //   //    position:absolute;
    //   //    z-index:1;
    //   // }

    //   #bg-text
    //   {
    //      color:lightgrey;
    //      font-size:100px;
    //      transform:rotate(300deg);
    //      -webkit-transform:rotate(300deg);
    //   }
    //     .p1 {
    //       font-family: "Times New Roman", Times, serif;
    //     }
    //     </style>
    //     <body> 
    //     <div id="background">
    //     ${radiologyData?.status !== "Completed" ? `<p id="bg-text">Provisional Report</p>` : ""}

    //   <br>

    // 	</div>

    //   ${lastObjAddendum?.revertType
    //         ? `  <hr> ${lastObjAddendum?.templateInfo?.templateContent}   <hr>`
    //         : ``
    //       }

    //   ${lastObjAddendum?.revertType
    //         ? `<h3>Addendum Done By: {{revertedBy}}</h3>
    //          <h3>Addendum Done At: {{revertedAt}}</h3>
    //          <hr>`
    //         : ``
    //       }

    // <br>
    //     <div class="p1">
    //     <br>
    //     ${notes?.notes}
    //     </div>
    // <hr>
    //     </body>
    //     </html>
    //     `;

    //     var reportHeader = Handlebars.compile(header);
    //     var reportFooter = Handlebars.compile(footer);
    //     var reportBody = Handlebars.compile(body);
    //     var finalHeader = reportHeader(data);
    //     var finalFooter = reportFooter(data);
    //     var finalBody = reportBody(data);
    //     let finalTemplate = finalHeader + finalBody + finalFooter;
    let html = `<!DOCTYPE html>
<html>
   <head>
      <title>Your Page Title</title>
      <style>
        @page {
            size: A4;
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
         row-gap: 8px;
         grid-template-columns: auto auto auto auto;
         padding: 2px;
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
                           <div class="grid-item">Printed On</div>
                           <div class="grid-item">: ${moment(data?.printedOn).toLocaleString().replace(" GMT+0530", "")}</div>
                           <div class="grid-item ml-2">Adm/Consult Doctor</div>
                           <div class="grid-item">:${radiologyData?.ConductedInfo?.conductedByName ? radiologyData?.ConductedInfo?.conductedByName : "--"}</div>
                        </div>

                        <div class="center ; p1">
                        ${radiologyData?.status !== "report_signed_off" ? `<h2>Provisional Report</h2>` : "Report"
      }
                         
                      
                          <hr>
                          ${radiologyData?.serviceType == "AHLL_CARDIOLOGY_CONSULTATION" ? `<h3>DEPARTMENT OF CARDIOLOGY</h3>` : `<h3>DEPARTMENT OF RADIOLOGY</h3>`}<hr><h4>${radiologyData?.testName ? radiologyData?.testName : "--"}</h4>
                          
                          </div>

                        <div>
                           <div>
                              <div id="background">
                                 ${radiologyData?.status !== "report_signed_off" ? `<p id="bg-text">Provisional Report</p>` : ""}
                                 <br>
                              </div>
                              ${lastObjAddendum?.revertType ? `<hr>${lastObjAddendum?.templateInfo?.templateContent}<hr>` : ``}
                              ${lastObjAddendum?.revertType ? `<h3>Addendum Done By: {{revertedBy}}</h3><h3>Addendum Done At: {{revertedAt}}</h3><hr>` : ``}
                              <br>
                              <div class="p1">
                                 <br>
                                 ${notes?.notes ? notes?.notes : "--"}
                              </div>
                              <div class="grid-container ; p1"> 
                              <p class="left">Printed On: ${moment(data?.printedOn).toLocaleString().replace(" GMT+0530", "")} </p>
                              <p class="center"> ---End Of The Report--- </p>
                              </div>
                              <div class="p1">  <p class="right"> ${radiologyData?.ConductedInfo?.conductedByName ? radiologyData?.ConductedInfo?.conductedByName : "--"} </p></div>
                            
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


    let finalTemplate = html;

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
      // revertedAt: lastObjAddendum?.revertedAt,
      revertedAt: moment.unix(lastObjAddendum?.revertedAt).format(" MMM Do, YYYY, h:mm A"),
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
        location.reload();
      });
      iframe.contentWindow.print();

    });

    iframe.addEventListener("error", () => {
      document.body.removeChild(iframe);
      console.error("Failed to load the print template.");
    });
  };


  const printForReports = (notes: any) => {
    printAll(notes)
  };


  function ShortenedText({ text, maxLength }) {
    const [showFullText, setShowFullText] = useState(false);

    const toggleText = () => {
      setShowFullText(!showFullText);
    };

    return (
      <div>
        {showFullText ? (
          <div dangerouslySetInnerHTML={{ __html: text }} />
        ) : (
          <div
            dangerouslySetInnerHTML={{ __html: text.slice(0, maxLength) }}
          />

        )}
      </div>
    );
  }



  console.log(radiologyData, "notes")

  return (
    <>
      <div>
        <DailogBox
          open={open}
          setOpen={setOpen}
          titleDataValue={titleDataValue}
        />
        <div>
          <AlertMesseages
            open={alertMessageStatus}
            setOpen={setAlertMessageStatus}
            message={alertMessage}
          />
        </div>
      </div>
      <div className="pt-4">
        <h1 className="font-bold px-6 py-3 text-left text-xs text-black uppercase tracking-wider">
          Templates Log
        </h1>
        <div className="-my-2 sm:-mx-6 lg:-mx-8 pb-12 ">
          <div className="py-2 align-middle sm:px-6 lg:px-8">
            <div className=" border-b border-gray-200 sm:rounded-lg shadow-lg">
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
                      Note Id
                    </th>
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                    >
                      Created By
                    </th>
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                    >
                      Updated By
                    </th>
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                    >
                      Updated At
                    </th>
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                    >
                      Updated Notes
                    </th>
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                    >
                      View/Edit
                    </th>
                    <th
                      scope="col"
                      className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                    >
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-onPrimary divide-y divide-gray-200">
                  {
                    radiologyData?.reportNotes?.map((notes: any, idx: any) => (
                      <tr key={idx}>
                        {console.log("notes", notes)}

                        <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {idx + 1}
                        </td>

                        <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {notes?.noteId}
                        </td>
                        <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {notes?.createdBy}
                        </td>
                        <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {notes?.updatedBy}
                        </td>


                        <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {notes?.updatedAt ? new Date(notes?.updatedAt * 1000).toLocaleString() : "Not Available"}
                        </td>
                        <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <div className=" p-2 w-72 h-28 border border-gray-200 overflow-y-scroll">
                            <ShortenedText text={notes?.notes} />
                          </div>
                        </td>
                        <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <div>
                            <button
                              className="px-2 bg-red"
                              onClick={() => editPreview(notes?.notes)}
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                strokeWidth="1.5"
                                stroke="currentColor"
                                class="w-6 h-6"
                              >
                                <path
                                  strokeLinecap="round"
                                  stroke-linejoin="round"
                                  d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"
                                />
                              </svg>
                            </button>

                          </div>
                        </td>
                        <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <div className="space-x-3 space-y-3">
                            <div
                              className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                              data-tip="Print Report"
                            >
                              <Printer type="submit"
                                onClick={() =>
                                  printForReports(notes)
                                }
                              ></Printer>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <div>


            </div>
          </div>
        </div>


        <TemplatesModal
          lastObjAddendum={lastObjAddendum}
          setLastObjAddendum={setLastObjAddendum}
          open={templateModal}
          setOpen={setTemplateModal}
          templateInfo={templateInfo}
          setTemplateInfo = {setTemplateInfo}
          apiBody={apiBody}
          setApiBody={setApiBody}
          loading={loading}
        ></TemplatesModal>

        <Notes
          open={openCommentBox}
          setOpen={setOpenCommentBox}
          setRejectReason={setRejectReason}
          notes={notes}
        // rejectDiscount={rejectDiscount}
        />
      </div>
    </>
  );
}

export default TemplateEditLog;
