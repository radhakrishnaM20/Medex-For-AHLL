import React, { useState } from "react";
import { Button, Dropdown, Menu } from "antd";
import { DownOutlined } from "@ant-design/icons";
import ordersService from "../../services/orders.service";
import iamService from "../../services/iam.service";
import { LineItemStatus, OrderType } from "../../models/MedexOrder";
import { PREFERENCE_TYPES } from "../../constants";
import creditNoteService from "../../services/creditNote.service";
import jsPDF from "jspdf";
import {
  convertImageUrlToBase64,
  formatUnixToDDMMYYYY,
  formatUnixToDDMMYYYYWithTime,
  generateBarcodeBase64,
  getImageSize,
} from "../../utilities/commons";
import autoTable from "jspdf-autotable";
import { dateNew } from "../../components/Billing/ReUsableFunctions";

const printOptions = [
  { key: "a4-portrait", label: "A4 Portrait", value: "A4 portrait" },
  { key: "a4-landscape", label: "A4 Landscape", value: "A4 landscape" },
  { key: "a5-portrait", label: "A5 Portrait", value: "A5 portrait" },
  { key: "a5-landscape", label: "A5 Landscape", value: "A5 landscape" },
];

const PrintDropdownAction = ({
  printText,
  orderId,
  exchangeToken,
  facilityId,
  onSelect,
}: any) => {
  console.log(exchangeToken);
  const [loading, setLoading] = useState<boolean>(false);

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

  async function getDataFromOrder(
    orderId: string,
    token: string,
    facilityId: string
  ) {
    try {
      let authToken: any = token;
      if (!token) {
        authToken = localStorage.getItem("exchangeToken");
      }
      const order: any = await ordersService.getOrderByOrderId(
        orderId,
        facilityId,
        authToken
      );
      let userSignature: any = {};
      let cancelledItemsFromOrders: boolean = false;
      let headerPref: string = "";
      let footerContentPref: string = "";
      let hasConsultation: boolean = false;
      let creditNoteLineItemData: any[] = [];
      let totalCreditAmt: number = 0;
      const objOrderData: any = order?.data?.order;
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
        PREFERENCE_TYPES.PRINT_LOGOS,
        authToken,
        facilityId
      );
      headerPref = getScopes?.preferenceInfo?.headerLogo;
      footerContentPref = getScopes?.preferenceInfo?.footerLogo;
      const invoiceInfo = await ordersService.getInvoiceByOrderIdwithToken(
        orderId,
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
        orderId,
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
      };
    } catch (error: any) {
      console.error("Fetch error:", error);
    }
  }

  function isFloat(n: any) {
    return Number(n) === n && n % 1 !== 0;
  }

  const caclculateCGSTAmt = (item: any) => {
    let taxValue =
      (item?.taxGroup?.taxes[
        item?.taxGroup?.taxes.length - item?.taxGroup?.taxes.length
      ].taxPercentage /
        100) *
      (item?.unitPrice * item?.quantity -
        (item?.price -
          (item?.priceAfterDiscount ? item?.priceAfterDiscount : item?.price)));
            if (isNaN(taxValue)) {
                return "0.00";
            } else {
                if (isFloat(taxValue)) {
                  return Number(taxValue).toFixed(2);
                } else {
                  return taxValue + ".00";
                }
            }
  };

  const calculateSGSTAmt = (item: any) => {
    let taxValue =
      (item?.taxGroup?.taxes[
        item?.taxGroup?.taxes.length <= 2
          ? item?.taxGroup?.taxes.length - 1
          : item?.taxGroup?.taxes.length - 2
      ].taxPercentage /
        100) *
      (item?.unitPrice * item?.quantity -
        (item?.price -
          (item?.priceAfterDiscount ? item?.priceAfterDiscount : item?.price)));
    if (isNaN(taxValue)) {
        return "0.00";
    } else {
        if (isFloat(taxValue)) {
          return Number(taxValue).toFixed(2);
        } else {
          return taxValue + ".00";
        }
    }
  };

  async function generatePDF(type: any, printInfo: any) {
    try {
      console.log("Generating PDF for:", printInfo, type);
      const {
        headerPref,
        invoiceData,
        objOrderData,
        footerContentPref,
        hasConsultation,
        userSignature,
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
        orientation: type.split(" ")[1],
        unit: "mm",
        format: type.split(" ")[0].toLowerCase(),
      });

      const logoBase64 = await convertImageUrlToBase64(headerPref || "");
      let items: any = invoiceData
        ? invoiceData.lineItems.map((lineItem: any, index: number) => [
            `${index + 1}`,
            lineItem?.chargeHeadInfo?.chargeHeadName,
            `${lineItem.itemName}`,
            lineItem?.group?.sacNumber || "--",
            lineItem.quantity,
            isFloat(lineItem?.unitPrice)
              ? Number(lineItem?.unitPrice).toFixed(2)
              : Number(lineItem?.unitPrice) + ".00" || "0.00",
            isFloat(
              lineItem?.unitPrice * lineItem?.quantity -
                (lineItem?.priceAfterDiscount
                  ? lineItem?.price - lineItem?.priceAfterDiscount
                  : lineItem?.price - lineItem?.price)
            )
              ? Number(
                  lineItem?.unitPrice * lineItem?.quantity -
                    (lineItem?.priceAfterDiscount
                      ? lineItem?.price - lineItem?.priceAfterDiscount
                      : lineItem?.price - lineItem?.price)
                ).toFixed(2)
              : lineItem?.unitPrice * lineItem?.quantity -
                  (lineItem?.priceAfterDiscount
                    ? lineItem?.price - lineItem?.priceAfterDiscount
                    : lineItem?.price - lineItem?.price) +
                  ".00" || "0.00",
            isFloat(lineItem?.discountAmount)
              ? Number(lineItem?.discountAmount).toFixed(2)
              : lineItem?.discountAmount > 0
              ? lineItem?.discountAmount + ".00"
              : "0.00",
            isFloat(
              lineItem?.taxAfterDiscount
                ? lineItem?.taxAfterDiscount
                : lineItem?.taxAmount
            )
              ? Number(
                  lineItem?.taxAfterDiscount
                    ? lineItem?.taxAfterDiscount
                    : lineItem?.taxAmount
                ).toFixed(2)
              : Number(
                  lineItem?.taxAfterDiscount
                    ? lineItem?.taxAfterDiscount
                    : lineItem?.taxAmount
                ) + ".00" || "0.00", // renderTax("taxRate", lineItem, "rate"),
            `${
              lineItem?.taxGroup?.taxes[
                lineItem?.taxGroup?.taxes.length -
                  lineItem?.taxGroup?.taxes.length
              ].taxPercentage
            }%`,
            caclculateCGSTAmt(lineItem),
            `${
              lineItem?.taxGroup?.taxes[
                lineItem?.taxGroup?.taxes.length <= 2
                  ? lineItem?.taxGroup?.taxes.length - 1
                  : lineItem?.taxGroup?.taxes.length - 2
              ].taxPercentage
            }%`,
            calculateSGSTAmt(lineItem),
            isFloat(Number(lineItem?.totalAfterDiscount))
              ? Number(lineItem?.totalAfterDiscount).toFixed(2)
              : Number(lineItem?.totalAfterDiscount) + ".00" || "0.00",
          ])
        : objOrderData.lineItems.map((lineItem: any, index: number) => [
            `${index + 1}`,
            lineItem?.departmentInfo?.departmentName,
            `${lineItem.itemName}`,
            lineItem?.group?.sacNumber || "--",
            lineItem.quantity,
            isFloat(lineItem?.unitPrice)
              ? Number(lineItem?.unitPrice).toFixed(2)
              : Number(lineItem?.unitPrice) + ".00" || "0.00",
            isFloat(
              lineItem?.unitPrice * lineItem?.quantity -
                (lineItem?.priceAfterDiscount
                  ? lineItem?.price - lineItem?.priceAfterDiscount
                  : lineItem?.price - lineItem?.price)
            )
              ? Number(
                  lineItem?.unitPrice * lineItem?.quantity -
                    (lineItem?.priceAfterDiscount
                      ? lineItem?.price - lineItem?.priceAfterDiscount
                      : lineItem?.price - lineItem?.price)
                ).toFixed(2)
              : lineItem?.unitPrice * lineItem?.quantity -
                  (lineItem?.priceAfterDiscount
                    ? lineItem?.price - lineItem?.priceAfterDiscount
                    : lineItem?.price - lineItem?.price) +
                  ".00" || "0.00",
            isFloat(lineItem?.discountAmount)
              ? Number(lineItem?.discountAmount).toFixed(2)
              : lineItem?.discountAmount > 0
              ? lineItem?.discountAmount + ".00"
              : "0.00",
            isFloat(
              lineItem?.taxAfterDiscount
                ? lineItem?.taxAfterDiscount
                : lineItem?.taxAmount
            )
              ? Number(
                  lineItem?.taxAfterDiscount
                    ? lineItem?.taxAfterDiscount
                    : lineItem?.taxAmount
                ).toFixed(2)
              : Number(
                  lineItem?.taxAfterDiscount
                    ? lineItem?.taxAfterDiscount
                    : lineItem?.taxAmount
                ) + ".00" || "0.00", // renderTax("taxRate", lineItem, "rate"),
            `${
              lineItem?.taxGroup?.taxes[
                lineItem?.taxGroup?.taxes.length -
                  lineItem?.taxGroup?.taxes.length
              ].taxPercentage
            }%`,
            caclculateCGSTAmt(lineItem),
            `${
              lineItem?.taxGroup?.taxes[
                lineItem?.taxGroup?.taxes.length <= 2
                  ? lineItem?.taxGroup?.taxes.length - 1
                  : lineItem?.taxGroup?.taxes.length - 2
              ].taxPercentage
            }%`,
            calculateSGSTAmt(lineItem),
            isFloat(Number(lineItem?.totalAfterDiscount))
              ? Number(lineItem?.totalAfterDiscount).toFixed(2)
              : Number(lineItem?.totalAfterDiscount) + ".00" || "0.00",
          ]);
      let itemsHead: any = [
        "#",
        "Department",
        "Description of Service",
        "SAC Code",
        "Qty",
        "Rate",
        "Gross Value",
        "Discount",
        "Tax",
        "CGST Rate",
        "CGST Amt",
        "SGST/UTGST Rate",
        "SGST/UTGST Amt",
        "Net Value",
      ];
      if (objOrderData?.orderType === OrderType.CORPORATE_AGREEMENT) {
        itemsHead = [
          "#",
          "Department",
          "Description of Service",
          "SAC Code",
          "Qty",
          "Rate",
          "Gross Value",
          "Discount",
          "Sponsored Amt(%)",
          "Tax",
          "CGST Rate",
          "CGST Amt",
          "SGST/UTGST Rate",
          "SGST/UTGST Amt",
          "Net Value",
        ];
        items = invoiceData
          ? invoiceData.lineItems.map((lineItem: any, index: number) => [
              `${index + 1}`, // index
              lineItem?.chargeHeadInfo?.chargeHeadName, // charge-head
              `${lineItem.itemName}`, // item-name
              lineItem?.group?.sacNumber || "--", // sac-number
              lineItem.quantity, // quantity
              isFloat(lineItem?.unitPrice) // Rate
                ? Number(lineItem?.unitPrice).toFixed(2)
                : Number(lineItem?.unitPrice) + ".00" || "0.00",
              isFloat(
                lineItem?.unitPrice * lineItem?.quantity -
                  (lineItem?.priceAfterDiscount
                    ? lineItem?.price - lineItem?.priceAfterDiscount
                    : lineItem?.price - lineItem?.price)
              )
                ? Number(
                    lineItem?.unitPrice * lineItem?.quantity -
                      (lineItem?.priceAfterDiscount
                        ? lineItem?.price - lineItem?.priceAfterDiscount
                        : lineItem?.price - lineItem?.price)
                  ).toFixed(2)
                : lineItem?.unitPrice * lineItem?.quantity -
                    (lineItem?.priceAfterDiscount
                      ? lineItem?.price - lineItem?.priceAfterDiscount
                      : lineItem?.price - lineItem?.price) +
                    ".00" || "0.00", // gross-amount
              isFloat(lineItem?.discountAmount)
                ? Number(lineItem?.discountAmount).toFixed(2)
                : lineItem?.discountAmount > 0
                ? lineItem?.discountAmount + ".00"
                : "0.00", // discount
              `${
                isFloat(lineItem?.sponsorshipAmount)
                  ? Number(lineItem?.sponsorshipAmount).toFixed(2)
                  : lineItem?.sponsorshipAmount > 0
                  ? lineItem?.sponsorshipAmount + ".00"
                  : "0.00"
              } (${lineItem?.sponsorshipInfo?.sponsorship}%)`,
              isFloat(
                lineItem?.taxAfterDiscount
                  ? lineItem?.taxAfterDiscount
                  : lineItem?.taxAmount
              )
                ? Number(
                    lineItem?.taxAfterDiscount
                      ? lineItem?.taxAfterDiscount
                      : lineItem?.taxAmount
                  ).toFixed(2)
                : Number(
                    lineItem?.taxAfterDiscount
                      ? lineItem?.taxAfterDiscount
                      : lineItem?.taxAmount
                  ) + ".00" || "0.00", // tax
              `${
                lineItem?.taxGroup?.taxes[
                  lineItem?.taxGroup?.taxes.length -
                    lineItem?.taxGroup?.taxes.length
                ].taxPercentage || "0.00"
              }%`,
              caclculateCGSTAmt(lineItem) || "0.00",
              `${
                lineItem?.taxGroup?.taxes[
                  lineItem?.taxGroup?.taxes.length <= 2
                    ? lineItem?.taxGroup?.taxes.length - 1
                    : lineItem?.taxGroup?.taxes.length - 2
                ].taxPercentage || "0.00"
              }%`,
              calculateSGSTAmt(lineItem) || "0.00",
              isFloat(Number(lineItem?.totalAfterDiscount))
                ? Number(lineItem?.totalAfterDiscount).toFixed(2)
                : Number(lineItem?.totalAfterDiscount) + ".00" || "0.00",
            ])
          : objOrderData.lineItems.map((lineItem: any, index: number) => [
              `${index + 1}`,
              lineItem?.departmentInfo?.departmentName,
              `${lineItem.itemName}`,
              lineItem?.group?.sacNumber || "--",
              lineItem.quantity,
              isFloat(lineItem?.unitPrice)
                ? Number(lineItem?.unitPrice).toFixed(2)
                : Number(lineItem?.unitPrice) + ".00" || "0.00",
              isFloat(
                lineItem?.unitPrice * lineItem?.quantity -
                  (lineItem?.priceAfterDiscount
                    ? lineItem?.price - lineItem?.priceAfterDiscount
                    : lineItem?.price - lineItem?.price)
              )
                ? Number(
                    lineItem?.unitPrice * lineItem?.quantity -
                      (lineItem?.priceAfterDiscount
                        ? lineItem?.price - lineItem?.priceAfterDiscount
                        : lineItem?.price - lineItem?.price)
                  ).toFixed(2)
                : lineItem?.unitPrice * lineItem?.quantity -
                    (lineItem?.priceAfterDiscount
                      ? lineItem?.price - lineItem?.priceAfterDiscount
                      : lineItem?.price - lineItem?.price) +
                    ".00" || "0.00",
              isFloat(lineItem?.discountAmount)
                ? Number(lineItem?.discountAmount).toFixed(2)
                : lineItem?.discountAmount > 0
                ? lineItem?.discountAmount + ".00"
                : "0.00",
              isFloat(
                lineItem?.taxAfterDiscount
                  ? lineItem?.taxAfterDiscount
                  : lineItem?.taxAmount
              )
                ? Number(
                    lineItem?.taxAfterDiscount
                      ? lineItem?.taxAfterDiscount
                      : lineItem?.taxAmount
                  ).toFixed(2)
                : Number(
                    lineItem?.taxAfterDiscount
                      ? lineItem?.taxAfterDiscount
                      : lineItem?.taxAmount
                  ) + ".00" || "0.00", // renderTax("taxRate", lineItem, "rate"),
              `${
                lineItem?.taxGroup?.taxes[
                  lineItem?.taxGroup?.taxes.length -
                    lineItem?.taxGroup?.taxes.length
                ].taxPercentage
              }%`,
              caclculateCGSTAmt(lineItem),
              `${
                lineItem?.taxGroup?.taxes[
                  lineItem?.taxGroup?.taxes.length <= 2
                    ? lineItem?.taxGroup?.taxes.length - 1
                    : lineItem?.taxGroup?.taxes.length - 2
                ].taxPercentage
              }%`,
              calculateSGSTAmt(lineItem),
              isFloat(Number(lineItem?.totalAfterDiscount))
                ? Number(lineItem?.totalAfterDiscount).toFixed(2)
                : Number(lineItem?.totalAfterDiscount) + ".00" || "0.00",
            ]);
      }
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

        // Barcode
        const barcodeValue =
          objOrderData?.customerInfo?.appUserDisplayId ?? "UNKNOWN";
        const barcodeImg = generateBarcodeBase64(barcodeValue);
        const barcodeWidth = 40;
        const barcodeHeight = 12;
        const barcodeX = paddingX;
        const barcodeY = imageY + imageHeight + 2;
        // Draw barcode image
        doc.addImage(
          barcodeImg,
          "PNG",
          barcodeX,
          barcodeY,
          barcodeWidth,
          barcodeHeight
        );
        // Draw barcode text below it
        doc.setFontSize(6);
        doc.setFont("helvetica", "normal");
        doc.text(barcodeValue, barcodeX + 10, barcodeY + barcodeHeight + 1); // 4mm below barcode

        // Title aligned to vertical center of barcode
        const titleY = barcodeY + barcodeHeight / 2 + 2;
        doc.setFontSize(type.split(" ")[0].toLowerCase() === "a5" ? 8 : 12);
        doc.setFont("helvetica", "bold");
        doc.text("Bill Invoice", pageWidth / 2, titleY, { align: "center" });

        // Line below title/barcode section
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
              userSignature?.user_metadata?.fullName || "--"
            })`,
            pageWidth - marginX,
            signatureY,
            { align: "right" }
          );

          // Note - JUST inside the bottom of image

          //   if (hasConsultation) {
          const noteY = imageY; // 6px above image bottom
          doc.setFont("helvetica", "normal");
          doc.text(
            "Consultation validity is only 7 days from the date of Bill Generation.",
            marginX,
            noteY
          );

          //   }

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
            invoiceData?.customerInfo?.appUserInfo?.fullName ||
            objOrderData?.customerInfo?.appUserInfo?.fullName
              ? invoiceData?.customerInfo?.appUserInfo?.fullName ||
                objOrderData?.customerInfo?.appUserInfo?.fullName
              : "--",
          ],
          [
            "Age / Gender:",
            `${
              invoiceData?.customerInfo?.appUserInfo?.dobInEpoch ||
              objOrderData?.customerInfo?.appUserInfo?.dobInEpoch
                ? getAgeFromEpoch(
                    dateNew(
                      invoiceData?.customerInfo?.appUserInfo?.dobInEpoch ||
                        objOrderData?.customerInfo?.appUserInfo?.dobInEpoch
                    )
                  )
                : "0"
            } / ${
              invoiceData?.customerInfo?.appUserInfo.gender ||
              objOrderData?.customerInfo?.appUserInfo?.gender
                ? invoiceData?.customerInfo?.appUserInfo?.gender ||
                  objOrderData?.customerInfo?.appUserInfo?.gender
                : "--"
            }`,
          ],
          [
            "Contact No:",
            invoiceData?.customerInfo?.appUserInfo?.mobileNumber ||
            objOrderData?.customerInfo?.appUserInfo?.mobileNumber
              ? invoiceData?.customerInfo?.appUserInfo?.mobileNumber ||
                objOrderData?.customerInfo?.appUserInfo?.mobileNumber
              : "--",
          ],
          [
            "UHID:",
            invoiceData?.customerInfo?.appUserDisplayId ||
            objOrderData?.customerInfo?.appUserDisplayId
              ? invoiceData?.customerInfo?.appUserDisplayId ||
                objOrderData?.customerInfo?.appUserDisplayId
              : "--",
          ],
          [
            "Address:",
            invoiceData?.customerInfo?.appUserInfo?.temporaryAddress?.address &&
            objOrderData?.customerInfo?.appUserInfo?.temporaryAddress
              ?.address !== "undefined"
              ? invoiceData?.customerInfo?.appUserInfo?.temporaryAddress
                  ?.address ||
                objOrderData?.customerInfo?.appUserInfo?.temporaryAddress
                  ?.address
              : "--",
          ],
        ];
        if (objOrderData?.orderType === OrderType.CORPORATE_AGREEMENT) {
          leftBodyInfo = [
            ...leftBodyInfo,
            ["Corporate:", objOrderData?.employerInfo?.employerName],
            ["Plan:", objOrderData?.agreementInfo?.agreementName],
          ];
        }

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
              objOrderData?.orderBillId ? objOrderData?.orderBillId : "--",
            ],
            [
              "Bill/Reg Date:",
              formatUnixToDDMMYYYYWithTime(
                objOrderData?.metaInfo?.createdAt || invoiceData?.createdAt
              ),
            ],
            [
              "Referred By:",
              invoiceData?.referralInfo?.referralName ||
              objOrderData?.referralInfo?.referralName
                ? invoiceData?.referralInfo?.referralName ||
                  objOrderData?.referralInfo?.referralName
                : "--",
            ],
            [
              "Prescribed Doctor:",
              objOrderData?.prescribedInfo?.doctorName
                ? objOrderData?.prescribedInfo?.doctorName
                : "--",
            ],
            [
              "Emp No/ Auth Code:",
              objOrderData?.employerInfo?.employeeId
                ? objOrderData?.employerInfo?.employeeId
                : "--",
            ],
            [
              "Center:",
              invoiceData?.facilityInfo?.facilityName ||
              objOrderData?.facilityInfo?.facilityName
                ? invoiceData?.facilityInfo?.facilityName ||
                  objOrderData?.facilityInfo?.facilityName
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

      const paymentOptions = objOrderData.payments.map(
        (payment: any, index: number) => [
          formatUnixToDDMMYYYY(payment.paymentDate),
          payment?.paymentDisplayId ? payment?.paymentDisplayId : "--",
          payment?.paymentMethod ? payment?.paymentMethod : "--",
          payment?.paymentAmount
            ? (payment?.paymentAmount / 100).toFixed(2)
            : "00",
        ]
      );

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
          body:
            paymentOptions?.length > 0
              ? paymentOptions
              : [["No Payment Details Found.", "--", "--", "0.00"]],
          styles: {
            fontSize: type.split(" ")[0].toLowerCase() === "a5" ? 6 : 8,
            lineColor: 0,
          },
          headStyles: {
            fontStyle: "bold",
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
        const tableHeight = tableEndY - tableStartY;
        const summaryBlockHeight = 18; // 3 lines × 6px line height
        const summaryStartY =
          tableStartY +
          (tableHeight > summaryBlockHeight
            ? (tableHeight - summaryBlockHeight) / 2
            : 0) +
          2;

        // Amount Summary - Center aligned vertically to table
        doc.setFontSize(type.split(" ")[0].toLowerCase() === "a5" ? 6 : 8);
        doc.setFont("helvetica", "bold");

        doc.text("Bill Amount:", rightColumnX, summaryStartY);
        doc.text(
          `${Number(objOrderData?.totalAfterDiscount).toFixed(2)} /-`,
          pageWidth - marginX,
          summaryStartY,
          {
            align: "right",
          }
        );

        doc.text("Total Discount:", rightColumnX, summaryStartY + 4);
        doc.text(
          `${Number(
            objOrderData?.totalAmount - objOrderData?.totalAfterDiscount
          ).toFixed(2)} /-` || "0.00",
          pageWidth - marginX,
          summaryStartY + 4,
          {
            align: "right",
          }
        );

        doc.text("Patient Payment:", rightColumnX, summaryStartY + 8);
        doc.text(
          `${Number(localTotalPaidAmount).toFixed(2)} /-`,
          pageWidth - marginX,
          summaryStartY + 8,
          {
            align: "right",
          }
        );
        doc.text("Amount Paid:", rightColumnX, summaryStartY + 12);
        doc.text(
          `${Number(localTotalPaidAmount).toFixed(2)} /-`,
          pageWidth - marginX,
          summaryStartY + 12,
          {
            align: "right",
          }
        );

        // In Words - Below the full block
        const belowBlockY = Math.max(
          tableEndY,
          summaryStartY + summaryBlockHeight
        );

        doc.setFont("helvetica", "normal");
        doc.text(
          `In Words: ${number2text(Number(localTotalPaidAmount))}`,
          marginX,
          belowBlockY + 4
        );
      };

      autoTable(doc, {
        head: [itemsHead],
        body: items,
        columnStyles: {
          2: { cellWidth: type.split(" ")[0].toLowerCase() === "a5" ? 20 : 40 }, // "Description of Service"
          // add more indexes if needed
        },
        styles: {
          fontSize: type.split(" ")[0].toLowerCase() === "a5" ? 6 : 8,
          overflow: "linebreak",
          lineWidth: 0.1,
          lineColor: 0,
          cellPadding: 2,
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
        },
        theme: "grid",
        didDrawPage: () => {
          addHeader();
          addFooter(footerHeight);
        },
      });

      const paymentSectionStartY = doc.lastAutoTable.finalY + 2;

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
    let result: any = await getDataFromOrder(
      orderId,
      exchangeToken,
      facilityId
    );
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
      res = "zero";
    }
    return res;
  }

  return (
    <Dropdown overlay={menu} trigger={["click"]}>
      <Button
        loading={loading}
        style={{ height: "38px" }}
        className="text-white font-semibold rounded-md bg-blue-700 border-blue-700"
      >
        {printText} <DownOutlined />
      </Button>
    </Dropdown>
  );
};

export default PrintDropdownAction;
