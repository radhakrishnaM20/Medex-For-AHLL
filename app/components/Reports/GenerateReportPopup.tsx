import { Fragment, useRef } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { dateNewr, dateNew, dateNewc } from "../Billing/ReUsableFunctions";
import Loader from "../Billing/Loader";

export default function GenerateReportPopup({
  openPopup,
  setOpenPopup,
  loading,
  selectedFields,
  reportsData,
}: any) {
  const cancelButtonRef = useRef(null);
  // Function to handle downloading Excel sheet
  const handleDownloadExcel = () => {
    // Logic for downloading Excel sheet
    // You can use libraries like 'exceljs' to generate Excel sheets
    // Example: 
    // 1. Generate Excel sheet from 'reportsData'
    // 2. Provide option for the user to download it
  };
  return (
    <Transition.Root show={openPopup} as={Fragment}>
      <Dialog
        as="div"
        className="fixed inset-0 z-10 overflow-y-auto"
        initialFocus={cancelButtonRef}
        onClose={setOpenPopup}
      >
        <Dialog.Overlay className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />

        <div className="flex min-h-screen items-center justify-center">
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0 translate-y-4 md:translate-y-0 md:scale-95"
            enterTo="opacity-100 translate-y-0 md:scale-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100 translate-y-0 md:scale-100"
            leaveTo="opacity-0 translate-y-4 md:translate-y-0 md:scale-95"
          >
            <Dialog.Panel className="relative transform overflow-hidden rounded-lg bg-white px-9 pt-5 pb-4 text-left shadow-xl transition-all w-3/4 h-2/4">
              <div className="mt-18 flow-root h-96 overflow-y-auto">
                <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
                  <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
                    {
                      loading ?
                        <Loader /> :
                        <>
                          <button
                            className="bg-blue-500 text-white px-4 py-2 rounded-md mt-4 hover:bg-blue-600"
                            onClick={handleDownloadExcel}
                          >
                            Download Excel
                          </button>
                          <table className="min-w-full divide-y divide-gray-300 border">
                            <thead>
                              <tr>
                                {selectedFields?.map((field: any, index: any) => (
                                  <th key={index} scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-3">
                                    {field}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="bg-white">
                              {reportsData.length > 0 ?
                                reportsData?.map((report: any, rowIndex: any) => (
                                  <tr key={rowIndex} className={`${rowIndex % 2 === 0 ? 'even:bg-gray-50' : 'border'}`}>
                                    {selectedFields?.map((field: any, colIndex: any) => (
                                      <td key={colIndex} className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-3">
                                        {report[field]}
                                      </td>
                                    ))}
                                  </tr>
                                )) :
                                null
                              }
                            </tbody>
                          </table>
                        </>

                    }
                    <div>
                      <button
                        className="absolute top-2 right-2 bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300"
                        onClick={handleDownloadExcel}
                      >
                        Download Excel
                      </button>
                      <button
                        ref={cancelButtonRef}
                        className="absolute top-2 ml-10 right-2 bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300"
                        onClick={() => setOpenPopup(false)}
                      >
                        Close
                      </button>
                    </div>

                  </div>
                </div>
              </div>
            </Dialog.Panel>
          </Transition.Child>
        </div>
      </Dialog>
    </Transition.Root>
  );
}
