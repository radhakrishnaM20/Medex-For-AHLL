import React, { useState } from "react";
import { Button } from "antd";
import radiologyService from "../../services/radiology.service";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import jsPDF from "jspdf";
import { convertImageUrlToBase64, formatUnixToDDMMYYYYWithTime, getAgeFromEpoch, getImageSize } from "../../utilities/commons";
import autoTable from "jspdf-autotable";
import { dateNew } from "../../components/Billing/ReUsableFunctions";

const RadiologyPrint = ({
  printText,
  reportRefId,
  authToken,
  status,
  facilityId,
}: any) => {
  console.log(authToken);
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

        const titleY = imageY + 2;
        doc.setFontSize(type.split(" ")[0].toLowerCase() === "a5" ? 8 : 12);
        doc.setFont("helvetica", "bold");
        doc.text("Radiology Report", pageWidth / 2, titleY, { align: "center" });

        doc.setLineWidth(0.5);
        doc.line(10, titleY + 6, pageWidth - 10, titleY + 6);

        return titleY + 8;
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

          const imageY = pageHeight - footerHeight - 2; // where the image starts
          if (footerLogo) {
            // Add footer image first so text is on top (z-order)
            doc.addImage(footerLogo, "PNG", 0, imageY, pageWidth, footerHeight);
          }

          // Signature - ABOVE the footer image, near bottom-right
          const signatureY = imageY; // 6px above image start
          doc.setFontSize(type.split(" ")[0].toLowerCase() === "a5" ? 6 : 8);
          doc.setFont("helvetica", "bold");
          doc.text(
            `Authorized Signature (${
              "--"
            })`,
            pageWidth - marginX,
            signatureY,
            { align: "right" }
          );

      


          // Page Number - BOTTOM-RIGHT, just below note (or adjust as needed)
          const pageNumberY = imageY + footerHeight + 2; // closer to edge
          doc.setFontSize(type.split(" ")[0].toLowerCase() === "a5" ? 6 : 8);
          doc.text(
            `Page ${i} of ${pageCount}`,
            pageWidth - marginX,
            pageNumberY,
            { align: "right" }
          );
        }
      };

      const headerEndY = addHeader();

      const drawCustomerInfoTables = (headerEndY: number) => {
        const pageHeight = doc.internal.pageSize.getHeight();
        const pageWidth = doc.internal.pageSize.getWidth();
        const marginX = 10;
        const footerBuffer = 40; // Adjust based on footer height
        const tableWidth = (pageWidth - marginX * 2) / 2;
        const startY = headerEndY - 1;

        let leftTableFinalY = startY;
        let rightTableFinalY = startY;

        const estimatedTableHeight = 60; // Conservative estimate for both tables

        if (startY + estimatedTableHeight > pageHeight - footerBuffer) {
          doc.addPage();
          // If you have headers/footers, redraw here
          addHeader();
          addFooter(footerBuffer);
        }
        let leftBodyInfo: any = [
          [
            "Name:",
            radiologyData?.customerInfo?.appUserInfo?.fullName
              ? radiologyData?.customerInfo?.appUserInfo?.fullName
              : "--",
          ],
          [
            "Age / Gender:",
            `${
              radiologyData?.customerInfo?.appUserInfo?.dobInEpoch
                ? getAgeFromEpoch(
                    dateNew(
                      radiologyData?.customerInfo?.appUserInfo?.dobInEpoch
                    )
                  )
                : "0"
            } / ${
              radiologyData?.customerInfo?.appUserInfo.gender
                ? radiologyData?.customerInfo?.appUserInfo?.gender
                : "--"
            }`,
          ],
          [
            "Contact No:",
            radiologyData?.customerInfo?.appUserInfo?.mobileNumber
              ? radiologyData?.customerInfo?.appUserInfo?.mobileNumber
              : "--",
          ],
          [
            "UHID:",
            radiologyData?.customerInfo?.appUserDisplayId
              ? radiologyData?.customerInfo?.appUserDisplayId
              : "--",
          ],
          [
            "Address:",
            radiologyData?.customerInfo?.appUserInfo?.temporaryAddress?.address
              ?.address !== "undefined"
              ? radiologyData?.customerInfo?.appUserInfo?.temporaryAddress
                  ?.address
              : "--",
          ],
        ];

        autoTable(doc, {
          startY,
          margin: { left: marginX },
          tableWidth,
          body: [...leftBodyInfo],
          theme: "plain",
          styles: {
            fontSize: type.split(" ")[0].toLowerCase() === "a5" ? 5 : 8,
            lineWidth: 0,
            cellPadding: 0, // <<< Tight layout
            overflow: "linebreak",
            valign: "top",
          },
          bodyStyles: {
            fillColor: false,
            textColor: [0, 0, 0],
            fontStyle: "normal",
          },
          columnStyles: {
            0: { cellWidth: 30 },
          },
          didParseCell(data: any) {
            if (data.section === "body" && data.column.index === 0) {
              data.cell.styles.fontStyle = "bold";
            }
          },
          showHead: "firstPage",
          didDrawPage: () => {
            leftTableFinalY = doc.lastAutoTable.finalY;
          },
        });

        autoTable(doc, {
          startY,
          margin: { left: marginX + tableWidth },
          tableWidth,
          body: [
            [
              "Bill No:",
              radiologyData?.orderBillId ? radiologyData?.orderBillId : "--",
            ],
            [
              "Bill/Reg Date:",
              formatUnixToDDMMYYYYWithTime(
                radiologyData?.metaInfo?.createdAt || radiologyData?.createdAt
              ),
            ],
            [
              "Referred By:",
              radiologyData?.referralInfo?.referralName ||
              radiologyData?.referralInfo?.referralName
                ? radiologyData?.referralInfo?.referralName ||
                  radiologyData?.referralInfo?.referralName
                : "--",
            ],
            [
              "Prescribed Doctor:",
              radiologyData?.prescribedInfo?.doctorName
                ? radiologyData?.prescribedInfo?.doctorName
                : "--",
            ],
            [
              "Emp No/ Auth Code:",
              radiologyData?.employerInfo?.employeeId
                ? radiologyData?.employerInfo?.employeeId
                : "--",
            ],
            [
              "Center:",
              radiologyData?.facilityInfo?.facilityName ||
              radiologyData?.facilityInfo?.facilityName
                ? radiologyData?.facilityInfo?.facilityName ||
                  radiologyData?.facilityInfo?.facilityName
                : "--",
            ],
          ],
          styles: {
            fontSize: type.split(" ")[0].toLowerCase() === "a5" ? 5 : 8,
            lineWidth: 0,
            cellPadding: 0, // <<< Tight layout
            overflow: "linebreak",
            valign: "top",
          },
          bodyStyles: {
            fillColor: false,
            textColor: [0, 0, 0],
            fontStyle: "normal",
          },
          theme: "plain",
          didParseCell(data: any) {
            if (data.section === "body" && data.column.index === 0) {
              data.cell.styles.fontStyle = "bold";
            }
          },
          showHead: "firstPage",
          didDrawPage: () => {
            rightTableFinalY = doc.lastAutoTable.finalY;
          },
        });

        return Math.max(leftTableFinalY || 0, rightTableFinalY + 4 || 0);
      };

      const contentStartY = drawCustomerInfoTables(headerEndY); // places 50/50 block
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
      className="float inline-flex w-full p-2 text-white font-semibold rounded-md bg-blue-700 border-blue-700"
    >
      {printText}
    </Button>
    // </Dropdown>
  );
};

export default RadiologyPrint;
