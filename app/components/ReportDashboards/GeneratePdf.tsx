import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import moment from "moment";

import { registerTitilliumFont } from "../../public/fonts/TitilliumWeb";
import { registerTitilliumSemiBoldFont } from "../../public/fonts/TitilliumWeb-Bold";
import { BILL_TYPE, PAYMENT_MODES } from "../../constants";
import {
  formatUnixToDDMMYYYYWithTime,
  roundToTwo,
} from "../../utilities/commons";

registerTitilliumFont();
registerTitilliumSemiBoldFont();

const generatePDFForDayBook = (
  data: any,
  dateFilters: any,
  selectedReport: any,
  loggedInUser: any
) => {
  const doc = new jsPDF("p", "mm", "a4");
  const pageWidth = doc.internal.pageSize.getWidth();

  const dateFrom = moment(dateFilters[0])
    .startOf("day")
    .format("DD-MM-YYYY, hh:mm A");
  const dateTo = moment(dateFilters[1])
    .endOf("day")
    .format("DD-MM-YYYY, hh:mm A");

  // --- HEADER ---
  doc.setFontSize(14);
  doc.setFont("TitilliumWeb-SemiBold", "bold");
  doc.text(
    `${
      selectedReport.reportTemplateName?.includes("Pharmacy") ? "Pharmacy " : ""
    }Collection Report`,
    pageWidth / 2,
    10,
    { align: "center" }
  );
  doc.setFontSize(8);
  doc.setFont("TitilliumWeb-Regular", "normal");
  doc.text(`From: ${dateFrom}  To: ${dateTo}`, pageWidth / 2, 14, {
    align: "center",
  });
  doc.text(
    `Facility: ${loggedInUser?.decodedTokenInfo?.facility?.facilityName}`,
    pageWidth / 2,
    18,
    { align: "center" }
  );
  doc.line(10, 20, pageWidth - 10, 20);
  doc.text(`User Collection Summary`, 10, 23);
  const textWidth = doc.getTextWidth(`User Collection Summary`);
  doc.setLineWidth(0.2); // line thickness
  doc.line(10, 23.5, 10 + textWidth, 23.5);
  let yPosition = 25;

  // --- PAYMENT METHOD SUMMARY ---
  const paymentMethodSummary = calculatePaymentMethodSummary(data);
  if (paymentMethodSummary?.length) {
    // Step 1: Group by username
    const groupedData = paymentMethodSummary.reduce((acc, curr) => {
      const username = curr.username || "Not Available";
      if (!acc[username]) acc[username] = [];
      acc[username].push(curr);
      return acc;
    }, {});

    // Step 2: Prepare data for AutoTable with grouping info
    const tableData: any = [];
    const rowSpans: any = [];

    Object.entries(groupedData).forEach(([username, rows]: any) => {
      rows.forEach((row: any, i: number) => {
        tableData.push([
          i === 0 ? username : "", // only show username on the first row
          row.paymentMode,
          formatAmount(roundToTwo(row.creditAmount) || 0),
          formatAmount(roundToTwo(row.debitAmount) || 0),
          formatAmount(roundToTwo(row.creditAmount - row.debitAmount) || 0),
        ]);
      });
      const userTotalCredit = rows.reduce(
        (sum: number, r: any) => sum + (r.creditAmount || 0),
        0
      );
      const userTotalDebit = rows.reduce(
        (sum: number, r: any) => sum + (r.debitAmount || 0),
        0
      );
      tableData.push([
        "", // empty username cell for total row
        "Subtotal",
        formatAmount(roundToTwo(userTotalCredit)),
        formatAmount(roundToTwo(userTotalDebit)),
        formatAmount(roundToTwo(userTotalCredit - userTotalDebit)),
      ]);
      // record the span info
      rowSpans.push({
        startIndex: tableData.length - rows.length,
        span: rows.length,
      });
    });
    const totalCredit = paymentMethodSummary.reduce(
      (sum, p) => sum + (p.creditAmount || 0),
      0
    );
    const totalDebit = paymentMethodSummary.reduce(
      (sum, p) => sum + (p.debitAmount || 0),
      0
    );
    const netTotal = totalCredit - totalDebit;
    tableData.push([
      "Total", // label in first cell
      "", // empty payment mode
      formatAmount(roundToTwo(totalCredit)),
      formatAmount(roundToTwo(totalDebit)),
      formatAmount(roundToTwo(netTotal)),
    ]);
    // Step 3: Render table with simulated merged cells
    autoTable(doc, {
      startY: yPosition,
      head: [["User", "Payment Method", "Credit", "Debit", "Net Total"]],
      body: tableData,
      theme: "grid",
      headStyles: {
        fillColor: [220, 220, 220],
        textColor: 0,
        fontStyle: "bold",
        lineWidth: 0.1,
        lineColor: 0,
      },
      styles: {
        fontSize: 8,
        overflow: "linebreak",
        lineWidth: 0.1,
        lineColor: 0,
        cellPadding: 1,
        halign: "center", // center align all by default
      },
      didParseCell: (data) => {
        const { row, column }: any = data;

        // Apply subtotal row styling (light gray)
        const rowText = row.raw?.[1]; // second column text
        if (data.section === "body" && rowText === "Subtotal") {
          data.cell.styles.fillColor = [245, 245, 245];
          data.cell.styles.fontStyle = "bold";
        }

        // Apply grand total row styling (medium gray)
        if (data.section === "body" && row.index === tableData.length - 1) {
          data.cell.styles.fillColor = [220, 220, 220];
          data.cell.styles.fontStyle = "bold";
        }

        // Center all numeric columns (Credit, Debit, Net Total)
        if (data.section === "body" && [2, 3, 4].includes(column.index)) {
          data.cell.styles.halign = "center";
        }

        // Center username column text vertically and horizontally
        if (data.section === "body" && column.index === 0) {
          data.cell.styles.valign = "middle";
          data.cell.styles.halign = "center";
        }
      },
      willDrawCell: (data) => {
        if (data.section === "body" && data.column.index === 0) {
          // Skip grand total row
          if (data.row.index === tableData.length - 1) return;

          const { cell, row }: any = data;
          const { x, width } = cell;
          const y = row.y;
          if (
            typeof x !== "number" ||
            typeof y !== "number" ||
            typeof width !== "number" ||
            typeof row.height !== "number"
          )
            return;

          const currentRowIndex = data.row.index;
          const mergeInfo = rowSpans.find(
            (r: any) =>
              currentRowIndex >= r.startIndex &&
              currentRowIndex < r.startIndex + r.span
          );

          if (!mergeInfo) return;

          // Remove inner cell borders for username
          data.cell.styles.lineWidth = 0;

          if (mergeInfo.startIndex === currentRowIndex) {
            const totalHeight = row.height * mergeInfo.span;
            try {
              doc.rect(x, y, width, totalHeight, "S");
              const text = cell.text[0] || "";
              doc.text(text, x + width / 2, y + totalHeight / 2, {
                align: "center",
                baseline: "middle",
              });
            } catch (err) {
              console.warn("Skipped rect draw due to invalid bounds:", err);
            }
          }

          if (mergeInfo.startIndex !== currentRowIndex) {
            data.cell.text = [];
          }
        }
      },
      didDrawPage: (dataArg: any) => (yPosition = dataArg.cursor.y + 6),
    });
  }

  // User Wise Collection Details
  doc.setFontSize(8);
  doc.setFont("TitilliumWeb-Regular", "normal");
  doc.text(`User Wise Collection Details:`, 10, yPosition);
  yPosition += 2;

  // --- GROUP PAYMENTS ---
  const groupedPayments: any = new Map();
  data?.forEach((paymentItem: any) => {
    const payment: any = paymentItem.paymentInfo;
    const resourceName = payment.fullName || "";
    const userName = payment.userName || "Not Available";
    const paymentMethod = payment?.paymentGateway || payment?.paymentMethod;
    const key = `${resourceName}-${paymentMethod}-${userName}`;
    if (!groupedPayments.has(key)) groupedPayments.set(key, []);
    let type =
      paymentItem?.billType ??
      (paymentItem?.refundedInfo ? "debit" : null) ??
      paymentItem?.transactionType ??
      (paymentItem?.orderType === "corporate_agreement" ? "Sponsor" : "Retail");
      if (type === "" && paymentItem?.orderCategory === "Self_Credit") {
        type = 'CASH_PARTIAL_PAYMENT'
      }
    groupedPayments.get(key).push({
      ...payment,
      receiptNumber:
        payment?.paymentDisplayId ||
        payment?.transactionDisplayId ||
        paymentItem?.transactionTypeReceiptNo,
      uhid: paymentItem?.customerInfo?.appUserDisplayId,
      type: type,
      billNumber:
        paymentItem?.orderBillId ||
        paymentItem?.refBillId ||
        paymentItem?.depositDisplayId ||
        paymentItem?.transactionTypeRefId,
      patientName: paymentItem?.customerInfo?.fullName,
      receiptAmount:
        (payment?.paymentAmount && payment?.paymentAmount / 100) ||
        payment?.refundedAmount ||
        (paymentItem?.transactionAmount &&
          Number(paymentItem?.transactionAmount) / 100),
    });
  });
  console.log(groupedPayments);
  let grandTotalCredit = 0;
  let grandTotalDebit = 0;
  let grandTotalAdjust = 0;
  // --- PROCESS EACH USER/RESOURCE ---
  groupedPayments.forEach((payments: any[], key: string) => {
    let [resourceName, paymentMethod, userName] = key.split("-");
    let creditPayments = payments.filter(
      (p) => p.type !== "debit" && paymentMethod !== "Deposit Service"
    );
    let debitPayments = payments.filter(
      (p) => p.type === "debit" && paymentMethod !== "Deposit Service"
    );
    let adjustPayments = payments.filter(
      (p) => paymentMethod === "Deposit Service"
    );
    if (paymentMethod === "medex_patientDeposit") {
      // remove duplicates based on receiptNumber
      creditPayments = Array.from(
        new Map(
          creditPayments.map((item) => [item.receiptNumber, item])
        ).values()
      );
      debitPayments = Array.from(
        new Map(
          creditPayments.map((item) => [item.receiptNumber, item])
        ).values()
      );
      // rename paymentMethod
      paymentMethod = "Deposit";
    }
    if (paymentMethod === "Deposit Service") {
      creditPayments = Array.from(
        new Map(
          adjustPayments.map((item) => [item.receiptNumber, item])
        ).values()
      );
      adjustPayments = Array.from(
        new Map(
          adjustPayments.map((item) => [item.receiptNumber, item])
        ).values()
      );
    }
    // --- Bill Receipts (Credit) ---
    if (creditPayments.length > 0) {
      yPosition = createPaymentTable(
        doc,
        creditPayments,
        "Credit",
        resourceName,
        paymentMethod,
        userName,
        yPosition
      );
      const creditTotal = creditPayments.reduce(
        (sum, p) => sum + (p.receiptAmount || 0),
        0
      );
      grandTotalCredit += creditTotal;
      doc.setFont("TitilliumWeb-SemiBold", "bold");
      doc.text(
        `Subtotal Credit: ${formatAmount(creditTotal)}`,
        pageWidth - 14,
        yPosition,
        { align: "right" }
      );
      yPosition += 10;
    }

    // --- Bill Refunds (Debit) ---
    if (debitPayments.length > 0) {
      yPosition = createPaymentTable(
        doc,
        debitPayments,
        "Debit",
        resourceName,
        paymentMethod,
        userName,
        yPosition
      );
      const debitTotal = debitPayments.reduce(
        (sum, p) => sum + (p.receiptAmount || 0),
        0
      );
      grandTotalDebit += debitTotal;
      doc.setFont("TitilliumWeb-SemiBold", "bold");
      doc.text(
        `Subtotal Debit: -${formatAmount(debitTotal)}`,
        pageWidth - 14,
        yPosition,
        { align: "right" }
      );
      yPosition += 10;
    }

    // --- Bill Adjust (Deposit Service) ---
    if (adjustPayments.length > 0) {
      yPosition = createPaymentTable(
        doc,
        adjustPayments,
        "Adjust",
        resourceName,
        paymentMethod,
        userName,
        yPosition
      );
      const adjustTotal = adjustPayments.reduce(
        (sum, p) => sum + (p.receiptAmount || 0),
        0
      );
      grandTotalAdjust += adjustTotal;
      doc.setFont("TitilliumWeb-SemiBold", "bold");
      doc.text(
        `Subtotal Adjust: -${formatAmount(adjustTotal)}`,
        pageWidth - 14,
        yPosition,
        { align: "right" }
      );
      yPosition += 10;
    }
  });

  // --- GRAND TOTAL ---
  const netTotal = grandTotalCredit - grandTotalDebit - grandTotalAdjust;
  doc.setFontSize(12);
  doc.setFont("TitilliumWeb-SemiBold", "bold");
  doc.text(
    `Grand Total Collection: ${formatAmount(netTotal)}`,
    pageWidth - 14,
    yPosition + 10,
    { align: "right" }
  );

  doc.save(`DayBookReport_${dateFrom}_to_${dateTo}.pdf`);
};

