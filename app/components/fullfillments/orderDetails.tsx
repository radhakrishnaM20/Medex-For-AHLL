import moment from "moment";
import Router from "next/router";
import { MedexOrderType } from "../../models/MedexOrder";

const OrderInfo = ({ fulfillmentData }: any) => {

    const orderRoute = () => {

        if (MedexOrderType.CORPORATE_AGREEMENT === fulfillmentData?.[0]?.orderInfo?.orderType) {
            Router.push({
                pathname: "../billing/corporatebill",
                query: { orderId: fulfillmentData?.[0]?.orderInfo?.orderId },
            });
        }

        if (MedexOrderType.RETAIL === fulfillmentData?.[0]?.orderInfo?.orderType) {
            Router.push({
                pathname: "/billing/retailBill",
                query: { orderId: fulfillmentData?.[0]?.orderInfo?.orderId },
            });
        }
        if (MedexOrderType.CUSTOM === fulfillmentData?.[0]?.orderInfo?.orderType) {
            Router.push({
                pathname: "../billing/viewCustomPage",
                query: { orderId: fulfillmentData?.[0]?.orderInfo?.orderId },
            });
        }
    }

    return (
        <div className="border-b border-gray-200 px-4 py-6">
            <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">
                <div className="sm:col-span-2">
                    <dt className="text-sm font-medium text-gray-500"> OrderId</dt>
                    <dd className="mt-1 text-sm text-gray-900">
                        <button
                            onClick={orderRoute}
                        >
                            {fulfillmentData?.[0]?.orderInfo?.orderId}</button>
                    </dd>
                </div>

                <div className="sm:col-span-2 justify-between">
                    {/* <dt className="text-sm font-medium text-gray-500">UHID</dt> */}
                    <dt className="text-sm font-medium text-gray-500">
                        Order Closed At
                    </dt>
                    {fulfillmentData?.[0]?.orderInfo?.orderClosedAt ?  <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex">
                        {/* {moment} */}{moment(fulfillmentData?.[0]?.orderInfo?.orderClosedAt * 1000)
                            .format(' MMMM Do, YYYY h:mm:ss A')}
                    </dd>  : null}
                   
                </div>



            </div>
        </div>
    );
};

export default OrderInfo;
