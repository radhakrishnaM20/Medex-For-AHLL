import { useEffect, useState } from "react";
import { Button, Form, Input, Select } from "antd";

import LineItemsComponent from "./LineItems/LineItems";
import DebounceSelect from "../../../../common/DebounceSearch/DebounceSearch";
import constants from "../../../../public/data/registration_masters.json";
import referralService from "../../../../services/referrals.service";
import { MedexOrderStatus, MedexOrderType } from "../../../../models/MedexOrder";
import iamService from "../../../../services/iam.service";
import { useAppSelector } from "../../../../redux/hooks";
import { RootState } from "../../../../redux/store";
import sponsorsService from "../../../../services/sponsors.service";
import SideDrawerComponent from "../../../../common/Side-Drawer/SideDrawer";

const OrderInfoComponent = (props: any) => {
  const { TextArea } = Input;
  const { loading, activeOrder, form } = props;
  // state variables
  const loggedInUser = useAppSelector((state: RootState) => state.loggedInUserInfo);
  // component variables
  const [value, setValue] = useState<any>(null);
  const [openDrawer, setOpenDrawer] = useState<boolean>(false);
  const referralOptions: { key: string; label: string; value: string }[] = [
    { key: "1", label: "Self", value: "self" },
    { key: "2", label: "Others", value: "others" },
    { key: "3", label: "Doctor", value: "doctor" },
    { key: "4", label: "Hospitals", value: "hospitals" },
    { key: "5", label: "Internal", value: "internal" },
  ];

  let data: any = constants.patregMasterData.SourceOfAwareness;
  const sourceOfAwarenessOptions: any[] = data.map((item: any, index: number) => {return { key: (index + 1).toString(), label: item, value: item }});

  async function fetchDoctor(data: string): Promise<any[]> {
    try {
      if (data.length > 3) {
        const getRefferalsData: any = await referralService.listReferrals(data);
        let referrals: any[] = getRefferalsData.data.referrals;
        return referrals?.map((refer: any) => {
          return {
            key: refer.referralId,
            label: refer.referralName,
            value: refer.referralDisplayId,
          };
        });
      } else {
        return [];
      }
    } catch (error: any) {
      console.error(error);
      return [];
    }
  }

  async function getPrescribedDoctor(data: string): Promise<any[]> {
    try {
      if (data.length > 3) {
        const getRefferalsData: any = await iamService.getDoctorsList(
          loggedInUser?.decodedTokenInfo?.facility?.facilityId,
          data
        );
        let referrals: any[] = getRefferalsData.data.resources;
        return referrals?.map((refer: any) => {
          return {
            key: refer.resourceDisplayId,
            label: refer.user_metadata.fullName,
            value: refer.resourceDisplayId,
          };
        });
      } else {
        return [];
      }
    } catch (error: any) {
      console.error(error);
      return [];
    }
  }

  async function getPrescribedInfo(): Promise<void> {
    try {
      if (activeOrder?.prescribedInfo?.doctorName) {
        let result: any = await iamService.getDoctorsList(
          loggedInUser?.decodedTokenInfo?.facility?.facilityId,
          activeOrder?.prescribedInfo?.doctorName
        );
        let referrals: any[] = result.data.resources;
        referrals = referrals?.map((refer: any) => {
          return {
            key: refer.resourceDisplayId,
            label: refer.user_metadata.fullName,
            value: refer.resourceDisplayId,
          };
        });
        form.setFieldValue("prescribedInfo", referrals[0]);
      }
    } catch (error: any) {
      console.error(error);
    }
  }

  async function getAgreementInfo(): Promise<void> {
    try {
      let result: any = await sponsorsService.getAgreementBEmployerIdAndAgreementId(activeOrder?.employerInfo?.employerId, activeOrder?.agreementInfo?.agreementId, activeOrder?.agreementInfo?.agreementName);
      let data: any = result.data.agreements;
      data = data.map((item: any) => {
        return { key: item.agreementDisplayId, label: item.agreementName, value: item.agreementId };
      })
      form.setFieldValue("agreementInfo", data[0]);
    } catch (error: any) {
      console.error(error);
    }
  };

  function renderReferral(): boolean {
    if (activeOrder?.referralInfo?.referralType === "Self") {
      return false;
    }
    return true;
  };

  useEffect(() => {
    if (!loading) {
      form.setFieldValue(
        "referralType",
        activeOrder?.referralInfo?.referralType
      );
      getPrescribedInfo();
      if (activeOrder?.orderType === MedexOrderType.CORPORATE_AGREEMENT) {
        getAgreementInfo();
      }
      if (
        activeOrder?.referralInfo &&
        activeOrder?.referralInfo?.referralName.length > 0 && activeOrder?.referralInfo?.referralName !== "Self"
      ) {
        (async () => {
          const getRefferalsData: any = await referralService.listReferrals(
            activeOrder?.referralInfo?.referralName
          );
          let data: any = getRefferalsData.data.referrals;
          data = data.map((refer: any) => {
            return {
              key: refer.referralId,
              label: refer.referralName,
              value: refer.referralDisplayId,
            };
          });
          form.setFieldValue("referralInfo", data);
        })();
      }
    }
  }, [loading]);

  function renderDisabled() {
    debugger
    switch (activeOrder?.status) {
      case MedexOrderStatus.CANCELLATION_IN_PROGRESS:
      case MedexOrderStatus.CANCELLED:
      case MedexOrderStatus.CLOSED:
        return true;
      default:
        return false;
    }
  }

  return (
    <div className="order-related-info px-4 mt-2">
      <SideDrawerComponent open={openDrawer} width={"max-content"} setOpen={setOpenDrawer} title={<div className="text-base">{activeOrder?.agreementInfo?.agreementName}</div>} />
      <div className="text-base border-b-1 border-gray-200 pb-1 mb-1">Referral Details</div>
      <div className="grid lg:grid-cols-3 md:grid-cols-2 sm:grid-cols-1 gap-4">
        <Form.Item label="Referred By" name={"referralType"}>
          <Select
            options={referralOptions}
            loading={loading}
            disabled={renderDisabled()}
            allowClear
            placeholder={"Select the Referral Type"}
            className="w-[90%]"
          />
        </Form.Item>
        {renderReferral() && (
          <Form.Item label="Doctor/ Facility" name={"referralInfo"}>
            <DebounceSelect
              disabled={renderDisabled()}
              fetchOptions={fetchDoctor}
              placeholder="Search and Select Doctor/ Facility"
              className="w-[90%]"
            />
          </Form.Item>
        )}
        <div></div>
      </div>
      {activeOrder?.orderType === MedexOrderType.RETAIL ? (
        <div className="grid lg:grid-cols-3 md:grid-cols-2 sm:grid-cols-1 gap-4">
          <Form.Item label="Prescribed/ Advised Doctor" name={"prescribedInfo"}>
            <DebounceSelect
              disabled={renderDisabled()}
              fetchOptions={getPrescribedDoctor}
              placeholder="Search and Select Prescribed/ Advised Doctor"
              className="w-[90%]"
            />
          </Form.Item>
          <Form.Item label="Source of Awareness" name={"sourceOfAwareness"}>
            <Select
              options={sourceOfAwarenessOptions}
              disabled={renderDisabled()}
              loading={loading}
              allowClear
              placeholder={"Select the Source"}
              className="w-[90%]"
            />
          </Form.Item>
          <div></div>
        </div>
      ) : (
        <>
          <div className="text-base border-b-1 border-gray-200 pb-1 mb-1">
            Agreement Details
          </div>
          <div className="grid grid-cols-3 lg:grid-cols-3 md:grid-cols-2 gap-4">
            <Form.Item label="Name" name={"agreementInfo"}>
              <DebounceSelect
                disabled={renderDisabled()}
                fetchOptions={getPrescribedDoctor}
                placeholder="Search and Select Agreement"
                className="w-[90%]"
              />
            </Form.Item>
            <Button
              onClick={() => setOpenDrawer(true)}
              className="flex items-center mt-7 underline justify-start w-max"
              type="link"
            >
              Agreement Details
            </Button>
            <div></div>
          </div>
        </>
      )}
      <div className="text-base border-b-1 border-gray-200 pb-1 mb-1">Remarks</div>
      <Form.Item label="" name="remarks">
        <TextArea
          value={value}
          disabled={renderDisabled()}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Enter Remarks"
          className="w-[50%] mt-2"
          autoSize={{ minRows: 3, maxRows: 5 }}
        />
      </Form.Item>
      <LineItemsComponent loading={loading} activeOrder={activeOrder} />
    </div>
  );
};

export default OrderInfoComponent;