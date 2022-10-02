//@ts-noCheck
import React from 'react'
import { useEffect, useState } from "react";
import ahllbillingService from "../../services/ahllbilling.service";
import { useRouter } from "next/router";
import { useAppSelector } from "../../redux/hooks";

const CustomPriceRemarks = ({
  ApiData    
}) => {
  const { orderId}: any = useRouter().query;
  const [priceRemarks, setPriceRemarks] = useState();
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
    console.log(ApiData, "api data in custom price remarks page");
    useEffect(() => {
      const data = ahllbillingService
        .getOrderByOrderIdwithToken(
          orderId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        
        )
        .then((response: any) => {
          setPriceRemarks({ ...response?.data?.order });
          //sendWindowUrl();
        })
        .catch((err) => {
          console.log(err);
        });
        console.log(data, "data")
    }, []);
    
   console.log(priceRemarks, "price remarks from api")
    
  return (
    <div className="bg-white shadow sm:rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <h3 className="text-lg font-medium leading-6 text-gray-900">Custom Price Approval Remarks</h3>
        <dl className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
       
       <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6">
         <dt className="truncate text-md text-center font-medium text-black-500">Remarks to Approve</dt>
         <dd className="mt-1 text-xl  text-center font-semibold tracking-tight text-green-700">{priceRemarks?.customPriceRemarks}</dd>
       </div>
       {ApiData?.rejectInfo?.rejectedReason ?
       <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6">
         <dt className="truncate text-md text-center font-medium text-black-500">Rejected Remarks</dt>
         <dd className="mt-1 text-xl  text-center font-semibold tracking-tight text-red-700">{ApiData?.rejectInfo?.rejectedReason}</dd>
       </div>
        : null }
    
   </dl>
        </div>
      </div>  
  )
}
export default CustomPriceRemarks