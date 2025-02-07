import { useReducer, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import { Button, Input, Modal } from "antd";

import AddCustomer from "../AddCustomer";
import Empty from "../../../../../public/icons/empty.svg";
import { useAppDispatch } from "../../../../../redux/hooks";
import { AppDispatch } from "../../../../../redux/store";
import PharmacyUsersService from "../../../../../services/pharmacyUsers.service";
import UserInfo from "./UserInfo/UserInfo";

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

const CustomerModal = ({
  isModalOpen,
  setIsModalOpen,
  messageApi,
}: ModalProps) => {
  const router: NextRouter = useRouter();
  // state variables
  const appDispatch: AppDispatch = useAppDispatch();
  // component variables
  const { Search } = Input;
  const [modalState, dispatch] = useReducer(reducerFn, {
    isLoading: false,
    usersList: [],
    searchInput: "",
  });
  const [showUserModal, setShowUserModal] = useState<boolean>(false);
  const [showMessage, setShowMessage] = useState<boolean>(false);

  async function SearchCustomer(e: any): Promise<void> {
    if (e.length === 10) {
      dispatch({ type: "loader", value: true });
      let result: any[] =
        await new PharmacyUsersService().searchUserByMobileNumber(e);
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

  function handleAsCustomer() {
    router.push(`/Registrations/registrationDashboard?userPhoneNumber=${modalState?.searchInput}`)
  }

  const EmptyState = () => {
    if (showMessage) {
      return (
        <div className="mt-4 flex flex-col items-center gap-2 justify-center">
          <img src="/icons/emptystate.svg" alt="Empty Icon" width={80} height={80} />
          {"No Customer Found"}
          <Button
            onClick={() => handleAsCustomer()}
            className="w-max bg-emerald-700 hover:bg-emerald-800 hover:border-emerald-800 focus:border-emerald-700 text-md text-white rounded-md shadow-md"
          >
            Add as a Customer
          </Button>
        </div>
      );
    }

    return <></>;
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
            dispatch({ type: "input", value: e.target.value });
            if (e.target.value === "") {
              setShowMessage(false);
            }
          }}
          maxLength={10}
          onSearch={(e: any) => SearchCustomer(e)}
          placeholder="Search Customers by Mobile Number"
          loading={modalState.isLoading}
        />
        {Object.keys(modalState.usersList).length > 0 ? (
          <>
          <UserInfo usersList={modalState.usersList} setIsModalOpen={setIsModalOpen} dispatch={dispatch} appDispatch={appDispatch} />
          <div className="flex justify-center">
          <Button
            onClick={() => handleAsCustomer()}
            className="mt-4 w-max bg-emerald-700 hover:bg-emerald-800 hover:border-emerald-800 focus:border-emerald-700 text-md text-white rounded-md shadow-md"
          >
            Add as a New Customer
          </Button>
          </div>
          </>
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
