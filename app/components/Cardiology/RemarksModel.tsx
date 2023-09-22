import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useEffect, useState } from "react";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";

const RemarksModel = ({
  open,
  setOpen,
  setRejectReason,
  revertSignOffUpdate,
  amendment,
  addendum
}: any) => {
  const [reason, setReason] = useState("");
  const getRejectReasonData = (e: any) => {
    setRejectReason(e.target.value);
    setReason(e.target.value);
  };
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>()
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences]);
  const getAhllAppScopes = async () => {

    if (userPreferences?.length > 0) {
      let preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS)
      setOneHubUserPreferences(preferneces)
    }

  };

 
  return (
    <Transition.Root show={open} as={Fragment}>
      <Dialog as="div" className="relative z-10" onClose={setOpen}>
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
              <Dialog.Panel className="relative bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 max-w-xl sm:w-full sm:p-6">
                <div>Enter reason for Reverting Sign-off</div>
                <div>
                  <textarea
                    placeholder="Remarks are required...!"
                    onChange={(e) => getRejectReasonData(e)}
              
                    className="border w-full rounded-md mt-1  border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                  ></textarea>
                </div>
                <div className="flex justify-end">
                  {oneHubUserPreferences?.preferenceInfo.cardiologyActions.config.isCardiologyAmendmentEnable || oneHubUserPreferences?.preferenceInfo.cardiologyActions.config.isCardiologyAmendmentEnable  ? 
                <div className="mt-5 sm:mt-6 px-2">
                  {reason? <button
                    onClick={() => amendment()}
                    type="button"
                    className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                  >
                    AMENDMENT
                  </button>:
                  <button
                  onClick={() => amendment()}
                  type="button"
                  disabled={true}
                  className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-gray-600 text-base font-medium text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 sm:text-sm"
                >
                  AMENDMENT
                </button>
                  }
                 
                </div>
                :null}
                {oneHubUserPreferences?.preferenceInfo.cardiologyActions.config.isCardiologyAddendumEnable || oneHubUserPreferences?.preferenceInfo.cardiologyActions.config.isCardiologyAddendumEnable? 
                <div className="mt-5 sm:mt-6 px-2">
                  {reason?
                  <button
                  onClick={() => addendum()}
                  type="button"
                  className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                >
                  ADDENDUM
                </button> :
                <button
                onClick={() => addendum()}
                disabled={true}
                type="button"
                className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-gray-600 text-base font-medium text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 sm:text-sm"
              >
                ADDENDUM
              </button> }
                  
                </div>
                :null}
                </div>
            
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
};
export default RemarksModel;
