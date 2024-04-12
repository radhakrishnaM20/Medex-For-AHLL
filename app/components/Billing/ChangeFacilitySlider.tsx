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
import { MedexOrderStatus, ahllServiceTypes } from "../../models/MedexOrder";
import Loader from "./Loader";
import moment from "moment";
import { useAppSelector } from "../../redux/hooks";
import AlertMesseages from "./AlertMesseages";

export default function ChangeFacilitySlider({
    show,
    setShow,
    facilityChange,
    tableItemData,
    apiData,
    setTableItemData
}: any) {

    const close = () => {
        setShow(false);
    };
    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );
    const [loading, setLoading] = useState(true);
    const { orderId, authToken }: any = useRouter().query;
    const [filteredFacilities, setFilteredFacilities] = useState();
    const [selectedFacility, setSelectedFacility] = useState(()=>[]); //{ rateCardId: '', itemId: '', InclsnItemId: '', facilityvalue: "", facilityText: "" }
    const [alertMessageStatus, setAlertMessageStatus] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");

    const getFacilitiesList = async () => {
        const getAllFacilities = await skuservice.getAllFacilities(apiData?.clientId);
        setFilteredFacilities([...getAllFacilities?.data?.facilities]);
        setLoading(false);
    };

    useEffect(() => {
        if (apiData?.clientId) {
            getFacilitiesList();
        }
    }, [apiData?.clientId]);

    useEffect(() => {

    }, [selectedFacility]);

    const onFacilitychangeHandler = (e, content, idx) => {
        console.log(content, facilityChange, "contentcontentcontent")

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

        console.log(selectedFacility, "tableItemData-123456");
    }
    console.log(tableItemData, selectedFacility, "tableItemData-123456");

    const onSubmitHandler = () => {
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
                                    updatedBy: loggedInUser?.resourceId,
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
        setSelectedFacility(()=>[])
        setTableItemData([...tableItemData]);
        setAlertMessageStatus(true);
        setAlertMessage("Target Facility Updated.Please Save It.");
        return;
    }
    return (
        <>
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
                    onClose={() => {
                        close();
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
                                                    <div className="ml-3 flex h-7 items-center -mt-4">
                                                        <button
                                                            onClick={onSubmitHandler}
                                                            className=" mr-4 items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-onPrimary bg-indigo-600 hover:bg-indigo-700  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                                        >
                                                            Submit
                                                        </button>
                                                    </div>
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
                                                                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider flex"
                                                                    >
                                                                        Item Code
                                                                    </th>
                                                                    <th
                                                                        scope="col"
                                                                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                                    >
                                                                        Item Name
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
                                                                    <th
                                                                        scope="col"
                                                                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                                    >
                                                                        Transfer Facility
                                                                    </th>
                                                                </tr>
                                                            </thead>
                                                            <tbody className="bg-white divide-y  divide-gray-200">
                                                                {facilityChange?.inclusions?.length > 0
                                                                    ? facilityChange?.inclusions?.map((res: any, idx: any) => {
                                                                        return (
                                                                            <tr key={idx}>
                                                                                <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                                                                    {res?.itemCode}
                                                                                </td>
                                                                                <td className="px-6 py-4 w-12 text-left text-sm text-gray-500">
                                                                                    {res?.itemName}
                                                                                </td>
                                                                                <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                                                                    {res?.group?.groupName}
                                                                                </td>
                                                                                <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                                                                    {res?.subGroup?.subGroupName}
                                                                                </td>

                                                                                <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                                                                    {
                                                                                        res?.serviceType === ahllServiceTypes?.AHLL_CARDIOLOGY_CONSULTATION || res?.serviceType === ahllServiceTypes?.AHLL_RADIOLOGY_CONSULTATION || res?.serviceType === ahllServiceTypes?.AHLL_LAB_TEST_SAMPLE_COLLECTION ? (
                                                                                            <select
                                                                                                id="facilityChange"
                                                                                                onChange={(e: any) => onFacilitychangeHandler(e, res, idx)}
                                                                                                value={selectedFacility?.some((obj: any) => obj?.InclsnItemId === res?.itemId) ? selectedFacility?.filter((obj: any) => obj?.InclsnItemId === res?.itemId)?.[0]?.facilityValue : res?.targetFacilityInfo?.facilityId ? res?.targetFacilityInfo?.facilityId : facilityChange?.targetFacilityInfo?.facilityId}
                                                                                                className="sm:col-span-1 max-w-sm w-56 mr-2 focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                                                                                            >
                                                                                                <option selected defaultValue="" hidden>
                                                                                                    Select Facility
                                                                                                </option>
                                                                                                <option value="">Select All</option>
                                                                                                {filteredFacilities
                                                                                                    ?
                                                                                                    filteredFacilities?.sort((a: any, b: any) => a?.facilityName?.localeCompare(b?.facilityName))?.map((res: any, idx: any) => {
                                                                                                        return <option key={idx} value={res?.facilityId}>{res?.facilityName}</option>;
                                                                                                    })
                                                                                                    : ""}
                                                                                            </select>
                                                                                        ) : null
                                                                                    }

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
