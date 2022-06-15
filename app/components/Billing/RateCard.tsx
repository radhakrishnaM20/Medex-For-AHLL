// @ts-nocheck
import React, { useEffect, useCallback } from "react";
import { useForm, Controller } from "react-hook-form";
import { useState } from "react";
import conetnt from "../../services/content.service";
import skuservice from "../../services/sku.service";
import { useRouter } from "next/router";
import { useAppSelector } from "../../redux/hooks";
import Router from "next/router";
import { List } from "antd";
import { route } from "next/dist/server/router";
import { connect } from "http2";

function RateCard() {
  const router = useRouter();
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  console.log(loggedInUser?.appId, "logged in user");
  const {
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm();
  const [skuValue, setSkuValu] = useState([]);
  const [loading, setLoading] = useState(false);
  const [allSku, setAllSku] = useState([]);
  const [masterChecked, setMasterChecked] = useState(false);
  const [editStatus] = useState(router.query?.editStatus);
  let [selectedList, setSelectedList] = useState([]);
  const [qty, setQty] = useState(1);
  const [searchItemText, setSearchItemText] = useState("");
  const [searchSkus, setSearchSkus] = useState([]);
  const [isViewMode, setIsViewMode] = useState(false);

  let rateCardId = router.query?.rateCardId;
  // const rateCardIdSchema = {
  //   rateCardId: rateCardId,
  // };

  const current = new Date();
  let currentDate1 = ("0" + current.getDate()).slice(-2);
  let currentMonth = ("0" + (current.getMonth() + 1)).slice(-2);
  const currentDate = `${current.getFullYear()}-${currentMonth}-${currentDate1}`;

  const getSkuData = async () => {
    setLoading(false);

    if (rateCardId) {
      const rateCardIdSchema = {
        rateCardId: rateCardId,
      };
      const getSku = await conetnt.getRateCardByFilter(rateCardIdSchema);
      console.log(getSku, "get sku data from getRatecard");
      setSkuValu(getSku?.data?.rateCard);
      // const allSku: any = await conetnt.getSkuByFilter();
      console.log(getSku?.data?.rateCard, "after service call");
      setAllSku(getSku?.data?.rateCard);
      // const selectedRateCardList: any = allSku?.data?.sku.filter((item) =>
      //   getSku?.data?.rateCard.some(
      //     (contest) => contest?.itemInfo?.itemId === item?.skuId
      //   )
      // );

      // selectedRateCardList.forEach(
      //   (item: any) => (
      //     (item.checked = true),
      //     (item.UnitCharge = getSku?.data?.rateCard.filter(
      //       (data: any) => data.itemInfo.itemId === item.skuId
      //     )[0].itemInfo.itemPrice)
      //   )
      // );
      // setSelectedList(selectedRateCardList);
      reset({
        rateCardName:
          editStatus === "true" || isViewMode === "true"
            ? getSku?.data?.rateCard?.[0]?.rateCardName
            : null,

        fromDate:
          editStatus === "true" || isViewMode === "true"
            ? getSku?.data?.rateCard?.[0]?.effectiveFrom
            : null,
        toDate:
          editStatus === "true" || isViewMode === "true"
            ? getSku?.data?.rateCard?.[0]?.effectiveTo
            : null,
      });
    } else {
      // const allSku = await conetnt.getSkuByFilter();
      // console.log(allSku, "all sku value");
      // setAllSku(allSku?.data?.sku);
      reset({
        rateCardName: "",

        fromDate: currentDate,
        toDate: currentDate,
      });
    }
    setLoading(false);
  };

  useEffect(() => {
    getSkuData();
  }, [isViewMode]);
  useEffect(() => {
    if (router.query?.view) {
      setIsViewMode(router.query?.view);
    }
  }, [router.query?.view]);

  const passingPrice = (e: any, context: any) => {
    let tempAllSku = [...allSku];
    tempAllSku.forEach((list: any) => {
      if (
        ((list?.skuId || list?.itemInfo?.itemId) &&
          (list?.skuId || list?.itemInfo?.itemId)) ===
        (context?.itemInfo?.itemId || context?.skuId)
      ) {
        if (list?.skuPrice || list?.skuPrice === "") {
          list.skuPrice = e.target.value;
        } else {
          list.itemInfo.itemPrice = e.target.value;
        }
        // console.log(e.target.value, "passing price");
      }
    });
    setAllSku(tempAllSku);
  };

  const onSubmit = (e: any) => {
    var d1 = new Date();
    var d2 = new Date(e.toDate);
    let d3 = new Date(e.fromDate);
    console.log(d3.getFullYear(), d2, "d1 get date");
    var toDateLessThanFromDate =
      d3.getDate() > d2.getDate() ||
      d3.getMonth() > d2.getMonth() ||
      d3.getFullYear() > d2.getFullYear();
    var notSame = d1.getTime() !== d2.getTime();
    let fromDateNoLessThanCurrentDate =
      d3.getDate() < d1.getDate() ||
      d3.getMonth() < d1.getMonth() ||
      d3.getFullYear() < d1.getFullYear();
    if (fromDateNoLessThanCurrentDate) {
      alert("from date cannot be less than today date");
      return;
    }
    if (toDateLessThanFromDate) {
      alert("to date cannot be less than from date");
      return;
    }

    const passValues = allSku.map((list: any, idx: any) => {
      console.log(list, "list of passing to rate card");
      let SubGroup = {
        subGroupId: list?.skuGroup?.skuGroupId
          ? list?.skuGroup?.skuGroupId
          : list?.itemInfo?.subGroup?.subGroupId,
        subGroupName: list?.skuGroup?.skuGroupName
          ? list?.skuGroup?.skuGroupName
          : list?.itemInfo?.subGroup?.subGroupName,
      };
      let Group = {
        groupId: list?.skuSubGroup?.skuSubGroupId
          ? list?.skuSubGroup?.skuSubGroupId
          : list?.itemInfo?.group?.groupId,
        groupName: list?.skuSubGroup?.skuSubGroupName
          ? list?.skuSubGroup?.skuSubGroupName
          : list?.itemInfo?.group?.groupName,
      };
      let Item = {
        itemId: list?.skuId ? list?.skuId : list?.itemInfo?.itemId,
        itemName: list?.skuName ? list?.skuName : list?.itemInfo?.itemName,
        itemDescription: list?.skuDescription
          ? list?.skuDescription
          : list?.itemInfo?.itemDescription,
        itemPrice: list?.skuPrice ? list?.skuPrice : list?.itemInfo?.itemPrice,
        itemQuantity: list?.itemInfo?.itemQuantity
          ? list?.itemInfo?.itemQuantity
          : list?.skuQuantity || 1,
        itemCode: list?.skuCode ? list?.skuCode : list?.itemInfo?.itemCode,

        group: Group,
        subGroup: SubGroup,
        itemType: list?.skuType ? list?.skuType : list?.itemInfo?.list?.skuType,

        inclusions: list?.inclusions
          ? list?.inclusions
          : list?.itemInfo?.inclusions,
      };

      return {
        //new rate card schema/////
        rateCardId: editStatus === "true" ? router.query?.rateCardId : null,
        clientId: loggedInUser?.appId,
        rateCardName: e.rateCardName,
        effectiveFrom: e.fromDate,
        effectiveTo: e.toDate,

        isActive: true,
        itemInfo: Item,
      };
    });
    console.log(passValues, "passvalies");

    // try {
    //   if (editStatus === "true") {
    //     conetnt
    //       .updateRateCardByRateCardId(router.query.rateCardId, passValues)
    //       .then((res) => {
    //         if (res.data.status === "Success" && res.data.message === "ok") {
    //           setTimeout(() => {
    //             Router.push("../billing/rateCardList");
    //           });
    //         }
    //       });
    //   } else {
    //     conetnt.createRateCard(passValues).then((res) => {
    //       if (res.data.status === "Success" && res.data.message === "ok") {
    //         setTimeout(() => {
    //           Router.push("../billing/rateCardList");
    //         });
    //       }
    //     });
    //   }
    // } catch (err) {
    //   console.log(err);
    // }
  };

  //==============================getting sku data by search ==============================
  const searchItem = (e) => {
    const getSkuDataByText = async () => {
      if (e.target.value) {
        const skuData = await skuservice.skuDataByTextOrCode(e.target.value);
        console.log(skuData, "sku data on search");
        setSearchSkus(skuData?.data?.skus);
      } else {
        setSearchSkus([]);
      }
    };
    getSkuDataByText();
  };

  //===========================adding skus to table function =================================

  const addItemBySearch = (skus) => {
    let delconfirm;
    let tempAllSku = [...allSku];
    console.log(skus, "on add item function");
    tempAllSku
      ? tempAllSku.map((tableData) => {
          if (tableData?.itemInfo?.itemId === skus?.skuId) {
            delconfirm = "same sku id";
            alert("You cant add same items");
          } else if (tableData?.skuId === skus?.skuId) {
            delconfirm = "same sku id";
            alert("You cant add same items");
            return;
          }
        })
      : null;
    delconfirm ? null : tempAllSku.push(skus);
    setAllSku(tempAllSku);
  };

  //=================================deleting item from sku ========================================

  const deletIetem = (skus, e) => {
    e.preventDefault();

    let tempAllSku = allSku.filter(
      (list) =>
        ((list?.skuId || list?.itemInfo?.itemId) &&
          (list?.skuId || list?.itemInfo?.itemId)) !==
        (skus?.itemInfo?.itemId || skus?.skuId)
    );
    setAllSku(tempAllSku);
  };
  console.log(allSku, "sku in delete function deleteItem");

  /*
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
  };*/
  const setQuantity = (e: any, context: any) => {
    let tempAllSku = [...allSku];
    tempAllSku.forEach((list: any) => {
      if (
        ((list?.skuId || list?.itemInfo?.itemId) &&
          (list?.skuId || list?.itemInfo?.itemId)) ===
        (context?.itemInfo?.itemId || context?.skuId)
      ) {
        if (list?.itemInfo?.itemQuantity) {
          list.itemInfo.itemQuantity = e.target.value;
        } else {
          list.skuQuantity = e.target.value;
        }
      }
    });
    setAllSku(tempAllSku);
  };
  console.log(allSku, "all sku");
  return (
    <>
      <div>
        {loading ? (
          loading && (
            <svg
              role="status"
              className="  flex justify-center m-auto  items-center w-8 h-screen text-gray-200 animate-spin dark:text-gray-600 fill-blue-600"
              viewBox="0 0 100 101"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z"
                fill="currentColor"
              />
              <path
                d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z"
                fill="currentFill"
              />
            </svg>
          )
        ) : (
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="mx-auto pt-6 sm:px-6 lg:px-8 h-full">
              <div className="mx-auto h-full">
                <div className="bg-white px-4 py-4 shadow rounded-lg mb-2">
                  <div className="grid grid-cols-12 gap-4 mb-5">
                    <div className="col-span-6">
                      <label className="block font-medium text-gray-500 font-bold">
                        Rate Card Name
                      </label>

                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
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

                  <div className="grid grid-cols-12 gap-4">
                    <div className="col-span-3">
                      <label className="block font-medium text-gray-500 font-bold">
                        Effective Date From
                      </label>
                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            // defaultValue={currentDate}
                            type="date"
                            min={
                              new Date().getFullYear() +
                              "-" +
                              ("0" + (new Date().getMonth() + 1)).slice(-2) +
                              "-" +
                              ("0" + new Date().getDate()).slice(-2)
                            }
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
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

                    <div className="col-span-3">
                      <label className="block font-medium text-gray-500 font-bold">
                        Effective Date To
                      </label>

                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            // defaultValue={currentDate}
                            type="date"
                            min={
                              new Date().getFullYear() +
                              "-" +
                              ("0" + (new Date().getMonth() + 1)).slice(-2) +
                              "-" +
                              ("0" + new Date().getDate()).slice(-2)
                            }
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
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
            </div>

            <div className="flex justify-end sm:pr-4 lg:pr-6 ">
              <div className="flex m-4 items-center px-4 py-2 text-indigo-800 text-xs font-medium bg-indigo-100 rounded-full">
                <input
                  id="Active"
                  name="Active"
                  type="checkbox"
                  disabled={isViewMode}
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

            <div className="mx-auto pt-3 sm:px-6 lg:px-8 ">
              <div className="mx-auto">
                <div className="bg-white px-4 py-4 shadow rounded-lg mb-2">
                  <input
                    type="search"
                    className="form-control relative flex-auto mb-2 min-w-0 block w-full px-3 py-1.5 text-base font-normal text-gray-700 bg-white bg-clip-padding border border-solid border-gray-300 rounded transition ease-in-out m-0 focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"
                    placeholder="Search Item"
                    aria-label="Search"
                    aria-describedby="button-addon2"
                    disabled={isViewMode}
                    onChange={(e) => searchItem(e)}
                  />

                  <ul role="list">
                    <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
                      <table className="min-w-full divide-y divide-gray-300">
                        <tbody className="divide-y divide-gray-200 bg-white">
                          {searchSkus
                            ? searchSkus.map((skus: any) => {
                                return (
                                  <li
                                    key={skus?.skuId}
                                    onClick={() => {
                                      addItemBySearch(skus);
                                    }}
                                    className="col-span-1 bg-white rounded-lg cursor-pointer shadow divide-y divide-gray-200 hover:bg-slate-300 active:bg-slate-300 focus:outline-none focus:ring focus:ring-slate-700"
                                  >
                                    <tr className="">
                                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        <p>{skus?.skuName}</p>
                                      </td>
                                    </tr>
                                  </li>
                                );
                              })
                            : null}
                        </tbody>
                      </table>
                    </div>
                  </ul>

                  <div
                    className="shadow m-auto  border-b  overflow-y-auto   border-gray-200 sm:rounded-lg w-full"
                    style={{ height: "500px" }}
                  >
                    {" "}
                    {allSku.length ? (
                      <table className="w-full divide-y  divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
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
                            {isViewMode ? null : (
                              <th
                                scope="col"
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                              >
                                Delete
                              </th>
                            )}
                          </tr>
                        </thead>

                        <tbody className="bg-white divide-y  divide-gray-200">
                          {allSku.map((context: any, idx: any) => {
                            return (
                              <tr key={context.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {context?.skuGroup
                                    ? context?.skuGroup?.skuGroupName
                                    : context?.itemInfo?.group?.groupName}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {context?.skuSubGroup
                                    ? context?.skuSubGroup?.skuSubGroupName
                                    : context?.itemInfo?.subGroup?.subGroupName}
                                </td>
                                <td className="px-6 py-4  text-sm text-gray-500 break-all">
                                  {context?.skuName
                                    ? context?.skuName
                                    : context?.itemInfo?.itemName}
                                </td>

                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  <input
                                    type="text"
                                    disabled={isViewMode}
                                    value={
                                      context?.itemInfo?.itemPrice ||
                                      context?.skuPrice
                                    }
                                    className="w-20 py-1 px-2 rounded-lg "
                                    onChange={(e: any) =>
                                      passingPrice(e, context)
                                    }
                                  />
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  <input
                                    type="number"
                                    disabled={isViewMode}
                                    defaultValue={
                                      context?.itemInfo?.itemQuantity || 1
                                    }
                                    className="w-20 py-1 px-2 rounded-lg"
                                    onChange={(e: any) =>
                                      setQuantity(e, context)
                                    }
                                  />
                                </td>
                                {isViewMode ? null : (
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    <button
                                      disabled={isViewMode}
                                      onClick={(e) => deletIetem(context, e)}
                                    >
                                      Delete
                                    </button>
                                  </td>
                                )}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end mb-5 pr-4">
              {isViewMode ? (
                <button
                  onClick={() => {
                    Router.push({
                      pathname: "/billing/rateCardList",
                    });
                  }}
                  className=" flex m-4  py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Go Back
                </button>
              ) : (
                <button
                  type="submit"
                  className=" flex m-4  py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Submit
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </>
  );
}

export default RateCard;
