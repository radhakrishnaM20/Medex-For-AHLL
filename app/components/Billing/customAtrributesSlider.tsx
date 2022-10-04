/* This example requires Tailwind CSS v2.0+ */
import { Fragment, useEffect, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { XIcon } from "@heroicons/react/outline";
import ViewRateCardItems from "./ViewRateCardItems";
import ViewCustomItems from "./viewCustomItems";
import ViewCoorporatePackageItems from "./ViewCoorporatePackageItems";

export default function Slider({ show, setShow, customAttributes }: any) {
  console.log("Slider", customAttributes);
  

  for (let key of Object?.keys(customAttributes?.customAttributes)) {
    console.log(`${key}: ${customAttributes?.customAttributes[key]}`, "jjjj");
  }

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
          setShow(false);
        }}
      >
        <div className="fixed inset-0" />

        <div className="fixed inset-0 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden">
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
                <Dialog.Panel className="pointer-events-auto w-screen max-w-2xl">
                  <div className="flex h-full flex-col w-full overflow-y-scroll bg-white py-4  shadow-xl">
                    <div className="overflow-hidden bg-white shadow sm:rounded-lg">
                      <div className="px-4 py-5 sm:px-6">
                        <h3 className="text-lg font-medium leading-6 text-gray-900">
                          Custom Attributes
                        </h3>
                      </div>

                      {/* {!customAttributes ? (
                        <div>
                          <h6 className="text-lg font-medium leading-6 text-gray-900">
                            No custom attributes found!!
                          </h6>
                        </div>

                      ) : ( */}

                        <div className="border-t border-gray-200">
                          
                          {Object?.keys(customAttributes?.customAttributes).map(
                            (key: any) => (
                              <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">
                                  {key}
                                </dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
                                  {customAttributes?.customAttributes[key]}
                                </dd>
                              </div>
                            )
                          )}
                        </div>

                      {/* )} */}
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
