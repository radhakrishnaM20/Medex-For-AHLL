import { useState, useEffect } from "react";
import styled from "styled-components";
import { Fragment } from "react";
import { Dialog, Transition } from "@headlessui/react";
import moment from "moment";
import { MedexOrderStatus, MedexOrderType } from "../../models/MedexOrder";
import ordersService from "../../services/orders.service";
import router, { Router, useRouter } from "next/router";
import AlertMesseages from "../Billing/AlertMesseages";

const PatientConsentFormModal = ({
  ApiData,
  show,
  onClose,
  children,
  setSubmitButtonHide,
  setIsConsentGiven,
  title,
}: any) => {
  const [isBrowser, setIsBrowser] = useState(false);
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [open, setOpen] = useState(false);
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");

  // console.log(children,"children for view logs")

  const handleCloseClick = (e: any) => {
    e.preventDefault();
    onClose();
    setTitleDatavalue("Consent Captured");
    setOpen(true);
  };
  function refreshPage() {
    window.location.reload();
  }

  const clickFun = () => {


    let consentFormFrame = document.getElementById("consentFormFrame");
    // let frameContent = "<!DOCTYPE html>" + consentFormFrame.contentWindow.document.documentElement.innerHTML + "</html>";
    let parser = new DOMParser();
    const doc = parser.parseFromString("<!DOCTYPE html>" + consentFormFrame?.contentWindow?.document?.documentElement?.innerHTML + "</html>", 'text/html');

    let signatureData = doc.getElementById('sig-dataUrl');
    console.log(signatureData?.innerHTML, "textarea");
    if (signatureData?.innerText?.length > 0 && signatureData?.innerHTML !== "Signature Url!") {
      setIsConsentGiven(true);
      setSubmitButtonHide(true);
      onClose(true);
    } else {
      setAlertMessage("Please submit your signature....!");
      setAlertMessageStatus(true);
    }

  }




  return (
    <>
     <AlertMesseages
        open={alertMessageStatus}
        setOpen={setAlertMessageStatus}
        message={alertMessage}
      />
      <Transition.Root show={show} as={Fragment}>
        <Dialog
          as="div"
          className="fixed z-10 inset-0 "
          onClose={setIsBrowser}
        >
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 text-center sm:block sm:p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <Dialog.Overlay className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
            </Transition.Child>

            <span
              className="hidden sm:inline-block sm:align-middle sm:h-screen"
              aria-hidden="true"
            >
              &#8203;
            </span>
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 sm:translate-y-0 "
              enterTo="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 sm:scale-100"
              leaveTo="opacity-0 translate-y-4 sm:translate-y-0 "
            >
              <div className="inline-block overflow-y-auto align-bottom bg-white rounded-lg p-0 text-left  shadow-xl transform transition-all  sm:align-middle max-h-full max-w-full sm:w-full ">
                <div className="flex flex-row justify-end">
                  <div className="px-1 py-1">
                    <button
                      type="button"
                      className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                      onClick={() => onClose(true)}
                    >
                      Close
                    </button>
                  </div>
                  <div className="px-1 py-1">
                    <button
                      type="button"
                      className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                      //   onClick={() => refreshPage()}
                      //onClick={()=> onClose(true)}
                      onClick={() => clickFun()}

                    >
                      Accept
                    </button>
                  </div>
                </div>
                <div>
                  <div className="text-center">
                    <div className="">{children}</div>
                  </div>
                </div>


              </div>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition.Root>
    </>
  );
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
  width: 100%;
  height: 100%;
 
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

export default PatientConsentFormModal;
