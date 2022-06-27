//@no-check
import { Listbox, Transition } from "@headlessui/react";
import { MedexOrderStatus } from "../../models/MedexOrder";
import { Fragment, useEffect, useState } from "react";
import { CheckIcon, ChevronDownIcon } from "@heroicons/react/outline";
import { dateNew } from './ReUsableFunctions';
import Modal from "./Modal";
import { useRouter} from 'next/router';
import AHLLBilling from "../../services/ahllbilling.service";






class CheckoutType {
    static CHECKOUT = "Checkout"
    static PARTIAL_CHECKOUT = "Partial Checkout"
}

const checkoutOptions = [
    { title: CheckoutType.CHECKOUT, description: 'Pay due amount at in single transaction.', current: true },
    {
        title: CheckoutType.PARTIAL_CHECKOUT,
        description: 'Split payment for due amount into multiple transactions.',
        current: false
    },
]

function classNames(...classes: any) {
    return classes.filter(Boolean).join(' ')
}

// ===========Styles For Status Starts============//
let statusStyles = {
    open: {
        color: "white",
        background: "green",
        fontSize: "14px",
    },
    closed: {
        color: "white",
        fontSize: "14px",
        background: "blue"
    },
    cancelled: {
        color: "white",
        fontSize: "14px",
        background: "red"
    }
}
// ===========Styles For Status Ends============//

