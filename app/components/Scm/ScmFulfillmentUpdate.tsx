import { useState } from "react";
import { toast } from "react-toastify";
import { MedexFulfillmentStatus } from "../../models/MedexOrder";
import fulfillmentService from "../../services/fulfillment.service";
import ScmModal from "./scmModal";

class Constants {
    static FIRSTPAGE = "firstPage";
    static NEXTPAGE = "nextPage";
    static PREVIOUSPAGE = "previousPage";
    static LASTPAGE = "lastPage";
    static ITEMS_PER_PAGE = 10;
}


export default function ScmFulfillmentUpdate({ selectedUpdateItem, setOpen, listOrders }: any) {
    const [show, setShow] = useState(false)
    console.log(selectedUpdateItem, `selectedUpdateItem`)
    const UpdateOrder = (status: any, subStatus: any) => {
        const body = {
            status: status,
            subStatus,
        };
        fulfillmentService
            .updateFulfillmentStatus(selectedUpdateItem?.fulfillmentId, body)
            .then((response: any) => {
                console.log("next response", response);
                toast.success(response?.data?.message);

                // orderData(orderId);
                setOpen(false)
                window.location.reload()
                // location.reload()
            })
            .catch((err) => {
                const message = `Error Updating fulfillment status`;
                console.log(message, err);
                toast.error(message);
            });

        // location.reload()
    };
    const notAvailable = () => {
        setShow(true)
    }


    return (
        <div className="px-4 sm:px-6 lg:px-8">
            <div className="sm:flex sm:items-center">
                <div className="sm:flex-auto">
                    <h1 className="text-base font-semibold leading-6 text-gray-900">{selectedUpdateItem?.lineItemInfo?.lineItemName}</h1>
                    <p className="mt-2 text-sm text-gray-700">
                        Item Type : {selectedUpdateItem?.lineItemInfo?.lineItemType}
                    </p>
                </div>
                {selectedUpdateItem?.status === MedexFulfillmentStatus.FULFILLED || selectedUpdateItem?.status === MedexFulfillmentStatus.NOTFULFILLED ? null :
                    <div>
                        <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">

                            <button
                                type="button"
                                onClick={() => UpdateOrder("fulfilled", "")}
                                className="block rounded-md bg-indigo-600 py-2 px-3 text-center text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                            >
                                Fulfill
                            </button>

                        </div>
                        <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
                            <button
                                type="button"
                                onClick={() => notAvailable()}
                                className="block rounded-md bg-indigo-600 py-2 px-3 text-center text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                            >
                                Not Available
                            </button>
                        </div>
                    </div>
                }

            </div>
            <div className="mt-8 flow-root">
                <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
                    <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
                        <table className="min-w-full divide-y divide-gray-300">
                            <thead>
                                <tr>
                                    <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-3">
                                        Item Name
                                    </th>
                                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                        Item Id
                                    </th>
                                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                        Quantity
                                    </th>
                                    {/* <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                      Role
                    </th>
                    <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-3">
                      <span className="sr-only">Edit</span>
                    </th> */}
                                </tr>
                            </thead>
                            <tbody className="bg-white">
                                {selectedUpdateItem?.itemInfo?.consumptionItems?.map((item: any, idx: any) => (
                                    <tr key={item?.item_variant_id} className={idx % 2 === 0 ? undefined : 'bg-gray-50'}>
                                        <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-3">
                                            {item?.item_name}
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{item?.item_variant_id}</td>
                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{item.quantity}</td>
                                        {/* <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{person.role}</td>
                      <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-3">
                        <a href="#" className="text-indigo-600 hover:text-indigo-900">
                          Edit<span className="sr-only">, {person.name}</span>
                        </a>
                      </td> */}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
            <ScmModal setShow={setShow} show={show} UpdateOrder={UpdateOrder} />
        </div>

    )
}
