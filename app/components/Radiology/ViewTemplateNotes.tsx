//@ts-nocheck

import { forwardRef, Fragment, useEffect, useRef, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import TemplateEdit from "./TemplateEdit";
import radiologyService from "../../services/radiology.service";
import Loader from "../Billing/Loader";
import { useAppSelector } from "../../redux/hooks";
import { PREFERENCE_TYPES } from "../../constants";
import moment from "moment";
import { toast } from "react-toastify";

const ViewTemplateNotes = ({ open, setOpen, templateInfo }: any) => {
  const cancelButtonRef = useRef(null);

  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );

  const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);

  const getAhllAppScopes = async () => {
    if (userPreferences?.length > 0) {
      let preferneces = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      setOneHubUserPreferences(preferneces);
    }
  };

  function ShortenedText({ text, maxLength }) {
    const [showFullText, setShowFullText] = useState(false);

    const toggleText = () => {
      setShowFullText(!showFullText);
    };

    return (
      <div>
        {showFullText ? (
          <div dangerouslySetInnerHTML={{ __html: text }} />
        ) : (
          <div dangerouslySetInnerHTML={{ __html: text?.slice(0, maxLength) }} />
        )}
      </div>
    );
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
          <div className="fixed inset-0 bg-secondary-500 bg-opacity-75 transition-opacity" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex items-end sm:items-center justify-center max-w-full text-center sm:p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              enterTo="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 sm:scale-100"
              leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            >
              <Dialog.Panel className="relative bg-onPrimary rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:max-w-5xl lg:w-full">
                <div className="bg-secondary-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="button"
                    className="rounded text-lg text-bold"
                    onClick={() => setOpen(false)}
                  >
                    X
                  </button>
                </div>
                <div className="flex justify-between">
                  <div className = "w-full text-center">
                    <Dialog.Title
                      as="h3"
                      className="p-4 ml-4 font-bold text-lg leading-6 font-medium text-black-1000"
                    >
                      View Template
                    </Dialog.Title>
                  </div>
                </div>

                <div className="p-5 w-full h-full border border-gray-200 overflow-y-scroll m-5">
                  {" "}
                  <ShortenedText text={templateInfo} />{" "}
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
};

export default ViewTemplateNotes;
