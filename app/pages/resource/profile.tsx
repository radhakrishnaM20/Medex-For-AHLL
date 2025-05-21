import type { NextPage } from "next";
import { useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import FacilityDialogModal from "../../components/dailogModals/facilityDialogModal";
import ChangePasswordDialogModalComponent from "../../components/dailogModals/changePassword";
import { Card, Descriptions } from "antd";
import { getDetailedAgeFromEpoch } from "../../utilities/commons";

const UserProfile: NextPage = () => {
  let loggedInUser: any = useAppSelector((state) => state?.loggedInUserInfo);

  const [showFacilityModal, setShowFacilityModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  // console.log({ loggedInUserInProfile: loggedInUser });
  // let sortedFacilityName = loggedInUser?.facilities?.sort((a:any, b:any) => a.decodedTokenInfo?.facility?.facilityName?.localeCompare(b.decodedTokenInfo?.facility?.facilityName));
  // let sortedFacilityName = loggedInUser?.facilities.sort((a:any, b:any) => a.facilityName.localeCompare(b.facilityName));

  function sortFacilitiesByName(facilitiesArray: any) {
    if (facilitiesArray) {
      // Create a copy of the array to avoid modifying the original array
      const arrayCopy = [...facilitiesArray];
  
      return arrayCopy.sort((a, b) => {
        const nameA = a?.facilityName?.toUpperCase();
        const nameB = b?.facilityName?.toUpperCase();
  
        if (nameA < nameB) {
          return -1;
        }
        if (nameA > nameB) {
          return 1;
        }
        return 0;
      });
    }
  }
  console.log(loggedInUser);
  const sortedFacilities = sortFacilitiesByName(loggedInUser?.facilities);

  function sortByRole(roles: any) {
    if (roles) {
      // Create a copy of the array to avoid modifying the original array
      const sortedRoles = [...roles];
  
      // Sort the array based on the 'roles' property
      sortedRoles?.sort((roleA, roleB) => {
        // Extract the roles from the objects
        const nameA = roleA?.toLowerCase();
        const nameB = roleB?.toLowerCase();
  
        // Compare the roles
        if (nameA < nameB) {
          return -1;
        }
        if (nameA > nameB) {
          return 1;
        }
        return 0;
      });
  
      return sortedRoles;
    }
  }

  const sortedRole = sortByRole(loggedInUser?.roles);

  // console.log("sortedRolesortedRolesortedRole", sortedRole, loggedInUser)
  return (
    <div className="bg-white overflow-hidden grid gap-2">
      <div className="text-lg font-semibold px-2 py-4 bg-[#B8CFB5] shadow-md">
        Profile Information
      </div>
      <div className="flex w-full">
        {/* Left Column - Cards (70%) */}
        <div className="w-[75%] flex flex-col gap-4 px-2 py-1">
          <Card className="rounded-md shadow-md w-full" title="Personal Info">
            <Descriptions>
              <Descriptions.Item label="Name">{`${loggedInUser?.firstName?.trim()} ${loggedInUser?.lastName?.trim()}`}</Descriptions.Item>
              <Descriptions.Item label="Gender">{`${loggedInUser?.gender
                ?.charAt(0)
                .toUpperCase()}${loggedInUser?.gender?.slice(
                1
              )}`}</Descriptions.Item>
              <Descriptions.Item label="Age">{`${
                loggedInUser?.ageInEpoch
                  ? getDetailedAgeFromEpoch(loggedInUser?.ageInEpoch)
                  : "--"
              }`}</Descriptions.Item>
              <Descriptions.Item label="Email">
                {loggedInUser?.email || "--"}
              </Descriptions.Item>
              <Descriptions.Item label="Phone Number">
                {loggedInUser?.phoneNumber || "--"}
              </Descriptions.Item>
              <Descriptions.Item label="Qualification">
                {loggedInUser?.qualification || "--"}
              </Descriptions.Item>
              <Descriptions.Item label="Address">
                {loggedInUser?.address?.address
                  ? `${
                      loggedInUser?.address?.location
                        ? `${loggedInUser?.address?.location}, `
                        : ""
                    }${loggedInUser?.address?.address}, ${
                      loggedInUser?.address?.district
                    }, ${loggedInUser?.address?.state}, ${
                      loggedInUser?.address?.country
                    } - ${loggedInUser?.address?.pincode}`
                  : "--"}
              </Descriptions.Item>
            </Descriptions>
          </Card>

          <Card
            className="rounded-md shadow-md w-full"
            id="customizeProfile"
            title="Customize Profile"
          >
            <div>
              <div className="bg-gray-50 px-4 py-3 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">Role</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                  <div className="flex items-center justify-between capitalize">
                    {loggedInUser?.decodedTokenInfo?.role || "--"}
                    <button
                      className="font-medium text-green-600 hover:text-green-500"
                      onClick={() => setShowRoleModal(true)}
                    >
                      Change Role
                    </button>
                  </div>
                </dd>
              </div>
              <div className="bg-white-50 px-4 py-3 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">Facility</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                  <div className="flex items-center justify-between">
                    {loggedInUser?.decodedTokenInfo?.facility?.facilityName ||
                      "--"}
                    <button
                      className="font-medium text-green-600 hover:text-green-500"
                      onClick={() => setShowFacilityModal(true)}
                    >
                      Change Facility
                    </button>
                  </div>
                </dd>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">Password</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                  <div className="flex items-center justify-between">
                    &nbsp;
                    <button
                      className="font-medium text-green-600 hover:text-green-500"
                      onClick={() => setShowPasswordModal(true)}
                    >
                      Change Password
                    </button>
                  </div>
                </dd>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column - Image (30%) */}
        <div className="w-[25%] flex justify-center items-center p-4">
          <img
            src="/icons/undraw_profile-details_6fky.svg"
            alt="Profile Icon"
            width={200}
            height={500}
            className="object-contain"
          />
        </div>
      </div>
      {showFacilityModal && (
        <FacilityDialogModal
          showModal={showFacilityModal}
          setShowModal={setShowFacilityModal}
          modalTitle="Change Facility"
          dropdownOptionsList={sortedFacilities ?? []}
          defaultSelectedOption={loggedInUser?.decodedTokenInfo?.facility}
          type="facility"
        />
      )}

      {showRoleModal && (
        <FacilityDialogModal
          showModal={showRoleModal}
          setShowModal={setShowRoleModal}
          modalTitle="Change Role"
          dropdownOptionsList={sortedRole ?? []}
          defaultSelectedOption={loggedInUser?.decodedTokenInfo?.role}
          type="role"
        />
      )}
      {showPasswordModal && (
        <ChangePasswordDialogModalComponent
          showModal={showPasswordModal}
          setShowModal={setShowPasswordModal}
        />
      )}
    </div>
  );
};

export default UserProfile;
