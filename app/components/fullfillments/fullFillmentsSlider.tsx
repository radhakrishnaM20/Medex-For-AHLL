/* This example requires Tailwind CSS v2.0+ */
import { Fragment } from 'react'
import { Dialog, Transition } from '@headlessui/react'
import moment from 'moment';

import { Status } from '../../constants/orders.constants';
import { medexFulfillmentDisplayName } from '../../models/MedexOrder';



export default function FullfillmentSlider({ show,
    setShow, selectedTrackingItem, statusesArray }: any) {
console.log(selectedTrackingItem, statusesArray ,"fullll")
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
                                                <Dialog.Title className="text-lg font-medium text-gray-700 pt-4">Track Your Item!</Dialog.Title>
                                            </div>
                                            <div className="mt-1">
                                                <p className="text-sm text-indigo-300">
                                                </p>
                                            </div>
                                        </div>
                                        <div className="relative flex-1 py-4  ">
                                            {/* Replace with your content */}

                                            <form className="flex h-full flex-col bg-white shadow-xl">
                                                <div className="flex-1">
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
                                                                                {/* create section */}
                                                                                {statusesArray?.created?.length > 0 ? statusesArray?.created?.map((event: any, eventIdx: any) => (
                                                                                    <li key={eventIdx} className=''>
                                                                                        {/* <div className={statusesArray?.created?.length == 1 ? "relative pb-4" : event.subStatus ? "relative pb-5" : statusesArray?.inProgress?.length > 0 ? event.subStatus || event.subStatus == "" ? "relative pb-0" : "relative pb-3" : statusesArray?.cancelled?.length > 0 ? "relative pb-2" : "relative"}> */}
                                                                                        <div className={statusesArray?.created?.length == 1 ? "relative pb-9" : event.subStatus ? "relative pb-10" : statusesArray?.inProgress?.length > 0 ? event.subStatus || event.subStatus == "" ? "relative pb-0" : "relative pb-2" : statusesArray?.cancelled?.length > 0 ? "relative pb-10" : "relative"}>
                                                                                            {/* lines */}
                                                                                            <span className={statusesArray?.cancelled?.length > 0 ? "absolute top-4 left-2 -ml-px h-4 z-10 w-0.5 bg-indigo-500" : "absolute top-4 left-4 -ml-px h-full z-0 w-0.5 bg-gray-200"} aria-hidden="true" />
                                                                                            {eventIdx == 0 ? <div className="relative flex space-x-3 z-20">
                                                                                                <div className="">
                                                                                                    {
                                                                                                        event?.status == Status.CREATED ?
                                                                                                            <span className="absolute mt-4 top-4 left-4 -ml-px w-0.5 h-4 z-0 bg-indigo-500" aria-hidden="true" />
                                                                                                            :
                                                                                                            null
                                                                                                    }
                                                                                                    <span className={event?.status == Status.CREATED ? 'h-8 w-8 bg-indigo-500 rounded-full flex items-center justify-center ' : 'h-8 w-8 bg-gray-300 rounded-full flex items-center justify-center'}>

                                                                                                        {
                                                                                                            event?.status == Status.CREATED ?
                                                                                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                                                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                                                                                </svg>
                                                                                                                :
                                                                                                                null
                                                                                                        }
                                                                                                    </span>
                                                                                                </div>
                                                                                                <div className="min-w-0 flex-1  flex justify-center flex-col ">
                                                                                                    <p className="text-lg capitalize">
                                                                                                        {event?.status}
                                                                                                    </p>
                                                                                                    <p className="text-sm text-gray-500">{moment.unix(event?.updatedAt).format('lll')}</p>
                                                                                                </div>
                                                                                            </div>
                                                                                                :
                                                                                                null}
                                                                                            {
                                                                                                event?.subStatus ?
                                                                                                    <div>
                                                                                                        <span className="absolute top-0 left-4 -ml-px w-0.5 h-full bg-indigo-500 mb-3" aria-hidden="true" />
                                                                                                        <div className="absolute flex space-x-3 items-center justify-center">

                                                                                                            {eventIdx === statusesArray?.created?.length - 1 && statusesArray?.inProgress?.length === 0 && statusesArray?.cancelled?.length == 0 ? <span className=' ml-2.5 h-3 w-3 z-10  bg-indigo-500 rounded-full'></span> : null}

                                                                                                            <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                                                                                                                <p className={eventIdx === statusesArray?.created?.length - 1 && statusesArray?.inProgress?.length == 0 && statusesArray?.cancelled?.length == 0 ? "text-sm text-gray-500 capitalize ml-1.5 font-bold" : "text-sm ml-10 text-gray-500 capitalize"}>
                                                                                                                    {event?.subStatus + ", " + moment.unix(event?.updatedAt).format('lll')}
                                                                                                                </p>
                                                                                                            </div>

                                                                                                        </div>
                                                                                                    </div>
                                                                                                    :
                                                                                                    <div><span className="absolute  top-4 left-4 -ml-px w-0.5 h-full z-0 bg-indigo-500" aria-hidden="true" /></div>
                                                                                            }
                                                                                        </div>
                                                                                    </li>
                                                                                ))
                                                                                    :
                                                                                    <li>
                                                                                        <div className="relative pb-16">
                                                                                            {/* lines */}
                                                                                            <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true" />
                                                                                            <div className="relative flex space-x-3">
                                                                                                <div> <span className='h-8 w-8 bg-gray-300 rounded-full flex items-center justify-center'></span> </div>
                                                                                                <div className="min-w-0 flex-1  flex justify-between space-x-4">
                                                                                                    <div> <p className="text-md text-gray-500"> Created </p></div>
                                                                                                </div>
                                                                                            </div>
                                                                                        </div>
                                                                                    </li>}
                                                                                {/* in Progress Section */}
                                                                                {statusesArray?.cancelled?.length == 0 ?
                                                                                    <>
                                                                                        {statusesArray?.inProgress?.length > 0 ? statusesArray?.inProgress?.map((event: any, eventIdx: any) => (
                                                                                            <li key={eventIdx} className='relative'>
                                                                                                <div className={statusesArray?.inProgress?.length == 1 ? "relative pb-9" : event.subStatus ? "relative pb-3" : statusesArray?.fulfilled?.length > 0 ? event.subStatus || event.subStatus == "" ? "relative pb-0" : "relative pb-2" : statusesArray?.cancelled?.length > 0 ? "relative pb-10" : "relative"}>
                                                                                                    {/* <div className={statusesArray?.created?.length == 1 ? "relative pb-3" : event.subStatus ? "relative pb-10" : statusesArray?.inProgress?.length > 0 ? event.subStatus || event.subStatus == "" ? "relative pb-0" : "relative pb-6" : statusesArray?.cancelled?.length > 0 ? "relative pb-2" : "relative"}></div> */}
                                                                                                    {/* lines */}
                                                                                                    <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true" />
                                                                                                    {eventIdx == 0 ?
                                                                                                        <div className="relative flex space-x-3 z-40">
                                                                                                            <div>
                                                                                                                {event?.status == Status.IN_PROGRESS ?
                                                                                                                    <span className="absolute mt-4 top-4 left-4 -ml-px w-0.5 h-10 z-0 bg-indigo-500" aria-hidden="true" />
                                                                                                                    :
                                                                                                                    null}
                                                                                                                <span className={event?.status == Status.IN_PROGRESS ? 'h-8 w-8 bg-indigo-500 rounded-full flex items-center justify-center ' : 'h-8 w-8 bg-gray-300 rounded-full flex items-center justify-center'}>

                                                                                                                    {event?.status == Status.IN_PROGRESS ?
                                                                                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                                                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                                                                                        </svg>
                                                                                                                        :
                                                                                                                        null}
                                                                                                                </span>
                                                                                                            </div>
                                                                                                            <div className="min-w-0 flex-1 flex justify-center flex-col ">
                                                                                                                <p className="text-lg capitalize">
                                                                                                                    {medexFulfillmentDisplayName(event?.status)}
                                                                                                                </p>
                                                                                                                <p className="text-sm pb-2  text-gray-500">{moment.unix(event?.updatedAt).format('lll')}</p>
                                                                                                            </div>
                                                                                                        </div>
                                                                                                        :
                                                                                                        null}
                                                                                                    {event?.subStatus ?
                                                                                                        <div>
                                                                                                            <span className="absolute top-0 left-4 -ml-px w-0.5 h-full bg-indigo-500 mb-3" aria-hidden="true" />
                                                                                                            <div className="flex space-x-3  items-center justify-center">

                                                                                                                {eventIdx === statusesArray?.inProgress?.length - 1 && statusesArray?.fulfilled?.length === 0 ? <span className=' ml-2.5 h-3 w-3 z-10  bg-indigo-500 rounded-full'></span> : null}

                                                                                                                <div className="min-w-0 flex-1 justify-between flex-col">
                                                                                                                    <p className={eventIdx === statusesArray?.inProgress?.length - 1 && statusesArray?.fulfilled?.length == 0 ? "text-sm text-gray-900 capitalize ml-1.5 font-bold" : "text-sm  ml-10  text-gray-900 capitalize"}>
                                                                                                                        {event?.subStatus + ", " } <p >{moment.unix(event?.updatedAt).format('lll')}</p>
                                                                                                                    </p>
                                                                                                                   
                                                                                                                   
                                                                                                                </div>

                                                                                                            </div>
                                                                                                        </div>
                                                                                                        : <div><span className="absolute  top-4 left-4 -ml-px w-0.5 h-full z-0 bg-indigo-500" aria-hidden="true" /></div>
                                                                                                    }
                                                                                                </div>
                                                                                            </li>
                                                                                        )) :
                                                                                            <li>
                                                                                                {/* <div className={statusesArray?.created.length > 1 ? "relative pt-2" : "relative pt-16"}> */}
                                                                                                <div className={statusesArray?.created.length > 1 ? "relative" : "relative mt-6"}>
                                                                                                    {/* lines */}
                                                                                                    <span className="absolute bottom-4 left-4 z-0 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true" />
                                                                                                    <div className="relative flex space-x-3">
                                                                                                        <div>
                                                                                                            <span className='h-8 w-8 bg-gray-300 rounded-full flex items-center justify-center z-40'></span>
                                                                                                        </div>
                                                                                                        <div className="min-w-0 flex-1  flex justify-between space-x-4">
                                                                                                            <p className="text-md text-gray-500">

                                                                                                                In Progress
                                                                                                            </p>
                                                                                                        </div>
                                                                                                    </div>
                                                                                                </div>
                                                                                            </li>}
                                                                                    </>
                                                                                    :
                                                                                    statusesArray?.inProgress?.length > 0 ? statusesArray?.inProgress?.map((event: any, eventIdx: any) => (
                                                                                        <div key={eventIdx}>
                                                                                            <li>
                                                                                                {/* <div className={statusesArray?.inProgress?.length == 1 ? "relative pb-9" : event.subStatus ? "relative pb-10" : statusesArray?.fulfilled?.length > 0 ? event.subStatus || event.subStatus == "" ? "relative pb-0" : "relative pb-6" : statusesArray?.cancelled?.length > 0 ? "relative pb-2" : "relative"}> */}
                                                                                                <div className={statusesArray?.inProgress?.length == 1 ? "relative pb-9" : event.subStatus ? "relative pb-10" : statusesArray?.fulfilled?.length > 0 ? event.subStatus || event.subStatus == "" ? "relative pb-0" : "relative pb-2" : statusesArray?.cancelled?.length > 0 ? "relative pb-2" : "relative"}>
                                                                                                    {/* lines */}
                                                                                                    <span className={statusesArray?.cancelled?.length > 0 ? "absolute top-4 left-4 -ml-px h-full z-10 w-0.5 bg-indigo-500" : "absolute top-4 left-4 -ml-px h-full z-0 w-0.5 bg-gray-200"} aria-hidden="true" />
                                                                                                    {eventIdx == 0 ?
                                                                                                        <div className="relative flex space-x-3 z-40">
                                                                                                            {/* check Icon  */}
                                                                                                            <div>
                                                                                                                {event?.status == Status.IN_PROGRESS ? <span className="absolute mt-4 top-4 left-4 -ml-px w-0.5 h-20 z-10 bg-indigo-500" aria-hidden="true" /> : null}

                                                                                                                <span className={event?.status == Status.IN_PROGRESS ? 'h-8 w-8 bg-indigo-500 rounded-full flex items-center justify-center ' : 'h-8 w-8 bg-gray-300 rounded-full flex items-center justify-center '}>
                                                                                                                    {event?.status == Status.IN_PROGRESS ? <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                                                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                                                                                    </svg> : null}
                                                                                                                </span>
                                                                                                            </div>
                                                                                                            {/* main status  */}
                                                                                                            <div className="min-w-0 flex-1 flex-col">
                                                                                                                <p className="text-lg  capitalize">
                                                                                                                    {event?.status === Status.IN_PROGRESS ? "In Progress" : null}
                                                                                                                </p>
                                                                                                            </div>
                                                                                                            <div>
                                                                                                                <p className="text-sm mt-1 text-gray-500">{moment.unix(event?.updatedAt).format('lll')}</p>

                                                                                                            </div>
                                                                                                        </div>
                                                                                                        :
                                                                                                        null}
                                                                                                    {event?.subStatus ?
                                                                                                        <div>
                                                                                                            <span className="absolute -top-5 left-4 -ml-px w-0.5 h-full bg-indigo-500" aria-hidden="true" />
                                                                                                            <div className="absolute flex space-x-3 items-center justify-center">

                                                                                                                {eventIdx === statusesArray?.inProgress?.length - 1 && statusesArray?.fulfilled?.length == 0 && statusesArray?.cancelled?.length == 0 ? <span className=' ml-2.5 h-3 w-3 z-10  bg-indigo-500 rounded-full'></span> : null}

                                                                                                                <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                                                                                                                    <p className={eventIdx === statusesArray?.inProgress?.length - 1 && statusesArray?.fulfilled?.length == 0 && statusesArray?.cancelled?.length == 0 ? "text-sm text-gray-500 capitalize ml-1.5 font-bold" : "text-sm ml-12 text-gray-500 capitalize"}>
                                                                                                                        {event?.subStatus + ","}    
                                                                                                                    </p>
                                                                                                                    <p className="text-sm ml-10 text-gray-500 capitalize">{ moment.unix(event?.updatedAt).format('lll')}</p>
                                                                                                                </div>
                                                                                                            </div>
                                                                                                        </div>
                                                                                                        :
                                                                                                        null}
                                                                                                </div>
                                                                                            </li>
                                                                                        </div>
                                                                                    )) :
                                                                                        null}
                                                                                {/*fulfilled Section */}
                                                                                {statusesArray?.cancelled?.length == 0 ?
                                                                                    <div>
                                        

                                                                                        {
                                                                                             statusesArray?.notFulfilled?.length > 0 ? statusesArray?.notFulfilled?.map((event: any, eventIdx: any) => (
                                                                                                <li key={eventIdx}>
                                                                                                    <div className="relative ">
                                                                                                        {eventIdx == 0 ?
                                                                                                            <div className="relative flex space-x-3">
                                                                                                                <div>
                                                                                                                    <span
                                                                                                                        className={event?.status == Status.NOT_FULFILLED ? 'h-8 w-8 z-40 bg-indigo-500 rounded-full flex items-center justify-center ' : 'h-8 w-8 bg-gray-300 rounded-full flex items-center justify-center '}
                                                                                                                    >
                                                                                                                        {
                                                                                                                            event?.status == Status.NOT_FULFILLED ?
                                                                                                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                                                                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                                                                                                </svg>
                                                                                                                                :
                                                                                                                                null}
                                                                                                                    </span>
                                                                                                                </div>
                                                                                                                <div className="min-w-0 flex-1 flex justify-between space-x-4">
                                                                                                                    <div>
                                                                                                                        <p className="text-lg capitalize">
                                                                                                                           {medexFulfillmentDisplayName(event?.status)} 
                                                                                                                        </p>
                                                                                                                        <p className="text-sm  pb-2  text-gray-500">{moment.unix(event?.updatedAt).format('lll')}</p>
                                                                                                                    </div>
                                                                                                                </div>
                                                                                                            </div>
                                                                                                            : null}
                                                                                                        {event?.subStatus ?
                                                                                                            <div>
                                                                                                                <div className="min-w-0 flex-1 mt-2 flex justify-between space-y-4">
                                                                                                                    <p className={eventIdx === statusesArray?.notFulfilled?.length - 1 ? "text-sm text-gray-500 capitalize lg:ml-10 font-bold" : "text-sm ml-10 text-gray-500 capitalize"}>
                                                                                                                        {event?.subStatus + ", " + moment.unix(event?.updatedAt).format('lll')}
                                                                                                                    </p>
                                                                                                                </div>
                                                                                                            </div>
                                                                                                            : null}
                                                                                                    </div>
                                                                                                </li>
                                                                                            )):


                                                                                        statusesArray?.fulfilled?.length > 0 ? statusesArray?.fulfilled?.map((event: any, eventIdx: any) => (
                                                                                            <li key={eventIdx}>
                                                                                                <div className="relative ">
                                                                                                    {eventIdx == 0 ?
                                                                                                        <div className="relative flex space-x-3">
                                                                                                            <div>
                                                                                                                <span
                                                                                                                    className={event?.status == Status.FULFILLED ? 'h-8 w-8 z-40 bg-indigo-500 rounded-full flex items-center justify-center ' : 'h-8 w-8 bg-gray-300 rounded-full flex items-center justify-center '}
                                                                                                                >
                                                                                                                    {
                                                                                                                        event?.status == Status.FULFILLED ?
                                                                                                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                                                                                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                                                                                            </svg>
                                                                                                                            :
                                                                                                                            null}
                                                                                                                </span>
                                                                                                            </div>
                                                                                                            <div className="min-w-0 flex-1 flex justify-between space-x-4">
                                                                                                                <div>
                                                                                                                    <p className="text-lg capitalize">
                                                                                                                        {medexFulfillmentDisplayName(event?.status)}
                                                                                                                    </p>
                                                                                                                    <p className="text-sm  pb-2  text-gray-500">{moment.unix(event?.updatedAt).format('lll')}</p>
                                                                                                                </div>
                                                                                                            </div>
                                                                                                        </div>
                                                                                                        : null}
                                                                                                    {event?.subStatus ?
                                                                                                        <div>
                                                                                                            <div className="min-w-0 flex-1 mt-2 flex justify-between space-y-4">
                                                                                                                <p className={eventIdx === statusesArray?.fulfilled?.length - 1 ? "text-sm text-gray-500 capitalize lg:ml-10 font-bold" : "text-sm ml-10 text-gray-500 capitalize"}>
                                                                                                                    {event?.subStatus + ", " + moment.unix(event?.updatedAt).format('lll')}
                                                                                                                </p>
                                                                                                            </div>
                                                                                                        </div>
                                                                                                        : null}
                                                                                                </div>
                                                                                            </li>
                                                                                        )) :
                                                                                            <li>
                                                                                                {/* if fulfilled data not available */}
                                                                                                <div className={statusesArray?.inProgress.length > 1 ? "relative pt-6" : statusesArray?.inProgress.length == 1 ? "relative  mt-3" : "relative pt-14 mt-3"}>
                                                                                                    {/* statusesArray?.created?.length == 0 ? "" : */}
                                                                                                    {/* lines */}
                                                                                                    <span className="absolute bottom-4 z-0 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true" />
                                                                                                    <div className="relative flex space-x-3">
                                                                                                        {/* circle */}
                                                                                                        <span className='h-8 w-8 bg-gray-300 rounded-full flex items-center justify-center z-40'></span>
                                                                                                        <div className="min-w-0 flex-1  flex justify-between space-x-4">
                                                                                                            <p className="text-md text-gray-500">
                                                                                                                Fulfilled
                                                                                                            </p>
                                                                                                        </div>
                                                                                                    </div>
                                                                                                </div>
                                                                                            </li>
                                                                                        }
                                                                                    </div> : <div>
                                                                                        {statusesArray?.cancelled?.length > 0 ? statusesArray?.cancelled?.map((event: any, eventIdx: any) => (
                                                                                            <li key={eventIdx}>
                                                                                                <div className={event.subStatus ? "relative mt-3 mb-3 pb-10" : "relative pb-2 mt-5"}>

                                                                                                    {/* <span className={statusesArray?.refund?.length > 0 ? "absolute top-4 left-4 -ml-px h-14 w-0.5 bg-red-400" : "absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200"} aria-hidden="true" /> */}

                                                                                                    {eventIdx == 0 ?
                                                                                                        <div className="relative flex space-x-3 z-40">
                                                                                                            <div>
                                                                                                                {/* {event?.status == Status.CANCELLED ? <span className="absolute mt-4 top-4 left-4 -ml-px w-0.5 h-16 z-0 bg-red-500" aria-hidden="true" /> : null} */}
                                                                                                                <span
                                                                                                                    className={event?.status == Status.CANCELLED ? 'h-8 w-8 bg-red-500 rounded-full flex items-center justify-center ' : 'h-8 w-8 bg-gray-300 rounded-full flex items-center justify-center '}

                                                                                                                >
                                                                                                                    {event?.status == Status.CANCELLED ? <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" viewBox="0 0 20 20" fill="currentColor">
                                                                                                                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                                                                                                    </svg> : null}
                                                                                                                </span>
                                                                                                            </div>
                                                                                                            <div className="min-w-0 flex-1  flex justify-center flex-col ">
                                                                                                                <p className="text-lg capitalize">
                                                                                                                    {event?.status }
                                                                                                                </p>
                                                                                                                <p className="text-sm text-gray-500">{moment.unix(event?.updatedAt).format('lll')}</p>
                                                                                                            </div>
                                                                                                        </div>
                                                                                                        : null}
                                                                                                    {event?.subStatus ?
                                                                                                        <div>
                                                                                                            {/* <span className="absolute  top-0 left-4 -ml-px w-0.5 -mt-1 h-full bg-red-500" aria-hidden="true" /> */}

                                                                                                            <div className="absolute flex space-x-3 items-center justify-center">

                                                                                                                {eventIdx === statusesArray?.cancelled?.length - 1 && statusesArray?.refund?.length === 0 ? <span className=' ml-2.5 h-3 w-3 z-10  bg-red-500 rounded-full'></span> : null}

                                                                                                                <div className="min-w-0 flex-1 mt-4 pt-1.5 flex justify-between space-x-4">
                                                                                                                    <p className={eventIdx === statusesArray?.cancelled?.length - 1 && statusesArray?.refund?.length == 0 ? "text-sm text-gray-500 capitalize ml-1.5 font-bold" : "text-sm ml-10 text-gray-500 capitalize"}>
                                                                                                                        {event?.subStatus + ", " + moment.unix(event?.updatedAt).format('lll')}
                                                                                                                    </p>
                                                                                                                </div>
                                                                                                            </div>
                                                                                                        </div>
                                                                                                        : null}
                                                                                                </div>
                                                                                            </li>
                                                                                        ))
                                                                                            :
                                                                                            <li>
                                                                                                <div className={statusesArray?.cancelled?.length > 0 && statusesArray?.refund?.length === 0 ? 'relative pt-16' : 'relative pt-20'}>

                                                                                                    <span className="absolute bottom-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true" />

                                                                                                    <div className="relative flex space-x-3">
                                                                                                        <div>
                                                                                                            <span className='h-8 w-8 bg-gray-300 rounded-full flex items-center justify-center '>
                                                                                                            </span>
                                                                                                        </div>
                                                                                                        <div className="min-w-0 flex-1  flex justify-between space-x-4">
                                                                                                            <p className="text-md text-gray-500">
                                                                                                                Cancelled
                                                                                                            </p>
                                                                                                        </div>
                                                                                                    </div>
                                                                                                </div>
                                                                                            </li>
                                                                                        }
                                                                                    </div>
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
