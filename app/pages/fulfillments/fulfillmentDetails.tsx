import { Dialog, Transition } from "@headlessui/react";
import moment from "moment";
import { Router, useRouter } from "next/router";
import { Fragment, useEffect, useState } from "react";
import { toast } from "react-toastify";
import fulfillmentService from "../../services/fulfillment.service";
import { Status } from '../../constants/orders.constants';
import { NoStyleItemContext } from "antd/lib/form/context";
import { AnyObject } from "immer/dist/internal";

const FulfillmentDetails = () => {
    const [open, setOpen] = useState<boolean>(false)
    const [trackOpen, setTrackOpen] = useState<boolean>(false)
    const [trackOrder, setTrackOrder] = useState<boolean>(false)
    const [updateOpen, setUpdateOpen] = useState<boolean>(false)
    const router = useRouter()
    const { fulfillmentId }: any = router.query
    console.log("object", { fulfillmentId })
    const [fulfillment, setFulfillment] = useState<any>()
    const [item, setItem] = useState<any>()
    const [selectedItem, setSelectedItem] = useState<any>({})
    const [selectedValue, setSelectedValue] = useState<any>("")
    const [subStatus, setSubStatus] = useState<any>("")
    const [content, setContent] = useState<any>(false)
    const [statusesArray, setStatusesArray] = useState<any>();
    useEffect(() => {
        ViewOrder()
    }, [])

    const ViewOrder = () => {
        fulfillmentService.getFulfillmentDetails(fulfillmentId).then((response: any) => {
            console.log("response fulfillment", response?.data?.fulfillment)
            setFulfillment(response?.data?.fulfillment ?? [])
            setItem(response?.data?.fulfillment?.itemInfo?.inclusions)
        }).catch(err => {
            const message = `Error Fetching com fulfillment`;
            console.log(message, err);
            toast.error(message);
        });
    }
    const openDailog = () => {
        setOpen(true)
    }
    const openItemTrackDailog = (item:any) => {
        console.log("openItemTrackDailog",item)
        let statusesObj: any = {
            created: [],
            confirmed: [],
            inProgress: [],
            fulfilled: [],
            cancelled: [],
        };
        setSelectedItem(item);
        item?.statusLog?.forEach((logObj: any) => {
            if (logObj?.status === Status.CREATED) {
                statusesObj.created.push(logObj)
            }
            else if (logObj?.status === Status.CONFIRMED) {
                statusesObj.confirmed.push(logObj)
            }
            else if (logObj?.status === Status.IN_PROGRESS) {
                statusesObj.inProgress.push(logObj)
            }
            else if (logObj?.status === Status.FULFILLED) {
                statusesObj.fulfilled.push(logObj)
            }
            else if (logObj?.status === Status.CANCELLED) {
                statusesObj.cancelled.push(logObj)
            }
        });
        setStatusesArray(statusesObj);
        setTrackOpen(true)
    }
    const OpenTrackDailog = (item:any) => {
        console.log("item",item)
        // console.log('query', { query: { orderId: fulfillment?.medexOrderId } }, fulfillment)
        // router.push({
        //     pathname: './tarcking',
        //     query: { fulfillmentId: fulfillment?.fulfillmentId }
        // })
        let statusesObj: any = {
            created: [],
            confirmed: [],
            inProgress: [],
            fulfilled: [],
            cancelled: [],
        };
        setStatusesArray(item);
        item?.statusLog?.forEach((logObj: any) => {
            if (logObj?.status === Status.CREATED) {
                statusesObj.created.push(logObj)
            }
            else if (logObj?.status === Status.CONFIRMED) {
                statusesObj.confirmed.push(logObj)
            }
            else if (logObj?.status === Status.IN_PROGRESS) {
                statusesObj.inProgress.push(logObj)
            }
            else if (logObj?.status === Status.FULFILLED) {
                statusesObj.fulfilled.push(logObj)
            }
            else if (logObj?.status === Status.CANCELLED) {
                statusesObj.cancelled.push(logObj)
            }
        });
        setStatusesArray(statusesObj);
        setTrackOrder(true)
    }
    const openupdateDailog = () => {
        setUpdateOpen(true)
        console.log("selectedItem", selectedItem)
    }
    const openItemDetails = () => {
        if (content == false) {
            setContent(true)
        }
        else setContent(false)
    }
    const UpdateOrder = () => {
        const body = {
            status: selectedValue,
            subStatus
        }
        fulfillmentService.updateFulfillmentStatus(fulfillment?.itemInfo?.itemId, fulfillment?.orderInfo?.orderId, body)
            .then((response: any) => {
                console.log('next response', response)
                toast.success(response?.data?.message);
            }).catch(err => {
                const message = `Error Updating fulfillment status`;
                console.log(message, err);
                toast.error(message);
            })
        setOpen(false)
    }
    const UpdateItemOrder = () => {
        const body = {
            status: selectedValue,
            subStatus
        }
        fulfillmentService.updateItemStatus(fulfillment?.fulfillmentId, fulfillment?.itemInfo?.inclusions[0]?.itemId, body)
            .then((response: any) => {
                console.log('next response', response)
                toast.success(response?.data?.message);
            }).catch(err => {
                const message = `Error Updating Item status`;
                console.log(message, err);
                toast.error(message);
            })
        setUpdateOpen(false)
    }

    const openBill = () => {
        router.push({
            pathname: '/billing/viewBills',
            query: { orderId: fulfillment.orderInfo?.orderId }
        })
    }

    const openProfile = () => {
        router.push({
            pathname: '/registration/PatientNewvisit',
            query: { appuserid: fulfillment?.customerInfo?.appUserId }
        })
        // return toast.info("Under construction")
    }

    return (
        <div>
            <div className="flex justify-between items-center m-8">
                <div className="lg:ml-96 text-2xl flex font-bold">Item Fulfillment</div>
                <div className="flex">
                    <button onClick={() => {
                        OpenTrackDailog(fulfillment);
                    }}
                        className="cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-600 hover:text-white font-normal font-sarif py-1 px-2 border border-blue-500 rounded shadow mr-2">Track
                        Fulfillment
                    </button>
                    <button onClick={openDailog}
                        className="cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-600 hover:text-white font-normal font-sarif py-1 px-2 border border-blue-500 rounded shadow">Update
                        Fulfillment
                    </button>
                </div>
            </div>
            <div className="bg-white px-4 py-4 border-b m-6 border-gray-200 sm:px-6 rounded-lg shadow-md">
                {fulfillment ?
                    <div className="mt-2 space-y-2">
                        <h3 className="text-lg leading-6 font-medium text-gray-900">Fulfillment Details</h3>
                        <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start">
                            <span>Fulfillment Id</span>
                            <div className="sm:col-span-2">
                                <span>{fulfillment?.fulfillmentId ? fulfillment?.fulfillmentId : "--"}</span>
                            </div>
                            <span>Fulfillment Status</span>
                            <div className="sm:mt-0 sm:col-span-2">
                                <span>{fulfillment?.status ? fulfillment?.status : "--"}</span>
                            </div>
                        </div>
                    </div> : null}
                {fulfillment?.orderInfo ?
                    <div className="sm:border-t sm:border-gray-200 mt-4">
                        <div className="flex justify-between pt-4 mr-4">
                            <h3 className="text-lg leading-6 font-medium text-gray-900 pt-2">Order Details</h3>
                            <button onClick={openBill} className="text-blue-700 hover:text-white border border-blue-700 hover:bg-blue-500 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-2 py-1 text-center mr-2 mb-2 dark:border-blue-500 dark:text-blue-500 dark:hover:text-white dark:hover:bg-blue-600 dark:focus:ring-blue-800">
                                View Order
                            </button>
                        </div>
                        <div className="mt-2 space-y-2">
                            <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start">
                                <span>Order Id</span>
                                <div className="sm:col-span-2">
                                    <span>{fulfillment.orderInfo?.orderId ? fulfillment.orderInfo?.orderId : "--"}</span>
                                </div>
                                <span>Order Closed At</span>
                                <div className="sm:mt-0 sm:col-span-2">
                                    <span>{fulfillment.orderInfo?.orderClosedAt ? moment.unix(fulfillment.orderInfo?.orderClosedAt).format('DD-MM-YYYY') : "--"}</span>
                                </div>
                            </div>
                        </div>
                    </div> : null}
                {fulfillment?.itemInfo ?
                    <div className="sm:border-t sm:border-gray-200 mt-4">
                        <h3 className="text-lg leading-6 font-medium text-gray-900 pt-4">Item Details</h3>
                        <div className="mt-2 space-y-2">
                            <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start">
                                <span>Name</span>
                                <div className="sm:mt-0 sm:col-span-2">
                                    <span className="-mt-4">{fulfillment?.itemInfo?.itemName ? fulfillment?.itemInfo?.itemName : "--"}</span>
                                </div>
                                <span>Unit Price</span>
                                <div className="sm:mt-0 sm:col-span-2">
                                    <span>{fulfillment?.itemInfo?.unitPrice ? fulfillment?.itemInfo?.unitPrice.toFixed(2) : "--"}</span>
                                </div>
                                <span>Quantity</span>
                                <div className="sm:mt-0 sm:col-span-2">
                                    <span>{fulfillment?.itemInfo?.quantity ? fulfillment?.itemInfo?.quantity.toFixed(2) : "--"}</span>
                                </div>
                                <span>Price</span>
                                <div className="sm:mt-0 sm:col-span-2">
                                    <span>{fulfillment?.itemInfo?.price ? fulfillment?.itemInfo?.price.toFixed(2) : "--"}</span>
                                </div>
                                <span>Group</span>
                                <div className="sm:mt-0 sm:col-span-2">
                                    <span>{fulfillment?.itemInfo?.group?.groupName ? fulfillment?.itemInfo?.group?.groupName : "--"}</span>
                                </div>
                                <span>Sub Group</span>
                                <div className="sm:mt-0 sm:col-span-2">
                                    <span>{fulfillment?.itemInfo?.subGroup?.subGroupName ? fulfillment?.itemInfo?.subGroup?.subGroupName : "--"}</span>
                                </div>
                                {fulfillment?.itemInfo ?
                                    <>
                                        <span>Item Type</span>
                                        <div className="sm:mt-0 sm:col-span-2">
                                            <span>{fulfillment?.itemInfo?.itemType ? fulfillment?.itemInfo?.itemType : "--"}</span>
                                        </div>
                                    </> : null}
                            </div>
                            {fulfillment?.itemInfo?.inclusions ?
                                <div className="flex justify-between pt-4 mr-4">
                                    <h3 className="text-lg leading-4 font-medium text-gray-900 pt-2">Package Details</h3>
                                    <button onClick={openItemDetails} className="text-blue-700 hover:text-white border border-blue-700 hover:bg-blue-500 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-2 py-1 text-center mr-2 mb-2 dark:border-blue-500 dark:text-blue-500 dark:hover:text-white dark:hover:bg-blue-600 dark:focus:ring-blue-800">
                                        Open Package Details
                                    </button>
                                </div> : null}
                            {content ? <div className="w-100 bg-white py-1 space-y-6">
                                <div className="-mx-4 overflow-hidden shadow ring-1 ring-black ring-opacity-5 sm:-mx-6 md:mx-0 md:rounded-lg">
                                    <table className="min-w-full divide-y divide-gray-300">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">Item Name</th>
                                                <th scope="col" className="hidden px-3 py-3.5 text-left text-sm font-semibold text-gray-900 sm:table-cell">Item Code</th>
                                                <th scope="col" className="hidden px-3 py-3.5 text-left text-sm font-semibold text-gray-900 lg:table-cell">Item Description</th>
                                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Track</th>
                                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Update</th>
                                            </tr>
                                        </thead>
                                        {item?.map((item: any, index: number) => (
                                            <tbody className="divide-y divide-gray-200 bg-white" key={index}>
                                                <tr>
                                                    <td className="hidden whitespace-nowrap px-3 py-4 text-sm text-gray-500 sm:table-cell">{item?.itemName}</td>
                                                    <td className="hidden whitespace-nowrap px-3 py-4 text-sm text-gray-500 sm:table-cell">{item?.itemCode}</td>
                                                    <td className="hidden whitespace-nowrap px-3 py-4 text-sm text-gray-500 lg:table-cell">{item?.itemDescription}</td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                        <button onClick={() => {
                                                            openItemTrackDailog(item);

                                                        }} className="text-indigo-600 text-md font-medium hover:text-indigo-800">
                                                            Track
                                                        </button>
                                                    </td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                        <button onClick={() => {
                                                            setSelectedItem(item)
                                                            openupdateDailog();
                                                        }} className="text-indigo-600 text-md font-medium hover:text-indigo-800">
                                                            Update
                                                        </button>
                                                    </td>
                                                </tr>
                                            </tbody>
                                        ))}
                                    </table>
                                </div>
                            </div> : null}
                        </div>
                    </div> : null}
                <div className="sm:border-t sm:border-gray-200 mt-4">
                    <div className="flex justify-between pt-4 mr-4">
                        <h3 className="text-lg leading-6 font-medium text-gray-900 pt-2">Customer Details</h3>
                        <button onClick={openProfile} className="text-blue-700 hover:text-white border border-blue-700 hover:bg-blue-500 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-2 py-1 text-center mr-2 mb-2 dark:border-blue-500 dark:text-blue-500 dark:hover:text-white dark:hover:bg-blue-600 dark:focus:ring-blue-800">
                            Open Profile
                        </button>
                    </div>
                    <div className="mt-2 space-y-2">
                        <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start">
                            {fulfillment?.customerInfo?.medexUid ?
                                <>
                                    <span>Cusomter Id</span>
                                    <div className="sm:col-span-2">
                                        <span>{fulfillment?.customerInfo?.medexUid ? fulfillment?.customerInfo?.medexUid : "--"}</span>
                                    </div> </> : null}
                            {fulfillment?.customerInfo ?
                                <>
                                    <span>Customer Name</span>
                                    <div className="sm:col-span-2">
                                        <span className="-mt-2 capitalize">{fulfillment?.customerInfo?.fullName ? fulfillment?.customerInfo?.fullName : "--"}</span>
                                    </div>
                                    <span>Email</span>
                                    <div className="sm:col-span-2">
                                        <span className="-mt-2">{fulfillment?.customerInfo?.email ? fulfillment?.customerInfo?.email : "--"}</span>
                                    </div>
                                    <span>Date-Of-Birth</span>
                                    <div className="sm:col-span-2">
                                        <span className="-mt-2">{fulfillment?.customerInfo?.age ? moment.unix(fulfillment?.customerInfo?.age).format('DD-MM-YYYY') : "--"}</span>
                                    </div>
                                    <span>Gender</span>
                                    <div className="sm:col-span-2">
                                        <span className="-mt-2 capitalize">{fulfillment?.customerInfo?.gender ? fulfillment?.customerInfo?.gender : "--"}</span>
                                    </div>
                                    <span>Address</span>
                                    <div className="sm:col-span-2">
                                        <span className="-mt-2 capitalize">{fulfillment?.customerInfo?.address ? fulfillment?.customerInfo?.address : "--"}</span>
                                    </div>
                                </> : null}

                        </div>
                    </div>
                </div>
                {fulfillment?.facilityInfo ?
                    <div className="sm:border-t sm:border-gray-200 mt-4">
                        <div className="space-y-2">
                            <h3 className="text-lg leading-6 font-medium text-gray-900 pt-4 ">Facility Details</h3>
                            <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start">
                                <span>Facility Name</span>
                                <div className="sm:col-span-2">
                                    <span>{fulfillment?.facilityInfo?.facilityName ? fulfillment?.facilityInfo?.facilityName : "--"}</span>
                                </div>
                            </div>
                        </div>
                    </div> : null}
                {/* {order?.paymentInfo ?
                    <div className="sm:border-t sm:border-gray-200 mt-4">
                        <div className="flex justify-between pt-4 mr-4">
                            <h3 className="text-lg leading-6 font-medium text-gray-900 pt-2">Payment Details</h3>
                            <button onClick={openBill} className="text-blue-700 hover:text-white border border-blue-700 hover:bg-blue-500 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-2 py-1 text-center mr-2 mb-2 dark:border-blue-500 dark:text-blue-500 dark:hover:text-white dark:hover:bg-blue-600 dark:focus:ring-blue-800">
                                Open Bill
                            </button>
                        </div>
                        <div className="mt-2 space-y-2">
                            <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start">
                                {order?.paymentInfo ?
                                    <>
                                        <span>Date of Payment</span>
                                        <div className="sm:col-span-2">
                                            <span className="-mt-2">{moment.unix(order?.paymentInfo?.paymentDate).format('lll')}</span>
                                        </div>
                                        <span>Payment Mode</span>
                                        <div className="sm:col-span-2">
                                            <span className="-mt-2">{order?.paymentInfo?.paymentMode}</span>
                                        </div>
                                        <span>discount Amount</span>
                                        <div className="sm:col-span-2">
                                            <span className="-mt-2">{order?.paymentInfo?.discountAmount}</span>
                                        </div>
                                        <span>Total Price</span>
                                        <div className="sm:col-span-2">
                                            <span className="-mt-2">{order?.paymentInfo?.totalPrice}</span>
                                        </div> </> : null}
                            </div>
                        </div>
                    </div> : null} */}
            </div>
            <div className='relative top-0 right-0'>
                <Transition.Root show={open} as={Fragment}>
                    <Dialog as="div" className="fixed z-30 inset-0 overflow-y-auto"
                        onClose={() => {
                            setOpen(false);
                            setSelectedValue("");
                            setSubStatus("");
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
                                <div className="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                                    <div className="flex items-start justify-between p-5 border-b border-solid border-blueGray-200 rounded-t">
                                        <div className='text-xl items-center ml-1 justify-center font-medium leading-normal text-gray-800'>
                                            Update Fulfillment Status
                                        </div>
                                        <button
                                            type="button"
                                            className="btn-close box-content mr-5 w-4 h-4 p-1 text-black border-none rounded-none opacity-50 focus:shadow-none focus:outline-none focus:opacity-100 hover:text-black hover:opacity-75 hover:no-underline"
                                            onClick={() => {
                                                setOpen(false);
                                                setSelectedValue("");
                                                setSubStatus("");
                                            }}
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </button>
                                    </div>
                                    <div className='grid grid-cols-2 gap-3 p-6'>
                                        <div className="font-normal text-gray-800 text-md tracking-wide capitalize">
                                            Fulfillment Status:
                                        </div>
                                        <div className="font-normal text-gray-600 -ml-20 capitalize text-md tracking-wide">
                                            {' ' + fulfillment?.status}
                                        </div>
                                        {
                                            fulfillment?.statusLog?.length > 0
                                                ?
                                                <>
                                                    <div className="font-normal text-gray-800 text-md tracking-wide capitalize">
                                                        Sub Status:
                                                    </div>
                                                    <div className="font-normal flex flex-col text-gray-600 -ml-20 capitalize text-md tracking-wide">
                                                        {fulfillment?.statusLog ?
                                                            <>
                                                                <div>
                                                                    {fulfillment?.statusLog?.length > 0 && fulfillment?.statusLog[fulfillment?.statusLog?.length - 1].subStatus ? `${fulfillment?.statusLog[fulfillment?.statusLog?.length - 1].subStatus}` : null}
                                                                </div>
                                                                <div>
                                                                    {fulfillment?.statusLog?.length > 0 && fulfillment?.statusLog[fulfillment?.statusLog?.length - 1].updatedAt ? `${moment.unix(fulfillment?.statusLog[fulfillment?.statusLog?.length - 1].updatedAt).format('lll')}` : ""}
                                                                </div>
                                                            </> : "-"}
                                                    </div>
                                                </>
                                                :
                                                null
                                        }
                                        <div className="space-y-3 font-sarif text-gray-800 font-normal font-lg mt-5 mb-1">
                                            Change Status:
                                        </div>
                                        <div>
                                            <select
                                                defaultValue={Status.DEFAULT}
                                                onChange={(e: any) => {
                                                    setSelectedValue(e.target.value);
                                                    setSubStatus("")
                                                }}
                                                className="form-select appearance-none block w-full px-3 py-1.5 -ml-20 text-base font-normal text-gray-600 bg-white bg-clip-padding bg-no-repeat border border-solid border-gray-300 rounded transition ease-in-out mt-3 focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"
                                                aria-label="Default select example">
                                                <option value={Status.DEFAULT}>Choose Status</option>

                                                {fulfillment?.status == Status.IN_PROGRESS || fulfillment?.status == Status.FULFILLED || fulfillment?.status == Status.CANCELLED ? null :
                                                    <option value={Status.CREATED}>Created</option>}

                                                {fulfillment?.status == Status.FULFILLED || fulfillment?.status == Status.CANCELLED ? null :
                                                    <option value={Status.IN_PROGRESS}>In Progress</option>}

                                                {fulfillment?.status == Status.CANCELLED ? null :
                                                    <option value={Status.FULFILLED}>Fulfilled</option>}

                                                {fulfillment?.status == Status.FULFILLED ? null :
                                                    <>
                                                        <option value={Status.CANCELLED}>Cancelled</option>
                                                    </>}
                                            </select>
                                        </div>
                                        <div className="space-y-3 font-sarif text-gray-800 font-normal font-lg mt-5 mb-1">Enter Sub Status{fulfillment?.status == selectedValue ? <span className="text-red-800 text-bold">*</span> : null}</div>

                                        <div className="text-lg">
                                            <input
                                                value={subStatus}
                                                onChange={(e: any) => { setSubStatus(e.target.value) }}
                                                className="form-select appearance-none block w-full px-3 py-1.5 -ml-20 text-base font-normal text-gray-600 bg-white bg-clip-padding bg-no-repeat border border-solid border-gray-300 rounded transition ease-in-out mt-3 focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"
                                                type="text"
                                            />
                                        </div>
                                    </div>
                                    <div className="bg-gray-50 p-4  sm:px-6 sm:flex sm:flex-row-reverse">
                                        <button
                                            disabled={!selectedValue || selectedValue == Status.DEFAULT ? true : fulfillment?.status == selectedValue ? subStatus && subStatus?.length > 0 ? false : true : false}
                                            type="submit"
                                            className="w-full disabled:opacity-50 inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm"
                                            onClick={UpdateOrder}
                                        >
                                            Update
                                        </button>

                                        <button
                                            type="button"
                                            className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                                            onClick={() => {
                                                setOpen(false);
                                                setSelectedValue("");
                                                setSubStatus("");
                                            }}
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            </Transition.Child>
                        </div>
                    </Dialog>
                </Transition.Root >
            </div>
            <div className='relative top-0 right-0'>
                <Transition.Root show={updateOpen} as={Fragment}>
                    <Dialog as="div" className="fixed z-30 inset-0 overflow-y-auto"
                        onClose={() => {
                            setUpdateOpen(false);;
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
                                <div className="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                                    <div className="flex items-start justify-between p-5 border-b border-solid border-blueGray-200 rounded-t">
                                        <div className='text-xl items-center ml-1 justify-center font-medium leading-normal text-gray-800'>
                                            Update Item Status
                                        </div>
                                        <button
                                            type="button"
                                            className="btn-close box-content mr-5 w-4 h-4 p-1 text-black border-none rounded-none opacity-50 focus:shadow-none focus:outline-none focus:opacity-100 hover:text-black hover:opacity-75 hover:no-underline"
                                            onClick={() => {
                                                setUpdateOpen(false);
                                            }}
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </button>
                                    </div>
                                    <div className='grid grid-cols-2 gap-3 p-6'>
                                        <div className="font-normal text-gray-800 text-md tracking-wide capitalize">
                                            Item Status:
                                        </div>
                                        <div className="font-normal text-gray-600 -ml-20 capitalize text-md tracking-wide">
                                            {' ' + selectedItem?.status}
                                        </div>
                                        {
                                            selectedItem?.statusLog?.length > 0
                                                ?
                                                <>
                                                    <div className="font-normal text-gray-800 text-md tracking-wide capitalize">
                                                        Sub Status:
                                                    </div>
                                                    <div className="font-normal flex flex-col text-gray-600 -ml-20 capitalize text-md tracking-wide">
                                                        {selectedItem?.statusLog ?
                                                            <>
                                                                <div>
                                                                    {selectedItem?.statusLog?.length > 0 && selectedItem?.statusLog[selectedItem?.statusLog?.length - 1].subStatus ? `${selectedItem?.statusLog[selectedItem?.statusLog?.length - 1].subStatus}` : null}
                                                                </div>
                                                                <div>
                                                                    {selectedItem?.statusLog?.length > 0 && selectedItem?.statusLog[selectedItem?.statusLog?.length - 1].updatedAt ? `${moment.unix(selectedItem?.statusLog[selectedItem?.statusLog?.length - 1].updatedAt).format('lll')}` : ""}
                                                                </div>
                                                            </> : "-"}
                                                    </div>
                                                </>
                                                :
                                                null
                                        }
                                        <div className="space-y-3 font-sarif text-gray-800 font-normal font-lg mt-5 mb-1">
                                            Change Status:
                                        </div>
                                        <div>
                                            <select
                                                defaultValue={Status.DEFAULT}
                                                onChange={(e: any) => {
                                                    setSelectedValue(e.target.value);
                                                    setSubStatus("")
                                                }}
                                                className="form-select appearance-none block w-full px-3 py-1.5 -ml-20 text-base font-normal text-gray-600 bg-white bg-clip-padding bg-no-repeat border border-solid border-gray-300 rounded transition ease-in-out mt-3 focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"
                                                aria-label="Default select example">
                                                <option value={Status.DEFAULT}>Choose Status</option>

                                                {selectedItem?.status == Status.IN_PROGRESS || selectedItem?.status == Status.FULFILLED || selectedItem?.status == Status.CANCELLED ? null :
                                                    <option value={Status.CREATED}>Created</option>}

                                                {selectedItem?.status == Status.FULFILLED || selectedItem?.status == Status.CANCELLED ? null :
                                                    <option value={Status.IN_PROGRESS}>In Progress</option>}

                                                {selectedItem?.status == Status.CANCELLED ? null :
                                                    <option value={Status.FULFILLED}>Fulfilled</option>}

                                                {selectedItem?.status == Status.FULFILLED ? null :
                                                    <>
                                                        <option value={Status.CANCELLED}>Cancelled</option>
                                                    </>}
                                            </select>
                                        </div>
                                        <div className="space-y-3 font-sarif text-gray-800 font-normal font-lg mt-5 mb-1">Enter Sub Status{fulfillment?.status == selectedValue ? <span className="text-red-800 text-bold">*</span> : null}</div>

                                        <div className="text-lg">
                                            <input
                                                value={subStatus}
                                                onChange={(e: any) => { setSubStatus(e.target.value) }}
                                                className="form-select appearance-none block w-full px-3 py-1.5 -ml-20 text-base font-normal text-gray-600 bg-white bg-clip-padding bg-no-repeat border border-solid border-gray-300 rounded transition ease-in-out mt-3 focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"
                                                type="text"
                                            />
                                        </div>
                                    </div>
                                    <div className="bg-gray-50 p-4  sm:px-6 sm:flex sm:flex-row-reverse">
                                        <button
                                            disabled={!selectedValue || selectedValue == Status.DEFAULT ? true : selectedItem?.status == selectedValue ? subStatus && subStatus?.length > 0 ? false : true : false}
                                            type="submit"
                                            className="w-full disabled:opacity-50 inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm"
                                            onClick={UpdateItemOrder}
                                        >
                                            Update
                                        </button>

                                        <button
                                            type="button"
                                            className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                                            onClick={() => {
                                                setOpen(false);
                                                setSelectedValue("");
                                                setSubStatus("");
                                            }}
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            </Transition.Child>
                        </div>
                    </Dialog>
                </Transition.Root >
            </div>
            {/* <div className='relative top-0 right-0'> */}
                <Transition.Root show={trackOpen} as={Fragment}>
                    <Dialog as="div" className="fixed z-30 inset-0"
                        onClose={() => {
                            setTrackOpen(false);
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
                                <div className="relative inline-block transform transition-all lg:mt-24 w-3/4 h-[30rem] bg-white rounded-lg text-left overflow-hidden shadow-xl fixed overflow-y-scroll">
                                    <div className="flex items-start justify-between p-3 mt-5 rounded-t">
                                        <div className='text-xl items-center ml-4 justify-center font-medium leading-normal text-gray-800'>
                                            Track Your Item
                                        </div>
                                        <button
                                            type="button"
                                            className="btn-close box-content mr-5 w-4 h-4 p-1 text-black border-none rounded-none opacity-50 focus:shadow-none focus:outline-none focus:opacity-100 hover:text-black hover:opacity-75 hover:no-underline"
                                            onClick={() => {
                                                setTrackOpen(false);
                                            }}
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </button>
                                    </div>
                                    <div className="flex items-start justify-between p-2 border-solid  border-blueGray-200 rounded-t">
                                        <div>
                                            <div className="grid grid-cols-4 lg:ml-6 gap-2 lg:mt-4">
                                                {selectedItem?.itemId ? <div className="text-md font-medium "><span className="text-md text-gray-500">Item Id: </span>{selectedItem?.itemId}</div> : null}
                                                {selectedItem?.itemName ? <div className="text-md  font-semibold"><span className="text-md text-gray-500">Item Name: </span>{selectedItem?.itemName}</div> : null}
                                                {selectedItem?.itemId ? <div className="text-md font-medium "><span className="text-md text-gray-500">Item Id: </span>{selectedItem?.itemCode}</div> : null}
                                                {selectedItem?.itemName ? <div className="text-md  font-semibold"><span className="text-md text-gray-500">Item Name: </span>{selectedItem?.itemDescription}</div> : null}
                                            </div>
                                            <div className="flow-root mt-6 lg:ml-16">
                                                <ul role="list" className="">
                                                    {/* create section */}
                                                    {statusesArray?.created?.length > 0 ? statusesArray?.created?.map((event: any, eventIdx: any) => (
                                                        <li key={eventIdx} className=''>
                                                            <div className={statusesArray?.created?.length == 1 ? "relative pb-4" : event.subStatus ? "relative pb-5" : statusesArray?.inProgress?.length > 0 ? event.subStatus || event.subStatus == "" ? "relative pb-0" : "relative pb-3" : statusesArray?.cancelled?.length > 0 ? "relative pb-2" : "relative"}>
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
                                                                        <div className="">
                                                                            <span className="absolute top-0 left-4 -ml-px w-0.5 h-full bg-indigo-500" aria-hidden="true" />

                                                                            <div className="absolute flex space-x-3 items-center justify-center">

                                                                                {eventIdx === statusesArray?.created?.length - 1 && statusesArray?.inProgress?.length === 0 ? statusesArray?.cancelled?.length > 0 ? null : <span className=' ml-2.5 h-3 w-3 z-10 -mt-4 bg-indigo-500 rounded-full'></span> : null}

                                                                                <div className="min-w-0 flex-1 flex justify-between space-x-4">
                                                                                    <p className={eventIdx === statusesArray?.created?.length - 1 && statusesArray?.inProgress?.length == 0 ? statusesArray?.cancelled?.length > 0 ? "text-sm ml-10 text-gray-500 capitalize" : "text-sm text-gray-500 capitalize ml-1.5 font-bold" : "text-sm ml-10 text-gray-500 capitalize"}>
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
                                                                                <div className="min-w-0 flex-1  flex justify-center flex-col ">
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
                                                                                        <p className={eventIdx === statusesArray?.inProgress?.length - 1 && statusesArray?.fulfilled?.length == 0 ? "text-sm text-gray-500 capitalize ml-1.5 font-bold" : "text-sm ml-10 text-gray-500 capitalize"}>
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
                                                                    <div className={statusesArray?.inProgress?.length == 1 ? "relative pb-9" : event.subStatus ? "relative pb-10" : statusesArray?.fulfilled?.length > 0 ? event.subStatus || event.subStatus == "" ? "relative pb-0" : "relative pb-6" : statusesArray?.cancelled?.length > 0 ? "relative pb-2" : "relative"}>
                                                                        {/* lines */}
                                                                        <span className={statusesArray?.cancelled?.length > 0 ? "absolute top-4 left-4 -ml-px h-10 z-10 w-0.5 bg-indigo-500" : "absolute top-4 left-4 -ml-px h-full z-0 w-0.5 bg-gray-200"} aria-hidden="true" />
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
                                                                                    <p className="text-sm pb-2 -mt-3 text-gray-500">{moment.unix(event?.updatedAt).format('lll')}</p>
                                                                                </div>
                                                                            </div>
                                                                            :
                                                                            null}
                                                                        {event?.subStatus ?
                                                                            <div>
                                                                                <span className="absolute -top-5 left-4 -ml-px w-0.5 h-full bg-indigo-500" aria-hidden="true" />
                                                                                <div className="absolute flex space-x-3 items-center justify-center">

                                                                                    {eventIdx === statusesArray?.inProgress?.length - 1 && statusesArray?.fulfilled?.length == 0 && statusesArray?.cancelled?.length == 0 ? <span className=' ml-2.5 h-3 w-3 z-10  bg-indigo-500 rounded-full'></span> : null}

                                                                                    <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4 -mt-4">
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
                </Transition.Root >
            {/* </div> */}
            {/* <div className='relative top-0 right-0'> */}
                <Transition.Root show={trackOrder} as={Fragment}>
                    <Dialog as="div" className="fixed z-30 inset-0"
                        onClose={() => {
                            setTrackOrder(false);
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
                                <div className="relative inline-block transform transition-all lg:mt-24 w-3/4 h-4/5 bg-white rounded-lg text-left overflow-hidden shadow-xl fixed overflow-y-scroll">
                                    <div className="flex items-start justify-between  p-3 mt-5 rounded-t">
                                        <div className='text-xl items-center ml-4 justify-center font-medium leading-normal text-gray-800'>
                                            Track Your Fulfillment
                                        </div>
                                        <button
                                            type="button"
                                            className="btn-close box-content mr-5 w-4 h-4 p-1 text-black border-none rounded-none opacity-50 focus:shadow-none focus:outline-none focus:opacity-100 hover:text-black hover:opacity-75 hover:no-underline"
                                            onClick={() => {
                                                setTrackOrder(false);
                                            }}
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-4 gap-4 lg:ml-4 lg:mt-4">
                                        {fulfillment?.fulfillmentId ? <div className="text-md font-semibold "><span className="text-md text-gray-500">Fulfillment Id: </span>{fulfillment?.fulfillmentId}</div> : null}
                                        {fulfillment?.customerInfo ? <div className="text-md  font-semibold"><span className="text-md text-gray-500">Customer Name: </span>{fulfillment?.customerInfo?.fullName}</div> : null}
                                        {fulfillment?.itemInfo?.itemName ? <div className="text-md font-semibold "><span className="text-md text-gray-500">Item Name: </span>{fulfillment?.itemInfo?.itemName}</div> : null}
                                        {fulfillment?.facilityInfo?.facilityName ? <div className="text-md font-semibold "><span className="text-md text-gray-500">Location: </span>{fulfillment?.facilityInfo?.facilityName}</div> : null}
                                    </div>
                                    <div className="flow-root mt-12 lg:ml-40">
                                        <ul role="list" className="">
                                            {/* create section */}
                                            {statusesArray?.created?.length > 0 ? statusesArray?.created?.map((event: any, eventIdx: any) => (
                                                <li key={eventIdx} className=''>
                                                    <div className={statusesArray?.created?.length == 1 ? "relative pb-9" : event.subStatus ? "relative pb-10" : statusesArray?.inProgress?.length > 0 ? event.subStatus || event.subStatus == "" ? "relative pb-0" : "relative pb-6" : statusesArray?.cancelled?.length > 0 ? "relative pb-2" : "relative"}>
                                                        {/* lines */}
                                                        <span className={statusesArray?.cancelled?.length > 0 ? "absolute top-4 left-4 -ml-px h-10 z-10 w-0.5 bg-indigo-500" : "absolute top-4 left-4 -ml-px h-full z-0 w-0.5 bg-gray-200"} aria-hidden="true" />
                                                        {eventIdx == 0 ? <div className="relative flex space-x-3 z-40">
                                                            <div className="">
                                                                {
                                                                    event?.status == Status.CREATED ?
                                                                        <span className="absolute mt-4 top-4 left-4 -ml-px w-0.5 h-10 z-0 bg-indigo-500" aria-hidden="true" />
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
                                                                <div className="">
                                                                    <span className="absolute top-0 left-4 -ml-px w-0.5 h-full bg-indigo-500" aria-hidden="true" />

                                                                    <div className="absolute flex space-x-3 items-center justify-center">

                                                                        {eventIdx === statusesArray?.created?.length - 1 && statusesArray?.inProgress?.length === 0 ? statusesArray?.cancelled?.length > 0 ? null : <span className=' ml-2.5 h-3 w-3 z-10 -mt-4 bg-indigo-500 rounded-full'></span> : null}

                                                                        <div className="min-w-0 flex-1 flex justify-between space-x-4">
                                                                            <p className={eventIdx === statusesArray?.created?.length - 1 && statusesArray?.inProgress?.length == 0 ? statusesArray?.cancelled?.length > 0 ? "text-sm ml-10 text-gray-500 capitalize" : "text-sm text-gray-500 capitalize ml-1.5 font-bold" : "text-sm ml-10 mt-6 text-gray-500 capitalize"}>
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
                                                    <div className="relative pb-12">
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
                                                                        <div className="min-w-0 flex-1  flex justify-center flex-col ">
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
                                                                                <p className={eventIdx === statusesArray?.inProgress?.length - 1 && statusesArray?.fulfilled?.length == 0 ? "text-sm text-gray-500 capitalize ml-1.5 font-bold" : "text-sm ml-10 text-gray-500 capitalize"}>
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
                                                            <div className={statusesArray?.inProgress?.length == 1 ? "relative pb-9" : event.subStatus ? "relative pb-10" : statusesArray?.fulfilled?.length > 0 ? event.subStatus || event.subStatus == "" ? "relative pb-0" : "relative pb-6" : statusesArray?.cancelled?.length > 0 ? "relative pb-2" : "relative"}>
                                                                {/* lines */}
                                                                <span className={statusesArray?.cancelled?.length > 0 ? "absolute top-4 left-4 -ml-px h-10 z-10 w-0.5 bg-indigo-500" : "absolute top-4 left-4 -ml-px h-full z-0 w-0.5 bg-gray-200"} aria-hidden="true" />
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
                                                                            <p className="text-sm pb-2 -mt-3 text-gray-500">{moment.unix(event?.updatedAt).format('lll')}</p>
                                                                        </div>
                                                                    </div>
                                                                    :
                                                                    null}
                                                                {event?.subStatus ?
                                                                    <div>
                                                                        <span className="absolute -top-5 left-4 -ml-px w-0.5 h-full bg-indigo-500" aria-hidden="true" />
                                                                        <div className="absolute flex space-x-3 items-center justify-center">

                                                                            {eventIdx === statusesArray?.inProgress?.length - 1 && statusesArray?.fulfilled?.length == 0 && statusesArray?.cancelled?.length == 0 ? <span className=' ml-2.5 h-3 w-3 z-10  bg-indigo-500 rounded-full'></span> : null}

                                                                            <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4 -mt-4">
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
                            </Transition.Child>
                        </div>
                    </Dialog>
                </Transition.Root >
            {/* </div> */}
        </div>
    )
}

export default FulfillmentDetails;