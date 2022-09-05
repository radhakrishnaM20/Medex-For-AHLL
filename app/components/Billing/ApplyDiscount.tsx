//@ts-noCheck
import React from "react";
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
import AlertMesseages from "./AlertMesseages";
import MedexCombobox from "../../utilities/combobox";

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
  disable,
}: any) {
  const [getAllDiscountPlans, setGetAllDiscountPlans] = useState([]);
  const [filterDiscountPlans, setFilterDiscountPlans] = useState([]);
  const [alertMessage, setAlertMessage] = useState("");
  const [open, setOpen] = useState(false);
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
    setFilterDiscountPlans(discountPlans?.data?.getActiveDiscounts);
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

  const viewRejectReason = () => {
    setOpen(true);
    setAlertMessage(apiSchemaData?.discountInfo?.discountRejectReason);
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
              DiscountStatus.approved &&
            !disable ? (
              <MedexCombobox
                array={getAllDiscountPlans}
                idKey="planId"
                nameKey="planName"
                onSelect={applyDiscount}
              />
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
              apiSchemaData?.status === MedexOrderStatus.NEW) &&
            !disable ? (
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

          <div className="flex justify-end  ">
            {apiSchemaData?.discountInfo?.discountStatus ===
            DiscountStatus?.rejected ? (
              <div
                className="mr-24 flex cursor-pointer"
                onClick={() => viewRejectReason()}
              >
                <button className="text-md">View Reason</button>

                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  class="w-6 h-6"
                >
                  <path
                    fill-rule="evenodd"
                    d="M4.848 2.771A49.144 49.144 0 0112 2.25c2.43 0 4.817.178 7.152.52 1.978.292 3.348 2.024 3.348 3.97v6.02c0 1.946-1.37 3.678-3.348 3.97a48.901 48.901 0 01-3.476.383.39.39 0 00-.297.17l-2.755 4.133a.75.75 0 01-1.248 0l-2.755-4.133a.39.39 0 00-.297-.17 48.9 48.9 0 01-3.476-.384c-1.978-.29-3.348-2.024-3.348-3.97V6.741c0-1.946 1.37-3.68 3.348-3.97zM6.75 8.25a.75.75 0 01.75-.75h9a.75.75 0 010 1.5h-9a.75.75 0 01-.75-.75zm.75 2.25a.75.75 0 000 1.5H12a.75.75 0 000-1.5H7.5z"
                    clip-rule="evenodd"
                  />
                </svg>
              </div>
            ) : null}

            <div>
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
      </div>
      <AlertMesseages open={open} setOpen={setOpen} message={alertMessage} />
    </div>
  );
}

export default ApplyDiscount;
