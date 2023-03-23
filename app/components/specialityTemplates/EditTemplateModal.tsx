/* This example requires Tailwind CSS v2.0+ */
import { Fragment, useRef, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import ordersService from "../../services/orders.service";
import EditTemplate from "./EditTemplate";
import MedexCombobox from "../../utilities/combobox";

export default function EditTemplateModal({
  open,
  setOpen,
  templateInfo,
  setTemplateInfo,
}: any) {
  const cancelButtonRef = useRef(null);
  const [data1, setData1] = useState<any>("");

  const submitHandler = async () => {
    let tempInfo = {
      templateId: templateInfo?.templateId,
      departmentInfo: templateInfo?.departmentInfo,
      templateName: templateInfo?.templateName,
      templateContent: data1,
      changeLog: [],
      isActive: true,
    };

    await ordersService.createTemplate(tempInfo).then((res: any) => {
      console.log("creating template", res);
    });

    setOpen(false)
    // departmentName = "none"
    // setData1("")
    // setTemplateName("")
  };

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
          <div className="fixed inset-0 bg-secondary-500 bg-opacity-75 transition-opacity" />
        </Transition.Child>

        <div className="fixed z-10 inset-0 overflow-y-scroll scrollbar-hide">
          <div className="flex items-end sm:items-center justify-center p-4 text-center sm:p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              enterTo="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 sm:scale-100"
              leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            >
              <Dialog.Panel className="relative bg-onPrimary rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:max-w-5xl sm:max-h-[45rem] lg:w-full">
                <div className="bg-onPrimary px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <div className="sm:flex sm:items-start">
                    <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                      <Dialog.Title
                        as="h3"
                        className="text-lg leading-6 font-medium text-gray-900"
                      >
                        Edit Template
                      </Dialog.Title>
                    </div>
                  </div>
                </div>

                <EditTemplate
                  templateInfo={templateInfo}
                  setTemplateInfo={setTemplateInfo}
                  data1 = {data1}
                  setData1 = {setData1}
                />

                <div className="bg-secondary-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <div>
                  <button
                    onClick={() => submitHandler()}
                    className="w-full inline-flex justify-center rounded-md border border-transparent 
                    shadow-sm px-4 py-2 bg-primary-500 text-base font-medium text-white hover:bg-primary-600 
                    focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-400 sm:ml-3 sm:w-auto 
                    sm:text-sm"
                  >
                    Update
                  </button>
                </div>
                  <button
                    type="button"
                    className="w-full inline-flex justify-center rounded-md border border-transparent 
                    shadow-sm px-4 py-2 bg-primary-500 text-base font-medium text-white 
                    hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-offset-2 
                    focus:ring-primary-400 sm:ml-3 sm:w-auto sm:text-sm"
                    onClick={() => setOpen(false)}
                  >
                    Close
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

// //@ts-nocheck
// import { Fragment, useState } from 'react'
// import { Dialog, Transition } from '@headlessui/react'

// export default function EditTemplateModal(open, setOpen) {
// //   const [open, setOpen] = useState(true)

//   return (
//     <Transition.Root show={open} as={Fragment}>
//       <Dialog as="div" className="relative z-10" onClose={setOpen}>
//         <Transition.Child
//           as={Fragment}
//           enter="ease-out duration-300"
//           enterFrom="opacity-0"
//           enterTo="opacity-100"
//           leave="ease-in duration-200"
//           leaveFrom="opacity-100"
//           leaveTo="opacity-0"
//         >
//           <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
//         </Transition.Child>

//         <div className="fixed inset-0 z-10 overflow-y-auto">
//           <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
//             <Transition.Child
//               as={Fragment}
//               enter="ease-out duration-300"
//               enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
//               enterTo="opacity-100 translate-y-0 sm:scale-100"
//               leave="ease-in duration-200"
//               leaveFrom="opacity-100 translate-y-0 sm:scale-100"
//               leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
//             >
//               <Dialog.Panel className="relative transform overflow-hidden rounded-lg bg-white px-4 pt-5 pb-4 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg sm:p-6">
//                 <div className="absolute top-0 right-0 hidden pt-4 pr-4 sm:block">
//                   <button
//                     type="button"
//                     className="rounded-md bg-white text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
//                     onClick={() => setOpen(false)}
//                   >
//                     <span className="sr-only">Close</span>
//                     <p>X</p>
//                   </button>
//                 </div>
//                 <div className="sm:flex sm:items-start">
//                   <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
//                     {/* <ExclamationTriangleIcon className="h-6 w-6 text-red-600" aria-hidden="true" /> */}
//                   </div>
//                   <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
//                     <Dialog.Title as="h3" className="text-base font-semibold leading-6 text-gray-900">
//                       Deactivate account
//                     </Dialog.Title>
//                     <div className="mt-2">
//                       <p className="text-sm text-gray-500">
//                         Are you sure you want to deactivate your account? All of your data will be permanently removed
//                         from our servers forever. This action cannot be undone.
//                       </p>
//                     </div>
//                   </div>
//                 </div>
//                 <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
//                   <button
//                     type="button"
//                     className="inline-flex w-full justify-center rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-500 sm:ml-3 sm:w-auto"
//                     onClick={() => setOpen(false)}
//                   >
//                     Deactivate
//                   </button>
//                   <button
//                     type="button"
//                     className="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto"
//                     onClick={() => setOpen(false)}
//                   >
//                     Cancel
//                   </button>
//                 </div>
//               </Dialog.Panel>
//             </Transition.Child>
//           </div>
//         </div>
//       </Dialog>
//     </Transition.Root>
//   )
// }
