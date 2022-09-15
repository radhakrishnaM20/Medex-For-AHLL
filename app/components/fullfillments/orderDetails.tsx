import moment from "moment";
import Router from "next/router";

const OrderInfo = ({ fulfillmentData }: any) => {
    
    return (
        <div className="border-b border-gray-200 px-4 py-6">
            <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">
                <div className="sm:col-span-1">
                    <dt className="text-sm font-medium text-gray-500"> OrderId</dt>
                    <dd className="mt-1 text-sm text-gray-900">
                        {fulfillmentData?.[0]?.orderInfo?.orderId}
                    </dd>
                </div>

                <div className="sm:col-span-1">
                    {/* <dt className="text-sm font-medium text-gray-500">UHID</dt> */}
                    <dt className="text-sm font-medium text-gray-500">
                        Order Closed At
                    </dt>
                    <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex">
                        {/* {moment} */}{moment(fulfillmentData?.[0]?.orderInfo?.orderIClosedAt)
                            .format(' MMMM Do, YYYY h:mm:ss A')}
                    </dd>
                </div>

                

            </div>
        </div>
    );
};

export default OrderInfo;
