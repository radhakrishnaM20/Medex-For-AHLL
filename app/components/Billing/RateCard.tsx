import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import conetnt from "../../services/content.service";
import { useRouter } from "next/router";
import Router from "next/router";

function RateCard() {
  const [cardData, setCardData] = useState();
  const router = useRouter();
  const rateCardId = router.query?.rateCardId;
  console.log(rateCardId, "ratecardId");
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  console.log(
    loggedInUser?.decodedTokenInfo?.facility?.facilityId,
    "facility id"
  );

  //   const getRateCardById = async () => {
  //     const cardData = await itemMaster.getRateCardById(
  //       "3fece4a9-944e-4585-a568-03dac7697567"
  //     );
  //     console.log(cardData, "cardDAta in rate card");
  //   };
  let rateCardIdSchema = {
    rateCardId: rateCardId,
  };

  const getCardDataById = async () => {
    const cardData = await conetnt.getRateCardById(rateCardIdSchema);
    setCardData(cardData?.data?.rateCard);
    console.log(cardData?.data?.rateCard, "service DAta");
  };

  //   const getItemServiceById = async () => {
  //     const getServiceData=await conetnt.getItemServiceById()
  //   };
  useEffect(() => {
    // getRateCardById();
    getCardDataById();
  }, []);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();
  const onSubmit = async (e: any) => {
    // e.preventDefault();

    console.log(`ItemSchema`, rateCardSchema);
    try {
      await conetnt.createRateCard(rateCardSchema).then((res) => {
        if (res.data.status === "Success" && res.data.message === "ok") {
          setTimeout(() => {
            Router.push("../billing/ratecardlist");
          }, 1000);
        }
      });
    } catch (err) {
      console.log(err);
    }
  };
  //   console.log(cardData?.rateCardName, "card Dataaaaa");

  const [cardName, setCardName] = useState("");
  const [facilities, setFacilities] = useState("");
  const [facilityId, setFacilityId] = useState();
  const [dateFrom, setDateFrom] = useState();
  const [dateTo, setDateTo] = useState();
  const [price, setPrice] = useState();
  const [qty, setQty] = useState();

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

  const getFacilities = (e: any) => {
    let facilityName = e.target.options[e.target.options.selectedIndex].text;
    let facilityId = e.target.value;
    setFacilities(facilityName);
    setFacilityId(facilityId);
  };

  const setQuantity = (e: any, idx: any) => {
    setQty(e.target.value);
    if (e.target.value == 0) {
      alert("value cannot be zero");
      e.target.value = rateCardObj[idx]?.quantity;
    }
    return;
  };

  console.log(qty, "qty");

  const rateCardSchema = {
    rateCardName: cardName,
    itemList: [
      {
        itemId: "1541f48d-bbea-4167-a17d-56130d211be5",
        itemPrice: price,
        itemQuantity: qty,
        itemDetails: {
          itemDetailsId: "4036e469-1385-46f5-ac3b-d77aabd9abea",
          itemDetailsName: "x-ray",
        },
      },
    ],
    effectiveFrom: dateFrom,
    effectiveTo: dateTo,
    active: true,
    createdBy: "45032424-9b5b-475f-97ec-41439c23e804",
    facility: {
      facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      facilityName: facilities,
    },
  };

  //   const postRateCardData = () => itemMaster.createRateCard(rateCardSchema);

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
                <input
                  className=" appearance-none border-2 border-gray-200 rounded w-100 py-2 px-4 text-gray-700 leading-tight focus:outline-none focus:bg-white focus:border-purple-500"
                  id="inline-full-name"
                  type="text"
                  defaultValue={cardData?.rateCardName}
                  {...register("rateCardName", {
                    required: true,
                    maxLength: 30,
                  })}
                  onChange={(e) => setCardName(e.target.value)}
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
                <select
                  className="block  py-2 px-4 cursor-pointer appearance-none w-100  border border-gray-200 text-gray-700  pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                  id="grid-state"
                  {...register("facilities", {
                    required: true,
                  })}
                  onChange={(e) => {
                    getFacilities(e);
                  }}
                >
                  {" "}
                  <option hidden>{cardData?.facility?.facilityName}</option>
                  <option value={1}>New Mexico</option>
                  <option value={2}>Missouri</option>
                  <option value={3}>Texas</option>
                </select>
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
                <input
                  {...register("fromDate", {
                    required: true,
                  })}
                  defaultValue={cardData?.effectiveFrom}
                  onChange={(e: any) => setDateFrom(e.target.value)}
                  type="date"
                  className=" focus:ring-indigo-500  focus:border-indigo-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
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
                <input
                  {...register("toDate", {
                    required: true,
                  })}
                  defaultValue={cardData?.effectiveTo}
                  onChange={(e: any) => setDateTo(e.target.value)}
                  type="date"
                  className=" focus:ring-indigo-500 focus:border-indigo-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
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
              {rateCardObj.map((context: any, idx: any) => {
                return (
                  <tr key={context.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {" "}
                      {context.serviceTypeGroup}
                    </td>
                    {/* <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500"> {context.serviceTypeSubGroup}</td> */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {" "}
                      {context.fecility}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {" "}
                      {context.itemDetails}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <input
                        type="text"
                        className="w-20 py-1 px-2 rounded-lg "
                        onChange={(e: any) => setPrice(e.target.value)}
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <input
                        type="number"
                        defaultValue={context?.quantity}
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
