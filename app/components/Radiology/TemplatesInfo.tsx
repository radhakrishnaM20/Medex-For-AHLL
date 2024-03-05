import React from "react";
import style from "../Billing/Billing.module.css";
import { dateNew } from "../Billing/ReUsableFunctions";
import { Fragment, useEffect, useState } from "react";
import TemplatesPreviewModal from "./TemplatesPreviewModal";
import { RadiologyStatus } from "../../models/MedexOrder";
import { dobInEpochToAge } from "../../utilities/commons";
import moment from "moment";
import { useAppSelector } from "../../redux/hooks";
import { PREFERENCE_TYPES } from "../../constants";
import Notes from "./Notes";
import ConductingDoctorModal from "./ConductingDoctorModal";
import TechnicianRemarksModal from "./TechnicianRemarksModal";
import Loader from "./Loader";
import emrService from "../../services/emr.service";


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

    // if(radiologyData?.reportNotes?.length > 0)
    // {
    //   setPrintButton(true)
    // }
  }, [userPreferences]);

  useEffect(() => {
    if (radiologyData?.reportNotes?.length > 0) {
      setPrintButton(true);
    }
  }, [radiologyData]);

  const getAhllAppScopes = async() => {
    let radiologyPreferences = userPreferences?.find(
      (AllScopes: any) =>
        AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
    );
    console.log(radiologyPreferences, `radiologyPreferencess`);
    setOneHubUserPreferences(radiologyPreferences);

    if (userPreferences?.length > 0) {
      let Logo = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.RADIOLOGY_PRINT_LOGOS
      );
      setLogo(Logo);
    }


    await emrService.getEmrResourceInfo(radiologyData?.conductingDoctorInfo?.conductedById).then((res) => {
      console.log(res?.data?.data, `ress===>1`)
     
      const ResourceInfoFromEMRSchema = res?.data?.data?.map((item:any) => ({
        qualification: item?.attributes?.qualification,
        registrationId: item?.attributes?.registrationId,
        fullName: item?.attributes?.fullName
      }));
      setEmrResourceInfoFromEMR(ResourceInfoFromEMRSchema)
    })

  };
  console.log(
    radiologyData?.reportNotes?.length > 0 || apiBody?.reportNotes?.length > 0,
    "hello"
  );
