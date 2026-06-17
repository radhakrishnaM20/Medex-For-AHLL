import { Fragment, useRef, useState, createContext, useContext, useEffect } from "react";
import router from "next/router";
import Loader from "../Billing/Loader";
import { Dialog, Transition } from "@headlessui/react";
import RegistrationPopup from "./RegistrationPopup";
import AbhaRegistration from "./AbhaRegistration";
import { useAppSelector } from "../../redux/hooks";
import { PREFERENCE_TYPES } from "../../constants";

type Props = {
  onVerified: (data: {
    referenceId: string;
    documentType: string;
  }) => void;
};

export default function UserPopup({ loading, setLoading, userPopup, postApiCallForRegistration, setUserPopup, registrationData, schemaData, setAbhaInfo }: any) {

  const [submitButton, setSubmitButton] = useState(false);
  const [isBrowser, setIsBrowser] = useState(false);
  const [submitButtonDissable, setSubmitButtonDissable] = useState(false);
  const cancelButtonRef = useRef(null);
  const [isAbhaConfigured, setIsAbhaConfigured] = useState(false);
  const preferencesList = useAppSelector((state: any) => state?.preferences);


  const submitFunction = async () => {
    setSubmitButtonDissable(true);
    setSubmitButton(() => true);
    postApiCallForRegistration(registrationData);
  };

  const handleVerified = (data: any) => {
    console.log("Verified:", data);

    /*
    {
      referenceId: "REF123456",
      documentType: "AADHAAR"
    }
    */
  };

  useEffect(() => {
    if (loading) {
      setSubmitButtonDissable(() => false);
      preferencesList?.filter((item: any) => {
        if (item?.preferenceType === PREFERENCE_TYPES?.ABHA_MILESTONE && item?.preferenceInfo?.isAbhaMileStone1 === true) {
          setIsAbhaConfigured(true);
          setAbhaInfo((prev: any) => ({
            ...prev,
            isAbhaConfigured: true,
          }));
        }
      });
    }
  }, [loading])
  const cancelFun = () => {
    setUserPopup(false);
    setLoading(false);
    setSubmitButton(false);
  };
  return (
    <Transition.Root show={userPopup} as={Fragment}>
      <Dialog
        as="div"
        className="relative z-10"
        initialFocus={cancelButtonRef}
        onClose={setIsBrowser}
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
                  <RegistrationPopup schemaData={schemaData} />
                </div>
                <div>
                  {isAbhaConfigured && schemaData?.appUserInfo?.age > 5 && <AbhaRegistration onAbhaCompleted={(data: any) => {
                  //  debugger;
                   setAbhaInfo({
                      abhaNumber: data?.abhaNumber,
                      preferredAbhaAddress: data?.preferredAbhaAddress,
                      isAbhaVerified: true,
                      isAbhaConfigured:isAbhaConfigured,
                      abhaMobileNumber: data?.abhaMobileNumber
                    });
                  }} />}
                </div>
                {loading && submitButtonDissable ? (
                  <div className="mb-8 ml-4">
                    <Loader />
                  </div>
                ) : null}
                <div className="mt-5 md:mt-6 md:grid md:grid-flow-row-dense md:grid-cols-2 md:gap-3">
                  {submitButtonDissable ? null :
                    <button
                      type="button"
                      disabled={submitButtonDissable}
                      className="inline-flex w-full justify-center rounded-md border border-transparent bg-primary-500 px-4 py-2 text-base font-medium text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 md:col-start-2 md:text-sm"
                      onClick={() => {
                        submitFunction();
                        setLoading(true);
                      }}
                    >
                      Submit
                    </button>
                  }
                  <button
                    type="button"
                    className="mt-3 inline-flex w-full justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-base font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 md:col-start-1 md:mt-0 md:text-sm"
                    onClick={cancelFun}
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
