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

import { nanoid } from "nanoid";

const RateCard = () => {
  const loggedInUser: any = useAppSelector((state) => state?.loggedInUserInfo);
  const inputRef = useRef(null);
  const [isActive, setIsActive] = useState(true);
  const [rateCards, setRateCards] = useState<any>();
  const [facilityDetails, setFacilityDetails] = useState<any>();
  const [open, setOpen] = useState(false);

  const cancelButtonRef = useRef(null);
  const [facilityId, setFacilityId] = useState();
  const [isLoading, setIsLoading] = useState<any>(false);
  const [selectedFile, setSelectedFile] = useState<any>();
  const [rateCard, setRateCard] = useState<any>();
  const [blobUrl, setBlobUrl] = useState<any>();
  const [invoiceTemplate, setInvoiceTemplate] = useState<any>();
  const [facilityRateCard, setFacilityRateCard] = useState<any>();
  const router = useRouter();

  let data = facilityDetails?.facilityId;
  const getRateCardList = async () => {
    console.log(data, `data`);
    const result = await facilityService.getFacilityRateCardList(data);
    console.log(result, `data123`);
    setFacilityRateCard(result?.data?.facility[0]?.rateCardInfo);
    setInvoiceTemplate(result?.data?.facility[0]?.invoiceTemplate);
    setBlobUrl(result?.data?.facility[0]?.logo);
    setFacilityId(result?.data?.facility[0]?.facilityId);

    // setRateCard(result?.data?.facility[0]?.rateCardInfo);
  };

  async function getRateCards() {
    try {
      const res = await contentService.getRateCard();
      setRateCards(res?.data?.rateCards ?? []);
      console.log("Rate cards list", res?.data?.rateCards);
    } catch (e) {
      const message = `Error Fetching details`;
      console.error(e);
      toast.error(message);
    }
  }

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
    
    imageUploadBloghandler();

    // const result = await facilityService.updateFacilityRatecards(facilityMapSchema, facilityDetails?.facilityId)
  };

  const onSubmitHandler = async (urlBlob: any) => {
    alert("hi")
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
      logo: urlBlob,
      activePaymentGateway: "",
      appId: "",
    };
    if (facilityId) {
      const result = await facilityService.updateFacilityRatecards(
        updateFacilityMapSchema,
        facilityDetails?.facilityId
      );
      if (result?.data?.status == "Success") {
        alert("updated successfully");
        router.push("./");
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
        router.push("./");
      } else {
        alert("failed to update facility");
      }
      console.log(result, `create map request`);
    }
    console.log(facilityMapSchema, "facility schema--->");
    console.log(updateFacilityMapSchema, "update facility schema--->");
  };

  console.log(selectedFile, `selectedfile`);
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
            <select
              multiple={true}
              id="location"
              name="location"
              defaultValue={facilityRateCard?.map((el) => el.rateCardId)}
              value={
                rateCard
                  ? rateCard.map((el) => el.rateCardId)
                  : facilityRateCard?.map((el) => el.rateCardId)
              }
              className="mt-2 w-10/12 block pl-5 pr-10 py-4 text-base capitalize border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
              onChange={(e) => onRateDetailsHandler(e)}
            >
              <option key="0" value={0}>
                Please Select
              </option>

              {rateCards?.map((rateCard: any) => (
                <option key={rateCard?.rateCardId} value={rateCard?.rateCardId}>
                  {rateCard?.rateCardName}
                </option>
              ))}
            </select>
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
    </div>
  );
};
export default RateCard;
