import { CookieStore } from "@auth0/nextjs-auth0/dist/auth0-session";
import { NextPage } from "next";
import React from "react";
import { useEffect, useRef, useState, useLayoutEffect } from "react";
import { useForm } from "react-hook-form";
import skuservice from "../../services/sku.service";

const Skuadd: NextPage = () => {
  const { register, handleSubmit, formState } = useForm();
  const [totalPrice, setTotalPrice] = useState(0);
  const { errors } = formState;
  const [status, setStatus] = React.useState(0); // 0: no show, 1: show yes, 2: show no.
  const radioHandler = (status: any) => {
    setStatus(status);
  };
  const [Skulist, SetSkulist] = useState<any>([]);
  const displaySkulist = async () => {
    const Result = await skuservice.getSkudata();
    const result = JSON.parse(JSON.stringify(Result));
    const skuitemList = result?.data?.sku.filter((skus: any) => {
      return skus.skuType.toLowerCase().includes("item");
    });

    console.log(skuitemList, "skuitemList");
    SetSkulist(skuitemList);
  };
  useEffect(() => {
    displaySkulist();
  }, []);
  const saveAddSKUInfo = async (insData: any) => {
    var inputs: any = document.getElementsByName("testchbox");
    let itemstr = [];
    for (let i = 0; i < inputs.length; i++) {
      const skuitemdtls = Skulist[i];
      if (inputs[i].checked == true) {
        itemstr.push(skuitemdtls);
      }
    }
    // alert("Insert String :: " + itemstr);
    let SKUOBJ = {
      clientId: "1",
      skuName: insData.Skuname,
      skuCode: insData.Skucode,
      skuDescription: insData.Description,
      skuGroup: { skuGroupId: "", skuGroupName: insData.Group },
      skuSubGroup: { skuSubGroupId: "", skuSubGroupName: insData.Subgroup },
      skuType: insData.Skutype,
      inclusions: itemstr,
      skuPrice: Number(insData.Price),
      isActive: true,
    };
    // console.log(SKUOBJ, "passing to schema");
    // alert("Insert SKU Data :: " + JSON.stringify(SKUOBJ));
    const result = await skuservice.createSKU(SKUOBJ);
    alert("Insert String :: " + result.statusText);
    if (result.statusText == "Created") {
      alert("SKU Details Saved Succesfully");
    }
  };
  const checkallSKUS = async () => {
    var inputs: any = document.getElementsByName("testchbox");
    const selallsku = document.getElementById(
      "selectallskus"
    ) as HTMLInputElement;

    const skutotalprice = document.getElementById("Price") as HTMLInputElement;
    skutotalprice.defaultValue = "0";
    if (selallsku?.checked == true) {
      for (let i = 0; i < inputs.length; i++) {
        inputs[i].checked = true;
        // const skutotalprice = document.getElementById("Price") as HTMLInputElement;
        skutotalprice.defaultValue =
          Number(skutotalprice.defaultValue) + Number(Skulist[i].skuPrice) + "";
        setTotalPrice(totalPrice + Number(Skulist[i].skuPrice));
      }
    } else {
      for (let i = 0; i < inputs.length; i++) {
        inputs[i].checked = false;
      }
      skutotalprice.defaultValue = "0";
      setTotalPrice(0);
    }
  };
  const checkoneSKU = async (skuid: any) => {
    var inputs: any = document.getElementsByName("testchbox");
    const selallsku = document.getElementById(
      "testchbox" + skuid
    ) as HTMLInputElement;
    const selectallskus = document.getElementById(
      "selectallskus"
    ) as HTMLInputElement;
    const skutotalprice = document.getElementById("Price") as HTMLInputElement;
    const noofitems = inputs.length;
    let noofitemssel = 0;
    for (let i = 0; i < inputs.length; i++) {
      if (inputs[i].checked == true) {
        noofitemssel = noofitemssel + 1;
      }
    }
    if (noofitemssel == noofitems) {
      selectallskus.checked = true;
    }
    if (noofitemssel != noofitems) {
      selectallskus.checked = false;
    }
    if (selallsku.checked == true) {
      inputs[skuid].checked = true;
      skutotalprice.defaultValue =
        Number(skutotalprice.defaultValue) +
        Number(Skulist[skuid].skuPrice) +
        "";
      setTotalPrice(totalPrice + Number(Skulist[skuid].skuPrice));
    } else {
      skutotalprice.defaultValue =
        Number(skutotalprice.defaultValue) -
        Number(Skulist[skuid].skuPrice) +
        "";
      if (totalPrice > Number(Skulist[skuid].skuPrice)) {
        setTotalPrice(totalPrice - Number(Skulist[skuid].skuPrice));
      }
      //   else {
      //     setTotalPrice(totalPrice - Number(Skulist[skuid].skuPrice));
      //   }
    }
    console.log(skutotalprice.defaultValue, "total value");
  };

  const passingPirce = (e: any, skuData: any) => {
    let settingPriceForSkuItems = [...Skulist];
    settingPriceForSkuItems.forEach((items: any) => {
      if (items?.skuId === skuData?.skuId) {
        items.skuPrice = Number(e.target.value);
      }
    });
    SetSkulist(settingPriceForSkuItems);
  };
  console.log(Skulist, "sku list");
  console.log(totalPrice, "total price ");
  return (
    <>
      <div className="mx-auto pt-6 sm:px-6 lg:px-8 h-full">
        <div className="mx-auto h-full">
          <div className="py-4 rounded-lg mb-2">
            <form method="POST" onSubmit={handleSubmit(saveAddSKUInfo)}>
              <div className="mx-auto">
                <div className="max-full mx-auto">
                  <h2 className="text-lg leading-6 font-medium text-gray-900 mb-3">
                    SKU Detail(s)
                  </h2>
                  <div className="bg-white  overflow-hidden sm:rounded-lg mb-2">
                    <div className="px-4 py-5 sm:px-6">
                      <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                        <label
                          className="block text-gray-700 text-sm font-bold mb-2"
                          htmlFor="Sku Type"
                        >
                          Sku Type
                        </label>{" "}
                        <input
                          className="mr-1"
                          id="Skutype"
                          type="radio"
                          defaultValue="item"
                          {...register("Skutype", {
                            required: "Please Select Sku Type",
                          })}
                          checked={status === 1}
                          onClick={(e) => radioHandler(1)}
                        />{" "}
                        Item
                        <input
                          className="mr-1 ml-10"
                          id="Skutype"
                          type="radio"
                          defaultValue="package"
                          {...register("Skutype", {
                            required: "Please Select Sku Type",
                          })}
                          checked={status === 2}
                          onClick={(e) => radioHandler(2)}
                        />{" "}
                        Package
                        <div className="invalid-feedback text-sm text-red-500">
                          {errors.Skutype?.message}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="bg-white  overflow-hidden sm:rounded-lg mb-2">
                    <div className="px-4 py-5 sm:px-6">
                      <div className="grid grid-cols-12 gap-6 mb-3">
                        <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                          <label
                            className="block text-sm font-medium text-gray-700"
                            htmlFor="Skuname"
                          >
                            Name
                          </label>
                          <input
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            id="Skuname"
                            type="text"
                            placeholder="Sku Name"
                            defaultValue=""
                            maxLength={15}
                            {...register("Skuname", {
                              required: "Please Enter Name",
                            })}
                          />
                          <div className="invalid-feedback text-sm text-red-500">
                            {errors.Skuname?.message}
                          </div>
                        </div>
                        <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                          <label
                            className="block text-sm font-medium text-gray-700"
                            htmlFor="Skucode"
                          >
                            Code
                          </label>
                          <input
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            id="Skucode"
                            type="text"
                            placeholder="Code"
                            defaultValue=""
                            maxLength={65}
                            {...register("Skucode", {
                              required: "Please Enter Skucode",
                            })}
                          />
                          <div className="invalid-feedback text-sm text-red-500">
                            {errors.Skucode?.message}
                          </div>
                        </div>
                        <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                          <label
                            className="block text-sm font-medium text-gray-700"
                            htmlFor="Description"
                          >
                            Description
                          </label>
                          <input
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            id="Description"
                            type="text"
                            placeholder="Description"
                            defaultValue=""
                            maxLength={65}
                            {...register("Description", {
                              required: "Please Enter Description",
                            })}
                          />
                          <div className="invalid-feedback text-sm text-red-500">
                            {errors.Description?.message}
                          </div>
                        </div>
                        <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                          <label
                            className="block text-sm font-medium text-gray-700"
                            htmlFor="Test Name"
                          >
                            Price
                          </label>
                          <input
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            id="Price"
                            type="text"
                            placeholder="Price"
                            value={totalPrice}
                            // defaultValue={""}
                            maxLength={15}
                            {...register("Price", {
                              required: "Please Enter Price",
                            })}
                          />
                          <div className="invalid-feedback text-sm text-red-500">
                            {errors.Price?.message}
                          </div>
                        </div>
                        <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                          <label
                            className="block text-sm font-medium text-gray-700"
                            htmlFor="Group"
                          >
                            Group
                          </label>
                          <select
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            id="Group"
                            {...register("Group", {
                              required: "Please Select Group",
                            })}
                          >
                            <option value="">Select</option>
                            <option value="Laboratory">Laboratory</option>
                            <option value="Radiology">Radiology</option>
                            <option value="Cardiology">Cardiology</option>
                            <option value="Labs">Labs</option>
                            <option value="Clinical/Medical  Dept.">
                              Clinical/Medical Dept.
                            </option>
                          </select>
                          <div className="invalid-feedback text-sm text-red-500">
                            {errors.Group?.message}
                          </div>{" "}
                        </div>
                        <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                          <label
                            className="block text-sm font-medium text-gray-700"
                            htmlFor="Subgroup"
                          >
                            Sub Group
                          </label>
                          <select
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            id="Subgroup"
                            {...register("Subgroup", {
                              required: "Please Select Sub Group",
                            })}
                          >
                            <option value="">Select</option>
                            <option value="Biochemistry">Biochemistry</option>
                            <option value="Serology">Serology</option>
                            <option value="Immunology">Immunology</option>
                            <option value="Haematology">Haematology</option>
                            <option value="Lab Others">Lab Others</option>
                            <option value="Microbiology">Microbiology</option>
                            <option value="Histopathology">
                              Histopathology
                            </option>
                            <option value="Blood Bank - 2 Services">
                              Blood Bank - 2 Services
                            </option>
                            <option value="Microbiology Serology">
                              Microbiology Serology
                            </option>
                            <option value="Molecular Biology">
                              Molecular Biology
                            </option>
                            <option value="Clinical Pathology">
                              Clinical Pathology
                            </option>
                            <option value="Central Molecular Biology And Cytogenetics">
                              Central Molecular Biology And Cytogenetics
                            </option>
                            <option value="Coagulation Lab">
                              Coagulation Lab
                            </option>
                            <option value="Cytology">Cytology</option>
                          </select>
                          <div className="invalid-feedback text-sm text-red-500">
                            {errors.Subgroup?.message}
                          </div>{" "}
                        </div>
                      </div>
                    </div>
                  </div>
                  {status === 2 && (
                    <div className="bg-white  overflow-hidden sm:rounded-lg mb-2">
                      <div className="px-4 py-5 sm:px-6">
                        <div
                          className="-my-2 -mx-4 overflow-x-auto sm:-mx-2 lg:-mx-2"
                          style={{ maxHeight: 300 }}
                        >
                          <div className="inline-block min-w-full py-2 align-middle md:px-2 lg:px-2">
                            <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                              <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                  <th scope="col" className="px-6 py-3">
                                    {" "}
                                    <input
                                      type="checkbox"
                                      id="selectallskus"
                                      onChange={checkallSKUS}
                                    />{" "}
                                  </th>
                                  <th scope="col" className="px-6 py-3">
                                    SKU Code
                                  </th>
                                  <th scope="col" className="px-6 py-3">
                                    SKU Type
                                  </th>
                                  <th scope="col" className="px-6 py-3">
                                    SKU Name
                                  </th>
                                  <th scope="col" className="px-6 py-3">
                                    Description
                                  </th>
                                  <th scope="col" className="px-6 py-3">
                                    Service Group Name
                                  </th>
                                  <th scope="col" className="px-6 py-3">
                                    Service Sub Group Name
                                  </th>
                                  <th scope="col" className="px-6 py-3">
                                    Price
                                  </th>
                                </thead>
                                <tbody>
                                  {Skulist?.map((skudata: any, idx: number) => (
                                    <tr
                                      key={idx}
                                      className={
                                        idx % 2 === 0 ? undefined : "bg-gray-50"
                                      }
                                    >
                                      <td className="px-6 py-3 text-sm font-medium text-gray-900">
                                        <input
                                          type="checkbox"
                                          id={"testchbox" + idx}
                                          name={"testchbox"}
                                          value={idx}
                                          onClick={(e) => checkoneSKU(idx)}
                                        />
                                      </td>
                                      <td className="px-6 py-4">
                                        {skudata.skuCode}
                                      </td>
                                      <td className="px-6 py-4">
                                        {skudata.skuType}
                                      </td>
                                      <td className="px-6 py-4">
                                        {skudata.skuName}
                                      </td>
                                      <td className="px-6 py-4">
                                        {skudata.skuDescription}
                                      </td>
                                      <td className="px-6 py-4">
                                        {skudata.skuGroup.skuGroupName}
                                      </td>
                                      <td className="px-6 py-4">
                                        {skudata.skuSubGroup.skuSubGroupName}
                                      </td>
                                      {/* <td className="px-6 py-4">{skudata.skuPrice}</td> */}
                                      <td className="px-6 py-4">
                                        <input
                                          className="w-20 py-1 px-2 rounded-lg "
                                          type="text"
                                          value={skudata.skuPrice}
                                          onChange={(e: any) =>
                                            passingPirce(e, skudata)
                                          }
                                        />
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  <div className="w-100 text-right">
                    <input
                      className="mt-5 cursor-pointer bg-indigo-700 shadow appearance-none border rounded py-2 px-3 text-gray-100 mb-3 leading-tight focus:outline-none focus:shadow-outline"
                      id="submit"
                      name="submit"
                      type="submit"
                    />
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
export default Skuadd;
