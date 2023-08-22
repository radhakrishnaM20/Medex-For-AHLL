
import { Fragment, useEffect, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import ViewTransactions from "./ViewTransactions";

export default function Slider({
  show,
  setShow,
  depositId,
  creditNoteAPIData,
  inclusions,
}: any) {
  const close = () => {
    setShow(false);
  };





  return (
    <Transition.Root
      show={show}
      as={Fragment}
      leave="transition ease-in duration-100"
      leaveFrom="opacity-100"
      leaveTo="opacity-0"
    >
      <Dialog
        as="div"
        className="relative z-10"
        onClose={() => {
          close();
        }}
      >
        <div className="fixed inset-0" />

        <div className="fixed inset-0 overflow-hidden max-w-full">
          <div className="absolute inset-0 overflow-hidden max-w-full">
            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
              <Transition.Child
                as={Fragment}
                enter="transform transition ease-in-out duration-500 sm:duration-700"
                enterFrom="translate-x-full"
                enterTo="translate-x-0"
                leave="transform transition ease-in-out duration-500 sm:duration-700"
                leaveFrom="translate-x-0"
                leaveTo="translate-x-full"
              >
                <Dialog.Panel className="pointer-events-auto w-screen max-w-3xl">
                  <div className="flex h-full flex-col w-full overflow-y-scroll bg-white shadow-xl">
                    <div className="">
                     {
                      !creditNoteAPIData?.patientDepositId  ?
                      <div className="bg-surface py-4 px-4 sm:px-6">
                      <div className="flex items-center justify-between">
                        <Dialog.Title className="text-lg font-medium text-gray-700">Payment Transactions</Dialog.Title>
                        <div className="ml-3 flex h-7 items-center -mt-4">
                          <button
                            type="button"
                            className="btn-close box-content mr-4 w-4 h-4 text-black border-none rounded-none opacity-50 focus:shadow-none focus:outline-none focus:opacity-100 hover:text-black hover:opacity-75 hover:no-underline"
                            onClick={() => close()}
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-7 w-6"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M6 18L18 6M6 6l12 12"
                              />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>: null
                     }
                    </div>
                    <div className="relative mt-6 -mr-10 sm:px-4">
                      {/* Replace with your content */}
                      {/* <ViewRateCardItems
                        tableItemData={tableItemData}
                        retailRateCard={sortingData?.length === 0 ? retailRateCard : sortingData}
                        apiData={apiData}
                      /> */}

                      <ViewTransactions depositId={depositId} creditNoteAPIData={creditNoteAPIData} show={show} setShow={setShow} />

                      {/* /End replace */}
                    </div>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
}

function isFloat(num: number) {
  return typeof num === "number" && !Number.isInteger(num)
}