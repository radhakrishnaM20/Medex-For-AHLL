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

  useEffect(() => {
    if (cardiologyData?.reportNotes?.length > 0) {
      setPrintButton(true);
    }
  }, [cardiologyData]);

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
  console.log(
    cardiologyData?.reportNotes?.length > 0 || apiBody?.reportNotes?.length > 0,
    "hello"
  );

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
                                 cardiologyData?.customerInfo?.fullName
                               }
                               </div>
                               <div class="grid-item">Age</div>
                               <div class="grid-item">:${dobInEpochToAge(
                                 dateNew(
                                   cardiologyData?.customerInfo?.dobInEpoch
                                 )
                               )}
                               </div>
                               <div class="grid-item">UHID</div>
                               <div class="grid-item">:${
                                 cardiologyData?.customerInfo?.appUserDisplayId
                               }
                               </div>
                               <div class="grid-item">OP Visit No.</div>
                               <div class="grid-item">: ${
                                 cardiologyData?.orderInfo?.orderDisplayId
                               }
                               </div>
                               <div class="grid-item">Printed On</div>
                               <div class="grid-item">: ${new Date(
                                 objReportNotes?.[objReportNotes.length - 1]
                                   ?.updatedAt * 1000
                               )
                                 .toLocaleString("en-US", {
                                   year: "numeric",
                                   month: "2-digit",
                                   day: "2-digit",
                                   hour: "2-digit",
                                   minute: "2-digit",
                                 })
                                 .replace(/\//g, "-")
                                 .replace(",", "")}
                               </div>
                               <div class="grid-item ml-2">Adm/Consult Doctor</div>
                               <div class="grid-item">:${
                                 cardiologyData?.conductingDoctorInfo
                                   ?.conductedByName
                                   ? cardiologyData?.conductingDoctorInfo
                                       ?.conductedByName
                                   : "--"
                               }
                               </div>
                            </div>
                            <hr>
                            <div class="center ; p1">
                               ${
                                 cardiologyData?.status !== "report_signed_off"
                                   ? `<h2>Provisional Report</h2>`
                                   : ` <h2>Report</h2>`
                               }
                               <hr>
                               ${
                                 cardiologyData?.serviceType ==
                                 "AHLL_CARDIOLOGY_CONSULTATION"
                                   ? `
                               <h3>DEPARTMENT OF CARDIOLOGY</h3>
                               `
                                   : `
                               <h3>DEPARTMENT OF CARDIOLOGY</h3>
                               `
                               }
                               <hr>
                               <h4>${
                                 cardiologyData?.testName
                                   ? cardiologyData?.testName
                                   : "--"
                               }
                               </h4>
                            </div>
                            <div>
                               <div>
                                  <div id="background">
                                     ${
                                       cardiologyData?.status !==
                                       "report_signed_off"
                                         ? `<p id="bg-text"> Provisional Report</p>`
                                         : ""
                                     }
                          
                                  </div>
                                  <div class="p1">
                                     <br>
                                     ${
                                       objReportNotes?.[
                                         objReportNotes.length - 1
                                       ]?.notes
                                         ? objReportNotes?.[
                                             objReportNotes.length - 1
                                           ]?.notes
                                         : "No Reports Available"
                                     }
                                  </div>
                                  <div class="grid-container ; p1">
                                     <p class="left">Printed On: ${new Date(
                                       objReportNotes?.[
                                         objReportNotes.length - 1
                                       ]?.updatedAt * 1000
                                     )
                                       .toLocaleString("en-US", {
                                         year: "numeric",
                                         month: "2-digit",
                                         day: "2-digit",
                                         hour: "2-digit",
                                         minute: "2-digit",
                                       })
                                       .replace(/\//g, "-")
                                       .replace(",", "")} 
                                     </p>
                                     <br/>
                                     <p class="center"> ---End Of The Report--- </p>
                                  </div>
                                  <div class="p1">
                                     <p class="right"> ${
                                       cardiologyData?.conductingDoctorInfo
                                         ?.conductedByName
                                         ? cardiologyData?.conductingDoctorInfo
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
          <div class="footer">
             <img class="page-footer" src="${
               logo?.preferenceInfo?.footerLogo
             }" alt="Footer Logo" width="100%"/>
          </div>
          </div>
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

  // useEffect(()=>{
  //   if(apiBody?.reportNotes?.length) {
  //     printAll()
  //   }
  // },[apiBody?.reportNotes?.[0]?.notes?.[0]])
  console.log("apiBody?.reportNotes", cardiologyData);
  return (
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
          </div>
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
  );
}

export default TemplatesInfo;
