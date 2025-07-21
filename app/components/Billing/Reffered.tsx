//@ts-nocheck
import React, { useState, useEffect } from "react";
import { NextRouter, useRouter } from "next/router";
import { Button, Input, Select } from "antd";
import { CheckIcon, SelectorIcon } from "@heroicons/react/solid";
import { filter, retry, Subject } from "rxjs";

import {
  DepositStatus,
  MedexOrderStatus,
  MedexOrderType,
} from "../../models/MedexOrder";
import referralService from "../../services/referrals.service";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import ordersService from "../../services/orders.service";
import { RootState } from "../../redux/store";
import configService from "../../config";
import ReferralDoctorPopUp from "../Pharmacy/Create/ReferralDoctor";
import DebounceSelect from "../../common/DebounceSelect/DebounceSelect";
import Loader from "./Loader";
import depositservice from "../../services/deposit.service";

import "antd/dist/antd.css";

function Reffered({ ApiData, setApiSchemaData, disabled, parentType }: any) {
  const { Option } = Select;
  const router: NextRouter = useRouter();
  const [searchedValue, setSearchedValue] = useState<string>(null);
  const [data, setData] = useState<any[]>([]);
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  const { decodedTokenInfo } = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  const userPreferences = useAppSelector(
    (state: RootState) => state.preferences
  );
  const [referralValue, setReferralValue] = useState<any>(null);
  const [openRefDocPop, setOpenRefDocPop] = useState<boolean>(false);
  const [changeReferralDoctor, setChangeReferralDoctor] =
    useState<boolean>(false);
  const [addReferralDoctor, setAddReferralDoctor] = useState<boolean>(false);
  const [referralCopyInfo, setReferralCopyInfo] = useState<any>(
    ApiData?.referralInfo
  );
  const [showSubmitBtn, setShowSubmitBtn] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences, ApiData]);

  useEffect(() => {
    if (ApiData?.referralInfo?.referralType) {
      (async () => {
        let referrals = {
          referralId: null,
          referralName: null,
        };
        let referralData: any = [];
        if (
          ApiData?.referralInfo?.referralType?.toLowerCase() ===
            "referral doctor" ||
          ApiData?.referralInfo?.referralType?.toLowerCase() === "doctor" ||
          ApiData?.referralInfo?.referralType?.toLowerCase() === "hospitals"
        ) {
          let list: any = await referralService.listReferrals(
            ApiData?.referralInfo?.referralName
          );
          let datavals: any = list?.data?.referrals;
          let referredVal: any = datavals.find(
            (item: any) => item.referralId === ApiData?.referralInfo?.referralId
          );
          setReferralValue({
            label: referredVal?.referralName,
            value: referredVal?.referralId,
          });
          setData(list?.data?.referrals);
        } else if (
          ApiData?.referralInfo?.referralType?.toLowerCase() ===
            "internal doctor" ||
          ApiData?.referralInfo?.referralType?.toLowerCase() === "internal"
        ) {
          const list: any = await referralService.listDoctors(
            ApiData?.referralInfo?.referralName
          );
          let datavals: any = list?.data?.data;
          let referredVal: any = datavals.find(
            (item: any) => item.resourceId === ApiData?.referralInfo?.referralId
          );
          setReferralValue({
            label: referredVal?.user_metadata.fullName,
            value: referredVal?.resourceId,
          });
          setData(list?.data?.data);
        } else if (
          ApiData?.referralInfo?.referralType?.toLowerCase() === "facility"
        ) {
          const getRefferalsData: any = await referralService.listFacilities();
          getRefferalsData?.data?.facilities?.map((objRef: any) => {
            referrals.referralId = objRef?.facilityId;
            referrals.referralName = objRef?.facilityName;
            referralData.push({ ...referrals });
          });
          setData(referralData);
        }
      })();
    }
  }, [ApiData?.referralInfo?.referralName]);

  const getAhllAppScopes = async () => {
    if (userPreferences?.length > 0) {
      let preferneces = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.REFERENCE_TYPES
      );
      let oneHubPerefernce = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      let adminPrefernce = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ADMIN_USER_RIGHTS
      );
      let checkReferralDoctor =
        oneHubPerefernce?.preferenceInfo?.billing?.billingPage?.config
          ?.isReferralDoctorChangeEnable;
      let checkAdminReferralDoctor =
        adminPrefernce?.preferenceInfo?.referrals?.actions
          ?.isReferralAddButtonEnable;
      let flagCheck =
        parentType === "orders"
          ? ApiData?.status === MedexOrderStatus.CLOSED ||
            ApiData?.status === MedexOrderStatus.SELFCREDIT
          : ApiData?.depositStatus === DepositStatus.DEPOSITED ||
            ApiData?.depositStatus === DepositStatus.PARTIALLY_CONVERTED ||
            ApiData?.depositStatus === DepositStatus.CONVERTED;
      setChangeReferralDoctor(checkReferralDoctor && flagCheck);
      setAddReferralDoctor(checkAdminReferralDoctor);
      setReferralCopyInfo(ApiData?.referralInfo);
      setOneHubUserPreferences(preferneces?.preferenceInfo.referenceTypes);
    }
  };

  const othersResulthandler = (context: any) => {
    const inputValue = context?.target?.value;
    var regex = /^[a-zA-Z. ]*$/;
    let isValid = regex.test(inputValue);
    if (isValid) {
      if (!inputValue) {
        setSearchedValue(ApiData?.referralInfo?.referralName);
      } else {
        setSearchedValue(inputValue);
      }
      ApiData.referralInfo.referralName = inputValue;
      if (changeReferralDoctor) {
        setReferralCopyInfo((prevVal: any) => ({
          ...prevVal,
          referralName: inputValue,
          referralId: "",
          referralType: "Others",
          referralTypeId: "Others",
        }));
      }
    }
  };

  async function updateReferralInfo() {
    if (parentType === "orders") {
      let result: any = null;
      if (
        referralCopyInfo?.referralType !== "Self" &&
        referralCopyInfo?.referralType !== "Others" &&
        referralCopyInfo?.referralName &&
        referralCopyInfo?.referralName.length > 0
      ) {
        result = await ordersService.updateReferralInfo(
          ApiData.orderId,
          referralCopyInfo
        );
      } else if (
        referralCopyInfo?.referralType === "Others" &&
        referralCopyInfo?.referralName &&
        referralCopyInfo?.referralName.length > 0
      ) {
        result = await ordersService.updateReferralInfo(
          ApiData.orderId,
          referralCopyInfo
        );
      } else if (referralCopyInfo?.referralType === "Self") {
        result = await ordersService.updateReferralInfo(
          ApiData.orderId,
          referralCopyInfo
        );
      }
      if (result) {
        router.reload();
      }
    } else {
      let result: any = null;
      if (
        referralCopyInfo?.referralType !== "Self" &&
        referralCopyInfo?.referralType !== "Others" &&
        referralCopyInfo?.referralName &&
        referralCopyInfo?.referralName.length > 0
      ) {
        result = await depositservice.updateReferralInfo(
          ApiData.depositId,
          referralCopyInfo
        );
      } else if (
        referralCopyInfo?.referralType === "Others" &&
        referralCopyInfo?.referralName &&
        referralCopyInfo?.referralName.length > 0
      ) {
        result = await depositservice.updateReferralInfo(
          ApiData.depositId,
          referralCopyInfo
        );
      } else if (referralCopyInfo?.referralType === "Self") {
        result = await depositservice.updateReferralInfo(
          ApiData.depositId,
          referralCopyInfo
        );
      }
      if (result) {
        router.reload();
      }
    }
  }

  async function handleReferralChange(val: any): Promise<any[]> {
    if (val && val.length >= 3) {
      if (
        ApiData?.referralInfo?.referralType?.toLowerCase() ===
          "internal doctor" ||
        ApiData?.referralInfo?.referralType?.toLowerCase() === "internal"
      ) {
        let result: any = await referralService.listDoctors(val);
        setData(result?.data?.data || []);
        let referrals: any = result?.data?.data || [];
        if (referrals.length > 0) {
          referrals = referrals.map((item: any) => {
            return {
              label: item.user_metadata.fullName,
              value: item.resourceId,
            };
          });
        }
        return [...referrals];
      } else {
        let result: any = await referralService.listReferrals(val);
        // debugger;
        setData(result?.data?.referrals || []);
        let referrals: any = result?.data?.referrals || [];
        if (referrals.length > 0) {
          referrals = referrals.map((item: any) => {
            return { label: item.referralName, value: item.referralId };
          });
        }
        return [...referrals];
      }
    } else {
      return [];
    }
  }

  function onSelectReferral(val: string) {
    // debugger;
    if (
      ApiData?.referralInfo?.referralType?.toLowerCase() ===
        "internal doctor" ||
      ApiData?.referralInfo?.referralType?.toLowerCase() === "internal"
    ) {
      let referralDoc: any = {};
      if (val) {
        referralDoc = data.find((item: any) => item.resourceId === val.value);
      }
      let referralInfo = {
        referralId: referralDoc?.resourceId || "",
        referralDisplayId: referralDoc?.resourceDisplayId || "",
        referralName: referralDoc?.user_metadata.fullName || "",
        clientId: referralDoc?.clientId || "",
        contactInfo: {
          email: referralDoc?.email || "",
          phoneNumber: referralDoc?.phoneNumber || "",
          address: referralDoc?.address || "",
        },
      };
      ApiData = {
        ...ApiData,
        referralInfo: { ...ApiData.referralInfo, ...referralInfo },
      };
      setApiSchemaData(ApiData);
      if (changeReferralDoctor) {
        setShowSubmitBtn(true);
        setReferralCopyInfo({ ...ApiData.referralInfo, ...referralInfo });
      }
    } else {
      let referralDoc: any = {};
      if (val) {
        referralDoc = data.find((item: any) => item.referralId === val.value);
      }
      let referralInfo = {
        referralId: referralDoc?.referralId || "",
        referralDisplayId: referralDoc?.referralDisplayId || "",
        referralName: referralDoc?.referralName || "",
        clientId: referralDoc?.clientId || "",
        contactInfo: {
          email: referralDoc?.email || "",
          phoneNumber: referralDoc?.phoneNumber || "",
          address: referralDoc?.address || "",
        },
      };
      ApiData = {
        ...ApiData,
        referralInfo: { ...ApiData.referralInfo, ...referralInfo },
      };
      setApiSchemaData(ApiData);
      if (changeReferralDoctor) {
        setShowSubmitBtn(true);
        setReferralCopyInfo({ ...ApiData.referralInfo, ...referralInfo });
      }
    }
    setReferralValue(val);
  }

  function getRefferdBy(e) {
    if (e === "Self") {
      ApiData.referralInfo.referralName = "Self";
      if (changeReferralDoctor) {
        setReferralCopyInfo((prevVal: any) => ({
          ...prevVal,
          referralId: "",
          referralName: "Self",
          referralType: "Self",
          referralTypeId: "Self",
        }));
      }
    }

    const updatedReferralInfo = {
      ...ApiData.referralInfo,
      referralTypeId: e,
      referralType: e,
    };
    const updatedApiData = {
      ...ApiData,
      referralInfo: updatedReferralInfo,
    };
    setReferralValue(null);
    setApiSchemaData(updatedApiData);
    if (changeReferralDoctor) {
      if (referralCopyInfo.referralType === e) {
        setShowSubmitBtn(false);
      } else {
        setShowSubmitBtn(true);
      }
    }
  }

  return (
    <>
      <div className="py-2">
        <div className="flex gap-4">
          <div className="flex flex-col items-start gap-1">
            <label htmlFor="referralType" className="text-md font-semibold">
              Referral Type
            </label>
            <Select
              onChange={(e) => {
                getRefferdBy(e);
              }}
              value={ApiData?.referralInfo?.referralType || null}
              disabled={
                parentType === "orders"
                  ? ((ApiData?.status === MedexOrderStatus.OPEN &&
                      ApiData?.orderType !== MedexOrderType.CUSTOM) ||
                    ApiData?.status === MedexOrderStatus.NEW ||
                    ApiData?.status === MedexOrderStatus.PENDING
                      ? false
                      : true || disabled) && !changeReferralDoctor
                  : (ApiData?.depositStatus === DepositStatus?.CONVERTED ||
                      ApiData?.depositStatus === DepositStatus?.CANCELLED ||
                      ApiData?.depositStatus === DepositStatus?.CLOSED ||
                      ApiData?.depositStatus ===
                        DepositStatus?.CANCELLATION_IN_PROGRESS ||
                      ApiData?.depositStatus === DepositStatus?.DEPOSITED) &&
                    !changeReferralDoctor
              }
              id="referralType"
              name="payment"
              placeholder="Select Referral Type"
              autoComplete="payment-status"
              className="w-60"
              allowClear
              style={{ height: "32px" }}
            >
              <Option value={"Self"}>Self</Option>
              <Option value={"Others"}>Others</Option>
              {oneHubUserPreferences?.map((types: any, idx: any) => (
                <Option value={types} key={idx}>
                  {types}
                </Option>
              ))}
            </Select>
          </div>
          {loading ? <Loader loading={loading} /> : null}
          {ApiData?.referralInfo?.referralType?.length > 0 &&
          ApiData?.referralInfo?.referralType !== "Self" &&
          ApiData?.referralInfo?.referralType !== "Others" ? (
            <div className="flex flex-col items-start gap-1">
              <label htmlFor="referralDoc" className="text-md font-semibold">
                Referred By
              </label>
              <DebounceSelect
                id="referralDoc"
                noFoundContent={"No Referrals Found"}
                value={referralValue || null}
                placeholder={"Search and Select a Referral"}
                fetchOptions={handleReferralChange}
                debounceTimeout={500}
                disabled={
                  parentType === "orders"
                    ? ((ApiData?.status === MedexOrderStatus.OPEN &&
                        ApiData?.orderType !== MedexOrderType.CUSTOM) ||
                      ApiData?.status === MedexOrderStatus.NEW ||
                      ApiData?.status === MedexOrderStatus.PENDING
                        ? false
                        : true || disabled) && !changeReferralDoctor
                    : (ApiData?.depositStatus === DepositStatus?.CONVERTED ||
                        ApiData?.depositStatus === DepositStatus?.CANCELLED ||
                        ApiData?.depositStatus === DepositStatus?.CLOSED ||
                        ApiData?.depositStatus ===
                          DepositStatus?.CANCELLATION_IN_PROGRESS ||
                        ApiData?.depositStatus === DepositStatus?.DEPOSITED) &&
                      !changeReferralDoctor
                }
                onChange={(newValue) => onSelectReferral(newValue)}
                allowClear={false}
                onClear={() => {
                  setReferralValue(null);
                }}
                className={"w-60 h-max"}
              />
            </div>
          ) : null}
          {ApiData?.referralInfo?.referralType?.length > 0 &&
            ApiData?.referralInfo?.referralType === "Others" && (
              <div className="sm:col-span-2">
                <div className="relative flex flex-col items-start gap-1">
                  <label htmlFor="others" className="text-md font-semibold">
                    Referred By
                  </label>
                  <Input
                    disabled={
                      parentType === "orders"
                        ? ((ApiData?.status === MedexOrderStatus.OPEN &&
                            ApiData?.orderType !== MedexOrderType.CUSTOM) ||
                          ApiData?.status === MedexOrderStatus.NEW ||
                          ApiData?.status === MedexOrderStatus.PENDING
                            ? false
                            : true || disabled) && !changeReferralDoctor
                        : (ApiData?.depositStatus ===
                            DepositStatus?.CONVERTED ||
                            ApiData?.depositStatus ===
                              DepositStatus?.CANCELLED ||
                            ApiData?.depositStatus === DepositStatus?.CLOSED ||
                            ApiData?.depositStatus ===
                              DepositStatus?.CANCELLATION_IN_PROGRESS ||
                            ApiData?.depositStatus ===
                              DepositStatus?.DEPOSITED) &&
                          !changeReferralDoctor
                    }
                    id="others"
                    className="w-60 rounded-md"
                    placeholder="Enter the value"
                    onChange={(e) => othersResulthandler(e)}
                    value={
                      searchedValue
                        ? searchedValue
                        : null
                    }
                  />
                </div>
              </div>
            )}
          {changeReferralDoctor && showSubmitBtn && (
            <div className="flex flex-col items-start gap-1">
              <label>&nbsp;</label>
              <Button
                onClick={() => updateReferralInfo()}
                className="bg-blue-500 border-blue-500 text-white font-semibold rounded-md"
              >
                Submit
              </Button>
            </div>
          )}
          {addReferralDoctor &&
            (parentType === "orders"
              ? ApiData?.status === MedexOrderStatus.NEW ||
                ApiData?.status === MedexOrderStatus.CLOSED ||
                ApiData?.status === MedexOrderStatus.OPEN ||
                ApiData?.status === MedexOrderStatus.PENDING ||
                ApiData?.status === MedexOrderStatus.SELFCREDIT
              : ApiData?.depositStatus === DepositStatus.NEW ||
                ApiData?.depositStatus === DepositStatus.DEPOSITED) && (
              <div className="flex flex-col items-start gap-1">
                <label className="text-md font-semibold" htmlFor="addReferral">
                  &nbsp;
                </label>
                <Button
                  id="addReferral"
                  onClick={() => setOpenRefDocPop(true)}
                  className="bg-primary-300 border-primary-300 px-4 h-8 text-white text-sm w-max font-semibold rounded-md"
                >
                  Add Referral
                </Button>
              </div>
            )}
        </div>
        <ReferralDoctorPopUp
          open={openRefDocPop}
          setIsOpen={setOpenRefDocPop}
        />
      </div>
    </>
  );
}

export default Reffered;
