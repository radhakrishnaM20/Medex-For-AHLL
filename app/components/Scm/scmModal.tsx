import { Fragment, useState } from 'react'
import { Dialog, Transition } from '@headlessui/react'
// import { CheckIcon } from '@heroicons/react/24/outline'

export default function ScmModal({ show, setShow, UpdateOrder }: any) {

    const [reason, setReason] = useState("")
    const [validate, setValidate] = useState(true)
    const onChange = (e: any) => {
        if (e.target.value.length > 0) {
            setValidate(false)
            setReason(e.target.value)
        }else{
            setValidate(true)
        }
    }

    const submitReason = () => {
        UpdateOrder("not_fulfilled", reason)
        setShow(false)
    }


    return (
        <Transition.Root show={show} as={Fragment}>
            <Dialog as="div" className="relative z-10" onClose={setShow}>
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
                    <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
                        <Transition.Child
                            as={Fragment}
                            enter="ease-out duration-300"
                            enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                            enterTo="opacity-100 translate-y-0 sm:scale-100"
                            leave="ease-in duration-200"
                            leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                            leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                        >
                            <Dialog.Panel className="relative transform overflow-hidden rounded-lg bg-white px-4 pt-5 pb-4 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-sm sm:p-6">
                                <div>

                                    <div className="mt-3 text-center sm:mt-5">
                                        <Dialog.Title as="h3" className="text-base font-semibold leading-6 text-gray-900">
                                            Not Fulfilled Reason
                                        </Dialog.Title>
                                        <div className="mt-2">
                                            <div>

                                                <div className="relative mt-2 rounded-md shadow-sm">
                                                    <input
                                                        type="text"
                                                        name="reason"
                                                        onChange={(e) => onChange(e)}
                                                        className="block w-full rounded-md border-0 py-1.5 pr-10 text-red-900 ring-1 ring-inset ring-red-300 placeholder:text-red-300 focus:ring-2 focus:ring-inset focus:ring-red-500 sm:text-sm sm:leading-6"
                                                        placeholder="please enter a reason"
                                                        // defaultValue="adamwathan"
                                                        aria-invalid="true"
                                                        aria-describedby="email-error"
                                                    />
                                                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                                                        {/* <ExclamationCircleIcon className="h-5 w-5 text-red-500" aria-hidden="true" /> */}
                                                    </div>
                                                </div>
                                                {/* <p className="mt-2 text-sm text-red-600" id="email-error">
                                                    Not a valid email address.
                                                </p> */}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-5 sm:mt-6">
                                    <button
                                        disabled={validate}
                                        type="button"
                                        className="inline-flex w-full justify-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                                        onClick={() => submitReason()}
                                    >
                                        submit
                                    </button>
                                </div>
                            </Dialog.Panel>
                        </Transition.Child>
                    </div>
                </div>
            </Dialog>
        </Transition.Root>
    )
}
