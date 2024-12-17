import { NextRouter, useRouter } from "next/router";
import { Avatar, Badge, Button, Skeleton, Tag, Tooltip } from "antd";
import { PencilIcon, UserAddIcon, UserRemoveIcon } from "@heroicons/react/solid";

import InternationalIcon from "../../../public/images/international.svg";
import { dobInEpochToAge } from "../../../utilities/commons";
import { dateNew } from "../../Billing/ReUsableFunctions";
import CrownIcon from "../../../public/images/crown.svg";
import utilService from "../../Utility/util_service";
import MLCIcon from "../../../public/images/mlc.svg";
import { useAppSelector } from "../../../redux/hooks";
import { RootState } from "../../../redux/store";

const CustomerCard = (props: any) => {
  const { loading, customerInfo, customerRights } = props;
  const loggedInUser = useAppSelector((state: RootState) => state.loggedInUserInfo);
  const router: NextRouter = useRouter();

  function handleOrder(eventType: string) {
    let billingObject = {
          // patientId: AppUser,
          patientDetails: [
            {
              patientName: customerInfo?.appUserInfo?.fullName,
              mobileNo: customerInfo?.appUserInfo?.mobileNumber,//Mnumber,
              emailId: customerInfo?.appUserInfo?.email,//Emailid,
              dobInEpoch: customerInfo?.appUserInfo?.dobInEpoch,//Dob,
              gender: customerInfo?.appUserInfo?.gender,//Gender,
              address: customerInfo?.appUserInfo?.temporaryAddress?.address,//Address,
              medexUID: customerInfo?.medexUID,//medexUID,
              appUserId: customerInfo?.appUserId,//AppUserId,
              appUserDisplayId: customerInfo?.appUserDisplayId,//AppUserDisplayId,
              appUserInfo: customerInfo?.appUserInfo,
            },
          ],
          orderType: eventType,
          // employerInfo: employerInfo,
          facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
          registrationInfo: {
            // registrationFee: registrationInfo?.registrationFee,
            // registrationFeeRequired: registrationInfo?.registrationFeeRequired,
            // registrationFeeStatus: registrationInfo?.registrationFeeStatus,
          },
          // departmentInfo: selectedItemData?.data?.sku?.departmentInfo,
          // chargeHeadInfo: selectedItemData?.data?.sku?.chargeHeadInfo,
          // skuGroup: selectedItemData?.data?.sku?.skuGroup,
          // skuSubGroup: selectedItemData?.data?.sku?.skuSubGroup,
        };
    
  };

  // const Placeorder = async (e: any) => {
  //   if (isInvalid(Address) || isInvalid(Gender) || isInvalid(PTitle) || isInvalid(Mnumber)) {
  //     setAlertMessage('Please update mandatory fields in registration page and try again...!');
  //     setAlertMessageStatus(() => true);
  //     if (AppUserDisplayId) {
  //       router.push({
  //         pathname: `/Registrations/registrationDashboard`,
  //         query: {
  //           prismUHId: AppUserDisplayId,
  //           editStatus: true,
  //         },
  //       })
  //     }
  //     return;
  //   }
  //   var regex = /^[0-9]*$/;
  //   let isValid = regex.test(Mnumber);
  //   if (!isValid) {
  //     setAlertMessage('Please update Mobile Number in registration page and try again...!');
  //     setAlertMessageStatus(() => true);
  //     if (AppUserDisplayId) {
  //       router.push({
  //         pathname: `/Registrations/registrationDashboard`,
  //         query: {
  //           prismUHId: AppUserDisplayId,
  //           editStatus: true,
  //         },
  //       })
  //     }
  //     return;
  //   }

  //   let flowName = e.value;
  //   let employerInfo: any = null;
  //   if (flowName === MedexOrderType.CORPORATE_AGREEMENT) {
  //     employerInfo = medexUser?.employerInfo;
  //   }
  //   medexUser?.employerInfo?.employerId !== null ||
  //     medexUser?.employerInfo?.employerId !== undefined ||
  //     medexUser?.employerInfo?.employerId !== ""
  //     ? (employerInfo = medexUser?.employerInfo)
  //     : null;

  //   let selectedItemData: any
  //   if (userPreferences?.length > 0) {
  //     let preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.USER_REGISTRATION_FEE)
  //     // setOneHubUserPreferences(preferneces) ?.preferenceInfo?.skuDisplayId
  //     // console.log("prefernecespreferneces", preferneces?.preferenceInfo)
  //     selectedItemData =
  //       // await skuservice.viewSkudata(list?.data?.skus?.[0]?.skuId);
  //       await skuservice.getRegistrationFeeInfo(preferneces?.preferenceInfo?.skuDisplayId)
  //   }
  //   // const selectedItemData = 
  //   // // await skuservice.viewSkudata(list?.data?.skus?.[0]?.skuId);
  //   //  await skuservice.getRegistrationFeeInfo(preferneces?.preferenceInfo?.skuDisplayId)
  //   // console.log("selectedItemData44", selectedItemData?.data?.sku);

  //   let billingObject = {
  //     patientId: AppUserId,
  //     patientDetails: [
  //       {
  //         patientName: medexUser?.appUserInfo?.fullName,
  //         mobileNo: medexUser?.appUserInfo?.mobileNumber,//Mnumber,
  //         emailId: medexUser?.appUserInfo?.email,//Emailid,
  //         dobInEpoch: medexUser?.appUserInfo?.dobInEpoch,//Dob,
  //         gender: medexUser?.appUserInfo?.gender,//Gender,
  //         address: medexUser?.appUserInfo?.temporaryAddress?.address,//Address,
  //         medexUID: medexUser?.medexUID,//medexUID,
  //         appUserId: medexUser?.appUserId,//AppUserId,
  //         appUserDisplayId: medexUser?.appUserDisplayId,//AppUserDisplayId,
  //         appUserInfo: medexUser?.appUserInfo,
  //       },
  //     ],
  //     orderType: flowName,
  //     employerInfo: employerInfo,
  //     facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
  //     registrationInfo: {
  //       registrationFee: registrationInfo?.registrationFee,
  //       registrationFeeRequired: registrationInfo?.registrationFeeRequired,
  //       registrationFeeStatus: registrationInfo?.registrationFeeStatus,
  //     },
  //     departmentInfo: selectedItemData?.data?.sku?.departmentInfo,
  //     chargeHeadInfo: selectedItemData?.data?.sku?.chargeHeadInfo,
  //     skuGroup: selectedItemData?.data?.sku?.skuGroup,
  //     skuSubGroup: selectedItemData?.data?.sku?.skuSubGroup,
  //   };
  //   billingObject.patientDetails.map((details: any) => {
  //     if (medexUser?.appUserInfo?.title === "Baby" && (medexUser?.appUserInfo?.firstName === "" || medexUser?.appUserInfo?.firstName === undefined)) {
  //       details.patientName = `Baby of ${name}`
  //     }
  //     else {
  //       details.patientName = utilService.getDisplayName(
  //         medexUser?.appUserInfo?.title,
  //         "",
  //         medexUser?.appUserInfo?.firstName,
  //         medexUser?.appUserInfo?.middleName,
  //         medexUser?.appUserInfo?.lastName,
  //         medexUser?.appUserInfo?.babyOf
  //       )
  //     }
  //   })
  //   // console.log("billingObject", billingObject)


  //   if (flowName === MedexOrderType.LEADS) {
  //     router.push({
  //       pathname: "/leads/createLead",
  //       query: { medexUID: medexUID },
  //     });
  //   } else {
  //     const visitdetails = await ordersService.PatientNewVisit(billingObject);
  //     if (flowName === MedexOrderType.DEPOSITS) {
  //       router.push({
  //         pathname: "/Deposits/createDeposit",
  //         query: { visitId: visitdetails.data.ahllVisitId },
  //       });
  //     }

  //     if (flowName === MedexOrderType.RETAIL) {
  //       //show alert without routing to billing page if chargehead info is not present
  //       router.push({
  //         pathname: "../billing/retailBill",
  //         query: { visitId: visitdetails.data.ahllVisitId },
  //       });

  //     }

  //     if (flowName === MedexOrderType.CORPORATE_AGREEMENT) {
  //       router.push({
  //         pathname: "../billing/corporatebill",
  //         query: { visitId: visitdetails.data.ahllVisitId },
  //       });
  //       // Router.push(
  //       //   "../billing/corporatebill?visitId=" + visitdetails.data.ahllVisitId
  //       // );
  //     }
  //     // if (flowName === MedexOrderType.ADD_DEPOSIT) {
  //     //   setShowPatientDeposit(true);
  //     // }
  //   }

  // };



  return (
    <Badge.Ribbon
      text={
        customerInfo?.registrationInfo?.registrationFeeStatus === "PENDING_PAYMENT"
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
            {customerInfo?.appUserInfo?.identificationDetails?.isCustomerVip ? (
              <div className="self-start">
                <Tag
                  color="gold"
                  className="font-semibold flex items-center gap-2"
                  icon={<CrownIcon width={16} height={16} />}
                >
                  VIP
                </Tag>
              </div>
            ) : (
              <div className="self-start">
                <Tag color="blue"
                  className="font-semibold flex items-center gap-2">Domestic</Tag>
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
                className="bg-white border-blue-500 text-white"
                icon={<PencilIcon color="#3b82f6" width={24} height={24} />}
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
                className="bg-white border-emerald-500 text-white"
                icon={<UserAddIcon width={24} color="#10b981" height={24} />}
              ></Button>
            </Tooltip>
            <Tooltip title="DeActivate Customer">
              <Button
                className="bg-white border-red-500 font-semibold text-white"
                icon={<UserRemoveIcon width={24} color="#ef4444" height={24} />}
              ></Button>
            </Tooltip>
          </div>
        </div>
        <div className="p-2 mt-2 flex gap-2 float-right">
          {customerRights?.billing?.config?.isRetailBillingEnable && (
            <Button onClick={() => handleOrder("retail")} className="bg-[#0A91B1] border-[#0A91B1] text-white font-semibold">Retail</Button>
          )}
          {customerRights?.billing?.config?.isSponserBillingEnable && (
            <Button onClick={() => handleOrder("corporate")} className="bg-[#FBBF24] border-[#FBBF24] text-white font-semibold">Sponsored</Button>
          )}
          {customerRights?.billing?.config?.isDepositsBillingEnable && (
            <Button onClick={() => handleOrder("deposit")} className="bg-teal-500 border-teal-500 text-white font-semibold">Deposit</Button>
          )}
        </div>
      </div>
    </Badge.Ribbon>
  );
};

export default CustomerCard;
