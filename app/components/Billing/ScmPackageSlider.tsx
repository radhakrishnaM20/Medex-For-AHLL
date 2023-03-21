import React from "react";
import { Fragment, useEffect, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { XIcon } from "@heroicons/react/outline";
import { MedexOrderStatus } from "../../models/MedexOrder";
import { Printer } from "heroicons-react";
import router, { useRouter } from "next/router";
function ScmPackageSlider({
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


    return (
        <Transition.Root show={show} as={Fragment}>
            <Dialog as="div" className="relative z-10" onClose={setShow}>
                <div className="fixed inset-0" />

                <div className="fixed inset-0 overflow-hidden">
                    <div className="absolute inset-0 overflow-hidden">
                        <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10 sm:pl-16">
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
                                    <div className="flex h-full flex-col overflow-y-scroll bg-white shadow-xl">
                                        <div className="bg-surface px-4 sm:px-6">
                                            <div className="flex items-center justify-between">
                                                <Dialog.Title className="text-lg font-medium text-gray-700 pt-4">{inclusions?.itemName} </Dialog.Title>
                                            </div>
                                            <div className="mt-1">
                                                {/* <p className="text-sm text-indigo-300"> */}
                                                {/* {inclusions?.itemName} </p> */}
                                            </div>

                                        </div>
                                        <div className="relative flex-1 py-4  ">
                                            {/* Replace with your content */}

                                            <div className="mt-8 flow-root">
        

                                                <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
                                                    
                                                    <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
                                                        <table className="min-w-full divide-y divide-gray-300">
                                                            <thead>
                                                                <tr>
                                                                    <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-3">
                                                                        Item Name
                                                                    </th>
                                                                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                                        Item Id
                                                                    </th>
                                                                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                                        Quantity
                                                                    </th>

                                                                    {/* <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-3">
                                                                        <span className="sr-only">Edit</span>
                                                                    </th> */}
                                                                </tr>
                                                            </thead>
                                                            <tbody className="bg-white">
                                                                {inclusions?.consumptionItems?.map((item: any, idx: any) => (
                                                                    <tr key={item?.item_variant_id} className={idx % 2 === 0 ? undefined : 'bg-gray-50'}>
                                                                        <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-3">
                                                                            {item?.item_name}
                                                                        </td>
                                                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{item?.item_variant_id}</td>
                                                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{item.quantity}</td>
                                                                    </tr>
                                                                ))}
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                </div>
                                            </div>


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

export default ScmPackageSlider;
