import React, { useEffect, useRef, useState } from 'react'
import { Fragment } from 'react'
import { Dialog, Transition } from '@headlessui/react'
import Router from 'next/router'
import moment from "moment";
import { Disclosure } from '@headlessui/react'
import { ChevronDownIcon } from '@heroicons/react/outline'
import axios from "axios";
import { DateRangePickerComponent } from '@syncfusion/ej2-react-calendars';
import "/node_modules/@syncfusion/ej2-base/styles/material.css";
import "/node_modules/@syncfusion/ej2-buttons/styles/material.css";
import "/node_modules/@syncfusion/ej2-lists/styles/material.css";
import "/node_modules/@syncfusion/ej2-inputs/styles/material.css";
import "/node_modules/@syncfusion/ej2-popups/styles/material.css";
import "/node_modules/@syncfusion/ej2-react-calendars/styles/material.css";
import paymentsService from '../../services/payments.service';
import { toast } from 'react-toastify';


function classNames(...classes: any) {
    return classes.filter(Boolean).join(' ')
}

const Mainbody = () => {
    let newData: any = {}
    const [open, setOpen] = useState<any>(false)
    const [dailogData, setDailogData] = useState<any>()
    const [SelectedValue, setSelectedValue] = useState<any>()
    const [orders, setOrders] = useState<any>()
    const [from, setFrom] = useState<any>()
    const [to, setTo] = useState<any>()
    const [totalOrders, setTotalOrders] = useState<any>()


    const count = useRef(1);
    let itemsPerPage = 10;
    let orderedData: any = [];
    const setSelectDate = (e: any) => {
        let dateRange = e.target.value;
        console.log("daterange", dateRange)
        if (dateRange) {
            orderedData = [];
            const params = { from: moment(dateRange[0]).unix(), to: moment(dateRange[1]).add(24, "hours").unix() };
            setFrom(moment(dateRange[0]).unix())
            setTo(moment(dateRange[1]).add(24, "hours").unix())
            console.log('from && to', from, to)
            listOrders('firstPage',params)
        }
    }

    useEffect(() => {
        listOrders('firstPage');
    }, [])

    const listOrders = (action: any, params: any = {}) => {
        if (action === "firstPage") {
            count.current = 1;
        }
        else if (action === "lastPage") {
            count.current = totalOrders % itemsPerPage == 0 ? Math.floor((totalOrders / itemsPerPage)) : Math.floor((totalOrders / itemsPerPage)) + 1;
        }
        else if (action === "nextPage") {
            const endPage = Math.floor(totalOrders / itemsPerPage);

            (count.current == (totalOrders % itemsPerPage == 0 ? endPage : endPage + 1)) ?
                (totalOrders % itemsPerPage == 0 ? endPage : endPage + 1) :
                count.current = count.current + 1;
        }
        else {
            count.current == 1 ? 1 : count.current = count.current - 1;
        }
        params['skip'] = (count.current - 1) * itemsPerPage;
        params['limit'] = itemsPerPage;
        if (from && to) {
            params['from'] = from
            params['to'] = to
        }
        // const params = { from: 1646649323, to: Math.floor(Date.now() / 1000) , skip:pageIndex*limit , limit:10};
        paymentsService.getComOrders(params).then((response: any) => {
            console.log("com orders response1", response);
            setOrders(response?.data?.orders ?? [])
            setTotalOrders(response?.data?.totalDocs)
            console.log("order data1", orders)
            let created = 0, confirmed = 0, inprogress = 0, fulfilled = 0;
            for (let record of orders?.data) {
                if (record.status === "created") created++
                if (record.status === "confirmed") confirmed++
                if (record.status === "inprogress") inprogress++
                if (record.status === "fulfilled") fulfilled++
            }

            const statuses = { created, confirmed, inprogress, fulfilled }
            // data.created = created
            // data.placed = placed
            // data.packed = packed
            // data.shipped = shipped
            // data.delivered = delivered
            // data.completed = completed

            newData = orders;
            orderedData = orders;

        }).catch(err => {
            const message = `Error Fetching com orders`;
            console.log(message, err);
            // toast.error(message);
        })
    }


    const UpdateOrder = () => {
        const data = {
            medexOrderId: dailogData?.medexOrderId,
            update: {
                status: SelectedValue
            }
        }
        paymentsService.getComOrdersUpdate().then((response: any) => {
            console.log('next response', response)
        }
        )
        setOpen(false)
    }

    const TrackOrder = (data: any) => {
        // Router.push(`/ordertarcking/`)
        Router.push({
            pathname: './ordertarcking',
            query: { orderId: data?.medexOrderId }
        })
    }

    const openDailog = (data: any) => {
        setDailogData(data)
        setOpen(true)
    }
    return (
        <div>
            <div className="">
                <div className="mt-6 flex flex-row m-4 sm:w-full">
                    <div className="w-1/4 rounded-xl bg-white overflow-hidden shadow-md">
                        <div>
                            <div className="flex flex-row">
                                <div className="w-6 bg-gray-500 -mb-2"></div>
                                <div className="px-4 py-3">
                                    <div className="font-medium text-4xl mb-2">
                                        {orders?.created}
                                    </div>
                                    <div className="font-sarif text-md pt-2 pb-4">Created</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="w-1/4 rounded-xl bg-white overflow-hidden shadow-md ml-4">
                        <div>
                            <div className="flex flex-row">
                                <div className="w-6 bg-green-600 -mb-2"></div>
                                <div className="px-4 py-2">
                                    <div className="font-medium text-4xl mb-2">{newData?.data?.placed}</div>
                                    <div className="font-sarif text-md pt-2 pb-4">Confirmed</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="w-1/4 rounded-xl bg-white overflow-hidden shadow-md ml-4">
                        <div>
                            <div className="flex flex-row">
                                <div className="background w-6 bg-green-300 -mb-2">
                                    <style>
                                        {`
                                        .background {
                                        background-color:#7fd1b9;
                                         }
                                       `}
                                    </style>
                                </div>
                                <div className="px-4 py-2">
                                    <div className="font-medium text-4xl mb-2">{newData?.data?.packed}</div>
                                    <div className="font-sans text-md pt-2 pb-4">In Progress</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="w-1/4 rounded-xl bg-white overflow-hidden shadow-md ml-4 mr-8">
                        <div>
                            <div className="flex flex-row">
                                <div className="w-6 bg-blue-700 -mb-2"></div>
                                <div className="px-4 py-2">
                                    <div className="font-medium text-4xl mb-2">{newData?.data?.shipped}</div>
                                    <div className="font-sans text-md pt-2 pb-4">Fulfilled</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="flex flex-row justify-between m-2 pt-6">
                <div className="lg:w-60 ml-2">
                    <DateRangePickerComponent placeholder='Select a range' onChange={setSelectDate} />
                </div>
                <div className="flex flex-col">
                    <div
                        className="flex items-center justify-between"
                        aria-label="Pagination"
                    >
                        <div className="hidden sm:block">
                        </div>
                        <div className="flex-1 flex justify-between sm:justify-end">
                            <p className="text-sm text-gray-700 py-2 mr-2">
                                Showing {' '}
                                <span className="font-medium">{(count.current - 1) * itemsPerPage + 1}</span> to {' '}
                                <span className="font-medium">{count.current * itemsPerPage > totalOrders ? totalOrders : count.current * itemsPerPage}</span> of{' '}
                                <span className="font-medium">{totalOrders}</span> results
                            </p>
                            <a
                                href="#"
                                className="py-2 w-24 text-sm flex flex-row items-center justify-center font-medium rounded-md hover- text-decoration:  underline text-indigo-900 hover:text-gray-500 "
                                onClick={() => listOrders("firstPage")}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                                </svg>

                                First Page
                            </a>
                            <a
                                href="#"
                                className="relative inline-flex items-center py-1 px-1 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-200"
                                onClick={() => listOrders("previousPage")}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                                </svg>
                                Previous
                            </a>
                            <a
                                href="#"
                                className="ml-2 relative inline-flex items-center py-1 px-1 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-200"
                                onClick={() => listOrders("nextPage")}
                            >

                                Next
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                                </svg>
                            </a>
                            <a
                                href="#"
                                className="py-1 w-24 text-sm flex flex-row items-center justify-center font-medium rounded-md hover- text-decoration:  underline text-indigo-900 hover:text-gray-500 "
                                onClick={() => listOrders("lastPage")}
                            >
                                Last Page
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                                </svg>
                            </a>
                        </div>
                    </div>
                    {/* <div className="pt-4 flex items-center justify-center">
                        <p className="text-sm text-gray-700">
                            Showing {' '}
                            <span className="font-medium">{(count.current - 1) * itemsPerPage + 1}</span> to {' '}
                        <span className="font-medium">{count.current * itemsPerPage > totalOrders ? totalOrders : count.current * itemsPerPage}</span> of{' '}
                        <span className="font-medium">{totalOrders}</span> results
                        </p>
                    </div> */}
                </div>
            </div>
            <>
                <dl className="space-y-6">
                    {orders?.map((item: any, index: number) => (
                        <Disclosure as="div" key={index}
                            className="w-full pt-6 bg-white border shadow-md rounded-md space-y-6 mt-8 m-4">
                            {({ open }) => (
                                <>
                                    <dt className="text-lg">
                                        <Disclosure.Button
                                            className="text-left w-full flex justify-between font-semibold items-start text-gray-900">
                                            <div className="flex justify-between flex-row">
                                                <div className="sm:px-2 lg:px-10 py-2">
                                                    <div className="font-sarif text-lg font-normal pt-2 pb-1">Order
                                                        Date
                                                    </div>
                                                    <div
                                                        className="font-sans text-md font-extralight pt-1 pb-2">{moment.unix(item?.metaInfo?.createdAt).format('lll')}</div>
                                                </div>
                                                <div className="lg:px-12 sm:px-2 py-2">
                                                    <div
                                                        className="font-sarif text-lg font-normal text-lg font-normal text-md pt-2 pb-1">User
                                                        Name
                                                    </div>
                                                    <div
                                                        className="font-sans text-md font-extralight pt-1 pb-4">{item?.patientInfo?.firstName}{item?.patientInfo?.lastname}</div>
                                                </div>
                                                <div className="lg:px-12 sm:px-2 py-2">
                                                    <div
                                                        className="font-sarif text-lg font-normal text-md pt-2 pb-1">Order
                                                        Id
                                                    </div>

                                                    <div
                                                        className="font-sans text-md font-extralight pt-1 pb-4">{item.medexOrderId}</div>

                                                </div>
                                                <div className="lg:mt-6 lg:ml-6 lg:mr-4 sm:mt-6">
                                                    <ChevronDownIcon
                                                        className={classNames(open ? '-rotate-180' : 'rotate-0', 'h-6 w-6 transform')}
                                                        aria-hidden="true"
                                                    />
                                                </div>
                                            </div>
                                        </Disclosure.Button>
                                    </dt>
                                    <Disclosure.Panel as="dd" className="pr-12">
                                        <div className="flex flex-row w-full justify-between">
                                            <div className="w-full">
                                                <div className="sm:px-2 lg:px-10">
                                                    <div className="font-sans text-xl">Patient Information</div>
                                                    <div className="">
                                                        <div
                                                            className="mt-1 text-sm font-normal text-gray-600"><span className="text-gray-900 font-sarif text-md">Patient-Id: </span>{item?.patientInfo?.patientId}</div>
                                                        <div
                                                            className="mt-1 text-md text-gray-500">{item?.patientInfo?.email},{moment.unix(item?.patientInfo?.dob).format('lll')}, {item?.patientInfo?.gender},  {item?.patientInfo?.phone}</div>
                                                    </div>
                                                </div>
                                                <div className="sm:px-2 lg:px-10 pb-1">
                                                    <div className="font-sans text-xl pt-1">Address</div>
                                                    <div className="">
                                                        <div
                                                            className="mt-1 text-sm text-gray-500"><span className="text-gray-900 font-sarif text-md">Location Name: </span>{item?.location?.locationName}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="sm:px-2 lg:px-10 pb-1">
                                                    <div className="font-sans text-xl pt-1">Item Details</div>
                                                    <div className="">
                                                        <div
                                                            className="mt-1 text-sm text-gray-500"><span className="text-gray-900 font-sarif text-md">Item-Name: </span>{item?.itemDetails?.itemDetailsName}
                                                        </div>
                                                        <div
                                                            className="mt-1 text-sm text-gray-500"><span className="text-gray-900 font-sarif text-md">Item-Specification: </span>{item?.itemDetails?.itemDetailsSpecification}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="sm:px-2 lg:px-10 pb-1">
                                                    <div className="font-sans text-xl pt-1">Order Category Information</div>
                                                    <div className="">
                                                        <div
                                                            className="mt-1 text-sm text-gray-500"><span className="text-gray-900 font-sarif text-md">Order-Id: </span>{item?.orderCategoryInfo?.orderCategoryId}
                                                        </div>
                                                        <div
                                                            className="mt-1 text-sm text-gray-500"><span className="text-gray-900 font-sarif text-md">Order Name:</span>{item?.orderCategoryInfo?.orderCategoryName}
                                                        </div>
                                                        <div
                                                            className="mt-1 text-sm text-gray-500"><span className="text-gray-900 font-sarif text-md">Price: </span>{item?.price}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="lg:mt-20 lg:ml-40">
                                                <button onClick={() => TrackOrder(item)}
                                                    className="cursor:alias mb-8 bg-blue-600 hover:bg-blue-700 text-white font-normal font-sarif py-2 px-2 w-40 border-transparent rounded">Track
                                                    Order
                                                </button>
                                                <button onClick={() => openDailog(item)}
                                                    className="bg-blue-600 mt-4 hover:bg-blue-700 text-white font-normal py-2 px-2 border border-transparent w-40 rounded">Update
                                                    Order
                                                </button>
                                            </div>
                                        </div>
                                    </Disclosure.Panel>
                                </>
                            )}
                        </Disclosure>
                    ))}
                </dl>
                <div className='relative top-0 right-0'>
                    <Transition.Root show={open} as={Fragment}>
                        <Dialog as="div" className="fixed z-10 inset-0 overflow-y-auto" onClose={setOpen}>
                            <div
                                className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                                <Transition.Child
                                    as={Fragment}
                                    enter="ease-out duration-300"
                                    enterFrom="opacity-0"
                                    enterTo="opacity-100"
                                    leave="ease-in duration-200"
                                    leaveFrom="opacity-100"
                                    leaveTo="opacity-0"
                                >
                                    <Dialog.Overlay
                                        className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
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
                                    <div
                                        className="relative inline-block align-bottom bg-white rounded-lg px-20 pt-5 pb-4 text-left overflow-hidden shadow-xl sm:my-8 sm:align-middle sm:max-w-sm sm:w-full sm:p-6">
                                        <div className="">
                                            <div className="space-y-3">
                                                <div
                                                    className="font-sarif font-normal text-gray-500 text-sm tracking-wide">
                                                    <span
                                                        className="font-sarif font-normal text-gray-700 text-sm pr-1 tracking-wide">Order-Id:</span>{dailogData?.medexOrderId}
                                                </div>
                                                <div
                                                    className="font-sarif font-normal text-gray-500 text-sm tracking-wide">
                                                    <span
                                                        className="font-sarif font-normal text-gray-700 text-sm tracking-wide">Order Created At:</span>{moment.unix(dailogData?.metaInfo?.createdAt).format('lll')}
                                                </div>
                                                <div
                                                    className="font-sarif font-normal text-gray-500 text-sm tracking-wide">
                                                    <span
                                                        className="font-sarif font-normal text-gray-700 text-sm tracking-wide">Order Status:</span>{dailogData?.status}
                                                </div>
                                            </div>
                                            <div className="space-y-3 font-sarif font-normal font-lg mt-3 mb-1">Updated
                                                Your Status Below:
                                            </div>
                                            <select
                                                // value={selectedValue}
                                                onChange={e => setSelectedValue(e.target.value)}
                                                className="form-select appearance-none
      block
      w-full
      px-3
      py-1.5
      text-base
      font-normal
      text-gray-700
      bg-white bg-clip-padding bg-no-repeat
      border border-solid border-gray-300
      rounded
      transition
      ease-in-out
      mt-3
      focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"
                                                aria-label="Default select example">
                                                <option selected>choose Status</option>
                                                <option value="CREATED">Created</option>
                                                <option value="PLACED">Confirmed</option>
                                                <option value="PACKED">In Progress</option>
                                                <option value="SHIPPED">Fulfilled</option>
                                            </select>
                                            <div className="mt-5 sm:mt-6">
                                                <button
                                                    type="button"
                                                    onClick={UpdateOrder}
                                                    className="bg-transparent hover:bg-blue-500 text-blue-700 font-semibold hover:text-white py-1 px-1 border border-blue-500 hover:border-transparent inline-flex justify-center w-full rounded-md border"
                                                >
                                                    Update
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </Transition.Child>
                            </div>
                        </Dialog>
                    </Transition.Root>
                </div>
            </>
        </div>
    )
}

export default Mainbody;


