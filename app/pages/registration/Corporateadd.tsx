import axios from "axios";
import { NextPage } from "next";
import { Router, useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import iamService from "../../services/iam.service";
const Corporateadd: NextPage = () => {
  let router = useRouter();
  const { register, handleSubmit, formState } = useForm();
  const { errors } = formState;

  useEffect(() => {}, []);

  //*****Cancel Button Function*******//
  const cancelClick = async () => {
    router.push("./Corporatemanagement");
  };
  //***********END****************//

  //**********Corporate Details Registartion API************//
  const saveAddCorporateInfo = async (data: any) => {
    let AddCorporateObj = {
      employerName: data.CorporateName,
      contactInfo: {
        spoc: data.SPOCName,
        phoneNumber: data.SPOCPhoneNo,
        email: data.SPOCEmailid,
        address: data.Address,
        sendmailtooffice: data.ntm,
        notificationtouserbymail: data.ntum,
        notificationtouserbysms: data.ntusms,
      },
      isActive: data.CorporateStatus,
    };
    console.log(JSON.stringify(AddCorporateObj));
    const result = await iamService.createCorporate(AddCorporateObj);
    if (result.statusText == "Created") {
      alert("Corporate Details Saved Succesfully");
    }
    router.push("/registration/Corporatemanagement");
  };
  //***************END****************************//

  return (
    <>
      <div className="mx-auto pt-6 sm:px-6 lg:px-8 h-full">
        <div className="mx-auto h-full">
          <div className="bg-white px-4 py-4 shadow rounded-lg mb-2">
            <form method="POST" onSubmit={handleSubmit(saveAddCorporateInfo)}>
              <div className="mx-auto pb-14">
                <div className="max-full mx-auto">
                  <div className="bg-white  overflow-hidden sm:rounded-lg">
                    <div className="py-1">
                      <h2 className="text-lg leading-6 font-medium text-gray-900 mb-3">
                        Corporate Detail(s)
                      </h2>
                      <div className="grid grid-cols-12 gap-6 mb-3">
                        <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                          <label
                            className="block text-sm font-medium text-gray-700"
                            htmlFor="CorporateName"
                          >
                            Corporate Name
                            <span className="text-red-600">*</span>
                          </label>
                          <input
                            className="shadow appearance-none border border-gray-300 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline"
                            id="CorporateName"
                            type="text"
                            placeholder="Corporate Name"
                            maxLength={65}
                            {...register("CorporateName", {
                              required: "Enter required corporate name",
                            })}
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
                            placeholder="SPOC Name"
                            maxLength={25}
                            {...register("SPOCName", {
                              required: "Enter required spoc name",
                            })}
                          />{" "}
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
                            maxLength={10}
                            {...register("SPOCPhoneNo", {
                              required: "Enter requierd mobile no",
                            })}
                            onKeyPress={(event) => {
                              if (!/[0-9]/.test(event.key)) {
                                event.preventDefault();
                              }
                            }}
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
                            maxLength={65}
                            {...register("SPOCEmailid", {
                              required: "Enter required email",
                              pattern: {
                                value:
                                  /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}$/,
                                message: "Enter  Valid Email",
                              },
                            })}
                          />{" "}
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
                            {...register("CorporateStatus", {
                              required: "Select required status",
                            })}
                          >
                            <option value="">Select</option>
                            <option value="true">True</option>
                            <option value="false">False</option>
                          </select>
                          <div className="invalid-feedback text-sm text-red-500">
                            {errors.CorporateStatus?.message}
                          </div>
                        </div>
                        <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                          <label
                            className="block text-sm font-medium text-gray-700"
                            htmlFor="CorporateName"
                          >
                            Upload
                            <span className="text-red-600">*</span>
                          </label>
                          <input
                            id="file"
                            type="file"
                            {...register("file", {
                              //required: "Upload required Document",
                            })}
                          />
                          <div className="invalid-feedback text-sm text-red-500">
                            {errors.file?.message}
                          </div>
                        </div>

                        <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                          <label
                            className="block text-sm font-medium text-gray-700"
                            htmlFor="Notofication Through Mail"
                          >
                            Shall We Send Notofication Through Mail
                            <span className="text-red-600">*</span>
                          </label>
                          <input
                            type="checkbox"
                            id="ntm"
                            {...register("ntm")}
                          />
                        </div>
                        <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                          <label
                            className="block text-sm font-medium text-gray-700"
                            htmlFor="Notofication to user Through Mail"
                          >
                            Shall We Send Notofication to user Through Mail
                            <span className="text-red-600">*</span>
                          </label>
                          <input
                            type="checkbox"
                            id="ntum"
                            {...register("ntum")}
                          />
                        </div>
                        <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                          <label
                            className="block text-sm font-medium text-gray-700"
                            htmlFor="Notofication to user Through SMS"
                          >
                            Shall We Send Notofication to user Through SMS
                            <span className="text-red-600">*</span>
                          </label>
                          <input
                            type="checkbox"
                            id="ntusms"
                            {...register("ntusms")}
                          />
                        </div>
                      </div>

                      <div className="text-right">
                        <button className="bg-cyan-600 border border-transparent rounded-md shadow-sm py-2 px-4 inline-flex justify-center text-sm font-medium text-white hover:bg-cyan-700 mr-2 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500  shadow-lg shadow-cyan-500/50">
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
export default Corporateadd;
