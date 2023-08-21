//@ts-nocheck
/* This example requires Tailwind CSS v2.0+ */
import { Fragment, useEffect, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { XIcon } from "@heroicons/react/outline";
import ViewRateCardItems from "./ViewRateCardItems";
import ViewCustomItems from "./viewCustomItems";
import ViewCoorporatePackageItems from "./ViewCoorporatePackageItems";
import { Sku_Type } from "../../models/MedexSku";
import router, { useRouter } from "next/router";
import skuservice from "../../services/sku.service";
import PrintPackage from "../Print/PrintPackage";
import { Printer } from "heroicons-react";
import { MedexOrderStatus } from "../../models/MedexOrder";

export default function Slider({
  show,
  setShow,
  title,
  searchItemFrom,
  inclusions,
  apiData,
  retailRateCard,
  mappedItems,
}: any) {
  const close = () => {
    setShow(false);
  };
  const [sortingData, setSortingData] = useState(retailRateCard);
  const [filteredSku, setFilteredSku] = useState([]);
  const [loading, setLoading] = useState(true);
  const { orderId, authToken }: any = useRouter().query;
  const exchangeToken = localStorage.getItem("exchangeToken");
  const [itemId, setItemId] = useState();

  const onChangeSortingDataHandler = async (e: any) => {
    if (searchItemFrom == "sku") {
      return filterFunction(e);
    }
    if (e.target.value === "A") {
      const sortDataByAscendingOrder = retailRateCard.sort(function (
        a: any,
        b: any
      ) {
        return a.sku.skuName.localeCompare(b.sku.skuName); //using String.prototype.localCompare()
      });
      setSortingData([...sortDataByAscendingOrder]);
    }
    if (e.target.value === "Z" || e.target.value === "") {
      const sortDataByDescendingOrder = retailRateCard.sort(function (
        a: any,
        b: any
      ) {
        return b.sku.skuName.localeCompare(a.sku.skuName); //using String.prototype.localCompare()
      });
      setSortingData([...sortDataByDescendingOrder]);
    }
  };

  const skuList = async () => {
    const skuData = await skuservice.getSkudata();
    skuData?.data?.sku.filter((items: any) => {
      if (items.skuType === Sku_Type.ITEM) filteredSku.push(items);
    });
    setFilteredSku([...filteredSku]);
    setSortingData([...filteredSku]);
    setLoading(false);
  };

  const filterFunction = (e: any) => {
    if (e.target.value === "A") {
      const sortedData = filteredSku.sort(function (a: any, b: any) {
        return a.skuName.localeCompare(b.skuName);
      });
      setSortingData([...sortedData]);
    }
    if (e.target.value === "Z" || e.target.value === "") {
      const sortedData = filteredSku.sort(function (a: any, b: any) {
        return b.skuName.localeCompare(a.skuName);
      });
      setSortingData([...sortedData]);
    }
  };

  useEffect(() => {
    if (searchItemFrom == "sku") {
      skuList();
    }
  }, [searchItemFrom]);

  const packagePrintFun = () => {
    window.open(`/print/printPackage?orderId=${orderId}&itemName=${title ? title : inclusions?.itemName}`),
          router.replace({
            query: `orderId=${orderId}` ,
         });
  };

  return (
    <>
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
                  <Dialog.Panel className="pointer-events-auto w-screen max-w-2xl">
                    <div className="flex h-full flex-col w-full overflow-y-scroll bg-white shadow-xl">
                      <div className="bg-surface py-4 px-4 sm:px-6">
                        <div className="flex items-center justify-between">
                          {console.log(inclusions, "inclusionsinclusions")}
                          <Dialog.Title className="text-lg font-medium text-gray-900 uppercase">
                            {title ? title : inclusions?.itemName}
                            {inclusions? (
                              <div className="ml-2 h-10 inline-flex justify-center rounded-md border border-transparent  py-2 px-4 text-sm font-medium text-onSecondary shadow-sm hover:bg-secondary-300 focus:outline-none hover:outline focus:ring-2 focus:ring-secondary-500 focus:ring-offset-2">
                                {apiData?.status !== MedexOrderStatus.NEW && inclusions?.status !== "cancelled" ? 
                                <Printer
                                  onClick={() => packagePrintFun()}
                                  type="submit"
                                ></Printer> : null}
                              </div>
                            ) : null}
                            {inclusions ? (
                              ""
                            ) : (
                              <div className="px-6 py-2 text-left whitespace-nowrap text-sm text-black">
                                Sort By
                                <select
                                  name="sortBy"
                                  id="sortBy"
                                  onChange={(e) =>
                                    onChangeSortingDataHandler(e)
                                  }
                                  className="sm:col-span-1 ml-2 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500  shadow-sm sm:max-w-xs sm:text-sm text-black border-gray-300 rounded-md"
                                >
                                  <option value="">-- Sort By --</option>
                                  <option value="A">A-Z Ascending Order</option>
                                  <option value="Z">
                                    Z-A Descending Order
                                  </option>
                                </select>
                              </div>
                            )}
                          </Dialog.Title>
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
                      </div>
                      <div className="relative flex-1">
                        {/* Replace with your content */}
                        {/* <ViewRateCardItems
                        tableItemData={tableItemData}
                        retailRateCard={sortingData?.length === 0 ? retailRateCard : sortingData}
                        apiData={apiData}
                      /> */}
                        {searchItemFrom == "ratecard" ? (
                          <ViewRateCardItems
                            retailRateCard={
                              sortingData?.length === 0
                                ? retailRateCard
                                : sortingData
                            }
                          />
                        ) : null}
                        {searchItemFrom == "sku" ? (
                          <ViewCustomItems
                            filteredSku={sortingData}
                            loading={loading}
                            setLoading={setLoading}
                          />
                        ) : null}

                        {inclusions ? (
                          <ViewCoorporatePackageItems
                            inclusions={inclusions?.inclusions}
                          />
                        ) : null}
                      </div>
                    </div>
                  </Dialog.Panel>
                </Transition.Child>
              </div>
            </div>
          </div>
        </Dialog>
      </Transition.Root>
      {/* <PrintPackage
    inclusions={inclusions}
    /> */}
    </>
  );
}
