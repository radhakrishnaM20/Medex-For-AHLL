//@no-check
import { Listbox, Transition } from "@headlessui/react";
import {
  LineItemStatus,
  MedexOrderStatus,
  MedexOrderType,
} from "../../models/MedexOrder";
import { Fragment, useCallback, useEffect, useState } from "react";
import { CheckIcon, ChevronDownIcon } from "@heroicons/react/outline";
import { dateNew } from "./ReUsableFunctions";
import Modal from "./Modal";
import Router, { useRouter } from "next/router";
import AHLLBilling from "../../services/ahllbilling.service";
import { useAppSelector } from "../../redux/hooks";
import moment from "moment";
import DailogBox from "./DailogBox";

class ApprovalType {
  static APPROVED = "Approved";
  static REJECTED = "Rejected";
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
}: any) => {
  const [showModal, setShowModal] = useState(false);
  const [open, setOpen] = useState(false);
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [approvalAmount, setApprovalAmount] = useState(0);
  const [rejectRemarks, setRejectRemarks] = useState("");
  const [selectedApproval, setSelectedApproval] = useState(ApprovalOptions[0]);
  const [emiRejectRemarks, setEmiRejectRemarks] = useState("");
  const [emiOrderData, setEmiOrderData] = useState([]);
  const [deleteCancelledItems, setDeleteCancelledItems] = useState<any>([]);

  let refund: any = 0;
  let paidAmount: any;
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  paidAmount = ApiData?.payments
    ? ApiData?.payments?.reduce(function (accumulator: any, item: any) {
      return Number(accumulator) + Number(item?.paymentAmount);
    }, 0)
    : 0;

  // let cancelledAmount = ApiData?.lineItems?.reduce(function (accumulator: any, item: any) {
  //     return (
  //         item?.isCancelled ? (Number(accumulator) +
  //             Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)) : (Number(accumulator) +
  //                 Number(0))
  //     )
  // }, 0)

  // let totalAmount = ApiData?.lineItems?.reduce(function (accumulator: any, item: any) {
  //     return (
  //         (Number(accumulator) +
  //             Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1))
  //     )
  // }, 0)
  console.log(
    ApiData?.totalAfterDiscount,
    paidAmount,
    tableItemData?.reduce(function (accumulator: any, item: any) {
      return item?.status === LineItemStatus.cancel_requested ||
        item?.status === LineItemStatus.CANCELLED
        ? Number(accumulator) + Number(item?.totalAfterDiscount)
        : //   Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)
        Number(accumulator) + Number(0);
    }, 0),
    "tableItemData"
  );

  refund =
    ApiData?.totalAfterDiscount -
      (paidAmount ? paidAmount / 100 : 0) -
      tableItemData?.reduce(function (accumulator: any, item: any) {
        return item?.status === LineItemStatus.cancel_requested ||
          item?.status === LineItemStatus.CANCELLED
          ? Number(accumulator) + Number(item?.totalAfterDiscount)
          : //   Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)
          Number(accumulator) + Number(0);
      }, 0) <
      0
      ? (ApiData?.totalAfterDiscount
        ? ApiData?.totalAfterDiscount
        : tableItemData?.reduce(function (accumulator: any, item: any) {
          return Number(accumulator) + Number(item?.totalAfterDiscount);
        }, 0)) -
      (ApiData?.employerToPay ? ApiData?.employerToPay : 0) -
      (paidAmount ? paidAmount / 100 : 0) -
      tableItemData?.reduce(function (accumulator: any, item: any) {
        return item?.status === LineItemStatus.cancel_requested ||
          item?.status === LineItemStatus.CANCELLED
          ? Number(accumulator) + Number(item?.totalAfterDiscount)
          : Number(accumulator) + Number(0);
      }, 0)
      : 0;
  console.log(
    "refind4567",
    ApiData?.totalAfterDiscount,
    tableItemData?.reduce(function (accumulator: any, item: any) {
      return Number(accumulator) + Number(item?.totalAfterDiscount);
    }, 0),
    ApiData?.employerToPay,
    paidAmount,
    tableItemData?.reduce(function (accumulator: any, item: any) {
      return item?.status === LineItemStatus.cancel_requested ||
        item?.status === LineItemStatus.CANCELLED
        ? Number(accumulator) + Number(item?.totalAfterDiscount)
        : Number(accumulator) + Number(0);
    }, 0),
    refund
  );

  // console.log(
  //   "ref check check123",
  //   refund,
  //   (ApiData?.totalAfterDiscount
  //     ? ApiData?.totalAfterDiscount
  //     : tableItemData?.reduce(function (accumulator: any, item: any) {
  //         return Number(accumulator) + Number(item?.totalAfterDiscount);
  //       }, 0)) -
  //     (ApiData?.employerToPay ? ApiData?.employerToPay : 0) -
  //     (paidAmount ? paidAmount / 100 : 0) -
  //     tableItemData?.reduce(function (accumulator: any, item: any) {
  //       return item?.status === LineItemStatus.cancel_requested ||
  //         item?.status === LineItemStatus.CANCELLED
  //         ? Number(accumulator) + Number(item?.totalAfterDiscount)
  //         : Number(accumulator) + Number(0);
  //     }, 0)
  // );

  refund =
    ApiData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT
      ? paidAmount / 100
        ? paidAmount / 100
        : 0
      : refund;

  //retail custom refund < 0, coorporate refund > 0
  refund = refund < 0 ? -refund : refund;

  console.log(
    "refund for coporate",
    ApiData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT
      ? paidAmount / 100
        ? paidAmount / 100
        : 0
      : refund
  );
  // console.log(
  //   -refund,
  //   ApiData?.totalAfterDiscount,
  //   ApiData?.employerToPay,
  //   paidAmount / 100,
  //   tableItemData?.reduce(function (accumulator: any, item: any) {
  //     return item?.status === LineItemStatus.cancel_requested ||
  //       item?.status === LineItemStatus.CANCELLED
  //       ? Number(accumulator) + Number(item?.totalAfterDiscount)
  //       : Number(accumulator) + Number(0);
  //   }, 0),
  //   "total amount123"
  // );

  const approvalAmountChange = (e: any) => {
    ApiData["refundAmount"] = e.target.value;

    console.log(ApiData, "Apidata Adding Field");
    setApiSchemaData(ApiData);
    console.log("refund1234", refund);
    if (Number(e.target.value) > Math.round(refund)) {
      setTitleDatavalue(
        "Refunded amount excedeed more then refundable amount "
      );
      setOpen(true);
      return;
    } else {
      setApprovalAmount(e.target.value);
    }
  };
  const rejectRemarksChange = (e: any) => {
    setRejectRemarks(e.target.value);
  };

  const cancelPackage = (e: any) => {
    console.log(e, "targetValue");
    if (selectedApproval.title === ApprovalType.REJECTED) {
      if (
        rejectRemarks === undefined ||
        rejectRemarks === null ||
        rejectRemarks.length <= 0
      ) {
        setTitleDatavalue("Please Enter Remarks While Rejecting");
        setOpen(true);
        return;
      } else {
        ApiData.rejectInfo.rejectedReason = rejectRemarks;
        ApiData.rejectInfo.rejectedAt = moment(new Date()).unix();
        ApiData.rejectInfo.rejectedBy = loggedInUser?.resourceId;
      }
      // // const orderLineItem = {
      // //   orderLineItem: cancelledItems,
      // // };

      // cancelledItems?.map((item: any) => {
      //   if (item.status === LineItemStatus.cancel_requested) {
      //     item.status = LineItemStatus.CREATED;
      //     setCancelledItems(cancelledItems, {item});
      //     deleteCancelledItems.push(item);
      //   }
      // });
      // console.log("check for complete rejection", cancelledItems, deleteCancelledItems);
    

      // const cancelSchema = {
      //   orderLineItem: deleteCancelledItems,
      // };
      // AHLLBilling.deleteLineItem(cancelSchema).then((res: any) => {
      //   alert(JSON.stringify(res));
      // });
    }

    if (selectedApproval.title === ApprovalType.APPROVED) {
      if (approvalAmount < 0 || approvalAmount > Math.round(refund)) {
        setTitleDatavalue("Please Enter Approval Amount");
        setOpen(true);
        // ApiData.refundInfo.refundTo.refundAmount = approvalAmount
        return;
      }
    }

    const creditNoteShema = {
      invoiceId: "",
      orderId: ApiData?.orderId,
      clientId: ApiData?.clientId,
      status: selectedApproval.title,
      customerInfo: {
        medexUid: ApiData?.customerInfo?.medexUid,
        appUserId: ApiData?.customerInfo?.appUserId,
        appUserDisplayId: ApiData?.customerInfo?.appUserDisplayId,
        fullName: ApiData?.customerInfo?.fullName,
        age: ApiData?.customerInfo?.age ? ApiData?.customerInfo?.age : "",
        gender: ApiData?.customerInfo?.gender
          ? ApiData?.customerInfo?.gender
          : "",
        email: ApiData?.customerInfo?.email,
        phone: ApiData?.customerInfo?.phone,
        address: ApiData?.customerInfo?.address,
        uhid: "",
      },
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
      lineItems: ApiData?.lineItems.filter(
        (items: any) =>
          items?.status === LineItemStatus.CANCELLED ||
          items?.status === LineItemStatus.cancel_requested
      ),
      rateCardInfo: ApiData?.rateCardInfo,
      creditAmount: approvalAmount,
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
      notes: ApiData?.cancelInfo?.cancelReason,
      metaInfo: ApiData?.metaInfo,
    };
    const lineItemsSum = ApiData?.lineItems?.reduce(function (
      accumulator: any,
      item: any
    ) {
      return Number(accumulator) + Number(item?.totalAfterDiscount);
    },
      0);

    const totalPaymentSum = ApiData?.payments?.reduce(function (
      accumulator: any,
      item: any
    ) {
      return Number(accumulator) + Number(item?.paymentAmount / 100);
    },
      0);
    console.log(
      "cancelled items after approval1",
      lineItemsSum,
      totalPaymentSum
    );

    if (lineItemsSum === totalPaymentSum) {
      ApiData.closedInfo.closedAt = moment(new Date()).unix();
      ApiData.closedInfo.cancelledBy = "";
      ApiData.closedInfo.cancelReason = rejectRemarks;
      ApiData.closedInfo.description = "";
      ApiData.status = MedexOrderStatus.CLOSED;
    }
    if (lineItemsSum > totalPaymentSum) {
      // ApiData.closedInfo.closedAt = moment(new Date()).unix();
      // ApiData.closedInfo.closedBy = "";
      ApiData.openInfo.description = rejectRemarks;
      ApiData.status = MedexOrderStatus.PENDING;
    }

    const orderSchema = {
      order: ApiData,
      creditNote: creditNoteShema,
    };

    // setOrderTableItems(orderTableItems)
    // let cancelInfo = {
    //   cancelledAt: moment(new Date()).unix(),
    //   cancelledBy: "",
    //   cancelReason: ApiData?.cancelInfo?.cancelReason,
    //   description: "",
    // };

    if (selectedApproval?.title === ApprovalType?.APPROVED) {
      cancelledItems?.map((item: any) => {
        if (item.status === LineItemStatus.cancel_requested) {
          item.status = LineItemStatus.CANCELLED;
          setCancelledItems(cancelledItems, { item });
        }
      });

      console.log(cancelledItems, "cancelledItems mutation");
      orderTableItems.map((order: any) => {
        cancelledItems.map((contest: any) => {
          if (order?.itemId === contest?.itemId) {
            order.status = contest?.status;
          }
        });
      });
      console.log("cancelled items filter", cancelledItems.filter(
        (item: any) => item.status === LineItemStatus.CANCELLED
      ));
      
      let orderLineItem = {
        orderLineItem: cancelledItems.filter(
          (item: any) => item.status === LineItemStatus.CANCELLED
        ),
      };
      orderSchema.order.lineItems = orderTableItems;
      console.log("cancelled items after approval",orderLineItem, orderSchema);
      let deletedItemsSchema = {
        orderLineItem: cancelledItems.filter((item: any) => 
          item.status ===LineItemStatus.CREATED
        )
      };
      console.log("deleteitems", deletedItemsSchema);

      AHLLBilling.updateOrdersData(orderSchema, creditNoteShema?.orderId).then(
        (res) => {
          if (res?.data?.status == "Success") {
            setTitleDatavalue("Updated Successfully");
            setOpen(true);
            if (ApiData?.orderType === MedexOrderType.RETAIL) {
              Router.push(`/billing/retailBill?orderId=${ApiData?.orderId}`);
            } else if (
              ApiData?.orderType === MedexOrderType.CORPORATE_AGREEMENT
            ) {
              Router.push(`/billing/corporatebill?orderId=${ApiData?.orderId}`);
            } else if (ApiData?.orderType === MedexOrderType.CUSTOM) {
              Router.push(
                `/billing/viewCustomPage?orderId=${ApiData?.orderId}`
              );
            }
            AHLLBilling.deleteLineItem(deletedItemsSchema);
            AHLLBilling.updateCancelledLineItems(orderLineItem);
          } else {
            setTitleDatavalue("Something went wrong....!");
            setOpen(true);
          }
        }
      );
    } else {

      // cancelledItems?.map((item: any) => {
      //     if (item.status === LineItemStatus.cancel_requested) {
      //       item.status = LineItemStatus.CREATED;
      //       setCancelledItems(cancelledItems, {item});
      //       deleteCancelledItems.push(item);
      //     }
      //   });
      
      for (let i = 0; i < ApiData?.lineItems.length; i++) {
        ApiData.lineItems[i].status = LineItemStatus.CREATED;
      }
      const lineItemsSum = ApiData?.lineItems?.reduce(function (
        accumulator: any,
        item: any
      ) {
        return Number(accumulator) + Number(item?.totalAfterDiscount);
      },
        0);

      const totalPaymentSum = ApiData?.payments?.reduce(function (
        accumulator: any,
        item: any
      ) {
        return Number(accumulator) + Number(item?.paymentAmount / 100);
      },
        0);
      console.log(
        "cancelled items after rejection",
        lineItemsSum,
        totalPaymentSum
      );

      if (lineItemsSum === totalPaymentSum) {
        ApiData.closedInfo.closedAt = moment(new Date()).unix();
        ApiData.closedInfo.cancelledBy = "";
        ApiData.closedInfo.cancelReason = rejectRemarks;
        ApiData.closedInfo.description = "";
        ApiData.status = MedexOrderStatus.CLOSED;
      }
      if (lineItemsSum > totalPaymentSum) {
        // ApiData.closedInfo.closedAt = moment(new Date()).unix();
        // ApiData.closedInfo.closedBy = "";
        ApiData.openInfo.description = rejectRemarks;
        ApiData.status = MedexOrderStatus.PENDING;
      }
      ApiData.cancelInfo.cancelledAt = "";
      ApiData.amountPaid = paidAmount / 100;
      console.log(ApiData, `11111`);
      const orderSchema = {
        order: ApiData,
        creditNote: creditNoteShema,
      };

      // let cancelSchema = {
      //   orderLineItem: cancelledItems,
      // };
      // console.log("cancelschema check",cancelSchema)
      // let deletedItemsSchema = {
      //   orderLineItem: deleteCancelledItems,
      // };

      let deletedItemsSchema = {
        orderLineItem: cancelledItems
        // cancelledItems.filter((item: any) => {
        //   item.status === LineItemStatus.cancel_requested
        // })
      };
      console.log("deleteitems", deletedItemsSchema);

      AHLLBilling.updateOrdersData(orderSchema, creditNoteShema?.orderId).then(
        (res) => {
          if (res?.data?.status == "Success") {
            setTitleDatavalue("Updated Successfully");
            setOpen(true);
            if (ApiData?.orderType === MedexOrderType.RETAIL) {
              Router.push(`/billing/retailBill?orderId=${ApiData?.orderId}`);
            } else if (
              ApiData?.orderType === MedexOrderType.CORPORATE_AGREEMENT
            ) {
              Router.push(`/billing/corporatebill?orderId=${ApiData?.orderId}`);
            } else if (ApiData?.orderType === MedexOrderType.CUSTOM) {
              Router.push(
                `/billing/viewCustomPage?orderId=${ApiData?.orderId}`
              );
            }
            // AHLLBilling.updateCancelledLineItems(cancelSchema);
           
            AHLLBilling.deleteLineItem(deletedItemsSchema);
          } else {
            setTitleDatavalue("Something went wrong....!");
            setOpen(true);
          }
        }
      );
    }

    console.log(ApiData, "ApiData while cancelled");
  };

  // const handleEmiButtonChange = (e: any) => {
  //   if(e.target.value === "approveEmi"){
  //     emiApprovalHandler();
  //   }
  //   if(e.target.value === "rejectEmi"){
  //     emiRejectionHandler(e);
  //   }
  // }

  const emiApprovalHandler = async () => {
    ApiData.status = MedexOrderStatus.CLOSED;
    const emiOrderData: any = await AHLLBilling.emiApprovalByOrderId(
      ApiData.orderId,
      ApiData
    );
    Router.push("/billing/openBill");
  };

  // const emiRejectionHandler = async (e: any) => {
  //   if (
  //     emiRejectRemarks === undefined ||
  //     emiRejectRemarks === null ||
  //     emiRejectRemarks.length <= 0
  //   ) {
  //     setTitleDatavalue("Please Enter Reject Remarks");
  //     setOpen(true);
  //     return;
  //   } else {
  //     setEmiRejectRemarks(e.target.value);
  //     ApiData.rejectedEmiRemarks = emiRejectRemarks;
  //     ApiData.status = MedexOrderStatus.REJECTED;
  //   }
  //   const emiOrderData: any = await AHLLBilling.emiApprovalByOrderId(
  //     ApiData.orderId,
  //     ApiData
  //   );
  // };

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
          <div className="px-4 py-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              View Log Details
            </h3>
          </div>
          <div className="border-t">
            <dl>
              <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-1 sm:gap-2 sm:px-6">
                <div>
                  <ul role="list" className="divide-y divide-gray-200">
                    {ApiData?.changelog.map((log: any, idx: any) => (
                      <li key={idx} className="py-4">
                        <div className="flex space-x-3">
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center justify-between">
                              <h3 className="text-sm font-medium">
                                {log?.status}
                              </h3>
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
                            {/* <p className="text-sm text-gray-500">
                      Deployed {activityItem.project} ({activityItem.commit} in master) to {activityItem.environment}
                    </p> */}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* {ApiData?.changelog.map((log:any)=>(
                    <div>
                    <dt className="text-sm font-medium text-gray-500">
                   <p >{log.status} : <span className="text-sm font-bold text-gray-900">{dateNew(log.updatedAt)}<br/>{""}{moment(new Date(log.updatedAt * 1000))
                      .utc(true)
                      .format("hh:mm:ss A")}</span></p>
                  </dt>
    
                  <dd className="mt-1  text-sm text-gray-900 sm:mt-0 sm:col-span-2 ">
                    {" "}
                    
                   
                    
                  </dd>
                  
                  </div>
                  )
                  )} */}
              </div>
            </dl>
          </div>
        </div>
      </Modal>
      {/******************* View Log Model Starts From ReUsable modal Component*********************/}

      <div className="w-full">
        <div className="px-4 py-5 sm:px-6 flex gap-x-8 items-center text-sm">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            #AKJ2014671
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
              className="mt-1 max-w-2xl text-sm underline text-gray-500 cursor-pointer"
              onClick={() => setShowModal(true)}
            >
              View Log
            </a>
          ) : null}
          <div className="flex-auto flex gap-x-4 items-center justify-end">
            {ApiData?.status === MedexOrderStatus.EMI_APPROVAL_IN_PROGRESS ? (
              <div>
                <button
                  onClick={emiApprovalHandler}
                  className="inline-flex mr-4 items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Approve EMI
                </button>
                {/* <input
                  onChange={(e) => setEmiRejectRemarks(e.target.value)}
                  type="text"
                  name="remarks"
                  placeholder="Remarks for rejection"
                  className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                />
                <button
                  onClick={emiRejectionHandler}
                  className="inline-flex mr-4 items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Reject EMI
                </button> */}
              </div>
            ) : null}

            {/* {ApiData?.status === MedexOrderStatus.EMI_APPROVAL_IN_PROGRESS ? (
              <select onChange={(e) => handleEmiButtonChange(e)}>
                <option value="approveEmi"> Approve EMI </option>
                <option value="rejectEmi"> Reject EMI </option>
              </select>
            ) : null} */}

            {selectedApproval.title === ApprovalType.APPROVED &&
              ApiData?.status === MedexOrderStatus.CANCELLATION_IN_PROGRESS && (
                <div>
                  <div>
                    <input
                      onChange={(e) => approvalAmountChange(e)}
                      // disabled={disable}
                      type="text"
                      name="RefundAmount"
                      placeholder="Refund Amount"
                      className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                    />
                  </div>
                </div>
              )}
            {selectedApproval.title === ApprovalType.REJECTED &&
              ApiData?.status === MedexOrderStatus.CANCELLATION_IN_PROGRESS && (
                <div>
                  <div>
                    <input
                      onChange={(e) => rejectRemarksChange(e)}
                      type="text"
                      name="remarks"
                      placeholder="Remarks for reject"
                      className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                    />
                  </div>
                </div>
              )}

            {ApiData?.status === MedexOrderStatus.CANCELLATION_IN_PROGRESS ? (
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
                            className="relative inline-flex items-center bg-indigo-600 py-2 pl-3 pr-4 border border-transparent rounded-l-md shadow-sm text-white"
                          >
                            <CheckIcon className="h-5 w-5" aria-hidden="true" />
                            <p className="ml-2.5 text-sm font-medium">
                              {selectedApproval.title}
                            </p>
                          </div>
                          <Listbox.Button className="relative inline-flex items-center bg-indigo-600 p-2 rounded-l-none rounded-r-md text-sm font-medium text-white hover:bg-indigo-600 focus:outline-none focus:z-10 focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-50 focus:ring-indigo-500">
                            <span className="sr-only">Change Approval</span>
                            <ChevronDownIcon
                              className="h-5 w-5 text-white"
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
                        <Listbox.Options className="origin-top-right absolute z-10 right-0 mt-2 w-72 rounded-md shadow-lg overflow-hidden bg-white divide-y divide-gray-200 ring-1 ring-black ring-opacity-5 focus:outline-none">
                          {ApprovalOptions.map((option) => (
                            <Listbox.Option
                              key={option.title}
                              className={({ active }) =>
                                classNames(
                                  active
                                    ? "text-white bg-indigo-500"
                                    : "text-gray-900",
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
                                            ? "text-white"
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
                                        : "text-gray-500",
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
                      </Transition>
                    </div>
                  </>
                )}
              </Listbox>
            ) : null}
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
    </>
  );
};

export default BillCancelAction;
