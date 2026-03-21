// import { Fragment, useRef, useState } from "react";
// import router from "next/router";
// import { Dialog, Transition } from "@headlessui/react";
// import AllCashPdf from "../Print/AllCashPdf";
// import TemplateInfo from "./TemplateInfo";

// export default function TemplatePopup({ open, setOpen,templateList,clickedTempId, selectedMapTestId, selectedMapDepartmentId }: any) {
//   let orderId: any = router.query.orderId;
//   const exchangeToken = localStorage.getItem("exchangeToken");
//   const [isBrowser, setIsBrowser] = useState(false);
//   const cancelButtonRef = useRef(null);

//   const cancelFunc = () => {
//     setOpen(false)
//   }

//   return (
//     <Transition.Root show={open} as={Fragment}>
//       <Dialog
//         as="div"
//         className="relative z-10"
//         initialFocus={cancelButtonRef}
//         onClose={setIsBrowser}
//       >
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
//           <div className="flex min-h-full items-end justify-center p-4 text-center md:items-center md:p-0">
//             <Transition.Child
//               as={Fragment}
//               enter="ease-out duration-300"
//               enterFrom="opacity-0 translate-y-4 md:translate-y-0 md:scale-95"
//               enterTo="opacity-100 translate-y-0 md:scale-100"
//               leave="ease-in duration-200"
//               leaveFrom="opacity-100 translate-y-0 md:scale-100"
//               leaveTo="opacity-0 translate-y-4 md:translate-y-0 md:scale-95"
//             >
//               <Dialog.Panel className="relative transform overflow-hidden rounded-lg bg-white px-9 pt-5 pb-4 text-left shadow-xl transition-all w-8/12 h-3/4">
//                 <div>
//                 <TemplateInfo
//                 templateList={templateList}
//                 selectedMapTestId={selectedMapTestId}
//                 selectedMapDepartmentId = {selectedMapDepartmentId}
//                 />
//                 </div>
//                 <div className="mt-5 md:mt-6 md:grid md:gap-3">
//                   <button
//                     type="button"
//                     className="mt-3 inline-flex w-full justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-base font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 md:col-start-1 md:mt-0 md:text-sm"
//                     onClick={() => cancelFunc()}
//                     ref={cancelButtonRef}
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
//   );
// }

import { Fragment, useCallback, useRef } from "react";
import { Dialog, Transition } from "@headlessui/react";
import TemplateInfo from "./TemplateInfo";

export default function TemplatePopup({
  open,
  setOpen,
  templateList,
  selectedMapTestId,
  selectedMapDepartmentId,
}: any) {
  const cancelButtonRef = useRef(null);

  const close = useCallback(() => setOpen(false), [setOpen]);

  return (
    <Transition.Root show={open} as={Fragment}>
      <Dialog
        as="div"
        className="relative z-10"
        initialFocus={cancelButtonRef}
        onClose={close}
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

        <div className="fixed inset-0 z-10 overflow-y-auto">
          <div className="flex min-h-full items-end justify-center p-4 text-center md:items-center md:p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 md:translate-y-0 md:scale-95"
              enterTo="opacity-100 translate-y-0 md:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 md:scale-100"
              leaveTo="opacity-0 translate-y-4 md:translate-y-0 md:scale-95"
            >
              <Dialog.Panel className="relative transform overflow-hidden rounded-lg bg-white px-9 pt-5 pb-4 text-left shadow-xl transition-all w-8/12 h-3/4">
                <div>
                <TemplateInfo
                templateList={templateList}
                selectedMapTestId={selectedMapTestId}
                selectedMapDepartmentId={selectedMapDepartmentId}
                />
                </div>
                <div className="mt-5 md:mt-6 md:grid md:gap-3">
                  <button
                    type="button"
                    className="mt-3 inline-flex w-full justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-base font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 md:col-start-1 md:mt-0 md:text-sm"
                    onClick={close}
                    ref={cancelButtonRef}
                  >
                    Cancel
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
