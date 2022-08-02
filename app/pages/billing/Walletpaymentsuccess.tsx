import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import AHLLBilling from "../../services/ahllbilling.service";
import ahllWalletService from "../../services/walletService.service";
import moment from "moment";

const WalletPaymentSuccess = () => {

    const [gateWayResponse, setGateWayResponse] = useState();
    const [gateWayDataArray, setgateWayDataArrray] = useState<any>([]);
    const [walletHistory, setWalletHistory] = useState<any>([]);
    const [walletHistoryFilter, setWalletHistoryFilter] = useState<any>([]);
    let testArray: any = [];
    const router = useRouter();
    const medexOrderIdQuery = router?.query?.medexOrderId;

    const getPaymentDetailsByMedexOrder = async (medexOrderId: any) => {
        const GettingAxios = await AHLLBilling.checkoutByOrderId(
            medexOrderId
        );
        setGateWayResponse(GettingAxios?.data?.checkout);
        gateWayDataArray.push(GettingAxios?.data?.checkout);
        setgateWayDataArrray(gateWayDataArray);
    }



    const getWalletHistory = async () => {
        const SingleWallet = await ahllWalletService.getWalletByWalletId(router?.query?.medexOrderId);
        const walletHistory = await ahllWalletService.getWalletHistoryByNumber(SingleWallet?.data?.order?.customerInfo?.phone);
        setWalletHistory(walletHistory);
    }



    const walletUpdateHandler = async () => {
        try {

            let wallet: any;
            walletHistory?.data?.getHistory.map((res: any) => {
                testArray.push(res?.paymentInfo?.paymentId)
                for (let lop: any = 0; lop < testArray.length; lop++) {
                    wallet = testArray[lop]
                }
            })
            gateWayDataArray.map((res: any) => {
                console.log(res, "Response Data ")
                res.map(async (response: any) => {

                    if (response?.checkoutId !== wallet || wallet === undefined) {
                        console.log(wallet, "ressss wallet")
                        const walletObj = {
                            "walletId": router?.query?.medexOrderId,
                            "transactionType": 'credit',
                            "transactionAmount": response?.paymentDetails?.amount,
                            "paymentInfo": {
                                "paymentId": response?.checkoutId,
                                "paymentMode": response?.paymentDetails?.method,
                                "paymentAmount": response?.paymentDetails?.amount,
                                "paymentStatus": "captured",
                                "created_at": moment(new Date()).unix(),
                                "gateWay": response?.paymentGateway
                            }
                        }
                        const testResponse = await ahllWalletService.createWallet(walletObj);
                        console.log(testResponse, "test Uodated Wallet Response")
                    }
                });
            })
        } catch (error) {
            console.log(error);
        }
    }

    useEffect(() => {
        if (router?.query?.status === 'success') {
            getPaymentDetailsByMedexOrder(medexOrderIdQuery);
            console.log("Function Called");
        }
        getWalletHistory()
    }, [medexOrderIdQuery, walletHistoryFilter, gateWayDataArray])


    return (
        <>

            <h1>Payment Success!</h1>
            <button onClick={walletUpdateHandler} className="inline-flex justify-center py-2  px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >Proceed</button>
        </>
    )
}
export default WalletPaymentSuccess;