// --- CREATE TABLE FUNCTION ---
function createPaymentTable(
  doc: jsPDF,
  payments: any[],
  type: "Credit" | "Debit" | "Adjust",
  resourceName: string,
  paymentMethod: string,
  userName: string,
  startY: number
) {
  // Prepare body rows
  const body = payments.map((p) => [
    formatUnixToDDMMYYYYWithTime(
      p.paymentDate || p.transactionDate || p.createdAt
    ),
    p.receiptNumber || "--",
    getReceiptTypeLabel(p.type),
    p.uhid || "--",
    p.billNumber || "--",
    p.patientName || "--",
    `${type === "Debit" ? "-" : ""}${formatAmount(p.receiptAmount)}`,
  ]);

  // AutoTable rendering
  autoTable(doc, {
    startY,
    head: [
      // First row: title spanning all columns
      [
        {
          content: `${type} - User: ${userName} (${resourceName}) - Payment Mode: ${getPaymentModeLabel(
            paymentMethod
          )}`,
          colSpan: 7, // span all columns
          styles: {
            halign: "center",
            fontStyle: "bold",
            fillColor:
              type === "Credit"
                ? [220, 255, 220]
                : type === "Debit"
                ? [255, 220, 220]
                : [220, 220, 255],
          },
        },
      ],
      // Second row: column headers
      [
        "Payment",
        "Receipt No.",
        "Type",
        "MR No",
        "Bill No.",
        "Patient Name",
        "Amount",
      ],
    ],
    body,
    theme: "grid",
    headStyles: {
      fillColor: [240, 240, 240], // light gray for actual header row
      fontStyle: "bold",
      textColor: 0,
      halign: "center",
      lineWidth: 0.1,
      lineColor: 0,
    },
    styles: {
      fontSize: 8,
      overflow: "linebreak",
      cellPadding: 1,
      lineWidth: 0.1,
      lineColor: 0,
      halign: "center", // center all body text
      valign: "middle",
    },
    didDrawPage: (dataArg: any) => {
      startY = dataArg.cursor.y + 6;
    },
  });

  return startY;
}

