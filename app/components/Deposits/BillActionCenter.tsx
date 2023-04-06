//@no-check
import {
  ApprovalStatus,
  ApprovalType,
  DepositStatus,
  MedexOrderStatus,
  RefundMode,
} from "../../models/MedexOrder";
import { Fragment, useCallback, useEffect, useState } from "react";
import router, { useRouter } from "next/router";
import moment from "moment";
import DailogBox from "../Billing/DailogBox";
import CancelRemarksDialogBox from "./CancelRemarks";
import AlertMesseages from "../Billing/AlertMesseages";
import depositservice from "../../services/deposit.service";
import * as Handlebars from "handlebars";
import communicationService from "../../services/communication.service";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import ordersService from "../../services/orders.service";
import { Sku_Type } from "../../models/MedexSku";

class CheckoutType {
  static CHECKOUT = "Checkout";
  static PARTIAL_CHECKOUT = "Partial Checkout";
}

const checkoutOptions = [
  {
    title: CheckoutType.CHECKOUT,
    description: "Pay due amount at in single transaction.",
    current: true,
  },
  // {
  //   title: CheckoutType.PARTIAL_CHECKOUT,
  //   description: "Split payment for due amount into multiple transactions.",
  //   current: false,
  // },
];

function classNames(...classes: any) {
  return classes.filter(Boolean).join(" ");
}

// const initialValues = {
//   clientType: "customer",
//   refundTo: "bank_transfer",
//   accountName: "",
//   accountNo: "",
//   ifsc: "",
// };

