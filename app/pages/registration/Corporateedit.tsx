import axios from "axios";
import { NextPage } from "next";
import { Router, useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import iamService from "../../services/iam.service";
const Corporatedit: NextPage = () => {
  let router = useRouter();
  let corporateid = router?.query?.corpid;
  const [CorporateName, SetCorporateName] = useState("");
  const [CorporateSpocName, SetCorporateSpocName] = useState("");
  const [CorporatePhoneNumber, SetCorporatePhoneNumber] = useState("");
  const [CorporateEmailid, SetCorporateEmailid] = useState("");
  const [CorporateAddress, SetCorporateAddress] = useState("");
  const [CorporateStatus, SetCorporateStatus] = useState("");
  const { register, handleSubmit, formState } = useForm();
  const { errors } = formState;

  useEffect(() => {
    getCorporateInfo(corporateid);
  }, []);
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
  const saveEditCorporateInfo = async (data: any) => {
    let EditCorporateObj = {
      employerId: corporateid,
      employerName: data.CorporateName,
      contactInfo: {
        spoc: data.SPOCName,
        phoneNumber: data.SPOCPhoneNo,
        email: data.SPOCEmailid,
        address: data.Address,
      },
      isActive: data.CorporateStatus,
    };
    const result = await iamService.createCorporate(EditCorporateObj);
    if (result.statusText == "Created") {
      alert("Corporate Details Updated Succesfully");
    }
    router.push("/registration/Corporatemanagement");
  };
  return (
    <>
      <div className="mx-auto pt-6 sm:px-6 lg:px-8 h-full">
        <div className="mx-auto h-full">
          <div className="bg-white px-4 py-4 shadow rounded-lg mb-2">
            <form method="POST" onSubmit={handleSubmit(saveEditCorporateInfo)}>
              <div className="mx-auto pb-14">
                <div className="max-full mx-auto">
                  <div className="bg-white  overflow-hidden sm:rounded-lg">
                    <div className="py-1">
                      <h2 className="text-lg leading-6 font-medium text-gray-900 mb-3">
                        Edit Corporate
                      </h2>
                      <div className="grid grid-cols-12 gap-6 mb-3">
                        <>
                          <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                            <label
                              className="block text-gray-700 text-sm font-bold mb-2"
                              htmlFor="CorporateName"
                            >
                              Corporate Name
                            </label>
                            <input
                              className="shadow appearance-none border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline"
                              id="CorporateName"
                              type="text"
                              placeholder="Corporate Name"
                              defaultValue={CorporateName}
                              maxLength={65}
                              {...register("CorporateName", {
                                required: "Please enter corporate name",
                              })}
                            />{" "}
                            <div className="invalid-feedback text-sm text-red-500">
                              {errors.CorporateName?.message}
                            </div>
                          </div>

                          <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                            <label
                              className="block text-gray-700 text-sm font-bold mb-2"
                              htmlFor="SPOCName"
                            >
                              SPOC Name
                            </label>
                            <input
                              className="shadow appearance-none border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline"
                              id="SPOCName"
                              type="text"
                              placeholder="SPOC Name"
                              defaultValue={CorporateSpocName}
                              maxLength={25}
                              {...register("SPOCName", {
                                required: "Please enter spoc name",
                              })}
                            />{" "}
                            <div className="invalid-feedback text-sm text-red-500">
                              {errors.SPOCName?.message}
                            </div>
                          </div>

                          <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                            <label
                              className="block text-gray-700 text-sm font-bold mb-2"
                              htmlFor="SPOCPhoneNo"
                            >
                              Mobile No
                            </label>
                            <input
                              className="shadow appearance-none border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline"
                              id="SPOCPhoneNo"
                              type="text"
                              placeholder="Mobile No"
                              defaultValue={CorporatePhoneNumber}
                              maxLength={10}
                              {...register("SPOCPhoneNo", {
                                required: "Please enter mobile no",
                              })}
                            />{" "}
                            <div className="invalid-feedback text-sm text-red-500">
                              {errors.SPOCPhoneNo?.message}
                            </div>
                          </div>

                          <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                            <label
                              className="block text-gray-700 text-sm font-bold mb-2"
                              htmlFor="SPOCEmailid"
                            >
                              Email id
                            </label>
                            <input
                              className="shadow appearance-none border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline"
                              id="SPOCEmailid"
                              type="email"
                              placeholder="Email id"
                              defaultValue={CorporateEmailid}
                              maxLength={65}
                              {...register("SPOCEmailid", {
                                required: "Please enter valid email id",
                              })}
                            />{" "}
                            <div className="invalid-feedback text-sm text-red-500">
                              {errors.SPOCEmailid?.message}
                            </div>
                          </div>

                          <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                            <label
                              className="block text-gray-700 text-sm font-bold mb-2"
                              htmlFor="Address"
                            >
                              Address
                            </label>
                            <input
                              className="shadow appearance-none border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline"
                              id="Address"
                              type="text"
                              placeholder="Address"
                              defaultValue={CorporateAddress}
                              maxLength={155}
                              {...register("Address", {
                                required: "Please enter address",
                              })}
                            />{" "}
                            <div className="invalid-feedback text-sm text-red-500">
                              {errors.Address?.message}
                            </div>
                          </div>

                          <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                            <label
                              className="block text-gray-700 text-sm font-bold mb-2"
                              htmlFor="CorporateStatus"
                            >
                              Is Active
                            </label>
                            <select
                              className="shadow  border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline"
                              id="CorporateStatus"
                              defaultValue={CorporateStatus}
                              {...register("CorporateStatus", {
                                required: "Please select status",
                              })}
                            >
                              <option value="">Select</option>
                              <option value="True">True</option>
                              <option value="False">False</option>
                            </select>
                            <div className="invalid-feedback text-sm text-red-500">
                              {errors.CorporateStatus?.message}
                            </div>{" "}
                          </div>

                          <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                            <button className="mt-7 bg-indigo-500 hover:bg-gray-700 text-white font-normal py-2 px-2 ml-6 rounded focus:outline-none focus:shadow-outline w-full">
                              Submit
                            </button>
                          </div>
                        </>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};
export default Corporatedit;
