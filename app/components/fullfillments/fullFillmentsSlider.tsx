/* This example requires Tailwind CSS v2.0+ */
import { Fragment } from "react";
import { Dialog, Transition } from "@headlessui/react";
import moment from "moment";

import { Status } from "../../constants/orders.constants";
import {
  medexFulfillmentDisplayName,
  MedexFulfillmentStatus,
} from "../../models/MedexOrder";
import { Descriptions } from "antd";
import { formatDateIST } from "../../utilities/commons";

export default function FullfillmentSlider({
  show,
  setShow,
  selectedTrackingItem,
  statusesArray,
}: any) {

  const statusLogOriginal = selectedTrackingItem?.statusLog || [];

  //   console.log("statusLogOriginal", statusLogOriginal);
  // clone original object
  const statusLog = JSON.parse(JSON.stringify(statusLogOriginal));

  const lastLog = statusLog[statusLog?.length - 1];
  if (!statusLog?.length) {
    statusLog.push(
      {
        status: MedexFulfillmentStatus.CREATED,
        subStatus: "",
        isInserted: true,
      },
      {
        status: MedexFulfillmentStatus.INPROGRESS,
        subStatus: "",
        isInserted: true,
      },
      {
        status: MedexFulfillmentStatus.FULFILLED,
        subStatus: "",
        isInserted: true,
      }
    );
  }
  if (lastLog?.status === MedexFulfillmentStatus.CREATED) {
    statusLog.push(
      {
        status: MedexFulfillmentStatus.INPROGRESS,
        subStatus: "",
        isInserted: true,
      },
      {
        status: MedexFulfillmentStatus.FULFILLED,
        subStatus: "",
        isInserted: true,
      }
    );
  } else if (lastLog?.status === MedexFulfillmentStatus.INPROGRESS) {
    statusLog.push({
      status: MedexFulfillmentStatus.FULFILLED,
      subStatus: "",
      isInserted: true,
    });
  }
  // console.log("statusLog", statusLog);

  return (
    <Transition.Root show={show} as={Fragment}>
      <Dialog as="div" className="relative z-10" onClose={setShow}>
        <div className="fixed inset-0" />

        <div className="fixed inset-0 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden">
            <div className="pointer-logs-none fixed inset-y-0 right-0 flex max-w-full pl-10 sm:pl-16">
              <Transition.Child
                as={Fragment}
                enter="transform transition ease-in-out duration-500 sm:duration-700"
                enterFrom="translate-x-full"
                enterTo="translate-x-0"
                leave="transform transition ease-in-out duration-500 sm:duration-700"
                leaveFrom="translate-x-0"
                leaveTo="translate-x-full"
              >
                <Dialog.Panel className="pointer-logs-auto w-screen max-w-lg">
                  <div className="flex h-full flex-col overflow-y-scroll scrollbar-hide bg-white shadow-xl">
                    <div className="bg-surface p-3 flex items-center">
                      <div className="flex items-center justify-between">
                        <Dialog.Title className="text-lg font-medium text-gray-700 m-0">
                          Track Your Item!
                        </Dialog.Title>
                      </div>
                      <div className="mt-1">
                        <p className="text-sm text-indigo-300"></p>
                      </div>
                    </div>
                    <div className="relative flex-1">
                      {/* Replace with your content */}

                      <form className="flex h-full flex-col bg-white shadow-xl">
                        <div className="flex-1 bg-gray-50">
                          {/* Header */}
                          <div className="">
                            <div className="items-start">
                              <div className="space-y-1">
                                <div className="items-start p-2 border-solid  border-blueGray-200 rounded-t">
                                  {/* {selectedTrackingItem?.itemInfo?.itemId || selectedTrackingItem?.itemId ? <div className="text-lg  font-normal"><span className="text-md text-gray-500">Item Id: </span>{selectedTrackingItem?.itemInfo?.itemId || selectedTrackingItem?.itemId}</div> : null} */}
                                  {selectedTrackingItem?.itemInfo
                                    ?.itemName ||
                                    selectedTrackingItem?.itemName ? (
                                    <>
                                      <Descriptions layout="vertical" className="p-2 w-full text-lg">
                                        <Descriptions.Item labelStyle={{ color: "oklch(55.1% 0.027 264.364)", fontWeight: 600 }} className="font-bold" label="Item Name">{selectedTrackingItem?.itemInfo
                                          ?.itemName ||
                                          selectedTrackingItem?.itemName}</Descriptions.Item>
                                        <Descriptions.Item labelStyle={{ color: "oklch(55.1% 0.027 264.364)", fontWeight: 600 }} className="capitalize" label="Item Type">{selectedTrackingItem?.itemInfo
                                          ?.itemType ||
                                          selectedTrackingItem?.itemType}</Descriptions.Item>
                                        <Descriptions.Item labelStyle={{ color: "oklch(55.1% 0.027 264.364)", fontWeight: 600 }} className="capitalize" label="Department">{selectedTrackingItem?.itemInfo
                                          ?.department ||
                                          selectedTrackingItem?.department || "--"}</Descriptions.Item>
                                      </Descriptions>
                                    </>
                                  ) : null}
                                  <div className="px-2 ml-[20%]">
                                    <ul role="list" className="">
                                      {statusLog?.map(
                                        (log: any, index: number) => {
                                          return (
                                            <li key={index}>
                                              <div
                                                className={"relative h-24"}
                                              >
                                                {/* main status section */}
                                                {log?.status !==
                                                  statusLog[index - 1]
                                                    ?.status && (
                                                    <div className="absolute flex space-x-3 z-20">
                                                      <div className="">
                                                        <span
                                                          className={
                                                            log?.isInserted
                                                              ? "h-8 w-8 bg-gray-400 rounded-full flex items-center justify-center "
                                                              : log?.status ===
                                                                MedexFulfillmentStatus.CANCELLED
                                                                ? "h-8 w-8 bg-red-500 rounded-full flex items-center justify-center "
                                                                : "h-8 w-8 bg-indigo-500 rounded-full flex items-center justify-center "
                                                          }
                                                        >
                                                          {log?.status !==
                                                            MedexFulfillmentStatus.CANCELLED ? (
                                                            <svg
                                                              xmlns="http://www.w3.org/2000/svg"
                                                              className="h-6 w-6 text-white"
                                                              fill="none"
                                                              viewBox="0 0 24 24"
                                                              stroke="currentColor"
                                                              strokeWidth={2}
                                                            >
                                                              <path
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                d="M5 13l4 4L19 7"
                                                              />
                                                            </svg>
                                                          ) : (
                                                            <svg
                                                              xmlns="http://www.w3.org/2000/svg"
                                                              className="h-6 w-6 text-white"
                                                              viewBox="0 0 20 20"
                                                              fill="currentColor"
                                                            >
                                                              <path
                                                                fillRule="evenodd"
                                                                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                                                                clipRule="evenodd"
                                                              />
                                                            </svg>
                                                          )}
                                                        </span>

                                                        {index !==
                                                          statusLog?.length -
                                                          1 && (
                                                            <span
                                                              className={
                                                                log?.isInserted
                                                                  ? "absolute mt-2 top-6 left-4 -ml-px w-0.5 h-16 z-0 bg-gray-400"
                                                                  : log?.status ===
                                                                    MedexFulfillmentStatus.CANCELLED
                                                                    ? "absolute mt-2 top-6 left-4 -ml-px w-0.5 h-16 z-0 bg-red-400"
                                                                    : "absolute mt-2 top-6 left-4 -ml-px w-0.5 h-16 z-0 bg-indigo-500"
                                                              }
                                                              aria-hidden="true"
                                                            />
                                                          )}
                                                      </div>
                                                      <div className="min-w-0 flex-1  flex justify-center flex-col ">
                                                        <p className="text-lg m-0 capitalize">
                                                          {log?.status}
                                                        </p>
                                                        {log?.subStatus && (
                                                          <p
                                                            className={`text-sm text-gray-500 m-0 capitalize ${statusLogOriginal?.length -
                                                              1 ===
                                                              index
                                                              ? "font-bold"
                                                              : ""
                                                              } `}
                                                          >
                                                            {log?.subStatus}<br />
                                                            updated By {log?.userName ? log?.userName : '--'}
                                                          </p>
                                                        )}
                                                        {log?.updatedAt && (
                                                          <p
                                                            className={`text-sm text-gray-500 ${statusLogOriginal?.length -
                                                              1 ===
                                                              index
                                                              ? "font-normal"
                                                              : ""
                                                              }`}
                                                          >
                                                            {formatDateIST(log.updatedAt)}
                                                          </p>
                                                        )}
                                                      </div>
                                                    </div>
                                                  )}
                                                {/* sub status section */}
                                                {log?.status ===
                                                  statusLog[index - 1]
                                                    ?.status && (
                                                    <div className="">
                                                      <span
                                                        className={
                                                          log?.status ===
                                                            MedexFulfillmentStatus.CANCELLED
                                                            ? "absolute top-0 left-4 -ml-px w-0.5 h-full bg-red-500 mb-3"
                                                            : "absolute top-0 left-4 -ml-px w-0.5 h-full bg-indigo-500 mb-3"
                                                        }
                                                        aria-hidden="true"
                                                      />
                                                      <div
                                                        className={
                                                          log?.status ===
                                                            statusLog[index - 1]
                                                              ?.status &&
                                                            statusLog[index - 1]
                                                              ?.status !==
                                                            statusLog[index - 2]
                                                              ?.status
                                                            ? "absolute flex space-x-3 items-center mt-6"
                                                            : "absolute flex space-x-3 items-center"
                                                        }
                                                      >
                                                        <span
                                                          className={
                                                            log?.status ===
                                                              MedexFulfillmentStatus.CANCELLED
                                                              ? "ml-2.5 h-3 w-3 z-10  bg-red-500 rounded-full"
                                                              : "ml-2.5 h-3 w-3 z-10  bg-indigo-500 rounded-full"
                                                          }
                                                        ></span>

                                                        <div className="min-w-0 pt-1.5 pl-1.5">
                                                          <p
                                                            className={`text-sm text-gray-500 capitalize ml-1.5 ${statusLogOriginal?.length -
                                                              1 ===
                                                              index
                                                              ? "font-bold"
                                                              : ""
                                                              }`}
                                                          >
                                                            {log?.subStatus}
                                                            <br />
                                                            updated By {log?.userName ? log?.userName : '--'}
                                                          </p>
                                                          <p
                                                            className={`text-sm text-gray-500 capitalize ml-1.5 ${statusLogOriginal?.length -
                                                              1 ===
                                                              index
                                                              ? "font-normal"
                                                              : ""
                                                              }`}
                                                          >
                                                            {formatDateIST(log.updatedAt)}
                                                          </p>
                                                        </div>
                                                      </div>
                                                    </div>
                                                  )}
                                              </div>
                                            </li>
                                          );
                                        }
                                      )}
                                    </ul>
                                  </div>
                                </div>
                              </div>
                              <div className="flex h-7 items-center">
                                <button
                                  type="button"
                                  className="text-gray-400 hover:text-gray-500"
                                  onClick={() => setShow(false)}
                                >
                                  <span className="sr-only">Close panel</span>
                                  {/* <XMarkIcon className="h-6 w-6" aria-hidden="true" /> */}
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Divider container */}
                        </div>

                        {/* Action buttons */}
                        <div className="flex-shrink-0 border-t border-gray-200 p-4">
                          <div className="flex justify-end space-x-3">
                            <button
                              type="button"
                              className="rounded-md border border-gray-300 bg-white py-2 px-4 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                              onClick={() => setShow(false)}
                            >
                              Close
                            </button>
                          </div>
                        </div>
                      </form>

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
