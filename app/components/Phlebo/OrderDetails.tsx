import Router from "next/router";
import React from "react";
import { useState } from "react";
import Fuse from "fuse.js";
import { dateNew } from "../Billing/ReUsableFunctions";

const OrderDetails = ({ getOrders }: any) => {
  // console.log(getOrders, "getOrdersgetOrders");
  return (
    <div className="bg-suface border-b border-gray-200 px-4 py-6">
      <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">
        <div className="sm:col-span-1">
          <dt className="text-sm font-medium text-gray-500">Visit Id</dt>
          <dd className="mt-1 text-sm text-gray-900">
            {getOrders?.[0]?.orderInfo?.visitDisplayId}
          </dd>
        </div>
        <div className="sm:col-span-1">
          <dt className="text-sm font-medium text-gray-500">Bill No</dt>
          <dd className="mt-1 text-sm text-gray-900">
            {getOrders?.[0]?.orderInfo?.orderBillId}
          </dd>
        </div>

        <div className="sm:col-span-1">
          <dt className="text-sm font-medium text-gray-500">Order closed on</dt>
          <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex">
            {getOrders?.[0]?.orderInfo?.orderClosedAt > 0 ? dateNew(getOrders?.[0]?.orderInfo?.orderClosedAt) : null}
          </dd>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;
