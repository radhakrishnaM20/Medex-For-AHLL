//@no-check
import { Listbox, Transition } from "@headlessui/react";
import { MedexOrderStatus, MedexOrderType } from "../../models/MedexOrder";
import { Fragment, useCallback, useEffect, useState } from "react";
import { CheckIcon, ChevronDownIcon } from "@heroicons/react/outline";
import { dateNew } from './ReUsableFunctions';
import Modal from "./Modal";
import { useRouter } from 'next/router';
import AHLLBilling from "../../services/ahllbilling.service";
import { useAppSelector } from "../../redux/hooks";
import moment from "moment";
import DailogBox from "./DailogBox";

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


const BillActionCenter = ({
    orderStatus,
    netAmountToPay,
    updateHandler,
    partialAmountChange,
    partialPayHandler,
    canceRefund,
    setShowEstimateModal,
    disable,
    lineItemsSchema,
    ApiData,
    toggleReview,
    setReview,
    reason,
    queryId,
    creditAt,
    selectedItemListAmount,
    setSelectedItemListAmount
}: any) => {

    const [selectedCheckout, setSelectedCheckout] = useState(checkoutOptions[0]);
    const [showModal, setShowModal] = useState(false);
    const [hidecancel, setHideCancel] = useState(false);
    const [openDate, setOpenDate] = useState('');
    const [closeDate, setCloseDate] = useState('');
    const [cancelledDate, setCancelledDate] = useState('');
    const [titleDataValue, setTitleDatavalue] = useState("");
    const [open, setOpen] = useState(false);
    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );
    const [lineItemsPrice, setLineItemsPrice] = useState(0)

    const router = useRouter();
    console.log(ApiData, "The APi Data From Bill Action")
    const dateSethandler = () => {
        const closeDate = dateNew(ApiData?.closedInfo?.closedAt);
        const openDate = dateNew(ApiData?.openInfo?.openedAt);
        const cancelledDate = dateNew(ApiData?.cancelInfo?.cancelledAt);
        setCloseDate(closeDate);
        setOpenDate(openDate);
        setCancelledDate(cancelledDate);

        setSelectedItemListAmount(
            lineItemsSchema.reduce(function (accumulator: any, item: any) {
                return (
                    item?.isCancelled ? (Number(accumulator) +
                        Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)) : (Number(accumulator) +
                            Number(0))
                )
            }, 0)
        )
    }
    const current = new Date();
    let currentDate1 = ("0" + current.getDate()).slice(-2);
    let currentMonth = ("0" + (current.getMonth() + 1)).slice(-2);
    const currentDate = `${current.getFullYear()}-${currentMonth}-${currentDate1}`;
    const dateStr = currentDate;
    const date = new Date(dateStr);
    const timestampInMs = date.getTime();
    const unixTimestamp = Math.floor(timestampInMs / 1000);
    let lineSchema: any;

    const cancelbillHandler = () => {
        // console.log(ApiData, "ApidData")
        setReview(true);
        MedexOrderStatus.HIDDEN = true;
        setHideCancel(true);

        console.log(ApiData, "ApidData")
    }


    useEffect(() => {
        dateSethandler();
    }, [ApiData?.openInfo?.openedAt, ApiData?.closedInfo?.closedAt, ApiData?.cancelInfo?.cancelledAt, lineItemsSchema, reason])


    if (toggleReview && ApiData?.orderType == MedexOrderType.CORPORATE_AGREEMENT) {
        lineSchema = lineItemsSchema?.filter((item: any) => {
            item.isCancelled = true
        })

    }
    let refund: any;
    let paidAmount: any;
    
    paidAmount = ApiData?.payments?.reduce(function (accumulator: any, item: any) {
        return (
            Number(accumulator) +
            Number(item?.paymentAmount)
        );
    }, 0)

    const cancelPackage = (e: any) => {

        console.log(ApiData, "Api Data");

        refund = (ApiData?.totalAmount - ((paidAmount ? paidAmount / 100 : 0)) - selectedItemListAmount) < 0 ? -(ApiData?.totalAmount - ((paidAmount ? paidAmount / 100 : 0)) - selectedItemListAmount) : 0;


        const creditNoteShema = {
            invoiceId: "",
            orderId: ApiData?.orderId,
            clientId: ApiData?.clientId,
            status: "initiated",
            // createdAt:'date',
            customerInfo: {
                medexUid: ApiData?.customerInfo?.medexUid,
                appUserId: ApiData?.customerInfo?.appUserId,
                appUserDisplayId: ApiData?.customerInfo?.appUserDisplayId,
                fullName: ApiData?.customerInfo?.fullName,
                age: ApiData?.customerInfo?.age ? ApiData?.customerInfo?.age : "",
                gender: ApiData?.customerInfo?.gender
                    ? ApiData?.customerInfo?.gender
                    : "",
                email: ApiData?.customerInfo?.email,
                phone: ApiData?.customerInfo?.phone,
                address: ApiData?.customerInfo?.address,
                uhid: "",
            },
            employerInfo: {
                employerId: ApiData?.employerInfo?.employerId
                    ? ApiData?.employerInfo?.employerId
                    : "",
                employerName: ApiData?.employerInfo?.employerName
                    ? ApiData?.employerInfo?.employerName
                    : "",
                employeeIdentityDocuments: ["", ""],
            },
            facilityInfo: {
                facilityId: ApiData?.facilityInfo?.facilityId,
                facilityName: ApiData?.facilityInfo?.facilityName,
                facilityType: "",
            },
            lineItems: lineItemsSchema,
            rateCardInfo: ApiData?.rateCardInfo,
            creditAmount: refund,
            creditTo: {
                name: ApiData?.customerInfo?.fullName,
                address: ApiData?.customerInfo?.address,
                clientType: creditAt?.clientType,
                refundMode: creditAt?.refundMode,
                bankDetails: {
                    accountName: creditAt?.accountName,
                    accountNo: creditAt?.accountNo,
                    ifsc: creditAt?.ifsc
                }
            },
            templateInfo: { templateId: "", templateName: "" },
            notes: reason,
            metaInfo: ApiData?.metaInfo
        };

        ApiData?.lineItems?.map((contest: any, idx: any) => {
            console.log(ApiData?.lineItems, lineItemsSchema, "ApiData?.lineItems")
            lineItemsSchema?.filter((items: any) => items.itemId === contest.itemId && items.isCancelled === true).map((creditItems: any) => {
                ApiData.lineItems[idx].isCancelled = true;
            })
        })
        let cancelInfo = {
            cancelledAt: moment(new Date()).unix(),
            cancelledBy: "",
            cancelReason: reason,
            description: "",
        };
        ApiData.cancelInfo = cancelInfo;
        ApiData.amountPaid = paidAmount/100;

        console.log(ApiData, "ApiData while cancelled")
        const orderSchema = {
            order: ApiData,
            creditNote: creditNoteShema,
        };
        console.log("datatata", orderSchema)

        AHLLBilling.updateOrdersData(orderSchema, creditNoteShema?.orderId);
        setTitleDatavalue("Cancelled Successfully");
        setOpen(true);
        // alert("updated successfully");

    }
    return (
        <>
          <DailogBox open={open} setOpen={setOpen} titleDataValue={titleDataValue} />
            {/******************* View Log Model Starts From ReUsable modal Component*********************/}
            <Modal
                title="Estimate"
                onClose={() => setShowModal(false)}
                show={showModal}
            >
                <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                    <div className="px-4 py-5 sm:px-6">
                        <h3 className="text-lg leading-6 font-medium text-gray-900">View Log Details</h3>
                    </div>
                    <div className="border-t border-gray-200">
                        <dl>
                            {ApiData?.openInfo?.openedAt ? <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">OpenedAt</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2"> {openDate}</dd>
                            </div> : ""}
                            {ApiData?.cancelInfo?.cancelledAt ? <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">CancelledAt</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{cancelledDate}</dd>
                            </div> : ""}
                            {ApiData?.closedInfo?.closedAt ? <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">ClosedAt</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{closeDate}</dd>
                            </div> : ""}

                        </dl>
                    </div>
                </div>
            </Modal>





            
            {/******************* View Log Model Starts From ReUsable modal Component*********************/}

            <div className="w-full">
                <div className="px-4 py-5 sm:px-6 flex gap-x-8 items-center text-sm">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">#AKJ2014671</h3>
                    <div
                        className={ApiData?.status === "open"
                            ? "flex-shrink-0 px-3 py-1 text-green-800 text-md text-base bg-green-100 rounded-full"
                            :ApiData?.status === "pending"
                            ? "flex-shrink-0 px-3 py-1 text-red-800 text-md text-base bg-red-200 rounded-full"
                            : ApiData?.status === "closed"
                                ? "flex-shrink-0 px-3 py-1 text-blue-800 text-md text-base bg-blue-100 rounded-full"
                                : ApiData?.status === "cancelled" ? "flex-shrink-0 px-3 py-1 text-red-800 text-small text-base bg-red-200 rounded-full" : "flex-shrink-0 px-3 py-1 text-green-800 text-md text-base bg-green-100 rounded-full"}>
                        {ApiData?.status ? orderStatus : `New Visit`}
                    </div>
                    {queryId ? "" :
                        <a className="mt-1 max-w-2xl text-sm underline text-gray-500 cursor-pointer" onClick={() => setShowModal(true)}>View Log</a>
                    }
                   

                    <div className="flex-auto flex gap-x-4 items-center justify-end">

                        {orderStatus === MedexOrderStatus.CLOSED || orderStatus === MedexOrderStatus.CANCELLED || orderStatus === MedexOrderStatus.PENDING ? null : (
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

                        {orderStatus === MedexOrderStatus.CLOSED || orderStatus === MedexOrderStatus.CANCELLED || orderStatus === MedexOrderStatus.PENDING ? null : (
                            <button
                                onClick={() => setShowEstimateModal(true)}
                                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >Print Estimate</button>
                        )}

                        {(netAmountToPay > 0) && (selectedCheckout.title === CheckoutType.PARTIAL_CHECKOUT) && (
                            <div>
                                <div>
                                    <input
                                        onChange={(e) => partialAmountChange(e)}
                                        // disabled={disable}
                                        type="text"
                                        name="partialAmount"
                                        placeholder="Amount to Checkout"
                                        className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                                    />
                                </div>
                            </div>
                        )}

                        {orderStatus === MedexOrderStatus.CLOSED || orderStatus === MedexOrderStatus.CANCELLED || hidecancel ? null : (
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
                        
                        {orderStatus === MedexOrderStatus.CLOSED || orderStatus === MedexOrderStatus.PENDING && !hidecancel ? (
                            <button
                                onClick={cancelbillHandler}
                                type="submit"
                                className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >Cancel</button>
                        ) : null}
                        {
                            hidecancel ? (
                                <button
                                    onClick={() => location.reload()}
                                    type="submit"
                                    className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                >Reset</button>
                            ) : null}

                        {
                            orderStatus === MedexOrderStatus.CLOSED && !toggleReview ? (
                                <button
                                    onClick={() => {
                                        window.print();
                                    }}
                                    type="submit"
                                    className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                >Download Invoice</button>
                            ) : null
                        }
                        {
                            toggleReview ? (
                                <button
                                    type="submit"
                                    onClick={(e) => cancelPackage(e)}
                                    disabled={reason.length == 0}
                                    className={reason.length == 0 ? "inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-gray-400" : "inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"}
                                >Review & Submit</button>
                            ) : null
                        }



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
                                Print Credit Note
                            </button>
                        ) : null}
                    </div>
                </div>
            </div>
        </>
    );
};

export default BillActionCenter;
