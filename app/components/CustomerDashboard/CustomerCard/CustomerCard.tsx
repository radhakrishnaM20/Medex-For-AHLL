import { useEffect } from "react";
import { NextRouter, useRouter } from "next/router";
import { Avatar, Badge, Button, Skeleton, Tag, Tooltip } from "antd";
import {
  PencilIcon,
  UserAddIcon,
  UserRemoveIcon,
} from "@heroicons/react/outline";

import { dobInEpochToAge } from "../../../utilities/commons";
import { dateNew } from "../../Billing/ReUsableFunctions";
import utilService from "../../Utility/util_service";
import CrownIcon from "../../../public/images/crown.svg";
import MLCIcon from "../../../public/images/mlc.svg";
import InternationalIcon from "../../../public/images/international.svg";

const CustomerCard = (props: any) => {
  const { loading, customerInfo, customerRights } = props;
  const router: NextRouter = useRouter();

  useEffect(() => {
    debugger;

    console.log(customerRights, customerInfo);
  }, [customerRights]);

  return (
    <Badge.Ribbon
      text={
        customerInfo?.registrationInfo?.registrationFeeStatus ===
        "PENDING_PAYMENT"
          ? "Pending"
          : "Active"
      }
      color={
        customerInfo?.registrationInfo?.registrationFeeStatus ===
        "PENDING_PAYMENT"
          ? "#f97316"
          : "green"
      }
    >
      <div className="header sticky top-0 rounded-md z-10">
        <div className="flex shadow-md p-2 mt-2 items-center justify-between">
          <div className="flex items-center gap-2">
            {loading ? (
              <Skeleton.Avatar size={"large"} active shape="circle" />
            ) : (
              <Avatar
                src={
                  customerInfo?.appUserInfo?.dp
                    ? customerInfo?.appUserInfo?.dp
                    : "../images/df.png"
                }
                size={64}
              />
            )}
            <div className="flex flex-col gap-1">
              {loading ? (
                <Skeleton.Input active size="small" />
              ) : (
                <div className="text-base">
                  {utilService.getDisplayName(
                    customerInfo?.appUserInfo?.title || "",
                    customerInfo?.appUserInfo?.fullName,
                    customerInfo?.appUserInfo?.firstName,
                    customerInfo?.appUserInfo?.middleName,
                    customerInfo?.appUserInfo?.lastName,
                    customerInfo?.appUserInfo?.babyOf
                  )}
                </div>
              )}
              {loading ? (
                <Skeleton.Input active size="small" />
              ) : (
                <div className="text-sm flex items-center gap-2 text-gray-700">
                  {customerInfo?.prismUHID}
                  {customerInfo?.appUserInfo?.identificationDetails
                    ?.isCustomerInternational && (
                    <div className="self-start">
                      <Tooltip title="International">
                        <Avatar
                          icon={
                            <InternationalIcon
                              fill={"#52c41a"}
                              width={20}
                              height={20}
                            />
                          }
                          shape="circle"
                          style={{ background: "transparent" }}
                        />
                      </Tooltip>
                    </div>
                  )}
                </div>
              )}
              {loading ? (
                <Skeleton.Input active size="small" />
              ) : (
                <div className="text-sm text-gray-700">
                  {dobInEpochToAge(
                    dateNew(customerInfo?.appUserInfo?.dobInEpoch)
                  )}{" "}
                  | {customerInfo?.appUserInfo?.gender}
                </div>
              )}
            </div>
            {customerInfo?.appUserInfo?.identificationDetails
              ?.isCustomerVip && (
              <div className="self-start">
                <Tag
                  color="gold"
                  className="font-semibold flex items-center gap-2"
                  icon={<CrownIcon width={16} height={16} />}
                >
                  VIP
                </Tag>
              </div>
            )}
            {customerInfo?.appUserInfo?.identificationDetails
              ?.isCustomerMlc && (
              <div className="self-start">
                <Tag
                  color="purple"
                  className="font-semibold flex items-center gap-2"
                  icon={<MLCIcon fill={"#531dab"} width={16} height={16} />}
                >
                  MLC
                </Tag>
              </div>
            )}
          </div>
          <div className="flex gap-2 mt-2">
            <Tooltip title="Edit Customer Info">
              <Button
                className="bg-[#FBBF24] border-[#FBBF24] text-white"
                icon={<PencilIcon width={16} height={16} />}
                onClick={() =>
                  router.push({
                    pathname: `/registrations/user`,
                    query: {
                      prismUHId: customerInfo?.prismUHID,
                      editStatus: true,
                    },
                  })
                }
              ></Button>
            </Tooltip>
            <Tooltip title="Add Family Member">
              <Button
                className="bg-[#0A91B1] border-[#0A91B1] text-white"
                icon={<UserAddIcon width={16} height={16} />}
              ></Button>
            </Tooltip>
            <Tooltip title="DeActivate Customer">
              <Button
                className="bg-red-500 border-red-500 font-semibold text-white"
                icon={<UserRemoveIcon width={18} height={18} />}
              ></Button>
            </Tooltip>
          </div>
        </div>
        <div className="p-2 mt-2 flex gap-2 float-right">
          { customerRights?.billing?.config?.isRetailBillingEnable && <Button className="">Retail</Button>}
          { customerRights?.billing?.config?.isSponserBillingEnable && <Button>Sponsored</Button>}
          { customerRights?.billing?.config?.isDepositsBillingEnable && <Button className="">Deposit</Button>}
        </div>
      </div>
    </Badge.Ribbon>
  );
};

export default CustomerCard;
