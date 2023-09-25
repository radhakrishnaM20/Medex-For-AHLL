// import { useState, useEffect } from 'react';
// import styled from "styled-components";
// import { Fragment } from 'react';
// import { Dialog, Transition } from '@headlessui/react';
// import AllCashPdfPopup from '../Utility/AllCashPdfPopup';
// import { leadSource } from '../../schemaFiles/leadSchema';
// import { useRouter } from "next/router";
// import axios from 'axios';
// import iam from '../../services/users.service';
// import leadsService from '../../services/lead.service';
// import usersService from '../../services/users.service';
// const Modal = ({ show, onClose, children, title, data }: any) => {
//   const [isBrowser, setIsBrowser] = useState(false);
//   const [isRegistered, setIsRegistered] = useState(false);
//   const [isConverted, setIsConverted] = useState(false);
//   console.log("ModelDataInModels")



//   console.log(data, "ModelData")

//   const router = useRouter();
//   const getUser = async () => {
//     const userData = await usersService.searchUserByPhoneNumber(`${Number(data?.customerInfo?.phone)}`);
//     console.log(userData, "UserData")
//     if (userData?.length > 0) {
//       setIsRegistered(true);
//     } else {
//       setIsRegistered(false);
//     }
//   }

//   useEffect(() => {
//     getUser();
//   }, [show, data, isRegistered])

//   const createOrder = async (data: any) => {
//     if (data?.leadSource === leadSource.CAP_PORTAL) {
//       router.push(`${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/corporatebill?leadId=${data?.leadId}`);
//     }
//     if (data?.leadSource === leadSource.CALL_CENTER || data?.leadSource === leadSource.HR_ADMIN || data.leadSource === leadSource.DOCTOR_PRESCRIPTION) {

//       if (data?.leadId) {
//         const update = await leadsService.createLeadWebhookStatus(`${data?.leadId}`);
//         if (update?.data?.status === 202) {
//           setTimeout(() => {
//             router.push(`${process.env.NEXT_PUBLIC_AUTH0_ORIGIN} /billing/retailBill?leadId=${data?.leadId}`);
//           }, 500)
//         }
//       }
//     }
//   }
//   const resgisterNewUser = (data: any) => {
//     router.push(`${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}Registrations/registrationDashboard?userPhoneNumber=${data?.customerInfo?.phone}`);
//   }

//   return (
//     <>

//       <Transition.Root show={show} as={Fragment} >
//         <Dialog as="div" className="fixed z-10 inset-0 overflow-hidden" onClose={setIsBrowser}>
//           <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
//             <Transition.Child
//               as={Fragment}
//               enter="ease-out duration-300"
//               enterFrom="o
//               city-0"
//               enterTo="opacity-100"
//               leave="ease-in duration-200"
//               leaveFrom="opacity-100"
//               leaveTo="opacity-0"
//             >
//               <Dialog.Overlay className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
//             </Transition.Child>

//             <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">
//               &#8203;
//             </span>
//             <Transition.Child
//               as={Fragment}
//               enter="ease-out duration-300"
//               enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
//               enterTo="opacity-100 translate-y-0 sm:scale-100"
//               leave="ease-in duration-200"
//               leaveFrom="opacity-100 translate-y-0 sm:scale-100"
//               leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
//             >

//               <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle max-w-5xl sm:w-full sm:p-6">
//                 <div>

//                   <div className="mt-3 text-center sm:mt-5">

//                     <div className="mt-2">
//                       {
//                         children
//                       }
//                     </div>
//                   </div>
//                 </div>
//                 <div className="mt-5 sm:mt-6">
//                   <div className='flex'>
//                     <div>
//                       <button
//                         type="button"
//                         className="inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 mr-4 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
//                         onClick={() => onClose(true)}
//                       >
//                         Close
//                       </button>
//                       {data?.leadStatus === 'CREATED' ?
//                         <button
//                           type="button"
//                           className="inline-flex mr-4 justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
//                           onClick={() => !isRegistered ? resgisterNewUser(data) : createOrder(data)}
//                         >
//                           {!isRegistered ? "Create User" : "CreaterOrder"}
//                         </button> : ""
//                       }
//                     </div>
//                   </div>
//                   <div className='my-2'>
//                     {!isRegistered ? <div className='text-bold'>
//                       {"User Is not Registered. Please Make new Registration."}
//                     </div> : ""}
//                   </div>
//                 </div>
//               </div>
//             </Transition.Child>
//           </div>
//         </Dialog>
//       </Transition.Root>
//     </>
//   )
// };

// const StyledModalBody = styled.div`
//       padding - top: 10px;
//       `;

// const StyledModalHeader = styled.div`
//       display: flex;
//       justify - content: flex - end;
//       font - size: 25px;
//       `;

// const StyledModal = styled.div`
//       background: white;
//       width: 500px;
//       height: 600px;
//       border - radius: 15px;
//       padding: 15px;
//       `;
// const StyledModalOverlay = styled.div`
//       position: absolute;
//       top: 0;
//       left: 0;
//       width: 100 %;
//       height: 100 %;
//       display: flex;
//       justify - content: center;
//       align - items: center;
//       background - color: rgba(0, 0, 0, 0.5);
//       `;



// export default Modal;


import { useState, useEffect } from 'react';
import styled from "styled-components";
import { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import AllCashPdfPopup from '../Utility/AllCashPdfPopup';

const Modal = ({ show, onClose, children, title }: any) => {
  const [isBrowser, setIsBrowser] = useState(false);

  const handleCloseClick = (e: any) => {
    e.preventDefault();
    onClose();
  };

  return (
    <>

      <Transition.Root show={show} as={Fragment} >
        <Dialog as="div" className="fixed z-10 inset-0 overflow-hidden" onClose={setIsBrowser}>
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="o
              city-0"
              enterTo="opacity-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <Dialog.Overlay className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
            </Transition.Child>

            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">
              &#8203;
            </span>
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              enterTo="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 sm:scale-100"
              leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            >

              <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle max-w-5xl sm:w-full sm:p-6">
                <div>

                  <div className="mt-3 text-center sm:mt-5">

                    <div className="mt-2">
                      {
                        children
                      }
                    </div>
                  </div>
                </div>
                <div className="mt-5 sm:mt-6">
                  <button
                    type="button"
                    className="inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                    onClick={() => onClose(true)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition.Root>
    </>
  )
};

const StyledModalBody = styled.div`
  padding-top: 10px;
`;

const StyledModalHeader = styled.div`
  display: flex;
  justify-content: flex-end;
  font-size: 25px;
`;

const StyledModal = styled.div`
  background: white;
  width: 500px;
  height: 600px;
  border-radius: 15px;
  padding: 15px;
`;
const StyledModalOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: rgba(0, 0, 0, 0.5);
`;



export default Modal;