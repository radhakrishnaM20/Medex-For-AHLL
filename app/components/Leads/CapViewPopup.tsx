import { Fragment, useRef, useState } from "react";
import Router from "next/router";
import { Dialog, Transition } from "@headlessui/react";
import PatientInfo from "./patientInfo";
import { dateNewr, dateNew, dateNewc } from "../Billing/ReUsableFunctions";
import ordersService from "../../services/orders.service";
import AlertMesseages from "../Billing/AlertMesseages";
import DailogBox from "../Billing/DailogBox";
import GoBackPopUp from "../GoBackUp";

export default function CapViewPopup({
  open,
  setOpen,
  capAppointmentData,
  viewIndex,
  convertToOrder,
}: any) {
  // let orderId: any = router.query.orderId;
  const exchangeToken = localStorage.getItem("exchangeToken");
  const [isBrowser, setIsBrowser] = useState(false);
  const [searchOrderId, setSearchOrderId] = useState<any>();
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [titleDataValue, setTitleDataValue] = useState("");
  const [tagBillNoVisible, setTagBillNoVisible] = useState(false);
  const [openAlert, setOpenAlert] = useState(false);

  const cancelButtonRef = useRef(null);
  console.log(`capAppointmentData`, capAppointmentData)

  const confirmAlertHandler = () => {
    setOpenAlert(true);
  }
  const handleSearchButtonClick = async () => {
    let updateCapApppoiuntmentData = await ordersService.updateOrderDetailsToCap(searchOrderId, capAppointmentData?.capAppointmentId)
    console.log(updateCapApppoiuntmentData, "updateCapApppoiuntmentData")
    setTitleDataValue(updateCapApppoiuntmentData?.data?.data)
    setAlertMessageStatus(true)

  }
  const TagBillNoHandler = async () => {
    setTagBillNoVisible(true);
  }
  const handleCancelClick = async () => {
    setTagBillNoVisible(false);
  }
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
                  Cap Appointment Details:-
                </div>
                <div>
                  <PatientInfo patientDetails={capAppointmentData} />
                </div>
                <div className="">
                  <div className="">
                    <div className="bg-white border rounded-lg px-4 py-4">
                      <div className="flex">
                        <div className="text-start text-sm font-medium text-gray-500 w-40">
                          Preferred Time:
                        </div>
                        <div className="text-start text-sm text-gray-900">
                          {dateNew(capAppointmentData?.preferedTime)}
                        </div>
                      </div>
                      <div className="flex mt-2">
                        <div className="text-start text-sm font-medium text-gray-500 w-40">
                          Employer Info:
                        </div>
                        <div className="text-start text-sm text-gray-900 underline inline-flex">
                          {capAppointmentData?.employerInfo?.employerName}{" "}
                          ({capAppointmentData?.employerInfo?.employeeId || "N/A"})
                        </div>
                      </div>
                      <div className="flex mt-2">
                        <div className="text-start text-sm font-medium text-gray-500 w-40">
                          Agreement Info:
                        </div>
                        <div className="text-start text-sm text-gray-900">
                          <div>{capAppointmentData?.agreementInfo?.agreementName}</div>
                          <div>
                            {capAppointmentData?.agreementInfo?.agreementDisplayId
                              ? `(${capAppointmentData?.agreementInfo?.agreementDisplayId})`
                              : "(N/A)"}
                          </div>
                        </div>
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
                          {capAppointmentData?.packages?.map(
                            (item: any, idx: any) => (
                              <tr key={idx}>
                                <td className="whitespace-nowrap divide-y divide-gray-200 text-left py-4 pl-4 pr-3 text-sm font-medium text-gray-700 sm:pl-6">
                                  <span className="font-bold text-md">
                                    {idx + 1}
                                  </span>
                                  ){item?.packageName} {<>{" ("}{item?.packageDisplayId ? item?.packageDisplayId : "N/A"}{") "}</>}
                                </td>
                              </tr>
                            )
                          )}
                        </tbody>
                      </table>
                    </div>
                    {/* {capAppointmentData?.status === "CREATED" ?
                      <>
                        <button
                          onClick={() => convertToOrder(capAppointmentData, capAppointmentData?.customerInfo, capAppointmentData?.capAppointmentId)}
                          className="cursor:alias bg-trasnparent mt-2 hover:bg-primary-300 text-primary-500 hover:text-white font-normal font-sarif py-2 px-4 border border-primary-400 rounded w-18"
                        >
                          Create Order
                        </button>
                        <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-4">
                          <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                            Filter By Customer
                          </label>
                          <input
                            placeholder="Appointment Id, Name, UHID, Phone No."
                            // value={patientName}
                            className="max-w-sm w-52 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                            // onChange={(e) => FilterOrderByCustomer(e)}
                            type="text"
                          />
                          <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">
                            <button
                              // onClick={clearFilter}
                              className="bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
                            >
                              Reset Filters
                            </button>
                          </div>
                        </div>
                      </> */}
                    {capAppointmentData?.status === "CREATED" ? (
                      <div className="flex items-center space-x-4">
                        <button
                          onClick={() => convertToOrder(capAppointmentData, capAppointmentData?.customerInfo, capAppointmentData?.capAppointmentId)}
                          className="mt-4 cursor-alias bg-transparent mt-2 hover:bg-primary-300 text-primary-500 hover:text-white font-normal font-serif py-2 px-4 border border-primary-400 rounded"
                        >
                          Create Order
                        </button>
                        {
                          tagBillNoVisible === false ? (
                            <button
                              onClick={() => TagBillNoHandler()}
                              className="mt-4 cursor-alias bg-transparent mt-2 hover:bg-primary-300 text-primary-500 hover:text-white font-normal font-serif py-2 px-4 border border-primary-400 rounded"
                            >
                              Tag Bill No
                            </button>
                          ) : null
                        }
                        {
                          tagBillNoVisible === true ?
                            <>
                              <div className="flex items-center">
                                <label className="mt-4 ml-1 block text-secondary-700 text-sm font-bold mb-2">
                                  Tag Bill No
                                </label>
                                <input
                                  placeholder="Enter Bill No"
                                  value={searchOrderId}
                                  onChange={(e) => setSearchOrderId(e.target.value)}
                                  className="mt-4 max-w-sm w-52 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md ml-2"
                                  type="text"
                                />
                              </div>
                              {searchOrderId?.length > 0 ?
                                <button
                                  className="bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-3 ml-2"
                                  onClick={confirmAlertHandler}
                                >
                                  Update Bill No
                                </button> : null}
                              <button
                                className="bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-3 ml-2"
                                onClick={handleCancelClick}
                              >
                                Cancel
                              </button>
                            </> : null
                        }

                      </div>
                    ) : null}

                    {console.log(capAppointmentData?.capAppointmentId, "capAppointmentData")}

                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
          <div>
            <DailogBox
              open={alertMessageStatus}
              setOpen={setAlertMessageStatus}
              titleDataValue={titleDataValue}
            />
          </div>
          <div>
          <GoBackPopUp open={openAlert} setOpen={setOpenAlert} handleSubmit={handleSearchButtonClick} contentMessage={`Are you sure want to update Bill No ${searchOrderId}`} />
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
}
