import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useState } from "react";
import { useRouter } from "next/router";

const PatientDepositDialog = ({
  openDialogBox,
  setOpenDialogBox,
  reason,
  setReason,
  patientDepositData,
  setPatientDepositData,
  refundHandler,
  refundAmount,
  setRefundAmount, 
  refundAmountHandler
}: any) => {
  const router = useRouter();

  const disableModule = () => {
    setOpenDialogBox(false);
  };

  const reasonHandler = (e: any) => {
    console.log("check refund reason1111", e.target.value);
    setReason(e.target.value)
  };

  return (
    <Transition.Root show={openDialogBox} as={Fragment}>
      <Dialog as="div" className="relative z-10" onClose={setOpenDialogBox}>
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
                        <div className="pb-2 mb-1">
                            <label>Enter Refund Amount</label>
                            <input
                            type="number"
                            name="amount"
                            value={refundAmount}
                            id="amount"
                            min="0"
                            max={patientDepositData?.data?.singlePatientDepositData?.totalBalance}
                            maxLength={8}
                            onChange={(e) => refundAmountHandler(e)}
                            className="shadow-sm mr-3 focus:ring-indigo-500 focus:border-indigo-500 block w-[14rem] sm:text-sm border-gray-300 rounded-md"
                            placeholder="Refund Amount"
                          /></div>
                        <div className="w-full">
                          <textarea
                            maxLength={200}
                            cols={50}
                            rows={2}
                            value={reason}
                            placeholder="Enter reason for refund..."
                            onChange={(e: any) => reasonHandler(e)}
                            className="rounded-md w-full"
                          />
                        </div>
                      </div>
                    </Dialog.Title>
                  </div>
                </div>
                <div className="flex justify-center">
                  <button
                    type="button"
                    className={
                      reason === undefined || reason === null || reason === ""
                        ? "inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-primary-400"
                        : "inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                    }
                    onClick={() => refundHandler()}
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
export default PatientDepositDialog;

// export default PatientDepositDialog
