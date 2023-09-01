/* This example requires Tailwind CSS v2.0+ */
import { Fragment } from 'react'
import { Dialog, Transition } from '@headlessui/react'
import moment from 'moment';

import { Status } from '../../constants/orders.constants';
import { medexFulfillmentDisplayName } from '../../models/MedexOrder';



export default function FullfillmentSlider({ show,
    setShow, selectedTrackingItem, statusesArray }: any) {
    console.log(selectedTrackingItem,`selectedTrackingItem`)
    let statusLog1:any = selectedTrackingItem?.statusLog || [];
    /*
    statusLog1 = [ 
        // {
        //     "status" : "created",
        //     "subStatus" : "hello new item",
        //     "updatedAt" : 1684694904,
        //     "updatedBy" : "service"
        // }, 
        // {
        //     "status" : "in_progress",
        //     "subStatus" : "Item Sent to Lab Sample Collection",
        //     "updatedAt" : 1684694905,
        //     "updatedBy" : "service"
        // },
        //     {
        //         "status" : "in_progress",
        //         "subStatus" : "asdfas",
        //         "updatedAt" : 1684694905,
        //         "updatedBy" : "service"
        //     },
        //     {
        //         "status" : "cancelled",
        //         "subStatus" : "asdfas",
        //         "updatedAt" : 1684694905,
        //         "updatedBy" : "service"
        //     },
        //     {
        //         "status" : "in_progress",
        //         "subStatus" : "hi babye",
        //         "updatedAt" : 1684694905,
        //         "updatedBy" : "service"
        //     },
        //     {
        //         "status" : "cancelled",
        //         "subStatus" : "whatsaupppp",
        //         "updatedAt" : 1684694905,
        //         "updatedBy" : "service"
        //     },
        // {
        //     "status" : "in_progress",
        //     "subStatus" : "Item Sent to Lab Sample Collection2",
        //     "updatedAt" : 1684694905,
        //     "updatedBy" : "service"
        // },
        // {
        //     "status" : "cancelled",
        //     "subStatus" : "Item Sent to Lab Sample Collection2",
        //     "updatedAt" : 1684694905,
        //     "updatedBy" : "service"
        // },
        // {
        //     "status" : "cancelled",
        //     "subStatus" : "Item Sent to Lab Sample Collection2",
        //     "updatedAt" : 1684694905,
        //     "updatedBy" : "service"
        // },
        // {
        //     "status" : "cancelled",
        //     "subStatus" : "Item Sent to Lab Sample Collection2",
        //     "updatedAt" : 1684694905,
        //     "updatedBy" : "service"
        // },
        // {
        //     "status" : "created",
        //     "subStatus" : "Item Sent to Lab Sample Collection2",
        //     "updatedAt" : 1684694905,
        //     "updatedBy" : "service"
        // },
        // {
        //     "status" : "fulfilled",
        //     "subStatus" : "sub status hai",
        //     "updatedAt" : 1684694905,
        //     "updatedBy" : "service"
        // },
        // {
        //     "status" : "fulfilled",
        //     "subStatus" : "",
        //     "updatedAt" : 1684694905,
        //     "updatedBy" : "service"
        // },
        // {
        //     "status" : "fulfilled",
        //     "subStatus" : "hey hfasd",
        //     "updatedAt" : 1684694905,
        //     "updatedBy" : "service"
        // },
        // {
        //     "status" : "cancelled",
        //     "subStatus" : "updated status",
        //     "updatedAt" : 1684694905,
        //     "updatedBy" : "service"
        // },
        // {
        //     "status" : "cancelled",
        //     "subStatus" : "some status",
        //     "updatedAt" : 1684694905,
        //     "updatedBy" : "service"
        // },
        // {
        //     "status" : "fulfilled",
        //     "subStatus" : "",
        //     "updatedAt" : 1684694905,
        //     "updatedBy" : "service"
        // },
    ]*/
    
    


    const statusLog = JSON.parse(JSON.stringify(statusLog1));
    const lastLog = statusLog[statusLog.length - 1];
    let i=0;
    let insertRemaining = false
    const statuses = [Status.CREATED, Status.IN_PROGRESS, Status.FULFILLED];
    while(i < statuses.length){
        if(!lastLog?.status) {
            statusLog.push({
                "status" : statuses[i],
                "subStatus" : "",
                "inserted": true
            })
            insertRemaining = true;
        }
        else if(statuses[i] === lastLog?.status) insertRemaining = true;
        else if(insertRemaining) statusLog.push({
            "status" : statuses[i],
            "subStatus" : "",
            "inserted": true
        })
        i++;
    }
    console.log(statusLog);

    const getColor = ()=>{

    }
    // statusLog = []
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
                                    <div className="flex h-full flex-col overflow-y-scroll scrollbar-hide bg-white shadow-xl">
                                        <div className="bg-surface px-4 sm:px-6">
                                            <div className="flex items-center justify-between">
                                                <Dialog.Title className="text-lg font-medium text-gray-700 pt-4">Track Your Item</Dialog.Title>
                                            </div>
                                            <div className="mt-1">
                                                <p className="text-sm text-indigo-300">
                                                </p>
                                            </div>
                                        </div>
                                        <div className="relative flex-1 py-4  ">
                                            {/* Replace with your content */}

                                            <form className="flex h-full flex-col bg-white shadow-xl">
                                                <div className="flex-1 bg-gray-50">
                                                    {/* Header */}
                                                    <div className="bg-gray-50 sm:px-6">
                                                        <div className="flex items-start justify-between">
                                                            <div className="space-y-1">
                                                                <div className="flex items-start justify-between p-2 border-solid  border-blueGray-200 rounded-t">
                                                                    <div>
                                                                        <div className="grid grid-cols-1 lg:ml-16 gap-32 lg:mt-4">
                                                                            {/* {selectedTrackingItem?.itemInfo?.itemId || selectedTrackingItem?.itemId ? <div className="text-lg  font-normal"><span className="text-md text-gray-500">Item Id: </span>{selectedTrackingItem?.itemInfo?.itemId || selectedTrackingItem?.itemId}</div> : null} */}
                                                                            {selectedTrackingItem?.itemInfo?.itemName || selectedTrackingItem?.itemName ? <div className="text-lg  font-normal"><span className="text-md text-gray-500">Item Name: </span>{selectedTrackingItem?.itemInfo?.itemName || selectedTrackingItem?.itemName}</div> : null}
                                                                        </div>
                                                                        <div className="flow-root mt-10 lg:ml-16">
                                                                            <ul role="list" className="">
                                                                                {
                                                                                    statusLog.length ? 
                                                                                    (console.log('statusLog',statusLog)): null
                                                                                }
                                                                                {statusLog.map((event: any, eventIdx: number) => {
                                                                                    console.log('checking',event,eventIdx);
                                                                                    return <li key={eventIdx} className=''>
                                                                                        
                                                                                    <div className={"relative"}>
                                                                                        {/* lines */}
                                                                                        {statusLog[eventIdx]?.status !== statusLog[eventIdx-1]?.status ?
                                                                                            // For Each First status
                                                                                            <div className='h-28'>
                                                                                                <div className="relative flex space-x-3 z-20">
                                                                                                    <div className="">
                                                                                                        <span className={
                                                                                                            !event?.inserted ? 
                                                                                                            (
                                                                                                                (event.status === Status.CANCELLED) ?
                                                                                                                'h-8 w-8 bg-red-500 rounded-full flex items-center justify-center ' :
                                                                                                                'h-8 w-8 bg-indigo-500 rounded-full flex items-center justify-center '
                                                                                                            ) : 
                                                                                                            'h-8 w-8 bg-gray-300 rounded-full flex items-center justify-center'
                                                                                                        }>
    
                                                                                                            {
                                                                                                                !event?.inserted &&
                                                                                                                (
                                                                                                                    (event.status === Status.CANCELLED) ?
                                                                                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" viewBox="0 0 20 20" fill="currentColor">
                                                                                                                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                                                                                                    </svg> :
                                                                                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                                                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                                                                                    </svg>
                                                                                                                )
                                                                                                            }
                                                                                                        </span>
                                                                                                    </div>
                                                                                                    <div className="min-w-0 flex-1  flex justify-center flex-col ">
                                                                                                        <p className="text-lg capitalize">
                                                                                                            {event?.status}
                                                                                                        </p>
                                                                                                        <p className={statusLog1.length - 1 === eventIdx ? "text-sm text-gray-500 capitalize font-bold" : "text-sm text-gray-500 capitalize" }>
                                                                                                            {event?.subStatus}
                                                                                                        </p> 
                                                                                                        <p className={statusLog1.length - 1 === eventIdx ? "text-sm text-gray-500 -mt-3 font-bold" : "text-sm text-gray-500 -mt-3 "}>{event?.updatedAt && moment.unix(event?.updatedAt).format('lll')}</p>
                                                                                                    </div>
                                                                                                </div>
                                                                                               
                                                                                                {
                                                                                                // To Draw line for main status
                                                                                                !(statusLog.length - 1 === eventIdx && [Status.FULFILLED, Status.CANCELLED].includes(event.status)) && 
                                                                                                <div>
                                                                                                    <span className={
                                                                                                            event.inserted ? 
                                                                                                            "absolute  top-4 left-4 -ml-px w-0.5 h-full z-0 bg-gray-200" : 
                                                                                                            (
                                                                                                                event.status === Status.CANCELLED ? 
                                                                                                                "absolute  top-2 left-4 -ml-px w-0.5 h-full z-0 bg-red-500" : 
                                                                                                                "absolute  top-2 left-4 -ml-px w-0.5 h-full z-0 bg-indigo-500"
                                                                                                            )
                                                                                                        } 
                                                                                                        aria-hidden="true" 
                                                                                                    />
                                                                                                </div>
                                                                                                }
                                                                                                {event.inserted && <div></div>}
                                                                                            </div>
                                                                                            :
                                                                                            // For Same Sub sequent status
                                                                                            <div>
                                                                                                <div className=" flex items-center">
                                                                                                    
                                                                                                    <span className={event.status === Status.CANCELLED ? "absolute top-0 left-4 -ml-px w-0.5 h-full bg-red-500 mb-3" : "absolute top-0 left-4 -ml-px w-0.5 h-full bg-indigo-500 mb-3"} aria-hidden="true" />
                                                                                                    <span className={event.status === Status.CANCELLED ? "absolute left-2 ml-0.5 h-3 w-3 bg-red-500 rounded-full" : "absolute left-2 ml-0.5 h-3 w-3 bg-indigo-500 rounded-full"}></span>

                                                                                                    

                                                                                                    <div className="ml-11 min-w-0 pt-1.5">
                                                                                                        <p className={statusLog1.length - 1 === eventIdx ? "text-sm text-gray-500 capitalize font-bold" : "text-sm text-gray-500 capitalize" }>
                                                                                                        {event?.subStatus}
                                                                                                        </p> 
                                                                                                        <p className={statusLog1.length - 1 === eventIdx ? "text-sm text-gray-500 capitalize -mt-3 font-bold" : "text-sm text-gray-500 capitalize -mt-3"}>
                                                                                                            {event?.updatedAt && moment.unix(event?.updatedAt).format('lll')}
                                                                                                        </p>
                                                                                                    </div>

                                                                                                </div>
                                                                                            </div>
                                                                                        }
                                                                                    </div>
                                                                                </li>
                                                                                })}
                                                                                {
                                                                                    [Status.CREATED, Status.IN_PROGRESS, Status.FULFILLED].map((fulfillmentStatus) => {
                                                                                        // console.log('checking2...',fulfillmentStatus)
                                                                                        return null
                                                                                        if(!statusLog.some((log:any) => log.status === fulfillmentStatus)){
                                                                                            console.log('yupppp')
                                                                                        }
                                                                                        return (!(statusLog.some((log:any) => log.status === fulfillmentStatus)) ? <li>
                                                                                            <div className="relative pb-16">
                                                                                                {/* lines */}
                                                                                                {fulfillmentStatus !==  Status.FULFILLED && <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true" />}
                                                                                                <div className="relative flex space-x-3">
                                                                                                    <div> <span className='h-8 w-8 bg-gray-300 rounded-full flex items-center justify-center'></span> </div>
                                                                                                    <div className="min-w-0 flex-1  flex justify-between space-x-4">
                                                                                                        <div> <p className="text-lg capitalize text-gray-500"> {fulfillmentStatus} </p></div>
                                                                                                    </div>
                                                                                                </div>
                                                                                            </div>
                                                                                        </li> : null)
                                                                                    })
                                                                                }
                                                                            </ul>
                                                                        </div>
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
                                                <div className="flex-shrink-0 border-t border-gray-200 px-4 py-5 sm:px-6">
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
