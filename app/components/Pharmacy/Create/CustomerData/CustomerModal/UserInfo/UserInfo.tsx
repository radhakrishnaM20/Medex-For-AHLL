import { Avatar, Button, List } from "antd";
import { ChevronRightIcon } from "@heroicons/react/outline";
import { UserCircleIcon } from "@heroicons/react/solid";

import {
  addAgreementsList,
  tagUserToOrder,
} from "../../../../../../redux/slices/pharmacyorders";
import sponsorsService from "../../../../../../services/sponsors.service";
import { calculateAgeByDOB, capitalize, getDetailedAgeFromEpoch } from "../../../../../../utilities/commons";

import "antd/dist/antd.css";

const UserInfo = (props: any) => {
  const { usersList, setIsModalOpen, dispatch, appDispatch } = props;

  async function addUserToOrder(user: any): Promise<void> {
    if (user && (user?.employerInfo && user?.employerInfo?.employerId && user?.employerInfo?.employerId?.length > 0)) {
      let agreementsInfo: any = await sponsorsService.getAgreementBySponsorId(
        user?.employerInfo?.employerId
      );
      appDispatch(addAgreementsList(agreementsInfo?.data?.agreements));
    }
    appDispatch(tagUserToOrder(user));
    dispatch({ type: "usersList", value: "" });
    dispatch({ type: "input", value: "" });
    setIsModalOpen(false);
  }

  return (
    <List
      bordered
      rowKey={(item: any) => item?.appUserId}
      className="overflow-auto mt-4 border-gray-100 rounded-md shadow-md"
      style={{ height: "400px" }}
      dataSource={usersList}
      renderItem={(user: any) => (
        <List.Item
          onClick={() => addUserToOrder(user)}
          className="cursor-pointer hover:bg-teal-200"
        >
          <List.Item.Meta
            avatar={
              <Avatar
                className="mt-2 bg-white"
                icon={<UserCircleIcon color="#000" width={32} height={32} />}
                size={32}
              />
            }
            title={
              <div>
                {user?.appUserInfo?.fullName}{" "}
                {user?.userType === "pharmacy" && "| Pharmacy Customer"}
              </div>
            }
            description={`${capitalize(user?.appUserInfo?.gender) || "--"} | ${user?.appUserInfo?.dobInEpoch ? calculateAgeByDOB(user?.appUserInfo?.dobInEpoch) : "--"}`}
          />
          <Button
            type="text"
            className="flex items-center justify-center"
            icon={<ChevronRightIcon width={20} height={20} />}
          />
        </List.Item>
      )}
    />
  );
};

export default UserInfo;
