/* This example requires Tailwind CSS v2.0+ */
import { Fragment } from 'react'
import { Dialog, Transition } from '@headlessui/react'
import moment from 'moment';

import { Status } from '../../constants/orders.constants';
import { medexFulfillmentDisplayName } from '../../models/MedexOrder';
import ScmFulfillmentUpdate from './ScmFulfillmentUpdate';



export default function ScmSlider({ open,
    setOpen, selectedUpdateItem, statusesArray,listOrders }: any) {
        console.log(selectedUpdateItem,`selectedTrackingItem`)

    return (
        <Transition.Root show={open} as={Fragment}>
            <Dialog as="div" className="relative z-10" onClose={setOpen}>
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
                                                <Dialog.Title className="text-lg font-medium text-gray-700 pt-4">Consumable Item Track </Dialog.Title>
                                            </div>
                                            <div className="mt-1">
                                                <p className="text-sm text-indigo-300">
                                                </p>
                                            </div>
                                        </div>
                                           <div className="relative flex-1 py-4  ">
                                            {/* Replace with your content */}

                                           <ScmFulfillmentUpdate selectedUpdateItem={selectedUpdateItem} listOrders={listOrders} setOpen={setOpen}/>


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
