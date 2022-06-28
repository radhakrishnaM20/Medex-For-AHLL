//@no-check
import { Listbox, Transition } from "@headlessui/react";
import { MedexOrderStatus } from "../../models/MedexOrder";
import { Fragment, useCallback, useEffect, useState } from "react";
import { CheckIcon, ChevronDownIcon } from "@heroicons/react/outline";
import { dateNew } from './ReUsableFunctions';
import Modal from "./Modal";
import { useRouter } from 'next/router';
import AHLLBilling from "../../services/ahllbilling.service";
import { useAppSelector } from "../../redux/hooks";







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
    queryId
}: any) => {

    const [selectedCheckout, setSelectedCheckout] = useState(checkoutOptions[0]);
    const [showModal, setShowModal] = useState(false);
    const [styleState, setStyleState] = useState();
    const [closedDate, setclosedDate] = useState(ApiData?.closedInfo?.closedAt);
    const [openDate, setopenDate] = useState(ApiData?.openInfo?.openedAt);
    const [cancelledDate, setcancelledDate] = useState(ApiData?.cancelInfo?.cancelledAt);
    const [hidecancel, setHideCancel] = useState(false);
    // const [toggleReview, setReview] = useState(MedexOrderStatus.HIDDEN)
    // const [ApiData , setApiData] = useState(ApiData?.data?.order);

    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );
    const router = useRouter();
    console.log(ApiData, "The APi Data From Bill Action")
    const dateSethandler = () => {
        const closeDate = dateNew(ApiData?.closedInfo?.closedAt);
        const openDate = dateNew(ApiData?.openInfo?.openedAt);
        const cancelledDate = dateNew(ApiData?.cancelInfo?.cancelledAt);
        setclosedDate(closeDate);
        setopenDate(openDate);
        setcancelledDate(cancelledDate);
    }
    const current = new Date();
    let currentDate1 = ("0" + current.getDate()).slice(-2);
    let currentMonth = ("0" + (current.getMonth() + 1)).slice(-2);
    const currentDate = `${current.getFullYear()}-${currentMonth}-${currentDate1}`;
    const dateStr = currentDate;
    const date = new Date(dateStr);
    const timestampInMs = date.getTime();
    const unixTimestamp = Math.floor(timestampInMs / 1000);

    const cancelbillHandler = () => {
        // console.log(ApiData, "ApidData")
        setReview(true);
        MedexOrderStatus.HIDDEN = true;
        setHideCancel(true);

        console.log(ApiData, "ApidData")
        let lineItemsArray: any = [];
        for (let lop = 0; lop < ApiData?.lineItems.length; lop++) {
            const lineItemsSchema: any = {
                itemId: ApiData?.lineItems?.[lop]?.itemId,
                itemName: ApiData?.lineItems?.[lop]?.itemName,
                price: ApiData?.lineItems?.[lop]?.price,
                quantity: ApiData?.lineItems?.[lop]?.quantity,
                remarks: ApiData?.lineItems?.[lop]?.remarks,
                isCancelled: ApiData?.lineItems?.[lop]?.isCancelled,
                unitPrice: ApiData?.lineItems?.[lop]?.unitPrice,
                group: {
                    groupName: ApiData?.group?.groupName
                },
                subGroup: {
                    subGroupName: ApiData?.subGroup?.subGroupName
                }
            }
            lineItemsArray.push(lineItemsSchema);
            console.log(lineItemsArray, "lIneItemS Array")
        }

        const apiSchema = {
            clientId: loggedInUser?.appId,
            status: "cancelled",
            orderId: router.query?.orderId,
            customerInfo: {
                medexUid: ApiData?.customerInfo?.medexUid,
                appUserId: ApiData?.customerInfo?.appUserId,
                appUserDisplayId: ApiData?.customerInfo?.appUserDisplayId,
                fullName: ApiData?.customerInfo?.fullName,
                age: ApiData?.customerInfo?.age,
                gender: ApiData?.customerInfo?.gender,
                email: ApiData?.customerInfo?.email,
                phone: ApiData?.customerInfo?.phone,
                address: ApiData?.customerInfo?.address,
                uhid: ApiData?.customerInfo?.uhid,
            },
            facilityInfo: {
                facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
                facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
            },
            referralInfo: {
                referrerId: ApiData?.referralInfo?.referrerId,
                referrerType: ApiData?.referralInfo?.referrerType,
                referrerName: ApiData?.referralInfo?.referrerName,
            },
            //patientId: ApiData?.patientId,
            employerInfo: {
                // employerId: selectedEmployerSettings?.employerInfo?.employerId,
                // employerName: selectedEmployerSettings?.employerInfo?.employerName,
                // employeeIdentityDocuments: selectedEmployerSettings?.documents,
                // employerAgreementId: selectedEmployerSettings?.agreementId,
                // employerAgreementName: selectedEmployerSettings?.agreementName,
                // sponsorshipPercent: selectedEmployerSettings?.sponsorshipPercent,
            },
            rateCardInfo: {
                rateCardId: ApiData?.rateCardInfo?.rateCardId,
                rateCardName: ApiData?.rateCardInfo?.rateCardName,
            },
            lineItems: lineItemsSchema,

            // referredBy: {
            //   referredId: refferdId,
            //   referredby: refferdName,
            //   referrerDoctorId: refferdDoctorId,
            //   referrerDoctor: refferdDoctor,
            // },
            // planType: {
            //   planTypeId: planTypeId,
            //   planType: getPlanType,
            //   planNameId: planNameId,
            //   planName: planName,
            // },
            totalAmount: ApiData?.TotalPrice,
            //orderDate: orderDate,
            employerToPay: ApiData?.employerToPay,
            customerToPay: ApiData?.customerToPay,
            amountPaid: ApiData?.amountPaid,
            openInfo: {
                openedAt: ApiData?.openInfo?.openedAt,
                openedBy: ApiData?.openInfo?.openedBy,
                description: ApiData?.openInfo?.description,
            },
            closedInfo: {
                closedAt: ApiData?.closedInfo?.closedAt,
                closedBy: ApiData?.closedInfo?.closedBy,
                description: ApiData?.closedInfo?.description,
            },
            cancelInfo: {
                cancelledAt: ApiData?.cancleInfo?.cancelledAt,
                cancelledBy: ApiData?.cancleInfo?.cancelledBy,
                cancelReason: ApiData?.cancleInfo?.cancelReason,
                description: ApiData?.cancleInfo?.description,
            },
            //discountAmount: ApiData?.discountAmount ? ApiData?.discountAmount : 0,
            //couponDetails: "0",
            // patientDetails: [
            //   {
            //     patientName: patientDetails?.patientName,

            //     mobileNo: patientDetails?.mobileNo,
            //     emailId: patientDetails?.emailId,
            //     address: patientDetails?.address,
            //   },
            // ],

            //cancelReason: "",
            //reOpenReason: "",
            //finalizedDate: finalizedDate,
            //visitId: ApiData?.visitId ? ApiData?.visitId : queryId,
            // facilityId: facilityID
            //   ? facilityID
            //   : loggedInUser?.decodedTokenInfo?.facility?.facilityId,
            //medexorderId: "",
        };
        console.log(apiSchema, "ApiData in Bill Action");
        // AHLLBilling.updateOrdersData(apiSchema,ApiData?.orderId).then((res)=>{
        //     console.log(res,"CLosed In bill Action")
        // })


    }
    console.log(ApiData?.status, "Statussss")

    useEffect(() => {
        dateSethandler();

        if (orderStatus === 'open') {
            setStyleState(statusStyles.open)
        } else if (orderStatus === 'closed') {
            setStyleState(statusStyles.closed)
        } else if (orderStatus === 'cancelled') {
            setStyleState(statusStyles.cancelled);
        }
    }, [orderStatus, reason])

    const cancelPackage = (e: any) => {
        console.log(ApiData, "Api Data");
        // console.log(lineItemsSchema,'lineItemsSchema')
        const cancleList = {
            agreementInfo: ApiData?.agreementInfo,
            amountPaid: ApiData?.amountPaid,
            cancelInfo: {
                cancelledAt: unixTimestamp,
                cancelledBy: "",
                cancelReason: reason,
                description: "",
            },
            clientId: ApiData?.clientId,
            closedInfo: ApiData?.closedInfo,
            customerInfo: ApiData?.customerInfo,
            customerToPay: ApiData?.customerToPay,
            employerInfo: ApiData?.employerInfo,
            employerToPay: ApiData?.employerToPay,
            facilityInfo: ApiData?.facilityInfo,
            lineItems: lineItemsSchema,
            metaInfo: ApiData?.metaInfo,
            openInfo: ApiData?.openInfo,
            orderDisplayId: ApiData?.orderDisplayId,
            orderId: ApiData?.orderId,
            orderType: ApiData?.orderType,
            payments: ApiData?.payments,
            rateCardInfo: ApiData?.rateCardInfo,
            referralInfo: ApiData?.referralInfo,
            status: ApiData?.status,
            totalAmount: ApiData?.totalAmount,
            _id: ApiData?._id,
            cancelReason: reason
        }
        const creditNoteShema = {
            invoiceId: "",
            orderId: ApiData?.orderId,
            clientId: ApiData?.clientId,
            status: "initiated",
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
            templateInfo: { templateId: "", templateName: "" },
            notes: reason,
            totalAmount: ApiData?.totalAmount,
            // creditAmount: number,
            // creditTo: {
            //   name: string,
            //   address: string,
            //   clientType: CLIENT_TYPE,
            // },
        };
        const orderSchema = {
            order: cancleList,
            creditNote: creditNoteShema,
        };
        console.log("datatata", orderSchema)

        AHLLBilling.updateOrdersData(orderSchema, creditNoteShema?.orderId);
        alert("updated successfully");

    }
    return (
        <>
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
                            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">OpenedAt</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2"> {openDate}</dd>
                            </div>
                            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">CancelledAt</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{cancelledDate}</dd>
                            </div>
                            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">ClosedAt</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{closedDate}</dd>
                            </div>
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
                            : ApiData?.status === "closed"
                                ? "flex-shrink-0 px-3 py-1 text-blue-800 text-md text-base bg-blue-100 rounded-full"
                                : "flex-shrink-0 px-3 py-1 text-red-800 text-small text-base bg-red-200 rounded-full"}>
                        {orderStatus}
                    </div>
                    {queryId ? "" :
                        <a className="mt-1 max-w-2xl text-sm underline text-gray-500 cursor-pointer" onClick={() => setShowModal(true)}>View Log</a>
                    }

                    <div className="flex-auto flex gap-x-4 items-center justify-end">

                        {orderStatus === MedexOrderStatus.CLOSED || orderStatus === MedexOrderStatus.CANCELLED ? null : (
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

                        {orderStatus === MedexOrderStatus.CLOSED || orderStatus === MedexOrderStatus.CANCELLED ? null : (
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

                        {orderStatus === MedexOrderStatus.CLOSED || orderStatus === MedexOrderStatus.CANCELLED ? null : (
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
                        {orderStatus === MedexOrderStatus.CLOSED && !hidecancel ? (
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
