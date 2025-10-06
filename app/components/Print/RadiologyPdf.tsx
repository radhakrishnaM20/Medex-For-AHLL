import { useRouter } from "next/router";
import { useEffect } from "react";
import {
  formatDateIST,
  formatAgeByDOB,
  formatAge,
} from "../../utilities/commons";
import { OrderType } from "../../models/MedexOrder";
import router from "next/router";

const RadiologyPdf = ({
  radiologyData,
  headerPref,
  footerContentPref,
  getEmrResourceInfoFromEMR,
  getEmrDoctorInfoFromEMR,
}: any) => {
  const { status }: any = useRouter().query;

  useEffect(() => {
    const dataElements = document.querySelectorAll(".scroll-to-top");
    dataElements.forEach((element) => {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, []);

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

  const PrintFun = () => {
    if (router?.query?.authToken) {
      window.print();
    }
  };
  
  useEffect(() => {
    const fetchData = async () => {
      await Promise.all([
        // HeaderFun(),
        // FooterFun(),
        // OrderDataFun(),
        // InvoicePdfData(),
        // CreditNoteData(),
      ]);
      setTimeout(PrintFun, 2000);
    };
    if (radiologyData && typeof window !== "undefined") {
      fetchData();
    }
  }, [router?.query?.authToken])

  return (
    <>
      <style jsx>
        {`
          .print-scroll {
            height: 100vh; /* Full viewport height */
            overflow-y: scroll; /* Enable vertical scrolling */
          }
          @page {
            size: A4 portrait;
            margin: 2mm 8mm;
          }
          .page-footer {
            position: fixed;
            height: 100px;
            bottom: 0;
            width: 100%;
          }
          .page-header {
            position: fixed;
            height: 240px;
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
          .tiptap-content table[data-align="center"] {
            margin-left: auto;
            margin-right: auto;
          }

          .tiptap-content table[data-align="right"] {
            margin-left: auto;
            margin-right: 0;
          }

          .tiptap-content table[data-align="left"] {
            margin-left: 0;
            margin-right: auto;
          }
        `}
      </style>
      <div
        className="scroll-to-top;"
        style={{ height: "100vh", overflowY: "auto" }}
      >
        <div id="data">
          <div className="flex flex-col bg-onPrimary">
            <div
              className="radioheader1 w-full"
              style={{ paddingBottom: "4px" }}
            >
              <div
                style={{ height: "230px" }}
                className="flex print:h-[230px] pt-2 items-start gap-2 w-[100%] flex-wrap"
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
                          radiologyData?.customerInfo?.fullName || "--",
                        ],
                        [
                          "Age/ Gender",
                          (() => {
                            let age: any = "--";
                            if (
                              radiologyData?.customerInfo?.appUserInfo?.dob
                            ) {
                              age = formatAgeByDOB(
                                radiologyData.customerInfo.appUserInfo.dob
                              );
                            } else if (
                              radiologyData?.customerInfo?.dobInEpoch
                            ) {
                              age = formatAge(
                                radiologyData.customerInfo.appUserInfo.ageDay,
                                radiologyData.customerInfo.appUserInfo
                                  .ageMonth,
                                radiologyData.customerInfo.appUserInfo.ageYear
                              );
                            }
                            const gender =
                              radiologyData?.customerInfo?.appUserInfo
                                ?.gender ||
                              radiologyData?.customerInfo?.gender ||
                              "--";
                            return `${age} / ${gender}`;
                          })(),
                        ],
                        [
                          "UHID",
                          radiologyData?.customerInfo?.appUserDisplayId ||
                            "--",
                        ],
                        [
                          "OP Visit No.",
                          radiologyData?.orderInfo?.visitDisplayId || "--",
                        ],
                        [
                          "Printed On",
                          radiologyData?.reportNotes?.length
                            ? formatDateIST(
                                radiologyData.reportNotes[
                                  radiologyData.reportNotes.length - 1
                                ].updatedAt
                              )
                            : "--",
                        ],
                        [
                          "Bill No",
                          radiologyData?.orderInfo?.orderBillId
                            ? radiologyData?.orderInfo?.orderBillId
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
                          radiologyData?.prescribedInfo?.doctorName || "--",
                        ],
                        ["Department", "Radiology"],
                        [
                          "Qualification",
                          getEmrResourceInfoFromEMR?.qualification || "--",
                        ],
                        [
                          "Referred By",
                          radiologyData?.referralInfo?.referralName || "--",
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
                      {radiologyData?.orderInfo?.orderType ===
                      OrderType?.CORPORATE_AGREEMENT ? (
                        <div className="flex w-full text-sm items-center">
                          <div className="w-5/12 text-sm text-left font-semibold">
                            Employer Id
                          </div>
                          <div className="w-1/12 text-sm text-left">:</div>
                          <div className="w-6/12 text-sm text-left break-words -ml-4">
                            {radiologyData?.employerInfo?.employeeId || "--"}
                          </div>
                        </div>
                      ) : (
                        <div className="flex w-full text-sm items-center">
                          <div className="w-5/12 text-sm text-left font-semibold">
                            &nbsp;
                          </div>
                          <div className="w-1/12 text-sm text-left">&nbsp;</div>
                          <div className="w-6/12 text-sm text-left break-words -ml-4">
                            &nbsp;
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div
                  style={{ height: "16px" }}
                  className="department-title text-center w-full max-h-[16px]"
                >
                  <div className="border border-black"></div>
                  {radiologyData?.serviceType ===
                  "AHLL_CARDIOLOGY_CONSULTATION" ? (
                    <h3 className="font-bold text-base m-0">
                      DEPARTMENT OF CARDIOLOGY
                    </h3>
                  ) : (
                    <h3 className="font-bold text-base m-0">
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
                          {radiologyData?.status !== "report_signed_off" ? (
                            <p id="bg-text"> Provisional Report</p>
                          ) : null}
                        </div>
                        <div className="notes p-1">
                          {radiologyData?.reportNotes?.length > 0 ? (
                            <div
                              key={
                                radiologyData.reportNotes[
                                  radiologyData.reportNotes.length - 1
                                ]?.noteId
                              }
                              className="mb-4"
                            >
                              <div
                                className="tiptap-content p-2"
                                dangerouslySetInnerHTML={{
                                  __html:
                                    radiologyData.reportNotes[
                                      radiologyData.reportNotes.length - 1
                                    ]?.notes,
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
                {radiologyData?.status !== "report_signed_off" ? (
                    <td className="signature-container">
                        <img
                          src=""
                          alt="Static Image"
                          style={{
                            height: "50px",
                            width: "100px",
                            float: "right",
                          }}
                        />
                    </td>
                  ) : 
                  <td className="signature-container">
                  {radiologyData?.conductingDoctorInfo?.signUrl ? (
                    <img
                      src={radiologyData?.conductingDoctorInfo?.signUrl}
                      alt="Dynamic Image"
                      style={{
                        height: "50px",
                        width: "100px",
                        float: "right",
                      }}
                    />
                  ) : null}
                </td>
                  }
                 
                </tr>
                <tr>
                  <td className="text-right">
                    <div>
                      {radiologyData?.conductingDoctorInfo?.conductedByName ||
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
                    <div>
                      {getEmrDoctorInfoFromEMR?.specialization !== "" ||
                      getEmrDoctorInfoFromEMR?.specialization !== null ||
                      getEmrDoctorInfoFromEMR?.specialization !== undefined
                        ? getEmrDoctorInfoFromEMR?.specialization
                        : "Cardiology"}
                    </div>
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
export default RadiologyPdf;
