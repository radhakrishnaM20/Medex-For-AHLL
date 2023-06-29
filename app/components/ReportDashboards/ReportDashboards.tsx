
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

const ReportDashboards = (tableId: any) => {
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
  const [selectedReportTypeForTabledata, setSelectedReportCategoryForTableData] = useState<any>()
  const [reportTemplateColumns, setReportTemplateColumns] = useState<any>([]);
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
    console.log(unique);
    console.log("aallllist", unique)
    var modifiedCategories = unique.map((category: any) => category.replace(/_/g, ' '));

    console.log(modifiedCategories, "modifiedCategories");
    var CategoryList: any = [];
    modifiedCategories.forEach(function (element) {
      CategoryList.push({ label: element, value: element })
    });
    // setAllListOfReportCategory(CategoryList)
    console.log("caaassddd", CategoryList)

    setAllListOfReportCategory(CategoryList)
    setTempCat(allListOfReportCategory?.data?.reportTemplateList)
    // console.log("alllist", CategoryList)

  }

  console.log("reportType", reportTypes)
  console.log("allListOfReportCategory", allListOfReportCategory)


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
    setSelectedReportCategoryValue([])
    setReportTypeSelectedValue([])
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


  const getListOfAllTypesOfTemplates = async (e: any) => {
    setBeforeTableData([])
    setReportTypeSelectedValue([])

    setReportTemplateColumns("")
    setSelectedReportCategoryForTableData("")
    console.log(e.value, "targetvalue")
    setSelectedReportCategoryValue(e?.target?.value)
    let schema: any;
    let testArr: any = [];
    console.log("tempCat", tempCat)
    tempCat?.map((res: any) => {
      schema = {
        "reportTemplateType": res?.reportTemplateType.replace(/_/g, ' '),
        "reportTemplateId": res?.reportTemplateId,
        "reportTemplateColumns": res?.reportTemplateColumns,
        "reportTemplateName": res?.reportTemplateName,
        "reportTemplateCategory": res?.reportTemplateCategory.replace(/_/g, ' ')
      }
      testArr.push(schema);
    });
    const report = testArr?.filter((res: any) => res?.reportTemplateCategory.replace(/_/g, ' ') === e.value);

    setSelectedReportType(report);
  }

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


   const generatePDF = () => {
    const table: any = document.getElementById(tableId);

    const tableClone = table.cloneNode(true);

   
    const tableHeader = tableClone.querySelector('thead');
    const tableHeaderClone = tableHeader.cloneNode(true);

   
    const tableBody = tableClone.querySelector('tbody');
    const tableBodyClone = tableBody.cloneNode(true);

   
    const tableFooter = tableClone.querySelector('tfoot');
    const tableFooterClone = tableFooter ? tableFooter.cloneNode(true) : null;

    const win: any = window.open('', '_blank');
    const htmlContent = `
      <html>
        <head>
          <title>DayBookReport</title>
          <style>
          </style>
        </head>
        <body>
          <table>
            <thead>
              ${tableHeaderClone.outerHTML}
            </thead>
            <tbody>
              ${tableBodyClone.outerHTML}
            </tbody>
            ${tableFooterClone ? `<tfoot>${tableFooterClone.outerHTML}</tfoot>` : ''}
          </table>
        </body>
      </html>
    `;

    win.document.open();
    win.document.write(htmlContent);
    win.document.close();

    win.onload = () => {
      win.print();
      win.onafterprint = () => {
        win.close();
      };
    };
  };

  const generatePDFForDayBook = () => {
    const table: any = document.getElementById(tableId);
    const tableClone: any = table.cloneNode(true);
    const resourceGroups: any = {};
  
    data.forEach((payment: any) => {
      const resourceName = payment.resourceName;
      const paymentMethod = payment.paymentMethod;
      const key = `${resourceName}-${paymentMethod}`;
  
      if (!resourceGroups.hasOwnProperty(resourceName)) {
        resourceGroups[resourceName] = {
          grandTotal: 0,
          paymentMethods: {},
        };
      }
  
      if (!resourceGroups[resourceName].paymentMethods.hasOwnProperty(paymentMethod)) {
        resourceGroups[resourceName].paymentMethods[paymentMethod] = 0;
      }
  
      resourceGroups[resourceName].paymentMethods[paymentMethod] += payment.receiptAmount / 100;
      resourceGroups[resourceName].grandTotal += payment.receiptAmount / 100;
    });
  
    const dateFrom = dateNew(dateFilters?.from);
    const dateTo = dateNew(dateFilters?.to);
       const getCaption = (resourceName: any) => `<caption class="heading-row"><b>${resourceName}</b></caption>`;
       
       type PaymentTuple = [unknown, number]; // Define the type of each tuple in paymentMethodsArray


       const getPaymentRows = (paymentMethods:any) => {
        const paymentMethodsArray:PaymentTuple[] = Object.entries(paymentMethods);
        const paymentMethodRow = paymentMethodsArray.map(([paymentMethod]) => `<td>${paymentMethod}</td>`).join('');
        const amountRow = paymentMethodsArray.map(([, amount]) => `<td>${amount}</td>`).join('');
        const subTotal:any = paymentMethodsArray.reduce((total, [, amount]) => total + amount, 0);
      
        const grandTotal = Object.values(paymentMethods).reduce((total:any, amount) => total + amount, 0);
      
        const rows = `
          <tr>
            <td colspan="2"><b>Payment Method</b></td>${paymentMethodRow}<td><b>Grand total</b></td>
          </tr>
          <tr>
            <td colspan="2"><b>Receipt Amount</b></td>${amountRow}<td><b>${grandTotal}</b></td>
          </tr>
        `;
      
        return { rows, subTotal };
      };
  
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
          </style>
        </head>
        <body style="margin-top: 25px;">
          <div class="header">
            <h2>
              <center>Collection Report From ${dateTo} to ${dateFrom} for all Counters</center>
            </h2>
          </div>
          <div>
            <h3><u>User Collection Summary</u></h3>
    `;
  
    for (const resourceName in resourceGroups) {
      if (resourceGroups.hasOwnProperty(resourceName)) {
        const resourceGroup = resourceGroups[resourceName];
        const paymentMethods = resourceGroup.paymentMethods;
        const grandTotal = resourceGroup.grandTotal;
  
        const { rows, subTotal } = getPaymentRows(paymentMethods);
        html += `
          <table>
            <thead>
              <tr><td colspan="4">${getCaption(resourceName)}</td></tr>
              ${rows}
            </thead>
          </table>
        `;
      }
    }
  
    html += `
      <br/>
      <h3 style="margin-top:20px"><u>User Collection Details</u></h3>
      <div style="margin-top:25px">
        ${tableClone.outerHTML}
      </div>
    </div>
    </body>
    </html>
    `;
  
    const win: any = window.open("", "_blank");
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
  
  const handleSelectReport = async (e: any) => {
    setUserListForResourceName([])
    setReportTypeSelectedValue(e)
    setLoading(true)
    console.log(e, "value target 1111")
    let selectedReport = await masterApprovalService.getSelectedReportInputFields(e.reportTemplateId);
    setReportTemplateColumns(selectedReport?.data?.reportTemplate?.reportTemplateColumns);

    let reportBody: any = {};
    let reportTypeeeeee: any;
    console.log("1131312331313", selectedReport)
    setSelectedReportCategoryForTableData(selectedReport?.data?.reportTemplate?.reportTemplateType)

    if (loggedInUser.roles[0] === "facility_manager" || loggedInUser.roles[0] === "fm") {

      if (selectedReport?.data?.reportTemplate?.reportTemplateType == PREFERENCE_TYPES?.PATIENT_DETAILS) {

        reportTypeeeeee = PREFERENCE_TYPES?.PATIENT_DETAILS;
        console.log("PATIENT_DETAILS", reportTypeeeeee)
        reportBody = {
          data: [
            {
              facilityIds: [loggedInUser?.decodedTokenInfo?.facility?.facilityId],
              //  resourceIds: [loggedInUser?.resourceId],
              fields: selectedReport?.data?.reportTemplate?.reportTemplateColumns,
              from: dateFilters?.from,
              to: dateFilters?.to
            }
          ]
        };
        console.log("reportBody", reportBody)
        let selectedReportColumns: any = await iamService.getUsersForReport(loggedInUser?.decodedTokenInfo?.azp, reportTypeeeeee, reportBody);
        setTableDataForMapping(selectedReportColumns?.data?.users)
        setBeforeTableData(selectedReportColumns?.data?.users)
        console.log("userlist11", selectedReportColumns?.data?.users)
        console.log("userlist222", selectedReportColumns?.data?.users?.metaInfo?.user_metadata?.fullName)
        setLoading(false);
      }

      if (selectedReport?.data?.reportTemplate?.reportTemplateType === PREFERENCE_TYPES?.PAYMENT_DETAILS) {

        reportTypeeeeee = PREFERENCE_TYPES?.PAYMENT_DETAILS;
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
        }
        console.log(reportBody, "askdhaldsjlaksdjklas")

        let selectedReportColumns: any = await ordersService.getReportList(loggedInUser?.decodedTokenInfo?.azp, reportTypeeeeee, reportBody);
        let list: any = []
        selectedReportColumns?.data?.data?.filter((ele: any) => {
          console.log("userlist333", ele)
          list.push(ele?.metaInfo?.user_metadata?.fullName)
        })

        const uniqueItems = Array.from(new Set(list));
        console.log("uniqueValue", uniqueItems)
        setResourceList(uniqueItems)

        const transformedData = selectedReportColumns?.data?.data?.flatMap((item: any) => item.payments.map((ele: any) => ({
          status: item.status,
          patientName: item.customerInfo?.fullName,
          patientUHID: item.customerInfo?.appUserDisplayId,
          paymentsAmount: ele?.paymentAmount,
          paymentDate: ele?.paymentDate,
          paymentGateway: ele?.paymentGateway,
          invoiceInfo: item.invoiceInfo?.invoiceDisplayId,
          resourceName: item?.metaInfo?.user_metadata?.fullName,
        })));

        const totalAmount = transformedData.reduce((sum: any, entry: any) => sum + entry.paymentsAmount, 0);

        const pageSize = 8; // Set your pagination page size here
        const currentPage = 1; // Set the current page number here
        const startIndex = (currentPage - 1) * pageSize;
        const endIndex = startIndex + pageSize;
        const paginatedData = transformedData.slice(startIndex, endIndex);

        const paginatedTotalAmount = paginatedData.reduce((sum: any, entry: any) => sum + entry.paymentsAmount, 0);

        console.log("totalAmount", totalAmount / 100);
        console.log("paginatedTotalAmount", paginatedTotalAmount);

        setTotalAmountTotal(paginatedTotalAmount);
        setTableDataForMapping(transformedData)
        setBeforeTableData(transformedData)
        setLoading(false);

        // let list: any = []
        // selectedReportColumns?.data?.data?.filter((ele: any) => {
        //   console.log("userlist333", ele)
        //   list.push(ele?.metaInfo?.user_metadata?.fullName)
        // })

        // const uniqueItems = Array.from(new Set(list));
        // console.log("uniqueValue", uniqueItems)
        // setResourceList(uniqueItems)

        // setBeforeTableData(selectedReportColumns?.data?.data)
        // setTableDataForMapping(selectedReportColumns?.data?.data)
        // setLoading(false);
      }

      if (selectedReport?.data?.reportTemplate?.reportTemplateType === PREFERENCE_TYPES?.BILL_REPORT) {

        reportTypeeeeee = PREFERENCE_TYPES?.BILL_REPORT;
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
        console.log("reqbody1111111", reportTypeeeeee)
        let selectedReportColumns: any = await ordersService.getReportList(loggedInUser?.decodedTokenInfo?.azp, reportTypeeeeee, reportBody);
        selectedReportColumns.data.data.resourceName = selectedReportColumns?.data?.data?.metaInfo?.user_metadata?.fullName;
        let list: any = []
        selectedReportColumns?.data?.data?.filter((ele: any) => {
          console.log("userlist333", ele)
          list.push(ele?.metaInfo?.user_metadata?.fullName)
        })

        const uniqueItems = Array.from(new Set(list));
        console.log("uniqueValue", uniqueItems)
        setResourceList(uniqueItems)
        console.log("userlist", selectedReportColumns)
        setTableDataForMapping(selectedReportColumns?.data?.data)
        setBeforeTableData(selectedReportColumns?.data?.data)
        setLoading(false);

      }

      if (selectedReport?.data?.reportTemplate?.reportTemplateType === PREFERENCE_TYPES?.TAX_REPORT) {

        reportTypeeeeee = PREFERENCE_TYPES?.TAX_REPORT;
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
        console.log("reqbody1111111", reportTypeeeeee)
        let selectedReportColumns: any = await ordersService.getReportList(loggedInUser?.decodedTokenInfo?.azp, reportTypeeeeee, reportBody);
        selectedReportColumns.data.data.resourceName = selectedReportColumns?.data?.data?.metaInfo?.user_metadata?.fullName;
        let list: any = []
        selectedReportColumns?.data?.data?.filter((ele: any) => {
          console.log("userlist333", ele)
          list.push(ele?.metaInfo?.user_metadata?.fullName)
        })

        const uniqueItems = Array.from(new Set(list));
        console.log("uniqueValue", uniqueItems)
        setResourceList(uniqueItems)
        console.log("userlist", selectedReportColumns)

        setTableDataForMapping(selectedReportColumns?.data?.data)
        setBeforeTableData(selectedReportColumns?.data?.data)
        setLoading(false);

      }

      if (selectedReport?.data?.reportTemplate?.reportTemplateType === PREFERENCE_TYPES?.BILL_CHARGE_REPORT) {

        reportTypeeeeee = PREFERENCE_TYPES?.BILL_CHARGE_REPORT;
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

        console.log("userlist22323323", selectedReportColumns?.data?.data)
        let list: any = []
        selectedReportColumns?.data?.data?.filter((ele: any) => {
          console.log("userlist333", ele)
          list.push(ele?.metaInfo?.user_metadata?.fullName)
        })

        const uniqueItems = Array.from(new Set(list));
        console.log("uniqueValue", uniqueItems)
        setResourceList(uniqueItems)
        const transformedData = selectedReportColumns?.data?.data?.flatMap((item: any) => item.lineItems.map((lineItem: any) => ({
          itemName: lineItem?.itemName,
          itemType: lineItem?.itemType,
          serviceType: lineItem?.serviceType,
          netValue: lineItem?.netValue,
          unitPrice: lineItem?.unitPrice,
          resourceName: item?.metaInfo?.user_metadata?.fullName,
          postedDate: {
            createdAt: item?.metaInfo?.createdAt
          },
          invoiceDisplayId: item?.invoiceInfo?.invoiceDisplayId
        })));

        console.log(transformedData, "transformedData");
        setTableDataForMapping([transformedData])
        setBeforeTableData(transformedData)
        setLoading(false);

      }
      if (selectedReport?.data?.reportTemplate?.reportTemplateType === PREFERENCE_TYPES?.DAY_BOOK) {

        reportTypeeeeee = PREFERENCE_TYPES?.DAY_BOOK;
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
        // console.log("reqbody1111111", reportTypeeeeee)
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
      }
      // if (selectedReport?.data?.reportTemplate?.reportTemplateType === PREFERENCE_TYPES?.DAY_BOOK) {

      //   reportTypeeeeee = PREFERENCE_TYPES?.DAY_BOOK;
      //   reportBody = {
      //     data: [
      //       {
      //         facilityIds: [loggedInUser?.decodedTokenInfo?.facility?.facilityId],
      //         //  resourceIds: [loggedInUser?.resourceId],
      //         fields: selectedReport?.data?.reportTemplate?.reportTemplateColumns,
      //         from: dateFilters?.from,
      //         to: dateFilters?.to
      //       }
      //     ]

      //   };
      //   console.log("reqbody1111111", reportBody)
      //   // console.log("reqbody1111111", reportTypeeeeee)
      //   let selectedReportColumns: any = await ordersService.getReportList(loggedInUser?.decodedTokenInfo?.azp, reportTypeeeeee, reportBody);
      //   console.log("3242424424242442", selectedReportColumns?.data?.data)
      //   console.log("userlist222", selectedReportColumns?.data?.data?.users?.metaInfo?.user_metadata?.fullName)
      //   let list: any = []
      //   selectedReportColumns?.data?.data?.filter((ele: any) => {
      //     console.log("userlist333", ele)
      //     list.push(ele?.metaInfo?.user_metadata?.fullName)
      //   })

      //   const uniqueItems = Array.from(new Set(list));

      //   setResourceList(uniqueItems)
      //   console.log("userlist434432", list)
      //   const transformedData = selectedReportColumns?.data?.data?.flatMap((item: any) => item.lineItems.map((lineItem: any) => ({
      //     status: item?.status,
      //     itemName: lineItem?.itemName,
      //     itemType: lineItem?.itemType,
      //     serviceType: lineItem?.serviceType,
      //     unitPrice: lineItem?.unitPrice,
      //     discountInfo: lineItem?.discountInfo,
      //     resourceName: item?.metaInfo?.user_metadata?.fullName,
      //     sponsorshipAmount: lineItem?.sponsorshipAmount,
      //     closedInfo: {
      //       closedAt: item?.closedInfo?.closedAt
      //     },
      //     orderType: item?.orderType,
      //     orderBillId: item?.orderBillId
      //   })));

      //   console.log(transformedData, "transformedData");
      //   setTableDataForMapping([transformedData])
      //   setBeforeTableData(transformedData)
      //   setLoading(false);

      // }
    } else {

      if (selectedReport?.data?.reportTemplate?.reportTemplateType == PREFERENCE_TYPES?.PATIENT_DETAILS) {

        reportTypeeeeee = PREFERENCE_TYPES?.PATIENT_DETAILS;
        console.log("PATIENT_DETAILS", reportTypeeeeee)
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
        console.log("reportBody", reportBody)
        let selectedReportColumns: any = await iamService.getUsersForReport(loggedInUser?.decodedTokenInfo?.azp, reportTypeeeeee, reportBody);
        setTableDataForMapping(selectedReportColumns?.data?.users)
        setBeforeTableData(selectedReportColumns?.data?.users)

        console.log("userlist", selectedReportColumns?.data?.users)
        setLoading(false);
      }

      if (selectedReport?.data?.reportTemplate?.reportTemplateType === PREFERENCE_TYPES?.PAYMENT_DETAILS) {

        reportTypeeeeee = PREFERENCE_TYPES?.PAYMENT_DETAILS;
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
        }
        console.log(reportBody, "askdhaldsjlaksdjklas")

        let selectedReportColumns: any = await ordersService.getReportList(loggedInUser?.decodedTokenInfo?.azp, reportTypeeeeee, reportBody);
        console.log("selectedReportColumns", selectedReportColumns)
        const transformedData = selectedReportColumns?.data?.data?.flatMap((item: any) => item.payments.map((ele: any) => ({
          status: item.status,
          patientName: item.customerInfo?.fullName,
          patientUHID: item.customerInfo?.appUserDisplayId,
          paymentsAmount: ele?.paymentAmount,
          paymentDate: ele?.paymentDate,
          paymentGateway: ele?.paymentGateway,
          invoiceInfo: item.invoiceInfo?.invoiceDisplayId
        })));
        const totalAmount = transformedData.reduce((sum: any, entry: any) => sum + entry.paymentsAmount / 100, 0);
        console.log("totalAmount", totalAmount / 100)
        console.log("transformedData", transformedData)
        setTotalAmountTotal(totalAmount)
        setTableDataForMapping(transformedData)
        setBeforeTableData(transformedData)
        setLoading(false);

      }

      if (selectedReport?.data?.reportTemplate?.reportTemplateType === PREFERENCE_TYPES?.BILL_REPORT) {

        reportTypeeeeee = PREFERENCE_TYPES?.BILL_REPORT;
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
        console.log("reqbody1111111", reportTypeeeeee)
        let selectedReportColumns: any = await ordersService.getReportList(loggedInUser?.decodedTokenInfo?.azp, reportTypeeeeee, reportBody);
        setTableDataForMapping(selectedReportColumns?.data?.data)
        setBeforeTableData(selectedReportColumns?.data?.data)
        console.log("userlist", selectedReportColumns)
        setLoading(false);

      }

      if (selectedReport?.data?.reportTemplate?.reportTemplateType === PREFERENCE_TYPES?.TAX_REPORT) {

        reportTypeeeeee = PREFERENCE_TYPES?.TAX_REPORT;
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
        console.log("reqbody1111111", reportTypeeeeee)
        let selectedReportColumns: any = await ordersService.getReportList(loggedInUser?.decodedTokenInfo?.azp, reportTypeeeeee, reportBody);
        setTableDataForMapping(selectedReportColumns?.data?.data)
        setBeforeTableData(selectedReportColumns?.data?.data)
        console.log("userlist", selectedReportColumns)
        setLoading(false);

      }

      if (selectedReport?.data?.reportTemplate?.reportTemplateType === PREFERENCE_TYPES?.BILL_CHARGE_REPORT) {

        reportTypeeeeee = PREFERENCE_TYPES?.BILL_CHARGE_REPORT;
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
        let selectedReportColumns: any = await ordersService.getReportList(loggedInUser?.decodedTokenInfo?.azp, reportTypeeeeee, reportBody);

        console.log("userlist22323323", selectedReportColumns?.data?.data)
        const transformedData = selectedReportColumns?.data?.data?.flatMap((item: any) => item.lineItems.map((lineItem: any) => ({
          itemName: lineItem?.itemName,
          itemType: lineItem?.itemType,
          serviceType: lineItem?.serviceType,
          netValue: lineItem?.netValue,
          unitPrice: lineItem?.unitPrice,
          postedDate: {
            createdAt: item?.metaInfo?.createdAt
          },
          invoiceDisplayId: item?.invoiceInfo?.invoiceDisplayId
        })));

        console.log(transformedData, "transformedData");
        setTableDataForMapping([transformedData])
        setBeforeTableData(transformedData)
        setLoading(false);

      }
      if (selectedReport?.data?.reportTemplate?.reportTemplateType === PREFERENCE_TYPES?.DAY_BOOK) {

        reportTypeeeeee = PREFERENCE_TYPES?.DAY_BOOK;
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
          type: item.status,
          uhid: item.customerInfo?.appUserDisplayId,
          patientName: item.customerInfo?.fullName,
          receiptAmount: ele?.paymentAmount,
          billNumber: item?.orderDisplayId
        })));
        const totalAmount = transformedData.reduce((sum: any, entry: any) => sum + entry.receiptAmount / 100, 0);
        console.log("totalAmount", totalAmount / 100)
        console.log("transformedData", transformedData)
        setTotalAmountTotal(totalAmount)
        setTableDataForMapping(transformedData)
        setBeforeTableData(transformedData)
        setLoading(false);
      }
      // if (selectedReport?.data?.reportTemplate?.reportTemplateType === PREFERENCE_TYPES?.DAY_BOOK) {

      //   reportTypeeeeee = PREFERENCE_TYPES?.DAY_BOOK;
      //   reportBody = {
      //     data: [
      //       {
      //         facilityIds: [loggedInUser?.decodedTokenInfo?.facility?.facilityId],
      //         resourceIds: [loggedInUser?.resourceId],
      //         fields: selectedReport?.data?.reportTemplate?.reportTemplateColumns,
      //         from: dateFilters?.from,
      //         to: dateFilters?.to
      //       }
      //     ]

      //   };
      //   console.log("reqbody1111111", reportBody)
      //   // console.log("reqbody1111111", reportTypeeeeee)
      //   let selectedReportColumns: any = await ordersService.getReportList(loggedInUser?.decodedTokenInfo?.azp, reportTypeeeeee, reportBody);
      //   console.log("3242424424242442", selectedReportColumns?.data?.data)
      //   const transformedData = selectedReportColumns?.data?.data?.flatMap((item: any) => item.lineItems.map((lineItem: any) => ({
      //     status: item?.status,
      //     itemName: lineItem?.itemName,
      //     itemType: lineItem?.itemType,
      //     serviceType: lineItem?.serviceType,
      //     unitPrice: lineItem?.unitPrice,
      //     discountInfo: lineItem?.discountInfo,
      //     sponsorshipAmount: lineItem?.sponsorshipAmount,
      //     closedInfo: {
      //       closedAt: item?.closedInfo?.closedAt
      //     },
      //     orderType: item?.orderType,
      //     orderBillId: item?.orderBillId
      //   })));

      //   console.log(transformedData, "transformedData");
      //   setTableDataForMapping([transformedData])
      //   setBeforeTableData(transformedData)
      //   setLoading(false);

      // }
    }

  }




  useEffect(() => {
    getPreferanceListForReport();

  }, [reportTemplateColumns, tableDataForMapping, selectedReportType, beforeTableData])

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
            Reports Dashboard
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
              {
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
              }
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
              {/* <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-4">
                  <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                    Filter By
                  </label>
                  <input
                    placeholder="UHID/Patient Name"
                    value={patientName}
                    className="max-w-sm w-60 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                    onChange={(e) => filterOrderByName(e)}
                    type="text"
                  />
                </div> */}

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
                onClick={generatePDF }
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
                <label className="block text-gray-500 font-bold md:text-right pr-2  ">
                  Report Category
                </label>
              </div>
              <Controller
                render={({ field }) => (
                  <Select
                    // {...field}
                    options={allListOfReportCategory}
                    onChange={(e: any) => getListOfAllTypesOfTemplates(e)}
                    getOptionLabel={(option: any) => option.label}
                    getOptionValue={(option) => option.value}
                    value={selectedReportCategoryValue}
                    // hideSelectedOptions={true}
                    // closeMenuOnSelect={false}
                    required
                    isMulti={false}
                    isSearchable={false}
                    name="reportTemplateCategory"
                    placeholder="Category "
                    className="w-64"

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
                  <Select
                    // {...field}
                    options={selectedReportType}
                    onChange={(e: any) => handleSelectReport(e)}
                    getOptionLabel={(option: any) => option.reportTemplateName || ''}
                    getOptionValue={(option: any) => option.reportTemplateName || ''}
                    value={reportTypeSelectedValue}
                    // hideSelectedOptions={true}
                    isMulti={false}
                    ref={selectInputRef}
                    isSearchable={false}
                    defaultValue="select"
                    required
                    // closeMenuOnSelect={false}
                    name="reportType"
                    placeholder="Type "
                    className="w-64"
                    id="reportType"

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
                        <>
                          {
                            selectedReportTypeForTabledata === PREFERENCE_TYPES?.PATIENT_DETAILS ?
                              <tr>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Sno
                                </th>

                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                                >
                                  Patient Name
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                                >
                                  Mobile No
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Alternate Mobile No
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  DoB
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Nationality
                                </th>

                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                                >
                                  Email
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Gender
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Age
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                                >
                                  Area
                                </th>

                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                                >
                                  Country
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Pincode
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Address
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  City
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  State
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Deactivate Date and Time
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Deactivation Reason
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Employer Name
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Employee Id
                                </th>
                              </tr> : null
                          }

                          {
                            selectedReportTypeForTabledata === PREFERENCE_TYPES?.PAYMENT_DETAILS ?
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
                                  Receipt No.
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                                >
                                  Patient Name
                                </th>

                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                                >
                                  Patient UHID
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                                >
                                  Payment Date
                                </th>

                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Bill Status
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Receipt Amount
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Payment Type
                                </th>

                              </tr> : null
                          }

                          {
                            selectedReportTypeForTabledata === PREFERENCE_TYPES?.BILL_REPORT ?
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
                                  Visit ID
                                </th>

                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Bill No.
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                                >
                                  Patient Name
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Gender
                                </th>

                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                                >
                                  Patiemnt to Pay Amount
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                                >
                                  Employer to Pay Amount
                                </th>

                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                                >
                                  Payment Status
                                </th>

                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                                >
                                  Payment Mode
                                </th>

                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                                >
                                  Payment Referance Id
                                </th>


                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Referal Name
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Source Of Awareness
                                </th>
                                {/* <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                                >
                                  Due Amount
                                </th> */}

                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Sponsor Amount
                                </th>

                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Open Date
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Age
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  DOB
                                </th>

                              </tr> : null
                          }
                          {
                            selectedReportTypeForTabledata === PREFERENCE_TYPES?.TAX_REPORT ?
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
                                  Visit Id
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
                                  Posted Date
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                                >
                                  Center Name
                                </th>

                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Sponsor Amount
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Final Date
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Patient to Pay
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                                >
                                  Employer to Pay Amount
                                </th>

                              </tr> : null
                          }
                          {
                            selectedReportTypeForTabledata === PREFERENCE_TYPES?.BILL_CHARGE_REPORT ?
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
                                  Bill No.
                                </th>

                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                                >
                                  Posted Date
                                </th>

                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Item Name
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Item Amount
                                </th>

                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Net Amount
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Service type
                                </th>

                              </tr> : null
                          }
                          {
                            selectedReportTypeForTabledata === PREFERENCE_TYPES?.DAY_BOOK ?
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
                                  Payment Date
                                </th>
                                <th
                                  scope="col"
                                  className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                                >
                                  Receipt No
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
                                  Bill No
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

                        </> : null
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
                        <>
                          {
                            selectedReportTypeForTabledata === PREFERENCE_TYPES?.PATIENT_DETAILS ?
                              <tr key={index}>
                                <td className="text-left px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {(currentPage - 1) * postPerPage + (index + 1)}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.appUserInfo?.fullName ? res?.appUserInfo?.fullName : "Not Available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.appUserInfo?.mobileNumber ? res?.appUserInfo?.mobileNumber : "Not Available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.appUserInfo?.altMobileNumber ? res?.appUserInfo?.altMobileNumber : "Not Available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.appUserInfo?.dob ? moment(res?.appUserInfo?.dob).format("DD-MMM-YYYY") : "Not Available"}

                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.appUserInfo?.citizenship ? res?.appUserInfo?.citizenship : "Not Available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.appUserInfo?.email ? res?.appUserInfo?.email : "Not Available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.appUserInfo?.gender ? res?.appUserInfo?.gender : "Not Available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.appUserInfo?.age ? res?.appUserInfo?.age : "Not Available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.appUserInfo?.permanentAddress?.area ? res?.appUserInfo?.permanentAddress?.area : "Not available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.appUserInfo?.permanentAddress?.country ? res?.appUserInfo?.permanentAddress?.country : "Not available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.appUserInfo?.permanentAddress?.pincode ? res?.appUserInfo?.permanentAddress?.pincode : "Not available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.appUserInfo?.temporaryAddress?.address ? res?.appUserInfo?.temporaryAddress?.address : "Not Available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.appUserInfo?.temporaryAddress?.city ? res?.appUserInfo?.temporaryAddress?.city : "Not Available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.appUserInfo?.temporaryAddress?.state ? res?.appUserInfo?.temporaryAddress?.state : "Not available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.deactivatedInfo?.deactivatedAt ? res?.deactivatedInfo?.deactivatedAt : "Not available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.deactivatedInfo?.reason ? res?.deactivatedInfo?.reason : "Not available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.employerInfo?.employerName ? res?.employerInfo?.employerName : "Not Available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.employerInfo?.employeeId ? res?.employerInfo?.employeeId : "Not Available"}
                                </td>
                              </tr> : null
                          }
                          {
                            selectedReportTypeForTabledata === PREFERENCE_TYPES?.PAYMENT_DETAILS ?
                              <tr key={index}>
                                <td className="text-left px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {(currentPage - 1) * postPerPage + (index + 1)}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.invoiceInfo ? res?.invoiceInfo : "Not Available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.patientName ? res?.patientName : "Not Available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.patientUHID ? res?.patientUHID : "Not Available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.paymentDate ? dateNew(res?.paymentDate) : "Not Available"}

                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.status ? res?.status : "Not Available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.paymentsAmount ? res?.paymentsAmount / 100 : 0}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.paymentGateway ? res?.paymentGateway : "Not Available"}
                                </td>
                              </tr> : null
                          }
                          {
                            selectedReportTypeForTabledata === PREFERENCE_TYPES?.BILL_REPORT ?
                              <tr key={index}>
                                <td className="text-left px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {(currentPage - 1) * postPerPage + (index + 1)}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.visitDisplayId ? res?.visitDisplayId : "Not Available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.invoiceInfo?.invoiceDisplayId ? res?.invoiceInfo?.invoiceDisplayId : "Not Available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.customerInfo?.fullName}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.customerInfo?.gender ? res?.customerInfo?.gender : "Not Available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.customerToPay ? res?.customerToPay : 0}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.employerToPay ? res?.employerToPay : 0}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.payments?.[0]?.paymentStatus ? res?.payments?.[0]?.paymentStatus : "Not Available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.payments?.[0]?.paymentGateway ? res?.payments?.[0]?.paymentGateway : "Not Available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.payments?.[0]?.gatewayReferenceNo ? res?.payments?.[0]?.gatewayReferenceNo : "Not Available"}
                                </td>

                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.referralInfo?.referralName ? res?.referralInfo?.referralName : "Not Available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.sourceOfAwareness?.awarenessSourceName ? res?.sourceOfAwareness?.awarenessSourceName : "Not Available"}
                                </td>
                                {/* <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.dueAmount ? res?.dueAmount : 0}
                                </td> */}
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.sponsorInfo?.sponsorAmount ? res?.sponsorInfo?.sponsorAmount : 0}
                                </td>

                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.openInfo?.openedAt ? dateNew(res?.openInfo?.openedAt) : "Not Available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.customerInfo?.appUserInfo?.age ? res?.customerInfo?.appUserInfo?.age : "Not Available"}
                                </td>

                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.customerInfo?.appUserInfo?.dob ? moment(res?.appUserInfo?.dob).format("DD-MMM-YYYY") : "Not Available"}
                                </td>
                              </tr> : null
                          }
                          {
                            selectedReportTypeForTabledata === PREFERENCE_TYPES?.TAX_REPORT ?
                              <tr key={index}>
                                <td className="text-left px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {(currentPage - 1) * postPerPage + (index + 1)}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.visitDisplayId ? res?.visitDisplayId : "Not Available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.invoiceInfo?.invoiceDisplayId ? res?.invoiceInfo?.invoiceDisplayId : "Not Available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.openInfo?.openedAt ? dateNew(res?.openInfo?.openedAt) : "not Available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.facilityInfo?.facilityName ? res?.facilityInfo?.facilityName : "Not Available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.sponsorInfo?.sponsorAmount ? res?.sponsorInfo?.sponsorAmount : 0}

                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.closedInfo?.closedAt ? dateNew(res?.closedInfo?.closedAt) : "Not Available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.customerToPay ? res?.customerToPay : 0}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.employerToPay ? res?.employerToPay : 0}
                                </td>
                              </tr> : null
                          }

                          {selectedReportTypeForTabledata === PREFERENCE_TYPES?.BILL_CHARGE_REPORT ?
                            <tr key={index}>
                              <td className="text-left px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                                {(currentPage - 1) * postPerPage + (index + 1)}
                              </td>
                              <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                {res?.invoiceDisplayId ? res?.invoiceDisplayId : "Not Available"}
                              </td>

                              <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                {res?.postedDate?.createdAt ? dateNew(res?.postedDate?.createdAt) : "Not Available"}
                              </td>
                              <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                {res?.itemName ? res?.itemName : "Not Available"}
                              </td>

                              <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                {res?.unitPrice ? res?.unitPrice : 0}
                              </td>

                              <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                {res?.netValue ? res?.netValue : 0}
                              </td>
                              <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                {res?.serviceType ? res?.serviceType : "Not Available"}
                              </td>
                            </tr> : null
                          }

                          {
                            selectedReportTypeForTabledata === PREFERENCE_TYPES?.DAY_BOOK ?
                              <tr key={index}>
                                <td className="text-left px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {(currentPage - 1) * postPerPage + (index + 1)}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.paymentDate ? dateNew(res?.paymentDate) : "Not Available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.receiptNumber ? res?.receiptNumber : "Not Available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.type ? res?.type : "Not Available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.uhid ? res?.uhid : "Not Available"}
                                </td>

                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.billNumber ? res?.billNumber : "Not Available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.patientName ? res?.patientName : "Not Available"}
                                </td>
                                <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {res?.receiptAmount ? Number(res?.receiptAmount / 100) : 0}
                                </td>
                              </tr> : null
                          }

                        </>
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

export default ReportDashboards;

