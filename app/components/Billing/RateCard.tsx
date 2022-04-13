import React, { useEffect, useCallback } from "react";
import { useForm, Controller } from "react-hook-form";
import { useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import conetnt from "../../services/content.service";
import { useRouter } from "next/router";

function RateCard() {
  const {
    handleSubmit,
    setValue,
    control,
    reset,
    formState: { errors },
  } = useForm();
  const [cardData, setCardData] = useState(null);
  const [facility, setFacility] = useState([]);
  const [price, setPrice] = useState();
  const [selectedFacility, setSelectedFacility] = useState({
    label: null,
    value: null,
  });
  const [qty, setQty] = useState(1);
  const router = useRouter();

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  //   console.log(loggedInUser, "facility id in loggedinuser");
  console.log(
    selectedFacility.label,
    selectedFacility.value,
    "value and label"
  );

  const getFacilities = async () => {
    const facilites = await conetnt.getItemService();
    setFacility(facilites?.data?.serviceItem);
  };
  //   console.log(facility, "facility in data");
  const getCardDataById = useCallback(async () => {
    let rateCardId = router.query?.rateCardId;
    if (rateCardId) {
      const rateCardIdSchema = {
        rateCardId: rateCardId,
      };
      const cardData = await conetnt.getRateCardById(rateCardIdSchema);
      reset({
        rateCardName: cardData?.data?.rateCard?.rateCardName,
        facilities: cardData?.data?.rateCard?.facility?.facilityName,
        fromDate: cardData?.data?.rateCard?.effectiveFrom,
        toDate: cardData?.data?.rateCard?.effectiveTo,
      });
      //   console.log(
      //     `ItemId : ${cardData?.data?.rateCard?.itemList?.[0]?.itemId}`
      //   );
      const itemServiceData = await conetnt.getItemServiceById(
        cardData?.data?.rateCard?.itemList?.[0]?.itemId
      );
      //   console.log(itemServiceData, "item service data");
      setCardData(cardData?.data?.rateCard);
    }
  }, [setCardData, router.query?.rateCardId]);

  //   console.log(cardData, "card Data");
  //   console.log(control, "control");

  //   const serviceData = useCallback(async () => {
  //     const itemServiceData = await conetnt.getItemServiceById(
  //       cardData?.itemList?.itemId
  //     );
  //     console.log(itemServiceData, "data of item service");
  //   }, [cardData]);
  console.log(cardData, "card Data");

  useEffect(() => {
    // getRateCardById();
    getFacilities();
    getCardDataById();
  }, [getCardDataById]);

  useEffect(() => {
    checkFacility();
  }, [getFacilities]);

  const onSubmit = async (e: any) => {
    const rateCardSchema = {
      rateCardId: cardData?.rateCardId,
      rateCardName: e.rateCardName,
      effectiveFrom: e.fromDate,
      effectiveTo: e.toDate,
      active: true,
      facility: {
        facilityId: selectedFacility.value,
        facilityName: selectedFacility.label,
      },
      itemList: [
        {
          itemId: cardData?.itemList?.[0]?.itemId,
          itemPrice: cardData?.itemList?.[0]?.itemPrice,
          itemQuantity: cardData?.itemList?.[0]?.itemQuantity,
          itemDetails: {
            itemDetailsId: cardData?.itemList?.[0]?.itemDetails?.itemDetailsId,
            itemDetailsName:
              cardData?.itemList?.[0]?.itemDetails?.itemDetailsName,
          },
        },
      ],

      createdBy: cardData?.createdBy,
    };
    console.log(e, "e data in post");

    // console.log(e, cardData, "data in e");
    console.log(rateCardSchema, price, qty, "item id from cardData");
    // try {
    //   await conetnt.createRateCard(rateCardSchema).then((res) => {
    //     if (res.data.status === "Success" && res.data.message === "ok") {
    //       setTimeout(() => {
    //         // Router.push("../billing/ratecardlist");
    //       }, 1000);
    //     }
    //   });
    // } catch (err) {
    //   console.log(err);
    // }
  };
  console.log(cardData);
  const rateCardObj = [
    {
      id: 1,
      serviceTypeGroup: "Service Test Group",
      serviceTypeSubGroup: "Service Sub Test",
      fecility: "Test Fecility",
      itemDetails: "test Item Details",
      itemSecification: "Item Test Spec",
      price: 300,
      quantity: 1,
    },
  ];

  //   const getFacilities = (e: any) => {
  //     let facilityName = e.target.options[e.target.options.selectedIndex].text;
  //     let facilityId = e.target.value;
  //     setFacilities(facilityName);
  //     setFacilityId(facilityId);
  //   };

  const setQuantity = (e: any, idx: any) => {
    setQty(e.target.value);
    if (e.target.value == 0) {
      setQty(rateCardObj[idx]?.quantity);
      alert("value cannot be zero");
      e.target.value = rateCardObj[idx]?.quantity;
    }
    return;
  };

  console.log(qty, "qty");

  const checkFacility = () => {
    facility.map((res: any) => {
      if (selectedFacility === res?.facility?.facilityId) {
        console.log(res?.facility, "res?.facility");
      }
    });
  };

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
                  Facilites
                </label>
              </div>
              <div className="relative md:w-2/3 ">
                <Controller
                  render={({ field }) => (
                    <select
                      {...field}
                      className="block  py-2 px-4 cursor-pointer appearance-none w-100  border border-gray-200 text-gray-700  pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                      onChange={(e: any) => {
                        setSelectedFacility({
                          label:
                            e.target.options[e.target.options.selectedIndex]
                              .text,
                          value: e.target.value,
                        });
                        setValue("facilities", e.target.value);
                      }}
                    >
                      <option value="none" selected disabled hidden>
                        Select an Option
                      </option>
                      {facility
                        ? facility.map((contest): any => {
                            return (
                              <option value={contest?.facility?.facilityId}>
                                {contest?.facility?.facilityName}
                              </option>
                            );
                          })
                        : ""}
                      {/* <option value="none" selected disabled hidden>
                        Select an Option
                      </option>
                      <option value={123}>New Mexico</option>
                      <option value={112}>Missouri</option>
                      <option value={113}>Texas</option> */}
                    </select>
                  )}
                  name="facilities"
                  control={control}
                  rules={{ required: true }}
                />

                {errors.facilities && errors.facilities.type === "required" && (
                  <p role="alert" className="text-red-500">
                    This is required
                  </p>
                )}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-6 gap-4">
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
                      type="date"
                      className=" focus:ring-indigo-500  focus:border-indigo-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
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
            <div className="col-span-3 flex items-center">
              <div className="md:w-1/3">
                <label className="block text-gray-500 font-bold md:text-right mb-1 md:mb-0 pr-4">
                  Effective Date To
                </label>
              </div>
              <div className="md:w-2/3">
                <Controller
                  render={({ field }) => (
                    <input
                      {...field}
                      type="date"
                      className=" focus:ring-indigo-500 focus:border-indigo-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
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

        <div className="shadow m-auto overflow-hidden border-b border-gray-200 sm:rounded-lg w-full">
          <table className="w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Service Type
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Service Type Name
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Item Code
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
              {facility.map((context: any, idx: any) => {
                if (selectedFacility.value === context?.facility?.facilityId)
                  return (
                    <tr key={context.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {" "}
                        {context?.serviceGroup?.serviceGroupName}
                      </td>
                      {/* <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500"> {context.serviceTypeSubGroup}</td> */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {" "}
                        {context?.serviceSubGroup?.serviceSubGroupName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {" "}
                        {context?.itemDetails?.itemDetailsName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <input
                          type="text"
                          defaultValue={cardData?.itemList?.[0]?.itemPrice}
                          className="w-20 py-1 px-2 rounded-lg "
                          onChange={(e: any) => setPrice(e.target.value)}
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <input
                          type="number"
                          defaultValue={cardData?.itemList?.[0]?.itemQuantity}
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
