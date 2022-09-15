import { useState } from "react";
import TrackingDialogModal from "../dailogModals/trackingDialogModal";
import { Status } from '../../constants/orders.constants';
import FullfillmentSlider from "./fullFillmentsSlider";



const TableList = ({
    fulfillmentData
}: any) => {
    const [showTrackingModal, setShowTrackingModal] = useState(false);
    const [selectedTrackingItem, setSelectedTrackingItem] = useState<any>();
    const [statusesArray, setStatusesArray] = useState<any>();
    const [show, setShow] = useState(false);

    const showSlider = (e:any) => {
        setShow(true);
      };
    const openItemTrackDailog = (item: any) => {
        let statusesObj: any = {
            created: [],
            confirmed: [],
            inProgress: [],
            fulfilled: [],
            cancelled: [],
        };

        item?.statusLog?.forEach((logObj: any) => {
            if (logObj?.status === Status.CREATED) {
                statusesObj.created.push(logObj)
            }
            else if (logObj?.status === Status.CONFIRMED) {
                statusesObj.confirmed.push(logObj)
            }
            else if (logObj?.status === Status.IN_PROGRESS) {
                statusesObj.inProgress.push(logObj)
            }
            else if (logObj?.status === Status.FULFILLED) {
                statusesObj.fulfilled.push(logObj)
            }
            else if (logObj?.status === Status.CANCELLED) {
                statusesObj.cancelled.push(logObj)
            }
        });
        setStatusesArray(statusesObj);

    }

    return (
        <>
            <div className="flex flex-col border">
                <div className="overflow-x-auto sm:-mx-6 lg:-mx-8">
                    <div className="align-middle inline-block min-w-full sm:px-6 lg:px-8">
                        <div className="shadow overflow-hidden border-b border-gray-200 ">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-background">
                                    <tr>
                                        <th
                                            scope="col"
                                            className="px-4 py-3 text-left text-xs font-medium  tracking-wider"
                                        >
                                            SL. NO
                                        </th>


                                        <th
                                            scope="col"
                                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                        >
                                            Item Name
                                        </th>


                                        <th
                                            scope="col"
                                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                        >
                                            ITEM CODE
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                        >
                                            Rate Card
                                        </th>

                                        <th
                                            scope="col"
                                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                        >
                                            Group
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                        >
                                            Fullfillment Status
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                        >
                                            Fullfillment Log
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                        >
                                            TAT
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {fulfillmentData ? fulfillmentData.map((items: any, idx: any) => (
                                        <tr>
                                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {idx + 1}
                                            </td>
                                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {items?.itemInfo?.itemName}
                                            </td>
                                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {items?.itemInfo?.itemCode}
                                            </td>
                                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {items?.itemInfo?.rateCardName}
                                            </td>
                                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {items?.itemInfo?.group?.groupId}
                                            </td>
                                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {items?.status}
                                            </td>
                                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                                <div className="flex">
                                                    <button onClick={(e) => {
                                                          showSlider(e);
                                                        setSelectedTrackingItem(items);
                                                        openItemTrackDailog(items);
                                                    }}
                                                        className="cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-600 hover:text-white font-normal font-sarif py-1 px-2 border border-blue-500 rounded shadow mr-2">Track
                                                        Fulfillment
                                                    </button>
                                                </div>
                                            </td>
                                            <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {/* {(items?.statuslog?.[1]?.updatedAt -items?.statuslog?.[0]?.updatedAt)} */}
                                            </td>
                                        </tr>
                                    )) : null}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
            {/* {showTrackingModal && (
                <TrackingDialogModal
                    statusesArray={statusesArray}
                    setShowTrackingModal={setShowTrackingModal}
                    showTrackingModal={showTrackingModal}
                    selectedTrackingItem={selectedTrackingItem}
                />
            )} */}
          
         
         <FullfillmentSlider show={show} setShow={setShow} selectedTrackingItem={selectedTrackingItem}statusesArray={statusesArray}/>
          
         </>
    );
};
export default TableList;
