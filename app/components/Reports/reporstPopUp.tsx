import { Fragment, useRef, useState } from "react";
import Router from "next/router";
import { Dialog, Transition } from "@headlessui/react";

import { dateNewr, dateNew, dateNewc } from "../Billing/ReUsableFunctions";
import Loader from "../Billing/Loader";
interface ReportsPopUpProps {
    open: boolean;
    setOpen: (open: boolean) => void;
    loading: boolean;
    // reportsData: Report[]; // Array of report objects
    selectedFields: string[]; // Array of strings representing keys of the report object
    viewIndex: number;
    convertToOrder: any; // Adjust the type as needed
  }
export default function ReportsPopUp({
  open,
  setOpen,
  loading,
  reportsData,
  selectedFields,
  viewIndex,
  convertToOrder,
}: any) {
  // let orderId: any = router.query.orderId;
  const cancelButtonRef = useRef(null);

  return (
    <Transition.Root show={open} as={Fragment}>
      <Dialog
        as="div"
        className="relative z-10"
        initialFocus={cancelButtonRef}
        onClose={setOpen}
      >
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

        <div className="fixed inset-0 z-10 overflow-y-auto">
          <div className="flex min-h-full items-end justify-center p-4 text-center md:items-center md:p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 md:translate-y-0 md:scale-95"
              enterTo="opacity-100 translate-y-0 md:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 md:scale-100"
              leaveTo="opacity-0 translate-y-4 md:translate-y-0 md:scale-95"
            >
              <Dialog.Panel className="relative transform overflow-hidden rounded-lg bg-white px-9 pt-5 pb-4 text-left shadow-xl transition-all w-8/12 h-3/4">
               {loading ?  <Loader /> : null }
                <div className="p-4 bg-surface  text-lg font-bold text-gray-700 border rounded-lg">
                  Cap Appointment Details:-
                </div>
                <div>
                </div>
                <div className="">
                  <div className="py-6">
                    <div className="grid grid-cols-4 gap-1 bg-white border rounded-lg px-4 py-4">
                      <div className="text-start text-sm font-medium text-gray-500">
                        Prefered Time:
                      </div>
                      <div className="text-start text-sm text-gray-900">

                      </div>
                      <div className="text-start text-sm font-medium text-gray-500">
                        Employer Info:
                      </div>
                      <div className="text-start text-sm text-gray-900 underline inline-flex">
                        
                      </div>
                      <div className="text-start text-sm font-medium text-gray-500">
                        Agreement Info:
                      </div>
                      <div className="text-start w-screen text-sm text-gray-900">
                        
                      </div>
                    </div>
                  </div>
                </div>
                <div className="">
                  <div className="py-6">
                    <div className="grid  gap-2 bg-white border rounded-lg px-4 py-4">
                      <table className=" min-w-full divide-y divide-gray-300">
                        <thead className="bg-gray-100">
                          <tr>
                            <th
                              scope="col"
                              className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
                            >
                              Package
                            </th>
                          </tr>
                        </thead>
                        <tbody className=" divide-y divide-gray-200 bg-onPrimary">
                          
                        </tbody>
                      </table>
                    </div>

                    <button

                      className="cursor:alias bg-trasnparent mt-2 hover:bg-primary-300 text-primary-500 hover:text-white font-normal font-sarif py-2 px-4 border border-primary-400 rounded w-18"
                    >
                      Create Order
                    </button>
                  


                    
                  </div>
                </div>
                
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
}
