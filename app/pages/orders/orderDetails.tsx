import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import paymentsService from "../../services/payments.service";



const  OrderDetails = () => {
    const router = useRouter()
    const { orderId }: any = router.query
    console.log("object", { orderId })

   const [orders, SetOrders] = useState<Array<any>>([])
 
    useEffect(() => {
        ViewOrder();
    }, [])

    const ViewOrder = () => {
        paymentsService.getComOrderTrack(orderId).then((response: any) => { 
            console.log("response nvjbfghdhfgjdnj",response?.data?.order)          
            SetOrders(response?.data?.order ?? [])
            console.log('view order data', orders)
        }).catch(err => {
            const message = `Error Fetching com orders`;
            console.log(message, err);
            toast.error(message);
        });
    }
    return (
        <div>
             {orders?.map((item: any, index: number) => (
            <div key={index} className="text-gray-600 text-lg">{item?.patientInfo?.firstName}</div> 
            ))}
        </div>
    )
}

export default OrderDetails;