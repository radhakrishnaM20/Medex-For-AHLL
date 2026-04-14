import React, { useState } from "react";
import { Button, Dropdown, Menu } from "antd";
import { DownOutlined } from "@ant-design/icons";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import ordersService from "../../services/orders.service";
import iamService from "../../services/iam.service";
import { LineItemStatus } from "../../models/MedexOrder";
import { PREFERENCE_TYPES } from "../../constants";
import creditNoteService from "../../services/creditNote.service";
import {
  convertImageUrlToBase64,
  formatDateIST,
  formatUnixToDDMMYYYY,
  getImageSize,
  roundToTwo,
} from "../../utilities/commons";
import { dateNew } from "../../components/Billing/ReUsableFunctions";
import PharmacyOrdersService from "../../services/pharmacyOrders.service";

import "antd/dist/antd.css";
import { registerTitilliumFont } from "../../public/fonts/TitilliumWeb";
import { registerTitilliumSemiBoldFont } from "../../public/fonts/TitilliumWeb-Bold";


registerTitilliumFont();
registerTitilliumSemiBoldFont();

const printOptions = [
  { key: "a4-portrait", label: "A4 Portrait", value: "A4 portrait" },
  // { key: "a4-landscape", label: "A4 Landscape", value: "A4 landscape" },
  // { key: "a5-portrait", label: "A5 Portrait", value: "A5 portrait" },
  { key: "a5-landscape", label: "A5 Landscape", value: "A5 landscape" },
];

