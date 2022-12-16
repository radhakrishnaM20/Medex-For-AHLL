import { useEffect, useState } from "react";

const LeadTotal = ({tableItemData}:any) => {

   const [total, setTotal] = useState(0)
   let estimateTotal = tableItemData.reduce(({acc, val}:any) => acc + val?.unitPrice)
   // setTotal(estimateTotal)
   console.log(estimateTotal,`estimateTotal`)

    


    return (
        <div className="border mb-4 border-b ">
            <div className="flex justify-between">
                <div className="px-4 py-5 sm:p-6">
                    <dt className="text-base font-normal text-gray-900">
                        Lead Estimate
                    </dt>
                    <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                        <div className="flex items-baseline text-2xl font-semibold">
                            <span className="mr-2 text-sm font-medium text-gray-500">
                                INR
                            </span>

                            {total}
                        </div>
                    </dd>
                </div>
            </div>
        </div>
    )
}


export default LeadTotal