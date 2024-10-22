//@no-check
import { Listbox, Transition } from "@headlessui/react";
import {
  ApprovalStatus,
  LineItemStatus,
  MedexOrderStatus,
  MedexOrderType,
  ValueTransferItemStatus,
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
import { setTimeout } from "timers/promises";
import CommentBoxDiscountReject from "./CommentBoxDiscountReject";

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



const ValueTransferCancelAction = ({
  ApiData,
  // tableItemData,
  // setTableItemData,
  // setApiSchemaData,
  // cancelledItems,
  // setCancelledItems,
  // orderTableItems,
  // setOrderTableItems,
  // totalRefundableAmount,
  // setTotalRefundableAmount,
  // approvalAmount,
  // setApprovalAmount,
}: any) => {
  const [showModal, setShowModal] = useState(false);
  const [open, setOpen] = useState(false);
  const [openCommentBox, setOpenCommentBox] = useState(false);

  const [titleDataValue, setTitleDatavalue] = useState("");
  const [rejectRemarks, setRejectRemarks] = useState("");
  const [selectedApproval, setSelectedApproval] = useState(ApprovalOptions[0]);
  const [emiRejectRemarks, setEmiRejectRemarks] = useState("");
  const [emiOrderData, setEmiOrderData] = useState([]);
  const [deleteCancelledItems, setDeleteCancelledItems] = useState<any>([]);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [approvalLogId, setApprovalLogId] = useState('')
  const [buttonDisbable, setButtonDisable] = useState(false)

  let paidAmount: any;
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const queryParams = new URLSearchParams(window.location.search);
  const isApprovalRequested = queryParams.get('commanApproval') === 'true';
  const [showButtons, setShowButtons] = useState(!isApprovalRequested);

  useEffect(() => {
    setShowButtons(!isApprovalRequested);
  }, [isApprovalRequested]);


  useEffect(() => {
    getApprovalInfo()
  }, [])

// console.log("showButtonsshowButtons",showButtons)
  const getApprovalInfo = async () => {
    await ordersService.getApprovalLog(ApiData?.orderId).then((res) => {
      setApprovalLogId(res?.data?.approvalList?.approvalHierarchyId)
    })
  }


  paidAmount = ApiData?.payments
    ? ApiData?.payments?.reduce(function (accumulator: any, item: any) {
      return Number(accumulator) + Number(item?.paymentAmount);
    }, 0)
    : 0;

  const valueTransferRejectHandler = async () => {
    await ordersService.updateApproval(approvalLogId, loggedInUser.email, ApprovalStatus.REJECTED, rejectRemarks).then((res) => {
      if (res?.data?.status == "Success") {

        if(res?.data?.approvalLog === "Action already taken"){
          // console.log(res?.data?.approvalLog,"res?.data?.approvalLog")
          setTitleDatavalue(res?.data?.approvalLog);
          setOpen(true);
        }else{
          setTitleDatavalue(res?.data?.approvalLog);
          setOpen(true);
           Router.push(`/cancellation/cancellationDashboard`);
        }     
      } else {
        setTitleDatavalue("Something went wrong....!");
        setOpen(true);
      }
    })
  }
  const rejectValueTransfer = async () => {
    setButtonDisable(true)
    setShowRejectModal(true);
    
  };

  const approveValueTransfer = async () => {
    setButtonDisable(true);

    await ordersService.updateApproval(approvalLogId, loggedInUser.email, ApprovalStatus.APPROVED).then((res) => {
      if (res?.data?.status == "Success") {
       
        
        if(res?.data?.approvalLog === "Action already taken"){
          // console.log(res?.data?.approvalLog,"res?.data?.approvalLog")
          setTitleDatavalue(res?.data?.approvalLog);
          setOpen(true);
        }else{
          setButtonDisable(true);
          setTitleDatavalue(res?.data?.approvalLog);
          setOpen(true);
           Router.push(`/cancellation/cancellationDashboard`);
        }  
      } else {
        setButtonDisable(true);
        setTitleDatavalue("Something went wrong....!");
        setOpen(true);
      }
    })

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
            <h5 className="text-md leading-6 font-medium text-gray-900">
              View Log Details
            </h5>
          </div>

          {/* <div className="px-4 sm:px-6 lg:px-8"> */}

          <div className="flex flex-col">
            <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
              <div className="inline-block min-w-full align-middle md:px-6 lg:px-8">
                <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                  <table className="min-w-full divide-y divide-gray-300">
                    <thead className="bg-gray-50">
                      <tr>
                        <th
                          scope="col"
                          className="py-3.5 pl-4 pr-3 text-center text-sm font-semibold text-gray-900 sm:pl-6"
                        >
                          Order Status
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3.5 text-center text-sm font-semibold text-gray-900"
                        >
                          Updated By
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3.5 text-center text-sm font-semibold text-gray-900"
                        >
                          Comments
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3.5 text-center text-sm font-semibold text-gray-900"
                        >
                          Updated At
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                      {ApiData?.changelog?.map((log: any, idx: any) => (
                        <tr key={idx}>
                          <td className="whitespace-nowrap text-left py-4 pl-4 pr-3 text-sm font-medium text-gray-500 sm:pl-6">
                            {log?.status}
                          </td>
                          <td className="whitespace-nowrap text-center py-4 pl-4 pr-3 text-sm font-medium text-gray-500 sm:pl-6">
                            {log?.emailId}
                          </td>
                          <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                            {log?.remarks ? log?.remarks : "---"}
                          </td>
                          {/* {log?.status !==
                          MedexOrderStatus.CANCELLATION_IN_PROGRESS ? (
                            <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                              --
                            </td>
                          ) : (
                            <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                              {ApiData?.cancelInfo?.cancelReason}
                            </td>
                          )} */}

                          <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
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
        </div>
      </Modal>
      {/******************* View Log Model Starts From ReUsable modal Component*********************/}

      <div className="w-full">
        <div className="px-4 py-5 sm:px-6 flex gap-x-8 items-center text-sm">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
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
              className="mt-1 max-w-2xl text-sm underline text-gray-500 cursor-pointer"
              onClick={() => setShowModal(true)}
            >
              View Log
            </a>
          ) : null}

            {
              showButtons ?  
              <div className="flex-auto flex gap-x-4 items-center justify-end">
              {/*<<<<<<<<<<<<<<<<<================== WRITE BUTTONS FOR APPROVE AND REJECT HERE ==========================>>>>>>>>>>>>> */}
  
              <div className="flex-auto flex gap-x-4 items-center justify-end">
                {buttonDisbable===false && ApiData?.status ===
                  MedexOrderStatus.VALUE_TRANSFER_APPROVAL_PENDING ? (
                  <button
                    onClick={approveValueTransfer}
                    type="submit"
                    className="inline-flex mr-4 items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    Approve
                  </button>
                ) : null}
  
                {buttonDisbable===false && ApiData?.status ===
                  MedexOrderStatus.VALUE_TRANSFER_APPROVAL_PENDING ? (
                  <button
                    onClick={rejectValueTransfer}
                    type="submit"
                    className="inline-flex mr-4 items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    Reject
                  </button>
                ) : null}
              </div>
            </div>: null
            }
         
        </div>
      </div>
      <div>
        <DailogBox
          open={open}
          setOpen={setOpen}
          titleDataValue={titleDataValue}
        />
      </div>
      <Modal
        title="Reject"
        onClose={() => setShowRejectModal(false)}
        show={showRejectModal}
      >
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <div className="px-4 py-5 sm:px-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              Reject
            </h3>
          </div>
          <div className="border-t border-gray-200">
            <dl>
              {
                <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">Remarks</dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2 ">
                    <input
                      onChange={(e) => setRejectRemarks(e.target.value)}
                      type="text"
                      name="remarks"
                      placeholder="Remarks for rejection"
                      className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                    />
                  </dd>
                  <dt className="text-sm font-medium text-gray-500"></dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                    <button
                      onClick={valueTransferRejectHandler}
                      className="inline-flex mr-4 items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                      Submit
                    </button>
                  </dd>
                </div>
              }
            </dl>
          </div>
          <div>
            {/* <CommentBoxDiscountReject
              open={openCommentBox}
              setOpen={setOpenCommentBox}
              setRejectReason={setRejectRemarks}
              rejectDiscount={rejectRemarks}
            /> */}
          </div>
        </div>
      </Modal>
    </>
  );
};

export default ValueTransferCancelAction;
