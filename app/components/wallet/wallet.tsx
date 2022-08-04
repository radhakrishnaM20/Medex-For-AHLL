import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import ahllWalletService from "../../services/walletService.service"
import { Fragment } from 'react'
import { Dialog, Transition } from '@headlessui/react'
import { CheckIcon } from '@heroicons/react/outline'
import { useAppSelector } from "../../redux/hooks";
import AHLLBilling from "../../services/ahllbilling.service";



const Wallet = ({ getPatientData }: any) => {

    //===============State Declaration Starts ==================//

    const [walletTransferAmount, setWalletTransferAmount] = useState<any>();
    const [flag, setFalg] = useState(false);
    const [flagForAmount, setFalgForAmount] = useState(false);
    const [walletData, setWalletData] = useState<any>();
    const routerNew = useRouter();
    const [open, setOpen] = useState(false)
    const [successMessage, setSuccessMessage] = useState("");

    //===============State Declaration Ends ==================//

    const router = useRouter();


    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );

    //===============getting Wallet data and patient Data  Handler Fucntion Starts {Running in UseEffect} ==================//

    const walletHandler = async (getPatientData: any) => {
        const patientNumber = getPatientData?.data?.user?.appUserInfo?.mobileNumber;
        const wallet: any = await ahllWalletService.getWalletByNumber(patientNumber);
        setWalletData(wallet);
    }
    //===============getting Wallet data and patient Data  Handler Fucntion Ends ==================//


    //===============Creating new wallet  Handler Fucntion Starts ==================//

    const createWalletHandler = async () => {

        const walletFilter = await ahllWalletService.getWalletByNumber(Number(getPatientData?.data?.user?.appUserInfo?.mobileNumber));
        if (walletFilter?.data?.singleWalletData === null || walletFilter?.data?.singleWalletData === undefined) {
            try {
                const patientAddress = {
                    "address": getPatientData?.data?.user?.appUserInfo?.permanentAddress?.address,
                    "address1": getPatientData?.data?.user?.appUserInfo?.permanentAddress?.address1,
                    "country": getPatientData?.data?.user?.appUserInfo?.permanentAddress?.country,
                    "nationality": getPatientData?.data?.user?.appUserInfo?.permanentAddress?.nationality,
                    "pincode": getPatientData?.data?.user?.appUserInfo?.permanentAddress?.pincode
                }

                const createWalletObj = {
                    "clientId": getPatientData?.data?.user?.appId,
                    "customerInfo": {
                        "medexUid": getPatientData?.data?.user?.medexUID,
                        "appUserId": getPatientData?.data?.user?.appUserId,
                        "appUserDisplayId": getPatientData?.data?.user?.appUserDisplayId,
                        "fullName": getPatientData?.data?.user?.appUserInfo?.name,
                        "age": getPatientData?.data?.user?.appUserInfo?.age,
                        "gender": getPatientData?.data?.user?.appUserInfo?.gender,
                        "email": getPatientData?.data?.user?.appUserInfo?.email,
                        "phone": Number(getPatientData?.data?.user?.appUserInfo?.mobileNumber),
                        "address": patientAddress,
                        "uhid": null
                    },
                    "transactionType": "credit",
                    "transactionAmount": 0
                }

                await ahllWalletService.createWallet(createWalletObj);
                setSuccessMessage("Wallet Created Succesfully")
                setOpen(true);

            } catch (error) {
                console.log(`Error${error}`)
            }

        }
    }
    //===============Creating new wallet  Handler Fucntion Ends ==================//


    //===============RazoPay Payment integration  Hanlder   Starts ==================//


    const WalletDetails = [{
        itemId: walletData?.data?.singleWalletData?.walletId,
        itemCode: walletData?.data?.singleWalletData?.walletId,
        mobile: getPatientData?.data?.user?.appUserInfo?.mobileNumber,
        email: getPatientData?.data?.user?.appUserInfo?.email,
        itemName: "recharge",
        amountInPaise: walletTransferAmount * 100,
        price: walletTransferAmount,
        unitPrice: walletTransferAmount,
        quantity: 1
    }];

    const paymentOrderCreate: any = {
        clientId: getPatientData?.data?.user?.appId,
        facilityInfo: loggedInUser?.decodedTokenInfo?.facility,
        medexOrderId: walletData?.data?.singleWalletData?.walletId,
        merchantId: process.env.NEXT_PUBLIC_MERCHANT_ID, //"Fgo0iDPgJGABaR",
        lineItems: WalletDetails,
        redirectUrl: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/walletpaymentsuccess`,
        referenceId: getPatientData?.data?.user?.appUserId,
        extraInfo: walletTransferAmount * 100,
        finalAmount: walletTransferAmount * 100
    };



    const createPaymentOrder = async () => {
        console.log(paymentOrderCreate, "paymentOrderCreate");
        AHLLBilling.paymentOrderCreate(paymentOrderCreate).then((res) => {
            if (res?.data?.checkoutId) {
                if (res?.data?.checkoutId) {
                    let razorpayLink = AHLLBilling.connectRazorpaygateway(
                        res?.data?.checkoutId,
                        getPatientData?.data?.user?.appUserInfo?.mobileNumber,
                        getPatientData?.data?.user?.appUserInfo?.email,
                        getPatientData?.data?.user?.appUserId
                    );
                    router.push(razorpayLink);
                }
            }
        });
    };
    //===============Wallet Add Money Handler Fucntion Starts ==================//
    const walletRechargehandler = async () => {
        createPaymentOrder();

        // if (Number(getPatientData?.data?.user?.appUserInfo?.mobileNumber) === Number(walletData?.data?.singleWalletData?.customerInfo?.phone)) {
        //     if (walletTransferAmount === undefined || walletTransferAmount === " " || walletTransferAmount === null) {
        //         alert("Transfer Amount Can't be Empty..!")
        //     } else {
        //         try {
        //             const walletobj = {
        //                 "walletId": walletData?.data?.singleWalletData?.walletId,
        //                 "transactionType": "credit",
        //                 "transactionAmount": Number(walletTransferAmount)
        //             }
        //             await ahllWalletService.createWallet(walletobj);
        //             setSuccessMessage("Payment Success!")
        //             setFalg(false);
        //             setFalgForAmount(false);
        //             setOpen(true);
        //         } catch (error) {
        //             console.log(`Error${error}`)
        //         }
        //     }
        // }
    }
    //===============Wallet Add Money Handler Fucntion Ends ==================//
    //===============RazoPay Payment integration  Hanlder   Ends ==================//
    // console.log(getPatientData, "patiet")
    console.log(walletData, "patiet");
    useEffect(() => {
        walletHandler(getPatientData);
    }, [getPatientData, open]);

    return (
        <>

            <div className="flex">
                {walletData?.data?.singleWalletData !== null ?
                    <div className="flex">

                        {/****************** Wallet  Amount Disply  JSX Starts  ***************/}

                        <section className="bg-white shadow overflow-hidden sm:rounded-lg p-5 mt-3 w-80 mr-3 ml-2" >
                            <div className="grid grid-cols-1 ">
                                <div className="flex  ">
                                    <div className="flex mx-3">
                                        <p className="mr-2 self-center">Wallet Balance : </p>
                                        <p className="self-center font-bold">{walletData?.data?.singleWalletData?.totalBalance / 100}</p>
                                    </div>
                                    <div >
                                        <button onClick={() => setFalg(true)} className="text-white bg-cyan-500 hover:bg-cyan-800 focus:ring-4 focus:ring-cyan-300 font-medium rounded-full text-sm p-2.5 text-center inline-flex items-center  dark:bg-cyan-600 dark:hover:bg-cyan-700 dark:focus:ring-cyan-800"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 " fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                                                <path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/****************** Wallet  Amount Disply  JSX Ends  ***************/}


                        {/****************** Choose Options Starts  ***************/}
                        {flag ?
                            <section className="bg-white shadow overflow-hidden sm:rounded-lg p-5 mt-3 w-80 mx-3">
                                <div className="grid grid-cols-1">
                                    <div className="flex text-center">
                                        <button className="bg-white shadow overflow-hidden sm:rounded-lg p-3 mr-2" onClick={(e) => setFalgForAmount(true)}> Amount Deposit</button>
                                        <button className="bg-white shadow overflow-hidden sm:rounded-lg p-3" onClick={() => routerNew.push({ pathname: '../billing/wallethistory', query: { customerNumber: getPatientData?.data?.user?.appUserInfo?.mobileNumber } })}>View History</button>
                                    </div>
                                </div>
                            </section> : ""
                        }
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
                                                onChange={(e) => setWalletTransferAmount(e.target.value)}
                                                className="shadow-sm py-3 mr-3 focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                                placeholder="Amount"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <button
                                            onClick={walletRechargehandler}
                                            type="button"
                                            className=" items-center px-3 py-3 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                        >
                                            Add Money
                                        </button>
                                    </div>
                                </section>

                            </div> : ""
                        }
                        {/****************** Amount Input JSX Ends  ***************/}

                    </div> :

                    <div className=" mt-3 ">

                        <p className="my-2 text-gray-500">User Don't Have A Wallet. Want To Create One ?</p>
                        <button
                            onClick={createWalletHandler}
                            type="button"
                            className=" inline-flex items-center px-3 py-3 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                            Create Wallet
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
                                                    <p className="text-sm text-gray-500">Transferred Amount : {walletTransferAmount}</p>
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
export default Wallet;