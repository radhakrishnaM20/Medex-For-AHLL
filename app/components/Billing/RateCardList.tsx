import React from "react";
import itemMaster from "../../services/content.service";
import { useState } from "react";
import { useEffect } from "react";
import { useAppSelector } from "../../redux/hooks";
import Router from "next/router";

function RateCardList() {
  const [cardApiData, setCardApiData] = useState([]);
  const getRateCardData = async () => {
    const apiData = await itemMaster.getRateCard();
    setCardApiData(apiData?.data?.rateCard);
  };
  console.log(cardApiData, "card api data");
  useEffect(() => {
    getRateCardData();
  }, []);
  return (
    <div>
      <div className="grid grid-cols-4 gap-4 p-3">
        {cardApiData
          ? cardApiData.map((contest: any, idx: any) => (
              <div className="flex">
                <div className="block p-6 rounded-lg  hover:shadow-lg bg-white w-96">
                  <h5 className="text-gray-900 text-xl leading-tight font-medium mb-2">
                    {contest?.rateCardName}
                  </h5>
                  <p className="text-gray-700 text-base font-semibold">
                    From Date: {contest?.effectiveFrom}
                  </p>
                  <p className="text-gray-700 text-base font-semibold">
                    To Date: {contest?.effectiveTo}
                  </p>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      className="text-blue-500 mr-3"
                      onClick={() => {
                        Router.push({
                          pathname: "/billing/rateCard",
                          query: { rateCardId: contest?.rateCardId },
                        });
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="text-blue-500"
                      onClick={() => {
                        Router.push({
                          pathname: "/billing/rateCard",
                          query: {
                            rateCardId: contest?.rateCardId,
                            view: true,
                          },
                        });
                      }}
                    >
                      View
                    </button>
                  </div>
                </div>
              </div>
            ))
          : null}
      </div>
    </div>
  );
}

export default RateCardList;
