import { useRouter } from "next/router";
import { Button, Modal } from "antd";
import { AlertCircle, CheckCircle } from "lucide-react";

const DailogBox = ({ open, setOpen, titleDataValue, routingPath }: any) => {
  const router = useRouter();
  const disableModule = () => {
    setOpen(false);
    if (
      titleDataValue === "Updated Successfully" ||
      titleDataValue === "Created Successfully"
    ) {
      router.push(routingPath);
    }
  };
  //console.log(titleDataValue, "title data value");
  return (
    // <Transition.Root show={open} as={Fragment}>
    //   <Dialog as="div" className="relative z-10" onClose={setIsBrowser}>
    //     <Transition.Child
    //       as={Fragment}
    //       enter="ease-out duration-300"
    //       enterFrom="opacity-0"
    //       enterTo="opacity-100"
    //       leave="ease-in duration-200"
    //       leaveFrom="opacity-100"
    //       leaveTo="opacity-0"
    //     >
    //       <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
    //     </Transition.Child>

    //     <div className="fixed z-10 inset-0 overflow-y-auto">
    //       <div className="flex items-end sm:items-center justify-center min-h-full p-4 text-center sm:p-0">
    //         <Transition.Child
    //           as={Fragment}
    //           enter="ease-out duration-300"
    //           enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
    //           enterTo="opacity-100 translate-y-0 sm:scale-100"
    //           leave="ease-in duration-200"
    //           leaveFrom="opacity-100 translate-y-0 sm:scale-100"
    //           leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
    //         >
    //           <Dialog.Panel className="relative bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:max-w-sm sm:w-full sm:p-6">
    //             <div>
    //               {titleDataValue === "Updated Successfully" ||
    //               titleDataValue === "Created Successfully" || titleDataValue === "Updated Feedback Successfully"  ? (
    //                 <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100">
    //                   <CheckIcon
    //                     className="h-6 w-6 text-green-600"
    //                     aria-hidden="true"
    //                   />
    //                 </div>
    //               ) : (
    //                 <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
    //                   <ExclamationIcon
    //                     className="h-6 w-6 text-red-600"
    //                     aria-hidden="true"
    //                   />
    //                 </div>
    //               )}

    //               <div className="mt-3 text-center sm:mt-5">
    //                 <Dialog.Title
    //                   as="h3"
    //                   className="text-lg leading-6 font-medium text-gray-900"
    //                 >
    //                   {titleDataValue}
    //                 </Dialog.Title>
    //               </div>
    //             </div>
    //             <div className="mt-5 sm:mt-6">
    //               <button
    //                 type="button"
    //                 className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
    //                 onClick={disableModule}
    //               >
    //                 OK
    //               </button>
    //             </div>
    //           </Dialog.Panel>
    //         </Transition.Child>
    //       </div>
    //     </div>
    //   </Dialog>
    // </Transition.Root>
    <Modal
      open={open}
      onCancel={disableModule}
      footer={null}
      closable={false}
      centered
      bodyStyle={{ padding: "2rem", textAlign: "center" }}
      className="rounded-xl"
    >
      {/* Icon */}
      <div
        className={`mx-auto flex items-center justify-center h-16 w-16 rounded-full mb-4 ${
          [
            "Updated Successfully",
            "Created Successfully",
            "Updated Feedback Successfully",
          ].includes(titleDataValue)
            ? "bg-green-100"
            : "bg-red-100"
        }`}
      >
        {[
          "Updated Successfully",
          "Created Successfully",
          "Updated Feedback Successfully",
        ].includes(titleDataValue) ? (
          <CheckCircle className="h-10 w-10 text-green-600" />
        ) : (
          <AlertCircle className="h-10 w-10 text-red-600" />
        )}
      </div>

      {/* Title */}
      <h3 className="text-xl font-semibold text-gray-900 mb-6">
        {titleDataValue}
      </h3>

      {/* AntD Button */}
      <Button
        size="large"
        onClick={disableModule}
        className="rounded-lg w-1/2 bg-cyan-600 text-white border-cyan-600"
      >
        OK
      </Button>
    </Modal>
  );
};
export default DailogBox;
