import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import AHLLBilling from "../../services/ahllbilling.service";
import ahllWalletService from "../../services/walletService.service";
import moment from "moment";

const WalletPaymentSuccess = () => {




    let paymentsArray: any = [];
    const router = useRouter();
    const medexOrderIdQuery = router?.query?.medexOrderId;

    const getPaymentDetailsByMedexOrder = async (medexOrderId: any) => {
        const GettingAxios = await AHLLBilling.checkoutByOrderId(
            medexOrderId
        );

        console.log(GettingAxios?.data?.checkout, "Response Data1");
        walletUpdateHandler(GettingAxios?.data?.checkout)
    }



    const walletUpdateHandler = async (gatewayResponse: any) => {
        try {

            paymentsArray = [];
            gatewayResponse.map((payment: any) => {
                console.log(payment, "ressss wallet")
                const paymentSchema = {
                    "paymentId": payment?.checkoutId,
                    "paymentMode": payment?.paymentDetails?.method,
                    "paymentAmount": payment?.paymentDetails?.amount,
                    "paymentStatus": payment?.paymentDetails?.status,
                    "created_at": moment(new Date()).unix(),
                    "gateWay": payment?.paymentGateway
                }
                paymentsArray.push(paymentSchema);
            })

            const walletObj = {
                "walletId": router?.query?.medexOrderId,
                "transactionType": 'credit',
                "paymentInfo": paymentsArray
            }
            console.log(walletObj, "Response Data2");
            ahllWalletService.createWallet(walletObj);

            const SingleWallet: any = await ahllWalletService.getWalletByWalletId(router?.query?.medexOrderId);
            router.push(`/customer/${SingleWallet?.data?.order?.customerInfo?.medexUid}`);

        } catch (error) {
            console.log(error);
        }
    }

    useEffect(() => {
        getPaymentDetailsByMedexOrder(medexOrderIdQuery);
    }, [medexOrderIdQuery])


    return (
        <>
            <h1>Payment Success!</h1>
        </>
    )
}
export default WalletPaymentSuccess;