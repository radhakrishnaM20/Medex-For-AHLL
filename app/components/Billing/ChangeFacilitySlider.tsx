//@ts-nocheck
/* This example requires Tailwind CSS v2.0+ */
import { Fragment, useEffect, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { XIcon } from "@heroicons/react/outline";
import ViewRateCardItems from "./ViewRateCardItems";
import ViewCustomItems from "./viewCustomItems";
import ViewCoorporatePackageItems from "./ViewCoorporatePackageItems";
import { Sku_Type } from "../../models/MedexSku";
import router, { useRouter } from "next/router";
import skuservice from "../../services/sku.service";
import PrintPackage from "../Print/PrintPackage";
import { Printer } from "heroicons-react";
import { LineItemStatus, MedexOrderStatus, ahllServiceTypes } from "../../models/MedexOrder";
import Loader from "./Loader";
import moment from "moment";
import { useAppSelector } from "../../redux/hooks";
import AlertMesseages from "./AlertMesseages";
import Modal from "./Modal";
import { dateNew, returnNumberInDecimal } from "./ReUsableFunctions";
import { PREFERENCE_TYPES } from "../../constants";

export default function ChangeFacilitySlider({
    show,
    setShow,
    facilityChange,
    tableItemData,
    apiData,
    setTableItemData
}: any) {

    const close = () => {
        setShow(() => false);
    };
    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );
    const [loading, setLoading] = useState(true);
    const { orderId, authToken }: any = useRouter().query;
    const [filteredFacilities, setFilteredFacilities] = useState();
    const [selectedFacility, setSelectedFacility] = useState(() => []); //{ rateCardId: '', itemId: '', InclsnItemId: '', facilityvalue: "", facilityText: "" }
    const [alertMessageStatus, setAlertMessageStatus] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [logDetails, setLogDetails] = useState(() => []);

    // console.log(filteredFacilities, "apiData......!!!!");

    let getScopes: any = [];

    getScopes = useAppSelector(
        (state: any) => state?.preferences
    );

    useEffect(() => {
        getFacilitiesList();
    }, [getScopes?.length]);


    const getFacilitiesList = async () => {
        if (getScopes?.length) {
            const scopesFromPreference = await getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.TRANSFER_AVAILABLE_FACILITIES);
            // const getAllFacilities = await skuservice.getAllFacilities(apiData?.clientId);
            // console.log(scopesFromPreference?.[0]?.preferenceInfo?.facilities, PREFERENCE_TYPES?.TRANSFER_AVAILABLE_FACILITIES, getScopes, "getAllFacilities");
            if (scopesFromPreference?.[0]?.preferenceInfo?.facilities)
                setFilteredFacilities([...scopesFromPreference?.[0]?.preferenceInfo?.facilities]);
            setLoading(false);
        }
    };

    // useEffect(() => {
    //     if (apiData?.clientId) {
    //         getFacilitiesList();
    //     }
    // }, [apiData?.clientId]);

    useEffect(() => {

    }, [selectedFacility]);

    const onFacilitychangeHandler = (e, content, idx) => {
        // console.log(content, facilityChange, "contentcontentcontent")

        if (selectedFacility?.some((objfaclty: any) => objfaclty?.rateCardId === facilityChange?.rateCardInfo?.rateCardId && objfaclty?.itemId === facilityChange?.itemId && objfaclty?.InclsnItemId === facilityChange?.inclusions?.[idx].itemId)) {
            selectedFacility?.map((objSel: any) => {
                if (objSel?.rateCardId === facilityChange?.rateCardInfo?.rateCardId && objSel?.itemId === facilityChange?.itemId && objSel?.InclsnItemId === facilityChange?.inclusions?.[idx].itemId) {
                    objSel.facilityValue = e.target.value,
                        objSel.facilityText = e.target.options[e.target.options.selectedIndex].text
                }
            });
        } else {
            let objUpdateSchema = {
                rateCardId: facilityChange?.rateCardInfo?.rateCardId,
                itemId: facilityChange?.itemId,
                InclsnItemId: facilityChange?.inclusions?.[idx]?.itemId,
                facilityValue: e.target.value,
                facilityText: e.target.options[e.target.options.selectedIndex].text
            }
            selectedFacility.push({ ...objUpdateSchema });
        }
        setSelectedFacility([...selectedFacility]);

        // console.log(selectedFacility, "tableItemData-123456");
    }
    // console.log(tableItemData, selectedFacility, "tableItemData-123456");

    const onSubmitHandler = () => {
        if (selectedFacility?.length) {
            selectedFacility?.map((objSel: any) => {
                if (tableItemData?.some((objTbl: any) => objTbl?.itemId === objSel?.itemId && objTbl?.rateCardInfo?.rateCardId === objSel?.rateCardId)) {
                    tableItemData?.map((objItems: any) => {
                        if (objItems?.itemId === objSel?.itemId && objItems?.rateCardInfo?.rateCardId === objSel?.rateCardId) {
                            objItems.inclusions?.map((objInc: any, idx: any) => {
                                if (objInc.itemId === objSel?.InclsnItemId) {
                                    let objFalInfo = {
                                        facilityId: objSel?.facilityValue,
                                        facilityName: objSel?.facilityText
                                    }
                                    let facilityLog = {
                                        updatedBy: loggedInUser?.user_metadata?.fullName,
                                        updatedAt: moment().unix(),
                                        oldFacility: objInc?.targetFacilityInfo ? objInc?.targetFacilityInfo?.facilityName : objItems?.targetFacilityInfo ? objItems?.targetFacilityInfo?.facilityName : objSel?.facilityText,
                                        newFacility: objSel?.facilityText
                                    }
                                    objInc.targetFacilityInfo = objFalInfo;
                                    if (objInc.facilityLog) {
                                        objInc.facilityLog.push({ ...facilityLog });
                                    } else {
                                        objInc.facilityLog = [{ ...facilityLog }];
                                    }

                                }
                            })
                        }
                    })
                }
            });
            setShow(() => false);
            setSelectedFacility(() => [])
            setTableItemData([...tableItemData]);
            setAlertMessageStatus(true);
            setAlertMessage("Target Facility Updated.Please Save It.");
            return;
        } else {
            setShow(() => false);
            setAlertMessageStatus(true);
            setAlertMessage("Please Change Fulfillment Facility.");
            return;
        }
    }
    const [showModal, setShowModal] = useState(false);
    const viewLogHandler = (logDetails: any) => {
        setLogDetails(() => logDetails);
        setShowModal(() => true);
    }
    return (
        <>
            <Modal
                title="View Log"
                onClose={() => setShowModal(false)}
                show={showModal}
            >
                <div className="shadow overflow-scroll sm:rounded-lg -mt-11 -mx-6">
                    <div className="px-4 py-4 bg-surface">
                        <h5 className="text-md leading-6 font-medium text-gray-900">
                            View Log Details
                        </h5>
                    </div>
                    <div className="flex flex-col lg:h-[17rem] overflow-x-scroll">
                        <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
                            <div className="inline-block min-w-full align-middle md:px-6 lg:px-8">
                                <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5">
                                    <table className=" min-w-full divide-y divide-gray-300">
                                        <thead className="bg-gray-100">
                                            <tr>
                                                <th
                                                    scope="col"
                                                    className="py-3.5 pl-4 pr-3 text-center text-sm font-semibold text-gray-900 sm:pl-6"
                                                >
                                                    Old Facility
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-3 py-3.5 text-center text-sm font-semibold text-gray-900"
                                                >
                                                    New Facility
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-3 py-3.5 text-center text-sm font-semibold text-gray-900"
                                                >
                                                    Updated By
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-3 py-3.5 text-center text-sm font-semibold text-gray-900"
                                                >
                                                    Updated At
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className=" divide-y divide-gray-200 bg-onPrimary">
                                            {logDetails?.map((log: any, idx: any) => (
                                                <tr key={idx}>
                                                    <td className="whitespace-nowrap text-left py-4 pl-4 pr-3 text-sm font-medium text-gray-500 sm:pl-6">
                                                        {log?.oldFacility}
                                                    </td>
                                                    <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                                                        {log?.newFacility}
                                                    </td>
                                                    <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                                                        {log?.updatedBy}
                                                    </td>
                                                    <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                                                        {dateNew(log?.updatedAt)}{" "}
                                                        <span>
                                                            {" "}
                                                            {moment(new Date(log?.updatedAt * 1000))
                                                                .utc(true)
                                                                .format("hh:mm:ss A")}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                        {/* </div> */}
                    </div>
                </div>
            </Modal>
            <Transition.Root
                show={show}
                as={Fragment}
                leave="transition ease-in duration-100"
                leaveFrom="opacity-100"
                leaveTo="opacity-0"
            >
                <Dialog
                    as="div"
                    className="relative z-10"
                    onClose={(e) => {
                        // close();
                    }}
                >
                    <div className="fixed inset-0" />

                    <div className="fixed inset-0 overflow-hidden">
                        <div className="absolute inset-0 overflow-hidden">
                            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-fullrounded-lg pl-10">
                                <Transition.Child
                                    as={Fragment}
                                    enter="transform transition ease-in-out duration-500 sm:duration-700"
                                    enterFrom="translate-x-full"
                                    enterTo="translate-x-0"
                                    leave="transform transition ease-in-out duration-500 sm:duration-700"
                                    leaveFrom="translate-x-0"
                                    leaveTo="translate-x-full"
                                >
                                    <Dialog.Panel className="pointer-events-auto w-screen max-w-2xl">
                                        <div className="flex h-full flex-col w-full overflow-y-scroll bg-white shadow-xl">
                                            <div className="bg-surface py-4 px-4 sm:px-6">
                                                <div className="flex items-center justify-between">
                                                    <Dialog.Title className="text-lg font-medium text-gray-900 uppercase">
                                                        {facilityChange?.itemName}
                                                    </Dialog.Title>
                                                    <div className="ml-3 flex h-7 items-center -mt-4">
                                                        <button
                                                            type="button"
                                                            className="btn-close box-content mr-4 w-4 h-4 text-black border-none rounded-none opacity-50 focus:shadow-none focus:outline-none focus:opacity-100 hover:text-black hover:opacity-75 hover:no-underline"
                                                            onClick={() => close()}
                                                        >
                                                            <svg
                                                                xmlns="http://www.w3.org/2000/svg"
                                                                className="h-7 w-6"
                                                                fill="none"
                                                                viewBox="0 0 24 24"
                                                                stroke="currentColor"
                                                                strokeWidth="2"
                                                            >
                                                                <path
                                                                    strokeLinecap="round"
                                                                    strokeLinejoin="round"
                                                                    d="M6 18L18 6M6 6l12 12"
                                                                />
                                                            </svg>
                                                        </button>
                                                    </div>
                                                    {
                                                        (apiData?.status === MedexOrderStatus?.NEW || apiData?.status === MedexOrderStatus?.OPEN || apiData?.status === MedexOrderStatus?.PENDING) && facilityChange?.status === LineItemStatus?.CREATED ? <div className="ml-3 flex h-7 items-center -mt-4">
                                                            <button
                                                                onClick={onSubmitHandler}
                                                                className=" mr-4 items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-onPrimary bg-indigo-600 hover:bg-indigo-700  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                                            >
                                                                Submit
                                                            </button>
                                                        </div> : null
                                                    }

                                                </div>
                                            </div>
                                            <div className="relative flex-1">
                                                {loading ? (
                                                    <div>
                                                        <Loader open={loading} setOpen={setLoading} />
                                                    </div>
                                                ) : (
                                                    <div className="w-52">
                                                        <table className="w-full divide-y  divide-gray-200">
                                                            <thead className="bg-gray-50">
                                                                <tr>
                                                                    <th
                                                                        scope="col"
                                                                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                                    >
                                                                        Fulfillment Facility
                                                                    </th>
                                                                    <th
                                                                        scope="col"
                                                                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                                    >
                                                                        Item Name
                                                                    </th>
                                                                    <th
                                                                        scope="col"
                                                                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider flex"
                                                                    >
                                                                        Item Code
                                                                    </th>
                                                                    <th
                                                                        scope="col"
                                                                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                                    >
                                                                        Group
                                                                    </th>
                                                                    <th
                                                                        scope="col"
                                                                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                                    >
                                                                        Sub Group
                                                                    </th>

                                                                </tr>
                                                            </thead>
                                                            <tbody className="bg-white divide-y  divide-gray-200">
                                                                {facilityChange?.inclusions?.length > 0
                                                                    ? facilityChange?.inclusions?.map((res: any, idx: any) => {
                                                                        return (
                                                                            <tr key={idx}>
                                                                                <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                                                                    <div className="flex items-center">
                                                                                        {
                                                                                            (res?.serviceType === ahllServiceTypes?.AHLL_CARDIOLOGY_CONSULTATION || res?.serviceType === ahllServiceTypes?.AHLL_RADIOLOGY_CONSULTATION || res?.serviceType === ahllServiceTypes?.AHLL_LAB_TEST_SAMPLE_COLLECTION) && (apiData?.status === MedexOrderStatus?.NEW || apiData?.status === MedexOrderStatus?.OPEN || apiData?.status === MedexOrderStatus?.PENDING) && facilityChange?.status === LineItemStatus?.CREATED ? (
                                                                                                <select
                                                                                                    id="facilityChange"
                                                                                                    onChange={(e: any) => onFacilitychangeHandler(e, res, idx)}
                                                                                                    value={selectedFacility?.some((obj: any) => obj?.InclsnItemId === res?.itemId) ? selectedFacility?.filter((obj: any) => obj?.InclsnItemId === res?.itemId)?.[0]?.facilityValue : res?.targetFacilityInfo?.facilityId ? res?.targetFacilityInfo?.facilityId : facilityChange?.targetFacilityInfo?.facilityId}
                                                                                                    className="sm:col-span-1 max-w-sm w-56 mr-2 focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                                                                                                >
                                                                                                    <option selected defaultValue="">
                                                                                                        Select Facility
                                                                                                    </option>
                                                                                                    {filteredFacilities
                                                                                                        ?
                                                                                                        filteredFacilities?.sort((a: any, b: any) => a?.facilityName?.localeCompare(b?.facilityName))?.map((res: any, idx: any) => {
                                                                                                            return <option key={idx} value={res?.facilityId}>{res?.facilityName}</option>;
                                                                                                        })
                                                                                                        : ""}
                                                                                                </select>

                                                                                            ) : res?.targetFacilityInfo?.facilityName ? res?.targetFacilityInfo?.facilityName : facilityChange?.targetFacilityInfo?.facilityName
                                                                                        }
                                                                                        {
                                                                                            res?.facilityLog?.length > 0 ?
                                                                                                <a title="View Log"
                                                                                                    onClick={() => viewLogHandler(res?.facilityLog)}
                                                                                                    className="underline text-grey-700 px-3 py-2 mt-2 mr-2 cursor-pointer"
                                                                                                >
                                                                                                    <svg xmlns="http://www.w3.org/2000/svg" enable-background="new 0 0 102 102" viewBox="0 0 102 102" id="eye" className="h-20 w-16"><path d="M31.29883,15.25C28.15088,9.7998,22.28906,6.41406,16,6.41406S3.84912,9.7998,0.70117,15.25c-0.26807,0.46387-0.26807,1.03613,0,1.5C3.84912,22.2002,9.71094,25.58594,16,25.58594S28.15088,22.2002,31.29883,16.75C31.56689,16.28613,31.56689,15.71387,31.29883,15.25z M16,22.58594c-4.92578,0-9.53662-2.50244-12.23682-6.58594C6.46338,11.9165,11.07422,9.41406,16,9.41406S25.53662,11.9165,28.23682,16C25.53662,20.0835,20.92578,22.58594,16,22.58594z"></path><path d="M16,10.44629c-3.0625,0-5.55371,2.49121-5.55371,5.55371S12.9375,21.55371,16,21.55371S21.55371,19.0625,21.55371,16S19.0625,10.44629,16,10.44629z M16,18.55371c-1.4082,0-2.55371-1.14551-2.55371-2.55371S14.5918,13.44629,16,13.44629S18.55371,14.5918,18.55371,16S17.4082,18.55371,16,18.55371z"></path></svg>
                                                                                                </a> : null

                                                                                        }
                                                                                    </div>
                                                                                </td>
                                                                                <td className="px-6 py-4 w-12 text-left text-sm text-gray-500">
                                                                                    {res?.itemName}
                                                                                </td>
                                                                                <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                                                                    {res?.itemCode}
                                                                                </td>
                                                                                <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                                                                    {res?.group?.groupName}
                                                                                </td>
                                                                                <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                                                                    {res?.subGroup?.subGroupName}
                                                                                </td>

                                                                            </tr>
                                                                        );
                                                                    })
                                                                    : null}
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                )}


                                            </div>
                                        </div>
                                    </Dialog.Panel>
                                </Transition.Child>
                            </div>
                        </div>
                    </div>
                </Dialog>
            </Transition.Root>
            <AlertMesseages
                open={alertMessageStatus}
                setOpen={setAlertMessageStatus}
                message={alertMessage}
            />
        </>
    );
}
