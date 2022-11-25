

/* This example requires Tailwind CSS v2.0+ */
import { Fragment, useRef, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { DiscountType } from "../../models/MedexOrder";
import { DiscountStatus } from "../../models/MedexOrder";
import AlertMesseages from "./AlertMesseages";


export default function SpecialDiscountModel({ open, setOpen, discountFromOrder, setDiscountForOrder,updateHandler }: any) {
  const cancelButtonRef = useRef(null);
  const [applyingDiscountInfo,setApplyingDiscountInfo]=useState({discountType:'',discountValue:0})
  const [alertMessage,setAlertMessage]=useState('')
  const [alertMessageStatus,setAlertMessageStatus]=useState(false)
 
 
  const getDiscountType=(e:any)=>{
    applyingDiscountInfo.discountType=e.target.value
    setApplyingDiscountInfo(applyingDiscountInfo)
  }

  const getDiscountValue=(e:any)=>{
    if(applyingDiscountInfo.discountType===DiscountType.PERCENTAGE && e.target.value>100){
        e.target.value=0
        setAlertMessage('Discount cannot be more than 100')
        setAlertMessageStatus(true)
    }else{
       applyingDiscountInfo.discountValue=e.target.value
       setApplyingDiscountInfo(applyingDiscountInfo)
    }
  }
 
  const applyForClosedBillDiscount=()=>{
      
     let tempDiscountInfo={...discountFromOrder}
        tempDiscountInfo.specailDiscountInfo={
            discountInfo:{
                discountType:applyingDiscountInfo.discountType,
                discountValue:applyingDiscountInfo.discountValue
            },
            planName:'Special_Discount',
            isApprovalRequired:true,
            discountStatus:DiscountStatus.pending
        }
        
        console.log(tempDiscountInfo,'temp discount info in special')
        setDiscountForOrder(tempDiscountInfo)
        updateOrderForSpecialDiscount()
      setOpen(false)
  }

  const updateOrderForSpecialDiscount=()=>{
    alert('calling')
    updateHandler()
  }

  return (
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
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <div className="sm:flex sm:items-start">
                    <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                      <Dialog.Title
                        as="h3"
                        className="text-lg leading-6 font-medium text-gray-900"
                      >
                        Special Discount
                      </Dialog.Title>
                    </div>
                    <br />
                  
                  </div>
                </div>
                <div className="flex px-4 justify-between">
                    <div>
                        <div>
                            Select Discount Type
                        </div>
                        <div>
                            <select name="" id="" onChange={(e)=>getDiscountType(e)}>
                                <option value={DiscountType.PERCENTAGE}>PERCENTAGE (%)</option>
                                <option value={DiscountType.RUPEE}>RUPEE (₹)</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <div>
                            Add Discount 
                        </div>
                        <input type="number" onChange={(e)=>getDiscountValue(e)}/>
                    </div>           
                    </div>
                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="button"
                    className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-500 text-base font-medium text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 sm:ml-3 sm:w-auto sm:text-sm"
                    onClick={() => applyForClosedBillDiscount()}
                  >
                    Apply
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
}

