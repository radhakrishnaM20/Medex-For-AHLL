//@ts-noCheck
import React from 'react'
const CustomPriceRemarks = ({
  ApiData    
}) => {
    console.log(ApiData, "api data in custom price remarks page")
  return (
    <div className="bg-white shadow sm:rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <h3 className="text-lg font-medium leading-6 text-gray-900">Custom Price Approval Remarks</h3>
        <div className="mt-5">
          <div className="rounded-md bg-gray-50 px-6 py-5 sm:flex sm:items-start sm:justify-between">
            
              <div className="mt-3 sm:mt-0 sm:ml-4">
                <p>                   
                   Remarks : {ApiData?.customPriceRemarks}  
                </p>
                {ApiData?.rejectInfo?.rejectedReason ?
                <p>
                Rejected Remarks : {ApiData?.rejectInfo?.rejectedReason}
                </p>
                : null }
                
                </div>
            </div>
          </div>
        </div>
      </div>  
  )
}
export default CustomPriceRemarks