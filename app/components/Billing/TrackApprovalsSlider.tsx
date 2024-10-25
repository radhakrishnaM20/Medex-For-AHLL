//@ts-nocheck
/* This example requires Tailwind CSS v2.0+ */
import { Fragment, useEffect, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { XIcon } from "@heroicons/react/outline";
import moment from "moment";
import { dateNew } from "./ReUsableFunctions";

export default function TrackApprovalsSlider({
  show,
  setShow,
  approvalListOrders,
}: any) {
  // const [baseIndex, setBaseIndex] = useState(0);
  let baseIndex = 1;
  const close = () => {
    setShow(false);
  };
  useEffect(() => { }, []);

  // console.log(approvalListOrders, "approvalListOrdersapprovalListOrders");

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
                <Dialog.Panel className="pointer-events-auto w-screen max-w-4xl">
                  <div className="flex h-full mt-16 flex-col w-full overflow-y-scroll bg-white py-4  shadow-xl">
                    <div className="bg-amber-400 py-3 px-4 sm:px-6">
                      <div className="flex items-center justify-between">
                        <Dialog.Title className="text-lg font-medium text-gray-900 uppercase">
                          <h3 className="text-lg leading-6 font-medium text-gray-900 mt-2">
                            Approvals Tracker
                          </h3>
                        </Dialog.Title>
                        <div className="ml-3 flex h-7 items-center">
                          <button
                            type="button"
                            className="btn-close box-content w-6 h-7 -mt-2 text-gray-900 border-none rounded-none opacity-50 focus:shadow-none focus:outline-none focus:opacity-100 hover:text-black hover:opacity-75 hover:no-underline"
                            onClick={() => close()}
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-7 w-6"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth="3"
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

                    <div className="w-full">
                      <table className="w-full divide-y  divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th
                              scope="col"
                              className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                            >
                              S.No
                            </th>
                            <th
                              scope="col"
                              className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                            >
                              Level
                            </th>
                            <th
                              scope="col"
                              className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                            >
                              Approver Name
                            </th>
                            <th
                              scope="col"
                              className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                            >
                              Role
                            </th>
                            <th
                              scope="col"
                              className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                            >
                              Status
                            </th>
                            <th
                              scope="col"
                              className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                            >
                              Requested On
                            </th>
                            <th
                              scope="col"
                              className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                            >
                              Acted On
                            </th>
                          </tr>
                        </thead>

                        <tbody className="bg-white divide-y  divide-gray-200">
                          {
                            approvalListOrders?.length > 0 ? (
                              approvalListOrders?.map((objApp: any) => {
                                return (
                                  objApp?.changeLog?.map((log: any, idx: any) => {
                                    return (
                                      <tr
                                        key={baseIndex + idx}
                                      >
                                        <td className="pl-4 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                          {baseIndex++}
                                        </td>
                                        <td className="pl-4 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                          {log.level}
                                        </td>
                                        <td className="px-2 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                          {log.name}
                                        </td>
                                        <td className="px-2 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                          {log.role}
                                        </td>
                                        <td className="text-left px-2 py-4 whitespace-nowrap text-start text-sm text-gray-500 capitalize">
                                          <span
                                            className="bg-yellow-100 text-yellow-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-yellow-200 dark:text-yellow-900 capitalize"

                                          >
                                            {log.status}
                                          </span>
                                        </td>
                                        <td className="px-2 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                          {log.requestedAt ? (
                                            <div>
                                              {" "}
                                              {dateNew(log.requestedAt)}
                                              <span className="pl-2">
                                                {moment(
                                                  new Date(log.requestedAt * 1000)
                                                )
                                                  .utc(true)
                                                  .format("hh:mm:ss A")}
                                              </span>
                                            </div>
                                          ) : objApp?.metaInfo?.createdAt ? (<div>
                                            {" "}
                                            {dateNew(objApp?.metaInfo?.createdAt)}
                                            <span className="pl-2">
                                              {moment(
                                                new Date(objApp?.metaInfo?.createdAt * 1000)
                                              )
                                                .utc(true)
                                                .format("hh:mm:ss A")}
                                            </span>
                                          </div>) :
                                            (
                                              "--"
                                            )}
                                        </td>
                                        <td className="px-2 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                          {log.updatedAt ? (
                                            <div>
                                              {" "}
                                              {dateNew(log.updatedAt)}
                                              <span className="pl-2">
                                                {moment(
                                                  new Date(log.updatedAt * 1000)
                                                )
                                                  .utc(true)
                                                  .format("hh:mm:ss A")}
                                              </span>
                                            </div>
                                          ) : (
                                            "--"
                                          )}
                                        </td>
                                      </tr>
                                    );

                                  }))
                              })
                            ) :
                              (approvalListOrders?.changeLog?.length > 0 ? (
                                approvalListOrders?.changeLog?.map((log: any, idx: any) => {
                                  return (
                                    <tr
                                      key={baseIndex + idx}
                                    >
                                      <td className="pl-4 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                        {baseIndex++}
                                      </td>
                                      <td className="pl-4 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                        {log.level}
                                      </td>
                                      <td className="px-2 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                        {log.name}
                                      </td>
                                      <td className="px-2 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                        {log.role}
                                      </td>
                                      <td className="text-left px-2 py-4 whitespace-nowrap text-start text-sm text-gray-500 capitalize">
                                        <span
                                          className="bg-yellow-100 text-yellow-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-yellow-200 dark:text-yellow-900 capitalize"
                                        //{
                                        // contest?.status === MedexOrderStatus.OPEN
                                        //   ? "bg-green-100 text-green-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize"
                                        //   : contest?.status === MedexOrderStatus.PENDING
                                        //   ? "bg-yellow-100 text-yellow-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-yellow-200 dark:text-yellow-900 capitalize"
                                        //   : contest?.status === MedexOrderStatus.CLOSED
                                        //   ? "bg-blue-100 text-blue-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize"
                                        //   : contest?.status ===
                                        //     MedexOrderStatus.CANCELLED
                                        //   ? "bg-red-100 text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                                        //   : contest?.status ===
                                        //     MedexOrderStatus.CANCELLATION_IN_PROGRESS
                                        //   ? "bg-red-100 text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                                        //   : "bg-purple-100 text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
                                        //}
                                        >
                                          {log.status}
                                        </span>
                                      </td>
                                      <td className="px-2 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                        {log.requestedAt ? (
                                          <div>
                                            {" "}
                                            {dateNew(log.requestedAt)}
                                            <span className="pl-2">
                                              {moment(
                                                new Date(log.requestedAt * 1000)
                                              )
                                                .utc(true)
                                                .format("hh:mm:ss A")}
                                            </span>
                                          </div>
                                        ) : approvalListOrders?.metaInfo?.createdAt ? (<div>
                                          {" "}
                                          {dateNew(approvalListOrders?.metaInfo?.createdAt)}
                                          <span className="pl-2">
                                            {moment(
                                              new Date(approvalListOrders?.metaInfo?.createdAt * 1000)
                                            )
                                              .utc(true)
                                              .format("hh:mm:ss A")}
                                          </span>
                                        </div>) :
                                          (
                                            "--"
                                          )}
                                      </td>
                                      <td className="px-2 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                        {log.updatedAt ? (
                                          <div>
                                            {" "}
                                            {dateNew(log.updatedAt)}
                                            <span className="pl-2">
                                              {moment(
                                                new Date(log.updatedAt * 1000)
                                              )
                                                .utc(true)
                                                .format("hh:mm:ss A")}
                                            </span>
                                          </div>
                                        ) : (
                                          "--"
                                        )}
                                      </td>
                                    </tr>
                                  );
                                })
                              ) : (
                                <div className="px-4 py-4 text-left whitespace-nowrap text-sm text-gray-800">
                                  Approval List does not exist
                                </div>
                              ))
                            // "Approval list does not exist"
                          }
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