const BillActionCenter = ({
  ApiData,
  setApiSchemaData,
  updateHandler,
  partialAmountChange,
  hidecancel,
  setHideCancel,
  tableItemData,
  createPaymentOrder,
  updateDepositToOrder
 }: any) => {
  // const [creditAt, setCreditAt] = useState(initialValues);
  const [showModal, setShowModal] = useState(false);
  const [open, setOpen] = useState(false);
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [showPrintInvoice, setPrintInvoice] = useState(true);
  const [openCancelRemarks, setOpenCancelRemarks] = useState(false);
  const [reason, setReason] = useState();
  const [blobUrl, setBlobUrl] = useState([]);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [refundDetailsBank, setRefundDetailsBank] = useState({
    accountName: "",
    accountNo: "",
    ifsc: "",
    supportingDocuments: [],
  });
  const [refundDetailsUpi, setRefundDetailsUpi] = useState({
    upiId: "",
  });

  const [refundMode, setRefundMode] = useState("");
  const exchangeToken = localStorage.getItem("exchangeToken");

  const cancelbillHandler = () => {

    setHideCancel(true);
    setPrintInvoice(false);
  };
  if (ApiData?.depositStatus === "") {
    ApiData?.depositStatus === DepositStatus.NEW;
  }

  const ReviewButtonHandler = () => {
    let validation: any = [];

    if ((MedexOrderStatus.HIDDEN = true)) {
      setOpenCancelRemarks(true);
      setPrintInvoice(false);
    } else {
      setTitleDatavalue("Please Select Any Items For Cancelling ...!");
      setOpen(true);
      return;
    }
  };

  console.log(tableItemData, "ApidDataBillActionCenter");

  let refund: any;

  const cancelPackage = async (e: any) => {
    if (refundMode === RefundMode.BANK_TRANSFER) {
      if (reason === null || reason === "") {
        setTitleDatavalue("Please Fill All the Details");
        setOpen(true);
        return;
      }
    }
    if (refundMode === RefundMode.UPI) {
      if (
        reason === null ||
        refundDetailsUpi.upiId === null ||
        reason === "" ||
        refundDetailsUpi.upiId === ""
      ) {
        setTitleDatavalue("Please Fill All the Details");
        setOpen(true);
        return;
      }
    }
    let approverEmailId = "";
    let approvalHierarchyId: any = "";
    let approvalLogBody = {};
    let approvalLogList: any;

    await iamService
      .getApprovalAuthorityList(
        ApiData?.facilityInfo?.facilityId,
        ApprovalType.DEPOSIT_APPROVAL
      )
      .then((res) => {
        console.log(res, "get approver details for order cancellation2");
        res.data.list.hierarchyList.map((authorityInfo: any) => {
          authorityInfo.status = ApprovalStatus.PENDING;
          if (authorityInfo.level == 1) {
            approverEmailId = authorityInfo.email;
            approvalLogBody = {
              status: ApprovalStatus.PENDING,
              approvalType: ApprovalType.DEPOSIT_APPROVAL,
              sourceId: ApiData.depositId,
              currentApproverInfo: authorityInfo,
              changeLog: res?.data?.list?.hierarchyList,

            };
            approvalLogList = res?.data?.list?.hierarchyList;
          }
        });
      });

    await ordersService.createApprovallog(approvalLogBody).then((res) => {
      console.log(
        res?.data?.approvalHierarchyLog,
        approvalLogBody,
        "approval log creation"
      );
      approvalHierarchyId = res?.data?.approvalHierarchyLog;
      // ApiData.approvalHierarchyId = res?.data?.approvalHierarchyLog
    });

    let refundInfoSchema = {
      refundAmount: 0,
    };

    ApiData.refundInfo = ApiData?.availableAmount;

    // ApiData.lineItems.map((items: any) => {
    //   const objLineItem = cancelledItems.filter(
    //     (cancelItem: any) =>
    //       cancelItem?.itemId === items?.itemId &&
    //       cancelItem?.status === LineItemStatus.CANCEL_REQUESTED
    //   );
    //   if (objLineItem.length > 0) {
    //     items.status = objLineItem?.[0]?.status;
    //   }
    // });

    // const creditNoteShema = {
    //   invoiceId: "",
    //   orderId: ApiData?.orderId,
    //   clientId: ApiData?.clientId,
    //   status: "initiated",
    //   // createdAt:'date',
    //   customerInfo: {
    //     medexUid: ApiData?.customerInfo?.medexUid,
    //     appUserId: ApiData?.customerInfo?.appUserId,
    //     appUserDisplayId: ApiData?.customerInfo?.appUserDisplayId,
    //     fullName: ApiData?.customerInfo?.fullName,
    //     age: ApiData?.customerInfo?.age ? ApiData?.customerInfo?.age : "",
    //     gender: ApiData?.customerInfo?.gender
    //       ? ApiData?.customerInfo?.gender
    //       : "",
    //     email: ApiData?.customerInfo?.email,
    //     phone: ApiData?.customerInfo?.phone,
    //     address: ApiData?.customerInfo?.address,
    //     uhid: "",
    //   },
    //   employerInfo: {
    //     employerId: ApiData?.employerInfo?.employerId
    //       ? ApiData?.employerInfo?.employerId
    //       : "",
    //     employerName: ApiData?.employerInfo?.employerName
    //       ? ApiData?.employerInfo?.employerName
    //       : "",
    //     employeeIdentityDocuments: ["", ""],
    //   },
    //   facilityInfo: {
    //     facilityId: ApiData?.facilityInfo?.facilityId,
    //     facilityName: ApiData?.facilityInfo?.facilityName,
    //     facilityType: "",
    //   },
    //   lineItems: ApiData?.lineItems.filter(
    //     (items: any) => items.status === LineItemStatus.CANCEL_REQUESTED
    //   ),
    //   rateCardInfo: ApiData?.rateCardInfo,
    //   creditAmount: refund,
    //   creditTo: {
    //     name: ApiData?.customerInfo?.fullName,
    //     address: ApiData?.customerInfo?.address,
    //     clientType: "", // creditAt?.clientType,
    //     refundMode: "", // creditAt?.refundMode,
    //     bankDetails: {
    //       accountName: "", //creditAt?.accountName,
    //       accountNo: "", //creditAt?.accountNo,
    //       ifsc: "", //creditAt?.ifsc
    //     },
    //   },
    //   templateInfo: { templateId: "", templateName: "" },
    //   notes: ApiData?.cancelInfo?.cancelReason,
    //   metaInfo: ApiData?.metaInfo,
    // };

    let cancelInfo = { 
      cancelledAt: moment(new Date()).unix(),
      cancelledBy: "",
      cancelReason: reason,
      description: "",
    };
    if (ApiData === undefined || ApiData === null) {
    } else {
      if (ApiData?.availableAmount === 0) {
        ApiData.depositStatus = MedexOrderStatus.CANCELLED;
        ApiData.cancelInfo = cancelInfo;
      }
      else {
        ApiData.depositStatus = MedexOrderStatus.CANCELLATION_IN_PROGRESS;
        ApiData.cancelInfo = cancelInfo;

        var source = `<!DOCTYPE html>
        <html>
          <script>
           function approve(url) {
              window.open(url);
           }
           function reject(url) {
              window.open(url);
           }
          </script>
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <body>
          <div style="float: right; margin-right:10px; margin-top:20px">
          <a href="${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/approvalTemplates/{{baseUrlRoute}}?approvalHierarchyId={{approvalHierarchyId}}&emailId={{email}}&customerName={{customerName}}" style="background-color: #4caf50;
                border: none;
                 color: white;
                 padding: 10px 25px;
                 text-align: center;
                 text-decoration: none;
                 display: inline-block;
                 font-size: 16px;
                 border-radius: 10px;
                 margin: 4px 2px;
                 cursor: pointer;">Take Action</a>
              </div>
          <p style="font-size: 20px">Dear Authoriser, approval is required for the following deposit cancellation. Kindly do the needful. </p>
          <br />
          <div class="customerInfo">
              <h5 style="font-size:16px">Customer Details:</h5>
              <table style="width: 100%;">
              <thead>
                <tr>
                    <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Customer Info:</th>
                    <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Customer Identifier(UHID): </th>
                    <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Contact Info: </th>
                    <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Address: </th>
                </tr>
              </thead>
             <tbody>
                <tr>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerName}}, {{customerGender}}</td>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerUhid}}</td>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerMobile}}, {{customerEmail}}</td>
                    <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{customerAdress}}</td>
                </tr>
              </tbody>
              </table>
              <h5 style="font-size:16px">Additional Information:</h5>
              <div style="display:flex; flex-wrap: nowrap;">
              <div style="width: 100%; padding-left: 10px; text-align: start;">
                <p>Reason For Cancellation : {{orderInfo.cancellationReason}}</p> 
              </div>
            </div>
              
              
              <h5 style="font-size:16px">Order Line Items: </h5>
              <table style="width:100%;">
                  <thead>
                      <tr>
                          <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">S.No</th>
                          <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Item Details</th>
                          <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">SKU Code</th>
                          <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Group</th>
                          <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Sub-Group</th>
                          <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Unit Price</th>
                          <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Quantity</th>
                          <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Price</th>
                      </tr>
                  </thead>
                  <tbody>
                  {{#each orderInfo.lineItems}}
                      <tr>
                          <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">1</td>
                          <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{itemName}}</td>
                          <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{itemCode}} </td>
                          <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{group.groupName}}</td>
                          <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;"> {{subGroup.subGroupName}}</td>
                          <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{unitPrice}}</td>
                          <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{quantity}}</td>
                          <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{price}}</td>
                      </tr>
                      {{/each}}
                  </tbody>
      
              </table>
                          <table style="width:100%;">
                  <thead>
                      <tr>
                          <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Total Amount</th>
                          <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Available Deposit Amount</th>
                          <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Amount Due</th>
                          <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Refundable Amount</th>
                         
                      </tr>
                  </thead>
                  <tbody>
                 
                      <tr>
                          <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR {{orderInfo.totalAmount}}</td>
                          <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR {{orderInfo.depositedAmount}}</td>
                          <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR {{orderInfo.amountDue}}</td>
                          <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">INR {{orderInfo.depositedAmount}}</td>
                         
                      </tr>
                     
                  </tbody>
      
              </table>
                  <h5 style="font-size:16px">Approval Information:</h5>
                  <table style="width: 100%;">
                  <thead>
                      <tr>
                          <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Level</th>
                          <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Approver Name</th>
                          <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Role</th>
                          <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Status</th>
                         
                      </tr>
                  </thead>
                  <tbody>
                                {{#each approvalLog}}
        
                      <tr>
                          <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{level}}</td>
                          <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{name}}</td>
                          <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{role}}</td>
                          <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{status}}</td>
                         </tr>
                      {{/each}}
                      
                  </tbody>
              </table>
                  <div style="float: right; margin-right:10px; margin-top:20px">
                  <a href="${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/approvalTemplates/{{baseUrlRoute}}?approvalHierarchyId={{approvalHierarchyId}}&emailId={{email}}&customerName={{customerName}}" style="background-color: #4caf50;
                border: none;
                 color: white;
                 padding: 10px 25px;
                 text-align: center;
                 text-decoration: none;
                 display: inline-block;
                 font-size: 16px;
                 border-radius: 10px;
                 margin: 4px 2px;
                 cursor: pointer;">Take Action</a>
              </div>
              </div>
      
      
          </div>
          </body>
      
        </html>`;
        

        // let source  = ""

        // await iamService.getPreferenceByPreferenceType(PREFERENCE_TYPES.DEPOSIT_APPROVAL_TEMPLATE).then((res:any)=>
        // source = res?.preferenceInfo?.template
        // )

        var data: any = {
          customerName: ApiData?.customerInfo?.fullName,
          // customerAge: ApiData?.customerInfo?.age,
          customerGender: ApiData?.customerInfo?.gender,
          customerUhid: ApiData?.customerInfo?.appUserDisplayId,
          customerMobile: ApiData?.customerInfo?.phone,
          customerEmail: ApiData?.customerInfo?.email,
          customerAdress: ApiData?.customerInfo?.address,
          email: approverEmailId,
          approvalHierarchyId: approvalHierarchyId,
          approvalLog: [],
          baseUrlRoute: "",

          orderInfo: {
            orderId: ApiData.depositId,
            depositId: ApiData.depositId,
            cancellationReason: ApiData?.cancelInfo?.cancelReason,

            lineItems: [],

            unitPrice: 0,
            quantity: 0,
            gross: 0,
            price: 0,

            totalAmount: ApiData?.totalAmount,
            availableDepositAmount: ApiData?.availableAmount,
            amountDue: Number(ApiData?.totalAmount) - Number(ApiData?.paidAmount),
            refundamount: ApiData?.refundInfo?.availableAmount,
            depositedAmount: ApiData?.paidAmount,
          },
        };

        if (process.env.NEXT_PUBLIC_AUTH0_ORIGIN === "http://localhost:3000" || process.env.NEXT_PUBLIC_AUTH0_ORIGIN === "https://ahll.play.medeintegra.app") {
          data.baseUrlRoute = "approvalEmail.html"
        } else if (process.env.NEXT_PUBLIC_AUTH0_ORIGIN === "https://ahll.demo.hng.one") {
          data.baseUrlRoute = "approvalEmailDemo.html"
        }

        if (ApiData?.skus.length > 0) {
          ApiData?.skus?.map((lineItemsData: any) => {
            data?.orderInfo?.lineItems.push(lineItemsData);
          });
        }

        if (approvalLogList.length > 0) {
          // console.log("logggg1", approvalLogList,ApiData?.lineItems)
          approvalLogList.map((item: any) => {
            data.approvalLog.push(item);
          });
        }

        var template: any = Handlebars.compile(source);
        let finalTemplateData: any = template(data);
        console.log("depositsTemplate", finalTemplateData);
        console.log("deposistsdata", data);
        // let emailBody = {
        //   emails: [
        //     {
        //       userReferenceId: ApiData?.customerInfo?.medexUID,
        //       templateId: "ahll_deposit_cancellation_approval",
        //       email: approverEmailId,
        //       subject: "Sample Email",
        //       content: String(finalTemplateData),
        //     },
        //   ],
        // };
        // console.log("88888", emailBody)
        // await communicationService.sendEmail(emailBody).then((res: any) => {
        //   console.log(res,finalTemplateData,data, "remailResponse");
        // });

        let emailBody = {
          emails: [
            {
              templateId: "email_trigger",
              email: approverEmailId,
              subject: "Deposit Cancellation Requested",
              templateData: String(finalTemplateData),
            },
          ],
        };

        await ordersService
          .approvalEmailTriggering(emailBody.emails)
          .then((res: any) => {
            console.log("depositsMailRes", res, emailBody.emails);
          });
      }
    }
    console.log(ApiData, "ApiData while cancelled");

    depositservice.createDeposit(ApiData).then((res) => {
      console.log(ApiData, "ApiData while cancelled");
      if (res?.data?.status === "Success") {
        setTitleDatavalue("Updated Successfully");
        setOpen(true);
        setOpenCancelRemarks(false);
        router.push(`/customer/${ApiData?.customerInfo?.medexUID}`);
        // router.push("./depositDashboard");
      }
    });


  };

  // (ApiData.depositStatus = DepositStatus.CANCELLATION_IN_PROGRESS),
  //   (ApiData.refundInfo = creditAt);
  console.log(ApiData, `ApiDataApiData`);
  // depositservice.createDeposit(ApiData).then((res) => {
  //   console.log(ApiData, "ApiData while cancelled");
  //   if (res?.data?.status === "Success") {
  //     setTitleDatavalue("Updated Successfully");
  //     setOpen(true);
  //     setOpenCancelRemarks(false);
  //     router.push("./depositDashboard");
  //   }
  // });
  // (ApiData.depositStatus = DepositStatus.CANCELLATION_IN_PROGRESS),
  //   (ApiData.refundInfo = creditAt);
  console.log(ApiData, `ApiDataApiData`);
  // depositservice.createDeposit(ApiData).then((res) => {
  //   console.log(ApiData, "ApiData while cancelled");
  //   if (res?.data?.status === "Success") {
  //     setTitleDatavalue("Updated Successfully");
  //     setOpen(true);
  //     setOpenCancelRemarks(false);
  //     router.push("./depositDashboard");
  //   }
  // });

  const callingCheckout = async () => {
    if (
      await iamService.getPreferenceByPreferenceType(
        PREFERENCE_TYPES.MEDEX_CHECKOUT
      )
    ) {
      console.log(ApiData?.depositId, "deposit to order tttt");
      return createPaymentOrder();
      // if (ApiData?.depositId) {
      //   const depositWiseCash = await depositservice.cashRestrictByDepositId(
      //     ApiData?.depositId
      //   );
      //   console.log(
      //     depositWiseCash?.data?.depositHistory,
      //     "depositWiseCash?.data?.depositHistory?.payments"
      //   );
        
      //   let totalCashPerDay = 0;
      //   depositWiseCash?.data?.depositHistory?.map((orderData: any) => {
      //     totalCashPerDay = orderData?.payments?.reduce(function (
      //       accumulator: any,
      //       item: any
      //     ) {
      //       return item?.paymentGateway === "Cash"
      //         ? Number(accumulator) +
      //         Number(totalCashPerDay) +
      //         Number(item?.paymentAmount ? item?.paymentAmount / 100 : 0)
      //         : Number(accumulator) + Number(totalCashPerDay);
      //     },
      //       0);
      //   });
        
      //   // let objCashLimitPerDay = process?.env?.NEXT_PUBLIC_CASHLIMIT_PER_DAY;
      //   const getCancellationDate: any =
      //     await iamService.getPreferenceByPreferenceType(
      //       PREFERENCE_TYPES.CASH_LIMIT_PER_DAY
      //     );
      //   if (Number(totalCashPerDay) <= Number(getCancellationDate?.preferenceInfo?.limit)) {
      //     return createPaymentOrder();
      //   } else {
      //     setAlertMessage(
      //       "Sorry,User should not pay more then 2 lacs in cash mode"
      //     );
      //     setAlertMessageStatus(true);
      //   }
      // }
      // else {
      //   return createPaymentOrder();
      // }

    } else {
      setAlertMessage("Not authorised to go for checkout");
      setAlertMessageStatus(true);
    }
  };

  //console.log(ApiData.lineItems.filter((items:any)=>{items.isCancelled===true}).length,"length")
  return (
    <>
      <DailogBox
        open={open}
        setOpen={setOpen}
        titleDataValue={titleDataValue}
      />
      <AlertMesseages
        open={alertMessageStatus}
        setOpen={setAlertMessageStatus}
        message={alertMessage}
      />
      {/******************* View Log Model Starts From ReUsable modal Component*********************/}

      {/******************* View Log Model Starts From ReUsable modal Component*********************/}
      <div className="overflow-y-scroll scrollbar-hide">
      <div className="w-full">
        <div className="justify-between px-4 py-5 sm:px-6 flex gap-x-8 items-center text-sm">
          <div className="flex">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mx-4 my-2">
              {ApiData?.orderDisplayId
                ? ApiData?.orderDisplayId
                : ApiData?.customerInfo?.appUserDisplayId}
            </h3>

            <div
              className={
                ApiData?.depositStatus === DepositStatus.DEPOSITED
                  ? "flex-shrink-0 px-3 py-2 text-green-800 text-md text-base bg-green-100 rounded-full"
                  : ApiData?.depositStatus === DepositStatus.CONVERTED
                    ? "flex-shrink-0 px-3 py-2 text-yellow-800 text-md text-base bg-yellow-100 rounded-full"
                    : ApiData?.depositStatus ===
                      DepositStatus.CANCELLATION_IN_PROGRESS
                      ? "flex-shrink-0 px-3 py-2 text-blue-800 text-md text-base bg-blue-100 rounded-full"
                      : ApiData?.depositStatus === DepositStatus.CANCELLED
                        ? "flex-shrink-0 px-3 py-2 text-red-800 text-small text-base bg-red-200 rounded-full"
                        : ApiData?.depositStatus === DepositStatus.CLOSED
                          ? "flex-shrink-0 px-3 py-2 text-red-800 text-small text-base bg-red-200 rounded-full"
                          : ApiData?.depositStatus === DepositStatus.NEW
                            ? "flex-shrink-0 px-3 py-2 text-green-800  text-small text-base bg-green-100 rounded-full"
                            : "flex-shrink-0 px-3 py-2 text-green-800 text-md text-base bg-green-100 rounded-full"
              }
            >
              {ApiData?.depositStatus
                ? ApiData?.depositStatus
                : DepositStatus.NEW}
            </div>
          </div>
          {ApiData?.depositDisplayId ? (
            <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-gray-500">
                {" "}
                Deposit No.
              </dt>
              <dd className="mt-1 mr-4 text-xl text-gray-900 inline-flex">
                <a>
                  {ApiData?.depositDisplayId ? ApiData?.depositDisplayId : "--"}
                </a>
              </dd>
            </div>
          ) : null}

          <div className="flex">
            {ApiData?.depositId &&
              !hidecancel &&
              (ApiData?.depositStatus === DepositStatus.DEPOSITED||ApiData?.depositStatus === DepositStatus.CONVERTED) && ApiData?.availableAmount > 0 ? (
              <button
                type="button"
                onClick={() =>
                  updateDepositToOrder()
                }
                className="m-2 inline-flex text-sm items-center px-2 py-2 border rounded-md text-white shadow-sm hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
              >
                Convert To order
              </button>
            ) : null}
            {/* {hidecancel ? " " : } */}
            {tableItemData?.length > 0 &&
              !hidecancel &&
              ApiData?.depositStatus !== DepositStatus.CLOSED ? (
              <div className="justify-end float-right md:flex md:items-center">
                {/* (ApiData?.depositStatus === "" ||
                  ApiData?.depositStatus === DepositStatus.DEPOSITED) ||  */}
                {
                 (ApiData?.depositStatus === "" ||ApiData?.depositStatus === DepositStatus?.NEW ||
                 ApiData?.depositStatus === DepositStatus.DEPOSITED) && ApiData?.totalAmount !== ApiData?.paidAmount ? (
                    <div className="mt-4 flex md:mt-0 ">
                      <input
                        type="number"
                        placeholder="Enter Deposit Amount: "
                        className="m-2 w-44 inline-flex items-start px-2 py-2 border  text-xs font-medium rounded-md shadow-sm text-black bg-black-800 hover:grey-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-300"
                        onChange={(e) => {
                          partialAmountChange(e);
                        }}
                      />

                      <button
                        type="button"
                        onClick={callingCheckout}
                        // className="inline-flex items-center rounded-md border border-transparent bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                        className="m-2 inline-flex items-center px-2 py-2 border  text-sm font-medium rounded-md text-white shadow-sm hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                      >
                        Checkout
                      </button>
                    </div>
                  ) : null}
              </div>
            ) : null}

            <div>
              {console.log(DepositStatus.CONVERTED, "status")}
              {(ApiData?.depositStatus === DepositStatus.DEPOSITED ||
                ApiData?.depositStatus === DepositStatus.CONVERTED) &&
                !hidecancel ? (
                (ApiData?.convertedInfo?.length > 0 && tableItemData?.[0]?.itemType === Sku_Type?.PACKAGE) ? null :
                  <button
                    onClick={cancelbillHandler}
                    type="submit"
                    className="inline-flex items-center px-2 py-2 my-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    Cancel
                  </button>
              ) : null}

              {hidecancel ? (
                <button
                  onClick={() => location.reload()}
                  type="submit"
                  className="inline-flex m-2 items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Reset
                </button>
              ) : null}

              {hidecancel && (
                <button
                  type="submit"
                  onClick={(e) => ReviewButtonHandler()}
                  className={
                    ApiData?.cancelInfo?.cancelReason == 0
                      ? "m-2 inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                      : "m-2 inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  }
                >
                  Review
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
      <div>
        <CancelRemarksDialogBox
          openCancelRemarks={openCancelRemarks}
          setOpenCancelRemarks={setOpenCancelRemarks}
          ApiData={ApiData}
          // creditAt={creditAt}
          // setCreditAt={setCreditAt}
          setApiSchemaData={setApiSchemaData}
          cancelPackage={cancelPackage}
          reason={reason}
          setReason={setReason}
          // blobUrl={blobUrl}
          // setBlobUrl={setBlobUrl}
          refundDetailsBank={refundDetailsBank}
          setRefundDetailsBank={setRefundDetailsBank}
          refundDetailsUpi={refundDetailsUpi}
          setRefundDetailsUpi={setRefundDetailsUpi}
          refundMode={refundMode}
          setRefundMode={setRefundMode}
        />
      </div>
      </div>
    </>
  );
};

export default BillActionCenter;
