import type { NextPage } from "next";
import { useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import FacilityDialogModal from "../../components/dailogModals/facilityDialogModal";
import ChangePasswordDialogModalComponent from "../../components/dailogModals/changePassword";

const UserProfile: NextPage = () => {
  const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);

  const [showFacilityModal, setShowFacilityModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  
  // console.log({ loggedInUserInProfile: loggedInUser });

  return (
    <div className="bg-white shadow overflow-hidden sm:rounded-lg">
      <div className="px-4 py-5 sm:px-6">
        <h3 className="text-lg leading-6 font-medium text-gray-900">
          User Profile
        </h3>
        <div className="flex items-center justify-between">
          <p className="mt-1 max-w-2xl text-sm text-gray-500">
            Personal details and other info.
          </p>
          {/* {loggedInUser?.decodedTokenInfo?.role ?? "-"} */}
          <button
            className="font-medium text-sm text-indigo-600 hover:text-indigo-500"
            onClick={() => setShowPasswordModal(true)}
          >
            Change Password
          </button>
        </div>
      </div>
      <div className="border-t border-gray-200">
        <dl>
          <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
            <dt className="text-sm font-medium text-gray-500">Full name</dt>
            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{`${loggedInUser?.firstName?.trim()} ${loggedInUser?.lastName?.trim()}`}</dd>
          </div>
          <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
            <dt className="text-sm font-medium text-gray-500">Gender</dt>
            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{`${loggedInUser?.gender
              ?.charAt(0)
              .toUpperCase()}${loggedInUser?.gender?.slice(1)}`}</dd>
          </div>
          <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
            <dt className="text-sm font-medium text-gray-500">Qualification</dt>
            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
              {loggedInUser?.qualification ?? "-"}
            </dd>
          </div>
          <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
            <dt className="text-sm font-medium text-gray-500">Email address</dt>
            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
              {loggedInUser?.email ?? "-"}
            </dd>
          </div>
          <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
            <dt className="text-sm font-medium text-gray-500">Phone Number</dt>
            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
              {loggedInUser?.phoneNumber ?? "-"}
            </dd>
          </div>
          <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
            <dt className="text-sm font-medium text-gray-500">Role</dt>
            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
              <div className="flex items-center justify-between">
                {loggedInUser?.decodedTokenInfo?.role ?? "-"}
                <button
                  className="font-medium text-indigo-600 hover:text-indigo-500"
                  onClick={() => setShowRoleModal(true)}
                >
                  Change Role
                </button>
              </div>
            </dd>
          </div>
          <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
            <dt className="text-sm font-medium text-gray-500">Facility</dt>
            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
              <div className="flex items-center justify-between">
                {loggedInUser?.decodedTokenInfo?.facility?.facilityName ?? "-"}
                <button
                  className="font-medium text-indigo-600 hover:text-indigo-500"
                  onClick={() => setShowFacilityModal(true)}
                >
                  Change Facility
                </button>
              </div>
            </dd>
          </div>
          
          {showFacilityModal && <FacilityDialogModal 
                showModal={showFacilityModal}
                setShowModal={setShowFacilityModal}
                modalTitle="Change Facility"
                dropdownOptionsList={loggedInUser?.facilities.length > 0 ? [...loggedInUser?.facilities,{
                  "facilityId": "medex_facility|c1963db5-d48a-4206-9b0c-3b584198edc3",
                  "facilityName": "Play2 AHLL",
                  "facilityType": "ahll"
                }] : []}
                defaultSelectedOption={loggedInUser?.decodedTokenInfo?.facility}
                type="facility"
            />
          }
          
          {showRoleModal && <FacilityDialogModal
              showModal={showRoleModal}
              setShowModal={setShowRoleModal}
              modalTitle="Change Role"
              dropdownOptionsList={["role1","role2"]}
              defaultSelectedOption={loggedInUser?.decodedTokenInfo?.role ?? 'role1'}
              type="role"
            />
          }
          {showPasswordModal && <ChangePasswordDialogModalComponent
            showModal={showPasswordModal}
            setShowModal={setShowPasswordModal}
          />}
        </dl>
      </div>
    </div>
  );
};

export default UserProfile;
