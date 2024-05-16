import { Dialog, Transition } from "@headlessui/react";
import moment from "moment";
import { Fragment } from "react";
import { Status } from '../../constants/orders.constants';


const TrackingDialogModal = (pageProps:any) => {
    //console.log(pageProps   ,`pageProps`)
    const setShowTrackingModal =  pageProps.setShowTrackingModal;
    const statusesArray = pageProps.statusesArray;
    const showTrackingModal = pageProps.showTrackingModal;
    const selectedTrackingItem = pageProps.selectedTrackingItem;

    return(
        <div>
             <Transition.Root show={showTrackingModal} as={Fragment}>
                    <Dialog as="div" className="fixed z-30 inset-0"
                        onClose={() => {
                            setShowTrackingModal(false);
                        }}
                    >
                        <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                            <Transition.Child
                                as={Fragment}
                                enter="ease-out duration-300"
                                enterFrom="opacity-0"
                                enterTo="opacity-100"
                                leave="ease-in duration-200"
                                leaveFrom="opacity-100"
                                leaveTo="opacity-0"
                            >
                                <Dialog.Overlay className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
                            </Transition.Child>

                            {/* This element is to trick the browser into centering the modal contents. */}
                            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">
                                &#8203;
                            </span>
                            <Transition.Child
                                as={Fragment}
                                enter="ease-out duration-300"
                                enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                                enterTo="opacity-100 translate-y-0 sm:scale-100"
                                leave="ease-in duration-200"
                                leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                                leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                            >
                                <div className="relative inline-block transform transition-all lg:mt-24 w-[48rem] h-[34rem] bg-white rounded-lg text-left overflow-hidden shadow-xl fixed overflow-y-scroll">
                                    <div className="flex bg-surface items-start justify-between p-6 rounded-t">
                                        <div className='text-xl items-center lg:ml-6 justify-center font-medium leading-normal text-gray-800'>
                                            Track Your Item
                                        </div>
                                        <button
                                            type="button"
                                            className="btn-close box-content mr-5 w-4 h-4 p-1 text-black border-none rounded-none opacity-50 focus:shadow-none focus:outline-none focus:opacity-100 hover:text-black hover:opacity-75 hover:no-underline"
                                            onClick={() => {
                                                setShowTrackingModal(false);
                                            }}
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </button>
                                    </div>
                                    <div className="flex items-start justify-between p-2 border-solid  border-blueGray-200 rounded-t">
                                        <div>
                                            <div className="lg:ml-16 p-2">
                                                {selectedTrackingItem?.itemInfo?.itemDisplayId || selectedTrackingItem?.itemDisplayId ? <div className="text-lg  font-normal"><span className="text-md text-gray-500">Item Id: </span>{selectedTrackingItem?.itemInfo?.itemDisplayId || selectedTrackingItem?.itemDisplayId}</div> : null}
                                            </div>
                                            <div className="lg:ml-16 p-2">
                                               {selectedTrackingItem?.itemInfo?.itemName || selectedTrackingItem?.itemName ? <div className="text-lg  font-normal"><span className="text-md text-gray-500">Item Name: </span>{selectedTrackingItem?.itemInfo?.itemName || selectedTrackingItem?.itemName}</div> : null}
                                            </div>
                                            <div className="flow-root mt-6 lg:ml-16">
                                                <ul role="list" className="">
                                                    {/* create section */}
                                                    {statusesArray?.created?.length > 0 ? statusesArray?.created?.map((event: any, eventIdx: any) => (
                                                        <li key={eventIdx} className=''>
                                                            {/* <div className={statusesArray?.created?.length == 1 ? "relative pb-4" : event.subStatus ? "relative pb-5" : statusesArray?.inProgress?.length > 0 ? event.subStatus || event.subStatus == "" ? "relative pb-0" : "relative pb-3" : statusesArray?.cancelled?.length > 0 ? "relative pb-2" : "relative"}> */}
                                                            <div className={statusesArray?.created?.length == 1 ? "relative pb-9" : event.subStatus ? "relative pb-10" : statusesArray?.inProgress?.length > 0 ? event.subStatus || event.subStatus == "" ? "relative pb-0" : "relative pb-2" : statusesArray?.cancelled?.length > 0 ? "relative pb-10" : "relative"}>
                                                                {/* lines */}
                                                                <span className={statusesArray?.cancelled?.length > 0 ? "absolute top-4 left-4 -ml-px h-4 z-10 w-0.5 bg-indigo-500" : "absolute top-4 left-4 -ml-px h-full z-0 w-0.5 bg-gray-200"} aria-hidden="true" />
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
                                                                        <p className="text-sm pb-2 text-gray-500">{moment.unix(event?.updatedAt).format('lll')}</p>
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
                                                                    <div className={statusesArray?.inProgress?.length == 1 ? "relative pb-9" : event.subStatus ? "relative pb-10" : statusesArray?.fulfilled?.length > 0 ? event.subStatus || event.subStatus == "" ? "relative pb-0" : "relative pb-2" : statusesArray?.cancelled?.length > 0 ? "relative pb-10" : "relative"}>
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
                                                                                        {event?.status}
                                                                                    </p>
                                                                                    <p className="text-sm pb-2  text-gray-500">{moment.unix(event?.updatedAt).format('lll')}</p>
                                                                                </div>
                                                                            </div>
                                                                            :
                                                                            null}
                                                                        {event?.subStatus ?
                                                                            <div>
                                                                                <span className="absolute top-0 left-4 -ml-px w-0.5 h-full bg-indigo-500 mb-3" aria-hidden="true" />
                                                                                <div className="absolute flex space-x-3 items-center justify-center">

                                                                                    {eventIdx === statusesArray?.inProgress?.length - 1 && statusesArray?.fulfilled?.length === 0 ? <span className=' ml-2.5 h-3 w-3 z-10  bg-indigo-500 rounded-full'></span> : null}

                                                                                    <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                                                                                        <p className={eventIdx === statusesArray?.inProgress?.length - 1 && statusesArray?.fulfilled?.length == 0 ? "text-sm text-gray-500 capitalize ml-1.5 font-bold" : "text-sm ml-10  text-gray-500 capitalize"}>
                                                                                            {event?.subStatus + ", " + moment.unix(event?.updatedAt).format('lll')}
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
                                                                                    <p className="text-lg capitalize">
                                                                                        {event?.status === Status.IN_PROGRESS ? "In Progress" : null}
                                                                                    </p>
                                                                                    <p className="text-sm pb-2 text-gray-500">{moment.unix(event?.updatedAt).format('lll')}</p>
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
                                                                                        <p className={eventIdx === statusesArray?.inProgress?.length - 1 && statusesArray?.fulfilled?.length == 0 && statusesArray?.cancelled?.length == 0 ? "text-sm text-gray-500 capitalize ml-1.5 font-bold" : "text-sm ml-10 text-gray-500 capitalize"}>
                                                                                            {event?.subStatus + ", " + moment.unix(event?.updatedAt).format('lll')}
                                                                                        </p>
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
                                                            {statusesArray?.fulfilled?.length > 0 ? statusesArray?.fulfilled?.map((event: any, eventIdx: any) => (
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
                                                                                            {event?.status}
                                                                                        </p>
                                                                                        <p className="text-sm  pb-2  text-gray-500">{moment.unix(event?.updatedAt).format('lll')}</p>
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                            : null}
                                                                        {event?.subStatus ?
                                                                            <div>
                                                                                <div className="min-w-0 flex-1 -mt-2 flex justify-between space-y-4">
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
                                                                    <div className={event.subStatus ? "relative pb-10" : "relative pb-2"}>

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
                                                                                        {event?.status}
                                                                                    </p>
                                                                                    <p className="text-sm  text-gray-500">{moment.unix(event?.updatedAt).format('lll')}</p>
                                                                                </div>
                                                                            </div>
                                                                            : null}
                                                                        {event?.subStatus ?
                                                                            <div>
                                                                                {/* <span className="absolute  top-0 left-4 -ml-px w-0.5 -mt-1 h-full bg-red-500" aria-hidden="true" /> */}

                                                                                <div className="absolute flex space-x-3 items-center justify-center">

                                                                                    {eventIdx === statusesArray?.cancelled?.length - 1 && statusesArray?.refund?.length === 0 ? <span className=' ml-2.5 h-3 w-3 z-10  bg-red-500 rounded-full'></span> : null}

                                                                                    <div className="min-w-0 flex-1 -mt-6 pt-1.5 flex justify-between space-x-4">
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
                            </Transition.Child>
                        </div>
                    </Dialog>
           </Transition.Root>
        </div>
    )
}

export default TrackingDialogModal;