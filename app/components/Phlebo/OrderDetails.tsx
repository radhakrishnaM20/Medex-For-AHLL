import Router from "next/router";
import React from 'react'
import { useState } from 'react';
import Fuse from 'fuse.js';
import { dateNew } from "../Billing/ReUsableFunctions";

const OrderDetails = ( {getOrders} : any) => {
 console.log(getOrders?.[0], "All sampless 123213")
  return (
    <div className="border-b border-gray-200 px-4 py-6">
      <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">
        <div className="sm:col-span-1">
          <dt className="text-sm font-medium text-gray-500">OrderId</dt>
          <dd className="mt-1 text-sm text-gray-900">
            {getOrders?.[0]?.orderInfo?.orderDisplayId} 
          
          </dd>
        </div>

        <div className="sm:col-span-1">
          <dt className="text-sm font-medium text-gray-500">Order closed At</dt>
          <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex">
          {dateNew(getOrders?.[0]?.orderInfo?.orderClosedAt)}

          </dd>
        </div>

        {/* <div className="sm:col-span-1">
          <dt className="text-sm font-medium text-gray-500">Contact Info</dt>
          <dd className="mt-1 text-sm text-gray-900">
            +91 {getOrders?.[0]?.customerInfo?.phone} | {getOrders?.[0]?.customerInfo?.email}
          </dd>
        </div> */}

        {/* <div className="sm:col-span-1">
          <dt className="text-sm font-medium text-gray-500">Address</dt>
          <dd className="mt-1 text-sm text-gray-900">
            {getOrders?.[0]?.customerInfo?.address}
            </dd>
        </div> */}
      </div>
    </div>
  );
};

export default OrderDetails;
