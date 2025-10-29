import Router from "next/router";
import React from "react";
import { useState } from "react";
import Fuse from "fuse.js";
import loggedInUser from "../../redux/slices/loggedInUser";
import { useAppSelector } from "../../redux/hooks";


const PatientDetails = ({ getOrders }: any) => {
  const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);
 
  // console.log("getOrdersgetOrdersgetOrders",getOrders,loggedInUser)
  return (
    <div className="bg-suface border-b border-gray-200 px-4 py-6">
      <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">
        <div className="sm:col-span-1">
          <dt className="text-sm font-medium text-gray-500">Customer</dt>
          <dd className="mt-1 text-sm text-gray-900">
            {getOrders?.[0]?.customerInfo?.fullName} ({" "}
            {getOrders?.[0]?.customerInfo?.gender})
          </dd>
        </div>

        {/* <div className="sm:col-span-1">
          <dt className="text-sm font-medium text-gray-500">Order Id</dt>
          <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex underline">
            <button onClick={() => Router.push(`/customer/${getOrders?.[0]?.customerInfo?.medexUid}`)}>
              {getOrders?.[0]?.customerInfo?.appUserDisplayId
                ? getOrders?.[0]?.customerInfo?.appUserDisplayId
                : getOrders?.[0]?.customerInfo?.uhid}
            </button>
          </dd>
        </div> */}

        <div className="sm:col-span-1">
          <dt className="text-sm font-medium text-gray-500">Contact Info</dt>
          <dd className="mt-1 text-sm text-gray-900">
            {getOrders?.[0]?.customerInfo?.phone}
          </dd>
        </div>
        <div className="sm:col-span-1 w-44 break-words">
          <dt className="text-sm font-medium text-gray-500">Email</dt>
          <dd className="mt-1 text-sm text-gray-900">
          {getOrders?.[0]?.customerInfo?.email}
          </dd>
        </div>

        <div className="sm:col-span-1">
          <dt className="text-sm font-medium text-gray-500">Address</dt>
          <dd className="mt-1 text-sm text-gray-900">
            {getOrders?.[0]?.customerInfo?.address}
          </dd>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">
        <div className="sm:col-span-1">
          <dt className="text-sm font-medium text-gray-500">Referral Type</dt>
          <dd className="mt-1 text-sm text-gray-900">
            {getOrders?.[0]?.referralInfo?.referralType??'--'}
          </dd>
        </div>

        <div className="sm:col-span-1">
          <dt className="text-sm font-medium text-gray-500">Referral Name</dt>
          <dd className="mt-1 text-sm text-gray-900">
            {getOrders?.[0]?.referralInfo?.referralName??'--'}
          </dd>
        </div>
      </div>
    </div>
  );
};

export default PatientDetails;
