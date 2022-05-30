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
  const { register, handleSubmit, formState, reset } = useForm();
  const { errors } = formState;

  useEffect(() => {
    getCorporateInfo(corporateid);
  }, []);
  //*****Get Corporate Details API********//
  const getCorporateInfo = async (corporateid: any) => {
    let CorporateObj = await iamService.getCorporateByCorporateId(corporateid);
    const result = JSON.parse(JSON.stringify(CorporateObj?.data?.employer));
    SetCorporateSpocName(result?.["contactInfo"]?.["spoc"]);
    SetCorporateName(result?.["employerName"]);
    SetCorporatePhoneNumber(result?.["contactInfo"]?.["phoneNumber"]);
    SetCorporateEmailid(result?.["contactInfo"]?.["email"]);
    SetCorporateAddress(result?.["contactInfo"]?.["address"]);
    SetCorporateStatus(result?.["isActive"]);
    reset({
      CorporateName: result?.["employerName"],
      SPOCName: result?.["contactInfo"]?.["spoc"],
      SPOCPhoneNo: result?.["contactInfo"]?.["phoneNumber"],
      SPOCEmailid: result?.["contactInfo"]?.["email"],
      Address: result?.["contactInfo"]?.["address"],
      CorporateStatus: result?.["isActive"],
    });
  };
  //**********END***************//

  //****Cancle Button Function ****//
  const cancelClick = async () => {
    router.push("./Corporatemanagement");
  };
  //*********END************//

  //*******Corporate Details  Update API***********//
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

  //**************END*************************//

  return (
    <>
      <div className="mx-auto pt-6 sm:px-6 lg:px-8 h-full">
        <div className="mx-auto h-full">
          <div className="bg-white px-4 py-4 shadow rounded-lg mb-2">
            <form onSubmit={handleSubmit(saveEditCorporateInfo)}>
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
                              className="block text-sm font-medium text-gray-700"
                              htmlFor="CorporateName"
                            >
                              Corporate Name
                              <span className="text-red-600">*</span>
                            </label>
                            <input
                              id="CorporateName"
                              {...register("CorporateName", {
                                required: "Enter required corporate name",
                              })}
                              type="text"
                              placeholder="Corporate Name"
                              defaultValue={CorporateName}
                              // maxLength={65}
                              className="shadow appearance-none border border-gray-300 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline"
                            />

                            <div className="invalid-feedback text-sm text-red-500">
                              {errors.CorporateName?.message}
                            </div>
                          </div>

                          <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                            <label
                              className="block text-sm font-medium text-gray-700"
                              htmlFor="SPOCName"
                            >
                              SPOC Name <span className="text-red-600">*</span>
                            </label>
                            <input
                              className="shadow appearance-none border border-gray-300 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline"
                              id="SPOCName"
                              type="text"
                              {...register("SPOCName", {
                                required: "Enter required spoc name",
                              })}
                              placeholder="SPOC Name"
                              defaultValue={CorporateSpocName}
                              maxLength={25}
                            />
                            <div className="invalid-feedback text-sm text-red-500">
                              {errors.SPOCName?.message}
                            </div>
                          </div>

                          <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                            <label
                              className="block text-sm font-medium text-gray-700"
                              htmlFor="SPOCPhoneNo"
                            >
                              Mobile No <span className="text-red-600">*</span>
                            </label>
                            <input
                              className="shadow appearance-none border border-gray-300 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline"
                              id="SPOCPhoneNo"
                              type="text"
                              placeholder="Mobile No"
                              defaultValue={CorporatePhoneNumber}
                              maxLength={10}
                              {...register("SPOCPhoneNo", {
                                required: "Enter required mobile no",
                              })}
                            />
                            <div className="invalid-feedback text-sm text-red-500">
                              {errors.SPOCPhoneNo?.message}
                            </div>
                          </div>

                          <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                            <label
                              className="block text-sm font-medium text-gray-700"
                              htmlFor="SPOCEmailid"
                            >
                              Email id <span className="text-red-600">*</span>
                            </label>
                            <input
                              className="shadow appearance-none border border-gray-300 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline"
                              id="SPOCEmailid"
                              type="text"
                              placeholder="Email id"
                              defaultValue={CorporateEmailid}
                              maxLength={65}
                              {...register("SPOCEmailid", {
                                required: "Enter required email",
                                pattern: {
                                  value:
                                    /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}$/,
                                  message: "Enter  Valid Email",
                                },
                              })}
                            />
                            <div className="invalid-feedback text-sm text-red-500">
                              {errors.SPOCEmailid?.message}
                            </div>
                          </div>

                          <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                            <label
                              className="block text-sm font-medium text-gray-700"
                              htmlFor="Address"
                            >
                              Address <span className="text-red-600">*</span>
                            </label>
                            <input
                              className="shadow appearance-none border border-gray-300 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline"
                              id="Address"
                              type="text"
                              placeholder="Address"
                              defaultValue={CorporateAddress}
                              maxLength={155}
                              {...register("Address", {
                                required: "Enter required address",
                              })}
                            />
                            <div className="invalid-feedback text-sm text-red-500">
                              {errors.Address?.message}
                            </div>
                          </div>

                          <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                            <label
                              className="block text-sm font-medium text-gray-700"
                              htmlFor="CorporateStatus"
                            >
                              Is Active <span className="text-red-600">*</span>
                            </label>
                            <select
                              className="shadow  border border-gray-300 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline"
                              id="CorporateStatus"
                              defaultValue={CorporateStatus}
                              {...register("CorporateStatus", {
                                required: "Select required status",
                              })}
                            >
                              <option value="">Select</option>
                              <option value="True">True</option>
                              <option value="False">False</option>
                            </select>
                            <div className="invalid-feedback text-sm text-red-500">
                              {errors.CorporateStatus?.message}
                            </div>
                          </div>

                          <div className="col-span-6 sm:col-span-3 lg:col-span-3 mt-5">
                            <button
                              type="submit"
                              className="bg-cyan-600 border border-transparent rounded-md shadow-sm py-2 px-4 inline-flex justify-center mr-2  text-sm font-medium text-white hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500  shadow-lg shadow-cyan-500/50"
                            >
                              Submit
                            </button>
                            <button
                              type="button"
                              onClick={cancelClick}
                              className="inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:col-start-1 sm:text-sm mr-2"
                            >
                              Cancel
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
