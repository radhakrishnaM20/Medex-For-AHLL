import { Dialog, Transition } from "@headlessui/react";
import moment from "moment";
import { Router, useRouter } from "next/router";
import { Fragment, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import fulfillmentService from "../../services/fulfillment.service";
import { Status } from '../../constants/orders.constants';
import { NoStyleItemContext } from "antd/lib/form/context";
import { AnyObject } from "immer/dist/internal";
import TrackingDialogModal from "../../components/dailogModals/trackingDialogModal";
import { MedexOrderType } from "../../models/MedexOrder";

const FulfillmentDetails = () => {
    const [open, setOpen] = useState<boolean>(false)
    const [trackOpen, setTrackOpen] = useState<boolean>(false)
    const [trackOrder, setTrackOrder] = useState<boolean>(false)
    const [updateOpen, setUpdateOpen] = useState<boolean>(false)
    const router = useRouter()
    const { fulfillmentId }: any = router.query
    const [fulfillment, setFulfillment] = useState<any>()
    const [selectedItem, setSelectedItem] = useState<any>({});
    const [selectedTrackingItem, setSelectedTrackingItem] = useState<any>();
    const [selectedValue, setSelectedValue] = useState<any>("")
    const [subStatus, setSubStatus] = useState<any>("")
    const [viewPackage, setViewPackage] = useState<any>(false)
    const [statusesArray, setStatusesArray] = useState<any>();
    const [showTrackingModal, setShowTrackingModal] = useState(false);
    const itemInfoEndRef = useRef<any>(null);

    useEffect(() => {
        ViewOrder()
    }, [])

    const scrollToBottom = () => {
        itemInfoEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }

    const ViewOrder = () => {
        fulfillmentService.getFulfillmentDetails(fulfillmentId).then((response: any) => {
            setFulfillment(response?.data?.fulfillment ?? {})
        }).catch(err => {
            const message = `Error Fetching com fulfillment`;
            console.log(message, err);
            toast.error(message);
        });
    }
    const openDailog = () => {
        setOpen(true)
    }
    const openItemTrackDailog = (item: any) => {
        let statusesObj: any = {
            created: [],
            confirmed: [],
            inProgress: [],
            fulfilled: [],
            cancelled: [],
        };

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

    const openupdateDailog = () => {
        setUpdateOpen(true)
    }
    const openItemDetails = () => {
        if (viewPackage == false) {
            setViewPackage(true)
            scrollToBottom();
        }
        else setViewPackage(false)
    }
    const UpdateOrder = () => {
        const body = {
            status: selectedValue,
            subStatus
        }
        setSubStatus('')
        fulfillmentService.updateFulfillmentStatus(fulfillment?.fulfillmentId, body)
            .then((response: any) => {
                console.log('next response', response)
                toast.success(response?.data?.message);
                ViewOrder();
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
        setSubStatus('')
        fulfillmentService.updateItemStatus(fulfillment?.fulfillmentId, selectedItem.itemId, body)
            .then((response: any) => {
                console.log('next response', response)
                toast.success(response?.data?.message);
                ViewOrder();
            }).catch(err => {
                const message = `Error Updating Item status`;
                console.log(message, err);
                toast.error(message);
            })
        setUpdateOpen(false)
    }

    const openBill = () => {
        // router.push({
        //     pathname: '/billing/viewBills',
        //     query: { orderId: fulfillment.orderInfo?.orderId }
        // })
        console.log(fulfillment,`fulfillmentfulfillment`)
        if (MedexOrderType.CORPORATE_AGREEMENT === fulfillment?.orderInfo?.orderType) {
            router.push({
                pathname: "../billing/corporatebill",
                query: { orderId: fulfillment?.orderInfo?.orderId },
            });
        }

        if (MedexOrderType.RETAIL === fulfillment?.orderInfo?.orderType) {
            router.push({
                pathname: "/billing/retailBill",
                query: { orderId: fulfillment?.orderInfo?.orderId },
            });
        }
        if (MedexOrderType.CUSTOM === fulfillment?.orderInfo?.orderType) {
            router.push({
                pathname: "../billing/viewCustomPage",
                query: { orderId: fulfillment?.orderInfo?.orderId },
            });
        }
    }

    const openProfile = () => {
        router.push({
            pathname: '/registration/Info',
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
                        setShowTrackingModal(true)
                        setSelectedTrackingItem(fulfillment);
                        openItemTrackDailog(fulfillment);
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
            <div className="bg-white px-4 py-4 border-b m-6 border-gray-200 sm:px-6 rounded-lg shadow-md max-h-[39.5rem] overflow-y-auto">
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
                        <div className="flex justify-between pt-4 mr-4">
                            <h3 className="text-lg leading-6 font-medium text-gray-900 pt-2">Item Details</h3>
                            {(fulfillment.itemInfo.itemType === 'package') ?
                                <button onClick={openItemDetails} className="text-blue-700 hover:text-white border border-blue-700 hover:bg-blue-500 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-2 py-1 text-center mr-2 mb-2 dark:border-blue-500 dark:text-blue-500 dark:hover:text-white dark:hover:bg-blue-600 dark:focus:ring-blue-800">
                                    {viewPackage ? "Hide" : "View"} Package
                                </button> : null}
                        </div>
                        <div className="mt-2 space-y-2">
                            <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start">
                                <span>Name</span>
                                <div className="sm:mt-0 sm:col-span-2">
                                    <span className="-mt-4">{fulfillment?.itemInfo?.itemName ? fulfillment?.itemInfo?.itemName : "--"}</span>
                                </div>
                                <span>Unit Price</span>
                                <div className="sm:mt-0 sm:col-span-2">
                                    <span>{fulfillment?.itemInfo?.unitPrice ? (+fulfillment?.itemInfo?.unitPrice)?.toFixed(2) : "--"}</span>
                                </div>
                                <span>Quantity</span>
                                <div className="sm:mt-0 sm:col-span-2">
                                    <span>{fulfillment?.itemInfo?.quantity ? (+fulfillment?.itemInfo?.quantity)?.toFixed(2) : "--"}</span>
                                </div>
                                <span>Price</span>
                                <div className="sm:mt-0 sm:col-span-2">
                                    <span>{fulfillment?.itemInfo?.price ? (+fulfillment?.itemInfo?.price)?.toFixed(2) : "--"}</span>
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
                            <div ref={itemInfoEndRef} />
                            {viewPackage &&
                                <div className="">
                                    <div className="flex justify-start">
                                        <h3 className="text-lg leading-4 font-medium text-gray-900 pt-4 pb-4">Package Items</h3>
                                        <p className="pt-3.5 ml-1.5 font-medium">({fulfillment.itemInfo.inclusions.length})</p>
                                    </div>
                                    <div className="w-100 bg-white py-1 space-y-6">
                                        {/* <h3 className="text-lg leading-4 font-medium text-gray-900 pt-2">Package Items</h3> */}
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
                                                {fulfillment.itemInfo?.inclusions?.map((item: any, index: number) => (
                                                    <tbody className="divide-y divide-gray-200 bg-white" key={index}>
                                                        <tr>
                                                            <td className="hidden whitespace-nowrap px-3 py-4 text-sm text-gray-500 sm:table-cell">{item?.itemName}</td>
                                                            <td className="hidden whitespace-nowrap px-3 py-4 text-sm text-gray-500 sm:table-cell">{item?.itemCode}</td>
                                                            <td className="hidden whitespace-nowrap px-3 py-4 text-sm text-gray-500 lg:table-cell">{item?.itemDescription}</td>
                                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                                <button onClick={() => {
                                                                    setShowTrackingModal(true)
                                                                    setSelectedTrackingItem(item);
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
                                    </div>
                                </div>
                            }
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
                </Transition.Root>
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
                </Transition.Root>
                {showTrackingModal && (
                    <TrackingDialogModal
                        statusesArray={statusesArray}
                        setShowTrackingModal={setShowTrackingModal}
                        showTrackingModal={showTrackingModal}
                        selectedTrackingItem={selectedTrackingItem}
                    />
                )}
            </div>
        </div>
    )
}

export default FulfillmentDetails; 
