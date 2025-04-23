import { useEffect, useReducer, useRef, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import { Button, Input, Modal } from "antd";

import AddCustomer from "../AddCustomer";
import { useAppDispatch, useAppSelector } from "../../../../../redux/hooks";
import { AppDispatch, RootState } from "../../../../../redux/store";
import PharmacyUsersService from "../../../../../services/pharmacyUsers.service";
import { tagUserToOrder } from "../../../../../redux/slices/pharmacyorders";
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
  const { Search } = Input;
  // state variables
  const appDispatch: AppDispatch = useAppDispatch();
  const { decodedTokenInfo } = useAppSelector((state: RootState) => state.loggedInUserInfo);
  // component variables
  const inputRef = useRef<any>(null);
  const [modalState, dispatch] = useReducer(reducerFn, {
    isLoading: false,
    usersList: [],
    searchInput: "",
  });
  const [showUserModal, setShowUserModal] = useState<boolean>(false);
  const [showMessage, setShowMessage] = useState<boolean>(false);
  const pharmacyUsersService = new PharmacyUsersService();

  async function SearchCustomer(e: any): Promise<void> {
    if (e.length >= 9) {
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
  };

  async function handleAsTempCustomer() {
    setShowUserModal(true);
    // let payload: any = {
    //   mobileNumber: modalState?.searchInput,
    //   firstName: modalState?.searchInput,
    //   lastName: "",
    //   salutation: "",
    //   gender: "",
    //   dateOfBirth: "",
    //   dobInEpoch: "",
    //   addressInfo: {},
    //   facilityInfo: { ...decodedTokenInfo.facility },
    // };
    // let result: any = await pharmacyUsersService.addNewUser(payload);
    // appDispatch(tagUserToOrder(result));
  };

  const EmptyState = () => {
    if (showMessage) {
      return (
        <div className="mt-4 flex flex-col items-center gap-2 justify-center">
          <img src="/icons/emptystate.svg" alt="Empty Icon" width={80} height={80} />
          {"No Customer Found"}
          { modalState.searchInput.length === 10 && <Button
            onClick={() => handleAsCustomer()}
            disabled={true}
            className="w-max bg-emerald-700 hover:bg-emerald-800 hover:border-emerald-800 focus:border-emerald-700 text-md text-white rounded-md shadow-md"
          >
            Add as a New Customer
          </Button>}
          { modalState.searchInput.length === 10 && <Button
            onClick={() => handleAsTempCustomer()}
            className="w-max bg-emerald-700 hover:bg-emerald-800 hover:border-emerald-800 focus:border-emerald-700 text-md text-white rounded-md shadow-md"
          >
            Add as a Pharmacy Customer
          </Button>}
        </div>
      );
    }

    return <></>;
  };

  // Auto-select text when modal opens
  useEffect(() => {
    if (isModalOpen && inputRef.current) {
      // Wait for the modal to render completely
      setTimeout(() => {
        inputRef.current.focus({ cursor: 'all' }); // or .select() for full selection
      }, 100);
    }
  }, [isModalOpen]);
  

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
          ref={inputRef}
          allowClear
          onChange={(e: any) => {
            dispatch({ type: "input", value: e.target.value });
            if (e.target.value === "") {
              setShowMessage(false);
            }
          }}
          onSearch={(e: any) => SearchCustomer(e)}
          placeholder="Search Customers by Mobile Number or Prism UHID"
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
