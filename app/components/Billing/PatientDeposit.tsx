import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { Fragment } from 'react'
import { Dialog, Transition } from '@headlessui/react'
import { CheckIcon } from '@heroicons/react/outline'
import { useAppSelector } from "../../redux/hooks";
import checkoutService from "../../services/checkout.service";
import patientDepositService from "../../services/patientDeposit.service";
import Router from "next/router";

const PatientDeposit = ({ medexUser }: any) => {



    //===============State Declaration Starts ==================//

    const [patientDepositTransferAmount, setPatientDepositTransferAmount] = useState<any>();
    // const [flag, setFalg] = useState(false);
    const [flagForAmount, setFalgForAmount] = useState(false);
    const [patientDepositData, setPatientDepositData] = useState<any>();
    const [open, setOpen] = useState(false)
    const [successMessage, setSuccessMessage] = useState("");
    const [patientAppUserId, setPatientAppUserId] = useState<any>();
    const [loading, setLoading] = useState(false);

    //===============State Declaration Ends ==================//

    const router = useRouter();


    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );


    const amountValidationHandler = async (e: any) => {
        var regex = /^[0-9]*$/;
        let isValid = regex.test(e.target.value);
        if(isValid){
            setPatientDepositTransferAmount(e.target.value);
        }
    }
    //===============getting patient deposit data and patient Data  Handler Fucntion Starts {Running in UseEffect} ==================//
    const patientDepositHandler = async () => {
        if (medexUser?.appUserId) {
            const patientDeposit: any = await patientDepositService.getPatientDepositByAppUserId(medexUser?.appUserId);
            console.log("patientDepositpatientDeposit", patientDeposit, medexUser)
            setPatientAppUserId(medexUser?.appUserId)
            setPatientDepositData(patientDeposit);
        }
    }
    //===============getting patient deposit data and patient Data  Handler Fucntion Ends ==================//

    //===============Creating new patient deposit  Handler Fucntion Starts ==================//
    const createPatientDepositHandler = async () => {
        const patientDepositFilter: any = await patientDepositService.getPatientDepositByAppUserId(medexUser?.appUserId).then((res: any) => {
        });

        if (patientDepositFilter?.data?.singlePatientDepositData === null || patientDepositFilter?.data?.singlePatientDepositData === undefined) {
            try {
                const patientAddress = {
                    "address": medexUser?.appUserInfo?.address ? medexUser?.appUserInfo?.address : null,
                }

                const createPatientDepositObj = {
                    "clientId": medexUser?.appUserId,
                    "customerInfo": {
                        "medexUID": medexUser?.medexUID,
                        "appUserId": medexUser?.appUserId,
                        "appUserDisplayId": medexUser?.appUserDisplayId,
                        "fullName": `${medexUser?.appUserInfo?.firstName} ${medexUser?.appUserInfo?.lastName}`,
                        "age": medexUser?.appUserInfo?.age,
                        "gender": medexUser?.appUserInfo?.gender,
                        "email": medexUser?.appUserInfo?.email,
                        "phone": Number(medexUser?.appUserInfo?.mobileNumber),
                        "address": patientAddress,
                        "prismUHID": medexUser?.prismUHID,
                    },
                    "transactionType": "credit",
                    "transactionAmount": 0
                }
                console.log("PatientDepositObj data", createPatientDepositObj)
                await patientDepositService.createPatientDeposit(createPatientDepositObj);
                setSuccessMessage("Deposit Created Succesfully")
                setOpen(true);

            } catch (error) {
                console.log(`Error${error}`)
            }

        }
    }
    //===============Creating new patient deposit Handler Fucntion Ends ==================//
    //===============RazoPay Payment integration  Hanlder   Starts ==================//

    const PatientDepositDetails = [{
        itemId: patientDepositData?.data?.singlePatientDepositData?.patientDepositId,
        itemCode: patientDepositData?.data?.singlePatientDepositData?.patientDepositId,
        mobile: medexUser?.appUserInfo?.mobileNumber,
        email: medexUser?.appUserInfo?.email,
        itemName: "recharge",
        amountInPaise: patientDepositTransferAmount * 100,
        price: patientDepositTransferAmount,
        netValue: patientDepositTransferAmount,
        quantity: 1
    }];

    const paymentOrderCreate = {
        clientId: medexUser?.appUserId,
        facilityInfo: loggedInUser?.decodedTokenInfo?.facility,
        orderRefId: patientDepositData?.data?.singlePatientDepositData?.patientDepositId,
        lineItems: PatientDepositDetails,
        successCallback: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/paymentsuccess`,
        failureCallback: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/paymentsuccess`,
        webhookUrl: patientDepositService.successCallBackWebHook(),
        customerInfo: {
            customerId: medexUser?.appUserId,
            firstName: medexUser?.appUserInfo?.firstName,
            lastName: medexUser?.appUserInfo?.lastName,
            email: medexUser?.appUserInfo?.email,
            phoneNumber: medexUser?.appUserInfo?.mobileNumber
        },
        checkoutAmount: patientDepositTransferAmount * 100,
        checkoutStatus: "initiated",
        isAllowPartialPayment: false,
        totalDisocuntAmount: 0,
        totalGstAmount: 0
    };


    const createPaymentOrder = async () => {

        setLoading(true);
        //checkout will get created
        console.log(paymentOrderCreate, "paymentOrdercreateobject")
        checkoutService.paymentCheckoutCreate(paymentOrderCreate).then((res) => {
            if (res?.data?.checkoutId) {
                if (res?.data?.checkoutId) {
                    let razorpayLink = checkoutService.connectRazorpaygateway(
                        res?.data?.checkoutId,
                        medexUser?.appUserInfo?.mobileNumber,
                        medexUser?.appUserInfo?.email,
                        medexUser?.appUserId,
                        patientAppUserId
                    );
                    router.push(razorpayLink);
                }
            }
        });
        setLoading(false)
    };
    //===============RazoPay Payment integration  Hanlder   Ends ==================//
    //===============patient deposit Add Money Handler Fucntion Starts ==================//
    const patientDepositRechargehandler = async () => {
        createPaymentOrder();
    }

    const routeHandler = () => {
        Router.push({
            pathname: "../billing/patientDepositHistory/",
            query: { appUserId: medexUser?.appUserId },
        });
    }

    //===============patient deposit Add Money Handler Fucntion Ends ==================//
    useEffect(() => {
        patientDepositHandler();
    }, [medexUser, open]);

    return (
        <>
            <div className="flex">

                {patientDepositData?.data?.singlePatientDepositData !== null ?
                    <div className="flex">

                        {/****************** patient deposiit  Amount Disply  JSX Starts  ***************/}

                        <section className="bg-white shadow overflow-hidden sm:rounded-lg p-5 mt-3 w-80 mr-3 ml-2" >
                            <div className="grid grid-cols-1 mt-6">
                                <div className="flex  ">
                                    <div className="flex mx-3">
                                        <p className="mr-2 self-center">Patient Deposit Balance : </p>
                                        <p className="self-center font-bold">{patientDepositData?.data?.singlePatientDepositData?.totalBalance / 100}</p>
                                    </div>
                                    {/* <div >
                                        <button onClick={() => setFalg(true)} className="text-white bg-cyan-500 hover:bg-cyan-800 focus:ring-4 focus:ring-cyan-300 font-medium rounded-full text-sm p-2.5 text-center inline-flex items-center  dark:bg-cyan-600 dark:hover:bg-cyan-700 dark:focus:ring-cyan-800"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 " fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                            </svg>
                                        </button>
                                    </div> */}
                                </div>
                            </div>
                        </section>

                        {/****************** patient deposit Amount Disply  JSX Ends  ***************/}


                        {/****************** Choose Options Starts  ***************/}
                        {/* {flag ? */}
                        <section className="bg-white shadow overflow-hidden sm:rounded-lg p-5 mt-3 w-80 mx-3">
                            <div className="grid grid-cols-1">
                                <div className="flex text-center">
                                    <button className="bg-white shadow overflow-hidden sm:rounded-lg p-3 mr-2" onClick={(e) => setFalgForAmount(true)}>Deposit Amount</button>
                                    <button className="bg-white shadow overflow-hidden sm:rounded-lg p-3" onClick={() => routeHandler()}> View History </button>
                                </div>
                            </div>
                        </section>
                        {/* : "" */}
                        {/* } */}
                        {/****************** Choose Options Ends  ***************/}


                        {/****************** Amount Input JSX Starts  ***************/}

                        {flagForAmount ?
                            <div className="flex">
                                <section className="bg-white shadow overflow-hidden sm:rounded-lg p-5 mt-3 w-90 flex">
                                    <div className="grid grid-cols-1 ">
                                        <div className="flex ">
                                            <input
                                                type="number"
                                                name="amount"
                                                id="amount"
                                                min={0}
                                                max={9999999999}
                                                onChange={(e) => amountValidationHandler(e)}
                                                className="shadow-sm py-3 mr-3 focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                                placeholder="Amount"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex items-center">
                                        <button
                                            onClick={patientDepositRechargehandler}
                                            type="button"
                                            className="items-center px-3 py-3 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                        >
                                            Add Money
                                        </button>
                                    </div>
                                </section>


                            </div> : ""
                        }

                        {/* <div>

                            <Loader />
                        </div> */}
                        {/****************** Amount Input JSX Ends  ***************/}

                    </div> :

                    <div className=" mt-3 ">

                        {/*<p className="my-2 text-gray-500">User Don't Have A deposit. Want To Create One ?</p>*/}
                        <button
                            onClick={createPatientDepositHandler}
                            type="button"
                            className="ml-2 inline-flex items-center px-3 py-3 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                            Create Patient Deposit
                        </button>

                    </div>
                }
            </div>

            {/*===============Payment Success Model Starts =====================*/}

            <Transition.Root show={open} as={Fragment}>
                <Dialog as="div" className="relative z-10" onClose={setOpen}>
                    <Transition.Child
                        as={Fragment}
                        enter="ease-out duration-300"
                        enterFrom="opacity-0"
                        enterTo="opacity-100"
                        leave="ease-in duration-200"
                        leaveFrom="opacity-100"
                        leaveTo="opacity-0"
                    >
                        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
                    </Transition.Child>

                    <div className="fixed z-10 inset-0 overflow-y-auto">
                        <div className="flex items-end sm:items-center justify-center min-h-full p-4 text-center sm:p-0">
                            <Transition.Child
                                as={Fragment}
                                enter="ease-out duration-300"
                                enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                                enterTo="opacity-100 translate-y-0 sm:scale-100"
                                leave="ease-in duration-200"
                                leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                                leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                            >
                                <Dialog.Panel className="relative bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:max-w-sm sm:w-full sm:p-6">
                                    <div>
                                        <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100">
                                            <CheckIcon className="h-6 w-6 text-green-600" aria-hidden="true" />
                                        </div>
                                        <div className="mt-3 text-center sm:mt-5">
                                            <Dialog.Title as="h3" className="text-lg leading-6 font-medium text-gray-900">
                                                {successMessage}
                                            </Dialog.Title>
                                            {successMessage === "Payment Success!" ?
                                                <div className="mt-2 flex text-center justify-center">
                                                    <p className="text-sm text-gray-500">Transferred Amount : {patientDepositTransferAmount}</p>
                                                </div> : ""
                                            }
                                        </div>
                                    </div>
                                    <div className="mt-5 sm:mt-6">
                                        <button
                                            type="button"
                                            className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                                            onClick={() => setOpen(false)}
                                        >
                                            Close
                                        </button>
                                    </div>
                                </Dialog.Panel>
                            </Transition.Child>
                        </div>
                    </div>
                </Dialog>
            </Transition.Root>

            {/*===============Payment Success Model Ends =====================*/}

        </>
    )
}
export default PatientDeposit;
