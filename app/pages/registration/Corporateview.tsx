import type { NextPage } from "next";
import { Router, useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import iamService from "../../services/iam.service";

const Corporateview: NextPage = () => {
  let router = useRouter();
  let corporateid = router?.query?.corpid;
  const [CorporateName, SetCorporateName] = useState("");
  const [CorporateSpocName, SetCorporateSpocName] = useState("");
  const [CorporatePhoneNumber, SetCorporatePhoneNumber] = useState("");
  const [CorporateEmailid, SetCorporateEmailid] = useState("");
  const [CorporateAddress, SetCorporateAddress] = useState("");
  const [CorporateStatus, SetCorporateStatus] = useState<boolean>();
  useEffect(() => {
    getCorporateInfo(corporateid);
  }, []);

  //***Get Corporate Data API****//
  const getCorporateInfo = async (corporateid: any) => {
    let CorporateObj = await iamService.getCorporateByCorporateId(corporateid);
    const result = JSON.parse(JSON.stringify(CorporateObj?.data?.employer));

    SetCorporateSpocName(result?.["contactInfo"]?.["spoc"]);
    SetCorporateName(result?.["employerName"]);
    SetCorporatePhoneNumber(result?.["contactInfo"]?.["phoneNumber"]);
    SetCorporateEmailid(result?.["contactInfo"]?.["email"]);
    SetCorporateAddress(result?.["contactInfo"]?.["address"]);
    SetCorporateStatus(result?.["isActive"]);
  };
  //*************END***************//

  //**** Cancel Button function***//
  const cancelClick = async () => {
    router.push("./Corporatemanagement");
  };
  //**********END******************//

  return (
    <>
      <div className="mx-auto px-6 pb-14 mt-4">
        <div className="max-full mx-auto">
          <div className="bg-white  overflow-hidden sm:rounded-lg">
            <div className="px-4 py-5 sm:px-6">
              <h2 className="text-lg leading-6 font-medium text-gray-900 mb-3">
                Corporate View
              </h2>
              <div className="grid grid-cols-12 gap-6 mb-3">
                <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                  <label
                    className="block text-sm font-medium text-gray-700"
                    htmlFor="CorporateName"
                  >
                    Corporate Name
                  </label>
                  <strong className="text-sm font-semibold">
                    {CorporateName}
                  </strong>
                </div>
                <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                  <label
                    className="block text-sm font-medium text-gray-700"
                    htmlFor="CorporateSpocName"
                  >
                    SPOC Name
                  </label>
                  <strong className="text-sm font-semibold">
                    {CorporateSpocName}
                  </strong>
                </div>
                <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                  <label
                    className="block text-sm font-medium text-gray-700"
                    htmlFor="CorporatePhoneNumber"
                  >
                    SPOC Phone Number
                  </label>
                  <strong className="text-sm font-semibold">
                    {CorporatePhoneNumber}
                  </strong>
                </div>
                <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                  <label
                    className="block text-sm font-medium text-gray-700"
                    htmlFor="CorporateEmailid"
                  >
                    SPOC Email id
                  </label>
                  <strong className="text-sm font-semibold">
                    {CorporateEmailid}
                  </strong>
                </div>
                <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                  <label
                    className="block text-sm font-medium text-gray-700"
                    htmlFor="CorporateAddress"
                  >
                    Address
                  </label>
                  <strong className="text-sm font-semibold">
                    {CorporateAddress}
                  </strong>
                </div>
                <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                  <label
                    className="block text-sm font-medium text-gray-700"
                    htmlFor="CorporateStatus"
                  >
                    Status
                  </label>
                  <strong className="text-sm font-semibold">
                    {CorporateStatus}
                  </strong>
                </div>
                <div className="col-span-6 sm:col-span-3 lg:col-span-3 mt-5">
                  <button
                    type="button"
                    onClick={cancelClick}
                    className="inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:col-start-1 sm:text-sm mr-2"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
export default Corporateview;
