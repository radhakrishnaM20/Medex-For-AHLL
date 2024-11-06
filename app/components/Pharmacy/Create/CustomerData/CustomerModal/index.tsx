import { useReducer, useState } from "react";
import { Button, Input, Modal } from "antd";
import { ChevronRightIcon, UserCircleIcon } from "@heroicons/react/outline";

import AddCustomer from "../AddCustomer";
import Empty from "../../../../../public/images/empty.svg";
import { useAppDispatch } from "../../../../../redux/hooks";
import { tagUserToOrder } from "../../../../../redux/slices/pharmacyorders";
import { AppDispatch } from "../../../../../redux/store";
import PharmacyUsersService from "../../../../../services/pharmacyUsers.service";

import "antd/dist/antd.css";

// types
type ModalProps = {
  isModalOpen: boolean;
  setIsModalOpen: any;
  messageApi: any;
};

// reducer Function
const reducerFn = (state: any, action: any) => {
  switch (action.type) {
    case "loader":
      return { ...state, isLoading: action.value };
    case "usersList":
      return { ...state, usersList: action.value };
    case "input":
      return { ...state, searchInput: action.value };
    default:
      return state;
  }
};

const CustomerModal = ({ isModalOpen, setIsModalOpen, messageApi }: ModalProps) => {
  // state variables
  const appDispatch: AppDispatch = useAppDispatch();
  // component variables
  const { Search } = Input;
  const [modalState, dispatch] = useReducer(reducerFn, { isLoading: false, usersList: [], searchInput: "" });
  const [showUserModal, setShowUserModal] = useState<boolean>(false);
  const [showMessage, setShowMessage] = useState<boolean>(false);

  async function SearchCustomer(e: any): Promise<void> {
    if (e.length === 10) {
      dispatch({ type: "loader", value: true });
      let result: any[] = await new PharmacyUsersService().searchUserByMobileNumber(e);
      if (result) {
        setShowMessage(result.length === 0);
        dispatch({ type: "loader", value: false });
        dispatch({ type: "usersList", value: result });
      }
    } else {
      dispatch({ type: "loader", value: false });
      dispatch({ type: "usersList", value: {} });
    }
  }

  const EmptyState = () => {

    if (showMessage) {
      return (
        <div className="mt-4 flex flex-col items-center gap-2 justify-center">
          <Empty />
          {"No Customer Found"}
          <Button
            onClick={() => setShowUserModal(true)}
            className="w-max bg-emerald-700 hover:bg-emerald-800 hover:border-emerald-800 focus:border-emerald-700 text-md text-white rounded-md shadow-md"
          >
            Create New Customer
          </Button>
        </div>
      );
    }

    return <></>
  };

  const UserInfo = () => {

    function addUserToOrder(): void {
      appDispatch(tagUserToOrder(modalState.usersList));
      dispatch({ type: "usersList", value: "" });
      dispatch({ type: "input", value: "" });
      setIsModalOpen(false);
    };

    return (
      <div onClick={() => addUserToOrder()} className="flex items-center mt-4 justify-between cursor-pointer hover:bg-green-100 p-2 rounded-md" title="Select Customer">
        <div className="flex items-center gap-2 font-semibold">
          <UserCircleIcon width={24} height={24} />
          {modalState.usersList.fullName}
        </div>
        <ChevronRightIcon width={20} height={20} />
      </div>
    );
  };

  return (
    <>
      <Modal
        footer=""
        title="Customers"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
      >
        <Search
          value={modalState.searchInput}
          allowClear
          onChange={(e: any) => {
            dispatch({ type: "input", value: e.target.value })
            if (e.target.value === "") {
              setShowMessage(false);
            }
          }
          }
          maxLength={10}
          onSearch={(e: any) => SearchCustomer(e)}
          placeholder="Search Customers by Mobile Number"
          loading={modalState.isLoading}
        />
        {Object.keys(modalState.usersList).length > 0 ? (
          <UserInfo />
        ) : (
          <EmptyState />
        )}
      </Modal>
      <AddCustomer
        phoneNumber={modalState.searchInput}
        dispatchFn={dispatch}
        setIsModalOpen={setIsModalOpen}
        showUserModal={showUserModal}
        setShowUserModal={setShowUserModal}
        messageApi={messageApi}
      />
    </>
  );
};

export default CustomerModal;
