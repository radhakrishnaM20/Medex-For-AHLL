import { useRouter } from "next/router";
import React, { useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import {
  formatAgeByDOB,
  formatAge,
  formatDateIST,
} from "../../utilities/commons";
import { OrderType } from "../../models/MedexOrder";

const CardiologyPdf = ({
  cardiologyData,
  headerPref,
  footerContentPref,
  getEmrResourceInfoFromEMR,
  getEmrDoctorInfoFromEMR,
}: any) => {
  const { status }: any = useRouter().query;

  const beforePrint = () => {
    const printContentsElement = document.getElementById("data");
    if (printContentsElement) {
      let printContents: any = printContentsElement.innerHTML;
      document.body.innerHTML = printContents;
      printContentsElement.classList.add("print-scroll");
    }
  };

  window.onbeforeprint = beforePrint;

  function afterPrint() {
    const printContentsElement = document.getElementById("data");
    if (printContentsElement) {
      printContentsElement.classList.remove("print-scroll");
    }
  }

  window.onafterprint = afterPrint;

  return (
    <>
      <style global jsx>
        {`
          .print-scroll {
            height: 100vh; /* Full viewport height */
            overflow-y: scroll; /* Enable vertical scrolling */
          }
          @page {
            size: A4 portrait;
            margin: 5mm 5mm 5mm 5mm;
          }
          body {
            margin: 5mm 5mm 5mm 5mm;
          }
          .page-footer {
            position: fixed;
            height: 100px;
            bottom: 0;
            width: 100%;
          }
          .page-header {
            position: fixed;
            height: 230px;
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
          .notes {
            padding-top: 20px;
          }
          .footer {
            bottom: 0;
          }
          .urlImg {
            height: 70px;
            width: 90px;
            padding-left: 42rem;
          }
          .right {
            text-align: right;
            font-weight: 900;
          }
          #background {
            position: fixed;
            z-index: 0;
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
          #bg-text {
            color: lightgrey;
            font-size: 100px;
            transform: rotate(300deg);
            -webkit-transform: rotate(300deg);
          }
          .empty-footer {
            height: 100px;
          }
          .empty-header {
            height: 260px;
          }
          .value-padding {
            padding-left: 4px; /* Adjust the value as needed */
          }
          .signature-container {
            text-align: right;
          }
          .grid-container {
            display: grid;
            row-gap: 2px;
            grid-template-columns: auto auto auto auto;
            padding: 2px;
            font-family: "Times New Roman", Times, serif;
          }
          .grid-item {
            padding: 2px;
            text-align: left;
          }
          .center {
            text-align: center;
          }
          .tiptap-content {
            min-height: 170px; /* minimum editable height */
            padding: 1rem;
            overflow-y: scroll;
          }

          .tiptap-content table {
            border-collapse: collapse;
            width: 100%;
          }

          .tiptap-content th,
          .tiptap-content td {
            border: 1px solid #ccc;
            padding: 8px;
          }

          .tiptap-content th {
            background-color: #f7f7f7;
          }

          .tiptap-content ul {
            list-style-type: disc;
            padding-left: 1.5rem;
            margin-bottom: 0.75rem;
          }

          .tiptap-content ol {
            list-style-type: decimal;
            padding-left: 1.5rem;
            margin-bottom: 0.75rem;
          }

          .tiptap-content blockquote {
            border-left: 4px solid #ccc;
            padding-left: 1rem;
            color: #666;
            font-style: italic;
            margin: 1rem 0;
          }

          .tiptap-content a {
            color: #1677ff;
            text-decoration: underline;
          }

          .tiptap-content h1 {
            font-size: 2rem;
            font-weight: 700;
            margin: 1.2rem 0 0.8rem;
          }

          .tiptap-content h2 {
            font-size: 1.75rem;
            font-weight: 600;
            margin: 1.1rem 0 0.7rem;
          }

          .tiptap-content h3 {
            font-size: 1.5rem;
            font-weight: 600;
            margin: 1rem 0 0.6rem;
          }

          .tiptap-content h4 {
            font-size: 1.25rem;
            font-weight: 500;
            margin: 0.9rem 0 0.5rem;
          }

          .tiptap-content h5 {
            font-size: 1.1rem;
            font-weight: 500;
            margin: 0.8rem 0 0.4rem;
          }

          .tiptap-content h6 {
            font-size: 1rem;
            font-weight: 500;
            margin: 0.7rem 0 0.3rem;
            color: #444;
          }

          .tiptap-content p {
            margin-bottom: 0.75rem;
          }

          .tiptap-cotent {
  table-layout: fixed;
  width: 100%;
  border-collapse: collapse;
}

.tiptap-content th,
.tiptap-content td {
  border: 1px solid #ccc;
  padding: 8px;
  position: relative;
}

.tiptap-content .column-resize-handle {
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  width: 4px;
  background-color: #1d4ed8;
  cursor: col-resize;
  user-select: none;
}
        `}
      </style>
      <div
        className="scroll-to-top;"
        style={{ height: "100vh", overflowY: "auto" }}
      >
        <div id="data">
          <div className="flex flex-col pr-4 pl-4 bg-onPrimary">
            <div
              className="radioheader1 w-full"
              style={{ paddingBottom: "4px" }}
            >
              <div
                style={{ height: "230px" }}
                className="flex print:h-[10rem] pt-2 items-start gap-2 w-[98%] flex-wrap"
              >
                {status === undefined || status === "true" ? (
                  <img
                    style={{ height: "60px" }}
                    className="w-full print:w-[49rem]"
                    src={headerPref}
                  />
                ) : (
                  <div style={{ height: "60px" }}></div>
                )}
                {/* Single Card Container */}
                <div
                  style={{ height: "150px" }}
                  className="border border-gray-300 rounded p-2 w-full max-h-[175px]"
                >
                  <div className="w-full flex justify-between">
                    {/* Left Column */}
                    <div className="w-1/2 space-y-1">
                      {[
                        [
                          "Patient Name",
                          cardiologyData?.customerInfo?.fullName || "--",
                        ],
                        [
                          "Age/ Gender",
                          (() => {
                            let age: any = "--";
                            if (
                              cardiologyData?.customerInfo?.appUserInfo?.dob
                            ) {
                              age = formatAgeByDOB(
                                cardiologyData.customerInfo.appUserInfo.dob
                              );
                            } else if (
                              cardiologyData?.customerInfo?.dobInEpoch
                            ) {
                              age = formatAge(
                                cardiologyData.customerInfo.appUserInfo.ageDay,
                                cardiologyData.customerInfo.appUserInfo
                                  .ageMonth,
                                cardiologyData.customerInfo.appUserInfo.ageYear
                              );
                            }
                            const gender =
                              cardiologyData?.customerInfo?.appUserInfo
                                ?.gender ||
                              cardiologyData?.customerInfo?.gender ||
                              "--";
                            return `${age} / ${gender}`;
                          })(),
                        ],
                        [
                          "UHID",
                          cardiologyData?.customerInfo?.appUserDisplayId ||
                            "--",
                        ],
                        [
                          "OP Visit No.",
                          cardiologyData?.orderInfo?.visitDisplayId || "--",
                        ],
                        [
                          "Printed On",
                          cardiologyData?.reportNotes?.length
                            ? formatDateIST(
                                cardiologyData.reportNotes[
                                  cardiologyData.reportNotes.length - 1
                                ].updatedAt
                              )
                            : "--",
                        ],
                      ].map(([label, value]) => (
                        <div key={label} className="flex w-full items-center">
                          <div className="w-4/12 text-sm text-left font-semibold">
                            {label}
                          </div>
                          <div className="w-1/12 text-sm text-left -ml-4">
                            :
                          </div>
                          <div className="w-7/12 text-sm text-left break-words -ml-4">
                            {value}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Right Column */}
                    <div className="w-1/2 space-y-1">
                      {[
                        [
                          "Advised/Pres Doctor",
                          cardiologyData?.prescribedInfo?.doctorName || "--",
                        ],
                        ["Department", "Cardiology"],
                        [
                          "Qualification",
                          getEmrResourceInfoFromEMR?.qualification || "--",
                        ],
                        [
                          "Referred By",
                          cardiologyData?.referralInfo?.referralName || "--",
                        ],
                        [
                          "Registration No.",
                          getEmrResourceInfoFromEMR?.registrationId || "--",
                        ],
                      ].map(([label, value]) => (
                        <div key={label} className="flex w-full items-center">
                          <div className="w-5/12 text-sm text-left font-semibold">
                            {label}
                          </div>
                          <div className="w-1/12 text-sm text-left">:</div>
                          <div className="w-6/12 text-sm text-left break-words -ml-4">
                            {value}
                          </div>
                        </div>
                      ))}

                      {/* Employer Id if corporate */}
                      {cardiologyData?.orderInfo?.orderType ===
                        OrderType?.CORPORATE_AGREEMENT && (
                        <div className="flex w-full text-sm items-center">
                          <div className="w-5/12 text-sm text-left font-semibold">
                            Employer Id
                          </div>
                          <div className="w-1/12 text-sm text-left">:</div>
                          <div className="w-6/12 text-sm text-left break-words -ml-4">
                            {cardiologyData?.employerInfo?.employeeId || "--"}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div
                  style={{ height: "18px" }}
                  className="department-title text-center w-full max-h-[18px]"
                >
                  <div className="border border-black"></div>
                  {cardiologyData?.serviceType ===
                  "AHLL_CARDIOLOGY_CONSULTATION" ? (
                    <h3 className="font-bold text-base">
                      DEPARTMENT OF CARDIOLOGY
                    </h3>
                  ) : (
                    <h3 className="font-bold text-base">
                      DEPARTMENT OF RADIOLOGY
                    </h3>
                  )}
                  <div className="border border-black"></div>
                </div>
              </div>
            </div>
            <table>
              <thead>
                <tr>
                  <td>
                    <div className="empty-header">&nbsp;</div>
                  </td>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <div className="content">
                      <div>
                        <div id="background">
                          {cardiologyData?.status !== "report_signed_off" ? (
                            <p id="bg-text"> Provisional Report</p>
                          ) : null}
                        </div>
                        <div className="notes p-1">
                          {cardiologyData?.reportNotes?.length > 0 ? (
                            <div
                              key={
                                cardiologyData.reportNotes[
                                  cardiologyData.reportNotes.length - 1
                                ]?.noteId
                              }
                              className="mb-4"
                            >
                              <div
                                className="tiptap-content"
                                dangerouslySetInnerHTML={{
                                  __html: cardiologyData.reportNotes[0].notes,
                                }}
                              />
                            </div>
                          ) : (
                            "No Reports Available"
                          )}
                        </div>
                        <p className="text-center">---End Of The Report---</p>
                      </div>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td className="signature-container">
                    {cardiologyData?.conductingDoctorInfo?.signUrl ? (
                      <img
                        src={cardiologyData?.conductingDoctorInfo?.signUrl}
                        alt="Dynamic Image"
                        style={{
                          height: "50px",
                          width: "100px",
                          float: "right",
                        }}
                      />
                    ) : null}
                  </td>
                </tr>
                <tr>
                  <td className="text-right">
                    <div>
                      {cardiologyData?.conductingDoctorInfo?.conductedByName ||
                        "--"}
                    </div>
                    <div
                      style={{ whiteSpace: "normal", wordBreak: "break-word" }}
                    >
                      {getEmrDoctorInfoFromEMR?.qualification
                        ? getEmrDoctorInfoFromEMR?.qualification
                        : "--"}
                    </div>
                    <div>
                      {getEmrDoctorInfoFromEMR?.registrationId
                        ? getEmrDoctorInfoFromEMR?.registrationId
                        : "--"}
                    </div>
                    <div>Cardiology</div>
                  </td>
                </tr>
              </tbody>
              <tfoot>
                <tr>
                  <td>
                    <div className="empty-footer">&nbsp;</div>
                  </td>
                </tr>
              </tfoot>
            </table>
            <div className="footer1">
              {status === undefined || status === "true" ? (
                <div className="border border-gray-900"></div>
              ) : null}
              <div className="flex print:max-h-[6rem] pb-2">
                {status === undefined || status === "true" ? (
                  <img className="print:w-[49rem]" src={footerContentPref} />
                ) : (
                  <div style={{ height: "60px" }}></div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CardiologyPdf;
