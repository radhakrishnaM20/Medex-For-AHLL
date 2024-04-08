import { Fragment, useRef, useState } from "react";
import Router from "next/router";
import { Dialog, Transition } from "@headlessui/react";
import PatientInfo from "./patientInfo";
import { dateNewr, dateNew, dateNewc } from "../Billing/ReUsableFunctions";

export default function BookAppointmentPopup({
  open,
  setOpen,
  bookAppointmentData,
  viewIndex,
  convertToOrder,
}: any) {
  // let orderId: any = router.query.orderId;
  const exchangeToken = localStorage.getItem("exchangeToken");
  const [isBrowser, setIsBrowser] = useState(false);
  const cancelButtonRef = useRef(null);
  console.log(`bookAppointmentData`, bookAppointmentData)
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
                <div className="p-4 bg-surface  text-lg font-bold text-gray-700 border rounded-lg">
                  Patient Details
                </div>
                <div>
                  <PatientInfo patientDetails={bookAppointmentData} />
                </div>
                <div className="">
                  <div className="py-6">
                    <div className="p-4 mb-5 bg-surface  text-lg font-bold text-gray-700 border rounded-lg">
                      Appointment Details
                    </div>
                    <div className="grid grid-cols-4 gap-1 bg-white border rounded-lg px-4 py-4">
                      <div className="text-start text-sm font-medium text-gray-500">
                        Appointment Date:-
                      </div>
                      <div className="text-start text-sm text-gray-900">
                        {bookAppointmentData?.appointmentDate ? new Date(bookAppointmentData.appointmentDate).toLocaleDateString('en-US') : "--"}
                      </div>
                      <div className="text-start text-sm font-medium text-gray-500">
                        Appointnment  Slot:-
                      </div>
                      <div className="text-start text-sm text-gray-900 underline inline-flex">
                        {
                          bookAppointmentData?.appointmentSlot ? bookAppointmentData?.appointmentSlot : "--"
                        }
                      </div>
                    </div>
                  </div>
                </div>
                <div className="">
                  <div className="py-6">
                    <div className="p-4 mb-5 bg-surface  text-lg font-bold text-gray-700 border rounded-lg">
                      Doctor Details
                    </div>
                    <div className="grid grid-cols-4 gap-4 bg-white border rounded-lg px-4 py-4">
                      <div className="text-start text-sm font-medium text-gray-500">Doctor Name:</div>
                      <div className="text-start text-sm text-gray-900">
                        {bookAppointmentData?.doctorInfo?.doctorName  ? bookAppointmentData?.doctorInfo?.doctorName : "--"}
                      </div>
                      <div className="text-start text-sm font-medium text-gray-500">Doctor Speciality Name:- </div>
                      <div className="text-start text-sm text-gray-900 underline inline-flex">
                      {bookAppointmentData?.doctorInfo?.specialityInfo?.specialityName  ? bookAppointmentData?.doctorInfo?.specialityInfo?.specialityName : "--"}
                      </div>
                      </div>
                    {bookAppointmentData?.appointmentStatus === "Booked" ?
                      <button
                        onClick={() => convertToOrder(bookAppointmentData, bookAppointmentData?.customerInfo, bookAppointmentData?.bookAppointmentId)}
                        className="cursor:alias bg-trasnparent mt-2 hover:bg-primary-300 text-primary-500 hover:text-white font-normal font-sarif py-2 px-4 border border-primary-400 rounded w-18"
                      >
                        Create Order
                      </button>

                      : null}
                    {console.log(bookAppointmentData?.capAppointmentId, "bookAppointmentData")}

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
