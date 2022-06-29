// @ts-nocheck

import { Fragment, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { useAppSelector } from "../../redux/hooks";
import contentService from "../../services/content.service";
import facilityService from "../../services/facility.service";
import blobService from "../../services/blob.service";
import Image from "next/image";
import { useRouter } from "next/router";
import iamService from "../../services/iam.service";
import Modal from "../Billing/Modal";

import { nanoid } from "nanoid";
import BillAddItem from "../Billing/BillAddItem";

const RateCard = () => {
  const loggedInUser: any = useAppSelector((state) => state?.loggedInUserInfo);
  const inputRef = useRef(null);
  const [isActive, setIsActive] = useState(true);
  const [rateCards, setRateCards] = useState<any>();
  const [facilityDetails, setFacilityDetails] = useState<any>();
  const [open, setOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const cancelButtonRef = useRef(null);
  const [facilityId, setFacilityId] = useState();
  const [isLoading, setIsLoading] = useState<any>(false);
  const [selectedFile, setSelectedFile] = useState<any>();
  const [rateCard, setRateCard] = useState<any>([]);
  const [blobUrl, setBlobUrl] = useState<any>();
  const [invoiceTemplate, setInvoiceTemplate] = useState<any>();
  const [facilityRateCard, setFacilityRateCard] = useState<any>([]);
  const router = useRouter();
  const [filterData, setFilterData] = useState([]);

  let data = facilityDetails?.facilityId;

  // *********  facility RateCard List *********
  const getRateCardList = async () => {
    console.log(data, `data`);
    const result = await facilityService.getFacilityRateCardList(data);
    console.log(result, `data123`);
    setFacilityRateCard(result?.data?.facility[0]?.rateCardInfo?result?.data?.facility[0]?.rateCardInfo:[]);
    setInvoiceTemplate(result?.data?.facility[0]?.invoiceTemplate);
    setBlobUrl(result?.data?.facility[0]?.logo);
    setFacilityId(result?.data?.facility[0]?.facilityId);
    setRateCard(result?.data?.facility[0]?.rateCardInfo?result?.data?.facility[0]?.rateCardInfo:[]);
    console.log(
      result?.data?.facility[0]?.logo,
      `result?.data?.facility[0]?.logo`
    );

    // setRateCard(result?.data?.facility[0]?.rateCardInfo);
  };
  // **********RateCards list ****************
  async function getRateCards() {
    try {
      const res = await contentService.getRateCard();
      setRateCards(res?.data?.rateCards );
      console.log("Rate cards list in map rate card", res?.data?.rateCards);
    } catch (e) {
      const message = `Error Fetching details`;
      console.error(e);
      toast.error(message);
    }
  }
  console.log("Rate card", rateCards);
  useEffect(() => {
    getRateCards();
    getRateCardList();
  }, [facilityDetails?.facilityId]);

  useEffect(() => {
    (async () => {
      try {
        if (!open) setIsLoading(true);
        if (!loggedInUser?.decodedTokenInfo?.facility?.facilityId || open)
          return;
        const res = await iamService.getFacilityDetails(
          loggedInUser?.decodedTokenInfo?.facility?.facilityId
        );
        setFacilityDetails(res?.data?.facility ?? {});
        console.log("Facility Details:", res?.data);
        setIsLoading(false);
      } catch (e) {
        const message = `Error Fetching details`;
        console.error(e);
        toast.error(message);
      }
    })();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId, open]);

  const onRateDetailsHandler = async (e: any) => {
    let val = [].slice.call(e.target.selectedOptions).map((item) => item.text);
    let itemTypeVal = [].slice
      .call(e.target.selectedOptions)
      .map((item) => item.value);

    const res = val.map(function (v, i) {
      return {
        rateCardName: v,
        rateCardId: itemTypeVal[i],
      };
    });

    setRateCard([...res]);
  };

  const activehandler = (e: any) => {
    let isChecked = e.target.checked;
    setIsActive(isChecked);
  };

  const handleChangeFiles = (event: any) => {
    setSelectedFile(event.target.files[0]);

    // setIsSelected(true);
  };
  const handleOpenFileInput = () => {
    inputRef.current.click();
  };

  const openmodal = async () => {
    setShowModal(true);
  };

  const imageUploadBloghandler = async () => {
    if (selectedFile) {
      const formData = new FormData();
      formData.append("file", selectedFile);
      const photoid = nanoid();
      const data = {
        photoid: photoid,
        thumbnailWidth: 65,
        thumbnailHeight: 65,
        file: formData,
      };
      const uploadResult = await blobService.uploadBlob(data);
      const result = JSON.parse(JSON.stringify(uploadResult));
      setBlobUrl(result.data.data.blobUrl);
      console.log(result, `resultttt`);
      if (result?.data?.status === "Ok") {
        onSubmitHandler(result?.data?.data?.blobUrl);
      } else {
        onSubmitHandler();
      }
    }
  };
  const onSubmit = async (e: any) => {
    if (blobUrl) {
      onSubmitHandler();
    } else {
      imageUploadBloghandler();
    }

    // const result = await facilityService.updateFacilityRatecards(facilityMapSchema, facilityDetails?.facilityId)
  };

  const onSubmitHandler = async (urlBlob: any) => {
    const facilityMapSchema = {
      appId: "",
      facilityId: facilityDetails?.facilityId,
      facilityName: facilityDetails?.facilityName,
      rateCardInfo: rateCard,
      isActive: isActive,
      invoiceTemplate: invoiceTemplate,
      logo: urlBlob,
      activePaymentGateway: "",
    };
    const updateFacilityMapSchema = {
      facilityName: facilityDetails?.facilityName,
      rateCardInfo: rateCard,
      isActive: isActive,
      invoiceTemplate: invoiceTemplate,
      logo: blobUrl,
      activePaymentGateway: "",
      appId: "",
    };
    if (facilityId) {
      console.log(updateFacilityMapSchema, rateCard, `updateFacilityMapSchema`);
      const result = await facilityService.updateFacilityRatecards(
        updateFacilityMapSchema,
        facilityDetails?.facilityId
      );
      //console.log(updateFacilityMapSchema,`update`)
      if (result?.data?.status == "Success") {
        alert("updated successfully");
        router.push("./facility");
      } else {
        alert("failed to update facility");
      }
      console.log(result, `update map request`);
    } else {
      const result = await facilityService.createFacilityRatecards(
        facilityMapSchema,
        facilityDetails?.facilityId
      );
      if (result?.data?.status == "Success") {
        alert("created successfully");
        router.push("./facility");
      } else {
        alert("failed to update facility");
      }
    }
  };

  console.log(selectedFile, `selectedfile`);

  function filterFun(e: any) {
    setFilterData([]);
    searchItems(e);
    
  }

  const searchItems = async (e: any) => {
    e.preventDefault();
    setFilterData([]);
    if (e.target.value) {
      let target = e.target.value;
      const result: any = rateCards.filter((res: any) =>
        res.rateCardName.toLowerCase().includes(target.toLowerCase())
      );
      setFilterData(result);
    }
  };

  const addFilteredItems = async (items: any) => {
   
    let rateCardName = items?.rateCardName;
    let rateCardId = items?.rateCardId;
    
    for (let i = 0; i < rateCard?.length; i++) {
      if (rateCard[i].rateCardId === items?.rateCardId) {
        alert("item Exists");
        return;
      }
    }
    //rateCard.push({rateCardName, rateCardId});

    facilityRateCard.push({ rateCardName, rateCardId });
    setRateCard(facilityRateCard);
    setFilterData([])
  };

  const deleteHandler = async (item: any) => {
    console.log(item, `delete`);
    const dt = facilityRateCard;
    const fltr = dt.filter((e) => e.rateCardId !== item.rateCardId);
    console.log(fltr, "filtered items");
    setFacilityRateCard(fltr);
    setRateCard(fltr);
    // rateCard.splice(item,1)
    // facilityRateCard.splice(item,1)
  };

  console.log(rateCard, `facilityRateCard`);

  return (
    <div className="h-screen shadow sm:rounded-lg">
      {isLoading ? <div className="w-full progress-line"></div> : null}
      <div className="bg-white shadow overflow-hidden sm:rounded-lg sticky top-24">
        <div className="px-4 py-5 sm:px-6 grid grid-cols-2">
          <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center justify-start">
            Facility Rate Cards
          </h3>
          {/* <p className="mt-1 max-w-2xl text-sm text-gray-500">Personal details and application.</p> */}
        </div>
      </div>
      <div>
        <div className="bg-gray-100 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
          <dt className="text-sm font-medium text-gray-500">Facility Name</dt>
          <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
            {facilityDetails?.facilityName || ""}
          </dd>
        </div>
        <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
          <dt className="text-sm font-medium text-gray-500">Facility Id</dt>
          <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
            {facilityDetails?.facilityId || ""}
          </dd>
        </div>
        <div className="bg-gray-100 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
          <dt className="text-sm font-medium text-gray-500">Rate Cards</dt>
          <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
          <input
          id="inputField"
          type="text"
          onChange={(e) => {
            filterFun(e);
          }}
          placeholder="Search Here.."
          className="form-control
        block
        w-full
        px-3
        py-3
        text-base
        font-normal
        text-gray-700
        bg-white bg-clip-padding
        border border-solid border-gray-300
        rounded
        transition
        ease-in-out
        my-5
        ml-2
        focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"
        />
        <ul role="list">
          <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
            <table className="min-w-full divide-y divide-gray-300">
              <tbody className="divide-y divide-gray-200 bg-white">
                {filterData
                  ? filterData.map((eachitems: any) => {
                      return (
                        <li
                          key={eachitems.rateCardId}
                          onClick={() => {
                            addFilteredItems(eachitems);
                          }}
                          className="col-span-1 bg-white rounded-lg cursor-pointer shadow divide-y divide-gray-200 hover:bg-slate-300 active:bg-slate-300 focus:outline-none focus:ring focus:ring-slate-700"
                        >
                          <tr className="">
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              <p>{eachitems?.rateCardName}</p>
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
            {" "}
            <ul role="list">
              <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
              <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
              <table className="min-w-full divide-y divide-gray-300">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                      RateCards
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                      Action
                    </th>
                    
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-200 bg-white">
                
                {facilityRateCard
                      ? facilityRateCard.map((eachitems: any) => {
                          return (
                            
                           <>
                              {facilityRateCard ? (
                                <tr className="">
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    <p>{eachitems?.rateCardName}</p>
                                  </td>
                                  <td>
                                    <button
                                    className="focus:outline-none text-white bg-red-700 hover:bg-red-800 focus:ring-4 focus:ring-red-300 font-medium rounded-lg text-sm px-5 py-2.5 mr-2 mb-2 dark:bg-red-600 dark:hover:bg-red-700 dark:focus:ring-red-900" onClick={() => {
                                deleteHandler(eachitems);
                              }}>delete</button>
                                  </td>
                                </tr>
                              ) : null}
                            </>
                          );
                        })
                      : null}
                    {/* <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                      Name
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                      Title
                    </th> */}
                    
                  
                  
                </tbody>
              </table>
            </div>
                
              </div>
            </ul>
          </dd>
          
        </div>
        <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
          <dt className="text-sm font-medium text-gray-500">
            Invoice Template
          </dt>
          <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
            <input
              defaultValue={invoiceTemplate}
              className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm$"
              onChange={(e) => setInvoiceTemplate(e.target.value)}
            />
          </dd>
        </div>
        <div className="bg-gray-100 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-1 sm:px-6">
          <label
            htmlFor="docattach"
            className="block text-sm font-medium text-gray-700"
          >
            Documents To Attach
          </label>
          <button
            className="px-6 w-32 h-10 text-white rounded-md bg-indigo-600 hover:bg-indigo-700 focus:outline-none"
            onClick={handleOpenFileInput}
          >
            select files
          </button>
          {blobUrl ? (
            <div className="w-70">
              {" "}
              <Image
                src={blobUrl}
                height="100"
                width="100"
                alt="blobUrl"
              />{" "}
            </div>
          ) : selectedFile?.name ? (
            selectedFile.name
          ) : (
            blobUrl
          )}
          <input
            ref={inputRef}
            type="file"
            name="docattach"
            multiple
            id="docattach"
            defaultFile={blobUrl}
            autoComplete="docattach"
            onChange={handleChangeFiles}
            className="mt-1 hidden"
            required
          />
        </div>
        <div className="bg-White px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
          <div className="flex items-center">
            <input
              id="remember-me"
              type="checkbox"
              defaultChecked={isActive}
              //value={itemsArray.active == true ? "checked" : "unchecked"}
              onChange={(e) => activehandler(e)}
              className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
            />
            <label
              htmlFor="remember-me"
              className="ml-2 block text-sm text-gray-900"
            >
              Active
            </label>
          </div>
        </div>
        <div className="bg-White px-4 py-5    ">
          <button
            className=" p-3 px-4 text-white rounded-md bg-indigo-600 hover:bg-indigo-700 focus:outline-none"
            onClick={onSubmit}
          >
            Submit
          </button>
        </div>
      </div>
      <Modal
        title="AddItem"
        onClose={() => setShowModal(false)}
        show={showModal}
      >
        <input
          id="inputField"
          type="text"
          onChange={(e) => {
            filterFun(e);
          }}
          placeholder="Search Here.."
          className="form-control
        block
        w-full
        px-3
        py-3
        text-base
        font-normal
        text-gray-700
        bg-white bg-clip-padding
        border border-solid border-gray-300
        rounded
        transition
        ease-in-out
        my-5
        ml-2
        focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"
        />
        <ul role="list">
          <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
            <table className="min-w-full divide-y divide-gray-300">
              <tbody className="divide-y divide-gray-200 bg-white">
                {filterData
                  ? filterData.map((eachitems: any) => {
                      return (
                        <li
                          key={eachitems.rateCardId}
                          onClick={() => {
                            addFilteredItems(eachitems);
                          }}
                          className="col-span-1 bg-white rounded-lg cursor-pointer shadow divide-y divide-gray-200 hover:bg-slate-300 active:bg-slate-300 focus:outline-none focus:ring focus:ring-slate-700"
                        >
                          <tr className="">
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              <p>{eachitems?.rateCardName}</p>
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
      </Modal>
    </div>
  );
};
export default RateCard;
