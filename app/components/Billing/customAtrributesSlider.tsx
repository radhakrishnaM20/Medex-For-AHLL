/* This example requires Tailwind CSS v2.0+ */
import { Fragment, useEffect, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { XIcon } from "@heroicons/react/outline";
import { Printer } from "heroicons-react";
import router, { useRouter } from "next/router";

export default function Slider({ show, setShow, customAttributes, inclusions }: any) {
  console.log("Slider", customAttributes);

  const { orderId, authToken }: any = useRouter().query;

  

  for (let key of Object?.keys(customAttributes?.customAttributes)) {
    console.log(`${key}: ${customAttributes?.customAttributes[key]}`, "jjjj");
  }

  const close = () => {
    setShow(false);
  };

  const CustomPackagePrintFun = () => {
    router.push({
      pathname: "/print/customPrintPackage",
      query: { orderId: orderId }
    });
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
                <Dialog.Panel className="pointer-events-auto w-screen max-w-4xl">
                  <div className="flex h-full flex-col w-full overflow-y-scroll bg-white py-4  shadow-xl">
                    <div className="bg-[#d5dfd5] rounded-lg py-6 px-4 sm:px-6">
                    <div className="bg-[#d5dfd5] rounded-lg py-6 px-4 sm:px-6">
                      <div className="flex items-center justify-between">
                        <div className="ml-3 flex h-7 items-center">
                          <Dialog.Title className="text-lg font-medium text-gray-900 uppercase">
                            {inclusions?.itemName}
                            {inclusions ? (
                              <div className="ml-2 h-10 inline-flex justify-center rounded-md border border-transparent  py-2 px-4 text-sm font-medium text-onSecondary shadow-sm hover:bg-secondary-300 focus:outline-none hover:outline focus:ring-2 focus:ring-secondary-500 focus:ring-offset-2">
                                <Printer
                                  onClick={() => CustomPackagePrintFun()}
                                  type="submit"
                                ></Printer>
                              </div>
                            ) : null}
                          </Dialog.Title>

                          {/* {title ? title : inclusions?.itemName} */}
                          <button
                            type="button"
                            className="ml-4 rounded-md bg-onPrimary text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                            onClick={() => close()}
                          >
                            <span className="sr-only">Close panel</span>
                            <XIcon className="h-6 w-6" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>

                      {/* {!customAttributes ? (
                        <div>
                          <h6 className="text-lg font-medium leading-6 text-gray-900">
                            No custom attributes found!!
                          </h6>
                        </div>

                      ) : ( */}

                        {/* <div className="border-t border-gray-200">
                          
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
                        </div> */}

                    <div className="relative mt-6 flex-1 px-4 sm:px-6">
                      <div>
                        <div>
                          <div className="w-52">
                            <table className="w-full divide-y  divide-gray-200">
                              <thead className="bg-gray-50">
                                <tr>
                                  <th
                                    scope="col"
                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider flex"
                                  >
                                    Service Group
                                  </th>
                                  <th
                                    scope="col"
                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                  >
                                    Service Sub-Group Name
                                  </th>
                                  <th
                                    scope="col"
                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                  >
                                    Service Type
                                  </th>
                                  <th
                                    scope="col"
                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                  >
                                    Item Name
                                  </th>
                                  <th
                                    scope="col"
                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                  >
                                    Home Collection
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="bg-white divide-y  divide-gray-200">
                                {customAttributes?.inclusions?.map(
                                  (item: any, idx: any) => {
                                    return (
                                      <tr key={idx}>
                                        {console.log(item, "getting item")}
                                        <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                          {item?.group?.groupName
                                            ? item?.group?.groupName
                                            : item?.skuGroup?.skuGroupName}
                                        </td>
                                        <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                          {item?.subGroup?.subGroupName
                                            ? item?.subGroup?.subGroupName
                                            : item?.skuSubGroup
                                                ?.skuSubGroupName}
                                        </td>
                                        <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                          {item?.serviceType}
                                        </td>
                                        <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                          {item?.itemName
                                            ? item?.itemName
                                            : item?.skuName}
                                        </td>
{/* 
                                        {item?.isHomeCollectionApplicable ? (
                                          <td className=" py-4 whitespace-nowrap text-left text-sm text-gray-500">
                                            <input
                                              type="checkbox"
                                              onChange={(e) =>
                                                addHomeCollectionForIdDose(
                                                  item,
                                                  e.target.checked
                                                )
                                              }
                                              disabled={
                                                !item?.isHomeCollectionApplicable ||
                                                !(
                                                  ApiData.status ==
                                                    MedexOrderStatus.OPEN ||
                                                  ApiData.status ==
                                                    MedexOrderStatus.NEW
                                                )
                                              }
                                              className="w-4 h-4 text-blue-600 ml-4 rounded border-gray-300 focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                            />
                                          </td>
                                        ) : (
                                          <td className="pl-4  text-left">
                                            --
                                          </td>
                                        )} */}
                                      </tr>
                                    );
                                  }
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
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
