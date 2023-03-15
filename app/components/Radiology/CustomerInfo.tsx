import React from 'react'

function CustomerInfo(radiologyData:any) {
    console.log(radiologyData,radiologyData?.radiologyData?.mrNumber,'radiologyData in customer info')
  return (
    <div>
          <div className="border-b border-gray-200 px-4 py-6">
      <div >
       <div className='flex justify-between px-4'>
        <div className='flex'>
        <div className='text-right '>
            <div>
            Mr No
            </div>
            <div>
            Visit No
            </div>
            <div>
            Reg Date
            </div>
            <div>
            Rate Plan
            </div>
            <div>
            Home Collection
            </div>         
        </div>
        <div className='mx-2'>
            <div>:</div>
            <div>:</div>
            <div>:</div>
            <div>:</div>
            <div>:</div>
        </div>
        <div>
            <div>
            {radiologyData?.radiologyData?.mrNumber ? radiologyData?.radiologyData?.mrNumber : "--"}
            {/* 234234 */}
            </div>
            <div>
            {radiologyData?.radiologyData?.visitId ? radiologyData?.radiologyData?.visitId : "--"}
            </div>
            <div>
            03/03/2023
            </div>
            <div>
            {radiologyData?.radiologyData?.ratePlan ? radiologyData?.radiologyData?.ratePlan : "--"}
            </div>
            <div>
            {radiologyData?.radiologyData?.sku?.isHomeCollection ? "Yes" : "No"}
            </div>
        </div>
        </div>
        <div className='flex'>
        <div className='text-right '>
            <div>
            Name
            </div>
            <div>
            Dept Name
            </div>
            <div>
            Referred By
            </div>
                   
        </div>
        <div className='mx-2'>
            <div>:</div>
            <div>:</div>
            <div>:</div>
           
        </div>
        <div> 
            <div>
                {radiologyData?.radiologyData?.customerInfo?.fullName ?radiologyData?.radiologyData?.customerInfo?.fullName:'--'}
            </div>
            <div>
            {radiologyData?.radiologyData?.sku?.departmentInfo?.departmentName ? radiologyData?.radiologyData?.sku?.departmentInfo?.departmentName: '--' }
            </div>
            <div>
            {radiologyData?.radiologyData?.referredBy?radiologyData?.radiologyData?.referredBy:"--"}
            </div>
            
        </div>
        </div>
        <div className='flex'>
        <div className='text-right '>
            <div>
            Doctor
            </div>
           
                   
        </div>
        <div className='mx-2'>
            <div>:</div>
            
           
        </div>
        <div>
            <div>
            {radiologyData?.radiologyData?.doctor?radiologyData?.radiologyData?.doctor:"--"}
            </div>
            
        </div>
        </div>
      </div>
       </div>
    </div>
    </div>
  )
}

export default CustomerInfo