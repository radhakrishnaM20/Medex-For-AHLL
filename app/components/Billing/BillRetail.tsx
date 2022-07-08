//@ts-nocheck
import style from "./Billing.module.css";
// import AppUserId from "../../services/getAppUserId.service";
import { useRouter } from "next/router";
import { useAppSelector } from "../../redux/hooks";

import React, { useEffect, useState } from "react";
import facilityService from "../../services/facility.service";
import Slider from "./slider";
import conetnt from "../../services/content.service";
import { MedexOrderStatus } from "../../models/MedexOrder";
import { Console } from "console";


const BillRetail = ({ apiData, setApiSchemaData, setTableItemData, tableItemData }: any) => {
    const [show, setShow] = useState(false)
    const [rateCards, setRateCards] = useState([]);
    const [retailRateCard, setRetailRateCard] = useState([])
    const [selectedRateCard, setSelectedRateCard] = useState({ rateCardId: apiData?.rateCardInfo?.rateCardId, rateCardName: apiData?.rateCardInfo?.rateCardName });
    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );
    //let lineItemsArray: any = [];
    const router = useRouter();

    let objOrderId = router.query.orderId;

    console.log(selectedRateCard, "ratecardid")

    const getRetailRateCard = async () => {
        setRateCards([]);
        await facilityService.getFacilityRateCardList(
            loggedInUser?.decodedTokenInfo?.facility?.facilityId
        ).then((res) => {
            console.log("Facility Rate card list ", res);
            const rateCards = [];
            res?.data?.facility[0]?.rateCardInfo?.map((rate: any) => {
                rateCards.push(rate);
            });
            setRateCards(rateCards);
        });
    };

    useEffect(() => {
        getRetailRateCard();

    }, [
        loggedInUser?.decodedTokenInfo?.facility?.facilityId,
    ]);
    const showSlider = (e) => {

        if (apiData?.rateCardInfo.rateCardId === undefined || apiData?.rateCardInfo?.rateCardId === null) {
            alert('no data found....!');
        }
        else {
            getItemsOfRateCard(apiData?.rateCardInfo.rateCardId);
            console.log("showSlider", "retailRateCard");
            setShow(true)
        }
    }

    function rateCardHandler(e: any) {
        setTableItemData([]);

        console.log("Selected RateCard ID ", e.target.value);
        const selectedRateCardId = e.target.value;
        // getItemsOfRateCard(e.target.value)

        let rateCardName =
            e.target.options[e.target.options.selectedIndex].text;

        setSelectedRateCard({ rateCardId: selectedRateCardId, rateCardName: rateCardName });
        apiData.rateCardInfo.rateCardId = selectedRateCardId;
        apiData.rateCardInfo.rateCardName = rateCardName;
        apiData.agreementInfo.agreementId = null;
        apiData.agreementInfo.agreementName = null;
        apiData.agreementInfo.sponsorshipPercent = null;

        setApiSchemaData(apiData);
    }
    const getItemsOfRateCard = async (selectedRateCardId: any) => {
        let lineItems = {
            itemId: "",
            itemName: "",
            itemCode: "string",
            itemDescription: "",
            itemType: "",
            inclusions: [],
            status: "",
            statusLog: [],
            unitPrice: "",
            price: 0,
            quantity: 1,
            group: {
                groupId: "",
                groupName: "",
            },
            subGroup: {
                subGroupId: "",
                subGroupName: "",
            },
            remarks: "string",
        };

        const rateCardIdSchema = {
            rateCardId: selectedRateCardId,
        };
        if (selectedRateCardId) {
            const getItems = await conetnt.getRateCardByFilter(rateCardIdSchema);

            getItems?.data?.rateCard.map((context) => {
                console.log(context?.itemInfo, `context`)
                lineItems = {
                    itemId: context?.itemInfo?.itemId,
                    itemName: context?.itemInfo?.itemName,
                    itemCode: context?.itemInfo?.itemCode,
                    itemDescription: context?.itemInfo?.itemDescription,
                    itemType: context?.itemInfo?.itemType,
                    inclusions: context?.itemInfo?.inclusions ? context?.itemInfo?.inclusions : [],
                    status: "", // will be added in fulfillments
                    statusLog: [], // will be added in fulfillments
                    unitPrice: context?.itemInfo?.itemPrice,
                    quantity: context?.itemInfo?.quantity ? context?.itemInfo?.quantity : 1,
                    price:
                        context?.itemInfo?.itemPrice *
                        (context?.itemInfo?.quantity ? context?.itemInfo?.quantity : 1),
                    group: {
                        groupId: context?.itemInfo?.group?.groupId,
                        groupName: context?.itemInfo?.group?.groupName,
                    },
                    subGroup: {
                        subGroupId: context?.itemInfo?.subGroup?.subGroupId,
                        subGroupName: context?.itemInfo?.subGroup?.subGroupName,
                    },
                    remarks: "string",
                };
                retailRateCard.push(lineItems)
            })

        }
        // apiData.lineItems=lineItemsArray;
        console.log(retailRateCard, "retailRateCard");
        setRetailRateCard([...retailRateCard]);
    };
    // console.log(rateCardName, "ratecardsdetails")

    return (
        <>
            <div className="p-4 sm:grid sm:grid-cols-8 sm:gap-4 sm:items-start sm:border-t sm:border-gray-200 sm:pt-5">
                <label htmlFor="country" className="block text-sm font-medium text-gray-700 sm:mt-px sm:pt-2">
                    Retail Rate Card
                </label>
                <div className="mt-1 sm:mt-0 sm:col-span-7 inline-flex items-center">
                    <select
                        disabled={apiData?.status === MedexOrderStatus.OPEN ? false : true}
                        id="country"
                        name="country"
                        autoComplete="country-name"
                        defaultValue={selectedRateCard ? selectedRateCard.rateCardId : apiData?.rateCardInfo.rateCardId}
                        value={apiData?.rateCardInfo ? apiData?.rateCardInfo?.rateCardId : selectedRateCard.rateCardId}
                        className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                        onChange={(e) => rateCardHandler(e)}
                    > <option value="" hidden>select one</option>
                        {rateCards.length ? (
                            rateCards.map((context: any, idx: any) => {
                                return (
                                    <option
                                        value={context?.rateCardId}
                                        key={idx}
                                    >
                                        {context?.rateCardName}
                                    </option>
                                );
                            })
                        ) : (
                            <option value="">no data found</option>
                        )}
                    </select>
                    <div className="px-4">
                        <button
                            onClick={(e) => showSlider(e)}
                            disabled={(apiData?.status == MedexOrderStatus.OPEN)?false:true}

                            className={apiData?.status == MedexOrderStatus.CLOSED ? "underline text-gray-500 mt-2 mr-2 cursor-pointer" : "underline text-blue-800 mt-2 mr-2 cursor-pointer"}>
                            View Items
                        </button>
                    </div>
                </div>
            </div>
            <Slider
                show={show} setShow={setShow} retailRateCard={retailRateCard} rateCardName={selectedRateCard?.rateCardName} />
        </>
    );
};

export default BillRetail;
