import { ComponentType, lazy, Suspense, useEffect, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import { Button, Form, Skeleton } from "antd";

import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";
import { convertFormDataToPayloadObj } from "../../utilities/commons";

// lazy-loading components
const UserInfo = lazy(() => import("./UserInfo/UserInfo"));
const AddressInfo = lazy(() => import("./AddressInfo/AddressInfo"));
const IdentificationInfo = lazy(() => import("./IdentificationInfo/IdentificationInfo"));
const CustomerTypeInfo = lazy(() => import("./CustomerTypeInfo/CustomerTypeInfo"));
const PersonalDetailsInfo = lazy(() => import("./PersonalDetailsInfo/PersonalDetailsInfo"));
const RelationshipInfo = lazy(() => import("./RelationshipInfo/RelationshipInfo"));
const SponsorInfo = lazy(() => import("./SponsorInfo/SponsorInfo"));
const ConsentInfo = lazy(() => import("./ConsentInfo/ConsentInfo"));

type FormListInfo = { id: number; label: string; Value: ComponentType<any>; };

const UserRegistration = () => {
  const router: NextRouter = useRouter();
  const [registrationForm] = Form.useForm();
  // state variables
  const { formData, registrationData } = useAppSelector((state: RootState) => state.registrations);
  // component variables
  const [loading, setLoading] = useState<boolean>(true);
  const formItems: FormListInfo[] = [
    { id: 1, label: "General Details", Value: UserInfo },
    { id: 2, label: "AddressDetails", Value: AddressInfo },
    { id: 3, label: "Identification Details", Value: IdentificationInfo },
    { id: 4, label: "Type Of Customer", Value: CustomerTypeInfo },
    { id: 5, label: "Personal Details", Value: PersonalDetailsInfo },
    { id: 6, label: "Relation Details", Value: RelationshipInfo },
    { id: 7, label: "Sponsor Details", Value: SponsorInfo },
    { id: 8, label: "Consent", Value: ConsentInfo },
  ];

  // side-effects
  useEffect(() => {
    if (Object.keys(formData).length > 0) {
      registrationForm.resetFields();
      setTimeout(() => { setLoading(false) }, 500);
    }
  }, [formData]);

  function onSubmitForm(values: any) {
    debugger
    let payload: any = convertFormDataToPayloadObj(values);

  }
  
  return (
    <div className="relative p-2">
      <div className="bg-white flex flex-col gap-2 rounded-sm shadow-md m-2 p-2">
        {/* Sticky Header */}
        <div className="header sticky top-0 rounded-sm z-10 bg-[#0A91B1] p-2 mt-2">
          <div className="flex justify-between">
            <div className="text-white">
               { loading ? <Skeleton.Input size="small" active className="w-full" /> : <>{router.query.prismUHId
                ? router.query.prismUHId
                : `New Patient Registration`}</>}
            </div>
            <div className="text-white text-base">
              { loading ? <Skeleton.Input size="small" active className="w-full" /> : <>{router.query.prismUHId
                ? registrationData?.appUserInfo?.fullName
                : ""}</>}
            </div>
            <div className="text-white text-base">
              { loading ? <Skeleton.Input size="small" active className="w-full" /> : <>{router.query.prismUHId
                ? registrationData?.appUserInfo?.mobileNumber
                : ""}</>}
            </div>
          </div>
        </div>
        {/* Scrollable Content Area */}
        <div className="form overflow-auto scrollbar-hide" style={{ maxHeight: "calc(100vh - 170px)" }}>
          <Form layout="vertical" onFinish={onSubmitForm} form={registrationForm} initialValues={formData} name="user-registration-form">
            {formItems.map((item: FormListInfo) => (
              <Suspense key={`${item.label}_${item.id}`} fallback={<div></div>}>
                <item.Value loading={loading} initialValues={formData} form={registrationForm} />
              </Suspense>
            ))}
            <div className="flex justify-end items-center gap-3 mr-2 mb-2">
              <Button htmlType="reset" className="shadow-md bg-white border-none font-semibold">Cancel</Button>
              <Button htmlType="submit" className="bg-[#0A91B1] text-white font-semibold border-[#0A91B1]">Submit</Button>
            </div>
          </Form>
        </div>
      </div>
    </div>
  );
};

export default UserRegistration;
