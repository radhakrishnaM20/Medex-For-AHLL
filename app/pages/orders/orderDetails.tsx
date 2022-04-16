import { Dialog, Transition } from "@headlessui/react";
import moment from "moment";
import { useRouter } from "next/router";
import { Fragment, useEffect, useState } from "react";
import { toast } from "react-toastify";
import paymentsService from "../../services/payments.service";
import { Status } from './model';


const OrderDetails = () => {

    const [open, setOpen] = useState<boolean>(false)

    const router = useRouter()
    const { orderId }: any = router.query
    console.log("object", { orderId })

    const [order, SetOrder] = useState<any>()
    const [selectedValue, setSelectedValue] = useState<any>()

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
            status: selectedValue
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
        console.log('query', {query: { orderId: order?.medexOrderId }},order)
        router.push({
            pathname: './ordertarcking',
            query: { orderId: order?.medexOrderId }
        })
    }
    
    return (
        <div>
            <div className="flex justify-between items-center m-8">
                <div className="lg:ml-96 text-2xl flex font-bold">Order Details</div>
                <div className="flex">
                    <button onClick={TrackOrder}
                        className="cursor:alias bg-blue-500 hover:bg-blue-700 px-1 py-1 text-white font-normal font-sarif border-transparent rounded">Track
                        Order
                    </button>
                    <button onClick={openDailog}
                        className="bg-blue-500 ml-4 hover:bg-blue-700 text-white px-1 py-1 font-normal border border-transparent rounded">Update
                        Order
                    </button>
                </div>
            </div>
            <div className="bg-white px-4 py-4 border-b m-6 border-gray-200 sm:px-6 rounded-lg shadow-md">
                <div className="mt-2 space-y-2">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">Order Details</h3>
                    <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start">
                        {order ?
                        <>
                         <span>Order Id</span>
                        <div className="sm:col-span-2">
                            <span>{order?.medexOrderId}</span>
                        </div> 
                        </>: null}
                        {order?.itemDetails ?
                        <>
                        <span>Order Name</span>
                        <div className="sm:mt-0 sm:col-span-2">
                            <span className="-mt-4">{order?.itemDetails?.itemDetailsName}</span>
                        </div> </> :null}
                        {order?.orderCategoryInfo ?
                        <>
                        <span>Order Category</span>
                        <div className="sm:mt-0 sm:col-span-2">
                            <span>{order?.orderCategoryInfo?.orderCategoryName}</span>
                        </div> </> :null}
                        {order?.itemDetails ?
                        <>
                        <span>Order Specification</span>
                        <div className="sm:mt-0 sm:col-span-2">
                            <span>{order?.itemDetails?.itemDetailsSpecification}</span>
                        </div> </> :null}
                        {order ?
                        <>
                        <span>Order Status</span>
                        <div className="sm:mt-0 sm:col-span-2">
                            <span>{order?.status}</span>
                        </div>
                        </> :null}
                        {order?.price ?
                        <>
                        <span>Price</span>
                        <div className="sm:mt-0 sm:col-span-2">
                            <span>{order?.price}</span>
                        </div> </> :null}
                    </div>
                </div>
                <div className="sm:border-t sm:border-gray-200 mt-4">
                    <h3 className="text-lg leading-6 font-medium text-gray-900 pt-4 ">Patient Details</h3>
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
                </div>
                {order?.location ?
                <div className="sm:border-t sm:border-gray-200 mt-4">
                    <div className="space-y-2">
                        <h3 className="text-lg leading-6 font-medium text-gray-900 pt-4 ">Location</h3>
                        <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start">
                            <span>Location</span>
                            <div className="sm:col-span-2">
                                <span>{order?.location?.locationName}</span>
                            </div>
                        </div>
                    </div> 
                </div> :null}
            </div>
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
                                                {/* <div
                                                    className="font-sarif font-normal text-gray-500 text-sm tracking-wide">
                                                    <span
                                                        className="font-sarif font-normal text-gray-700 text-sm pr-1 tracking-wide">Order-Id:</span>{dailogData?.medexOrderId}
                                                </div> */}
                                                <div className="flex flex-row justify-between">
                                                    <div
                                                        className="-flex flex-col font-normal text-gray-600 text-md tracking-wide">
                                                        <span
                                                            className="font-normal text-gray-700 text-md tracking-wide">Created At : </span>{moment.unix(order?.metaInfo?.createdAt).format('lll')}
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <button onClick={() => setOpen(false)}>
                                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                                            </svg>
                                                        </button>
                                                    </div>
                                                </div>
                                                <div
                                                    className="font-normal text-gray-500 text-md tracking-wide">
                                                    <span
                                                        className="font-normal text-gray-800 text-md tracking-wide">Order Status : </span>{order?.status}
                                                </div>
                                                <div className="space-y-3 font-sarif font-normal font-lg mt-3 mb-1">Update
                                                    Your Status Below :
                                                </div>
                                                <select
                                                    defaultValue={Status.DEFAULT}
                                                    onChange={e => setSelectedValue(e.target.value)}
                                                    className="form-select appearance-none block w-full px-3 py-1.5 text-base font-normal text-gray-700 bg-white bg-clip-padding bg-no-repeat border border-solid border-gray-300 rounded transition ease-in-out mt-3 focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"
                                                    aria-label="Default select example">
                                                    <option value={Status.DEFAULT}>choose Status</option>
                                                    <option value={Status.CREATED}>Created</option>
                                                    {/* <option value={Status.CONFIRMED}>Confirmed</option> */}
                                                    <option value={Status.IN_PROGRESS}>In Progress</option>
                                                    <option value={Status.FULFILLED}>Fulfilled</option>
                                                    <option value={Status.CANCELLED}>Cancelled</option>
                                                    <option value={Status.REFUND}>Refund</option>
                                                </select>
                                                <button
                                                    type="button"
                                                    onClick={UpdateOrder}
                                                    className="mt-5 sm:mt-6 bg-transparent hover:bg-blue-500 text-blue-700 font-semibold hover:text-white py-1 px-1 border border-blue-500 hover:border-transparent inline-flex justify-center w-full rounded-md"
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
        </div>
    )
}

export default OrderDetails;