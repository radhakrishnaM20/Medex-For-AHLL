//@ts-nocheck
/* This example requires Tailwind CSS v2.0+ */
import { Fragment, useEffect, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { XIcon } from "@heroicons/react/outline";

export default function TrackApprovalsSlider({
  show,
  setShow,
}: any) {

  const close = () => {
    setShow(false);
  };
 
  useEffect(() => {
  }, []);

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

        <div className="fixed inset-0 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden">
            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-fullrounded-lg pl-10">
              <Transition.Child
                as={Fragment}
                enter="transform transition ease-in-out duration-500 sm:duration-700"
                enterFrom="translate-x-full"
                enterTo="translate-x-0"
                leave="transform transition ease-in-out duration-500 sm:duration-700"
                leaveFrom="translate-x-0"
                leaveTo="translate-x-full"
              >
                <Dialog.Panel className="pointer-events-auto w-screen max-w-2xl ">
                  <div className="flex h-full flex-col w-full overflow-y-scroll bg-white py-4  shadow-xl">
                    <div className="bg-surface rounded-lg py-6 px-4 sm:px-6">
                      <div className="flex items-center justify-between">
                        <Dialog.Title className="text-lg font-medium text-gray-900 uppercase">
                          <h3 className="text-lg leading-6 font-medium text-gray-900">Approvals Tracker</h3>
                        </Dialog.Title>
                        <div className="ml-3 flex h-7 items-center">
                          <button
                            type="button"
                            className="rounded-md bg-white text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                            onClick={() => close()}
                          >
                            <span className="sr-only">Close panel</span>
                            <XIcon className="h-6 w-6" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="w-full">
                            <table className="w-full divide-y  divide-gray-200">
                              <thead className="bg-gray-50">
                                <tr>
                                  <th
                                    scope="col"
                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider flex"
                                  >
                                    Level
                                  </th>
                                  <th
                                    scope="col"
                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                  >
                                    Approver Name
                                  </th>
                                  <th
                                    scope="col"
                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                  >
                                    Role
                                  </th>
                                  <th
                                    scope="col"
                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                  >
                                    Status
                                  </th>
                                  <th
                                    scope="col"
                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                  >
                                    Acted On
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="bg-white divide-y  divide-gray-200">
                                
                                    <tr 
                                    // key={idx}
                                    >
                                      
                                      <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                        1
                                      </td>
                                      <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                        Mr. John Doe
                                      </td>
                                      <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                      Facility Manager
                                      </td>
                                      <td
                                      className="px-2 py-4 whitespace-nowrap text-md text-red-500"
                            //   className={
                                
                            //     contest?.status === LineItemStatus.CANCELLED
                            //       ? "px-2 py-4 whitespace-nowrap text-md text-red-500"
                            //       : contest?.status === LineItemStatus.CREATED
                            //       ? "px-2 py-4 whitespace-nowrap text-md text-green-600"
                            //       : contest?.status === LineItemStatus.FULFILLED
                            //       ? "px-2 py-4 whitespace-nowrap text-md text-blue-600"
                            //       : "px-2 py-4 whitespace-nowrap text-md text-gray-500"
                            //   }
                              
                            >
                              {/* {contest?.status} */}
                              pending
                            </td>
                          {/* ) : (
                            "--"
                          )} */}

                                     
                                        <td className=" py-4 whitespace-nowrap text-left text-sm text-gray-500">
                                          date
                                        </td>
                                      
                                    </tr>
                                
                              </tbody>
                            </table>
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
