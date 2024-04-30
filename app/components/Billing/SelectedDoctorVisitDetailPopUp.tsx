// import { Dialog, Transition } from "@headlessui/react";
// import { Fragment, useEffect, useState } from "react";
// import iamService from "../../services/iam.service";
// import { useRouter } from "next/router";
// import { CheckIcon, SelectorIcon } from "@heroicons/react/solid";
// import { Combobox } from "@headlessui/react";
// import SelectVisit from "./SelectVisit";
// import VisitDetails from "./VisitDetails";
// import { XCircle } from "heroicons-react";
// import { PREFERENCE_TYPES } from "../../constants";
// import ratecardService from "../../services/ratecards.service";
// import ordersService from "../../services/orders.service";

// const SelectedDoctotVisitDetailPopUp = ({
//   openState,
//   setOpenSelectDoctorPopUp,
//   selectedDoctorDetails,
//   setSelectedDoctorDetails,
//   ApiData,
//   visitData,
//   bookAppointmentData,
//   consultationDoctorData,
//   setConsultationDoctorData
//   // consultationData,
//   // onItemSelected,
// }: any) => {
//   const [openVisit, setOpenVisit] = useState(false);

//   const close = () => {
//     setOpenSelectDoctorPopUp(false);
//   };
//   return (
//     <div>
//       <Transition.Root show={openState} as={Fragment}>
//         <Dialog as="div" className="relative z-10" onClose={() => close()}>
//           <Transition.Child
//             as={Fragment}
//             enter="ease-out duration-300"
//             enterFrom="opacity-0"
//             enterTo="opacity-100"
//             leave="ease-in duration-200"
//             leaveFrom="opacity-100"
//             leaveTo="opacity-0"
//           >
//             <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
//           </Transition.Child>

//           <div className="fixed z-10 inset-0 overflow-y-auto">
//             <div className="flex items-end sm:items-center justify-center min-h-screen  p-4 text-center sm:p-0">
//               <Transition.Child
//                 as={Fragment}
//                 enter="ease-out duration-300"
//                 enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
//                 enterTo="opacity-100 translate-y-0 sm:scale-100"
//                 leave="ease-in duration-200"
//                 leaveFrom="opacity-100 translate-y-0 sm:scale-100"
//                 leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
//               >
//                 <Dialog.Panel className="relative bg-white rounded-lg px-4 pt-5   pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 max-w-3xl sm:w-full sm:p-6">
//                   <label>{bookAppointmentData?.doctorInfo?.doctorName}</label>
//                   <div className="flex justify-end cursor-pointer  ">
//                     <XCircle onClick={close} />
//                   </div>
//                   <div className="flex">
//                     <div className="pl-20 text-lg">
//                       <label htmlFor="">
//                         Select Visit Details
//                       </label>
//                       <VisitDetails
//                         open={openVisit}
//                         visitData={visitData}
//                         consultationDoctorData={consultationDoctorData}
//                         setConsultationDoctorData={setConsultationDoctorData}
//                         // selectedDoctorDetails={selectedDoctorDetails}
//                         // setSelectedDoctorDetails={setSelectedDoctorDetails}
//                         bookAppointmentData={bookAppointmentData}
//                         setOpen={setOpenSelectDoctorPopUp}
//                       // consultationData={consultationData}
//                       // onItemSelected={onItemSelected}
//                       />
//                     </div>
//                   </div>

//                 </Dialog.Panel>
//               </Transition.Child>
//             </div>
//           </div>
//         </Dialog>
//       </Transition.Root>

//       {/* <SelectVisit
//         open={openVisit}
//         setOpen={setOpenVisit}
//         visitData={visitData}
//         selectedDoctorDetails={selectedDoctorDetails}
//         setSelectedDoctorDetails={setSelectedDoctorDetails}
//       /> */}
//     </div>
//   );
// };
// export default SelectedDoctotVisitDetailPopUp;


import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useEffect, useState } from "react";
import iamService from "../../services/iam.service";
import { useRouter } from "next/router";
import { CheckIcon, SelectorIcon } from "@heroicons/react/solid";
import { Combobox } from "@headlessui/react";
import SelectVisit from "./SelectVisit";
import VisitDetails from "./VisitDetails";
import { XCircle } from "heroicons-react";
import { PREFERENCE_TYPES } from "../../constants";
import ratecardService from "../../services/ratecards.service";
import ordersService from "../../services/orders.service";

const SelectedDoctotVisitDetailPopUp = ({
  open,
  setOpen,
  selectedDoctorDetails,
  setSelectedDoctorDetails,
  ApiData,
  visitData,
  consultationData,
  onItemSelected,
  doctorSourcefrom,
  bookAppointmentData,
  setConsultationDoctorData,
  consultationDoctorData,
}: any) => {
  const [openVisit, setOpenVisit] = useState(false);

  console.log(consultationDoctorData,"consultationDoctorDataconsultationDoctorData");
  const close = () => {
    setOpen(()=>false);
  };
  return (
    <div>
      <Transition.Root show={open} as={Fragment}>
        <Dialog as="div" className="relative z-10" onClose={close}>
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
            <div className="flex items-end sm:items-center justify-center min-h-screen  p-4 text-center sm:p-0">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                enterTo="opacity-100 translate-y-0 sm:scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              >
                <Dialog.Panel className="relative bg-white rounded-lg px-4 pt-5   pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 max-w-3xl sm:w-full sm:p-6">
                  <label>{consultationData?.sku?.doctorName}</label>
                  <div className="flex justify-end cursor-pointer  ">
                    <XCircle onClick={close} />
                  </div>
                  <div className="flex">
                    <div className="pl-20 text-lg">
                      <label htmlFor="">
                        Select Visit Details
                      </label>
                      <VisitDetails
                        open={openVisit}
                        // setOpen={setOpenVisit}
                        visitData={visitData}
                        selectedDoctorDetails={selectedDoctorDetails}
                        setSelectedDoctorDetails={setSelectedDoctorDetails}
                        setOpen={setOpen}
                        consultationData={consultationData}
                        onItemSelected={onItemSelected}
                        setConsultationDoctorData={setConsultationDoctorData}
                        consultationDoctorData={consultationDoctorData}
                        doctorSourcefrom={doctorSourcefrom}
                        bookAppointmentData={bookAppointmentData}
                      />
                    </div>
                  </div>

                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition.Root>

      {/* <SelectVisit
        open={openVisit}
        setOpen={setOpenVisit}
        visitData={visitData}
        selectedDoctorDetails={selectedDoctorDetails}
        setSelectedDoctorDetails={setSelectedDoctorDetails}
      /> */}
    </div>
  );
};
export default SelectedDoctotVisitDetailPopUp;


