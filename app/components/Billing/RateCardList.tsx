import React from "react";
import itemMaster from "../../services/content.service";
import { useState } from "react";
import { useEffect } from "react";
import { useAppSelector } from "../../redux/hooks";
import Router from "next/router";

function RateCardList() {
  const [cardApiData, setCardApiData] = useState([]);
  let [slNo, setSlNo] = useState(1);
  const getRateCardData = async () => {
    const apiData = await itemMaster.getRateCard();
    // console.log(apiData?.data?.rateCard, "apidata in ratecad");
    setCardApiData(apiData?.data?.rateCard);
  };

  useEffect(() => {
    getRateCardData();
  }, []);
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  // console.log(
  //   loggedInUser?.decodedTokenInfo?.facility?.facilityId,
  //   "facility id"
  // );
  return (
    <div>
      {/* <div className="flex flex-col min-w-full mt-4">
        <div className="-my-2  sm:-mx-6 lg:-mx-8">
          <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
            <div className="shadow  border-b border-gray-200 sm:rounded-lg">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      SL NO.
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Rate Card Name
                    </th>

                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Facilites
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Effective Date From
                    </th>

                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Effective Date To
                    </th>
                    <th
                      scope="col"
                      colSpan={2}
                      className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {cardApiData
                    ? cardApiData.map((contest: any, idx: any) => (
                        <tr key={idx}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {slNo++}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contest?.rateCardName}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contest?.facility?.facilityName}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contest?.effectiveFrom}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contest?.effectiveTo}
                          </td>
                          <td
                            onClick={() => {
                              Router.push({
                                pathname: "/billing/rateCard",
                                query: { rateCardId: contest?.rateCardId },
                              });
                            }}
                            className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"
                          >
                            <a
                              href="#"
                              className="text-indigo-600 hover:text-indigo-900"
                            >
                              Edit
                            </a>
                          </td>
                          <td
                            onClick={() => {
                              Router.push({
                                pathname: "/billing/rateCard",
                                query: { rateCardId: contest?.rateCardId },
                              });
                            }}
                            className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"
                          >
                            <a
                              href="#"
                              className="text-indigo-600 hover:text-indigo-900"
                            >
                              View
                            </a>
                          </td>
                        </tr>
                      ))
                    : ""}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div> */}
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