const PrintDropdownAction = ({ printText, orderInfo, onSelect }: any) => {
  const [loading, setLoading] = useState<boolean>(false);
  const pharmacyOrdersService = new PharmacyOrdersService();
  const handleMenuClick = async (e: any) => {
    const selected = printOptions.find((opt) => opt.key === e.key);
    if (selected) {
      setLoading(true);
      await handleGeneratePDF(selected.value);
      setLoading(false);
    }
  };

  const menu = (
    <Menu onClick={handleMenuClick}>
      {printOptions.map((opt) => (
        <Menu.Item key={opt.key}>{opt.label}</Menu.Item>
      ))}
    </Menu>
  );

  function renderTax(
    textType: string,
    item: any,
    viewType?: string,
    lineType?: string
  ) {
    switch (textType) {
      case "tax":
        return item.taxAfterDiscount;
      case "igst":
      case "cgst":
      case "sgst":
        if (lineType === "refund") {
          if (item?.returnedQuantityInfo) {
            let itemToCheck = [...item.returnedQuantityInfo].reverse();
            const refundedItem = itemToCheck.find(
              (item: any) => item.status === "approved"
            );
            let refundQty = refundedItem?.refundQuantity || 0;
            let taxPercent: any = item.batchInfo[textType];
            if (taxPercent) {
              let taxVal: number = Number(item.mrp) * (taxPercent / 100);
              if (viewType === "amt") {
                if (item.discountInfo.discount > 0) {
                  if (item.discountInfo.discountType === "PERCENTAGE") {
                    return (
                      (taxVal *
                        refundQty *
                        (100 - item.discountInfo.discount)) /
                      100
                    ).toFixed(2);
                  }
                } else {
                  return (taxVal * refundQty).toFixed(2);
                }
              } else {
                if (item.discountInfo.discount > 0) {
                  if (item.discountInfo.discountType === "PERCENTAGE") {
                    return (
                      (taxVal *
                        item.quantity *
                        (100 - item.discountInfo.discount)) /
                      100
                    ).toFixed(2);
                  }
                } else {
                  return taxVal.toFixed(2);
                }
              }
            } else {
              return "0.00";
            }
          } else {
            return "0";
          }
        } else {
          let taxPercent: any = item.batchInfo[textType];
          if (taxPercent) {
            let taxVal: number = Number(item.mrp) * (taxPercent / 100);
            if (viewType === "amt") {
              if (item.discountInfo.discount > 0) {
                if (item.discountInfo.discountType === "PERCENTAGE") {
                  return (
                    (taxVal *
                      item.quantity *
                      (100 - item.discountInfo.discount)) /
                    100
                  ).toFixed(2);
                }
              } else {
                return (taxVal * item.quantity).toFixed(2);
              }
            } else {
              if (item.discountInfo.discount > 0) {
                if (item.discountInfo.discountType === "PERCENTAGE") {
                  return (
                    (taxVal *
                      item.quantity *
                      (100 - item.discountInfo.discount)) /
                    100
                  ).toFixed(2);
                }
              } else {
                return taxVal.toFixed(2);
              }
            }
          } else {
            return "0.00";
          }
        }
        break;
      default:
        return "0.00";
    }
  }

  const getAgeFromEpoch = (dob: any) => {
    let monthAge: any;

    var currentDate = new Date(dob);
    if (dob == null || dob == "") {
      return false;
    } else {
      var diffYears = currentDate.getFullYear();
      var diffMonths = currentDate.getMonth();
      var diffDays = currentDate.getDate();

      var now = new Date();
      var currentYear = now.getFullYear();
      var currentMonth = now.getMonth();
      var currentDay = now.getDate();

      let yearAge = currentYear - diffYears;

      if (currentMonth >= diffMonths) monthAge = currentMonth - diffMonths;
      else {
        yearAge--;
        monthAge = 12 + currentMonth - diffMonths;
      }

      if (currentDay >= diffDays) var dateAge = currentDay - diffDays;
      else {
        monthAge--;
        var dateAge = 31 + currentDay - diffDays;

        if (monthAge < 0) {
          yearAge--;
        }
      }
      let age = `${yearAge > 0 ? yearAge + "Y" : ""}  ${
        monthAge == -1 ? 11 : monthAge
      }M  ${dateAge > 0 ? dateAge + "D" : ""} `;
      return age;
    }
  };

  async function getDataFromOrder(orderInfo: any) {
    try {
      let authToken: any = localStorage.getItem("exchangeToken");
      const order: any = await pharmacyOrdersService.getOrders({
        orderId: orderInfo.orderId,
        authToken,
      });
      let userSignature: any = {};
      let cancelledItemsFromOrders: boolean = false;
      let headerPref: string = "";
      let footerContentPref: string = "";
      let hasConsultation: boolean = false;
      let creditNoteLineItemData: any[] = [];
      let totalCreditAmt: number = 0;
      const objOrderData: any = order || {};
      if (objOrderData) {
        let resourceId = objOrderData?.metaInfo?.updatedBy
          ? objOrderData?.metaInfo?.updatedBy
          : objOrderData?.metaInfo?.createdBy;
        const userSign: any = await iamService.getSignature(
          resourceId,
          authToken
        );
        userSignature = userSign?.data?.resource;
        const lineItems = objOrderData?.lineItems;
        lineItems?.map((item: any) => {
          if (item.status === LineItemStatus.CANCELLED) {
            cancelledItemsFromOrders = true;
            return;
          }
        });
      }
      const getScopes = await iamService.getPreferenceByPreferenceType(
        PREFERENCE_TYPES.PHARMACY_PRINT_LOGOS,
        authToken,
        orderInfo.facilityInfo.facilityId
      );
      const facilityRes = await iamService.getFacilityBasedOnId(orderInfo.facilityInfo.facilityId, authToken);
      const facilityInfo = facilityRes?.data?.facility || {};
      headerPref = getScopes?.preferenceInfo?.headerLogo;
      footerContentPref = getScopes?.preferenceInfo?.footerLogo;
      const invoiceInfo = await ordersService.getInvoiceByOrderIdwithToken(
        orderInfo.orderId,
        authToken
      );
      const invoiceData = invoiceInfo?.data?.invoice;
      if (
        invoiceData &&
        Array.isArray(invoiceData?.lineItems) &&
        invoiceData?.lineItems?.length > 0
      ) {
        hasConsultation = invoiceData?.lineItems?.some(
          (item: any) =>
            item?.itemType === "consultation" &&
            item?.careProviderInfo?.visitType === "main"
        );
      }
      const creditNoteInfo = await creditNoteService.creditnoteByOrderId(
        orderInfo.orderId,
        authToken
      );
      const creditNote = creditNoteInfo?.data?.CreditNote;
      if (creditNote && creditNote.length > 0) {
        creditNoteLineItemData = creditNote?.flatMap(
          (item: any) => item.lineItems
        );
        totalCreditAmt = creditNote
          ?.map((Amount: any) => Number(Amount?.creditAmount))
          .reduce((sum: any, creditAmount: any) => sum + creditAmount);
      }
      return {
        userSignature: userSignature,
        objOrderData: objOrderData,
        cancelledItemsFromOrders,
        headerPref,
        footerContentPref,
        invoiceData: invoiceData,
        creditNote,
        creditNoteLineItemData,
        totalCreditAmt,
        hasConsultation,
        facilityInfo: facilityInfo,
      };
    } catch (error: any) {
      console.error("Fetch error:", error);
    }
  }

  function isFloat(n: any) {
    return Number(n) === n && n % 1 !== 0;
  }

  function renderDiscountedAmount(item: any, type: string) {
    if (type === "totalDiscount") {
      let orderInfo = { ...item };
      return (
        (orderInfo?.totalAmount).toFixed(2) -
        (orderInfo?.totalAfterDiscount).toFixed(2)
      ).toFixed(2);
    } else {
      if (item.returnedQuantityInfo) {
        let itemToCheck = [...item?.returnedQuantityInfo].reverse();
        const refundItem = itemToCheck.find(
          (item: any) => item.status === "approved"
        );
        if (type === "qty") {
          console.log(refundItem?.refundQuantity);
          return refundItem?.refundQuantity;
        }
        const discount = Number(item?.discountInfo?.discount || 0);
        const totalAmount =
          (refundItem?.refundQuantity || 0) * Number(item.mrp);
        let finalAmount: any = 0;
        let taxAmount = 0;
        let discountAmt = 0;
        if (type === "gross") {
          return (
            (refundItem?.refundQuantity || 0) * Number(item.mrp)
          ).toFixed(2);
        }
        if (item.discountInfo.discountType === "RUPEE") {
          discountAmt = item.discountInfo.discount;
          taxAmount =
            item.taxAfterDiscount *
            ((refundItem?.refundQuantity || 0) / item.quantity);
          finalAmount = Number(totalAmount) - discountAmt;
        } else {
          discountAmt = totalAmount * (discount / 100);
          finalAmount =
            discount === 0
              ? totalAmount.toFixed(2)
              : (totalAmount - discountAmt).toFixed(2);
          taxAmount =
            Number(finalAmount) * (Number(item.batchInfo.gstPer) / 100);
        }
        if (type === "discount") {
          return Number(discountAmt).toFixed(2);
        }

        if (type === "total") {
          return Number(Number(finalAmount)).toFixed(2);
        }
        if (type === "tax") {
          return taxAmount.toFixed(2);
        }
        if (type === "netValue") {
          return Number(finalAmount).toFixed(2);
        }
      } else {
        return (item.netValue - item.totalAfterDiscount).toFixed(2);
      }
    }
  }

  async function generatePDF(type: any, printInfo: any) {
    try {
      const pageSize = type.split(" ")[0].toLowerCase();
      const orientation = type.split(" ")[1].toLowerCase();
      const {
        headerPref,
        invoiceData,
        objOrderData,
        footerContentPref,
        userSignature,
        facilityInfo
      } = printInfo;
      let localTotalPaidAmount: number = 0;
      if (invoiceData?.payments) {
        localTotalPaidAmount = invoiceData?.payments?.reduce(
          (accumulator: any, item: any) => {
            return Number(accumulator) + Number(item?.paymentAmount / 100);
          },
          0
        );
      } else if (objOrderData?.payments && objOrderData?.payments?.length > 0) {
        localTotalPaidAmount = objOrderData?.payments?.reduce(
          (accumulator: any, item: any) => {
            return Number(accumulator) + Number(item?.paymentAmount / 100);
          },
          0
        );
      }
      const doc: any = new jsPDF({
        orientation: orientation,
        unit: "mm",
        format: pageSize,
      });

      const logoBase64 = await convertImageUrlToBase64(headerPref || "");

      const items =
        invoiceData?.lineItems && invoiceData?.lineItems.length > 0
          ? invoiceData.lineItems.map((lineItem: any, index: number) => [
              `${index + 1}`,
              `${lineItem.itemName}`,
              lineItem.hsnCode,
              lineItem.batchInfo.batchNo,
              lineItem.batchInfo.expiryDate,
              lineItem.quantity,
              Number(lineItem.batchInfo.mrp).toFixed(2),
              roundToTwo(lineItem.netValue).toFixed(2),
              renderDiscountedAmount(lineItem, "qty"),
              lineItem?.batchInfo?.gstPer ? lineItem?.batchInfo?.gstPer : "0",
              Number(renderTax("tax", lineItem, "rate")).toFixed(2),
              isFloat(Number(lineItem?.totalAfterDiscount))
                ? Number(lineItem?.totalAfterDiscount).toFixed(2)
                : Number(lineItem?.totalAfterDiscount) + ".00" || "0.00",
            ])
          : objOrderData.lineItems.map((lineItem: any, index: number) => [
              `${index + 1}`,
              `${lineItem.itemName}`,
              lineItem.hsnCode,
              lineItem.batchInfo.batchNo,
              lineItem.batchInfo.expiryDate,
              lineItem.quantity,
              Number(lineItem.batchInfo.mrp).toFixed(2),
              roundToTwo(lineItem.netValue).toFixed(2),
              renderDiscountedAmount(lineItem, "qty"),
              lineItem?.batchInfo?.gstPer ? lineItem?.batchInfo?.gstPer : "0",
              Number(renderTax("tax", lineItem, "rate")).toFixed(2),,
              isFloat(Number(lineItem?.totalAfterDiscount))
                ? Number(lineItem?.totalAfterDiscount).toFixed(2)
                : Number(lineItem?.totalAfterDiscount) + ".00" || "0.00",
            ]);

      // HEADER
      const { width, height } = await getImageSize(headerPref || "");

      const addHeader = () => {
        const pageWidth = doc.internal.pageSize.getWidth();
        const paddingX = 8;
        const usableWidth = pageWidth - 2 * paddingX;

        // 👇 Set fixed logo area height (in jsPDF units, usually pt or mm)
        const fixedLogoHeight = 16;

        if (logoBase64) {
          // Maintain aspect ratio but fit within fixed height
          const aspectRatio = height / width;
          let imageWidth = usableWidth;
          let imageHeight = usableWidth * aspectRatio;

          // If the image is taller than the fixed height, scale it down
          if (imageHeight > fixedLogoHeight) {
            imageHeight = fixedLogoHeight;
            imageWidth = imageHeight / aspectRatio;
          }

          // Center the image horizontally if it's narrower than usableWidth
          const imageX = paddingX + (usableWidth - imageWidth) / 2;
          doc.addImage(logoBase64, "PNG", imageX, 2, imageWidth, imageHeight);
        }

        // 👇 Ensure title or next content starts after the reserved area
        const titleY = fixedLogoHeight + 2;

        const titleFontSize = pageSize === "a5" ? 8 : 10;
        const lineHeight = 2;
        const gstDlY = titleY - lineHeight;

        // Set font and size before GST/DL
        doc.setFontSize(pageSize === "a5" ? 6 : 8);
        doc.setFont("TitilliumWeb-Regular", "normal");

        // GST No (left-aligned)
        doc.text(`GST NO: ${facilityInfo?.gstin || "--"}`, pageWidth * (pageSize === 'a5' ? 0.25 : 0.20), gstDlY);

        // DL No (right-aligned)
        doc.text(`DL NO: ${objOrderData?.careCenterInfo?.DLNo || "--"}`, pageWidth * (pageSize === 'a5' ? 0.75 : 0.80), gstDlY, {
          align: "right",
        });
        doc.setLineWidth(0.2);
        doc.line(10, gstDlY + 1, pageWidth - 10, gstDlY + 0.7);
        // Now draw the title centered below
        doc.setFontSize(titleFontSize);
        doc.setFont("TitilliumWeb-SemiBold", "normal");
        doc.text("PHARMACY INVOICE", pageWidth / 2, gstDlY + 4, {
          align: "center",
        });


        doc.setLineWidth(0.2);
        doc.line(10, gstDlY + 5, pageWidth - 10, gstDlY + 5);

        return gstDlY + 6; // for calculating where to start table
      };

      const footerLogo = await convertImageUrlToBase64(footerContentPref || "");

      // FOOTER

      const footerXY = await getImageSize(footerContentPref);
      const footerWidht = footerXY.width;
      const footerheight = footerXY.height;
      const aspectRatio = footerheight / footerWidht;
      const footerHeight = doc.internal.pageSize.getWidth() * aspectRatio - 2;
      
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
            doc.addImage(footerLogo, "PNG", 0, imageY, pageWidth, footerHeight - 2);
          } else {

          }

          // Signature - ABOVE the footer image, near bottom-right
          const signatureY = imageY + 0.75; // 6px above image start
          doc.setFontSize(pageSize === "a5" ? 6 : 8);
          doc.setFont("TitilliumWeb-Regular", "normal");
          doc.text(
            `Authorized Signature (${
              userSignature?.user_metadata?.fullName || "--"
            })`,
            pageWidth - marginX,
            signatureY,
            { align: "right" }
          );

          // Note - JUST inside the bottom of image
          const noteY = imageY + 0.75; // 6px above image bottom
          doc.setFont("TitilliumWeb-Regular", "normal");
          doc.setFontSize(pageSize === "a5" ? 6 : 8);
          doc.text(
            "* Note : Goods once sold will not be returned. Ta",
            marginX,
            noteY
          );

          // Page Number - BOTTOM-RIGHT, just below note (or adjust as needed)
          const pageNumberY = imageY + footerHeight; // closer to edge
          doc.setFontSize(pageSize === "a5" ? 6 : 8);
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
        const startY = headerEndY;

        let leftTableFinalY = startY;
        let rightTableFinalY = startY;

        const estimatedTableHeight = 60; // Conservative estimate for both tables

        if (startY + estimatedTableHeight > pageHeight - footerBuffer) {
          doc.addPage();
          // If you have headers/footers, redraw here
          addHeader();
          addFooter(footerBuffer);
        }

        autoTable(doc, {
          startY,
          margin: { left: marginX },
          tableWidth,
          body: [
            [
              "UHID",
              `: ${invoiceData?.customerInfo?.appUserDisplayId ||
              objOrderData?.customerInfo?.appUserDisplayId
                ? invoiceData?.customerInfo?.appUserDisplayId ||
                  objOrderData?.customerInfo?.appUserDisplayId
                : "--"}`,
            ],
            [
              "Name",
              `: ${invoiceData?.customerInfo?.appUserInfo?.fullName ||
              objOrderData?.customerInfo?.appUserInfo?.fullName
                ? invoiceData?.customerInfo?.appUserInfo?.fullName ||
                  objOrderData?.customerInfo?.appUserInfo?.fullName
                : "--"}`,
            ],
            [
              "Age / Gender",
              `: ${
                invoiceData?.customerInfo?.appUserInfo?.dobInEpoch ||
                objOrderData?.customerInfo?.appUserInfo?.dobInEpoch
                  ? getAgeFromEpoch(
                      dateNew(
                        invoiceData?.customerInfo?.appUserInfo?.dobInEpoch ||
                          objOrderData?.customerInfo?.appUserInfo?.dobInEpoch
                      )
                    )
                  : "--"
              } / ${
                invoiceData?.customerInfo?.appUserInfo.gender ||
                objOrderData?.customerInfo?.appUserInfo?.gender
                  ? invoiceData?.customerInfo?.appUserInfo?.gender ||
                    objOrderData?.customerInfo?.appUserInfo?.gender
                  : "--"
              }`,
            ],
          ],
          styles: {
            fontSize: pageSize === "a5" ? 6 : 8, lineColor: 1,
            cellPadding: 0,      // No padding inside cells
            lineWidth: 0,        // No borders
          },
          headStyles: {
            fontStyle: "bold",
            font: "TitilliumWeb-SemiBold"
          },
          theme: 'plain',        // No default styling
          bodyStyles: { fontStyle: "normal", minCellHeight: 0 },
          columnStyles: {
            0: { cellWidth: pageSize === "a5" ? 14 : 20, },
            1: { cellWidth: 40, font: "TitilliumWeb-Regular" }
          },
          didParseCell(data) {
            if (data.section === "body" && data.column.index === 0) {
              data.cell.styles.fontStyle = "bold";
            }
          },
          showHead: "firstPage",
          didDrawPage: () => {
            leftTableFinalY = doc.lastAutoTable.finalY;
          },
        });
        let billDate = invoiceData?.createdAt > 0 ? invoiceData?.createdAt : objOrderData?.openInfo?.openedAt;
        if (!invoiceData?.createdAt) {
          let billGeneratedDateFilter = objOrderData?.changelog.filter((child: any) => child.status.includes("Bill No Generated"));
          if (billGeneratedDateFilter && billGeneratedDateFilter.length > 0) {
            billDate = billGeneratedDateFilter[0]?.updatedAt;
          }
        }

        autoTable(doc, {
          startY,
          margin: { left: tableWidth +  marginX},
          tableWidth,
          body: [
            [
              "Bill No",
              `: ${objOrderData?.orderBillId ? objOrderData?.orderBillId : "--"}`,
            ],
            ["Bill Date", `: ${formatDateIST(billDate)}` ],
            [
              "Ref Doctor",
              `: ${invoiceData?.referralInfo?.referralName ||
              objOrderData?.referralInfo?.referralName
                ? invoiceData?.referralInfo?.referralName ||
                  objOrderData?.referralInfo?.referralName
                : "--"}`,
            ],
          ],
          styles: {
            fontSize: pageSize === "a5" ? 6 : 8, lineColor: 1,
            cellPadding: 0,      // No padding inside cells
            lineWidth: 0,        // No borders
          },
          headStyles: {
            font: "TitilliumWeb-SemiBold"
          },
          columnStyles: {
            0: { cellWidth: pageSize === "a5" ? 14 : 20, },
            1: { cellWidth: 40, font: "TitilliumWeb-Regular" }
          },
          theme: 'plain',        // No default styling
          bodyStyles: { fontStyle: "normal", minCellHeight: 0 },
          didParseCell(data) {
            if (data.section === "body" && data.column.index === 0) {
              data.cell.styles.fontStyle = "bold";
            }
          },
          showHead: "firstPage",
          didDrawPage: () => {
            rightTableFinalY = doc.lastAutoTable.finalY;
          },
        });

        return Math.max(leftTableFinalY || 0, rightTableFinalY || 0);
      };

      const contentStartY = drawCustomerInfoTables(headerEndY); // places 50/50 block

      const paymentOptions =
        objOrderData?.payments && objOrderData?.payments?.length > 0
          ? objOrderData.payments.map((payment: any, index: number) => [
              formatUnixToDDMMYYYY(payment.paymentDate),
              payment?.paymentDisplayId ? payment?.paymentDisplayId : "--",
              payment?.paymentMethod ? payment?.paymentMethod : "--",
              payment?.paymentAmount
                ? (payment?.paymentAmount / 100).toFixed(2)
                : "00",
            ])
          : [["No Payments Found", "--", "--", "0.00"]];

      const drawPaymentDetails = (startY: number) => {
        const pageWidth = doc.internal.pageSize.getWidth();
        const marginX = 10;
        const usableWidth = pageWidth - 2 * marginX;

        const leftTableWidth = usableWidth * 0.6;
        const rightColumnX = marginX + leftTableWidth + 10;

        // Payment Table - 60% width on left
        autoTable(doc, {
          startY,
          margin: { left: marginX },
          tableWidth: leftTableWidth,
          head: [["Payment Date", "Receipt No", "Mode", "Amount"]],
          body: paymentOptions,
          styles: { fontSize: pageSize === "a5" ? 6 : 8, lineColor: 0, font: "TitilliumWeb-Regular", cellPadding: 1 },
          headStyles: {
            fontStyle: "bold",
            font: "TitilliumWeb-SemiBold",
            fillColor: [255, 255, 255],
            textColor: [0, 0, 0],
            halign: "left",
            lineWidth: 0.1,
          },
          columnStyles: {
            3: { halign: "right" },
          },
          theme: "grid",
          showHead: "everyPage",
        });

        const tableStartY = startY;
        const tableEndY = doc.lastAutoTable.finalY;

        const summaryStartY = tableStartY;

        doc.setFontSize(pageSize === "a5" ? 6 : 8);
        doc.setFont("TitilliumWeb-SemiBold", "normal");
        let summaryData = [
          ["Bill Amount", `${Number(objOrderData?.totalAmount).toFixed(2)} /-`],
          [
            "Disc. Amount",
            `${Number(
              objOrderData?.totalAmount - objOrderData?.totalAfterDiscount
            ).toFixed(2)} /-`,
          ],
          ['Net Amount', `${Number(objOrderData?.totalAfterDiscount).toFixed(2)} /-` ],
          ["Paid Amount", `${Number(objOrderData?.amountPaid).toFixed(2)} /-`],
        ];
        if (objOrderData?.isRoundOffEnabled) {
          summaryData = [
            ["Bill Amount", `${Number(objOrderData?.totalAmount).toFixed(2)} /-`],
          [
            "Disc. Amount",
            `${Number(
              objOrderData?.totalAmount - objOrderData?.totalAfterDiscount
            ).toFixed(2)} /-`,
          ],
          ['Net Amount', `${Number(objOrderData?.totalAfterDiscount).toFixed(2)} /-` ],
          ['Rounded Off Amount', `${Number(objOrderData?.roundOffAmount).toFixed(2)} /-`],
          ["Paid Amount", `${Number(objOrderData?.amountPaid).toFixed(2)} /-`],
          ]
        }
        if (objOrderData?.dueAmount > 0) {
          summaryData = [...summaryData, ['Due Amount', `${Number(objOrderData?.dueAmount).toFixed(2)} /-`]]
        }

        // Calculate max widths
        let maxLabelWidth = 0;
        let maxValueWidth = 0;

        summaryData.forEach(([label, value]) => {
          maxLabelWidth = Math.max(maxLabelWidth, doc.getTextWidth(label));
          maxValueWidth = Math.max(maxValueWidth, doc.getTextWidth(value));
        });

        // Total width of a row (label + small gap + value)
        const gap = 3;
        const valueX = pageWidth - marginX;
        summaryData.forEach(([label, value], i) => {
          const y = summaryStartY + 2 + i * 3; // vertical spacing

          const labelX = valueX - maxValueWidth - gap - maxLabelWidth - 2; // 2px extra spacing before colon
          const colonX = valueX - maxValueWidth - gap;

          doc.text(label, labelX, y);
          doc.text(":", colonX, y);
          doc.text(value, valueX, y, {
            align: "right",
          });
        });



        doc.setFont("TitilliumWeb-Regular", "normal");
        doc.text(`In Words: ${number2text(Number(localTotalPaidAmount))}`, marginX, tableEndY + 3);
      };

      autoTable(doc, {
        head: [
          [
            "#",
            "Description of Service",
            "HSN Code",
            "Batch",
            "Expiry",
            "Qty",
            "Rate",
            "Gross Amt",
            "Disc Amt",
            "GST %",
            "TaxAmt",
            "Net Value (Incl. Tax)",
          ],
        ],
        
        body: items,
        columnStyles: {
          0: { cellWidth: pageSize === "a5" ? 6 : 5, font: "TitilliumWeb-Regular" }, // "#"
          1: { cellWidth: pageSize === "a5" ? 33 : 35, font: "TitilliumWeb-Regular" }, // "Description of Service"
          2: { cellWidth: pageSize === "a5" ? 18 : 18, font: "TitilliumWeb-Regular" }, // "HSN Code"
          3: { cellWidth: pageSize === "a5" ? 15 : 15, font: "TitilliumWeb-Regular" }, // "Batch"
          4: { cellWidth: pageSize === "a5" ? 18 : 18, font: "TitilliumWeb-Regular" }, // "Expiry"
          5: { cellWidth: pageSize === "a5" ? 10 : 10, font: "TitilliumWeb-Regular", halign: "center" }, // "Qty"
          6: { cellWidth: pageSize === "a5" ? 15 : 12, font: "TitilliumWeb-Regular", halign: "right" }, // "Rate"
          7: { cellWidth: pageSize === "a5" ? 18 : 18, font: "TitilliumWeb-Regular", halign: "right" }, // "Gross Amt"
          8: { cellWidth: pageSize === "a5" ? 15 : 15, font: "TitilliumWeb-Regular", halign: "right" }, // "Disc Amt"
          9: { cellWidth: pageSize === "a5" ? 14 : 14, font: "TitilliumWeb-Regular", halign: "right" }, // "GST %"
          10: { cellWidth: pageSize === "a5" ? 14 : 14, font: "TitilliumWeb-Regular", halign: "right" }, // "Tax
          11: { cellWidth: pageSize === "a5" ? 14 : 16, font: "TitilliumWeb-Regular", halign: "right" }, // "Net Value"
        },
        styles: {
          fontSize: pageSize === "a5" ? 6 : 8,
          overflow: "linebreak",
          lineWidth: 0.1,
          lineColor: 0,
          cellPadding: 1,
        },
        startY: contentStartY + 1,
        margin: {
          top: headerEndY,
          bottom: footerHeight,
          left: 10,
          right: 10,
        },
        headStyles: {
          fillColor: [255, 255, 255], // White background (no fill)
          textColor: 0, // Black text
          fontStyle: "bold",
          lineWidth: 0.1,
          lineColor: 0,
          font: "TitilliumWeb-SemiBold",
        },
        theme: "grid",
        didDrawPage: () => {
          addHeader();
          addFooter(footerHeight);
        },
      });

      const paymentSectionStartY = doc.lastAutoTable.finalY + 1;

      const drawPaymentDetailsSafely = (
        startY: number,
        footerHeight: number
      ) => {
        const pageHeight = doc.internal.pageSize.getHeight();

        // Estimate height needed for payment section
        const estimatedHeight = 10; // adjust if content grows
        const marginBelow = 4;
        // If not enough space, add a new page
        if (
          startY + estimatedHeight + footerHeight + marginBelow >
          pageHeight
        ) {
          doc.addPage();
          let newHeight = addHeader();
          startY = newHeight; // top margin for new page
        }

        // Now draw the payment section
        drawPaymentDetails(startY);
      };

      drawPaymentDetailsSafely(paymentSectionStartY, footerHeight);

      addFooter(footerHeight);
      const pdfBlob = doc.output("blob");
      const url = URL.createObjectURL(pdfBlob);
      window.open(url, "_blank");
    } catch (err) {
      console.error(err);
    }
  }

  async function handleGeneratePDF(type: string) {
    let result: any = await getDataFromOrder(orderInfo);
    if (result) {
      await generatePDF(type, result);
      onSelect?.(type); // Optional callback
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
      res = "Zero";
    }
    return res;
  }

  return (
    <Dropdown className="bg-blue-500 border-blue-500" overlay={menu} trigger={["click"]}>
      <Button
        loading={loading}
        style={{ height: "36px" }}
        className="text-white font-semibold rounded-md bg-blue-700 border-blue-500"
      >
        {printText} <DownOutlined />
      </Button>
    </Dropdown>
  );
};

export default PrintDropdownAction;
