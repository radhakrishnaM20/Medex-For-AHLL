import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useState,useEffect } from "react";
import { useRouter } from "next/router";
import Message from "./Message";
import { useAppSelector } from "../../redux/hooks";
import { PREFERENCE_TYPES } from "../../constants";
import { useForm, Controller } from "react-hook-form";
import AlertMesseages from '../Billing/AlertMesseages'
const CancelRemarksDialogBox = ({
  openCancelRemarks,
  setOpenCancelRemarks,
  ApiData,
  // creditAt,setCreditAt,
  setApiSchemaData,
  cancelPackage,
  reason, 
  setReason,
  // blobUrl,
  // setBlobUrl,
  // refundDetailsBank,
  // setRefundDetailsBank,
  // refundDetailsUpi,
  // setRefundDetailsUpi,
  // refundMode,
  // setRefundMode
}: any) => {
  const router = useRouter();
  const {
    handleSubmit,
    control,
    getValues,
    reset,
    formState: { errors },
  } = useForm();
  const [reasonList, setReasonList] = useState<any>([])
  const [alertMessage, setAlertMessage] = useState("");
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  console.log(reason, "reasonnnn");

  let getScopes: any = [];

  getScopes = useAppSelector(
    (state: any) => state?.preferences
  );
  console.log("getScope", getScopes);
  const disableModule = () => {
    setOpenCancelRemarks(false);
  };


  useEffect(() => {
    if (getScopes?.length > 0) {
      const scopesFromPreference = getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.CANCELLATION_REASONS);
      console.log("scopesFromPreference", scopesFromPreference)
      setReasonList(scopesFromPreference[0]?.preferenceInfo?.cancellationReasons)
    }
  }, [getScopes?.length, reasonList])

  const reasonHandler = (e: any) => {
    setReason(e.target.value);
   
    if (
      ApiData?.cancelInfo === undefined ||
      ApiData?.cancelInfo === null
    ) {
    } else {
      ApiData.cancelInfo.cancelReason = reason;
    }

  };

  const handleValidation = () => {
    if (reason === undefined || reason === null || reason === "") {
      setAlertMessage("Please select Reason");
      setAlertMessageStatus(true)
      return
    } else {
      cancelPackage()
    }
  }

  return (
    // <Transition.Root show={openCancelRemarks} as={Fragment}>
    //   <Dialog as="div" className="relative z-10" onClose={setOpenCancelRemarks}>
    //     <Transition.Child
    //       as={Fragment}
    //       enter="ease-out duration-300"
    //       enterFrom="opacity-0"
    //       enterTo="opacity-100"
    //       leave="ease-in duration-200"
    //       leaveFrom="opacity-100"
    //       leaveTo="opacity-0"
    //     >
    //       <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
    //     </Transition.Child>

    //     <div className="fixed z-10 inset-0 overflow-y-auto">
    //       <div className="flex items-end sm:items-center justify-center min-h-full p-4 text-center sm:p-0">
    //         <Transition.Child
    //           as={Fragment}
    //           enter="ease-out duration-300"
    //           enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
    //           enterTo="opacity-100 translate-y-0 sm:scale-100"
    //           leave="ease-in duration-200"
    //           leaveFrom="opacity-100 translate-y-0 sm:scale-100"
    //           leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
    //         >
    //           <Dialog.Panel className="relative bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:max-w-sm sm:w-full sm:p-6">
    //             <div>
    //               <div className="mt-3 text-center sm:mt-5">
    //                 <Dialog.Title
    //                   as="h3"
    //                   className="text-lg leading-6 font-medium text-gray-900"
    //                 >
    //                   <div>
    //                     <Message
    //                     apiSchemaData={ApiData}
    //                     setApiSchemaData={setApiSchemaData}
    //                     // creditAt={creditAt}
    //                     // setCreditAt={setCreditAt}
    //                     reason={reason}
    //                     setReason={setReason}
    //                     cancelPackage={cancelPackage}
    //                     // blobUrl={blobUrl}
    //                     // setBlobUrl={setBlobUrl}
    //                     // refundDetailsBank={refundDetailsBank}
    //                     // setRefundDetailsBank={setRefundDetailsBank}
    //                     // refundDetailsUpi={refundDetailsUpi}
    //                     // setRefundDetailsUpi={setRefundDetailsUpi}
    //                     // refundMode={refundMode}
    //                     // setRefundMode={setRefundMode}
    //                     />
    //                   </div>
    //                 </Dialog.Title>
    //               </div>
    //             </div>
    //             {/* <div className="mt-5 sm:mt-6 flex justify-center">
    //               <button
    //                 type="button"
    //                 className={
    //                   reason === undefined || reason === null || reason === ""
    //                     ? "inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-gray-400"
    //                     : "inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
    //                 }
    //                 onClick={cancelPackage}
    //               >
    //                 Submit
    //               </button>
    //             </div> */}
    //           </Dialog.Panel>
    //         </Transition.Child>
    //       </div>
    //     </div>
    //   </Dialog>
    // </Transition.Root>
    <Transition.Root show={openCancelRemarks} as={Fragment}>
    <Dialog as="div" className="relative z-10" onClose={setOpenCancelRemarks}>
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
            <Dialog.Panel className="relative bg-onPrimary rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:max-w-lg sm:w-full">
              <div className="bg-onPrimary px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <Dialog.Title
                    as="h3"
                    className="w-500 text-md mt-10 leading-6 font-medium text-gray-900"
                  >
                    Reson for Cancellation
                  </Dialog.Title>
                  <Dialog.Title
                    as="h3"
                    className="w-500 text-lg mt-10 leading-6 font-medium text-gray-900"
                  >
                    <div>
                      <div className="">
                        <div className="">

                          <Controller
                            render={({ field }) => (
                              <select
                                {...field}
                                id="reason"
                                name="reason"
                                required
                                value={reason}
                                // className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                placeholder="Please select reason"
                                onChange={(e) => reasonHandler(e)}
                              >
                                <option hidden>Select</option>
                                {console.log("reason", reason)}
                                {reasonList?.map((reason: any, idx: any) => (
                                  <option key={idx} value={reason} style={{ marginLeft: "20px" }}>
                                    {reason}
                                  </option>
                                ))}
                              </select>
                            )}
                            name="Please select reason"
                            control={control}
                            rules={{ required: true }}
                          />
                          {errors.reason && errors.reason.type === "required" && (
                            <p role="alert" className="text-red-500 text-xs pt-1">
                              Reason is required
                            </p>
                          )}
                        </div>
                        <div className="md:flex md:items-center mb-6 mt-5">
                        </div>
                      </div>

                    </div>
                  </Dialog.Title>
                </div>
              </div>
              <div className="flex justify-center">
                <button
                  type="button"
                  // disabled= { reason.length > 0 ? disabled : false }
                  onClick={handleValidation}
                  className={
                    reason === undefined || reason === null || reason === ""
                      ? "mb-10 inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-gray-400"
                      : "mb-10 inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  }
                //  onClickCapture={}
                >
                  Submit
                </button>
              </div>
            </Dialog.Panel>
          </Transition.Child>
        </div>
      </div>
      <AlertMesseages
        open={alertMessageStatus}
        setOpen={setAlertMessageStatus}
        message={alertMessage}
      />
    </Dialog>
  </Transition.Root>
  );
};
export default CancelRemarksDialogBox;
