//@ts-noCheck
import React from "react";
import { Combobox } from "@headlessui/react";
import discountsService from "../../services/discount.service";
import { useState, useEffect } from "react";
import {
  DiscountStatus,
  DiscountType,
  MedexOrderStatus,
} from "../../models/MedexOrder";
import { CheckIcon } from "@heroicons/react/solid";
import Fuse from "fuse.js";
import { nanoid } from "nanoid";
import blobService from "../../services/blob.service";

function ApplyDiscount({
  discountInfo,
  setDiscountInfo,
  applyDiscount,
  apiSchemaData,
  setApiSchemaData,
  tableItemData,
  setTableItemData,
  mappedItems,
  setMappedItems,
}: any) {
  const [getAllDiscountPlans, setGetAllDiscountPlans] = useState([]);
  const [filterDiscountPlans, setFilterDiscountPlans] = useState([]);
  const [showDocuments, setShowDocuments] = useState(false);
  const [employeeDocuments, setEmployeeDocuments] = useState({});
  const [blobUrl, setBlobUrl] = useState({});

  function classNames(...classes: (string | boolean)[]) {
    return classes.filter(Boolean).join(" ");
  }
  const callDiscountPlans = async () => {
    const discountPlans = await discountsService.getActiveDiscountPlans();
    console.log(discountPlans?.data?.getActiveDiscounts, "discount plans");
    setGetAllDiscountPlans(discountPlans?.data?.getActiveDiscounts);
  };

  console.log(getAllDiscountPlans, "discount getting");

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
  const uploadDocuments = async (event: any) => {
    const file = event.target.files;
    let reader = new FileReader();
    reader.readAsDataURL(file[0]);
    reader.onload = (e) => {
      const imageData = { file: e.target?.result };
      setEmployeeDocuments(imageData);
    };
    const formData = new FormData();
    formData.append("file", file[0]);
    const photoid = nanoid();
    const data = {
      photoid: photoid,
      thumbnailWidth: 65,
      thumbnailHeight: 65,
      file: formData,
    };
    const uploadResult = await blobService.uploadBlob(data);
    const result = JSON.parse(JSON.stringify(uploadResult));
    console.log(result.data.data.blobUrl, `blobyrll`);
    setBlobUrl(result.data.data.blobUrl);
    apiSchemaData.discountInfo.documentsForDiscount = result.data.data.blobUrl;
    setApiSchemaData(apiSchemaData);
  };

  const clearDiscount = () => {
    apiSchemaData.discountInfo = {};
    let tempTableItemData = [...tableItemData];
    let tempMappedItemData = [...mappedItems];
    setApiSchemaData(apiSchemaData);
    setDiscountInfo([]);
    tempTableItemData?.map((item: any) => {
      if (Number(item?.discount) > 0) {
        item.discount = 0;
        item.priceAfterDiscount = item.price;
        item.totalAfterDiscount = item.netValue;
        item.taxAfterDiscount = item.taxAmount;
      }
    });

    tempMappedItemData?.map((item: any) => {
      if (Number(item?.discount) > 0) {
        item.discount = 0;
        item.priceAfterDiscount = item.price;
        item.totalAfterDiscount = item.netValue;
        item.taxAfterDiscount = item.taxAmount;
      }
    });
    apiSchemaData.totalAfterDiscount = apiSchemaData.totalAmount;
    setTableItemData(tempTableItemData);
    setMappedItems(tempMappedItemData);
    setApiSchemaData(apiSchemaData);
  };
  console.log(discountInfo, "employe documents");

  return (
    <div className="border-t bg-white">
      <div className="p-4">
        {(apiSchemaData?.status === MedexOrderStatus.OPEN ||
          apiSchemaData?.status === MedexOrderStatus.NEW) &&
        apiSchemaData?.discountInfo?.discountStatus !==
          DiscountStatus.approved ? (
          <div className="flex justify-between">
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              Add discount
            </h3>
            {(apiSchemaData?.status === MedexOrderStatus.OPEN ||
              apiSchemaData?.status === MedexOrderStatus.NEW) &&
            tableItemData?.length &&
            discountInfo?.isActive &&
            apiSchemaData?.discountInfo?.discountStatus !==
              DiscountStatus.approved ? (
              <p onClick={clearDiscount} className="cursor-pointer">
                Clear Discount
              </p>
            ) : null}
          </div>
        ) : null}

        <div className="shadow-md">
          <div className="flex justify-between  p-4">
            {(apiSchemaData?.status === MedexOrderStatus.OPEN ||
              apiSchemaData?.status === MedexOrderStatus.NEW) &&
            apiSchemaData?.discountInfo?.discountStatus !==
              DiscountStatus.approved ? (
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
                    className="w-80 rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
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
                                        {item?.planCatagory + " "}(Plan
                                        Catogory)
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
            ) : null}
            <div className="flex">
              {discountInfo?.planName ? (
                <div className="flex">
                  <div className="flex ml-8">
                    <div className="sm:col-span-1">
                      <dt className="text-md mt-2 mr-1 font-bold text-gray-900">
                        Applied Discount
                      </dt>
                    </div>
                    <div className=" bg-indigo-100 text-indigo-800 h-10 rounded-full tems-center px-4 py-2 ">
                      {discountInfo?.planName}
                    </div>
                  </div>
                  <div className="ml-3 bg-blue-100 text-blue-800 h-10  rounded-full tems-center px-4 py-2 ">
                    {discountInfo?.discountStatus}
                  </div>
                </div>
              ) : null}
            </div>

            {discountInfo?.documentsRequired &&
            apiSchemaData?.discountInfo?.discountStatus !==
              DiscountStatus.approved &&
            (apiSchemaData?.status === MedexOrderStatus.OPEN ||
              apiSchemaData?.status === MedexOrderStatus.NEW) ? (
              <div
                onMouseEnter={() => setShowDocuments(true)}
                onMouseLeave={() => setShowDocuments(false)}
              >
                <label className=" flex flex-col items-center  bg-blue-500 hover:bg-blue-700 text-white  rounded-lg shadow-lg tracking-wide uppercase border border-blue cursor-pointer ">
                  <p className="px-3 py-3">Upload Documents</p>
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) => uploadDocuments(e)}
                  />
                </label>
              </div>
            ) : null}
          </div>
          {apiSchemaData?.discountInfo?.documentsForDiscount ? (
            <a
              href={apiSchemaData?.discountInfo?.documentsForDiscount}
              target="_blank"
              rel="noopener noreferrer"
              className="text-md flex justify-end mr-12 "
            >
              View Document
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default ApplyDiscount;
