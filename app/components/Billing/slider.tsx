/* This example requires Tailwind CSS v2.0+ */
import { Fragment, useEffect, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { XIcon } from "@heroicons/react/outline";
import ViewRateCardItems from "./ViewRateCardItems";
import { MedexOrderType } from "../../models/MedexOrder";
import ViewCustomItems from "./viewCustomItems";

export default function Slider({
  show,
  setShow,
  tableItemData,
  retailRateCard,
  apiData,
}: any) {
  const close = () => {
    setShow(false);
  };
  const [sortingData, setSortingData] = useState(retailRateCard);
  console.log(sortingData, "", "sortBlogPostsByDate");
  const onChangeSortingDataHandler = async (e: any) => {
    if (e.target.value === "A") {
      const sortDataByAscendingOrder = retailRateCard.sort(function (
        a: any,
        b: any
      ) {
        return a.itemInfo.itemName.localeCompare(b.itemInfo.itemName); //using String.prototype.localCompare()
      });
      setSortingData([...sortDataByAscendingOrder]);
    }
    if (e.target.value === "Z" || e.target.value === "") {
      const sortDataByDescendingOrder = retailRateCard.sort(function (
        a: any,
        b: any
      ) {
        return b.itemInfo.itemName.localeCompare(a.itemInfo.itemName); //using String.prototype.localCompare()
      });
      setSortingData([...sortDataByDescendingOrder]);
    }
  };

  console.log(tableItemData, `tableItemData slider`);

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
                    <div className="px-1 sm:px-6">
                      <div className="flex items-start justify-between">
                        <Dialog.Title className="text-lg font-medium text-gray-900">
                          {tableItemData?.[0]?.itemName}
                          {apiData?.orderType !==
                            MedexOrderType.CORPORATE_AGREEMENT && (
                            <div className="px-6 py-4  text-left whitespace-nowrap text-sm text-gray-500">
                              Sort By
                              <select
                                name="sortBy"
                                id="sortBy"
                                onChange={(e) => onChangeSortingDataHandler(e)}
                                className="sm:col-span-1 ml-2 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                              >
                                <option value="">-- Sort By --</option>
                                <option value="A">A-Z Ascending Order</option>
                                <option value="Z">Z-A Descending Order</option>
                              </select>
                            </div>
                          )}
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
                    <div className="relative mt-6 flex-1 px-4 sm:px-6">
                      {/* Replace with your content */}
                      {/* <ViewRateCardItems
                        tableItemData={tableItemData}
                        retailRateCard={sortingData?.length === 0 ? retailRateCard : sortingData}
                        apiData={apiData}
                      /> */}

                      {MedexOrderType.CUSTOM === apiData?.orderType ? (
                        <ViewCustomItems />
                      ) : null}
                      {MedexOrderType.RETAIL === apiData?.orderType ? (
                        <ViewRateCardItems
                          tableItemData={tableItemData}
                          retailRateCard={
                            sortingData?.length === 0
                              ? retailRateCard
                              : sortingData
                          }
                          apiData={apiData}
                        />
                      ) : null}
                      {MedexOrderType.CORPORATE_AGREEMENT === apiData?.orderType ? (
                        <ViewRateCardItems
                          tableItemData={tableItemData}
                          retailRateCard={
                            sortingData?.length === 0
                              ? retailRateCard
                              : sortingData
                          }
                          apiData={apiData}
                        />
                      ) : null}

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
