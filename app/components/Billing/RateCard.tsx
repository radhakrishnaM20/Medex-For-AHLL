import React, { useEffect, useCallback } from "react";
import { useForm, Controller } from "react-hook-form";
import { useState } from "react";
import conetnt from "../../services/content.service";
import { useRouter } from "next/router";
import Router from "next/router";

function RateCard() {
  const {
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm();
  const [skuValue, setSkuValu] = useState([]);
  const [allSku, setAllSku] = useState([]);
  const [masterChecked, setMasterChecked] = useState(false);
  let [selectedList, setSelectedList] = useState([]);
  const [qty, setQty] = useState(1);
  const [isViewMode, setIsViewMode] = useState(false);
  const router = useRouter();

  let rateCardId = router.query?.rateCardId;
  const rateCardIdSchema = {
    rateCardId: rateCardId,
  };

  const current = new Date();
  let currentDate1 = ("0" + current.getDate()).slice(-2);
  let currentMonth = ("0" + (current.getMonth() + 1)).slice(-2);
  const currentDate = `${current.getFullYear()}-${currentMonth}-${currentDate1}`;

  const getSkuData = async () => {
    if (rateCardId) {
      const getSku = await conetnt.getRateCardByFilter(rateCardIdSchema);
      setSkuValu(getSku?.data?.rateCard);
      console.log(getSku, "sku value from id");
      const allSku: any = await conetnt.getSkuByFilter();
      setAllSku(allSku?.data?.sku);
      const selectedRateCardList: any = allSku?.data?.sku.filter((item) =>
        getSku?.data?.rateCard.some(
          (contest) => contest?.item?.itemId === item?.skuId
        )
      );

      // console.log(
      //   getSku?.data?.rateCard.filter(
      //     (data: any) => data.item.itemId === item.skuId
      //   )[0].item.itemPrice,
      //   "unit charge item"
      // );
      selectedRateCardList.forEach(
        (item: any) => (
          (item.checked = true),
          (item.UnitCharge = getSku?.data?.rateCard.filter(
            (data: any) => data.item.itemId === item.skuId
          )[0].item.itemPrice)
        )
      );
      setSelectedList(selectedRateCardList);
      console.log(selectedRateCardList, "selectedRateCardList");
      console.log(allSku?.data?.sku, "all sku value by id");
      reset({
        rateCardName: getSku?.data?.rateCard?.[0]?.rateCardName,

        fromDate: getSku?.data?.rateCard?.[0]?.effectiveFrom,
        toDate: getSku?.data?.rateCard?.[0]?.effectiveTo,
      });
      console.log(getSku, "card data from query");
    } else {
      const allSku = await conetnt.getSkuByFilter();
      setAllSku(allSku?.data?.sku);
      reset({
        rateCardName: "",

        fromDate: currentDate,
        toDate: currentDate,
      });
    }
  };
  console.log(skuValue, "sku Value");

  useEffect(() => {
    getSkuData();
  }, []);
  useEffect(() => {
    if (router.query?.view) {
      setIsViewMode(router.query?.view);
    }
  }, [router.query?.view]);

  const passingPrice = (e: any, idx: any) => {
    selectedList.forEach((list: any) => {
      if (list.skuId == allSku[idx].skuId) {
        list.UnitCharge = e.target.value;
      }
    });
  };

  const onSubmit = (e: any) => {
    var d1 = new Date();
    var d2 = new Date(e.toDate);
    let d3 = new Date(e.fromDate);
    var lessThan = d1.getTime() > d2.getTime();
    var notSame = d1.getTime() !== d2.getTime();
    let noLessThanCurrentDate = d3.getTime() <= d1.getTime();
    if (noLessThanCurrentDate) {
      alert("from date cannot be less than today date");
      return;
    }
    if (lessThan) {
      alert("to date cannot be less than from date");
      return;
    }
    const passValues = selectedList.map((list: any) => {
      return {
        rateCardName: e.rateCardName,
        rateCardId: router.query?.rateCardId || null,
        item: {
          itemId: list?.skuId,
          itemName: list?.TestName,
          itemPrice: list?.UnitCharge,
          itemQuantity: list?.itemQuantity,
          serviceGroup: {
            serviceGroupId: "",
            serviceGroupName: list?.ServiceGroupName,
          },
          serviceSubGroup: {
            serviceSubGroupId: "",
            serviceSubGroupName: list?.ServiceSubGroupName,
          },
        },
        effectiveFrom: e.fromDate,
        effectiveTo: e.toDate,
        active: true,
      };
    });
    //

    // console.log(passValues, router.query?.rateCardId, "schema");

    try {
      conetnt
        .createRateCard({
          ratecards: passValues,
          rateCardId: router.query?.rateCardId,
        })
        .then((res) => {
          if (res.data.status === "Success" && res.data.message === "ok") {
            setTimeout(() => {
              Router.push("../billing/ratecardlist");
            });
          }
        });
    } catch (err) {
      console.log(err);
    }
    // console.log(passValues, "passvalues");
    // alert("updated");
  };

  const onMasterChecked = (e: any) => {
    let tempList = allSku;
    tempList.map((item) => (item.checked = e.target.checked));
    setMasterChecked(e.target.checked);
    setAllSku(tempList);
    const tempSelectedList = allSku.filter((e) => e.checked);
    setSelectedList(tempSelectedList);
  };
  const onItemChecked = (e: any, item: any) => {
    let tempList = allSku;
    tempList.map((user) => {
      if (user.skuId === item.skuId) {
        user.checked = e.target.checked;
      }
      return user;
    });
    const totalItems = allSku.length;
    const totalCheckedItems = tempList.filter((e) => e.checked).length;
    setMasterChecked(totalItems === totalCheckedItems);
    setAllSku(tempList);
    let filterSkuCheckedVAlue: any = allSku.filter((e) => e.checked);
    setSelectedList(filterSkuCheckedVAlue);
    console.log(selectedList, "selectedList ");
  };
  const setQuantity = (e: any, idx: any) => {
    setQty(e.target.value);
    if (e.target.value == 0) {
      setQty(rateCardObj[idx]?.quantity);
      alert("value cannot be zero");
      e.target.value = rateCardObj[idx]?.quantity;
    }
    return;
  };
  console.log(allSku);

  return (
    <div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="content-start bg-white p-5 my-5 ">
          <div className="grid grid-cols-6 gap-4 mb-5">
            <div className="col-span-3 flex items-center">
              <div className="md:w-1/3">
                <label className="block text-gray-500 font-bold md:text-right mb-1 md:mb-0 pr-4">
                  Rate Card Name
                </label>
              </div>
              <div className="md:w-2/3">
                <Controller
                  render={({ field }) => (
                    <input
                      {...field}
                      className=" appearance-none border-2 border-gray-200 rounded w-100 py-2 px-4 text-gray-700 leading-tight focus:outline-none focus:bg-white focus:border-purple-500"
                      value={field.value}
                      disabled={isViewMode}
                    />
                  )}
                  name="rateCardName"
                  control={control}
                  rules={{ required: true }}
                />

                {errors.rateCardName &&
                  errors.rateCardName.type === "required" && (
                    <p role="alert" className="text-red-500">
                      This is required
                    </p>
                  )}
              </div>
            </div>
            <div className="col-span-3 flex items-center">
              <div className="md:w-1/3">
                <label className="block text-gray-500 font-bold md:text-right mb-1 md:mb-0 pr-4">
                  Effective Date From
                </label>
              </div>
              <div className="md:w-2/3">
                <Controller
                  render={({ field }) => (
                    <input
                      {...field}
                      // defaultValue={currentDate}
                      type="date"
                      className=" focus:ring-indigo-500  focus:border-indigo-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                      disabled={isViewMode}
                    />
                  )}
                  name="fromDate"
                  control={control}
                  rules={{ required: true }}
                />

                {errors.fromDate && errors.fromDate.type === "required" && (
                  <p role="alert" className="text-red-500">
                    This is required
                  </p>
                )}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-6 gap-4">
            <div className="col-span-3 flex items-center"></div>
            <div className="col-span-3 flex items-center">
              <div className="md:w-1/3">
                <label className="block text-gray-500 font-bold md:text-right mb-1 md:mb-0 pr-4">
                  Effective Date To
                </label>
              </div>
              <div className="relative md:w-2/3 ">
                <Controller
                  render={({ field }) => (
                    <input
                      {...field}
                      // defaultValue={currentDate}
                      type="date"
                      max={new Date()}
                      className=" focus:ring-indigo-500 focus:border-indigo-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                      disabled={isViewMode}
                    />
                  )}
                  name="toDate"
                  control={control}
                  rules={{ required: true }}
                />

                {errors.toDate && errors.toDate.type === "required" && (
                  <p role="alert" className="text-red-500">
                    This is required
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <div className="flex m-4 items-center">
            <input
              id="Active"
              name="Active"
              type="checkbox"
              //   disabled={true}
              defaultChecked={true}
              className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
            />
            <label
              htmlFor="Active"
              className="ml-2 block text-sm text-gray-900"
            >
              Active
            </label>
          </div>
        </div>

        <div
          className="shadow m-auto  border-b  overflow-y-auto  overflow-scroll border-gray-200 sm:rounded-lg w-full"
          style={{ height: "500px" }}
        >
          <table className="w-full divide-y  divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider flex"
                >
                  <input
                    type="checkbox"
                    onChange={(e) => onMasterChecked(e)}
                    checked={masterChecked}
                    disabled={isViewMode}
                    className="form-check-input  appearance-none h-4 w-4 border border-gray-300 rounded-sm bg-white checked:bg-blue-600 checked:border-blue-600 focus:outline-none transition duration-200 mt-1 align-top bg-no-repeat bg-center bg-contain float-left mr-2 cursor-pointer"
                  />
                  <span>Select All</span>
                </th>

                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Service Group
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Service Sub-Group Name
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Item Name
                </th>

                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Price
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Quantity
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y  divide-gray-200">
              {allSku.map((context: any, idx: any) => {
                return (
                  <tr key={context.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {" "}
                      <input
                        className="form-check-input  appearance-none h-4 w-4 border border-gray-300 rounded-sm bg-white checked:bg-blue-600 checked:border-blue-600 focus:outline-none transition duration-200 mt-1 align-top bg-no-repeat bg-center bg-contain float-left mr-2 cursor-pointer"
                        type="checkbox"
                        checked={context.checked}
                        name="checked"
                        onChange={(e) => {
                          Boolean(context.checked);
                          onItemChecked(e, context);
                        }}
                        disabled={isViewMode}
                      />
                    </td>

                    {/* <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500"> {context.serviceTypeSubGroup}</td> */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {" "}
                      {context?.ServiceGroupName
                        ? context?.ServiceGroupName
                        : context?.item?.serviceGroup?.serviceGroupName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {" "}
                      {context?.ServiceSubGroupName
                        ? context?.ServiceSubGroupName
                        : context?.item?.serviceSubGroup?.serviceSubGroupName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 flex flex-wrap">
                      {" "}
                      {context?.TestName.length
                        ? context?.TestName
                        : context?.item?.itemName}
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <input
                        type="text"
                        defaultValue={
                          rateCardId
                            ? skuValue.filter(
                                (data: any) =>
                                  data.item.itemId === context.skuId
                              )[0]?.item?.itemPrice || context?.UnitCharge
                            : context?.item?.itemPrice || context?.UnitCharge
                        }
                        className="w-20 py-1 px-2 rounded-lg "
                        onChange={(e: any) => passingPrice(e, idx)}
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <input
                        type="number"
                        defaultValue={1}
                        className="w-20 py-1 px-2 rounded-lg"
                        onChange={(e: any) => setQuantity(e, idx)}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="flex justify-end mb-5">
          <div className="flex items-center ml-8">
            <div>
              <button
                type="submit"
                className=" flex m-4  py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                disabled={isViewMode}
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

export default RateCard;