// --- HELPERS ---
function formatAmount(amount: number): string {
  return Number(amount).toFixed(2);
}

function getPaymentModeLabel(paymentMethod: any) {
  const mapping: Record<string, string> = {
    GPAY: PAYMENT_MODES.GPAY,
    PINELABS: PAYMENT_MODES.PINELABS,
    UPI: PAYMENT_MODES.UPI,
    PAYTM: PAYMENT_MODES.PAYTM,
    CREDIT_CARD: PAYMENT_MODES.CREDIT_CARD,
    DEBIT_CARD: PAYMENT_MODES.DEBIT_CARD,
    REFUND: PAYMENT_MODES.DEPOSIT,
    NEFT: PAYMENT_MODES.NEFT,
    PATIENTFINANCE: PAYMENT_MODES.PATIENTFINANCE,
    DEPOSIT: PAYMENT_MODES.DEPOSIT,
    NETBANKING: PAYMENT_MODES.NETBANKING,
    LOYALTYPOINT: PAYMENT_MODES.LOYALTYPOINT,
    CARD: PAYMENT_MODES.CARD,
    MEDEX_WALLET: PAYMENT_MODES.MEDEX_WALLET,
    DEPOSITSERVICE: PAYMENT_MODES.DEPOSITSERVICE,
    Bill_Credit: PAYMENT_MODES.Bill_Credit,
    DEPOSIT_Credit: PAYMENT_MODES.DEPOSIT_Credit,
    SELF_REFUND: PAYMENT_MODES.SELF_REFUND,
    RAZORPAY: PAYMENT_MODES.RAZORPAY,
    BAJAJFINANCE: PAYMENT_MODES.BAJAJFINANCE,
    EARLYFINANCE: PAYMENT_MODES.EARLYFINANCE,
    UPIPAYMENT: PAYMENT_MODES.UPIPAYMENT,
    PAYMENT_GATEWAY: PAYMENT_MODES.PAYMENT_GATEWAY,
  };
  return mapping[paymentMethod] || paymentMethod;
}

