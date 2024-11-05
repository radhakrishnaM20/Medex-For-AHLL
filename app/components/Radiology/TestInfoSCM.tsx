//@ts-nocheck

import React from "react";
import { Fragment, useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import { PREFERENCE_TYPES } from "../../constants";
import scmService from "../../services/scm.service";
import radiologyService from "../../services/radiology.service";
import { toast } from "react-toastify";
import { RadiologyStatus } from "../../schemaFiles/radiologySchema";
import Loader from "./Loader";
const TestInfoSCM = ({
  radiologyData,
  setRadiologyData,
  apiBody,
  setReversedReportNotes,
}: any) => {
  const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  const [variantId, setVariantId] = useState<any>();
  const [availableQuantity, setAvailableQuantity] = useState(0);
  const [selectedUsedFilemTypes, setSelectedUsedFilemTypes] = useState("")
  const [loading, setLoading] = useState(false)
  const [usedFilmType, setUsedFilmType] = useState({
    id: 0,
    item_Name: "",
  });
  const [buttonHide, setButtonHide] = useState(false);
  const [quantityButtonHide, setQuantityButtonHide] = useState(false);
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [open, setOpen] = useState(false);
  const [usedFilms, setUsedFilms] = useState();
  const [consumedQantityCount, setConsumedQantityCount] = useState(0);
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences, radiologyData?.scmItemsUsed?.length, usedFilms, availableQuantity, usedFilmType]);
  const getAhllAppScopes = async () => {
    if (userPreferences?.length > 0) {
      let preferneces = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      setOneHubUserPreferences(preferneces);
    }
  };
  // console.log(
  //   oneHubUserPreferences?.preferenceInfo?.radiologyActions?.config
  //     ?.isRadiologyScmConsumeEnable,
  //   "cfgdvhsn"
  // );
  const selectingFilmType = async (e: any) => {
    e.preventDefault()
    // console.log("filmsss", e);
    setLoading(true);
    setUsedFilmType(e.target.selectedOptions?.[0]?.innerText);
    setSelectedUsedFilemTypes(e.target.value)
    let filters = {};

    filters["location_id"] =
      loggedInUser?.decodedTokenInfo?.facility?.facilityId;
    let scm_item_ids: any = [];
    scm_item_ids.push(e.target.value);
    if (scm_item_ids.length > 0)
      filters["item_variant_id"] = scm_item_ids.toString();
    filters["department_id"] = radiologyData?.departmentInfo?.departmentId;

    // console.log("filters scm quantity", filters);
    let scmData: any;
    await scmService
      .availableQuantity(filters)
      .then((response: any) => {
        // console.log("response", response);
        //response?.data?.available?.[0]?.available_quantity
        // item_variant_id
        scmData = response?.data?.available?.[0];
        setAvailableQuantity(
          response?.data?.available?.[0]?.available_quantity
        );
        setVariantId(response?.data?.available?.[0]?.item_variant_id);

        // console.log(scmData, response, "api response scm");
        // const message = "Updated Successfully";
        // toast.success(message);
      })
      .catch((err) => {
        // console.log("error", err);
        const message = `Error Fetching Data`;
        toast.error(message);
      });

    // console.log("getScmData", scmData);
    if (e.target.value?.lenght > 0 && e.target.value <= availableQuantity) {
      setUsedFilms(() => e.target.value);
    } else {
      // setUsedFilms(() => e.target.value);
      // Display an error message if the entered quantity is invalid.
      // console.log("Invalid quantity entered");
    }
  };

  // console.log("radiology data auto consumption", radiologyData, apiBody);

  const updateFilmsUsed = async () => {

    // setUsedFilmType(null);
    if (usedFilms > 0 && usedFilmType?.item_Name !== "") {
      // console.log("consumption update", availableQuantity, radiologyData);

      let tempApiBody: any = {};

      tempApiBody = {
        order_id: apiBody?.orderInfo?.orderId,
        patient_id: apiBody?.customerInfo?.appUserDisplayId,
        location_id: apiBody?.facilityInfo?.facilityId,
        fulfillment_id: apiBody?.fulfillmentId,
        consumptions: [
          {
            item_variant_id: Number(variantId),
            consumed_quantity: Number(usedFilms),
            department_id: radiologyData?.departmentInfo?.departmentId
              ? radiologyData?.departmentInfo?.departmentId
              : apiBody?.departmentInfo?.departmentId,
          },
        ],
      };
      // console.log("tempApiBody", tempApiBody);

      await scmService
        .consumeInventory(tempApiBody)
        .then((res: any) => 
        console.log(res, "scm response")
        )
        .then((response: any) => {
          toast.success("Updated Successfully");
        })
        .catch((err: any) => {
          const message = `Error Updating films used`;
          toast.error(message);
        });

      let ScmItem: any = {
        scmItemId: String(variantId),
        scmItemName: usedFilmType,
        quantity: Number(usedFilms),
      };

      // console.log(ScmItem, apiBody, "ScmItemScmItem");
      // apiBody?.scmItemsUsed?.scmItemName !== ""
      apiBody?.scmItemsUsed?.push(ScmItem);
      let radiologyData = apiBody;
      // console.log("apiBody.ScmItem", apiBody);
      await radiologyService.addRadiologyReport({ radiologyData });
      const getData = await radiologyService.radiologyTestByReportId(
        apiBody?.reportId
      );
      setRadiologyData({ ...getData });
      let reportNotes = getData?.reportNotes;
      setReversedReportNotes([...reportNotes]?.reverse());

      // setUsedFilmType((films: any) => ({ ...films, id: 0, item_Name: "" }));
      toast.success("quantity added successfully")

    }
    // else {
    //   toast.error("Enter Valid Quantity and Try Again");
    // }
    setAvailableQuantity((prevQuantity) => prevQuantity - usedFilms);

    setUsedFilms("");
    setSelectedUsedFilemTypes("")
   setAvailableQuantity(0)
  };

  // console.log(usedFilms, "usedFilms");

  const filmsUsed = (e: any) => {
    // console.log("value items consumes input", e.target.value);

    setConsumedQantityCount(() => e?.target?.value)
    if (e.target.value > 0 && e.target.value <= availableQuantity) {
      setUsedFilms(() => e.target.value);
    }
    if (e.target.value > availableQuantity) {
      toast.error("Enter Valid Quantity and Try Again");
    }

  };

  return (
    <>
      {
        radiologyData?.suggestedScmItems?.length > 0 ?
          <div className="m-10">
            <div className="flex mx-auto items-center gap-x-8 gap-y-10 sm:max-w-xl sm:grid-cols-6 sm:gap-x-10 lg:mx-0 lg:max-w-none lg:grid-cols-5">
              <div className="relative">
                <h5>
                  Films Required :{" "}
                  {radiologyData?.requiredFilms ? radiologyData?.requiredFilms : "NA"}
                </h5>
              </div>
              <div className="flex relative pr-4">
                <select
                  name=""
                  id=""
                  value={selectedUsedFilemTypes}
                  className=" cursor-pointer bg-white divide-y divide-gray-100 rounded-lg shadow w-44 dark:bg-gray-700"
                  onChange={(e) => selectingFilmType(e)}
                >

                  <option value="Select Template" hidden>
                    Select Film Type
                  </option>
                  {/* )} */}
                  {radiologyData?.suggestedScmItems?.map((list: any) => (
                    <option value={list?.id}>{list?.item_name}</option>
                  ))}
                </select>
              </div>

              {availableQuantity || radiologyData?.suggestedScmItems ? (
                <div className="relative">
                  <label
                    htmlFor="filmsUsed"
                    className="absolute -top-2 left-2 inline-block bg-white px-1 text-xs font-medium text-gray-900"
                  ></label>
                  {radiologyData?.suggestedScmItems ? (
                    <>
                      <input
                        disabled={
                          radiologyData?.status === "cancelled"
                        }
                        value={usedFilms}
                        type="text"
                        name="filmsUsed"
                        min="0"
                        max={availableQuantity}
                        id="filmsUsed"
                        className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                        placeholder={radiologyData?.suggestedScmItems?.noOfFilmsUsed}
                        onChange={(e) => filmsUsed(e)}
                        onKeyPress={(e) => {
                          // Allow only numbers and the Backspace key
                          if (e.key !== 'Backspace' && isNaN(e.key)) {
                             e.preventDefault();
                          }
                        }}
                      />
                      <span>Max Quantity :- {availableQuantity}</span>
                    </>
                  ) : (
                    <>
                      <input
                        disabled={radiologyData?.status === "cancelled"}
                        value={usedFilms}
                        type="number"
                        name="filmsUsed"
                        id="filmsUsed"
                        className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                        placeholder="Films Used"
                        onChange={(e) => filmsUsed(e)}
                        onKeyPress={(e) => {
                          // Allow only numbers and the Backspace key
                          if (e.key !== 'Backspace' && isNaN(e.key)) {
                            e.preventDefault();
                          }
                        }}
                      />
                      <span>Max Quantity :- {availableQuantity}</span>
                    </>
                  )}
                </div>
              ) : null}

              {
                usedFilms?.length > 0 ?
                  <div className="relative">
                    <button
                      type="button"
                      onClick={updateFilmsUsed}
                      disabled={(usedFilms <= 0 || consumedQantityCount <= availableQuantity) ? false : true}
                      // disabled={RadiologyStatus.PENDING === radiologyData?.status || usedFilms === 0 || usedFilmType === null}
                      className="float inline-flex m-4  p-4 items-center  py-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                    >
                      Consume Items
                    </button>
                  </div> : null
              }

            </div>

            {radiologyData?.scmItemsUsed?.length > 0 ? (
              <div>
                {/* {console.log(
                  "radiologyData?.scmItemsUsed",
                  radiologyData?.scmItemsUsed
                )} */}
                <table className="w-72 p-2 m-1 divide-gray-200">
                  <thead className="w-72 bg-gray-100">
                    <tr>
                      <th
                        scope="col"
                        className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                      >
                        Item Name
                      </th>
                      <th
                        scope="col"
                        className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                      >
                        Used Quantity
                      </th>
                    </tr>
                  </thead>
                  {radiologyData?.scmItemsUsed.map((item: any) => (
                    <tbody className="bg-onPrimary divide-y divide-gray-200">
                      <tr>
                        <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item?.scmItemName}
                        </td>
                        <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item?.quantity}
                        </td>
                      </tr>
                    </tbody>
                  ))}
                </table>
              </div>
            ) : null}
          </div> : null
      }
    </>

  );
};

export default TestInfoSCM;
