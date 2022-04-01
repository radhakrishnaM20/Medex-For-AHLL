import React, { useEffect, useState } from 'react'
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
    const [selectDate, setSelectDate] = useState<any>()
    const [orders, setOrders] = useState<any>()
    let orderedData: any = [];
    let dateRange = selectDate?.value;
    let myEpoch1: number;
    let myEpoch2: number;

    if (dateRange) {
        orderedData = [];
        myEpoch1 = moment(dateRange[0]).unix(),
            myEpoch2 = moment(dateRange[1]).add(24, "hours").unix(),
            newData?.data?.data?.filter((data: any) => {
                console.log("fulldata", data?.metaInfo?.createdAt, myEpoch1, myEpoch2);
                if (data?.metaInfo?.createdAt >= myEpoch1 && data?.metaInfo?.createdAt <= myEpoch2) {
                    orderedData.push(data)
                    // return
                }
            })
        console.log("Array", orderedData)
    }

    useEffect(() => {
        listOrders();
    }, [])

    const listOrders = (params = {}) => {
        // const params = { from: 1646649323, to: Math.floor(Date.now() / 1000) , skip:pageIndex*limit , limit:10};
        paymentsService.getComOrders(params).then((response: any) => {
            console.log("com orders response", response);
            setOrders(response?.data?.data ?? [])
            console.log("order data", orders)
            let created = 0, placed = 0, packed = 0, shipped = 0, delivered = 0, completed = 0;
            for (let record of orders) {
                if (record.status === "created") created++
                if (record.status === "PLACED") placed++
                if (record.status === "PACKED") packed++
                if (record.status === "SHIPPED") shipped++
                if (record.status === "DELIVERED") delivered++
                if (record.status === "COMPLETED") completed++
            }
            const statuses = { created, placed, packed, shipped, delivered, completed }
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
            console.log(message,err);
            toast.error(message);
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
        // Router.push(`/collapse/`)
        Router.push({
            pathname: './collapse',
            query: { id: data?.medexOrderId }
        })
    }

    const openDailog = (data: any) => {
        setDailogData(data)
        setOpen(true)
    }

    if (!dateRange) {
        orderedData = newData?.data?.data ?? [];
        console.log("ordered data", orderedData)
    }
    return (
        <div>
            <div className="">
                <div className="mt-6 flex flex-row m-4 sm:w-full">
                    <div className="w-1/5 rounded-xl bg-white overflow-hidden shadow-md">
                        <div>
                            <div className="flex flex-row">
                                <div className="w-6 bg-gray-500 -mb-2"></div>
                                <div className="px-4 py-2">
                                    <div className="font-medium text-4xl mb-2">
                                        {newData?.data?.created}
                                    </div>
                                    <div className="font-sarif text-md pt-2 pb-4">Created</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="w-1/5 rounded-xl bg-white overflow-hidden shadow-md ml-4">
                        <div>
                            <div className="flex flex-row">
                                <div className="w-6 bg-green-600 -mb-2"></div>
                                <div className="px-4 py-2">
                                    <div className="font-medium text-4xl mb-2">{newData?.data?.placed}</div>
                                    <div className="font-sans text-md pt-2 pb-4">Placed</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="w-1/5 rounded-xl bg-white overflow-hidden shadow-md ml-4">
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
                                    <div className="font-sans text-md pt-2 pb-4">Packed</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="w-1/5 rounded-xl bg-white overflow-hidden shadow-md ml-4">
                        <div>
                            <div className="flex flex-row">
                                <div className="w-6 bg-blue-700 -mb-2"></div>
                                <div className="px-4 py-2">
                                    <div className="font-medium text-4xl mb-2">{newData?.data?.shipped}</div>
                                    <div className="font-sans text-md pt-2 pb-4">Shipped</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="w-1/5 rounded-xl bg-white overflow-hidden shadow-md ml-4">
                        <div>
                            <div className="flex flex-row">
                                <div className="lg:w-6 md:w-2 bg-blue-300 -mb-2"></div>
                                <div className="px-4 py-2">
                                    <div className="font-medium text-4xl mb-2">{newData?.data?.delivered}</div>
                                    <div className="font-sarif text-md pt-2 pb-4">Delivered</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="w-1/5 rounded-xl bg-white overflow-hidden shadow-md ml-4 mr-6">
                        <div>
                            <div className="flex flex-row">
                                <div className="lg:w-6 md:w-2 bg-red-300 -mb-2"></div>
                                <div className="px-4 py-2">
                                    <div className="font-medium text-4xl mb-2">{newData?.data?.completed}</div>
                                    <div className="font-sans text-md pt-2 pb-4">Completed</div>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
            <div className="pt-6 ml-6 w-1/3">
                <DateRangePickerComponent placeholder='Select a range' onChange={setSelectDate} />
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
                                        {/* <div className="flex flex-row -mt-4 mb-2">
                        <div className="sm:px-2 lg:px-10">
                          <div className="font-sans text-lg pb-1">Patient Information</div>
                            <div className="">
                              <div key={index} className="mt-2 text-sm text-gray-500"><span className="font-sarif text-md font-semibold pr-2">Full Name:</span>{item?.patientInfo?.title}.{item?.patientInfo?.firstName} {item?.patientInfo?.lastname}</div>
                              <div key={index} className="mt-2 text-sm text-gray-500"><span className="font-sarif text-md font-semibold pr-2">Email:</span>{item?.patientInfo?.email}</div>
                              <div key={index} className="mt-2 text-sm text-gray-500"><span className="font-sarif text-md font-semibold pr-2">Date-Of-Birth:</span>{item?.patientInfo?.dobInEpoch}</div>
                              <div key={index} className="mt-2 text-sm text-gray-500"><span className="font-sarif text-md font-semibold pr-2">Mobile No:</span>{item?.patientInfo?.phone}</div>
                              <div key={index} className="mt-2 text-sm text-gray-500"><span className="font-sarif text-md font-semibold pr-2">Gender:</span>{item?.patientInfo?.gender}</div>
                            </div>
                        </div>
                        <div className="sm:px-2 lg:px-20">
                         <div className="font-sans text-lg pb-1">Address</div>
                         <div className="">
                           <div key={index} className="mt-2 text-sm text-gray-500"><span className="font-sarif text-md font-semibold pr-2">House No:</span>{item?.patientInfo?.address?.house}</div>
                           <div key={index} className="mt-2 text-sm text-gray-500"><span className="font-sarif text-md font-semibold pr-2">Location:</span>{item?.patientInfo?.address?.location}</div>
                           <div key={index} className="mt-2 text-sm text-gray-500"><span className="font-sarif text-md font-semibold pr-2">Street:</span>{item?.patientInfo?.address?.street}</div>
                           <div key={index} className="mt-2 text-sm text-gray-500"><span className="font-sarif text-md font-semibold pr-2">Muncipality:</span>{item?.patientInfo?.address?.muncipality}</div>
                           <div key={index} className="mt-2 text-sm text-gray-500"><span className="font-sarif text-md font-semibold pr-2">District:</span>{item?.patientInfo?.address?.district}</div>
                           <div key={index} className="mt-2 text-sm text-gray-500"><span className="font-sarif text-md font-semibold pr-2">State:</span>{item?.patientInfo?.address?.state}</div>
                           <div key={index} className="mt-2 text-sm text-gray-500"><span className="font-sarif text-md font-semibold pr-2">Country:</span>{item?.patientInfo?.address?.country}</div>
                           <div key={index} className="mt-2 text-sm text-gray-500"><span className="font-sarif text-md font-semibold pr-2">Zipcode:</span>{item?.patientInfo?.address?.zipcode}</div>
                         </div>
                         </div>
                         <div className="sm:px-2 lg:px-20">
                          <div className="font-sans text-lg pb-1">Medicine</div>
                          {item?.medicine?.map((medicines: any, index: number) => (
                            <div className="">
                            <div key={index} className="mt-2 text-sm text-gray-500"><span className="font-sarif text-md font-semibold pr-2">Name:</span>{medicines?.medicinename}</div>
                              <div key={index} className="mt-2 text-sm text-gray-500"><span className="font-sarif text-md font-semibold pr-2">Strength:</span>{medicines?.medicinestrength}</div>
                              <div key={index} className="mt-2 text-sm text-gray-500"><span className="font-sarif text-md font-semibold pr-2">Unit:</span>{medicines?.medicineunits}</div>
                              <div key={index} className="mt-2 text-sm text-gray-500"><span className="font-sarif text-md font-semibold pr-2">Quantity:</span>{medicines?.medicinequantity}</div>
                            </div>
                            ))}
                        </div>
                        <div className="sm:px-2 lg:px-20 mt-10">
                          <button onClick ={()=> TrackOrder(item)}className="cursor:alias -mt-4 ml-1 mb-8 bg-blue-600 hover:bg-blue-700 text-white font-normal font-sarif py-2 px-2 border-transparent rounded">TrackOrder</button>
                        <button onClick={()=>openDailog(item)} className="bg-blue-600 mt-4 hover:bg-blue-700 text-white font-normal py-2 px-2 border border-transparent rounded">UpdateOrder</button>
                        </div>
                    </div> */}
                                        <div className="flex flex-row w-full justify-between">
                                            <div className="w-full">
                                                <div className="sm:px-2 lg:px-10">
                                                    <div className="font-sans text-xl">Patient Information</div>
                                                    <div className="">
                                                        {/* <div key={index}
                                                            className="mt-1 text-sm font-normal text-gray-600"><span className="text-gray-900 font-sarif text-md">Name: </span>{item?.patientInfo?.title} {item?.patientInfo?.firstName} {item?.patientInfo?.lastname}
                                                        </div> */}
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
                                                            className="mt-1 text-sm text-gray-500"><span className="text-gray-900 font-sarif text-md">Location-Id: </span>{item?.location?.locationId}
                                                        </div>
                                                        <div
                                                            className="mt-1 text-sm text-gray-500"><span className="text-gray-900 font-sarif text-md">Location Name: </span>{item?.location?.locationName}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="sm:px-2 lg:px-10 pb-1">
                                                    <div className="font-sans text-xl pt-1">Item Details</div>
                                                    <div className="">
                                                        <div
                                                            className="mt-1 text-sm text-gray-500"><span className="text-gray-900 font-sarif text-md">Item-Id: </span>{item?.itemDetails?.itemDetailsId}
                                                        </div>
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
                                                {/* <div className="sm:px-2 lg:px-10 pb-1">
                                <div className="font-sans text-xl pt-1">Order Status</div>
                                {item?.statusLog?.map((status:any, index:number) => (
                                    <div key={index} className="mt-1 text-md text-gray-500"><span className="font-sans text-gray-700 text-lg pt-1">Order Status: </span>{status?.status}</div>
                                ))}
                              </div> */}
                                                {/* <div className="ml-8 mt-2 pb-4">
                                                    <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
                                                        <div
                                                            className="inline-block w-full py-2 align-middle md:px-6 lg:px-8">
                                                            <div
                                                                className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                                                                <table className="w-full divide-y divide-gray-300 ">
                                                                    <thead className="bg-gray-50">
                                                                    <tr>
                                                                        <th scope="col"
                                                                            className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                                                                            Medicine Name
                                                                        </th>
                                                                        <th scope="col"
                                                                            className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                                            Strength
                                                                        </th>
                                                                        <th scope="col"
                                                                            className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                                            Units
                                                                        </th>
                                                                        <th scope="col"
                                                                            className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                                            Quantity
                                                                        </th>
                                                                    </tr>
                                                                    </thead>
                                                                    <tbody
                                                                        className="divide-y divide-gray-200 bg-white">
                                                                    {item?.medicine?.map((medicines: any, index: number) => (
                                                                        <tr key={index}>
                                                                            <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">{medicines?.medicinename}</td>
                                                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{medicines?.medicinestrength}</td>
                                                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{medicines?.medicineunits}</td>
                                                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{medicines?.medicinequantity}</td>
                                                                        </tr>
                                                                    ))}
                                                                    </tbody>
                                                                </table>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div> */}
                                            </div>
                                            <div className="lg:mt-32 lg:ml-40">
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
                                                <option value="CREATED"> Created</option>
                                                <option value="PLACED">Placed</option>
                                                <option value="PACKED">Packed</option>
                                                <option value="SHIPPED">Shipped</option>
                                                <option value="DELIVERED">Deivered</option>
                                                <option value="COMPLETED">Completed</option>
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


