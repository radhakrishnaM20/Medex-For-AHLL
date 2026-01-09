import { Fragment, useRef, useState } from "react";
import { Listbox, Transition, Dialog } from "@headlessui/react";
import { CheckIcon, SelectorIcon } from "@heroicons/react/solid";
import withAuthHoc from "../hoc/authHoc";
import { toast } from "react-toastify";
import NProgress from "nprogress";
import { useAppSelector } from "../../redux/hooks";
import { NextRouter, useRouter } from "next/router";
import { Select } from "antd";
import "antd/dist/antd.css";
import careConsoleService from "../../services/care-console.service";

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
  const router: NextRouter = useRouter();
  const optionsList: any[] =
    dropdownOptionsList?.length > 0 ? dropdownOptionsList : [];
  const [selected, setSelected] = useState(defaultSelectedOption);
  const cancelButtonRef = useRef(null);
  const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);

  const onClose = () => {
    // console.log("dialog modal closed");
  };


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

  const ccRoles: any = ['doctor', 'nurse'];

  const saveChanges = async () => {
    // console.log(defaultSelectedOption,selected);
    if (!isChanged()) return toast.info("No change detected");
    // console.log('getting new exchange token')
    // Update exchange token with selected facility/role
    try {
      NProgress.start();
      switch (type) {
        case ModalTypes.FACILITY:
          if (ccRoles.includes(loggedInUser?.decodedTokenInfo?.role)) {
            await careConsoleService.updateFacilityMapping({
              userId: loggedInUser?.decodedTokenInfo?.sub,
              previousFacilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
              newFacilityId: selected?.facilityId,
              effectiveDate: new Date().toISOString(),
              reason: 'User Relocation',
              transferredBy: loggedInUser?.decodedTokenInfo?.sub,
              retainAccess: false,
              notes: '...'
            });
          }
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
      setTimeout(() => {
        router.reload();
      } , 500);
      setShowModal(false);
      setTimeout(() => {
        router.reload();
      }, 1000);
    } catch (err) {
      NProgress.done();
      const message = `Error updating ${type}`;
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
                  <div className="flex items-start justify-between px-4 py-3 border-b bg-surface border-solid border-blueGray-200 rounded-t">
                    <h5 className="text-xl font-medium leading-normal text-gray-800 m-0">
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
                  <div className="relative p-4 flex-auto">
                    {/* dropdown */}
                    <Select className='rounded-md relative pt-1 mb-4 w-full text-left' showSearch
                      optionFilterProp="children"
                      onChange={(e: any) =>setSelected(dropdownOptionsList[e -1])}
                      filterOption={(input, option: any) => (option?.label.toLowerCase() ?? '').includes(input.toLowerCase())}
                      filterSort={(optionA, optionB) =>
                        (optionA?.label ?? '').toLowerCase().localeCompare((optionB?.label ?? '').toLowerCase())
                      } placeholder={`Select ${type}`} options={dropdownOptionsList?.map((res: any, index: number) => {
                        return { label: type === ModalTypes.FACILITY ? res.facilityName : res, value: index + 1 }
                      })} />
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
                  <div className="modal-footer flex flex-shrink-0 flex-wrap items-center justify-end px-4 py-2 border-t border-gray-200 rounded-b-md">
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
