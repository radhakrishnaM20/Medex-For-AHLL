import { NextRouter, useRouter } from "next/router";
import { useState } from "react";
import { Avatar, Badge, Button, message, Skeleton, Tag, Tooltip } from "antd";
import {
  PencilIcon,
  UserAddIcon,
  UserRemoveIcon,
} from "@heroicons/react/solid";
import { isValidPhoneNumber } from "libphonenumber-js";
import { UserOutlined } from "@ant-design/icons";

import InternationalIcon from "../../../public/images/international.svg";
import CrownIcon from "../../../public/images/crown.svg";
import MLCIcon from "../../../public/images/mlc.svg";

import SearchCommandPalette from "../../Home/SearchCommandPalette";
import { dobInEpochToAge } from "../../../utilities/commons";
import ordersService from "../../../services/orders.service";
import { MedexOrderType } from "../../../models/MedexOrder";
import { dateNew } from "../../Billing/ReUsableFunctions";
import skuservice from "../../../services/sku.service";
import { PREFERENCE_TYPES } from "../../../constants";
import { useAppSelector } from "../../../redux/hooks";
import utilService from "../../Utility/util_service";
import { RootState } from "../../../redux/store";
import DeactivateCustomer from "../DeactivateCustomer/DeactivateCustomer";

const CustomerCard = (props: any) => {
  const router: NextRouter = useRouter();
  const { loading, customerInfo, customerRights } = props;
  const preferenceInfo = useAppSelector(
    (state: RootState) => state.preferences
  );
  const loggedInUser = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  const [show, setShow] = useState<boolean>(false);
  const [familyTag, setFamilyTag] = useState<any>(null);
  const [searchField, setSearchField] = useState<any>(null);
  const [primaryUser, setPrimaryUser] = useState<any>(null);
  const [deactivateCustomer, setDeactivateCustomer] = useState<boolean>(false);

  console.log(customerRights);

  function isInvalid(value: any) {
    return (
      value === undefined ||
      value === null ||
      value === "undefined" ||
      value === "" ||
      value === " " ||
      value === "null." ||
      value === "undefined."
    );
  }

  async function displayuserDetails() {}

  const Placeorder = async (flowName: any) => {
    if (
      isInvalid(customerInfo.appUserInfo?.temporaryAddress?.address) ||
      isInvalid(customerInfo?.appUserInfo?.gender) ||
      isInvalid(customerInfo?.appUserInfo?.title) ||
      isInvalid(customerInfo?.appUserInfo?.mobileNumber)
    ) {
      message.error(
        `Enter Mandatory Fields in Patient Registration and Try Again.`,
        2
      );
      if (customerInfo?.appUserDisplayId) {
        router.push({
          pathname: `/Registrations/registrationDashboard`,
          query: {
            prismUHId: customerInfo?.appUserDisplayId,
            editStatus: true,
          },
        });
      }
      return;
    }
    let phoneNum: any = customerInfo?.appUserInfo?.mobileNumber;
    if (!phoneNum.startsWith("+") && /^\d+$/.test(phoneNum)) {
      phoneNum = `+91${phoneNum}`;
    }
    let isValid = isValidPhoneNumber(phoneNum);

    if (!isValid) {
      message.error(
        `Update Mobile Number in Patient Registration and Try Again.`,
        2
      );

      if (customerInfo?.appUserDisplayId) {
        router.push({
          pathname: `/Registrations/registrationDashboard`,
          query: {
            prismUHId: customerInfo?.appUserDisplayId,
            editStatus: true,
          },
        });
      }
      return;
    }

    let employerInfo: any = null;
    if (flowName === MedexOrderType.CORPORATE_AGREEMENT) {
      employerInfo = customerInfo?.employerInfo;
    }
    employerInfo =
      customerInfo?.employerInfo?.employerId !== null &&
      customerInfo?.employerInfo?.employerId !== undefined &&
      customerInfo?.employerInfo?.employerId !== ""
        ? customerInfo?.employerInfo
        : null;
    let selectedItemData: any;
    if (preferenceInfo?.length > 0) {
      const preferneces = preferenceInfo?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.USER_REGISTRATION_FEE
      );
      selectedItemData = await skuservice.getRegistrationFeeInfo(
        preferneces?.preferenceInfo?.skuDisplayId
      );
    }

    let billingObject = {
      patientId: customerInfo.appUserId,
      patientDetails: [
        {
          patientName: customerInfo?.appUserInfo?.fullName,
          mobileNo: customerInfo?.appUserInfo?.mobileNumber, //Mnumber,
          emailId: customerInfo?.appUserInfo?.email, //Emailid,
          dobInEpoch: customerInfo?.appUserInfo?.dobInEpoch, //Dob,
          gender: customerInfo?.appUserInfo?.gender, //Gender,
          address: customerInfo?.appUserInfo?.temporaryAddress?.address, //Address,
          medexUID: customerInfo?.medexUID, //medexUID,
          appUserId: customerInfo?.appUserId, //AppUserId,
          appUserDisplayId: customerInfo?.appUserDisplayId, //AppUserDisplayId,
          appUserInfo: customerInfo?.appUserInfo,
        },
      ],
      orderType: flowName,
      employerInfo: employerInfo,
      facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      registrationInfo: {
        registrationFee: customerInfo?.registrationInfo?.registrationFee,
        registrationFeeRequired: Number(
          customerInfo?.registrationInfo?.registrationFeeRequired
        ),
        registrationFeeStatus:
          customerInfo?.registrationInfo?.registrationFeeStatus,
      },
      departmentInfo: selectedItemData?.data?.sku?.departmentInfo,
      chargeHeadInfo: selectedItemData?.data?.sku?.chargeHeadInfo,
      skuGroup: selectedItemData?.data?.sku?.skuGroup,
      skuSubGroup: selectedItemData?.data?.sku?.skuSubGroup,
    };
    billingObject.patientDetails.map((details: any) => {
      if (
        customerInfo?.appUserInfo?.title === "Baby" &&
        (customerInfo?.appUserInfo?.firstName === "" ||
          customerInfo?.appUserInfo?.firstName === undefined)
      ) {
        details.patientName = `Baby of ${name}`;
      } else {
        details.patientName = utilService.getDisplayName(
          customerInfo?.appUserInfo?.title,
          "",
          customerInfo?.appUserInfo?.firstName,
          customerInfo?.appUserInfo?.middleName,
          customerInfo?.appUserInfo?.lastName,
          customerInfo?.appUserInfo?.babyOf
        );
      }
    });
    if (flowName === MedexOrderType.LEADS) {
      router.push({
        pathname: "/leads/createLead",
        query: { medexUID: customerInfo.medexUID },
      });
    } else {
      if (flowName === MedexOrderType.CORPORATE_AGREEMENT) {
        if (!employerInfo) {
          message.error(`Configure Employer Details to continue.`, 2);
          return;
        }
      }
      const visitdetails = await ordersService.PatientNewVisit(billingObject);
      if (flowName === MedexOrderType.DEPOSITS) {
        router.push({
          pathname: "/Deposits/createDeposit",
          query: { visitId: visitdetails.data.ahllVisitId },
        });
      }

      if (flowName === MedexOrderType.RETAIL) {
        //show alert without routing to billing page if chargehead info is not present
        router.push({
          pathname: "../billing/retailBill",
          query: { visitId: visitdetails.data.ahllVisitId },
        });
      }

      if (flowName === MedexOrderType.CORPORATE_AGREEMENT) {
        router.push({
          pathname: "../billing/corporatebill",
          query: { visitId: visitdetails.data.ahllVisitId },
        });
      }
    }
  };

  function SearchModalViewHandler() {
    setShow(true);
    setFamilyTag(true);
    let primaryFamily = {
      medexUID: customerInfo.medexUID,
      uhId: customerInfo.appUserDisplayId,
      fullName: utilService.getDisplayName(
        customerInfo?.appUserInfo?.title,
        "",
        customerInfo?.appUserInfo?.firstName,
        customerInfo?.appUserInfo?.middleName,
        customerInfo?.appUserInfo?.lastName,
        customerInfo?.appUserInfo?.babyOf
      ),
      mobileNumber: customerInfo?.appUserInfo?.mobileNumber,
      AppUserId: customerInfo?.appUserId,
    };
    setPrimaryUser(primaryFamily);
    setSearchField(!searchField);
  }

  return (
    <>
      <Badge.Ribbon
        text={
          customerInfo?.registrationInfo?.registrationFeeStatus ===
          "PENDING_PAYMENT"
            ? "Pending"
            : customerInfo?.deactivatedInfo
            ? "In Active"
            : "Active"
        }
        color={
          customerInfo?.registrationInfo?.registrationFeeStatus ===
          "PENDING_PAYMENT"
            ? "#f97316"
            : customerInfo?.deactivatedInfo
            ? "red"
            : "green"
        }
      >
        <div
          className={`header sticky top-0 rounded-md border-1 ${
            customerInfo?.registrationInfo?.registrationFeeStatus ===
            "PENDING_PAYMENT"
              ? "bg-orange-100 border-orange-100"
              : customerInfo?.deactivatedInfo
              ? "bg-red-100 border-red-500"
              : "bg-[#e2f5d8] border-[#e2f5d8]"
          }`}
        >
          <div className="flex shadow-md p-2 mt-2 items-center justify-between rounded-md">
            <div className="flex items-center gap-2">
              {loading ? (
                <Skeleton.Avatar size={"large"} active shape="circle" />
              ) : (
                <>
                  {customerInfo?.appUserInfo?.dp ? (
                    <Avatar
                      src={customerInfo?.appUserInfo?.dp}
                      className={`${
                        customerInfo?.registrationInfo
                          ?.registrationFeeStatus === "PENDING_PAYMENT"
                          ? "#f97316"
                          : customerInfo?.deactivatedInfo
                          ? "red"
                          : "bg-[#52c41a]"
                      }`}
                      size={64}
                    />
                  ) : (
                    <Avatar
                      size={64}
                      style={{
                        background:
                          customerInfo?.registrationInfo
                            ?.registrationFeeStatus === "PENDING_PAYMENT"
                            ? "#f97316"
                            : customerInfo?.deactivatedInfo
                            ? "red"
                            : "#52c41a",
                      }}
                      icon={<UserOutlined width={64} height={64} />}
                    />
                  )}
                </>
              )}
              <div className="flex flex-col gap-1">
                {loading ? (
                  <Skeleton.Input active size="small" />
                ) : (
                  <div className="text-base text-left">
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
                    className="font-semibold rounded-md flex items-center gap-2"
                    icon={<CrownIcon width={16} height={16} />}
                  >
                    VIP
                  </Tag>
                </div>
              )}
              {customerInfo?.appUserInfo?.identificationDetails
                ?.isCustomerDomestic && (
                <div className="self-start">
                  <Tag
                    color="blue"
                    className="font-semibold rounded-md flex items-center gap-2"
                  >
                    Domestic
                  </Tag>
                </div>
              )}
              {customerInfo?.appUserInfo?.identificationDetails
                ?.isCustomerMlc && (
                <div className="self-start">
                  <Tag
                    color="purple"
                    className="font-semibold rounded-md flex items-center gap-2"
                    icon={<MLCIcon fill={"#531dab"} width={16} height={16} />}
                  >
                    MLC
                  </Tag>
                </div>
              )}
            </div>
            {!customerInfo?.deactivatedInfo?.deactivatedAt && (
              <div className="flex gap-2 mt-2">
                {!customerInfo?.deactivatedInfo?.deactivatedAt && (
                  <Tooltip title="Edit Customer Info">
                    <Button
                      className="bg-white flex items-center justify-center border-blue-500 rounded-md text-white"
                      disabled={!customerRights?.config?.isEditPatientEnable}
                      icon={
                        <PencilIcon color="#3b82f6" width={24} height={24} />
                      }
                      onClick={() =>
                        router.push({
                          pathname: `/Registrations/registrationDashboard`,
                          query: {
                            prismUHId: customerInfo?.prismUHID,
                            editStatus: true,
                          },
                        })
                      }
                    ></Button>
                  </Tooltip>
                )}
                <Tooltip title="Add Family Member">
                  <Button
                    disabled={!customerRights?.config?.isAddFamilyMemberEnable}
                    onClick={() => SearchModalViewHandler()}
                    className="bg-white border-emerald-500 text-white flex items-center justify-center rounded-md"
                    icon={
                      <UserAddIcon width={24} color="#10b981" height={24} />
                    }
                  ></Button>
                </Tooltip>
                <Tooltip title="DeActivate Customer">
                  <Button
                    className="bg-white border-red-500 font-semibold text-white flex items-center justify-center rounded-md"
                    disabled={
                      !customerRights?.config?.isDeactivatePatientEnable
                    }
                    onClick={() => setDeactivateCustomer(true)}
                    icon={
                      <UserRemoveIcon width={24} color="#ef4444" height={24} />
                    }
                  ></Button>
                </Tooltip>
              </div>
            )}
          </div>
          {!customerInfo?.deactivatedInfo?.deactivatedAt && (
            <div className="px-2 mt-2 flex gap-2 float-right">
              {customerRights?.billing?.config?.isRetailBillingEnable && (
                <Button
                  onClick={() => Placeorder(MedexOrderType.RETAIL)}
                  className="bg-[#0A91B1] rounded-md border-[#0A91B1] text-white font-semibold"
                >
                  Retail
                </Button>
              )}
              {customerRights?.billing?.config?.isSponserBillingEnable &&
                customerInfo?.employerInfo?.employerId !== null &&
                customerInfo?.employerInfo?.employerId !== undefined &&
                customerInfo?.employerInfo?.employerId !== "" && (
                  <Button
                    onClick={() =>
                      Placeorder(MedexOrderType.CORPORATE_AGREEMENT)
                    }
                    className="bg-[#FBBF24] rounded-md border-[#FBBF24] text-white font-semibold"
                  >
                    Sponsored
                  </Button>
                )}
              {customerRights?.billing?.config?.isDepositsBillingEnable && (
                <Button
                  onClick={() => Placeorder(MedexOrderType.DEPOSITS)}
                  className="bg-teal-500 border-teal-500 rounded-md text-white font-semibold"
                >
                  Deposit
                </Button>
              )}
            </div>
          )}
        </div>
      </Badge.Ribbon>
      <DeactivateCustomer
        open={deactivateCustomer}
        setOpen={setDeactivateCustomer}
      />
      <SearchCommandPalette
        show={show}
        setShow={setShow}
        setSearchField={setSearchField}
        familyTag={familyTag}
        setFamilyTag={setFamilyTag}
        primaryUser={primaryUser}
        displayuserDetails={displayuserDetails}
      />
    </>
  );
};

export default CustomerCard;
