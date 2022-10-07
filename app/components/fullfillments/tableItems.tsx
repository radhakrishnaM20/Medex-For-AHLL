import { useState } from "react";
import TrackingDialogModal from "../dailogModals/trackingDialogModal";
import { Status } from '../../constants/orders.constants';
import FullfillmentSlider from "./fullFillmentsSlider";
import { Sku_Type } from "../../models/MedexSku";
import ConsultationForm from "../Billing/ConsultationForm";
import { MedexFulfillmentStatus, MedexOrderType } from "../../models/MedexOrder";
import fulfillmentService from "../../services/fulfillment.service";
import ahllbillingService from "../../services/ahllbilling.service";
import DailogBox from "../Billing/DailogBox";



const TableList = ({
    fulfillmentData
}: any) => {
    // const [showTrackingModal, setShowTrackingModal] = useState(false);
    const [selectedTrackingItem, setSelectedTrackingItem] = useState<any>();
    const [statusesArray, setStatusesArray] = useState<any>();
    const [viewPackage, setViewPackage] = useState<any>(false)
    const [openConsultation, setOpenConsultation] = useState(false);
    const [consultationData, setConsultationData] = useState<any>({});
    const [titleDataValue, setTitleDatavalue] = useState("");
    const [open, setOpen] = useState(false);

    const [show, setShow] = useState(false);
    console.log(fulfillmentData, `fulfillmentData`)
    const showSlider = (e: any) => {
        setShow(true);
    };
    const openItemDetails = () => {
        if (viewPackage == false) {
            setViewPackage(true)
            // scrollToBottom();
        }
        else setViewPackage(false)
    }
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
    const onItemSelected = async (items: any) => {

        let doctorInfo = {
            doctorName: items?.doctorName,
            doctorId: items?.doctorId,
            specialityInfo: {
                specialityName: items?.speciality,
                specialityId: ""
            },
            visitType: items?.typeOfVisit
        }
        let doctorinfo = { doctorInfo }
        ahllbillingService.updateConsultionInfo(consultationData?.orderInfo?.orderId, consultationData?.lineItemInfo?.lineItemId, consultationData?.itemInfo?.itemId, doctorinfo).then((res) => {

            if (res?.data?.status === "Success") {
                fulfillmentService.addDoctorInfoToFulfillment(consultationData?.fulfillmentId, doctorinfo).then((res) => {

                    if (res?.data?.status === "Success") {
                        setTitleDatavalue("Updated Successfully");
                        setOpen(true);
                        location.reload()
                    }
                });
            }
        });





    }
    console.log(fulfillmentData, `fulfillmentData1222`)
    //console.log(onItemSelected)
    return (
        <>
        <div>
        <DailogBox
          open={open}
          setOpen={setOpen}
          titleDataValue={titleDataValue}
        />
      </div>
            <ConsultationForm
                open={openConsultation}
                setOpen={setOpenConsultation}
                consultationData={consultationData}
                onItemSelected={onItemSelected}
            />
            <div className="flex flex-col border overflow-hidden">
                <div className="overflow-x-auto sm:-mx-6 lg:-mx-8">
                    <div className="align-middle inline-block min-w-full sm:px-6 lg:px-8">
                        <div className="shadow overflow-hidden border-b border-gray-200 ">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-background">
                                    <tr>
                                        <th
                                            scope="col"
                                            className="px-4 py-3 text-left text-xs font-medium  tracking-wider uppercase"
                                        >
                                            S. NO
                                        </th>


                                        <th
                                            scope="col"
                                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider uppercase"
                                        >
                                            Item Name
                                        </th>


                                        <th
                                            scope="col"
                                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider uppercase"
                                        >
                                            Item Code
                                        </th>


                                        <th
                                            scope="col"
                                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider uppercase"
                                        >
                                            Group
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider uppercase"
                                        >
                                            Status
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider uppercase"
                                        >
                                            Track
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider uppercase"
                                        >
                                            TAT
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">

                                    {fulfillmentData ? fulfillmentData.map((items: any, idx: any) => (

                                        items?.itemInfo?.itemType === 'package' ?
                                            items?.itemInfo?.inclusions.map((res: any, idx: any) => (

                                                <tr>
                                                    <td className="p-4  py-3 whitespace-nowrap text-sm text-gray-500">
                                                        {idx + 1}
                                                    </td>
                                                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {res?.itemName}
                                                        {res?.itemType === "consultation" ?
                                                            <div>
                                                                <button onClick={(e) => {
                                                                    setOpenConsultation(true);
                                                                    setConsultationData(res);

                                                                }}
                                                                    className="cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-600 hover:text-white font-normal font-sarif py-1 px-2 border border-blue-500 rounded shadow mr-2">
                                                                    Select Doctor
                                                                </button>
                                                            </div>
                                                            : ""}
                                                    </td>
                                                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {res?.itemCode}
                                                    </td>

                                                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {res?.group?.groupId}

                                                    </td>
                                                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {res?.status}
                                                    </td>
                                                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        <div className="flex">
                                                            <button onClick={(e) => {
                                                                showSlider(e);
                                                                setSelectedTrackingItem(res);
                                                                openItemTrackDailog(res);
                                                            }}
                                                                className="cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-600 hover:text-white font-normal font-sarif py-1 px-2 border border-blue-500 rounded shadow mr-2">Track
                                                                Fulfillment
                                                            </button>
                                                        </div>
                                                    </td>
                                                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {/* {(items?.statuslog?.[1]?.updatedAt -items?.statuslog?.[0]?.updatedAt)} */}
                                                    </td>

                                                    {/* <div ref={itemInfoEndRef} /> */}

                                                </tr>


                                            ))



                                            :

                                            <tr>
                                                <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {idx + 1}
                                                </td>
                                                <td className="px-2 py-4  text-sm text-gray-500">
                                                    {items?.itemInfo?.itemName}
                                                    {items?.itemInfo?.itemType === Sku_Type.CONSULTATION && items?.orderInfo?.orderType === MedexOrderType.CORPORATE_AGREEMENT && !items?.itemInfo?.doctorInfo ?
                                                        <div>
                                                            <button onClick={(e) => {
                                                                setOpenConsultation(true);
                                                                setConsultationData(items);

                                                            }}
                                                                className="cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-600 hover:text-white font-normal font-sarif py-1 px-2 border border-blue-500 rounded shadow mr-2">
                                                                Select Doctor
                                                            </button>
                                                        </div>
                                                        :
                                                        items?.itemInfo?.itemType === Sku_Type.CONSULTATION && items?.orderInfo?.orderType === MedexOrderType.CORPORATE_AGREEMENT && items?.itemInfo?.doctorInfo ?

                                                            <div>

                                                                Doctor <span >{items?.itemInfo?.doctorInfo?.doctorName}</span>

                                                            </div>
                                                            : ""

                                                    }
                                                </td>
                                                <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {items?.itemInfo?.itemCode}
                                                </td>

                                                <td
                                                    className="px-2 py-4 whitespace-nowrap text-sm text-gray-500"
                                                >
                                                    {items?.itemInfo?.group?.groupId}
                                                </td>
                                                <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    <span
                                                        className={
                                                            items?.status === MedexFulfillmentStatus.CREATED
                                                                ? "bg-green-100 text-green-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize"
                                                                : items?.status === MedexFulfillmentStatus.INPROGRESS
                                                                    ? "bg-yellow-100 text-yellow-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-yellow-200 dark:text-yellow-900 capitalize"
                                                                    : items?.status === MedexFulfillmentStatus.FULFILLED
                                                                        ? "bg-blue-100 text-blue-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize"
                                                                        : items?.status ===
                                                                            MedexFulfillmentStatus.CANCELLED
                                                                            ? "bg-red-100 text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"

                                                                            : "bg-purple-100 text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
                                                        }

                                                    >
                                                        {items?.status}
                                                    </span>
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

                                                {/* <div ref={itemInfoEndRef} /> */}

                                            </tr>







                                    )) : null}


                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>



            <FullfillmentSlider show={show} setShow={setShow} selectedTrackingItem={selectedTrackingItem} statusesArray={statusesArray} />

        </>
    );
};
export default TableList;
