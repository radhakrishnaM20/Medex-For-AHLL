

/* This example requires Tailwind CSS v2.0+ */
import { Fragment, useRef, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { DiscountType } from "../../models/MedexOrder";
import { DiscountStatus } from "../../models/MedexOrder";
import { useEffect } from "react";
import AlertMesseages from "./AlertMesseages";


export default function SpecialDiscountModel({ open, setOpen, ApischemaData, setApiSchemaData,updateHandler }: any) {
  const cancelButtonRef = useRef(null);
  const [applyingDiscountInfo,setApplyingDiscountInfo]=useState({discountType:'',discountValue:0})
  const [goToApproveForPostBillDiscount,setGoToApproveForPostBillDiscount]=useState(false)
  const [alertMessage,setAlertMessage]=useState('')
  const [alertMessageStatus,setAlertMessageStatus]=useState(false)
 
 
  const getDiscountType=(e:any)=>{
    applyingDiscountInfo.discountType=e.target.value
    setApplyingDiscountInfo(applyingDiscountInfo)
  }

  const getDiscountValue=(e:any)=>{
  
    if(applyingDiscountInfo.discountType===DiscountType.PERCENTAGE && e.target.value>100 || e.target.value<0 ){
        e.target.value=0
        setAlertMessage('Enter valid discount')
        setAlertMessageStatus(true)
    }else if(applyingDiscountInfo.discountType===DiscountType.RUPEE && e.target.value>ApischemaData.totalPaidAmount){
      e.target.value=0
      setAlertMessage('You cant apply for more than paid amount discount')
      setAlertMessageStatus(true)
    }
    else{
       applyingDiscountInfo.discountValue=e.target.value
       setApplyingDiscountInfo(applyingDiscountInfo)
    }

  //   if(applyingDiscountInfo.discountType===DiscountType.PERCENTAGE && e.target.value>100 || e.target.value<0 ){
  //     e.target.value=0
  //     setAlertMessage('Enter valid discount')
  //     setAlertMessageStatus(true)
  // }else{
  //    applyingDiscountInfo.discountValue=e.target.value
  //    setApplyingDiscountInfo(applyingDiscountInfo)
  // }

   
  }
 
  const applyForClosedBillDiscount=()=>{

    if(applyingDiscountInfo.discountValue<=0){
      setAlertMessage('Discount cannot be zero')
      setAlertMessageStatus(true)
      return
    }
      
     let tempApiSchemaData={...ApischemaData}
        tempApiSchemaData.postBillDiscount={
            discountInfo:{
                discountType:applyingDiscountInfo.discountType,
                discountValue:applyingDiscountInfo.discountValue
            },
            planName:'Post Bill Discount',
            isApprovalRequired:true,
            discountStatus:DiscountStatus.pending
        }
        
        console.log(tempApiSchemaData,'temp discount info in special')
        setApiSchemaData(tempApiSchemaData)
        setOpen(false)
        setGoToApproveForPostBillDiscount(true)

  }


  useEffect(() => {
    if(goToApproveForPostBillDiscount){
      updateHandler()
    }
  }, [goToApproveForPostBillDiscount])
  
 

  return (
    <div>
    <Transition.Root show={open} as={Fragment}>
      <Dialog
        as="div"
        className="relative z-10"
        initialFocus={cancelButtonRef}
        onClose={setOpen}
      >
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
        </Transition.Child>

        <div className="fixed z-10 inset-0 overflow-y-auto">
          <div className="flex items-end sm:items-center justify-center min-h-full p-4 text-center sm:p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              enterTo="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 sm:scale-100"
              leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            >
              <Dialog.Panel className="relative bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:max-w-lg sm:w-full">
                <div className="bg-gray-100 px-4 pt-5 pb-4 sm:p-6 sm:pb-4 flex justify-center">
                  <div className="sm:flex sm:items-start">
                    <div className="mt-3 text-center  sm:mt-0 sm:ml-4 sm:text-left">
                      <Dialog.Title
                        as="h3"
                        className="text-lg leading-6 font-bold    text-gray-900"
                      >
                        Post Bill Discount
                      </Dialog.Title>
                    </div>
                    <br />
                  
                  </div>
                </div>
                <div className="flex px-4 gap-2 justify-between mt-4">
                    <div>
                        <div>
                            Select Discount Type
                        </div>
                        <div className="mt-2">
                            <select name="" id="" onChange={(e)=>getDiscountType(e)} 
                            className="max-w-sm  h-10  focus:ring-primary-500 cursor-pointer focus:border-primary-300  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                            > 
                                <option hidden>Select</option>
                                <option value={DiscountType.PERCENTAGE}>PERCENTAGE (%)</option>
                                <option value={DiscountType.RUPEE}>AMOUNT (₹)</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <div>
                            Add Discount 
                        </div>
                        <input type="number" onChange={(e)=>getDiscountValue(e)}
                        className="max-w-sm mt-2  h-10  focus:ring-primary-500 cursor-pointer focus:border-primary-300  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                        />
                    </div>           
                    </div>
                <div className="mt-4 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="button"
                    className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary-600 hover:bg-primary-700  text-base font-medium text-white  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 sm:ml-3 sm:w-auto sm:text-sm"
                    onClick={() => applyForClosedBillDiscount()}
                  >
                    Go To Approve
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>

    <AlertMesseages open={alertMessageStatus} setOpen={setAlertMessageStatus} message={alertMessage} />

    </div>
  );
}