const BillActionCenter = ({
    setOrderStatus,
    orderStatus,
    netAmountToPay,
    updateHandler,
    partialAmountChange,
    partialPayHandler,
    canceRefund,
    setShowEstimateModal,
    disable,
    ApiData
}: any) => {

    const [selectedCheckout, setSelectedCheckout] = useState(checkoutOptions[0]);
    const [showModal, setShowModal] = useState(false);
    const [styleState, setStyleState] = useState();
    const [closedDate$, setClosedDate$] = useState(ApiData?.closedInfo?.closedAt);
    const [openDate$, setOpenDate$] = useState(ApiData?.openInfo?.openedAt);
    const [cancelledDate$, setCancelledDate$] = useState(ApiData?.cancelInfo?.cancelledAt);

    const router = useRouter();
    const orderId = router.query.orderid;
    
    const dateSethandler = () => {
        const closeDate = dateNew(ApiData?.closedInfo?.closedAt);
        const openDate = dateNew(ApiData?.openInfo?.openedAt);
        const cancelledDate = dateNew(ApiData?.cancelInfo?.cancelledAt);
        setClosedDate$(closeDate);
        setOpenDate$(openDate);
        setCancelledDate$(cancelledDate);
    }
    const cancelbillHandler =()=>{
       ApiData.status="cancelled"
       if(ApiData.status==="cancelled"){
        AHLLBilling.updateOrdersData(ApiData,ApiData?.orderId).then((res)=>{
            console.log(res,"CLosed In bill Action")
        })
       }
        console.log(ApiData,"api schema in bill action")
    }
    useEffect(() => {

        dateSethandler();

        if (orderStatus === 'open') {
            setStyleState(statusStyles.open)
        } else if (orderStatus === 'closed') {
            setStyleState(statusStyles.closed)
        } else if (orderStatus === 'cancelled') {
            setStyleState(statusStyles.cancelled);
        }
    }, [orderStatus])
    console.log(orderStatus, "OrderStaus In Bill Action Center")

    return (
        <>
            {/******************* View Log Model Starts From ReUsable modal Component*********************/}
            <Modal
                title="Estimate"
                onClose={() => setShowModal(false)}
                show={showModal}
            >

                <div className="mt-3 text-center sm:mt-5">
                    <h3 className="text-lg leading-6 text-2xl font-bold text-gray-900">
                        Log History
                    </h3>
                    <div className="mt-2">
                        <div className='grid grid-cols-2'>
                            <div className='my-3 text-right'>
                                OpenedAt :
                            </div>
                            <div className='my-3 text-left mx-2'>
                                {openDate$}
                            </div>
                        </div>
                        <div className='grid grid-cols-2'>
                            <div className='my-3 text-right'>
                                CancelledAt :
                            </div>
                            <div className='my-3 text-left mx-2'>
                                {cancelledDate$}
                            </div>
                        </div>
                        <div className='grid grid-cols-2'>
                            <div className='my-3 text-right'>
                                ClosedAt :
                            </div>
                            <div className='my-3 text-left mx-2'>
                                {closedDate$}
                            </div>
                        </div>
                    </div>
                </div>

            </Modal>
            {/******************* View Log Model Starts From ReUsable modal Component*********************/}

            <div className="w-full">
                <div className="px-4 py-5 sm:px-6 flex gap-x-8 items-center text-sm">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">#AKJ2014671</h3>
                    <div style={styleState}
                        className="flex-shrink-0 px-2 py-0.5  text-lg font-medium  rounded-full">
                        {orderStatus}
                    </div>
                    <a className="mt-1 max-w-2xl text-sm underline text-gray-500 cursor-pointer" onClick={() => setShowModal(true)}>View Log</a>

                    <div className="flex-auto flex gap-x-4 items-center justify-end">

                        {orderStatus === MedexOrderStatus.CLOSED || orderStatus === MedexOrderStatus.CANCELLED ? null : (
                            <button
                                onClick={updateHandler}
                                disabled={disable}
                                style={{
                                    backgroundColor: disable ? "#6B7AA1" : "",
                                    pointerEvents: disable ? "none" : "initial",
                                    color: disable ? "lightgrey" : "",
                                }}
                                type="submit"
                                className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >
                                Save as Draft
                            </button>
                        )}

                        {orderStatus === MedexOrderStatus.CLOSED || orderStatus === MedexOrderStatus.CANCELLED ? null : (
                            <button
                                onClick={() => setShowEstimateModal(true)}
                                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >Estimate</button>
                        )}

                        {(netAmountToPay > 0) && (selectedCheckout.title === CheckoutType.PARTIAL_CHECKOUT) && (
                            <div>
                                <div>
                                    <input
                                        onChange={(e) => partialAmountChange(e)}
                                        disabled={disable}
                                        type="text"
                                        name="partialAmount"
                                        placeholder="Amount to Checkout"
                                        className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                                    />
                                </div>
                            </div>
                        )}

                        {orderStatus === MedexOrderStatus.CLOSED || orderStatus === MedexOrderStatus.CANCELLED ? null : (
                            <Listbox value={selectedCheckout} onChange={setSelectedCheckout}>
                                {({ open }) => (
                                    <>
                                        <Listbox.Label className="sr-only">Change Checkout</Listbox.Label>
                                        <div className="relative">
                                            <div className="inline-flex shadow-sm rounded-md divide-x divide-indigo-600">
                                                <div
                                                    className="cursor-pointer relative z-0 inline-flex shadow-sm rounded-md divide-x divide-indigo-600">
                                                    <div
                                                        onClick={partialPayHandler}
                                                        className="relative inline-flex items-center bg-indigo-600 py-2 pl-3 pr-4 border border-transparent rounded-l-md shadow-sm text-white">
                                                        <CheckIcon className="h-5 w-5" aria-hidden="true" />
                                                        <p className="ml-2.5 text-sm font-medium">{selectedCheckout.title}</p>
                                                    </div>
                                                    <Listbox.Button
                                                        className="relative inline-flex items-center bg-indigo-600 p-2 rounded-l-none rounded-r-md text-sm font-medium text-white hover:bg-indigo-600 focus:outline-none focus:z-10 focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-50 focus:ring-indigo-500">
                                                        <span className="sr-only">Change Checkout</span>
                                                        <ChevronDownIcon className="h-5 w-5 text-white" aria-hidden="true" />
                                                    </Listbox.Button>
                                                </div>
                                            </div>

                                            <Transition
                                                show={open}
                                                as={Fragment}
                                                leave="transition ease-in duration-100"
                                                leaveFrom="opacity-100"
                                                leaveTo="opacity-0"
                                            >
                                                <Listbox.Options
                                                    className="origin-top-right absolute z-10 right-0 mt-2 w-72 rounded-md shadow-lg overflow-hidden bg-white divide-y divide-gray-200 ring-1 ring-black ring-opacity-5 focus:outline-none">
                                                    {checkoutOptions.map((option) => (
                                                        <Listbox.Option
                                                            key={option.title}
                                                            className={({ active }) =>
                                                                classNames(
                                                                    active ? 'text-white bg-indigo-500' : 'text-gray-900',
                                                                    'cursor-default select-none relative p-4 text-sm'
                                                                )
                                                            }
                                                            value={option}
                                                        >
                                                            {({ selected, active }) => (
                                                                <div className="flex flex-col">
                                                                    <div className="flex justify-between">
                                                                        <p className={selected ? 'font-semibold' : 'font-normal'}>{option.title}</p>
                                                                        {selected ? (
                                                                            <span
                                                                                className={active ? 'text-white' : 'text-indigo-500'}>
                                                                                <CheckIcon className="h-5 w-5" aria-hidden="true" />
                                                                            </span>
                                                                        ) : null}
                                                                    </div>
                                                                    <p className={classNames(active ? 'text-indigo-200' : 'text-gray-500', 'mt-2')}>
                                                                        {option.description}
                                                                    </p>
                                                                </div>
                                                            )}
                                                        </Listbox.Option>
                                                    ))}
                                                </Listbox.Options>
                                            </Transition>
                                        </div>
                                    </>
                                )}
                            </Listbox>
                        )}

                        {/* {orderStatus === MedexOrderStatus.CLOSED ? (
                            <button
                                onClick={() => {
                                    window.print();
                                }}
                                disabled={disable}
                                style={{
                                    backgroundColor: disable ? "#6B7AA1" : "",
                                    pointerEvents: disable ? "none" : "initial",
                                    color: disable ? "lightgrey" : "",
                                }}
                                type="submit"
                                className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >Print Invoice</button>
                        ) : null} */}
                        {orderStatus === MedexOrderStatus.CLOSED ? (
                            <button
                            onClick={cancelbillHandler}
                                type="submit"
                                className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >Cancel</button>
                        ) : null}
                        {orderStatus === MedexOrderStatus.CLOSED ? (
                            <button
                                onClick={() => {
                                    window.print();
                                }}
                                type="submit"
                                className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >Download Invoice</button>
                        ) : null}


                        {orderStatus === MedexOrderStatus.CANCELLED ? (
                            <button
                                onClick={canceRefund}
                                disabled={disable}
                                style={{
                                    backgroundColor: disable ? "#6B7AA1" : "",
                                    pointerEvents: disable ? "none" : "initial",
                                    color: disable ? "lightgrey" : "",
                                }}
                                type="submit"
                                className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >
                                Cancel & Refund
                            </button>
                        ) : null}
                    </div>
                </div>
            </div>
        </>
    );
};

export default BillActionCenter;