function getReceiptTypeLabel(type: string): string {
  switch (type) {
    case "CASH_PARTIAL_PAYMENT":
      return "Cash Partial";
    case "full":
    case "CASH_FULL_PAYMENT":
      return "Cash Full";
    case "SPONSOR_BILL_INVOICE":
      return "Sponsor";
    case "debit":
      return "Debit";
    case "credit":
      return "Credit";
    case "Sponsor":
      return "Sponsor";
    case "Retail":
      return "Retail";
    default:
      return "--";
  }
}

function calculatePaymentMethodSummary(data: any) {
  console.log(data);
  const summary: any[] = [];
  data.forEach((item: any) => {
    let paymentInfo: any = item.paymentInfo;
    let findItemIndex: any = summary.findIndex(
      (user: any) =>
        user.username === paymentInfo?.userName &&
        user.paymentMode === paymentInfo?.paymentGateway
    );
    let debitSum: number = 0;
    let creditSum: number = 0;
    if (item?.creditNoteDisplayId) {
      debitSum += paymentInfo?.refundedAmount;
    } else if (item?.orderBillId) {
      creditSum += paymentInfo?.paymentAmount / 100;
    } else if (item?.transactionType === "credit") {
      creditSum += paymentInfo?.paymentAmount / 100;
    } else if (item?.transactionType === "debit") {
      debitSum += paymentInfo?.paymentAmount / 100;
    }
    let obj: any = {
      username: paymentInfo?.userName,
      paymentMode: paymentInfo?.paymentGateway,
      creditAmount: creditSum,
      debitAmount: debitSum,
    };
    if (findItemIndex !== -1) {
      summary[findItemIndex] = {
        ...summary[findItemIndex],
        creditAmount: summary[findItemIndex].creditAmount + creditSum,
        debitAmount: summary[findItemIndex].debitAmount + debitSum,
      };
    } else {
      summary.push(obj);
    }
  });
  return summary;
}

export default generatePDFForDayBook;
