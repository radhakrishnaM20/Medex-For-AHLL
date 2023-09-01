

/* This example requires Tailwind CSS v2.0+ */
import { Fragment, useEffect, useRef, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { useRouter } from "next/router";
import { ApprovalStatus, ApprovalType, DiscountApplyingAs, DiscountType, LineItemStatus, MedexOrderStatus } from "../../models/MedexOrder";
import { DiscountStatus } from "../../models/MedexOrder";
import AlertMesseages from "./AlertMesseages";
import ordersService from "../../services/orders.service";
import iamService from "../../services/iam.service";
import Handlebars from "handlebars";
import { PREFERENCE_TYPES } from "../../constants";
import DailogBox from "./DailogBox";
import creditNoteService from "../../services/creditNote.service";
import Message from "./Message";
import patientDepositService from "../../services/patientDeposit.service";

export default function SpecialDiscountModel({ open, setOpen, ApischemaData, setApiSchemaData, updateHandler, tableItemData }: any) {
  const cancelButtonRef = useRef(null);
  const [applyingDiscountInfo, setApplyingDiscountInfo] = useState({ discountType: '', discountValue: 0 })
  const [alertMessage, setAlertMessage] = useState('')
  const [alertMessageStatus, setAlertMessageStatus] = useState(false)
  const [invoiceData, setInvoiceData] = useState<any>()
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [openDailog, setOpenDailog] = useState(false)
  const router = useRouter();
  const { authToken }: any = useRouter().query;
  const [discountValue, setDiscountValue] = useState(0)
  const [reundedAmount, setRefundedAmount] = useState(0)
  const [disableSubmitButton, setDisableSubmitButton] = useState(false)

  const [refundDetailsBank, setRefundDetailsBank] = useState<any>({
    accountName: "",
    accountNo: "",
    ifsc: "",
    bankName: "",
    refundRemarks: "",
    accountType: "",
    refundMode: "",
    documents: []
  })
  useEffect(() => {
    getRefundedAmount()
  }, [])

  const getRefundedAmount = async () => {
    const getCreditNoteByOrderId = await creditNoteService.creditnoteByOrderId(ApischemaData?.orderId)

    const creditNoteArray = getCreditNoteByOrderId?.data?.CreditNote
    let creditedAmount = creditNoteArray?.reduce((acc: any, item: any) => acc + item?.creditAmount, 0)

  }
  const getBankDetails = (e: any) => {
    const { name, value } = e.target;

    // Adding validations for each field
    let newValue = value;
    if (name === "accountName") {
      // Allow only alphabets and spaces
      newValue = value.replace(/[^a-zA-Z\s]/g, "");
    } else if (name === "accountNo") {
      // Allow only numbers
      newValue = value.replace(/\D/g, "");
    } else if (name === "ifsc") {
      // Allow only alphanumeric characters
      newValue = value.replace(/[^a-zA-Z0-9]/g, "");
    } else if (name === "bankName") {
      // Allow only alphabets and spaces
      newValue = value.replace(/[^a-zA-Z\s]/g, "");
    }

    setRefundDetailsBank({
      ...refundDetailsBank,
      [name]: newValue,
    });
  };

  const getDiscountType = (e: any) => {
    setDiscountValue(0)
    applyingDiscountInfo.discountType = e.target.value
    setApplyingDiscountInfo(applyingDiscountInfo)
  }

  const getDiscountValue = async (e: any) => {

    if (applyingDiscountInfo.discountType === "") {
      setAlertMessage('Select Discount Type')
      setAlertMessageStatus(true)
      return;
    }
    if (applyingDiscountInfo.discountType === DiscountType.PERCENTAGE && e.target.value > 100 || e.target.value < 0) {
      e.target.value = 0
      setAlertMessage('Enter valid discount')
      setAlertMessageStatus(true)
      setDiscountValue(() => 0);
      return
    } else if (applyingDiscountInfo.discountType === DiscountType.RUPEE && e.target.value > (ApischemaData.totalPaidAmount - (ApischemaData?.refundAmount ? ApischemaData?.refundAmount : 0) - ((ApischemaData?.valueTransferRefundedAmount ? ApischemaData?.valueTransferRefundedAmount : 0)))) {
      e.target.value = 0
      setAlertMessage(`You can't apply for more than paid amount discount-${Number(ApischemaData.totalPaidAmount - (ApischemaData?.refundAmount ? ApischemaData?.refundAmount : 0) - ((ApischemaData?.valueTransferRefundedAmount ? ApischemaData?.valueTransferRefundedAmount : 0)))?.toFixed(2)}`)
      setAlertMessageStatus(true)
      setDiscountValue(() => 0);
      return
    }
    else {
      applyingDiscountInfo.discountValue = e.target.value
      setDiscountValue(e.target.value)
      setApplyingDiscountInfo(applyingDiscountInfo)

    }

    //   if(applyingDiscountInfo.discountType===DiscountType.PERCENTAGE && e.target.value>100 || e.target.value<0 ){
    //     e.target.value=0
    //     setAlertMessage('Enter valid discount')
    //     setAlertMessageStatus(true)
    // }else{
    //    applyingDiscountInfo.discountValue=e.target.value
    //    setApplyingDiscountInfo(applyingDiscountInfo)
    // }


  }

  const applyForClosedBillDiscount = async () => {

    const getCreditNoteByOrderId = await creditNoteService.creditnoteByOrderId(ApischemaData?.orderId)

    let refundedToDeposit = 0

    if (ApischemaData?.refundPatientDepositInfo?.length) {
      refundedToDeposit = ApischemaData?.refundPatientDepositInfo?.reduce((acc: any, item: any) => acc + (item?.refundPatientDepositAmount || 0), 0)
    }
    if (discountValue <= 0) {
      setAlertMessage('Discount cannot be zero')
      setAlertMessageStatus(true)
      return
    }


    let tempApiSchemaData = { ...ApischemaData }



    // updateOpenOrder(tempApiSchemaData)
    getApprovalAuthorityForDiscount(ApischemaData.orderId, tempApiSchemaData, refundedToDeposit)
    setApiSchemaData(tempApiSchemaData)
    setOpen(false)
    // setTitleDatavalue("Updated Successfully");
    // setOpenDailog(true)


  }

  const updateOpenOrder = (apiData: any) => {

    ordersService.createOrdersData(apiData).then((res) => {
      if (res?.data?.status == "Success") {
        setApiSchemaData(apiData);
        setTitleDatavalue("Updated Successfully");
        setOpenDailog(true);
      }
    });
  };

  useEffect(() => {
    getInvoiceData()
  }, [])

  const getInvoiceData = () => {
    ordersService
      .getInvoiceByOrderIdwithToken(ApischemaData?.orderId, authToken)
      .then((response: any) => {
        setInvoiceData({ ...response?.data?.invoice });
      })
      .catch((err) => {
        console.log(err);
      });
  };



  const getApprovalAuthorityForDiscount = async (orderId: any, tempApiSchemaData: any, refundedToDeposit: any) => {

    let currentAuthorityApprover: any;
    let approverHierachyList: any;
    let tempApiData: any = { ...tempApiSchemaData }
    await iamService.getApprovalAuthorityList(ApischemaData?.facilityInfo?.facilityId, ApprovalType?.POSTBILL_DISCOUNT)
      .then((res) => {
        approverHierachyList = res?.data?.list;
        res?.data?.list?.hierarchyList?.map((authorityInfo: any) => {
          authorityInfo.status = ApprovalStatus?.PENDING
          if (authorityInfo?.level == 1) {
            currentAuthorityApprover = authorityInfo
          }
        })
      })
    if (approverHierachyList === null || approverHierachyList === undefined) {
      setAlertMessage('Please set the approval hierarchy before applying post bill discount');
      setAlertMessageStatus(true)
      setDiscountValue(() => 0);
      return
    }
    const getCreditNoteByOrderId = await creditNoteService.creditnoteByOrderId(ApischemaData.orderId)

    const creditNoteArray = getCreditNoteByOrderId?.data?.CreditNote

    // const refundedAmountFromCancel = creditNoteArray?.reduce((acc: any, item: any) => item?.creditFor!=='cancel'?( acc + item?.creditAmount):acc, 0)
    let refundableAmount = 0
    // let cancelledItemsBeforePostBill=0
    tempApiData.status = MedexOrderStatus?.DISCOUNT_PENDING
    tempApiData.postBillDiscount = {
      discountInfo: {
        discountType: applyingDiscountInfo?.discountType,
        discountValue: applyingDiscountInfo?.discountValue
      },
      planName: 'Post Bill Discount',
      isApprovalRequired: true,
      discountStatus: DiscountStatus?.pending,
      refundOnPostBill: refundableAmount,
      discountRejectReason: ''

    }

    if (tempApiData?.postBillDiscount?.discountInfo?.discountType === DiscountType?.PERCENTAGE) {
      let tempPassLocalPaidAmount = ApischemaData?.payments?.reduce((acc: any, item: any) => acc + (item?.paymentAmount / 100), 0)


      refundableAmount = (tempApiData?.postBillDiscount?.discountInfo?.discountValue / 100) * (tempPassLocalPaidAmount - (tempApiData?.valueTransferRefundedAmount ? tempApiData?.valueTransferRefundedAmount : 0) - (tempApiData?.refundAmount ? tempApiData?.refundAmount : 0));
      tempApiData.postBillDiscount.refundOnPostBill = refundableAmount

    } else if (tempApiData?.postBillDiscount?.discountInfo?.discountType === DiscountType?.RUPEE) {

      let tempPassLocalPaidAmount = ApischemaData?.payments?.reduce((acc: any, item: any) => acc + (item?.paymentAmount / 100), 0)
      refundableAmount = tempApiData?.postBillDiscount?.discountInfo?.discountValue
      if (tempApiData?.postBillDiscount?.discountInfo?.discountValue > (tempPassLocalPaidAmount - (tempApiData?.refundAmount ? tempApiData?.refundAmount : 0) - (tempApiData?.valueTransferRefundedAmount ? tempApiData?.valueTransferRefundedAmount : 0))) {
        setAlertMessage(`Maximum refund can be ${Math.round(tempPassLocalPaidAmount - (tempApiData?.refundAmount ? tempApiData?.refundAmount : 0) - (tempApiData?.valueTransferRefundedAmount ? tempApiData?.valueTransferRefundedAmount : 0))}`)
        setAlertMessageStatus(true)
        setDiscountValue(() => 0);
        return
      }
      // if(tempApiData?.postBillDiscount?.discountInfo?.discountType === ""){
      //   setAlertMessage('Select Discount Type');
      //   setAlertMessageStatus(true);
      //   return;
      // }

      tempApiData.postBillDiscount.refundOnPostBill = refundableAmount
    }



    // let approvalLogList: any;

    // let approvalLog = {
    //   sourceId: orderId,
    //   approvalType: ApprovalType?.POSTBILL_DISCOUNT,
    //   facilityId: ApischemaData?.facilityInfo?.facilityId
    // };
    // approvalLogList = approverHierachyList;

    // let approvalHierarchyId: any = "";

    // await ordersService
    //   .createApprovallog({ approvalLog })
    //   .then((res) => {
    //     console.log(res, `createApprovallog`)
    //     setTitleDatavalue(res?.data?.approvalHierarchyLog);
    //     setOpen(true);
    //   });
    setApiSchemaData(tempApiData)
    // updateOpenOrder(tempApiData);
    createApprovalLog(orderId, approverHierachyList, currentAuthorityApprover, tempApiData, refundableAmount)
  }

  const createApprovalLog = async (orderId: any, approvalsList: any, currentAuthorityApprover: any, tempApiSchemaData: any, refundableAmount: any) => {
    // let approvalLogBody = {
    //   clientId: ApischemaData?.clientId,
    //   status: ApprovalStatus?.PENDING,
    //   approvalType: approvalsList?.approvalType,
    //   sourceId: orderId,
    //   currentApproverInfo: currentAuthorityApprover,
    //   changeLog: approvalsList?.hierarchyList
    // }
    // let approvalHierarchyId;
    // await ordersService.createApprovallog(approvalLogBody).then((res) => {
    //   approvalHierarchyId = res?.data?.approvalHierarchyLog
    // })
    let approvalLogList: any;

    let approvalLog = {
      sourceId: orderId,
      approvalType: ApprovalType?.POSTBILL_DISCOUNT,
      facilityId: ApischemaData?.facilityInfo?.facilityId
    };
    approvalLogList = approvalsList?.hierarchyList;

    let approvalHierarchyId: any = "";

    await ordersService
      .createApprovallog({ approvalLog })
      .then((res) => {
        console.log(res, `createApprovallog`)
        setAlertMessage(res?.data?.approvalHierarchyLog);
        setAlertMessageStatus(true);
      });

    // sendingOrderIdToTemplateHandler(currentAuthorityApprover?.email, approvalsList, approvalHierarchyId, tempApiSchemaData, refundableAmount);
  }

  // const sendingOrderIdToTemplateHandler = async (currentAuthorityApproverEmail: any, approvalsList: any, approvalHierarchyId: any, tempApiSchemaData: any, refundableAmount: any) => {

  //   // let approvalLogList = approvalsList
  //   // let approverEmailId = currentAuthorityApproverEmail;
  //   //  const source = `<!DOCTYPE html>
  //   // <html>
  //   // <script>
  //   //     function approve(url) {
  //   //         window.open(url);
  //   //     }
  //   //     function reject(url) {
  //   //         window.open(url);
  //   //     }
  //   // </script>
  //   // <meta name="viewport" content="width=device-width, initial-scale=1.0">

  //   // <body>
  //   //     <div style="float: right; margin-right:10px; margin-top:20px">
  //   //     <a href="${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/approvalTemplates/{{baseUrlRoute}}?approvalHierarchyId={{approvalHierarchyId}}&emailId={{email}}&customerName={{customerName}}&apiUrl=${process.env.NEXT_PUBLIC_ORDERS_URI}" style="background-color: #4caf50;
  //   //         border: none;
  //   //         color: white;
  //   //         padding: 10px 25px;
  //   //         text-align: center;
  //   //         text-decoration: none;
  //   //         display: inline-block;
  //   //         font-size: 16px;
  //   //         border-radius: 10px;
  //   //         margin: 4px 2px;
  //   //         cursor: pointer;">Take Action
  //   //       </a>
  //   //     </div>
  //   //     <p style="font-size: 20px;">Dear Authorizer, Discount approval is required for the following order. Kindly do the
  //   //         needful.</p>
  //   //     <br />

  //   //     <div class="customerInfo">
  //   //         <h5 style="font-size:16px">Customer Details:</h5>
  //   //         <table style="width: 100%;">
  //   //             <thead>
  //   //                 <tr>
  //   //                     <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Customer Info:</th>
  //   //                     <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Customer Identifier(UHID):
  //   //                     </th>
  //   //                     <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Contact Info: </th>
  //   //                     <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Address: </th>
  //   //                 </tr>
  //   //             </thead>
  //   //             <tbody>
  //   //                 <tr>
  //   //                     <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerName}},
  //   //                         {{customerGender}}</td>
  //   //                     <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerUhid}}</td>
  //   //                     <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerMobile}},
  //   //                         {{customerEmail}}</td>
  //   //                     <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerAddress}}</td>
  //   //                 </tr>
  //   //             </tbody>
  //   //         </table>
  //   //         <h5 style="font-size:16px">Additional Information:</h5>
  //   //         <table style="width: 100%;">
  //   //             <thead>
  //   //                 <tr>
  //   //                     <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Order ID</th>
  //   //                     <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Bill No.:</th>
  //   //                     <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;"> </th>
  //   //                     <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Discount </th>
  //   //                 </tr>
  //   //             </thead>
  //   //             <tbody>
  //   //                 <tr>
  //   //                     <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{orderInfo.orderDisplayID}}</td>
  //   //                     <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{orderInfo.billNo}}</td>
  //   //                     <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">
  //   //                         Post Bill Discount</td>
  //   //                     <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{orderInfo.discount}}</td>

  //   //                 </tr>
  //   //             </tbody>
  //   //         </table> <table style="margin-top:20px; width:100%">
  //   //         <thead>
  //   //             <tr>
  //   //                 <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">S.No</th>
  //   //                 <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Item Details</th>
  //   //                 <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Rate Card</th>
  //   //                 <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Item Status</th>
  //   //                 <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Unit Price</th>
  //   //                 <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Quantity</th>
  //   //                 <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Discount</th>
  //   //                 <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Tax Amount</th>
  //   //                 <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Net Value</th>
  //   //             </tr>
  //   //         </thead>
  //   //         <tbody>
  //   //             {{#each orderInfo.lineItems}}
  //   //             <tr>
  //   //                 <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{index}}</td>
  //   //                 <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{itemName}}</td>
  //   //                 <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{rateCardInfo.rateCardName}} </td>
  //   //                 <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{status}} </td>
  //   //                 <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{unitPrice}}</td>
  //   //                 <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{quantity}}</td>
  //   //                 <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{discountInRupees}}</td>
  //   //                 <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{taxAfterDiscount}}</td>
  //   //                 <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{totalAfterDiscount}}</td>
  //   //             </tr>
  //   //             {{/each}}
  //   //         </tbody>
  //   //         </table>

  //   //         <table style="width: 100%;">
  //   //             <thead>
  //   //                 <tr>
  //   //                     <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Total Amount</th>
  //   //                     <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">After Discount Amount</th>
  //   //                     <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Amount Paid</th>
  //   //                     <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Amount Due</th>
  //   //                     <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Refundable Amount</th>

  //   //                 </tr>
  //   //             </thead>
  //   //             <tbody>
  //   //                 <tr>
  //   //                     <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.totalAmount}}
  //   //                     </td>
  //   //                     <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR.
  //   //                         {{orderInfo.afterDiscountAmount}}</td>
  //   //                     <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.amountPaid}}
  //   //                     </td>
  //   //                     <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.amountDue}}
  //   //                     </td>
  //   //                     <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR. {{orderInfo.refundableAmount}}
  //   //                     </td>
  //   //                 </tr>
  //   //             </tbody>
  //   //         </table>
  //   //         <h5 style="font-size:16px">Approval Information:</h5>
  //   //             <table style="width: 100%;">
  //   //             <thead>
  //   //                 <tr>
  //   //                     <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Level</th>
  //   //                     <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Approver Name</th>
  //   //                     <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Role</th>
  //   //                     <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Status</th>

  //   //                 </tr>
  //   //             </thead>
  //   //             <tbody>
  //   //                           {{#each approvalLog}}

  //   //                 <tr>
  //   //                     <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{level}}</td>
  //   //                     <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{name}}</td>
  //   //                     <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{role}}</td>
  //   //                     <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{status}}</td>
  //   //                   </tr>
  //   //                             {{/each}}

  //   //             </tbody>
  //   //         </table>

  //   //         <div style="float: right; margin-right:10px; margin-top:20px">
  //   //         <a href="${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/approvalTemplates/{{baseUrlRoute}}?approvalHierarchyId={{approvalHierarchyId}}&emailId={{email}}&customerName={{customerName}}&apiUrl=${process.env.NEXT_PUBLIC_ORDERS_URI}" style="background-color: #4caf50;
  //   //             border: none;
  //   //             color: white;
  //   //             padding: 10px 25px;
  //   //             text-align: center;
  //   //             text-decoration: none;
  //   //             display: inline-block;
  //   //             font-size: 16px;
  //   //             border-radius: 10px;
  //   //             margin: 4px 2px;
  //   //             cursor: pointer;">Take Action</a>
  //   //         </div>
  //   // </body>

  //   // </html>
  //   // `

  //   const data: any = {
  //     customerName: tempApiSchemaData?.customerInfo?.fullName,
  //     customerGender: tempApiSchemaData?.customerInfo?.gender,
  //     customerUhid: tempApiSchemaData?.customerInfo?.appUserDisplayId,
  //     customerMobile: tempApiSchemaData?.customerInfo?.phone,
  //     customerEmail: tempApiSchemaData?.customerInfo?.email,
  //     customerAddress: tempApiSchemaData?.customerInfo?.address,
  //     // email: approverEmailId,
  //     baseUrlRoute: "",

  //     approvalHierarchyId: approvalHierarchyId,
  //     approvalLog: approvalsList?.hierarchyList,

  //     orderInfo: {
  //       orderDisplayID: tempApiSchemaData?.orderDisplayId,
  //       orderID: tempApiSchemaData?.orderDisplayId,
  //       billNo: tempApiSchemaData?.orderBillId,


  //       emiSponsor: "",
  //       remarks: "",
  //       emiReqRaisedAt: "",
  //       amountDue: 0,
  //       lineItems: tempApiSchemaData?.lineItems,


  //       discountPlanCategory: 'Post Bill Discount',
  //       discount: tempApiSchemaData?.postBillDiscount?.discountInfo?.discountType === DiscountType.PERCENTAGE ? `${tempApiSchemaData?.postBillDiscount?.discountInfo?.discountValue}%` :
  //         `${tempApiSchemaData?.postBillDiscount?.discountInfo?.discountValue}₹`,

  //       totalAmount: tempApiSchemaData?.totalAmount,
  //       afterDiscountAmount: tempApiSchemaData?.totalAfterDiscount,
  //       amountPaid: tempApiSchemaData?.totalPaidAmount,
  //       refundableAmount: Number(refundableAmount)?.toFixed(2)


  //     },
  //   }

  //   data.baseUrlRoute = "approvalEmail.html"

  //   if (data?.orderInfo?.lineItems?.length > 0) {
  //     data?.orderInfo?.lineItems?.map((item: any, idx: any) => {
  //       item.index = idx + 1
  //     })
  //   }

  //   const template: any = Handlebars.compile(source);
  //   let finalTemplateData: any = template(data);



  //   let emailBody = {
  //     emails: [
  //       {
  //         templateId: "email_trigger",
  //         email: approverEmailId,
  //         subject: `${ApischemaData?.customerInfo?.fullName} order needs your approval`,
  //         templateData: String(finalTemplateData),
  //       },
  //     ],
  //   };


  //   // await ordersService
  //   //   .approvalEmailTriggering(emailBody?.emails)
  //   //   .then((res: any) => {
  //   //   });
  // };

  const handleValidation = async () => {

    let patientDepositExists = false
    if (refundDetailsBank?.refundMode === "nonRefundable") {
      await patientDepositService
        .getPatientDepositByAppUserId(ApischemaData?.customerInfo?.appUserId)
        .then((res) => {
          res?.data?.singlePatientDepositData === null ? patientDepositExists = false : patientDepositExists = true
        });
    }

    if (refundDetailsBank?.refundMode === "nonRefundable" && !patientDepositExists) {
      setAlertMessage(
        "Please Create Patient Deposit or Choose Another Refund Mode"
      );
      setAlertMessageStatus(true);
    }
    else
      if (refundDetailsBank?.refundMode === "refundable" && (refundDetailsBank?.accountName === "" || refundDetailsBank?.accountNo === ""
        || refundDetailsBank?.ifsc === "" || refundDetailsBank?.bankName === "" || refundDetailsBank?.accountType === "")
        || refundDetailsBank?.refundMode === "") {
        setAlertMessage("Please enter all details accordingly...");
        setAlertMessageStatus(true)
        return
      }
      else {
        ApischemaData.refundInfo = refundDetailsBank
        setApiSchemaData(() => ApischemaData)
        // applyForClosedBillDiscount()
      }
    applyForClosedBillDiscount()
    setDisableSubmitButton(true);
  }

  return (
    <div>

      <Transition.Root show={open} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-10"
          initialFocus={cancelButtonRef}
          onClose={setOpen}
        >
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
          </Transition.Child>

          <div className="fixed z-10 inset-0 overflow-y-auto">
            <div className="flex items-end sm:items-center justify-center min-h-full p-4 text-center sm:p-0">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                enterTo="opacity-100 translate-y-0 sm:scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              >
                <Dialog.Panel className="relative bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:max-w-lg sm:w-full">
                  <div className="px-4 pt-5 pb-4 sm:p-6 sm:pb-4 flex justify-center bg-surface">
                    <div className="sm:flex sm:items-start">
                      <div className="mt-3 text-center  sm:mt-0 sm:ml-4 sm:text-left">
                        <Dialog.Title
                          as="h3"
                          className="text-lg leading-6 font-bold text-gray-900"
                        >
                          Post Bill Discount
                        </Dialog.Title>
                      </div>
                      <br />

                    </div>
                  </div>
                  <div className="grid gap-6 md:grid-cols-2 m-2 px-3 py-1">
                    <div>
                      <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-white text-start pt-4">
                        Select Discount Type
                      </label>
                      <select
                        name=""
                        id=""
                        onChange={(e) => getDiscountType(e)}
                        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                      >
                        <option hidden>Select</option>
                        <option value={DiscountType.PERCENTAGE}>
                          PERCENTAGE (%)
                        </option>
                        <option value={DiscountType.RUPEE}>AMOUNT (₹)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-white text-start pt-4">
                        Add Discount
                      </label>
                      <input
                        autoComplete="off"
                        type="number"
                        value={discountValue}
                        onChange={(e) => getDiscountValue(e)}
                        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                      />
                    </div>
                  </div>
                  <div className="text-left px-5">
                    <label className="text-sm">
                      Refund Mode <span className="text-red-600 pr-2">*</span>
                    </label>
                    <select
                      id="refundMode"
                      name="refundMode"
                      value={refundDetailsBank?.refundMode}
                      onChange={(e) => getBankDetails(e)}
                    >
                      <option value=""> Select </option>
                      <option value="refundable">Refundable</option>
                      <option value="nonRefundable">Non-Refundable</option>
                    </select>
                  </div>
                  <Message
                    ApiData={ApischemaData}
                    refundDetailsBank={refundDetailsBank}
                    setRefundDetailsBank={setRefundDetailsBank}
                    getBankDetails={getBankDetails}
                  />
                  <div className="px-2 justify-center py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                    {
                      disableSubmitButton === false ?
                        <button
                          type="button"
                          className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary-600 hover:bg-primary-700  text-base font-medium text-white  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 sm:ml-3 sm:w-auto sm:text-sm"
                          onClick={() => handleValidation()}
                        >
                          Go To Approve
                        </button> : null}
                  </div>

                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition.Root>

      <AlertMesseages open={alertMessageStatus} setOpen={setAlertMessageStatus} message={alertMessage} />

      <DailogBox
        open={openDailog}
        setOpen={setOpenDailog}
        titleDataValue={titleDataValue}
      />

    </div>
  );
}

