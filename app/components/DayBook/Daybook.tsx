
/* eslint-disable react-hooks/rules-of-hooks */
import "react-tabs/style/react-tabs.css";
import Loader from "../Billing/Loader";
import Select from "react-select";
import { useForm, Controller } from "react-hook-form";
import iamService from "../../services/iam.service";
import masterApprovalService from "../../services/master-approvals.service";
import { PREFERENCE_TYPES } from "../../constants";
import { DatePicker, Button } from "antd";
import moment from "moment";
import "antd/dist/antd.css";
import React, { useEffect, useState, useRef } from "react";
import usersService from "../../services/users.service";
import { useAppSelector } from "../../redux/hooks";
import Pagination from "../Billing/Pagination";
import Fuse from "fuse.js";
import { saveAs } from "file-saver";
import ordersService from "../../services/orders.service";
import { MedexOrdertransactionType } from "../../models/MedexOrder";
import { dateNew } from "../Billing/ReUsableFunctions";
const { RangePicker } = DatePicker;
const PDFDocument = require('pdfkit');
const fs = require('fs');

const doc = new PDFDocument();
const Daybook = (tableId: any) => {
  const {
    handleSubmit,
    control,
    getValues,
    reset,
    formState: { errors },
  } = useForm();

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  console.log("loggedInUser", loggedInUser)
  const selectInputRef: any = useRef();

  const [reportTypes, setReportType] = useState<any>([]);
  const [selectedReportType, setSelectedReportType] = useState<any>()
  const [allListOfReportCategory, setAllListOfReportCategory] = useState<any>([])
  const [resourceNameList, setResourceList] = useState<any>([]);
  const [tempCat, setTempCat] = useState<any>()
  const [totalPaymentAmount, setTotalPaymentAmount] = useState<any>()
  const [updatedTableData, setUpdatedTableData] = useState<any>()
  const [selectedReportTypeForTabledata, setSelectedReportCategoryForTableData] = useState<any>()
  const [reportTemplateColumns, setReportTemplateColumns] = useState<any>([]);
  const [selectedTemplateName, setSelectedTemplateName]=useState<any>()
  const [selectedTemplateId, setSelectedTemplateId] = useState<any>();
  const [modeOfPayment, setModeOfPayment] = useState<any>("")
  let [totalAmountTotal, setTotalAmountTotal] = useState<any>()
  const [userListForResourceName, setUserListForResourceName] = useState<any>()
  const [tempFilterDataByPaymentMode, setTempFilterDataByPaymentMode] = useState<any>()
  const [tableDataForMapping, setTableDataForMapping] = useState<any>([])
  const [beforeTableData, setBeforeTableData] = useState([])
  const [loading, setLoading] = useState<any>(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [data, setData] = useState<any>([])
  const [tableDataHidden, setTableDataHidden] = useState<any>(false)
  const [postPerPage, setPostPerPage] = useState(8);
  // const [tableId, setTableId] = useState('billChargeId');
  const DEFAULT_DATE_RANGE: any = [
    moment().startOf("day"),
    moment().endOf("day"),
  ];
  const [disablePrevious, setDisablePrevious] = useState(false);
  const [disableNext, setDisableNext] = useState(false);
  const [openCalendar, setOpenCalendar] = useState<boolean>(false);


  const [dateFilters, setDateFilters] = useState<any>({
    from: DEFAULT_DATE_RANGE[0].unix(),
    to: DEFAULT_DATE_RANGE[1].unix(),
  });
  const [patientName, setPatientName] = useState("");
  const [selectedDateRanges, setSelectedDateRanges] =
    useState<any>(DEFAULT_DATE_RANGE);

  const [reportTypeSelectedValue, setReportTypeSelectedValue] = useState<any>("")
  const [selectedReportCategoryValue, setSelectedReportCategoryValue] = useState<any>()
  let indexOfLastPost = currentPage * postPerPage;
  let indexOfFirstPost = indexOfLastPost - postPerPage;
  let currentPostInPage = beforeTableData.slice(
    indexOfFirstPost,
    indexOfLastPost
  );
  const getPreferanceListForReport = async () => {
    let preferanceExist = await iamService.getPreferences()
    console.log("preferanceList", preferanceExist?.data)
    const objData = preferanceExist?.data?.preferences?.filter((report: any) =>
      report?.preferenceType === PREFERENCE_TYPES?.REPORT_TEMPLATES
    )
    objData.filter((item: any) => {
      setReportType(item?.preferenceInfo?.templates)
      console.log("sfjfjjshfhsfhj", item)
    })

    let allListOfReportCategory: any = await masterApprovalService.getReportCategoryList();
    const unique = Array.from(new Set(allListOfReportCategory?.data?.reportTemplateList?.map((item: any) => item.reportTemplateCategory)));
 
    var modifiedCategories = unique.map((category: any) => category.replace(/_/g, ' '));

    var CategoryList: any = [];
    modifiedCategories.forEach(function (element) {
      CategoryList.push({ label: element, value: element })
    });
    // setAllListOfReportCategory(CategoryList)

    setSelectedReportCategoryValue(allListOfReportCategory?.data?.reportTemplateList?.[0]?.reportTemplateCategory)
    setSelectedTemplateName(allListOfReportCategory?.data?.reportTemplateList?.[0]?.reportTemplateName)
    setSelectedTemplateId(allListOfReportCategory?.data?.reportTemplateList?.[0]?.reportTemplateId)
    console.log("allListOfReportCategory",allListOfReportCategory?.data?.reportTemplateList)

    let selectedReport = await masterApprovalService.getSelectedReportInputFields(allListOfReportCategory?.data?.reportTemplateList?.[0]?.reportTemplateId);
    console.log(selectedReport?.data?.reportTemplate?.reportTemplateColumns, "selectedReport")
    setReportTemplateColumns(selectedReport?.data?.reportTemplateList?.[0]?.reportTemplateColumns)

    let reportBody: any = {};
    let reportTypeeeeee: any;
    if (loggedInUser.roles[0] === "facility_manager" || loggedInUser.roles[0] === "fm") {
      reportTypeeeeee = PREFERENCE_TYPES?.DAY_BOOK ;
      reportBody = {
        data: [
          {
            facilityIds: [loggedInUser?.decodedTokenInfo?.facility?.facilityId],
            // resourceIds: [loggedInUser?.resourceId],
            fields: selectedReport?.data?.reportTemplate?.reportTemplateColumns,
            from: dateFilters?.from,
            to: dateFilters?.to
          }
        ]
      };
      console.log("reqbody1111111", reportBody)    
      let selectedReportColumns: any = await ordersService.getReportList(loggedInUser?.decodedTokenInfo?.azp, reportTypeeeeee, reportBody);
      console.log("3242424424242442", selectedReportColumns?.data?.data)
      let list: any = []
      selectedReportColumns?.data?.data?.filter((ele: any) => {
        console.log("userlist333", ele)
        list.push(ele?.metaInfo?.user_metadata?.fullName)
      })

      const uniqueItems = Array.from(new Set(list));
      console.log("uniqueValue", uniqueItems)
      setResourceList(uniqueItems)
      const transformedData = selectedReportColumns?.data?.data?.flatMap((item: any) => item.payments.map((ele: any) => ({
        paymentDate: ele?.paymentDate,
        receiptNumber: item.invoiceInfo?.invoiceDisplayId,
        type: item.orderType,
        uhid: item.customerInfo?.appUserDisplayId,
        patientName: item.customerInfo?.fullName,
        receiptAmount: ele?.paymentAmount,
        billNumber: item?.orderBillId,
        resourceName: item?.metaInfo?.user_metadata?.fullName,
        paymentMethod: ele?.paymentMethod
      })));
      setUpdatedTableData(transformedData)
      const totalReceiptAmount = currentPostInPage
        .slice(indexOfFirstPost, indexOfLastPost)
        .reduce((sum: any, item: any) => sum + (item.receiptAmount || 0), 0);
      console.log("Total Receipt Amount:", totalReceiptAmount);
      console.log("transformedData", transformedData)
      setTotalAmountTotal(totalReceiptAmount / 100)
      setTableDataForMapping(transformedData)
      setBeforeTableData(transformedData)
      setData(transformedData)
      setLoading(false);

   
  } else {
      reportTypeeeeee = PREFERENCE_TYPES?.DAY_BOOK ;
      reportBody = {
        data: [
          {
            facilityIds: [loggedInUser?.decodedTokenInfo?.facility?.facilityId],
            resourceIds: [loggedInUser?.resourceId],
            fields: selectedReport?.data?.reportTemplate?.reportTemplateColumns,
            from: dateFilters?.from,
            to: dateFilters?.to
          }
        ]

      };
      console.log("reqbody1111111", reportBody)
      // console.log("reqbody1111111", reportTypeeeeee)
      let selectedReportColumns: any = await ordersService.getReportList(loggedInUser?.decodedTokenInfo?.azp, reportTypeeeeee, reportBody);
      console.log("3242424424242442", selectedReportColumns?.data?.data)

      const transformedData = selectedReportColumns?.data?.data?.flatMap((item: any) => item.payments.map((ele: any) => ({
        paymentDate: ele?.paymentDate,
        receiptNumber: item.invoiceInfo?.invoiceDisplayId,
        type: item.orderType,
        uhid: item.customerInfo?.appUserDisplayId,
        patientName: item.customerInfo?.fullName,
        receiptAmount: ele?.paymentAmount,
        billNumber: item?.orderBillId
      })));
      setUpdatedTableData(transformedData)
      const totalAmount = transformedData.reduce((sum: any, entry: any) => sum + entry.receiptAmount / 100, 0);
      console.log("totalAmount", totalAmount / 100)
      console.log("transformedData", transformedData)
      setTotalAmountTotal(totalAmount)
      setTableDataForMapping(transformedData)
      setBeforeTableData(transformedData)
      setLoading(false);
    }
  }



  const onDateChange = (dates: any, dateStrings: any) => {
    console.log("onDatechange.........", dates);
    console.log(dates, "sbjsfsjgfsjfgsjfgsjfg");
    setSelectedDateRanges(dates);
    if (!dates) {
      console.log("Daterange filter removed");
      setOpenCalendar(false);
      setDateFilters({});
    }

    setBeforeTableData([]);
   
    setModeOfPayment("");
    setPatientName("");
  };
  const onDaterangeCancel = () => {
    console.log("Api last used date ranges:", dateFilters);
    setOpenCalendar(false);
    // setting api last used date ranges in calendar UI accordingly
    if (!dateFilters.from || !dateFilters.to) {
      setSelectedDateRanges(null);
    } else {
      setSelectedDateRanges([
        moment(dateFilters.from * 1000),
        moment(dateFilters.to * 1000),
      ]);
    }
  };

  const addDateFilter = () => {
    console.log("selectedDateRanges", selectedDateRanges)
    const dates = selectedDateRanges;
    if (dates && dates.length === 2) {
      // console.log({from : dates[0].startOf("day"), to: dates[1].endOf("day")})
      const dateFilters = {
        from: dates[0].startOf("day").unix(),
        to: dates[1].endOf("day").unix(),
      };
      console.log("datefilteeeee", dateFilters)
      setDateFilters(dateFilters);
    } else {
      console.log("Daterange filter removed");
      setDateFilters({});
    }
    setOpenCalendar(false);
    setTableDataHidden(true)
  };

  const clearFilter = () => {
    setPatientName("")
    setModeOfPayment("")
    setBeforeTableData([])
    // setTableDataClear(true);     
    setSelectedReportType(null)
    setAllListOfReportCategory('')
    setDateFilters(
      {
        from: DEFAULT_DATE_RANGE[0].unix(),
        to: DEFAULT_DATE_RANGE[1].unix(),
      }
    )
    setSelectedDateRanges(
      DEFAULT_DATE_RANGE
    );
  }

  const paginate = (pageNumber: number) => {
    setCurrentPage(pageNumber),
      setDisablePrevious(false),
      setDisableNext(false),
      pageNumber * postPerPage >= tableDataForMapping.length
        ? setDisableNext(true)
        : setDisableNext(false),
      pageNumber <= 1 ? setDisablePrevious(true) : setDisablePrevious(false);
  };


  const paginationOrder = (e: any) => {
    let val = e.target.value;
    setPostPerPage(val);
  };


  const filterDataByResourceName = (e: any) => {
    setUserListForResourceName(e.target.value)
    console.log("e.target.value", e.target.value)
    console.log("tableDataForMapping", tableDataForMapping)

    if (Array.isArray(tableDataForMapping?.[0])) {
      const filteredItems: any = tableDataForMapping?.[0].filter(item => item.resourceName === e?.target?.value);
      console.log(filteredItems, "filteredItems");
      setBeforeTableData(filteredItems)
    } else if (Array.isArray(tableDataForMapping)) {
      const filteredItems: any = tableDataForMapping?.filter(item => item.resourceName === e?.target?.value);
      console.log(filteredItems, "filteredItems");
      setBeforeTableData(filteredItems)
    }
    else {
      alert("hhhhh")
      const filteredItems: any = tableDataForMapping?.filter((item: any) => item?.metaInfo?.user_metadata?.fullName === e?.target?.value);
      console.log(filteredItems, "filteredItems");
      setBeforeTableData(filteredItems)
    }

  }

const generatePDF =(transformedData:any, filePath:any)=> {
  const doc = new PDFDocument();

  doc.font('Helvetica-Bold').fontSize(18).text('Payment Report', { align: 'center' });
  doc.moveDown();

  transformedData.forEach((data:any) => {
    const { paymentDate, receiptNumber, type, uhid, patientName, receiptAmount, billNumber, resourceName, paymentMethod } = data;

    doc.font('Helvetica-Bold').fontSize(12).text('Payment Date:', { continued: true });
    doc.font('Helvetica').fontSize(12).text(paymentDate || '');

    doc.font('Helvetica-Bold').fontSize(12).text('Receipt Number:', { continued: true });
    doc.font('Helvetica').fontSize(12).text(receiptNumber || '');

    doc.font('Helvetica-Bold').fontSize(12).text('Type:', { continued: true });
    doc.font('Helvetica').fontSize(12).text(type || '');

    doc.font('Helvetica-Bold').fontSize(12).text('UHID:', { continued: true });
    doc.font('Helvetica').fontSize(12).text(uhid || '');

    doc.moveDown();

    doc.font('Helvetica-Bold').fontSize(12).text('Patient Name:', { continued: true });
    doc.font('Helvetica').fontSize(12).text(patientName || '');

    doc.font('Helvetica-Bold').fontSize(12).text('Receipt Amount:', { continued: true });
    doc.font('Helvetica').fontSize(12).text(receiptAmount || '');

    doc.font('Helvetica-Bold').fontSize(12).text('Bill Number:', { continued: true });
    doc.font('Helvetica').fontSize(12).text(billNumber || '');

    doc.font('Helvetica-Bold').fontSize(12).text('Resource Name:', { continued: true });
    doc.font('Helvetica').fontSize(12).text(resourceName || '');

    doc.moveDown();

    doc.font('Helvetica-Bold').fontSize(12).text('Payment Method:', { continued: true });
    doc.font('Helvetica').fontSize(12).text(paymentMethod || '');

    doc.moveDown(1.5); // Add spacing between each data block
  });

  doc.pipe(fs.createWriteStream(filePath));
  doc.end();
}
  
  // const generatePDF = () => {
  //   const table: any = document.getElementById(tableId);
  //   console.log("tabletable",table)
  //   const tableClone: any = table.cloneNode(true);
  //   const resourceGroups: any = {};
  

  //   const dateFrom = dateNew(dateFilters?.from);
  //   const dateTo = dateNew(dateFilters?.to);
  
  //   let html = `
  //     <html>
  //       <head>
  //         <title>DayBookReport</title>
  //         <style>
  //           .p1 {
  //             text-align: right;
  //           }
  
  //           .header {
  //             border-bottom: 1px solid black;
  //             padding-bottom: 10px;
  //           }
  //           .header h3 {
  //             margin: 0;
  //             text-transform: uppercase;
  //           }
  
  //           .footer {
  //             font-weight: bold;
  //             border: 1px solid black;
  //           }
  //           table {
  //             border-collapse: collapse;
  //             width: 100%;
  //           }
  //           th, td {
  //             text-align: left;
  //             padding: 8px;
  //           }
  //           th {
  //             background-color: #f2f2f2;
  //           }
  //           tr:nth-child(even) {
  //             background-color: #f2f2f2;
  //           }
  //           .grand-total-row {
  //             font-weight: bold;
  //             border: 1px solid black;
  //           }
  //           .heading-row {
  //             background-color: #f1f1f1;
  //             font-weight: bold;
  //             border: 1px solid black;
  //             padding: 5px;
  //           }
  //           .combined-heading {
  //             text-align: between;
              
  //             padding: 8px;
  //             background-color: grey;
  //             font-weight: bold;
  //           }
  
           
  //           @media print {
  //             @page {
  //               margin: 20mm 15mm;
  //             }
  
  //             table {
  //               table-layout: auto;
  //               width: 100%;
  //             }
  
  //             td {
  //               word-wrap: break-word;
  //             }
  
  //             .grand-total-row td {
  //               padding-top: 20px;
  //             }
  //           }
  //         </style>
  //       </head>
  //       <body>
  //         <div class="header">
  //           <h2>
  //             <center>Collection Report From <b>${dateFrom}</b> to <b>${dateTo}</b> for all Counters</center>
  //           </h2>
  //         </div>
  //         <div>
  //           <table>
  //             <thead>
  //               <tr>
  //                 <th></th>
  //   `;
  
  
  //   html += `
                 
  //               </tr>
  //             </thead>
  //             <tbody>
  //   `;
  
 
  
  //     let totalRowSum = 0;
  
  
  

  
  //     html += `
  //         <td><b>${totalRowSum || '-'}</b></td>
  //       </tr>
  //     `;
    
  
  //   html += `
  //             </tbody>
  //           </table>
  //           <div>
  //             <br/>
  //             <h3 style="margin-top: 20px;"><u>USER COLLECTION DETAILS</u></h3>
  //             <br/>
  //             ${tableClone.outerHTML}
  //           </div>
  //           <div class="combined-heading">Grand Total
  //           </div>
  //         </div>
  //       </body>
  //     </html>
  //   `;
  
  //   const win: any = window.open('', '_blank');
  //   win.document.open();
  //   win.document.write(html);
  //   win.document.close();
  
  //   win.onload = () => {
  //     win.print();
  //     win.onafterprint = () => {
  //       win.close();
  //     };
  //   };
  // };

  const generatePDFForDayBook = () => {
    const table: any = document.getElementById(tableId);
    const tableClone: any = table.cloneNode(true);
    const resourceGroups: any = {};
  
    data.forEach((payment: any) => {
      const resourceName = payment.resourceName;
      const paymentMethod = payment.paymentMethod;
      const key = `${resourceName}-${paymentMethod}`;
  
      if (!resourceGroups.hasOwnProperty(paymentMethod)) {
        resourceGroups[paymentMethod] = {
          grandTotal: 0,
          resourceNames: {},
        };
      }
  
      if (!resourceGroups[paymentMethod].resourceNames.hasOwnProperty(resourceName)) {
        resourceGroups[paymentMethod].resourceNames[resourceName] = 0;
      }
  
      resourceGroups[paymentMethod].resourceNames[resourceName] += payment.receiptAmount / 100;
      resourceGroups[paymentMethod].grandTotal += payment.receiptAmount / 100;
    });
  
    const dateFrom = dateNew(dateFilters?.from);
    const dateTo = dateNew(dateFilters?.to);
  
    let html = `
      <html>
        <head>
          <title>DayBookReport</title>
          <style>
            .p1 {
              text-align: right;
            }
  
            .header {
              border-bottom: 1px solid black;
              padding-bottom: 10px;
            }
            .header h3 {
              margin: 0;
              text-transform: uppercase;
            }
  
            .footer {
              font-weight: bold;
              border: 1px solid black;
            }
            table {
              border-collapse: collapse;
              width: 100%;
            }
            th, td {
              text-align: left;
              padding: 8px;
            }
            th {
              background-color: #f2f2f2;
            }
            tr:nth-child(even) {
              background-color: #f2f2f2;
            }
            .grand-total-row {
              font-weight: bold;
              border: 1px solid black;
            }
            .heading-row {
              background-color: #f1f1f1;
              font-weight: bold;
              border: 1px solid black;
              padding: 5px;
            }
          
  
           
            @media print {
              @page {
                margin: 20mm 15mm;
              }
  
              table {
                table-layout: auto;
                width: 100%;
              }
  
              td {
                word-wrap: break-word;
              }
  
              .grand-total-row td {
                padding-top: 20px;
              }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h2>
              <center>Collection Report From <b>${dateFrom}</b> to <b>${dateTo}</b> for all Counters</center>
            </h2>
          </div>
          <div>
            <h3><u>USER COLLECTION SUMMARY</u></h3>
            <table>
              <thead>
                <tr>
                  <th></th>
    `;
  
    const resourceNamesArray: string[] = [];
  
    for (const paymentMethod in resourceGroups) {
      if (resourceGroups.hasOwnProperty(paymentMethod)) {
        resourceNamesArray.push(paymentMethod);
      }
    }
  
    for (const resourceName of resourceNamesArray) {
      const formattedResourceName = resourceName.replace(/_/g, '<br/>');
      html += `
        <th class="combined-heading">${formattedResourceName}</th>
      `;
    }
  
    html += `
                  <th class="combined-heading">Grand Total</th>
                </tr>
              </thead>
              <tbody>
    `;
  
    const paymentMethodsArray: string[] = [];
  
    for (const paymentMethod in resourceGroups) {
      if (resourceGroups.hasOwnProperty(paymentMethod)) {
        const paymentGroup = resourceGroups[paymentMethod];
        const resourceNames = paymentGroup.resourceNames;
  
        for (const resourceName in resourceNames) {
          if (resourceNames.hasOwnProperty(resourceName) && !paymentMethodsArray.includes(resourceName)) {
            paymentMethodsArray.push(resourceName);
          }
        }
      }
    }
  
    for (const paymentMethod of paymentMethodsArray) {
      html += `
        <tr>
          <td class="payment-method"><b>${paymentMethod}</b></td>
      `;
  
      let totalRowSum = 0;
  
      for (const resourceName of resourceNamesArray) {
        const amount = resourceGroups[resourceName].resourceNames[paymentMethod] || '-';
        html += `
          <td>${amount}</td>
        `;
  
        if (amount !== '-') {
          totalRowSum += parseFloat(amount);
        }
      }
  
      html += `
          <td><b>${totalRowSum || '-'}</b></td>
        </tr>
      `;
    }
  
    html += `
              </tbody>
            </table>
            <div>
              <br/>
              <h3 style="margin-top: 20px;"><u>USER COLLECTION DETAILS</u></h3>
              <br/>
              ${tableClone.outerHTML}
            </div>
          </div>
        </body>
      </html>
    `;
  
    const win: any = window.open('', '_blank');
    win.document.open();
    win.document.write(html);
    win.document.close();
  
    win.onload = () => {
      win.print();
      win.onafterprint = () => {
        win.close();
      };
    };
  };
  
  
  
  
  useEffect(() => {
    getPreferanceListForReport();
   
  }, [ dateFilters])



  const generateExcelReport = () => {
    const table: any = document.getElementById(tableId);
    const rows = [];

    for (let i = 0; i < table.rows.length; i++) {
      const row = [];
      const cells = table.rows[i].cells;

      for (let j = 0; j < cells.length; j++) {
        row.push(cells[j].innerText);
      }

      rows.push(row);
    }

    let csvContent = '';
    rows.forEach(row => {
      csvContent += row.join(',') + '\n';
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
    const currentDate = new Date();
    const dateString = currentDate.toISOString().slice(0, 10);

    saveAs(blob, `report_${dateString}.csv`);

  }




  const updateDataFromStatus = (e: any) => {
    console.log("eeeee3323232332e", e?.target?.value)
    setModeOfPayment(e.target.value)
    let tempOrdersArray: any
    if (e.target.value === "none") {
      setBeforeTableData(tableDataForMapping)
    }
    else if (e.target.value.length || patientName.length) {
      if (patientName.length) {
        tempOrdersArray = tableDataForMapping
        setBeforeTableData(tempOrdersArray)
      }
    }
    console.log("tableDataForMappingtableDataForMapping", tableDataForMapping)

    let tempData = tableDataForMapping?.filter((mode: any) => mode.paymentMethod === e.target.value)
    console.log("tempdata", tempData)
    setBeforeTableData(tempData)
    setTempFilterDataByPaymentMode(tempData)
    // setTableDataForMapping(tempData)
    if (patientName && e.target.value) {
      let tempData = tableDataForMapping?.filter(
        (order: any) => ((order?.patientName === patientName ||
          order?.uhid === patientName) && order?.paymentMethod === e.target.value)
      )
      setBeforeTableData(tempData);
    }


  }
  const filterOrderByName = (e: any) => {
    const getSerach = e.target.value;
    console.log(getSerach, 'searching deposits')

    let tempOrdersArray: any = tableDataForMapping

    setPatientName(getSerach)
    console.log("tempOrdersArray", tempOrdersArray)

    // if (patientName.length || patientName == 'Select All') {
    //   tempOrdersArray = tempFilterDataByPaymentMode
    // }

    if (getSerach.length > 0) {
      const usingFuse = new Fuse(tempOrdersArray, {
        keys: [
          "appUserInfo.fullName",
          "appUserInfo.mobileNumber",
          "appUserInfo.permanentAddress.city",
          "appUserInfo.gender",
          "invoiceInfo.invoiceDisplayId",
          "customerInfo.appUserDisplayId",
          "customerInfo.fullName",
          "appUserInfo.altMobileNumber",
          "employerInfo.employerName",
          "appUserInfo.temporaryAddress.city",
          "invoiceDisplayId",
          "orderInfo?.orderDisplayId"
        ]
      });
      let result: any = usingFuse
        .search(`^${e.target.value}`)
        .map((search) => search.item);
      console.log("getsearch", result)
      setBeforeTableData(result);
    } else {
      setBeforeTableData(tableDataForMapping)
    }
  };



  return (
    <div className="-mt-6 h-screen">
      <div className="col-span-8 sm:col-span-8 lg:col-span-8">
        <div className="text-left" style={{ minHeight: "350px" }}>
          <h1 className="py-4 pb-4 pt-3 text-xl bg-surface mt-5 text-center font-sm text-mt-50">
            Day Book
          </h1>
          <div className="p-2 bg-surface">
            <div className="flex ml-2 mb-2">
              <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Filter By Date
                </label>
                <RangePicker
                  className="datepicker relative form-floating mb-3 xl:w-64 flex h-10"
                  ranges={{
                    Today: [moment().startOf("day"), moment().endOf("day")],
                    "Last Week": [
                      moment().subtract(6, "d").startOf("day"),
                      moment().endOf("day"),
                    ],
                    "This Month": [
                      moment().startOf("month"),
                      moment().endOf("month"),
                    ],
                  }}
                  open={openCalendar}
                  onChange={onDateChange}
                  onOpenChange={(value: boolean) => {
                    console.log({ value });
                    value && setOpenCalendar(true);
                  }}
                  value={selectedDateRanges}
                  renderExtraFooter={() => {
                    return (
                      <>
                        <Button
                          type="primary"
                          size={"small"}
                          className="float-right mt-2"
                          onClick={addDateFilter}
                        >
                          Ok
                        </Button>
                        <Button
                          type="default"
                          size={"small"}
                          className="float-right mt-2 mr-2"
                          onClick={onDaterangeCancel}
                        >
                          Cancel
                        </Button>
                      </>
                    );
                  }}
                />
              </div>
              {/* {
                selectedReportTypeForTabledata === PREFERENCE_TYPES?.PAYMENT_DETAILS || selectedReportTypeForTabledata === PREFERENCE_TYPES?.DAY_BOOK ?
                  <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                    <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                      Filter By Status
                    </label>
                    <select
                      onChange={(e) => updateDataFromStatus(e)}
                      className="max-w-md h-10 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                      value={modeOfPayment}
                    >
                      {" "}
                      <option value="none">Select All</option>
                      <option value={MedexOrdertransactionType.CASH}>Cash</option>
                      <option value={MedexOrdertransactionType.DEPOSIT}>Deposit</option>
                      <option value={MedexOrdertransactionType.PHONEPAY}>Phone Pe</option>
                      <option value={MedexOrdertransactionType.GPAY}>G pay</option>
                      <option value={MedexOrdertransactionType.PINELABS}>Pine Labs</option>
                      <option value={MedexOrdertransactionType.DEBETCARD}>Debit Card </option>
                      <option value={MedexOrdertransactionType.CREDITCARD}>Credit Card</option>
                      <option value={MedexOrdertransactionType.RAZORPAY}>razorpay</option>
                    </select>
                  </div> : null
              } */}
              {(loggedInUser.roles[0] === "facility_manager" || loggedInUser.roles[0] === "fm") && currentPostInPage?.length ?
                <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-4">
                  <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                    <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                      Filter By User
                    </label>
                    <select
                      onChange={(e) => filterDataByResourceName(e)}
                      value={userListForResourceName}
                      className="max-w-md h-10 focus:ring-primary-500 cursor-pointer focus:border-primary-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                    >
                      <option value="none">Select</option>
                      {resourceNameList.map((option: any, index: number) => (
                        <option key={index} value={option}>{`${option}`}</option>
                      ))}
                    </select>
                  </div>
                </div> : null}
            

              <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">
              <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">
              {
                            selectedReportTypeForTabledata === PREFERENCE_TYPES?.DAY_BOOK ?
                <button
                  onClick={generatePDFForDayBook }
                  className="bg-transparent hover:bg-primary-500 mr-5 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
                >
                  Export PDF
                </button> : 
                <button
                onClick={()=> {generatePDF(updatedTableData, 'payment_report.pdf')}}
                className="bg-transparent hover:bg-primary-500 mr-5 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
              >
                Export PDF
              </button>
              }
                <button
                  onClick={generateExcelReport}
                  className="bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
                >
                  Export Excel
                </button>
              </div>
              </div>
              <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">
                {/* <label className="block text-gray-700 text-sm font-bold mb-2">Reset Filters</label> */}
                <button
                  onClick={clearFilter}
                  className="bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
                >
                  Reset Filters
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3">
            <div className="md:flex md:items-center">
              <div className="display: inline-block">
                <label className="block text-gray-500 font-bold md:text-right pr-2 ml-3">
                  Report Category
                </label>
              </div>
              <Controller
                render={({ field }) => (
                  <input 
                  type="Text"
                  value={selectedReportCategoryValue}
                  disabled={true}
                  />
                )}
                name="reportTemplateCategory"
                control={control}
                rules={{ required: false }}
              />
              {errors.reportTemplateCategory &&
                errors.reportTemplateCategory.type === "required" && (
                  <p role="alert" className="text-red-500 text-xs italic">
                    Rport Template Category is required
                  </p>
                )}
            </div>

            <div className="md:flex md:items-center mb-6 mt-5">
              <div className="md:w-1/3">
                <label className="block text-gray-500 font-bold md:text-right pr-4">
                  Report Type
                </label>
              </div>
              <Controller
                render={({ field }) => (
                  <input 
                  type="text"
                  value={selectedTemplateName}
                  />
                )}
                name="reportType"
                control={control}
                rules={{ required: false }}
              />
              {errors.reportType &&
                errors.reportType.type === "required" && (
                  <p role="alert" className="text-red-500 text-xs italic">
                    Report Type is required
                  </p>
                )}
            </div>
          </div>
          <hr />
          <hr />
          <div className="mt-3 relative">
            {currentPostInPage?.length > 0 ? (
              <div className="items-end ">
                <Pagination
                  postPerPage={postPerPage}
                  totalPosts={beforeTableData.length}
                  paginate={paginate}
                  currentPage={currentPage}
                  setCurrentPage={setCurrentPage}
                  disablePrevious={disablePrevious}
                  setDisablePrevious={setDisablePrevious}
                  disableNext={disableNext}
                  setDisableNext={setDisableNext}
                />
              </div>
            ) : (
              ""
            )}
          </div>
          <div className="-my-2 sm:-mx-6 lg:-mx-8 pb-12">
            <div className="py-2 align-middle sm:px-6 lg:px-8">
              <div className="overflow-x-auto h[42rem] border-b border-gray-200 sm:rounded-lg shadow-lg">
                <table id={tableId} className="w-full p-2 m-1 divide-gray-200">

                  {/* <table id={tableId} className="w-full p-5  divide-gray-200"> */}
                  <thead className="w-full mr-16 bg-gray-100">
                    {
                      currentPostInPage.length > 0 ?
                  
                              <tr>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Sno
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Bill No
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                                >
                                  Receipt No
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Payment Date and Time
                                </th>
                               
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                                >
                                  Type
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Patient UHID
                                </th>
                               


                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Patient Name
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Receipt Amount
                                </th>

                              </tr> : null
                        
                    }

                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {loading && (
                      <tr>
                        <td>
                          <Loader />
                        </td>
                      </tr>
                    )}
                    {


                      currentPostInPage?.map((res: any, index: number) => (
                        <tr key={index}>
                        <td className="text-left px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                          {(currentPage - 1) * postPerPage + (index + 1)}
                        </td>
                        <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                          {res?.billNumber ? res?.billNumber : "Not Available"}
                        </td>
                        <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                          {res?.receiptNumber ? res?.receiptNumber : "Not Available"}
                        </td>
                        <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                          {res?.paymentDate ? new Date(res?.paymentDate * 1000).toLocaleString() : "Not Available"}
                        </td>  
                        <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                          {res?.type ? res?.type : "Not Available"}
                        </td>
                        <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                          {res?.uhid ? res?.uhid : "Not Available"}
                        </td>
                        <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                          {res?.patientName ? res?.patientName : "Not Available"}
                        </td>
                        <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                          {res?.receiptAmount ? Number(res?.receiptAmount / 100) : 0}
                        </td>
                      </tr> 
                      ))


                    }
                  </tbody>
                  <tfoot>

                  </tfoot>
                </table>

              </div>
            </div>

          </div>
        </div>
      </div>
    </div >
  );
};

export default Daybook;

