//@ts-nocheck
import style from "./Billing.module.css";
// import AppUserId from "../../services/getAppUserId.service";
import {useRouter} from "next/router";
import {useAppSelector} from "../../redux/hooks";
import {PaperClipIcon, PencilIcon} from "@heroicons/react/outline";
import {Pencil} from "heroicons-react";
import React, {useEffect, useState} from "react";
import facilityService from "../../services/facility.service";

const BillRetail = ({setRateCardName, setRateCardId}: any) => {
    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );
    const router = useRouter();

    let objOrderId = router.query.orderId;

    console.log(
        loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        objOrderId,
        "logged in user id in billInfo"
    );

    const [rateCards, setRateCards] = useState([]);

    const getRetailRateCard = async () => {
        setRateCards([]);
        await facilityService.getFacilityRateCardList(
            loggedInUser?.decodedTokenInfo?.facility?.facilityId
        ).then((res) => {
            console.log("Facility Rate card list ", res);
            const rateCards = [];
            res?.data?.facility[0]?.rateCardInfo?.map((rateCard: any) => {
                rateCards.push(rateCard);
            });
            setRateCards(rateCards);
        });
    };

    useEffect(() => {
        getRetailRateCard();
    }, [
        loggedInUser?.decodedTokenInfo?.facility?.facilityId,
    ]);

    function rateCardHandler(e: any) {
        console.log("Selected RateCard ID ", e.target.value);
        const selectedRateCardId = e.target.value;
        // setRateCardName(optionsData[0]);
        setRateCardId(selectedRateCardId);
    }

    return (
        <>
            <div className="p-4 sm:grid sm:grid-cols-8 sm:gap-4 sm:items-start sm:border-t sm:border-gray-200 sm:pt-5">
                <label htmlFor="country" className="block text-sm font-medium text-gray-700 sm:mt-px sm:pt-2">
                    Retail Rate Card
                </label>
                <div className="mt-1 sm:mt-0 sm:col-span-7 inline-flex items-center">
                    <select
                        id="country"
                        name="country"
                        autoComplete="country-name"
                        className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                        onChange={(e: any) => rateCardHandler(e)}
                    >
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
                        <a className="underline text-blue-800 mt-2 mr-2 cursor-pointer">
                            View Items
                        </a>
                    </div>
                </div>
            </div>
        </>
    );
};

export default BillRetail;
