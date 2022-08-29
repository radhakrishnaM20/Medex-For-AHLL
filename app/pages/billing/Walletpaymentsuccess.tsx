import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import AHLLBilling from "../../services/ahllbilling.service";
import ahllWalletService from "../../services/walletService.service";
import moment from "moment";
import AppUserId from "../../services/getAppUserId.service";

const WalletPaymentSuccess = () => {




    let paymentsArray: any = [];
    const router = useRouter();
    const checkoutId = router?.query?.checkoutId;

    const [gateWatResponse, setGateWayResponse] = useState<any>();
    const [appUser, setAppUser] = useState<any>();

    const getPaymentDetailsByMedexOrder = async (checkoutId: any) => {
        const GettingAxios = await AHLLBilling.checkoutByCheckoutId(
            checkoutId
        );

        setGateWayResponse(GettingAxios?.data?.checkout);
        walletUpdateHandler(GettingAxios?.data?.checkout)
        getAppUserId(
            GettingAxios?.data.checkout?.customerInfo?.customerId

        );
    }

    const getAppUserId = async (patientId: any) => {
        const getUserData = await AppUserId.getAppUserInfo(patientId);
        setAppUser(getUserData?.data?.user?.medexUID)
        console.log(getUserData?.data?.user?.medexUID)
    };

    const walletUpdateHandler = async (gatewayResponse: any) => {
        try {

            console.log(gateWatResponse, "gatewayResponse")
            paymentsArray = [];
            gatewayResponse?.transactions?.map((payment: any) => {


                console.log(payment, "ressss wallet")
                const paymentSchema = {
                    "paymentId": payment?.gatewayReferenceNo,
                    "paymentMode": payment?.paymentMethod,
                    "paymentAmount": payment?.paymentAmount,
                    "paymentStatus": payment?.paymentStatus,
                    "created_at": payment?.paymentDate,
                    "checkoutId": checkoutId,
                    "gateWay": payment?.paymentGateway
                }
                paymentsArray.push(paymentSchema);
            })


            const walletObj = {
                "walletId": gateWatResponse?.orderRefId,
                "checkoutId": checkoutId,
                "transactionType": 'credit',
                "paymentInfo": paymentsArray
            }

            // ahllWalletService.createWallet(walletObj);
            // ahllWalletService.creditWalletWebhookHandler(walletObj)
            console.log(appUser, "AppUSerData")
            if (appUser) {
                router.push(`/customer/${appUser}`);

            }

        } catch (error) {
            console.log(error);
        }

    }

    useEffect(() => {
        getPaymentDetailsByMedexOrder(router?.query?.checkoutId);
    }, [router?.query?.checkoutId, appUser])


    return (
        <>
            <h1>Payment Success!</h1>
        </>
    )
}
export default WalletPaymentSuccess;