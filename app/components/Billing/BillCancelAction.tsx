//@no-check
import { Listbox, Transition } from "@headlessui/react";
import {
  ApprovalStatus,
  LineItemStatus,
  MedexOrderStatus,
} from "../../models/MedexOrder";
import { Fragment, useCallback, useEffect, useState } from "react";
import { CheckIcon, ChevronDownIcon } from "@heroicons/react/outline";
import { dateNew } from "./ReUsableFunctions";
import Modal from "./Modal";
import Router, { useRouter } from "next/router";
import { useAppSelector } from "../../redux/hooks";
import moment from "moment";
import DailogBox from "./DailogBox";
import ordersService from "../../services/orders.service";
import AlertMesseages from "./AlertMesseages";

class ApprovalType {
  static APPROVED = "Approve";
  static REJECTED = "Reject";
}

const ApprovalOptions = [
  {
    title: ApprovalType.APPROVED,
    description:
      "You should return the refundable amount to the user once approved.",
    current: true,
  },
  {
    title: ApprovalType.REJECTED,
    description:
      "You should mention the reason while rejecting the cancelled bill.",
    current: false,
  },
];

function classNames(...classes: any) {
  return classes.filter(Boolean).join(" ");
}

const BillCancelAction = ({
  ApiData,
  tableItemData,
  setTableItemData,
  setApiSchemaData,
  cancelledItems,
  setCancelledItems,
  orderTableItems,
  setOrderTableItems,
  totalRefundableAmount,
  setTotalRefundableAmount,
  approvalAmount,
  setApprovalAmount,
  approvalLogId,
  commanApproval
}: any) => {
  const [showModal, setShowModal] = useState(false);
  const [open, setOpen] = useState(false);
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [alertMessage, setAlertMessage] = useState("")
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [rejectRemarks, setRejectRemarks] = useState("");
  const [selectedApproval, setSelectedApproval] = useState(ApprovalOptions[0]);
  const [emiRejectRemarks, setEmiRejectRemarks] = useState("");
  const [emiOrderData, setEmiOrderData] = useState([]);
  const [deleteCancelledItems, setDeleteCancelledItems] = useState<any>([]);
  const [disableApproval, setDisableApproval] = useState(false)
  let paidAmount: any;
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  paidAmount = ApiData?.payments
    ? ApiData?.payments?.reduce(function (accumulator: any, item: any) {
      return Number(accumulator) + Number(item?.paymentAmount);
    }, 0)
    : 0;

  const approvalAmountChange = (e: any) => {
    setApiSchemaData(ApiData);
    if (Number(e.target.value) > Number(totalRefundableAmount?.toFixed(2))) {
      setAlertMessage("Refundable amount excedeed refund amount ");
      setAlertMessageStatus(true);
      return;
    } else if (
      Number(e.target.value) <= Number(totalRefundableAmount.toFixed(2))
    ) {
      setApprovalAmount(e.target.value);
    }
  };

  const rejectRemarksChange = (e: any) => {
    setRejectRemarks(e.target.value);
  };

  const cancelPackage =async (e: any) => {
    // setDisableApproval(true)
    setDisableApproval(true)
    if (selectedApproval.title === ApprovalType.REJECTED) {
      if (
        rejectRemarks === undefined ||
        rejectRemarks === null ||
        rejectRemarks.length <= 0
      ) {
        setAlertMessage("Please Enter Remarks While Rejecting");
        setAlertMessageStatus(true);
        return;
      }
    }

    //#region
    // const creditNoteShema = {
    //   invoiceId: "",
    //   orderId: ApiData?.orderId,
    //   clientId: ApiData?.clientId,
    //   status: selectedApproval.title,
    //   customerInfo: {
    //     medexUID: ApiData?.customerInfo?.medexUID,
    //     appUserId: ApiData?.customerInfo?.appUserId,
    //     appUserDisplayId: ApiData?.customerInfo?.appUserDisplayId,
    //     fullName: ApiData?.customerInfo?.fullName,
    //     dobInEpoch: ApiData?.customerInfo?.dobInEpoch ? ApiData?.customerInfo?.dobInEpoch : "",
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
    //     (items: any) =>
    //       items?.status === LineItemStatus.CANCELLED
    //     // ||
    //     // items?.status === LineItemStatus.CANCEL_REQUESTED
    //   ),
    //   rateCardInfo: ApiData?.rateCardInfo,
    //   // creditAmount: approvalAmount,
    //   creditAmount: ApiData?.refundableAmount,

    //   totalAmount: ApiData?.totalAfterDiscount,

    //   creditTo: {
    //     name: ApiData?.customerInfo?.fullName,
    //     address: ApiData?.customerInfo?.address,
    //     clientType: "", // creditAt?.clientType,
    //     refundMode: ApiData?.refundInfo?.refundMode, // creditAt?.refundMode,
    //     // ApiData?.refundInfo?.refundMode === RefundMode?.
    //     upiDetails: {
    //       upiId: ApiData?.refundInfo?.upiDetails?.upiId,
    //     },
    //     bankDetails: {
    //       accountName: ApiData?.refundInfo?.bankDetails?.accountName, //creditAt?.accountName,
    //       accountNo: ApiData?.refundInfo?.bankDetails?.accountNo, //creditAt?.accountNo,
    //       ifsc: ApiData?.refundInfo?.bankDetails?.ifsc //creditAt?.ifsc
    //     },
    //   },
    //   templateInfo: { templateId: "", templateName: "" },
    //   notes: ApiData?.cancelInfo?.cancelReason,
    //   metaInfo: ApiData?.metaInfo,

    // };
    // const lineItemsSum = ApiData?.lineItems?.reduce(function (
    //   accumulator: any,
    //   item: any
    // ) {
    //   return Number(accumulator) + Number(item?.totalAfterDiscount);
    // },
    //   0);

    // const totalPaymentSum = ApiData?.payments?.reduce(function (
    //   accumulator: any,
    //   item: any
    // ) {
    //   return Number(accumulator) + Number(item?.paymentAmount / 100);
    // },
    //   0);

    // if (lineItemsSum === totalPaymentSum) {
    //   ApiData.closedInfo.closedAt = moment(new Date()).unix();
    //   ApiData.closedInfo.description = "";
    //   ApiData.status = MedexOrderStatus.CLOSED;
    // }
    // if (lineItemsSum > totalPaymentSum) {
    //   ApiData.openInfo.description = rejectRemarks;
    //   ApiData.status = MedexOrderStatus.PENDING;
    // }

    // ApiData.closedInfo.closedAt = moment(new Date()).unix();
    // ApiData.cancelInfo.cancelledAt = moment(new Date()).unix(),
    //   ApiData.cancelInfo.cancelledBy = loggedInUser?.resourceId;
    // ApiData.cancelInfo.description = "";
    // const orderSchema = {
    //   order: ApiData,
    //   creditNote: creditNoteShema,
    // };
    //#endregion

    if (selectedApproval?.title === ApprovalType?.APPROVED) {
      //#region
      // cancelledItems?.map((item: any) => {
      //   if (item.status === LineItemStatus.CANCEL_REQUESTED) {
      //     item.status = LineItemStatus.CANCELLED;
      //     setCancelledItems(cancelledItems, { item });
      //   }
      // });

      // orderTableItems.map((order: any) => {
      //   cancelledItems.map((contest: any) => {
      //     if (order?.itemId === contest?.itemId && order?.rateCardInfo?.rateCardId === contest?.rateCardInfo?.rateCardId) {
      //       // if(contest?.status === LineItemStatus.CANCEL_REQUESTED){
      //       //   contest?.status === LineItemStatus.CANCELLED
      //       //   setCancelledItems(cancelledItems, { contest });
      //       // }
      //       order.status = contest?.status;
      //     }

      //   });
      // });

      // creditNoteShema.lineItems = cancelledItems?.filter(
      //   (cancelled: any) => cancelled?.status === LineItemStatus.CANCELLED
      // );

      // let orderLineItem = {
      //   orderLineItem: cancelledItems.filter(
      //     (item: any) => item.status === LineItemStatus.CANCELLED
      //   ),
      // };

      // // orderSchema.order.refundInfo.refundAmount = approvalAmount;
      // orderSchema.order.refundInfo.refundAmount = totalRefundableAmount;
      // orderSchema.order.lineItems = orderTableItems;

      // let deletedItemsSchema = {
      //   orderLineItem: cancelledItems.filter(
      //     (item: any) => item.status === LineItemStatus.CREATED
      //   ),
      // };

      //#endregion
      
     await ordersService
        .updateApproval(
          approvalLogId,
          loggedInUser.email,
          ApprovalStatus.APPROVED,
          rejectRemarks
        )
        .then((res) => {
          console.log("resresresresresresresresres", res)
          if (res?.data?.status == "Success") {
            if (res?.data?.approvalLog === "Action already taken") {
              setTitleDatavalue(res?.data?.approvalLog);
              setOpen(true);
            } else {
              setTitleDatavalue(res?.data?.approvalLog);
              setOpen(true);
              setDisableApproval(true)
              Router.push(`/cancellation/cancellationDashboard`);
            }
          } else {

            setTitleDatavalue("Something went wrong....!");
            setOpen(true);
            setDisableApproval(true)
          }

        });
    } else {
      //#region
      // for (let i = 0; i < ApiData?.lineItems.length; i++) {
      //   if (ApiData.lineItems[i].status === LineItemStatus.CANCEL_REQUESTED) {
      //     ApiData.lineItems[i].status = LineItemStatus.CREATED;
      //   }
      // }
      // const lineItemsSum = ApiData?.lineItems?.reduce(function (
      //   accumulator: any,
      //   item: any
      // ) {
      //   return Number(accumulator) + Number(item?.totalAfterDiscount);
      // },
      //   0);

      // const totalPaymentSum = ApiData?.payments?.reduce(function (
      //   accumulator: any,
      //   item: any
      // ) {
      //   return Number(accumulator) + Number(item?.paymentAmount / 100);
      // },
      //   0);

      // creditNoteShema.lineItems = cancelledItems?.filter(
      //   (cancelled: any) => cancelled?.status === LineItemStatus.CANCELLED
      // );

      // if (lineItemsSum === totalPaymentSum) {
      //   ApiData.closedInfo.closedAt = moment(new Date()).unix();
      //   ApiData.closedInfo.cancelledBy = "";
      //   // ApiData.closedInfo.cancelReason = rejectRemarks;
      //   ApiData.rejectInfo.rejectedReason = rejectRemarks;
      //   ApiData.rejectInfo.rejectedAt = moment(new Date()).unix();
      //   ApiData.rejectInfo.rejectedBy = loggedInUser?.resourceId;
      //   ApiData.closedInfo.description = "";
      //   ApiData.status = MedexOrderStatus.CLOSED;
      // }
      // if (lineItemsSum > totalPaymentSum) {
      //   // ApiData.closedInfo.closedAt = moment(new Date()).unix();
      //   // ApiData.closedInfo.closedBy = "";
      //   ApiData.openInfo.description = rejectRemarks;
      //   ApiData.status = MedexOrderStatus.PENDING;
      // }
      // // ApiData.cancelInfo.cancelledAt = "";
      // ApiData.amountPaid = paidAmount / 100;

      // // setApiSchemaData(ApiData);

      // const orderSchema = {
      //   order: ApiData,
      //   creditNote: creditNoteShema,
      // };

      // let deletedItemsSchema = {
      //   orderLineItem: cancelledItems,
      // };
      //#endregion
      await ordersService
        .updateApproval(
          approvalLogId,
          loggedInUser.email,
          ApprovalStatus.REJECTED,
          rejectRemarks
        )
        .then((res) => {

          if (res?.data?.status == "Success") {
            if (res?.data?.approvalLog === "Action already taken") {
              console.log(res?.data?.approvalLog, "res?.data?.approvalLog")

              setTitleDatavalue(res?.data?.approvalLog);
              setOpen(true);
              setDisableApproval(true)
            } else {

              setTitleDatavalue(res?.data?.approvalLog);
              setOpen(true);
              setDisableApproval(true)
              Router.push(`/cancellation/cancellationDashboard`);
            }


          } else {
            setDisableApproval(()=>false)
            setTitleDatavalue("Something went wrong....!");
            setOpen(true);
          }
        });
    }
    // Router.push(`/cancellation/cancellationDashboard`);
  };

  const handleEmiButtonChange = (e: any) => {
    if (e.target.value === "approveEmi") {
      emiApprovalHandler();
    }
    if (e.target.value === "rejectEmi") {
      emiRejectionHandler(e);
    }
  };

  const emiApprovalHandler = async () => {
    // ApiData.status = MedexOrderStatus.CLOSED;
    const refundAmount = ApiData?.payments?.reduce(
      (accumulator: any, item: any) => {
        return Number(accumulator) + Number(item?.paymentAmount / 100);
      },
      0
    );
    const creditnote = {
      invoiceId: "",
      orderId: ApiData?.orderId,
      clientId: ApiData?.clientId,
      status: "Initiated",
      // createdAt:'date',
      customerInfo: {
        medexUID: ApiData?.customerInfo?.medexUID,
        appUserId: ApiData?.customerInfo?.appUserId,
        appUserDisplayId: ApiData?.customerInfo?.appUserDisplayId,
        fullName: ApiData?.customerInfo?.fullName,
        dobInEpoch: ApiData?.customerInfo?.dobInEpoch
          ? ApiData?.customerInfo?.dobInEpoch
          : "",
        gender: ApiData?.customerInfo?.gender
          ? ApiData?.customerInfo?.gender
          : "",
        email: ApiData?.customerInfo?.email,
        phone: ApiData?.customerInfo?.phone,
        address: ApiData?.customerInfo?.address,
        uhid: "",
      },
      totalAmount: ApiData?.totalAfterDiscount,

      employerInfo: {
        employerId: ApiData?.employerInfo?.employerId
          ? ApiData?.employerInfo?.employerId
          : "",
        employerName: ApiData?.employerInfo?.employerName
          ? ApiData?.employerInfo?.employerName
          : "",
        employeeIdentityDocuments: ["", ""],
      },
      facilityInfo: {
        facilityId: ApiData?.facilityInfo?.facilityId,
        facilityName: ApiData?.facilityInfo?.facilityName,
        facilityType: "",
      },
      lineItems: ApiData?.lineItems,
      rateCardInfo: ApiData?.rateCardInfo,
      creditAmount: refundAmount,
      creditTo: {
        name: ApiData?.customerInfo?.fullName,
        address: ApiData?.customerInfo?.address,
        clientType: "", // creditAt?.clientType,
        refundMode: "", // creditAt?.refundMode,
        bankDetails: {
          accountName: "", //creditAt?.accountName,
          accountNo: "", //creditAt?.accountNo,
          ifsc: "", //creditAt?.ifsc
        },
      },
      templateInfo: { templateId: "", templateName: "" },
      notes: emiRejectRemarks,
      metaInfo: ApiData?.metaInfo,
    };
    const emiSchema = {
      ApiData,
      creditnote,
    };
    // const emiOrderData: any = await ordersService.emiApprovalByOrderId(
    //   ApiData.orderId,
    //   emiSchema,
    // );
    ordersService
      .updateApproval(
        approvalLogId,
        loggedInUser.email,
        ApprovalStatus.APPROVED
      )
      .then((res) => { });
    Router.push("/cancellation/cancellationDashboard");
  };

  const emiRejectionHandler = async (e: any) => {
    // if (
    //   emiRejectRemarks === undefined ||
    //   emiRejectRemarks === null ||
    //   emiRejectRemarks.length <= 0
    // ) {
    //   setTitleDatavalue("Please Enter Reject Remarks");
    //   setOpen(true);
    //   return;
    // } else {
    //   setEmiRejectRemarks(e.target.value);
    //   ApiData.rejectedEmiRemarks = emiRejectRemarks;
    //   ApiData.status = MedexOrderStatus.CANCELLED;
    // }
    // ApiData?.lineItems.map((res:any)=>{
    //   res.status = LineItemStatus?.CANCELLED
    // })
    const refundAmount = ApiData?.payments?.reduce(
      (accumulator: any, item: any) => {
        return Number(accumulator) + Number(item?.paymentAmount / 100);
      },
      0
    );
    const creditnote = {
      invoiceId: "",
      orderId: ApiData?.orderId,
      clientId: ApiData?.clientId,
      status: "Initiated",
      // createdAt:'date',
      customerInfo: {
        medexUID: ApiData?.customerInfo?.medexUID,
        appUserId: ApiData?.customerInfo?.appUserId,
        appUserDisplayId: ApiData?.customerInfo?.appUserDisplayId,
        fullName: ApiData?.customerInfo?.fullName,
        dobInEpoch: ApiData?.customerInfo?.dobInEpoch
          ? ApiData?.customerInfo?.dobInEpoch
          : "",
        gender: ApiData?.customerInfo?.gender
          ? ApiData?.customerInfo?.gender
          : "",
        email: ApiData?.customerInfo?.email,
        phone: ApiData?.customerInfo?.phone,
        address: ApiData?.customerInfo?.address,
        uhid: "",
      },
      totalAmount: ApiData?.totalAfterDiscount,

      employerInfo: {
        employerId: ApiData?.employerInfo?.employerId
          ? ApiData?.employerInfo?.employerId
          : "",
        employerName: ApiData?.employerInfo?.employerName
          ? ApiData?.employerInfo?.employerName
          : "",
        employeeIdentityDocuments: ["", ""],
      },
      facilityInfo: {
        facilityId: ApiData?.facilityInfo?.facilityId,
        facilityName: ApiData?.facilityInfo?.facilityName,
        facilityType: "",
      },
      lineItems: ApiData?.lineItems,
      rateCardInfo: ApiData?.rateCardInfo,
      creditAmount: refundAmount,
      creditTo: {
        name: ApiData?.customerInfo?.fullName,
        address: ApiData?.customerInfo?.address,
        clientType: "", // creditAt?.clientType,
        // refundMode: "", // creditAt?.refundMode,
        // bankDetails: {
        //   accountName: "", //creditAt?.accountName,
        //   accountNo: "", //creditAt?.accountNo,
        //   ifsc: "", //creditAt?.ifsc
        // },
      },
      templateInfo: { templateId: "", templateName: "" },
      notes: emiRejectRemarks,
      metaInfo: ApiData?.metaInfo,
    };
    // const emiSchema= {
    //   ApiData, creditnote
    // }
    // const emiOrderData: any = await ordersService.emiApprovalByOrderId(
    //   ApiData.orderId,
    //   emiSchema,
    // );
    ordersService
      .updateApproval(
        approvalLogId,
        loggedInUser.email,
        ApprovalStatus.REJECTED
      )
      .then((res) => { });
    Router.push("/cancellation/cancellationDashboard");
  };

  return (
    <>
      <DailogBox
        open={open}
        setOpen={setOpen}
        titleDataValue={titleDataValue}
      />
      <Modal
        title="Estimate"
        onClose={() => setShowModal(false)}
        show={showModal}
      >
        <div className="bg-background shadow overflow-scroll sm:rounded-lg">
          <div className="px-4 py-4">
            <h5 className="text-md leading-6 font-medium text-secondary-900">
              View Log Details
            </h5>
          </div>

          {/* <div className="px-4 sm:px-6 lg:px-8"> */}

          <div className="flex flex-col">
            <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
              <div className="inline-block min-w-full align-middle md:px-6 lg:px-8">
                <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                  <table className="min-w-full divide-y divide-gray-300">
                    <thead className="bg-secondary-50">
                      <tr>
                        <th
                          scope="col"
                          className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-secondary-900 sm:pl-6"
                        >
                          Order Status
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3.5 text-center text-sm font-semibold text-secondary-900"
                        >
                          Updated By
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3.5 text-center text-sm font-semibold text-secondary-900"
                        >
                          Comments
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3.5 text-center text-sm font-semibold text-secondary-900"
                        >
                          Updated At
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-onPrimary">
                      {ApiData?.changelog?.map((log: any, idx: any) => (
                        <tr key={idx}>
                          <td className="whitespace-nowrap text-center py-4 pl-4 pr-3 text-sm font-medium text-secondary-500 sm:pl-6">
                            {log?.status}
                          </td>
                          <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-secondary-500">
                            {log?.emailId}
                          </td>
                          {/* {log?.status !==
                            MedexOrderStatus.CANCELLATION_IN_PROGRESS ? (
                            <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-secondary-500">
                              --
                            </td>
                          ) : (
                            <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-secondary-500">
                              {ApiData?.cancelInfo?.cancelReason}
                            </td>
                          )} */}
                          <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-secondary-500">
                            {log?.remarks ? log?.remarks : "---"}
                          </td>

                          <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-secondary-500">
                            {dateNew(log.updatedAt)}{" "}
                            <span>
                              {" "}
                              {moment(new Date(log.updatedAt * 1000))
                                .utc(true)
                                .format("hh:mm:ss A")}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            {/* </div> */}
          </div>

          {/* <div className="border-t">
            <dl>
              <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-1 sm:gap-2 sm:px-6">
                <div>
                  <ul role="list" className="divide-y divide-gray-200">
                    {ApiData?.changelog?.map((log: any, idx: any) => (
                      <li key={idx} className="py-4">
                        <div className="flex space-x-3">
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center justify-between">
                              <h3 className="text-sm font-medium">
                                {log?.status}
                              </h3>
                              <p className="text-sm font-medium">
                                {log?.emailId}
                              </p>
                              {log?.status ===
                              MedexOrderStatus.CANCELLATION_IN_PROGRESS ? (
                                <p className="text-sm font-medium">
                                  {ApiData?.cancelInfo?.cancelReason}
                                </p>
                              ) : null}
                              <p className="text-sm text-gray-500">
                                {dateNew(log.updatedAt)}{" "}
                                <span>
                                  {" "}
                                  {moment(new Date(log.updatedAt * 1000))
                                    .utc(true)
                                    .format("hh:mm:ss A")}
                                </span>
                              </p>
                            </div>
                           
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </dl>
          </div> */}
        </div>
      </Modal>
      {/******************* View Log Model Starts From ReUsable modal Component*********************/}

      <div className="w-full">
        <div className="px-4 py-5 sm:px-6 flex gap-x-8 items-center text-sm">
          <h3 className="text-lg leading-6 font-medium text-secondary-900">
            {/* #AKJ2014671 */}
          </h3>
          <div
            className={
              ApiData?.status === MedexOrderStatus.OPEN
                ? "flex-shrink-0 px-3 py-1 text-green-800 text-md text-base bg-green-100 rounded-full"
                : ApiData?.status === MedexOrderStatus.PENDING
                  ? "flex-shrink-0 px-3 py-1 text-red-800 text-md text-base bg-red-200 rounded-full"
                  : ApiData?.status === MedexOrderStatus.CLOSED
                    ? "flex-shrink-0 px-3 py-1 text-blue-800 text-md text-base bg-blue-100 rounded-full"
                    : ApiData?.status === MedexOrderStatus.CANCELLED ||
                      ApiData?.status === MedexOrderStatus.CANCELLATION_IN_PROGRESS
                      ? "flex-shrink-0 px-3 py-1 text-red-800 text-small text-base bg-red-200 rounded-full"
                      : "flex-shrink-0 px-3 py-1 text-green-800 text-md text-base bg-green-100 rounded-full"
            }
          >
            {ApiData?.status ? ApiData?.status : `New Visit`}
          </div>

          {ApiData?.orderId ? (
            <a
              className="mt-1 max-w-2xl text-sm underline text-secondary-500 cursor-pointer"
              onClick={() => setShowModal(true)}
            >
              View Log
            </a>
          ) : null}

          {ApiData?.orderBillId ? (
            <div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500"> Bill No.</dt>
                <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
                  <a>{ApiData?.orderBillId ? ApiData?.orderBillId : "--"}</a>
                </dd>
              </div>
            </div>
          ) : null}

          <div className="flex-auto flex gap-x-4 items-center justify-end">
            {ApiData?.status === MedexOrderStatus.EMI_APPROVAL_IN_PROGRESS ? (
              <div className="flex flex-row  ">
                <div className=" ">
                  <button
                    onClick={emiApprovalHandler}
                    className=" mr-4 items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-onPrimary bg-indigo-600 hover:bg-indigo-700  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    Approve EMI
                  </button>
                </div>
                {/* <div className="mr-4 ">
                  {" "}
                  <input
                    onChange={(e) => setEmiRejectRemarks(e.target.value)}
                    type="text"
                    name="remarks"
                    placeholder="Remarks for rejection"
                    className="flex max-w-lg block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-secondary-300 rounded-md"
                  />
                </div> */}
                <div className=" ">
                  {" "}
                  <button
                    onClick={emiRejectionHandler}
                    className="flex mr-4 items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-onPrimary bg-indigo-600 hover:bg-indigo-700  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    Reject EMI
                  </button>
                </div>
              </div>
            ) : null}
            {/* {ApiData?.status === MedexOrderStatus.EMI_APPROVAL_IN_PROGRESS ? (
              <select onChange={(e) => handleEmiButtonChange(e)}>
                <option value="approveEmi"> Approve EMI </option>
                <option value="rejectEmi"> Reject EMI </option>
              </select>
            ) : null} */}

            {/* {selectedApproval.title === ApprovalType.APPROVED &&
              ApiData?.status === MedexOrderStatus.CANCELLATION_IN_PROGRESS && (
                <div>
                  <div>
                    <input
                      onChange={(e) => approvalAmountChange(e)}
                      // disabled={disable}
                      value={approvalAmount >= 0 ? approvalAmount : ""}
                      defaultValue={approvalAmount >= 0 ? approvalAmount : ""}
                      type="text"
                      name="RefundAmount"
                      placeholder="Refund Amount"
                      className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                    />
                  </div>
                </div>
              )} */}
            {
            // selectedApproval.title === ApprovalType.REJECTED &&
              ApiData?.status === MedexOrderStatus.CANCELLATION_IN_PROGRESS && (
                <div>
                  <div>
                    <input
                      onChange={(e) => rejectRemarksChange(e)}
                      type="text"
                      name="remarks"
                      placeholder="Remarks for reject"
                      className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-secondary-300 rounded-md"
                    />
                  </div>
                </div>
              )}

            {ApiData?.status === MedexOrderStatus.CANCELLATION_IN_PROGRESS ?
              <>
                {
                  commanApproval && disableApproval === false ?
                    (
                      <Listbox value={selectedApproval} onChange={setSelectedApproval}>
                        {({ open }) => (
                          <>
                            <Listbox.Label className="sr-only">
                              Change Approval
                            </Listbox.Label>
                            <div className="relative">
                              <div className="inline-flex shadow-sm rounded-md divide-x divide-indigo-600">
                                <div className="cursor-pointer relative z-0 inline-flex shadow-sm rounded-md divide-x divide-indigo-600">
                                  <div
                                    onClick={(e) => cancelPackage(e)}
                                    className="relative inline-flex items-center bg-indigo-600 py-2 pl-3 pr-4 border border-transparent rounded-l-md shadow-sm text-onPrimary"
                                  >
                                    <CheckIcon className="h-5 w-5" aria-hidden="true" />
                                    <p className="ml-2.5 text-sm font-medium">
                                      {selectedApproval.title}
                                    </p>
                                  </div>
                                  <Listbox.Button className="relative inline-flex items-center bg-indigo-600 p-2 rounded-l-none rounded-r-md text-sm font-medium text-onPrimary hover:bg-indigo-600 focus:outline-none focus:z-10 focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-50 focus:ring-indigo-500">
                                    <span className="sr-only">Change Approval</span>
                                    <ChevronDownIcon
                                      className="h-5 w-5 text-onPrimary"
                                      aria-hidden="true"
                                    />
                                  </Listbox.Button>
                                </div>
                              </div>

                              <Transition
                                show={open}
                                as={Fragment}
                                leave="transition ease-in duration-100"
                                leaveFrom="opacity-100"
                                leaveTo="opacity-0"
                              >
                                
                                   <button >
                                    <Listbox.Options className="origin-top-right absolute z-10 right-0 mt-2 w-72 rounded-md shadow-lg overflow-hidden bg-onPrimary divide-y divide-gray-200 ring-1 ring-black ring-opacity-5 focus:outline-none">
                                      {ApprovalOptions.map((option) => (
                                        <Listbox.Option
                                          key={option.title}
                                          className={({ active }) =>
                                            classNames(
                                              active
                                                ? "text-onPrimary bg-indigo-500"
                                                : "text-secondary-900",
                                              "cursor-default select-none relative p-4 text-sm"
                                            )
                                          }
                                          value={option}
                                        >
                                          {({ selected, active }) => (
                                            <div className="flex flex-col">
                                              <div className="flex justify-between">
                                                <p
                                                  className={
                                                    selected
                                                      ? "font-semibold"
                                                      : "font-normal"
                                                  }
                                                >
                                                  {option.title}
                                                </p>
                                                {selected ? (
                                                  <span
                                                    className={
                                                      active
                                                        ? "text-onPrimary"
                                                        : "text-indigo-500"
                                                    }
                                                  >
                                                    <CheckIcon
                                                      className="h-5 w-5"
                                                      aria-hidden="true"
                                                    />
                                                  </span>
                                                ) : null}
                                              </div>
                                              <p
                                                className={classNames(
                                                  active
                                                    ? "text-indigo-200"
                                                    : "text-secondary-500",
                                                  "mt-2"
                                                )}
                                              >
                                                {option.description}
                                              </p>
                                            </div>
                                          )}
                                        </Listbox.Option>
                                      ))}
                                    </Listbox.Options>
                                  </button> 
                                

                              </Transition>
                            </div>
                          </>
                        )}
                      </Listbox>
                    ) : null
                }
              </> : null}
          </div>
        </div>
      </div>
      <div>
        <DailogBox
          open={open}
          setOpen={setOpen}
          titleDataValue={titleDataValue}
        />
      </div>
      <div>
        <AlertMesseages
          alertMessageStatus={alertMessageStatus}
          setAlertMessageStatus={setAlertMessageStatus}
          alertMessage={alertMessage}
        />
      </div>
    </>
  );
};

export default BillCancelAction;