console.log("radiologyDataradiologyDataradiologyData",radiologyData)
  const printAll = () => {
    let objReportNotes = apiBody?.reportNotes;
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
             .header {
              position: fixed;
              height:100px;
              top: 0;
              }
              .footer {
                position: fixed;
                height:100px;
                bottom:0;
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
                          <div class="grid-item">:${
                            radiologyData?.customerInfo?.fullName
                          }</div>
                          <div class="grid-item">Age</div>
                          <div class="grid-item">:${dobInEpochToAge(
                            dateNew(radiologyData?.customerInfo?.dobInEpoch)
                          )}</div>
                          <div class="grid-item">UHID</div>
                          <div class="grid-item">:${
                            radiologyData?.customerInfo?.appUserDisplayId
                          }</div>
                          <div class="grid-item">OP Visit No.</div>
                          <div class="grid-item">: ${
                            radiologyData?.orderInfo?.visitDisplayId
                          }</div>
                          <div class="grid-item">Printed On</div>
                          <div class="grid-item">: ${moment(
                            radiologyData?.reportNotes?.[
                              radiologyData?.reportNotes?.length - 1
                            ]?.updatedAt * 1000
                          ).format("DD-MM-YYYY hh:mm A")}</div>
                          <div class="grid-item ml-2">Adm/Consult Doctor</div>
                          <div class="grid-item">:${
                            radiologyData?.conductingDoctorInfo?.conductedByName
                              ? radiologyData?.conductingDoctorInfo?.conductedByName
                              : "--"
                          }</div>
                          <div class="grid-item ml-2">Department</div>
                          <div class="grid-item">:${
                            radiologyData?.departmentInfo?.departmentName
                              ? radiologyData?.departmentInfo?.departmentName
                              : "--"
                          }</div>
                          <div class="grid-item ml-2">Qualification</div>
                          <div class="grid-item">:${ getEmrResourceInfoFromEMR?.[0]?.qualification ?
                             getEmrResourceInfoFromEMR?.[0]?.qualification
                              ?  getEmrResourceInfoFromEMR?.[0]?.qualification
                              : "--" : '--'}
                          </div>
                          <div class="grid-item ml-2">Registration No.</div>
                          <div class="grid-item">:${ getEmrResourceInfoFromEMR?.[0]?.registrationId ?
                             getEmrResourceInfoFromEMR?.[0]?.registrationId
                              ?  getEmrResourceInfoFromEMR?.[0]?.registrationId
                              : "--" : '--'}
                          </div>
                      </div>
                      <hr>
                      <div class="center ; p1">
                          <hr>
                          ${
                            radiologyData?.serviceType ==
                            "AHLL_CARDIOLOGY_CONSULTATION"
                              ? `<h3>DEPARTMENT OF CARDIOLOGY</h3>`
                              : `<h3>DEPARTMENT OF RADIOLOGY</h3>`
                          }
                          <hr>
                          <h4>${
                            radiologyData?.testName
                              ? radiologyData?.testName
                              : "--"
                          }</h4>
                      </div>
                      <div>
                          <div>
                              <div id="background">
                                  ${
                                    radiologyData?.status !==
                                    "report_signed_off"
                                      ? `<p id="bg-text"> Provisional Report</p>`
                                      : ""
                                  }
                              </div>
                              <div class="notes; p1">
                                  ${
                                    objReportNotes?.[objReportNotes.length - 1]
                                      ?.notes
                                      ? objReportNotes?.[
                                          objReportNotes.length - 1
                                        ]?.notes
                                      : "No Reports Available"
                                  }
                              </div>
                              <p class="center">---End Of The Report---</p>
                              <div class="p1">
                                  ${
                                    radiologyData?.conductingDoctorInfo?.signUrl
                                      ? `<img class="urlImg" src="${radiologyData?.conductingDoctorInfo?.signUrl}"/>`
                                      : ""
                                  }
                                  <p class="right">
                                  ${
                                    radiologyData?.conductingDoctorInfo
                                      ?.conductedByName
                                      ? radiologyData?.conductingDoctorInfo
                                          ?.conductedByName
                                      : "--"
                                  }
                                  <div style="text-align: right;">
                                  ${getEmrResourceInfoFromEMR?.qualification ? getEmrResourceInfoFromEMR?.qualification ? getEmrResourceInfoFromEMR?.qualification : "--" : "--"}
                              </div>
                              <div style="text-align: right;">
                              ${(radiologyData?.departmentInfo?.departmentName ? radiologyData?.departmentInfo?.departmentName : "--")}
                              </div>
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
                <div class="empty-footer">&nbsp;</div>
              </td>
               </tr>
              </tfoot>
             </table>
             ${
               logo?.preferenceInfo?.headerLogo && headerAndFooterState
                 ? `<div class="header">
              <img class="page-header" src="${logo?.preferenceInfo?.headerLogo}"/>
           </div> `
                 : ""
             }
            ${
              logo?.preferenceInfo?.footerLogo && headerAndFooterState
                ? ` <div class="footer">
            <img class="page-footer"  src="${logo?.preferenceInfo?.footerLogo}"/>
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

  // useEffect(()=>{
  //   if(apiBody?.reportNotes?.length) {
  //     printAll()
  //   }
  // },[apiBody?.reportNotes?.[0]?.notes?.[0]])
  console.log("apiBody?.reportNotes", radiologyData);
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
            <div>
              {/* {radiologyData} */}

              {oneHubUserPreferences?.preferenceInfo.radiologyActions.config
                .isRadiologyChooseTemplateEnable ? (
                radiologyData?.status ===
                  RadiologyStatus.REPORT_REVERTED_FOR_ADDENDUM ||
                (apiBody?.reportNotes?.length === 0 &&
                  radiologyData?.status === RadiologyStatus.PATIENT_ARRIVED) ? (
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
              {oneHubUserPreferences?.preferenceInfo.radiologyActions.config
                .isRadiologyPrintReportEnable ? (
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

            {oneHubUserPreferences?.preferenceInfo.radiologyActions.config
              .isRadiologyViewRemarksEnable ? (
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
  );
}

export default TemplatesInfo;
