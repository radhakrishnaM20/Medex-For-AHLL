import React from "react";
import { Fragment, useEffect, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { XIcon } from "@heroicons/react/outline";
import { MedexOrderStatus } from "../../models/MedexOrder";
import { Printer } from "heroicons-react";
import router, { useRouter } from "next/router";
function RetailPackageSlider({
  show,
  setShow,
  inclusions,
  tableItemData,
  setTableItemData,
  ApiData,
}: any) {
  const close = () => {
    setShow(false);
  };

  const { orderId, authToken }: any = useRouter().query;

  console.log(inclusions, "inclustion in retails package slider");

  const addHomeCollectionForIdDose = (item: any, e: any) => {
    console.log(
      tableItemData,
      inclusions,
      item,
      e,
      "data after selecting checkBox"
    );

    let tempInclusions: any = [...inclusions.inclusions];
    tempInclusions?.map((tempItems: any) => {
      if (tempItems?.itemId === item?.itemId) {
        if (e) {
          tempItems.collectSampleFromHome = true;
        } else if (!e) {
          tempItems.collectSampleFromHome = false;
        }
      }
    });

    let tempTableItemData = [...tableItemData];

    tempTableItemData?.map((tableItem: any) => {
      if (tableItem?.itemid == inclusions?.itemId) {
        tableItem.inclusions = tempInclusions;
      }
    });

    console.log(tempInclusions, "data in checkbox function");

    setTableItemData(tempTableItemData);
  };

  const RetailpackagePrintFun = () => {
    window.open(`/print/retailPrintPackage?orderId=${orderId}&itemName=${inclusions?.itemName}`),
      router.replace({
        query: `orderId=${orderId}`,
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
                <Dialog.Panel className="pointer-events-auto w-screen max-w-4xl ">
                  <div className="flex h-full flex-col w-full overflow-y-scroll bg-white py-4  shadow-xl">
                    <div className="bg-surface rounded-lg py-6 px-4 sm:px-6">
                      <div className="flex items-center justify-between">
                        <div className="ml-3 flex h-7 items-center justify-between w-full">
                          <div className="flex  items-center ">
                            <Dialog.Title className="text-lg font-medium text-gray-900 uppercase">
                              {inclusions?.itemName}
                            </Dialog.Title>
                            {console.log(inclusions, "inclusionsinclusions")}
                            <div className="mx-4">
                              {ApiData?.status !== MedexOrderStatus.NEW && inclusions?.status !== "cancelled" ?
                                <Printer size={36} className="cursor-pointer"
                                  onClick={() => RetailpackagePrintFun()}
                                  type="submit"
                                ></Printer>
                                : null
                              }
                            </div>
                          </div>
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
                                {inclusions?.inclusions?.map(
                                  (item: any, idx: any) => {
                                    return (
                                      <tr key={idx}>
                                        {console.log(item, "getting item")}
                                        <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                          {item?.group?.groupName
                                            ? item?.group?.groupName
                                            : item?.itemInfo?.group?.groupName}
                                        </td>
                                        <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                          {item?.subGroup?.subGroupName
                                            ? item?.subGroup?.subGroupName
                                            : item?.itemInfo?.subGroup?.subGroupName                                          }
                                        </td>
                                        <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                          {item?.serviceType ? item?.serviceType : item?.itemInfo?.serviceType}
                                        </td>
                                        <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                          {item?.itemName
                                            ? item?.itemName
                                            : item?.itemInfo?.itemName}
                                        </td>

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
                                        )}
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

export default RetailPackageSlider;
