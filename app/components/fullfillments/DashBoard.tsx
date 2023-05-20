//@ts-nocheck
import { useRouter } from "next/router"
import { useEffect, useState } from "react"
import fulfillmentService from "../../services/fulfillment.service"
import CustomerInfo from "./customerInfo"
import OrderInfo from "./orderDetails"
import TableList from "./tableItems"


const OrdersDashBoard = () => {
    const [fulfillmentData, setFulfillmentData] = useState([])
    const router = useRouter();

  let orderId = router.query.orderId;
  
    const orderData = async (orderId) => {
        const data = await fulfillmentService.getFulfillmentByOrderId(orderId)
        setFulfillmentData(data?.data?.fullfillmentData)
    }
    console.log(fulfillmentData, `fulfillmentData1010`)

    useEffect(() => {
        orderData(orderId)
    }, [orderId])
    return (
        <div className="flex flex-col max-h-[44.5rem] overflow-y-auto ">
            <div className="min-w-0 p-6 flex-1">
                <h2 className="text-2xl font-bold  leading-7 text-gray-900 sm:truncate sm:text-3xl sm:tracking-tight">
                    Fullfillment Dashboard
                </h2>
            </div>
            <div>
                <OrderInfo fulfillmentData={fulfillmentData} />
            </div>
            <div className="sm:col-span-1 m-4">
                <dt className="text-sm font-medium text-gray-500">Facility Info</dt>
                <dd className="mt-4 text-sm text-gray-900">
                    {fulfillmentData?.[0]?.facilityInfo?.facilityName}
                </dd>

            </div>
            <hr />
            <div>
                <CustomerInfo fulfillmentData={fulfillmentData} />
            </div>
            <div>
                <TableList 
                fulfillmentData={fulfillmentData} 
                orderData={orderData} 
                orderId={orderId}
                showUpdate = {true}
                />
            </div>


        </div>


    )
}

export default OrdersDashBoard