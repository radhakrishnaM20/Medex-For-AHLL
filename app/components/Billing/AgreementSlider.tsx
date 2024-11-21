/* This example requires Tailwind CSS v2.0+ */
import { Fragment, useState } from 'react'
import { Dialog, Transition } from '@headlessui/react'
import { PaperClipIcon } from "@heroicons/react/outline";
import moment from 'moment';

// import { XMarkIcon } from '@heroicons/react/24/outline'
// import { LinkIcon, PlusIcon, QuestionMarkCircleIcon } from '@heroicons/react/20/solid'


export default function AgreementSlider({ apiData,
    show,
    setShow,
    agreementData
}: any) {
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
                                    <form className="flex h-full flex-col overflow-y-scroll bg-onPrimary shadow-xl">
                                        <div className="flex-1">
                                            {/* Header */}
                                            <div className="bg-surface px-4 py-6 sm:px-6">
                                                <div className="flex items-start justify-between space-x-3">
                                                    <div className="space-y-1">
                                                        <Dialog.Title className="text-lg font-medium text-gray-900">{agreementData?.agreementName}</Dialog.Title>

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
                                            <div className="space-y-6 py-6 sm:space-y-0 sm:divide-y sm:divide-gray-200 sm:py-0">
                                                {/* Project name */}
                                                <div className="space-y-1 px-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:space-y-0 sm:px-6 sm:py-5">
                                                    <div>
                                                        <label
                                                            htmlFor="project-name"
                                                            className="block text-sm font-medium text-gray-900 sm:mt-px sm:pt-2"
                                                        >
                                                            Employer Name
                                                        </label>
                                                    </div>
                                                    <div className="sm:col-span-2">
                                                        {apiData?.employerInfo?.employerName}
                                                    </div>
                                                </div>
                                                <div className="space-y-1 px-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:space-y-0 sm:px-6 sm:py-5">
                                                    <div>
                                                        <label
                                                            htmlFor="project-name"
                                                            className="block text-sm font-medium text-gray-900 sm:mt-px sm:pt-2"
                                                        >
                                                            Sponsorship Percentage
                                                        </label>
                                                    </div>
                                                    <div className="sm:col-span-2">
                                                        {agreementData?.sponsorshipPercent} %
                                                    </div>
                                                </div>
                                                {/* Project description */}
                                                <div className="space-y-1 px-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:space-y-0 sm:px-6 sm:py-5">
                                                    <div>
                                                        <label
                                                            htmlFor="project-description"
                                                            className="block text-sm font-medium text-gray-900 sm:mt-px sm:pt-2"
                                                        >
                                                            Documents
                                                        </label>
                                                    </div>
                                                    <div className="sm:col-span-2">
                                                        {agreementData?.supportingDocuments ?
                                                            agreementData?.supportingDocuments.map((docs: any) => (
                                                                <div className="flex">
                                                                    <PaperClipIcon
                                                                        className="flex-shrink-0 h-5 w-5 text-gray-400 mr-1"
                                                                        aria-hidden="true"
                                                                    />
                                                                    <a href={docs?.url} className="underline text-blue-800" target="_blank">
                                                                        {docs?.title}
                                                                    </a>

                                                                </div>
                                                            )) : null}
                                                    </div>
                                                </div>

                                                <div className="space-y-2 px-4 sm:grid sm:grid-cols-3 sm:items-center sm:gap-4 sm:space-y-0 sm:px-6 sm:py-5">
                                                    <div>
                                                        <h3 className="text-sm font-medium text-gray-900">Effective From</h3>
                                                    </div>
                                                    <div className="sm:col-span-2">
                                                        <div className="flex space-x-2">
                                                            {moment.unix(agreementData?.effectiveFrom).format("MM/DD/YYYY")}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="space-y-2 px-4 sm:grid sm:grid-cols-3 sm:items-center sm:gap-4 sm:space-y-0 sm:px-6 sm:py-5">
                                                    <div>
                                                        <h3 className="text-sm font-medium text-gray-900">Effective To</h3>
                                                    </div>
                                                    <div className="sm:col-span-2">
                                                        <div className="flex space-x-2">
                                                            {moment.unix(agreementData?.effectiveTo).format("MM/DD/YYYY")}
                                                        </div>
                                                    </div>

                                                </div>
                                                <div className="space-y-2 px-4 sm:grid sm:grid-cols-3 sm:items-center sm:gap-4 sm:space-y-0 sm:px-6 sm:py-5">
                                                    <div>
                                                        <h3 className="text-sm font-medium text-gray-900">Active</h3>
                                                    </div>
                                                    <div className="sm:col-span-2">
                                                        <div className="flex space-x-2">
                                                            {agreementData?.isActive === true ? "Yes" : "No"}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="space-y-2 px-4 sm:grid sm:grid-cols-3 sm:items-center sm:gap-4 sm:space-y-0 sm:px-6 sm:py-5">
                                                    <div>
                                                        <h3 className="text-sm font-medium text-gray-900">Is Retail Billing</h3>
                                                    </div>
                                                    <div className="sm:col-span-2">
                                                        <div className="flex space-x-2">
                                                            {agreementData?.isRetailBillApplied === true ? "Yes" : "No"}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="space-y-2 px-4 sm:grid sm:grid-cols-3 sm:items-center sm:gap-4 sm:space-y-0 sm:px-6 sm:py-5">
                                                    <div>
                                                        <h3 className="text-sm font-medium text-gray-900">Rate Card(s)</h3>
                                                    </div>
                                                    <div className="sm:col-span-2">
                                                        <div className="flex space-x-2">
                                                            {agreementData?.rateCards?.length ? agreementData?.rateCards?.map((objdata: any, idx: any) => {
                                                                return (
                                                                    idx === 0 ? objdata?.rateCardName : ' , ' + objdata?.rateCardName
                                                                )
                                                            }) : 'N/A'}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="space-y-2 px-4 sm:grid sm:grid-cols-3 sm:items-center sm:gap-4 sm:space-y-0 sm:px-6 sm:py-5">
                                                    <div>
                                                        <h3 className="text-sm font-medium text-gray-900">Cons.Rate Card(s)</h3>
                                                    </div>
                                                    <div className="sm:col-span-2">
                                                        <div className="flex space-x-2">
                                                            {
                                                                agreementData?.cntRateCards?.length ? agreementData?.cntRateCards?.map((objdata: any, idx: any) => {
                                                                    return (
                                                                        idx === 0 ? objdata?.doctorRateCardName : ' , ' + objdata?.doctorRateCardName
                                                                    )
                                                                }) : 'N/A'}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Privacy */}
                                                <fieldset className="space-y-2 px-4 sm:grid sm:grid-cols-3 sm:items-start sm:gap-4 sm:space-y-0 sm:px-6 sm:py-5">
                                                    <legend className="sr-only">Instructions For Billing</legend>
                                                    <div className="text-sm font-medium text-gray-900" aria-hidden="true">
                                                        Instructions For Billing
                                                    </div>
                                                    <div className="space-y-5 sm:col-span-2">
                                                        <div className="space-y-5 sm:mt-0">
                                                            <div className="relative  items-start">
                                                                {agreementData?.instructionsForBilling ?
                                                                    agreementData?.instructionsForBilling.map((ins: any, idx: any) => (
                                                                        <div className="pl-7 text-sm mb-2" key={idx}>
                                                                            <h3 className="font-medium text-gray-900">
                                                                                Title:<span className='ml-4 text-gray-500'>{ins?.title}</span>
                                                                            </h3>
                                                                            <p id="public-access-description" className=" text-gray-900">
                                                                                Req:{ins?.isDocumentRequired === true ? <span className='ml-4 text-gray-500'>Yes</span> : <span className='ml-4 text-gray-500'>No</span>}
                                                                            </p>
                                                                            <hr className="border-gray-200" />
                                                                        </div>

                                                                    ))


                                                                    : null}

                                                            </div>

                                                        </div>
                                                        <hr className="border-gray-200" />

                                                    </div>
                                                </fieldset>
                                            </div>
                                        </div>

                                        {/* Action buttons */}
                                        <div className="flex-shrink-0 border-t border-gray-200 px-4 py-5 sm:px-6">
                                            <div className="flex justify-end space-x-3">
                                                <button
                                                    type="button"
                                                    className="rounded-md border border-gray-300 bg-onPrimary py-2 px-4 text-sm font-medium text-gray-700 shadow-sm hover:bg-secondary-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                                                    onClick={() => setShow(false)}
                                                >
                                                    Close
                                                </button>

                                            </div>
                                        </div>
                                    </form>
                                </Dialog.Panel>
                            </Transition.Child>
                        </div>
                    </div>
                </div>
            </Dialog>
        </Transition.Root>
    );
}
