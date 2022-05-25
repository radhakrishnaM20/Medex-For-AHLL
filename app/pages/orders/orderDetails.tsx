import { Dialog, Transition } from "@headlessui/react";
import moment from "moment";
import { Router, useRouter } from "next/router";
import { Fragment, useEffect, useState } from "react";
import { toast } from "react-toastify";
import paymentsService from "../../services/payments.service";
import { Status } from '../../constants/orders.constants';

const OrderDetails = () => {
    const [open, setOpen] = useState<boolean>(false)
    const router = useRouter()
    const { orderId }: any = router.query
    console.log("object", { orderId })
    const [order, SetOrder] = useState<any>()
    const [selectedValue, setSelectedValue] = useState<any>("")
    const [subStatus, setSubStatus] = useState<any>("")
    useEffect(() => {
        ViewOrder();
    }, [])

    const ViewOrder = () => {
        paymentsService.getComOrderTrack(orderId).then((response: any) => {
            console.log("response nvjbfghdhfgjdnj", response?.data?.order)
            SetOrder(response?.data?.order ?? [])
        }).catch(err => {
            const message = `Error Fetching com orders`;
            console.log(message, err);
            toast.error(message);
        });
    }
    const openDailog = () => {
        setOpen(true)
    }
    const UpdateOrder = () => {
        const body = {
            status: selectedValue,
            subStatus
        }
        paymentsService.updateComOrderStatus(order?.medexOrderId, body)
            .then((response: any) => {
                console.log('next response', response)
                toast.success(response?.data?.message);
            }).catch(err => {
                const message = `Error Updating order status`;
                console.log(message, err);
                toast.error(message);
            })
        setOpen(false)
    }

    const TrackOrder = () => {
        console.log('query', { query: { orderId: order?.medexOrderId } }, order)
        router.push({
            pathname: './ordertarcking',
            query: { orderId: order?.medexOrderId }
        })
    }

    const openBill = () => {
        console.log('open bill', { query: { orderId: order?.paymentInfo?.paymentId }})  
        router.push({
            pathname: '/billing/viewBills',
            query: { orderId: order?.paymentInfo?.paymentId }
        })
    }

    const openProfile = () => {
        console.log("profile")
        return toast.info("Under construction")
    }

    return (
        <div>
            <div className="flex justify-between items-center m-8">
                <div className="lg:ml-96 text-2xl flex font-bold">Order Details</div>
                <div className="flex">
                    <button onClick={TrackOrder}
                        className="cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-600 hover:text-white font-normal font-sarif py-1 px-2 border border-blue-500 rounded shadow mr-2">Track
                        Order
                    </button>
                    <button onClick={openDailog}
                        className="cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-600 hover:text-white font-normal font-sarif py-1 px-2 border border-blue-500 rounded shadow">Update
                        Order
                    </button>
                </div>
            </div>
            <div className="bg-white px-4 py-4 border-b m-6 border-gray-200 sm:px-6 rounded-lg shadow-md">
                {order ?
                    <div className="mt-2 space-y-2">
                        <h3 className="text-lg leading-6 font-medium text-gray-900">Order Details</h3>
                        <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start">
                            <span>Order Id</span>
                            <div className="sm:col-span-2">
                                <span>{order?.medexOrderId}</span>
                            </div>
                            <span>Order Status</span>
                            <div className="sm:mt-0 sm:col-span-2">
                                <span>{order?.status}</span>
                            </div>
                        </div>
                    </div> : null}
                {order?.itemInfo ?
                    <div className="sm:border-t sm:border-gray-200 mt-4">
                        <h3 className="text-lg leading-6 font-medium text-gray-900 pt-4">Item Details</h3>
                        <div className="mt-2 space-y-2">
                            <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start">
                                <span>Item Name</span>
                                <div className="sm:mt-0 sm:col-span-2">
                                    <span className="-mt-4">{order?.itemInfo?.itemName}</span>
                                </div>
                                <span>Item Price</span>
                                <div className="sm:mt-0 sm:col-span-2">
                                    <span>{order?.itemInfo?.itemPrice}</span>
                                </div>
                                <span>Item Quantity</span>
                                <div className="sm:mt-0 sm:col-span-2">
                                    <span>{order?.itemInfo?.itemQuantity}</span>
                                </div>
                                <span>service Group</span>
                                <div className="sm:mt-0 sm:col-span-2">
                                    <span>{order?.itemInfo?.serviceGroup?.serviceGroupName}</span>
                                </div>
                                <span>service SubGroup</span>
                                <div className="sm:mt-0 sm:col-span-2">
                                    <span>{order?.itemInfo?.serviceSubGroup?.serviceSubGroupName}</span>
                                </div>
                            </div>
                        </div>
                    </div> : null}
                <div className="sm:border-t sm:border-gray-200 mt-4">
                    <div className="flex justify-between pt-4 mr-4">
                        <h3 className="text-lg leading-6 font-medium text-gray-900 pt-2">Patient Details</h3>
                        <button onClick={openProfile}className="text-blue-700 hover:text-white border border-blue-700 hover:bg-blue-500 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-2 py-1 text-center mr-2 mb-2 dark:border-blue-500 dark:text-blue-500 dark:hover:text-white dark:hover:bg-blue-600 dark:focus:ring-blue-800">
                            Open Profile
                        </button>
                    </div>
                    <div className="mt-2 space-y-2">
                        <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start">
                            {order?.patientInfo?.patientId ?
                                <>
                                    <span>Patient Id</span>
                                    <div className="sm:col-span-2">
                                        <span>{order?.patientInfo?.patientId}</span>
                                    </div> </> : null}
                            {order?.patientInfo ?
                                <>
                                    <span>Patient Name</span>
                                    <div className="sm:col-span-2">
                                        <span className="-mt-2">{order?.patientInfo?.title} {order?.patientInfo?.firstName} {order?.patientInfo?.lastname}</span>
                                    </div>
                                    <span>Email</span>
                                    <div className="sm:col-span-2">
                                        <span className="-mt-2">{order?.patientInfo?.email}</span>
                                    </div>
                                    <span>Date-Of-Birth</span>
                                    <div className="sm:col-span-2">
                                        <span className="-mt-2">{moment.unix(order?.patientInfo?.dob).format('DD-MM-YYYY')}</span>
                                    </div>
                                    <span>Gender</span>
                                    <div className="sm:col-span-2">
                                        <span className="-mt-2">{order?.patientInfo?.gender}</span>
                                    </div> </> : null}
                        </div>
                    </div>
                    {order?.patientInfo?.address ?
                        <div className="mt-2 space-y-2">
                            <h4 className="text-lg leading-6 font-medium text-gray-700 pt-2">Address</h4>
                            <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start">
                                <span>House No</span>
                                <div className="sm:col-span-2">
                                    <span>{order?.patientInfo?.address?.house}</span>
                                </div>
                                <span>Location</span>
                                <div className="sm:col-span-2">
                                    <span className="-mt-2">{order?.patientInfo?.address?.location}</span>
                                </div>
                                <span>Street</span>
                                <div className="sm:col-span-2">
                                    <span className="-mt-2">{order?.patientInfo?.address?.street}</span>
                                </div>
                                <span>Muncipality</span>
                                <div className="sm:col-span-2">
                                    <span className="-mt-2">{order?.patientInfo?.address?.muncipality}</span>
                                </div>
                                <span>District</span>
                                <div className="sm:col-span-2">
                                    <span className="-mt-2">{order?.patientInfo?.address?.district}</span>
                                </div>
                                <span>Zipcode</span>
                                <div className="sm:col-span-2">
                                    <span className="-mt-2">{order?.patientInfo?.address?.zipcode}</span>
                                </div>
                                <span>State</span>
                                <div className="sm:col-span-2">
                                    <span className="-mt-2">{order?.patientInfo?.address?.state}</span>
                                </div>
                                <span>Country</span>
                                <div className="sm:col-span-2">
                                    <span className="-mt-2">{order?.patientInfo?.address?.country}</span>
                                </div>
                            </div>
                        </div> : null}
                </div>
                {order?.location ?
                    <div className="sm:border-t sm:border-gray-200 mt-4">
                        <div className="space-y-2">
                            <h3 className="text-lg leading-6 font-medium text-gray-900 pt-4 ">Location</h3>
                            <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start">
                                <span>Location Name</span>
                                <div className="sm:col-span-2">
                                    <span>{order?.location?.locationName}</span>
                                </div>
                            </div>
                        </div>
                    </div> : null}
                {order?.paymentInfo ?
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
                                                Update Order Status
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
                                                Order Status:
                                            </div>
                                            <div className="font-normal text-gray-600 -ml-20 capitalize text-md tracking-wide">
                                                {' ' + order?.status}
                                            </div>
                                            {
                                                order?.statusLog?.length > 0
                                                    ?
                                                    <>
                                                        <div className="font-normal text-gray-800 text-md tracking-wide capitalize">
                                                            Sub Status:
                                                        </div>
                                                        <div className="font-normal flex flex-col text-gray-600 -ml-20 capitalize text-md tracking-wide">
                                                            {order?.statusLog ?
                                                                <>
                                                                    <div>
                                                                        {order?.statusLog?.length > 0 && order?.statusLog[order?.statusLog?.length - 1].subStatus ? `${order?.statusLog[order?.statusLog?.length - 1].subStatus}` : null}
                                                                    </div>
                                                                    <div>
                                                                        {order?.statusLog?.length > 0 && order?.statusLog[order?.statusLog?.length - 1].updatedAt ? `${moment.unix(order?.statusLog[order?.statusLog?.length - 1].updatedAt).format('lll')}` : ""}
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

                                                    {order?.status == Status.IN_PROGRESS || order?.status == Status.FULFILLED || order?.status == Status.CANCELLED || order?.status == Status.REFUND ? null :
                                                        <option value={Status.CREATED}>Created</option>}

                                                    {order?.status == Status.FULFILLED || order?.status == Status.CANCELLED || order?.status == Status.REFUND ? null :
                                                        <option value={Status.IN_PROGRESS}>In Progress</option>}

                                                    {order?.status == Status.CANCELLED || order?.status == Status.REFUND ? null :
                                                        <option value={Status.FULFILLED}>Fulfilled</option>}

                                                    {order?.status == Status.FULFILLED ? null :
                                                        <>
                                                            {order?.status == Status.REFUND ? null :
                                                                <option value={Status.CANCELLED}>Cancelled</option>}
                                                            {
                                                                order?.status == Status.CREATED || order?.status == Status.IN_PROGRESS ? null : <option value={Status.REFUND}>Refund</option>
                                                            }
                                                        </>}
                                                </select>
                                            </div>
                                            <div className="space-y-3 font-sarif text-gray-800 font-normal font-lg mt-5 mb-1">Enter Sub Status{order?.status == selectedValue ? <span className="text-red-800 text-bold">*</span> : null}</div>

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
                                                disabled={!selectedValue || selectedValue == Status.DEFAULT ? true : order?.status == selectedValue ? subStatus && subStatus?.length > 0 ? false : true : false}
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
        </div>
    )
}

export default OrderDetails;