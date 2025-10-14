import { useRef, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import NProgress from "nprogress";
import { message, Modal, Select } from "antd";

import withAuthHoc from "../hoc/authHoc";
import { useAppSelector } from "../../redux/hooks";

import "antd/dist/antd.css";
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
    if (!isChanged()) return message.info(`No Change Detected.`, 2);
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
      // toast.success(`${type} updated successfully`);
      message.success(`${type} updated successfully.`, 2);
      setTimeout(() => {
        router.reload();
      }, 500);
      setShowModal(false);
      setTimeout(() => {
        router.reload();
      }, 1000);
    } catch (err) {
      NProgress.done();
      message.error(`Error while updating ${type}`, 2);
    }
  };

  return (
    <Modal
      open={showModal}
      title={modalTitle}
      forceRender={true}
      className=""
      onCancel={() => setShowModal(false)}
      onOk={() => saveChanges()}
      okButtonProps={{ className: "rounded-md bg-[#0081a0] border-[#0081a0]" }}
      cancelButtonProps={{ className: "rounded-md" }}
      okText="Save Changes"
    >
      <div className="flex flex-col gap-1">
        <label htmlFor="select" className="text-md font-semibold">
          {modalTitle.includes("Role") ? "Role" : "Facility"}
        </label>
        <Select
          className="rounded-md relative pt-1 mb-4 w-full text-left"
          showSearch
          id="select"
          optionFilterProp="children"
          onChange={(e: any) => setSelected(dropdownOptionsList[e - 1])}
          filterOption={(input, option: any) =>
            (option?.label.toLowerCase() ?? "").includes(input.toLowerCase())
          }
          filterSort={(optionA, optionB) =>
            (optionA?.label ?? "")
              .toLowerCase()
              .localeCompare((optionB?.label ?? "").toLowerCase())
          }
          placeholder={`Select ${type}`}
          options={dropdownOptionsList?.map((res: any, index: number) => {
            return {
              label: type === ModalTypes.FACILITY ? res.facilityName : res,
              value: index + 1,
            };
          })}
        />
      </div>
      <div className="border-1 rounded-md border-gray-200">
        <dl className="m-0">
          <div className="bg-gray-50 p-2 sm:grid sm:grid-cols-3 sm:gap-4 rounded-t-md items-center">
            <dt className="text-sm font-medium text-gray-500">Current Value</dt>
            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2 m-0">
              {getDefaultSelectedOptionText() ?? "-"}
            </dd>
          </div>
          <div className="bg-white p-2 sm:grid sm:grid-cols-3 sm:gap-4 items-center rounded-b-md">
            <dt className="text-sm font-medium text-gray-500">New Value</dt>
            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2 m-0">
              {isChanged() ? getSelectedOptionText() : "-"}
            </dd>
          </div>
        </dl>
      </div>
    </Modal>
  );
}

export default withAuthHoc(FacilityDialogModalComponent);
