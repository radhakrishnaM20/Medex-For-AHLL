import { Fragment, useRef, useState } from "react";
import { Listbox, Transition, Dialog } from "@headlessui/react";
import { CheckIcon, SelectorIcon } from "@heroicons/react/solid";
import withAuthHoc from "../hoc/authHoc";
import { toast } from "react-toastify";
import NProgress from "nprogress";
import { useAppSelector } from "../../redux/hooks";

class ModalTypes {
  static FACILITY = "facility";
  static ROLE = "role";
}

function FacilityDialogModalComponent({
  showModal,
  setShowModal,
  modalTitle,
  dropdownOptionsList,
  defaultSelectedOption,
  localLogin,
  type,
}: any) {
  const optionsList: any[] =
    dropdownOptionsList?.length > 0 ? dropdownOptionsList : [];
  const [selected, setSelected] = useState(defaultSelectedOption);
  const cancelButtonRef = useRef(null);
  const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);

  const onClose = () => {
    console.log("dialog modal closed");
  };

  // console.log('redendered',selected,optionsList)

  const isChanged = () => {
    switch (type) {
      case ModalTypes.FACILITY:
        return defaultSelectedOption?.facilityId !== selected?.facilityId;
      case ModalTypes.ROLE:
        return defaultSelectedOption !== selected;
      default:
        return false;
    }
  };

  const compareOptionWithSelectedOption = (option: any) => {
    switch (type) {
      case ModalTypes.FACILITY:
        return option.facilityName === selected?.facilityName;
      case ModalTypes.ROLE:
        return option === selected;
      default:
        return false;
    }
  };

  const getOptionText = (option: any) => {
    switch (type) {
      case ModalTypes.FACILITY:
        return option.facilityName;
      case ModalTypes.ROLE:
        return option;
      default:
        return "";
    }
  };

  const getSelectedOptionText = () => {
    switch (type) {
      case ModalTypes.FACILITY:
        return selected?.facilityName;
      case ModalTypes.ROLE:
        return selected;
      default:
        return "";
    }
  };

  const getDefaultSelectedOptionText = () => {
    switch (type) {
      case ModalTypes.FACILITY:
        return defaultSelectedOption?.facilityName;
      case ModalTypes.ROLE:
        return defaultSelectedOption;
      default:
        return "";
    }
  };

  const saveChanges = async () => {
    // console.log(defaultSelectedOption,selected);
    if (!isChanged()) return toast.info("No change detected");
    // console.log('getting new exchange token')
    // Update exchange token with selected facility/role
    try {
      NProgress.start();
      switch (type) {
        case ModalTypes.FACILITY:
          await localLogin({
            facilityId: selected?.facilityId,
            role: loggedInUser?.decodedTokenInfo?.role,
          });
          break;
        case ModalTypes.ROLE:
          await localLogin({
            role: selected,
            facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
          });
          break;
      }
      NProgress.done();
      toast.success(`${type} updated successfully`);
      setShowModal(false);
    } catch (err) {
      NProgress.done();
      const message = `Error updating ${type}`;
      console.log(message, err);
      toast.error(message);
    }
  };

  return (
    <Transition.Root show={showModal} as={Fragment}>
      <Dialog
        as="div"
        className=""
        style={{ width: "200px" }}
        initialFocus={cancelButtonRef}
        onClose={onClose}
      >
        {/* "flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0" */}
        <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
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

          {/* This element is to trick the browser into centering the modal contents. */}
          <span
            className="hidden sm:inline-block sm:align-middle sm:h-screen"
            aria-hidden="true"
          >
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
            <div className="justify-center items-center flex overflow-x-hidden overflow-y-auto fixed inset-0 z-50 outline-none focus:outline-none">
              <div className="relative w-1/4 my-6 mx-auto max-w-3xl">
                {/*content*/}
                <div className="border-0 rounded-lg shadow-lg relative flex flex-col w-full bg-white outline-none focus:outline-none">
                  {/*header*/}
                  <div className="flex items-start justify-between p-5 border-b bg-surface border-solid border-blueGray-200 rounded-t">
                    <h5 className="text-xl font-medium leading-normal text-gray-800">
                      {modalTitle}
                    </h5>
                    <button
                      type="button"
                      className="btn-close box-content w-4 h-4 p-1 text-black border-none rounded-none opacity-50 focus:shadow-none focus:outline-none focus:opacity-100 hover:text-black hover:opacity-75 hover:no-underline"
                      onClick={() => setShowModal(false)}
                    >
                      {" "}
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                       >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  </div>
                  {/*body*/}
                  <div className="relative p-12 flex-auto">
                    {/* dropdown */}
                    <div>
                      <Listbox value={selected} onChange={setSelected}>
                        <div className="relative mt-1">
                          <Listbox.Button className="relative w-full py-2 pl-3 pr-10 text-left bg-white rounded-lg shadow-md cursor-default focus:outline-none focus-visible:ring-2 focus-visible:ring-opacity-75 focus-visible:ring-white focus-visible:ring-offset-orange-300 focus-visible:ring-offset-2 focus-visible:border-indigo-500 sm:text-sm">
                            <span className="block truncate">
                              {getSelectedOptionText()}
                            </span>
                            <span className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                              <SelectorIcon
                                className="w-5 h-5 text-gray-400"
                                aria-hidden="true"
                              />
                            </span>
                          </Listbox.Button>
                          <Transition
                            as={Fragment}
                            leave="transition ease-in duration-100"
                            leaveFrom="opacity-100"
                            leaveTo="opacity-0"
                          >
                            <Listbox.Options className="absolute w-full py-1 mt-1 overflow-auto text-base bg-white rounded-md shadow-lg max-h-60 ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                              {optionsList.map((option, optionIdx) => (
                                <Listbox.Option
                                  key={optionIdx}
                                  className={`cursor-default select-none relative py-2 pl-10 pr-4 ${
                                    compareOptionWithSelectedOption(option)
                                      ? "text-amber-900 bg-amber-100"
                                      : "text-gray-900"
                                  }`}
                                  value={option}
                                >
                                  <span
                                    className={`block truncate ${
                                      compareOptionWithSelectedOption(option)
                                        ? "font-medium"
                                        : "font-normal"
                                    }`}
                                  >
                                    {getOptionText(option)}
                                  </span>
                                  {compareOptionWithSelectedOption(option) ? (
                                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-amber-600">
                                      <CheckIcon
                                        className="w-5 h-5"
                                        aria-hidden="true"
                                      />
                                    </span>
                                  ) : null}
                                </Listbox.Option>
                              ))}
                            </Listbox.Options>
                          </Transition>
                        </div>
                      </Listbox>
                    </div>
                    <br />
                    <div className="border-t border-gray-200">
                      <dl>
                        <div className="bg-gray-50 px-1 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                          <dt className="text-sm font-medium text-gray-500">
                            Current
                          </dt>
                          <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                            {getDefaultSelectedOptionText() ?? "-"}
                          </dd>
                        </div>
                        <div className="bg-white px-1 py-1 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                          <dt className="text-sm font-medium text-gray-500">
                            Change
                          </dt>
                          <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                            {isChanged() ? getSelectedOptionText() : "-"}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </div>
                  {/*footer*/}
                  <div className="modal-footer flex flex-shrink-0 flex-wrap items-center justify-end p-4 border-t border-gray-200 rounded-b-md">
                    <button
                      type="button"
                      className="px-6
                                py-2.5
                                bg-indigo-600
                                text-white
                                font-medium
                                text-xs
                                leading-tight
                                uppercase
                                rounded
                                shadow-md
                                hover:bg-purple-700 hover:shadow-lg
                                focus:bg-purple-700 focus:shadow-lg focus:outline-none focus:ring-0
                                active:bg-purple-800 active:shadow-lg
                                transition
                                duration-150
                                ease-in-out"
                      onClick={() => setShowModal(false)}
                    >
                      Close
                    </button>
                    {isChanged() && (
                      <button
                        type="button"
                        className="px-6
                            py-2.5
                            bg-blue-600
                            text-white
                            font-medium
                            text-xs
                            leading-tight
                            uppercase
                            rounded
                            shadow-md
                            hover:bg-blue-700 hover:shadow-lg
                            focus:bg-blue-700 focus:shadow-lg focus:outline-none focus:ring-0
                            active:bg-blue-800 active:shadow-lg
                            transition
                            duration-150
                            ease-in-out
                            ml-1"
                        onClick={saveChanges}
                      >
                        Save change
                      </button>
                    )}
                  </div>
                  {/* <div className="flex items-center justify-end p-6 border-t border-solid border-blueGray-200 rounded-b">
                                <button
                                    className="text-red-500 background-transparent font-bold uppercase px-6 py-2 text-sm outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150"
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                >
                                    Close
                                </button>
                                <button
                                    className="bg-blue-500 text-white active:bg-blue-600 font-bold uppercase text-sm px-6 py-3 rounded shadow hover:shadow-lg outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150"
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                >
                                    Save
                                </button>
                            </div> */}
                </div>
              </div>
            </div>
          </Transition.Child>
        </div>
      </Dialog>
    </Transition.Root>
  );
}

export default withAuthHoc(FacilityDialogModalComponent);
