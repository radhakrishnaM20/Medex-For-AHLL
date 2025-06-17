import { Fragment, useRef, useState } from "react";
import { Listbox, Transition, Dialog } from "@headlessui/react";
import { CheckIcon, SelectorIcon } from "@heroicons/react/solid";
import withAuthHoc from "../hoc/authHoc";
import { toast } from "react-toastify";
import NProgress from "nprogress";
import { useAppSelector } from "../../redux/hooks";
import { NextRouter, useRouter } from "next/router";
import { Modal, Select } from "antd";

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
    <Modal title={modalTitle} open={showModal} onOk={() => saveChanges()} onCancel={() => setShowModal(false)}>
      <div className="flex-auto border-gray-200 border rounded-md p-4">
        {/* dropdown */}
        <Select className='rounded-md mb-4 w-full text-left' popupClassName="h-max" showSearch
          optionFilterProp="children"
          onChange={(e: any) =>setSelected(dropdownOptionsList[e -1])}
          filterOption={(input, option: any) => (option?.label.toLowerCase() ?? '').includes(input.toLowerCase())}
          filterSort={(optionA, optionB) =>
            (optionA?.label ?? '').toLowerCase().localeCompare((optionB?.label ?? '').toLowerCase())
          } placeholder={`Select ${type}`} options={dropdownOptionsList?.map((res: any, index: number) => {
            return { label: type === ModalTypes.FACILITY ? res.facilityName : res, value: index + 1 }
          })} />
        <br />
        <div className="border border-gray-200 rounded-md">
          <dl>
            <div className="bg-gray-50 border-b px-1 py-2 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-semibold text-gray-500">
                Current
              </dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {getDefaultSelectedOptionText() ?? "-"}
              </dd>
            </div>
            <div className="bg-white px-1 py-2 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-semibold text-gray-500">
                Change
              </dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {isChanged() ? getSelectedOptionText() : "-"}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </Modal>
  
  );
}

export default withAuthHoc(FacilityDialogModalComponent);
