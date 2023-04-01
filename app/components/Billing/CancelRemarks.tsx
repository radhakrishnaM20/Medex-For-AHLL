import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useState } from "react";
import { useRouter } from "next/router";
import Message from "../Billing/Message";
import { MedexOrderStatus } from "../../models/MedexOrder";

const CancelRemarksDialogBox = ({
  openCancelRemarks,
  setOpenCancelRemarks,
  ApiData,
  // creditAt,setCreditAt,
  setApiSchemaData,
  cancelPackage,
  reason, 
  setReason,
  tableItemData,
  closeOrder,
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
  console.log(reason, "reasonnnn");
 
  const disableModule = () => {
    setOpenCancelRemarks(false);
  };
  const reasonHandler = (e: any) => {
    setReason(e.target.value);
    // setApiSchemaData(apiSchemaData);
  };

  if (
    ApiData?.cancelInfo === undefined ||
    ApiData?.cancelInfo === null
  ) {
  } else {
    ApiData.cancelInfo.cancelReason = reason;
    // apiSchemaData.closedInfo.cancelReason = reason;
  }

  const onSubmit=()=>{
    // let cancellingItemsAmount=0
    // tableItemData?.map((item:any)=>{
    //   if(item.status==='cancel_requested'){
    //       cancellingItemsAmount=cancellingItemsAmount+item.totalAfterDiscount
    //   }
    // })
    // if(cancellingItemsAmount+ApiData?.totalPaidAmount==ApiData?.totalAfterDiscount){
      if(ApiData?.refundableAmount>0){
        // cancelPackage()
        alert('going to progress')
      }else{
        closeOrder()
    }
  }



  return (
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
              <Dialog.Panel className="relative bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 max-w-full sm:p-6">
                <div>
                  <div className="mt-3 text-center sm:mt-5">
                    <Dialog.Title
                      as="h3"
                      className="text-lg leading-6 font-medium text-gray-900"
                    >
                      <div>
                      <div className="w-full">
        <textarea
          maxLength={200}
          cols={50}
          rows={2}
          value={reason}
          placeholder="Enter reason for cancellation..."
          onChange={(e) => reasonHandler(e)}
          className="rounded-md w-full"
        />
      </div>
                        {/* {ApiData?.status === MedexOrderStatus.PENDING ||
                        ApiData?.status === MedexOrderStatus?.CLOSED ? (
                          <Message
                            apiSchemaData={ApiData}
                            setApiSchemaData={setApiSchemaData}
                            // creditAt={creditAt}
                            // setCreditAt={setCreditAt}
                            reason={reason}
                            setReason={setReason}
                            // blobUrl={blobUrl}
                            // setBlobUrl={setBlobUrl}
                            // refundDetailsBank={refundDetailsBank}
                            // setRefundDetailsBank={setRefundDetailsBank}
                            // refundDetailsUpi={refundDetailsUpi}
                            // setRefundDetailsUpi={setRefundDetailsUpi}
                            // refundMode={refundMode}
                            // setRefundMode={setRefundMode}
                          />
                        ) : null} */}
                      </div>
                    </Dialog.Title>
                  </div>
                </div>
                <div className="flex justify-center">
                  <button
                    type="button"
                    className={
                      reason === undefined || reason === null || reason === ""
                        ? "inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-gray-400"
                        : "inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    }
                    onClick={cancelPackage}
                  >
                    Submit 
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
};
export default CancelRemarksDialogBox;
