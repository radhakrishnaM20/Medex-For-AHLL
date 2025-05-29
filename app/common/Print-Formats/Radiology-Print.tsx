import React, { useState } from "react";
import { Button } from "antd";
import radiologyService from "../../services/radiology.service";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import jsPDF from "jspdf";
import {
  convertImageUrlToBase64,
  formatUnixToDDMMYYYYWithTime,
  getAgeFromEpoch,
  getImageSize,
  htmlToPlainText,
} from "../../utilities/commons";
import autoTable from "jspdf-autotable";
import { dateNew } from "../../components/Billing/ReUsableFunctions";
import moment from "moment";
import { convert } from "html-to-text";

const RadiologyPrint = ({
  printText,
  reportRefId,
  authToken,
  status,
  facilityId,
}: any) => {
  const [loading, setLoading] = useState<boolean>(false);

  async function getDataFromRadiology(
    reportRefId: string,
    token: string,
    status: boolean,
    facilityId: string
  ) {
    try {
      let authToken: any = token;
      if (!token) {
        authToken = localStorage.getItem("exchangeToken");
      }
      const response: any =
        await radiologyService.getRadiologyReportByReportIdwithToken(
          reportRefId,
          authToken
        );
      const radiologyData = response?.data?.data;
      const getScopes = await iamService.getPreferenceByPreferenceType(
        PREFERENCE_TYPES?.RADIOLOGY_PRINT_LOGOS,
        authToken,
        facilityId
      );
      const headerPref = getScopes?.preferenceInfo?.headerLogo
        ? getScopes?.preferenceInfo?.headerLogo
        : null;
      const footerContentPref = getScopes?.preferenceInfo?.footerLogo
        ? getScopes?.preferenceInfo?.footerLogo
        : null;
      let ResourceInfoFromEMRSchema: any = {};
      let ResourceInfoFromEMRSchema1: any = {};
      let emrResourceInfoFromEMR: any = {};
      let emrDoctorInfoFromEMR: any = {};
      if (radiologyData?.prescribedInfo?.doctorId) {
        let userResponse: any = await iamService.getSignature(
          radiologyData?.prescribedInfo?.doctorId,
          authToken
        );
        if (userResponse?.data?.resource) {
          ResourceInfoFromEMRSchema = {
            qualification: userResponse?.data?.resource?.qualification,
            registrationId: userResponse?.data?.resource?.registrationId,
            fullName: userResponse?.data?.resource?.user_metadata?.fullName,
          };
        }
        emrResourceInfoFromEMR = ResourceInfoFromEMRSchema;
      }
      if (radiologyData?.conductingDoctorInfo?.conductedById) {
        let userResponse: any = await iamService.getSignature(
          radiologyData?.conductingDoctorInfo?.conductedById,
          authToken
        );
        if (userResponse?.data?.resource) {
          ResourceInfoFromEMRSchema1 = {
            qualification: userResponse?.data?.resource?.qualification,
            registrationId: userResponse?.data?.resource?.registrationId,
            fullName: userResponse?.data?.resource?.user_metadata?.fullName,
          };
        }
        emrDoctorInfoFromEMR = ResourceInfoFromEMRSchema1;
      }
      return {
        radiologyData,
        headerPref,
        footerContentPref,
        emrResourceInfoFromEMR,
        emrDoctorInfoFromEMR,
      };
    } catch (error: any) {
      console.error("Failed to fetch radiology data error:", error);
    }
  }

  async function generatePDF(type: any, printInfo: any) {
    try {
      const {
        emrDoctorInfoFromEMR,
        emrResourceInfoFromEMR,
        footerContentPref,
        headerPref,
        radiologyData,
      } = printInfo;
      const doc: any = new jsPDF({
        orientation: type.split(" ")[1],
        unit: "mm",
        format: type.split(" ")[0].toLowerCase(),
      });
      const logoBase64 = await convertImageUrlToBase64(headerPref || "");
      // HEADER
      const { width, height } = await getImageSize(headerPref || "");
      const addHeader = () => {
        if (status) {
          const pageWidth = doc.internal.pageSize.getWidth();
          const paddingX = 8;
          const usableWidth = pageWidth - 2 * paddingX;
          // Image details
          const aspectRatio = height / width;
          const imageHeight = pageWidth * aspectRatio;
          const imageY = 2;
          // Draw logo
          if (logoBase64) {
            doc.addImage(
              logoBase64,
              "PNG",
              paddingX,
              imageY,
              usableWidth,
              imageHeight
            );
          }

          const titleY = imageY + imageHeight + 2;
          doc.setLineWidth(0.5);
          doc.line(10, titleY, pageWidth - 10, titleY);
          return titleY;
        } else {
          return 10;
        }
      };
      const footerLogo = await convertImageUrlToBase64(footerContentPref || "");
      // FOOTER
      const footerXY = await getImageSize(footerContentPref);
      const footerWidht = footerXY.width;
      const footerheight = footerXY.height;
      const aspectRatio = footerheight / footerWidht;
      const footerHeight = doc.internal.pageSize.getWidth() * aspectRatio;

      const addFooter = (footerHeight: number) => {
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const marginX = 10;

        const pageCount = doc.internal.getNumberOfPages();

        for (let i = 1; i <= pageCount; i++) {
          doc.setPage(i);
          if (i === pageCount) {
            drawDoctorInfoAboveFooter();
          }

          let imageY = pageHeight - footerHeight - 4; // where the image starts
          if (footerLogo && status) {
            // Add footer image first so text is on top (z-order)
            doc.addImage(
              footerLogo,
              "PNG",
              0,
              imageY,
              pageWidth,
              footerHeight - 4
            );
          }

          // Page Number - BOTTOM-RIGHT, just below note (or adjust as needed)
          const pageNumberY = imageY + footerHeight + 2; // closer to edge
          doc.setFontSize(type.split(" ")[0].toLowerCase() === "a5" ? 6 : 8);
          doc.setFont("helvetica", "normal");
          doc.setTextColor(0, 0, 0);
          doc.text(
            `Page ${i} of ${pageCount}`,
            pageWidth - marginX,
            pageNumberY,
            { align: "right" }
          );
        }
      };

      const drawDoctorInfoAboveFooter = () => {
        const pageHeight = doc.internal.pageSize.getHeight();
        const rightX = doc.internal.pageSize.getWidth() - 10;

        // Bottom Y position (e.g., 10 units above footer start)
        const baseY = pageHeight - (status ? 40 : 10) - 5;

        const docLines = [
          radiologyData?.conductingDoctorInfo?.conductedByName || "--",
          emrDoctorInfoFromEMR?.qualification || "--",
          emrDoctorInfoFromEMR?.registrationId || "--",
          "Radiology",
        ];

        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);

        // Draw each line from bottom up to keep above footer
        for (let i = docLines.length - 1; i >= 0; i--) {
          const line = docLines[i];
          const y = baseY - (docLines.length - 1 - i) * 6;
          doc.text(line, rightX, y, { align: "right" });
        }
      };

      const headerEndY = addHeader();

      const drawCustomerInfoTables = (headerEndY: number) => {
        const pageHeight = doc.internal.pageSize.getHeight();
        const pageWidth = doc.internal.pageSize.getWidth();
        const marginX = 10;
        const footerBuffer = status ? 40 : 10;
        const tableWidth = (pageWidth - marginX * 2) / 2;
        const startY = headerEndY + 2;

        let leftTableFinalY = startY;
        let rightTableFinalY = startY;

        const estimatedTableHeight = 60;
        if (startY + estimatedTableHeight > pageHeight - footerBuffer) {
          doc.addPage();
          addHeader();
          addFooter(footerBuffer);
        }

        const leftBodyInfo = [
          [
            "Patient Name",
            getValue(radiologyData?.customerInfo?.appUserInfo?.fullName),
          ],
          [
            "UHID/MR No",
            getValue(radiologyData?.customerInfo?.appUserDisplayId),
          ],
          [
            "Age/Gender",
            `${getAgeFromEpoch(
              dateNew(radiologyData?.customerInfo?.appUserInfo?.dobInEpoch || 0)
            )} / ${radiologyData?.customerInfo?.appUserInfo?.gender || "--"}`,
          ],
          ["Visit ID", getValue(radiologyData?.orderInfo?.visitDisplayId)],
          ["Reffered By", getValue(radiologyData?.referralInfo?.referralName)],
        ];

        const rightBodyInfo = [
          [
            "Printed On",
            moment(
              radiologyData?.reportNotes?.[
                radiologyData?.reportNotes?.length - 1
              ]?.updatedAt * 1000
            ).format("DD-MM-YYYY hh:mm A"),
          ],
          ["Department", "Radiology"],
          [
            "Advised/Pres Doctor",
            radiologyData?.prescribedInfo?.doctorName
              ? radiologyData?.prescribedInfo?.doctorName
              : "--",
          ],
          [
            "Qualification",
            emrResourceInfoFromEMR?.qualification
              ? emrResourceInfoFromEMR?.qualification
              : "--",
          ],
          [
            "Registration No.",
            emrResourceInfoFromEMR?.registrationId
              ? emrResourceInfoFromEMR?.registrationId
              : "--",
          ],
        ];

        autoTable(doc, {
          startY,
          margin: { left: marginX },
          tableWidth,
          body: leftBodyInfo,
          theme: "plain",
          styles: {
            fontSize: 8,
            lineWidth: 0.1,
            cellPadding: 1.5,
            valign: "top",
          },
          bodyStyles: {
            textColor: [0, 0, 0],
            fontStyle: "normal",
          },
          columnStyles: {
            0: { fontStyle: "bold", cellWidth: 45 },
          },
          didDrawPage: () => {
            leftTableFinalY = doc.lastAutoTable.finalY;
          },
        });

        autoTable(doc, {
          startY,
          margin: { left: marginX + tableWidth },
          tableWidth,
          body: rightBodyInfo,
          theme: "plain",
          styles: {
            fontSize: 8,
            lineWidth: 0.1,
            cellPadding: 1.5,
            valign: "top",
          },
          bodyStyles: {
            textColor: [0, 0, 0],
            fontStyle: "normal",
          },
          columnStyles: {
            0: { fontStyle: "bold", cellWidth: 45 },
          },
          didDrawPage: () => {
            rightTableFinalY = doc.lastAutoTable.finalY;
          },
        });

        const afterTableY =
          Math.max(leftTableFinalY || 0, rightTableFinalY) + 4;

        // Centered Title: "DEPARTMENT OF CLINICAL PATHOLOGY"
        const title = "DEPARTMENT OF RADIOLOGY";
        const textWidth = 51.540833333333325; // doc.getTextWidth(title) || 0;
        const centerX = pageWidth / 2;
        const adjustedX = centerX - textWidth / 2;
        const adjustedY = Number(afterTableY) + 1;
        if (!isNaN(adjustedX) && !isNaN(adjustedY)) {
          doc.setFontSize(10);
          doc.setFont("helvetica", "bold");
          doc.text(title, adjustedX, adjustedY);
          doc.setLineWidth(0.5);
          doc.line(10, adjustedY + 1, pageWidth - 10, adjustedY + 1);
        }

        return afterTableY + 6;
      };

      const getValue = (val: any) => (val ? val : "--");

      const drawReportMainContent = (startY: number) => {
        const pageHeight = doc.internal.pageSize.getHeight();
        const pageWidth = doc.internal.pageSize.getWidth();
        const centerX = pageWidth / 2;
        let currentY = startY;

        // 1. Watermark: Provisional Report (only if not signed off)
        if (radiologyData?.status !== "report_signed_off") {
          doc.setFontSize(40);
          doc.setTextColor(200);
          doc.setFont("helvetica", "bold");
          doc.text("Provisional Report", centerX, pageHeight / 2 + 10, {
            angle: 45,
            align: "center",
          });
        }

        // 2. Notes Section
        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(0, 0, 0);

        let notesText = "No Reports Available";
        if (radiologyData?.reportNotes?.length > 0) {
          const latestNote =
            radiologyData.reportNotes[radiologyData.reportNotes.length - 1];
          if (latestNote?.notes) {
            notesText = htmlToPlainText(latestNote.notes);
          }
        }

        const wrappedNotes = doc.splitTextToSize(notesText, pageWidth - 20);
        wrappedNotes.forEach((line: any) => {
          if (currentY > pageHeight - (status ? 40 : 10)) {
            doc.addPage();
            addHeader();
            const afterTablesY = drawCustomerInfoTables(headerEndY);
            if (radiologyData?.status !== "report_signed_off") {
              doc.setFontSize(40);
              doc.setTextColor(200);
              doc.setFont("helvetica", "bold");
              doc.text("Provisional Report", centerX, pageHeight / 2 + 10, {
                angle: 45,
                align: "center",
              });
            }
            currentY = afterTablesY;
          }
          doc.setFontSize(10);
          doc.setFont("helvetica", "normal");
          doc.setTextColor(0, 0, 0);
          doc.text(line, 10, currentY);
          currentY += 10; // Adjust based on font size
        });
        // 3. "---End Of The Report---"
        let footerHt = status ? 40 : 0;
        if (currentY > pageHeight - footerHt) {
          doc.addPage();
          addHeader();
          const afterTablesY = drawCustomerInfoTables(headerEndY);
          if (radiologyData?.status !== "report_signed_off") {
            doc.setFontSize(40);
            doc.setTextColor(200);
            doc.setFont("helvetica", "bold");
            doc.text("Provisional Report", centerX, pageHeight / 2 + 10, {
              angle: 45,
              align: "center",
            });
          }
          currentY = afterTablesY;
        }
        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.text("---End Of The Report---", centerX, currentY + 10, {
          align: "center",
        });

        return currentY + 10; // return Y for further content
      };

      const afterTablesY = drawCustomerInfoTables(headerEndY);
      const finalY = drawReportMainContent(afterTablesY);
      const pageHeight = doc.internal.pageSize.getHeight();
      if (finalY + (status ? 40 : 10) > pageHeight - (status ? 40 : 10)) {
        doc.addPage();
        addHeader();
        const afterTablesY = drawCustomerInfoTables(headerEndY);
        addFooter(status ? 40 : 10);
      } else {
        addFooter(status ? 40 : 10);
      }
      const pdfBlob = doc.output("blob");
      const url = URL.createObjectURL(pdfBlob);
      window.open(url, "_blank");
    } catch (error: any) {
      console.error("Failed to generate PDF:", error);
    }
  }

  async function handleGeneratePDF(type: string) {
    setLoading(true);
    let result: any = await getDataFromRadiology(
      reportRefId,
      authToken,
      status,
      facilityId
    );
    if (result) {
      await generatePDF(type, result);
      setLoading(false);
    }
  }

  function number2text(value: any) {
    var fraction = Math.round(frac(value) * 100);
    var f_text = "";

    if (fraction > 0) {
      f_text = "And " + convert_number(fraction) + " Paise";
    }

    return convert_number(value) + " Rupee " + f_text + " Only";
  }

  function frac(f: any) {
    return f % 1;
  }

  function convert_number(number: any) {
    if (number < 0 || number > 999999999) {
      return "NUMBER OUT OF RANGE!";
    }
    var Gn = Math.floor(number / 10000000); /* Crore */
    number -= Gn * 10000000;
    var kn = Math.floor(number / 100000); /* lakhs */
    number -= kn * 100000;
    var Hn = Math.floor(number / 1000); /* thousand */
    number -= Hn * 1000;
    var Dn = Math.floor(number / 100); /* Tens (deca) */
    number = number % 100; /* Ones */
    var tn = Math.floor(number / 10);
    var one = Math.floor(number % 10);
    var res = "";

    if (Gn > 0) {
      res += convert_number(Gn) + " Crore";
    }
    if (kn > 0) {
      res += (res == "" ? "" : " ") + convert_number(kn) + " Lakh";
    }
    if (Hn > 0) {
      res += (res == "" ? "" : " ") + convert_number(Hn) + " Thousand";
    }

    if (Dn) {
      res += (res == "" ? "" : " ") + convert_number(Dn) + " Hundred";
    }

    var ones = Array(
      "",
      "One",
      "Two",
      "Three",
      "Four",
      "Five",
      "Six",
      "Seven",
      "Eight",
      "Nine",
      "Ten",
      "Eleven",
      "Twelve",
      "Thirteen",
      "Fourteen",
      "Fifteen",
      "Sixteen",
      "Seventeen",
      "Eighteen",
      "Nineteen"
    );
    var tens = Array(
      "",
      "",
      "Twenty",
      "Thirty",
      "Fourty",
      "Fifty",
      "Sixty",
      "Seventy",
      "Eighty",
      "Ninety"
    );

    if (tn > 0 || one > 0) {
      if (!(res == "")) {
        res += " And ";
      }
      if (tn < 2) {
        res += ones[tn * 10 + one];
      } else {
        res += tens[tn];
        if (one > 0) {
          res += "-" + ones[one];
        }
      }
    }

    if (res == "") {
      res = "zero";
    }
    return res;
  }

  return (
    // <Dropdown overlay={menu} trigger={["click"]}>
    <Button
      loading={loading}
      onClick={() => handleGeneratePDF("A4 portrait")}
      className="float inline-flex w-full p-2 h-max text-white font-semibold rounded-md bg-blue-700 border-blue-700"
    >
      {printText}
    </Button>
    // </Dropdown>
  );
};

export default RadiologyPrint;
