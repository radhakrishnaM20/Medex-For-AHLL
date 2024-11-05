//@no-check
import { Listbox, Transition } from "@headlessui/react";
import {
  ApprovalStatus,
  DepositStatus,
  MedexOrderStatus
} from "../../models/MedexOrder";
import { Fragment, useCallback, useEffect, useState } from "react";
import { CheckIcon, ChevronDownIcon } from "@heroicons/react/outline";
// import { dateNew } from './ReUsableFunctions';
// import Modal from "./Modal";
import { useRouter } from "next/router";
import moment from "moment";
import DepositDailogBox from "./DepositDialogBox";
import depositservice from "../../services/deposit.service";
import { useAppSelector } from "../../redux/hooks";
import ordersService from "../../services/orders.service";
import AlertMesseages from "../Billing/AlertMesseages";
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

const BillCancelAction = ({ ApiData, tableItemData, approvalLogId,commanApproval }: any) => {
  const [showModal, setShowModal] = useState(false);
  const [open, setOpen] = useState(false);
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [alertMessageStatus,setAlertMessageStatus]= useState(false)
  const [approvalAmount, setApprovalAmount] = useState(0);
  const [rejectRemarks, setRejectRemarks] = useState("");
  const [disableApproval, setDisableApproval] = useState(false)

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );


  const [selectedApproval, setSelectedApproval] = useState(ApprovalOptions[0]);

  let refund: any;
  let paidAmount: any;

  const approvalAmountChange = (e: any) => {
    setApprovalAmount(e.target.value);
    if (Number(e.target.value) > refund / 100) {
      setTitleDatavalue(
        "Refunded amount excedeed more then refundable amount "
      );
      setOpen(true);
      return;
    }
  };

  const router = useRouter();

  const rejectRemarksChange = (e: any) => {
    setRejectRemarks(e.target.value);
  };

  const cancelPackage = (e: any) => {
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


    if (selectedApproval.title === ApprovalType.APPROVED) {

    //#region 
      // const creditNoteShema = {
      //   invoiceId: "",
      //   depositId: ApiData?.depositId,
      //   clientId: ApiData?.clientId,
      //   status: selectedApproval?.title,
      //   customerInfo: {
      //     medexUID: ApiData?.customerInfo?.medexUID,
      //     appUserId: ApiData?.customerInfo?.appUserId,
      //     appUserDisplayId: ApiData?.customerInfo?.appUserDisplayId,
      //     fullName: ApiData?.customerInfo?.fullName,
      //     age: ApiData?.customerInfo?.dobInEpoch ? ApiData?.customerInfo?.dobInEpoch : "",
      //     gender: ApiData?.customerInfo?.gender
      //       ? ApiData?.customerInfo?.gender
      //       : "",
      //     email: ApiData?.customerInfo?.email,
      //     phone: ApiData?.customerInfo?.phone,
      //     address: ApiData?.customerInfo?.address,
      //     uhid: "",
      //   },
      //   facilityInfo: {
      //     facilityId: ApiData?.facilityInfo?.facilityId,
      //     facilityName: ApiData?.facilityInfo?.facilityName,
      //     facilityType: "",
      //   },
      //   lineItems: ApiData?.skus,
      //   // rateCardInfo: ApiData?.rateCardInfo,
      //   creditAmount: ApiData?.amount,
      //   creditTo: {
      //     name: ApiData?.customerInfo?.fullName,
      //     address: ApiData?.customerInfo?.address,
      //     clientType: "", // creditAt?.clientType,
      //     // refundMode: "", // creditAt?.refundMode,
      //     // bankDetails: {
      //     //   accountName: "", //creditAt?.accountName,
      //     //   accountNo: "", //creditAt?.accountNo,
      //     //   ifsc: "", //creditAt?.ifsc
      //     // },
      //   },
      //   templateInfo: { templateId: "", templateName: "" },
      //   notes: ApiData?.cancelInfo?.cancelReason,
      //   metaInfo: ApiData?.metaInfo,
      // };
      //#endregion
      ordersService.updateApproval(approvalLogId, loggedInUser.email, ApprovalStatus.APPROVED).then((res) =>{
        if (res?.data?.status == "Success") {
            //   setTitleDatavalue("Updated Successfully");
            //   setOpen(true)
            //   location.reload();
            // router.push("/cancellation/cancellationDashboard");

            if(res?.data?.approvalLog === "Action already taken"){
              // console.log(res?.data?.approvalLog,"res?.data?.approvalLog")
              setTitleDatavalue(res?.data?.approvalLog);
              setOpen(true);
            }else{
              setDisableApproval(true)
              router.push("/cancellation/cancellationDashboard");
            } 
            } 
            else {
              setTitleDatavalue("Something went wrong....!");
              setOpen(true);
              setDisableApproval(true)
            }
      })

//#region 
      // let cancelInfo = {
      //   cancelledAt: moment(new Date()).unix(),
      //   cancelledBy: "",
      //   cancelReason: ApiData?.cancelInfo?.cancelReason,
      //   description: "",
      // };

      // ApiData.depositStatus = DepositStatus.CANCELLED;

      // const orderSchema = {
      //   deposit: ApiData,
      //   creditNote: creditNoteShema,
      // };
      //  console.log(ApiData?.depositId, "orderSchema");

      // depositservice.update(ApiData?.depositId, orderSchema).then((res) => {
      //   if (res?.data?.status == "Success") {
      //     setTitleDatavalue("Updated Successfully");
      //   //   setOpen(true)
      //   //   location.reload();
      //   router.push("/cancellation/cancellationDashboard");
      //   } else {
      //     setTitleDatavalue("Something went wrong....!");
      //     setOpen(true);
      //   }
      // });
//#endregion
    
}

    if (selectedApproval.title === ApprovalType.REJECTED) {

      ordersService.updateApproval(approvalLogId, loggedInUser?.email, ApprovalStatus?.REJECTED,rejectRemarks).then((res) =>{
        if (res?.data?.status == "Success") {
          if(res?.data?.approvalLog === "Action already taken"){
            // console.log(res?.data?.approvalLog,"res?.data?.approvalLog")
            setTitleDatavalue(res?.data?.approvalLog);
            setOpen(true);
            setDisableApproval(true)
          }else{
            // setTitleDatavalue(res?.data?.approvalLog);
            // setOpen(true);
            setDisableApproval(true)
            router.push("/cancellation/cancellationDashboard");
          }
        } else {
          setTitleDatavalue("Something went wrong....!");
          setOpen(true);
          setDisableApproval(true)
        }
      })
//#region 
      // ApiData.cancelInfo.cancelledAt = "";
      // ApiData.cancelInfo.description = rejectRemarks;
      // let rejectSchema = {
      //   rejectedAt: "",
      //   rejectedBy: "",
      //   rejectedReason: rejectRemarks,
      //   description: "",
      // };
      // ApiData.rejectInfo = rejectSchema;
      // ApiData.depositStatus = DepositStatus.CLOSED;

      // const depositSchema = {
      //   deposit: ApiData,
      //   creditNote: "",
      // };
      // console.log(ApiData?.depositId, "ApiData?.depositI");
      // depositservice.update(ApiData?.depositId, depositSchema).then((res) => {
      //   if (res?.data?.status == "Success") {
      //     setTitleDatavalue("Updated Successfully");
      //     setOpen(true);
      //   } else {
      //     setTitleDatavalue("Something went wrong....!");
      //     setOpen(true);
      //   }
      // });
      //#endregion
    }
  };

  return (
    <>
      <DepositDailogBox
        open={open}
        setOpen={setOpen}
        titleDataValue={titleDataValue}
      />
      {/******************* View Log Model Starts From ReUsable modal Component*********************/}

      <div className="w-full">
        <div className="px-4 py-5 sm:px-6 flex gap-x-8 items-center text-sm">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            #AKJ2014671
          </h3>
          <div
            className={
              ApiData?.depositStatus === DepositStatus?.DEPOSITED
                ? "flex-shrink-0 px-3 py-1 text-green-800 text-md text-base bg-green-100 rounded-full"
                : ApiData?.depositStatus === DepositStatus?.CONVERTED
                ? "flex-shrink-0 px-3 py-1 text-red-800 text-md text-base bg-red-200 rounded-full"
                : ApiData?.depositStatus ===
                    DepositStatus?.CANCELLATION_IN_PROGRESS ||
                  DepositStatus?.CANCELLED
                ? "flex-shrink-0 px-3 py-1 text-blue-800 text-md text-base bg-blue-100 rounded-full"
                : ApiData?.depositStatus === MedexOrderStatus?.CANCELLED ||
                  ApiData?.DepositStatus ===
                    MedexOrderStatus?.CANCELLATION_IN_PROGRESS
                ? "flex-shrink-0 px-3 py-1 text-red-800 text-small text-base bg-red-200 rounded-full"
                : "flex-shrink-0 px-3 py-1 text-green-800 text-md text-base bg-green-100 rounded-full"
            }
          >
            {ApiData?.depositStatus ? ApiData?.depositStatus : `New Deposit`}
          </div>
          {/* {ApiData?.depositId ? (
            <a
              className="mt-1 max-w-2xl text-sm underline text-gray-500 cursor-pointer"
              onClick={() => setShowModal(true)}
            >
              View Log
            </a>
          ) : null} */}

          <div className="flex-auto flex gap-x-4 items-center justify-end">
            
            {selectedApproval?.title === ApprovalType?.REJECTED &&
            ApiData?.depositStatus ===
              MedexOrderStatus?.CANCELLATION_IN_PROGRESS ? (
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
            ) : (
              ""
            )}
            {ApiData?.depositStatus === MedexOrderStatus?.CANCELLATION_IN_PROGRESS ? (
              <>
              {
                commanApproval && disableApproval === false ?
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
                              {selectedApproval?.title}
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
                          {ApprovalOptions?.map((option) => (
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
              </Listbox>: null
              }
              </>
            ) : null}
          </div>
        </div>
      </div>
      <div>
        <DepositDailogBox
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
