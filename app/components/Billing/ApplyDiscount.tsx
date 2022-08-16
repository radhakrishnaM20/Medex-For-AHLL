//@ts-noCheck
import React from "react";
import { Combobox } from "@headlessui/react";
import discountsService from "../../services/discount.service";
import { useState, useEffect } from "react";
import { DiscountType } from "../../models/MedexOrder";
import { CheckIcon } from "@heroicons/react/solid";
import Fuse from "fuse.js";

function ApplyDiscount({ discountInfo, applyDiscount }: any) {
  const [getAllDiscountPlans, setGetAllDiscountPlans] = useState([]);
  const [filterDiscountPlans, setFilterDiscountPlans] = useState([]);

  function classNames(...classes: (string | boolean)[]) {
    return classes.filter(Boolean).join(" ");
  }
  const callDiscountPlans = async () => {
    const discountPlans = await discountsService.getAllDiscountPlan();
    console.log(discountPlans?.data?.getAllDiscounts, "discount plans");
    setGetAllDiscountPlans(discountPlans?.data?.getAllDiscounts);
  };

  const filterDiscount = (e: any) => {
    const usingFuse = new Fuse(getAllDiscountPlans, {
      keys: ["planCatagory", "planName"],
      includeScore: false,
    });
    let result = usingFuse.search(e.target.value).map((search) => search.item);
    setFilterDiscountPlans(result.length ? result : getAllDiscountPlans);
  };

  useEffect(() => {
    callDiscountPlans();
  }, []);
  return (
    <div className="border-t bg-white">
      <div className="p-4">
        <h3 className="text-lg leading-6 font-medium text-gray-900">
          Add discount
        </h3>
        <div className="flex justify-between shadow-md p-4">
          <Combobox
            as="div"
            onChange={(item: any) => {
              applyDiscount(item);
            }}
          >
            {/* <Combobox.Label className="block text-sm font-medium text-gray-700">Assigned to</Combobox.Label> */}
            <div className="relative mt-1 sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md">
              <Combobox.Input
                placeholder="Search Discount Plan"
                className="w-96 rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                onChange={(e) => {
                  filterDiscount(e);
                }}
              />
              <Combobox.Button className="absolute inset-y-0 right-0 flex items-center rounded-r-md px-2 focus:outline-none"></Combobox.Button>
              <ul>
                {getAllDiscountPlans && (
                  <Combobox.Options className="w-96 absolute z-10 mt-1 max-h-60  overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                    {filterDiscountPlans.map((item: any, idx) => (
                      <Combobox.Option
                        key={idx}
                        value={item}
                        // onChange={() => applyDiscount()}
                        className={({ active }) =>
                          classNames(
                            "relative cursor-default select-none py-2 pl-3 pr-9",
                            active
                              ? "bg-indigo-600 text-white"
                              : "text-gray-900"
                          )
                        }
                      >
                        {({ active, selected }) => (
                          <>
                            <li>
                              <div className="flex overflow-x-auto ">
                                <span
                                  className={classNames(
                                    "truncate",
                                    selected && "font-semibold"
                                  )}
                                >
                                  <div>
                                    {item?.planCatagory + " "}(Plan Catogory)
                                    <p>{item?.planName + " "}(Plan Name)</p>
                                    <p>
                                      {item?.discountInfo?.discountValue}
                                      {item?.discountInfo?.discountType ===
                                      DiscountType?.percentage
                                        ? "%" + " "
                                        : "₹" + " "}
                                      (Plan Discount)
                                    </p>{" "}
                                  </div>
                                </span>
                              </div>
                            </li>
                            {selected && (
                              <span
                                className={classNames(
                                  "absolute inset-y-0 right-0 flex items-center pr-4",
                                  active ? "text-white" : "text-indigo-600"
                                )}
                              >
                                <CheckIcon
                                  className="h-5 w-5"
                                  aria-hidden="true"
                                />
                              </span>
                            )}
                          </>
                        )}
                      </Combobox.Option>
                    ))}
                  </Combobox.Options>
                )}
              </ul>
            </div>
          </Combobox>
          {discountInfo?.planName ? (
            <div className="flex ">
              <div className="sm:col-span-1">
                <dt className="text-md mt-2 mr-1 font-bold text-gray-900">
                  Applied Discount
                </dt>
              </div>
              <div className=" bg-indigo-100 text-indigo-800 rounded-full tems-center px-4 py-2 ">
                {discountInfo?.planName}
              </div>
            </div>
          ) : null}

          {discountInfo?.documentsRequired ? (
            <div>
              <button className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
                Upload Documents
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default ApplyDiscount;
