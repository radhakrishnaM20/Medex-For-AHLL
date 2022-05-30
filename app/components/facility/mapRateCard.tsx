// @ts-nocheck

import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { useAppSelector } from "../../redux/hooks";
import contentService from "../../services/content.service";
import facilityService from "../../services/facility.service";
import blobService from "../../services/blob.service";
import Image from 'next/image';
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
  const [deleteDialog, setDeleteDialog] = useState(false);
  const cancelButtonRef = useRef(null);
  const [selectedRateCard, setSelectedRateCard] = useState<any>();
  const [isLoading, setIsLoading] = useState<any>(false);
  const [selectedFile, setSelectedFile] = useState<any>();
  const [rateCard, setRateCard] = useState<any>();
  const [blobUrl, setBlobUrl] = useState<any>();
  const [invoiceTemplate, setInvoiceTemplate] = useState<any>();
  const [facilityRateCard, setFacilityRateCard] = useState<any>();
  const router = useRouter();

  const handleChangeFiles = (event: any) => {
    setSelectedFile(event.target.files[0]);

    // setIsSelected(true);
  };
  const handleOpenFileInput = () => {
    inputRef.current.click();
  };

  const imageUploadBloghandler = async () => {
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
    if (result?.status == 201) {
      onSubmitHandler(result.data.data.blobUrl);
    }
  };

  console.log(blobUrl, `blob`);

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
      logo: urlBlob,
      activePaymentGateway: "",
      appId: "",
    };
    if (facilityRateCard) {
      const result = await facilityService.updateFacilityRatecards(
        updateFacilityMapSchema,
        facilityDetails?.facilityId
      );
     if(result?.data?.status == "Success") {
       alert("updated successfully")
       router.push("./")
     }
     else {
       alert("failed to update facility")
     }
      console.log(result, `update map request`);
    } else {
      const result = await facilityService.createFacilityRatecards(
        facilityMapSchema,
        facilityDetails?.facilityId
      );
      if(result?.data?.status == "Success") {
        alert("created successfully")
        router.push("./")
      }
      else {
        alert("failed to update facility")
      }
      console.log(result, `create map request`);
    }
    console.log(facilityMapSchema, "facility schema--->");
    console.log(updateFacilityMapSchema, "update facility schema--->");
  };

  let data = facilityDetails?.facilityId;
  const getRateCardList = async () => {
    console.log(data, `data`);
    const result = await facilityService.getFacilityRateCardList(data);
    setFacilityRateCard(result?.data?.facility[0]?.rateCardInfo);
    setInvoiceTemplate(result?.data?.facility[0]?.invoiceTemplate);
    setBlobUrl(result?.data?.facility[0]?.logo);
    // setRateCard(result?.data?.facility[0]?.rateCardInfo);
  };

  async function getRateCards() {
    try {
      const res = await contentService.getRateCard();
      setRateCards(res?.data?.rateCard ?? []);
      console.log("Rate cards list", res?.data?.rateCard);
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

  function capitalizeString(input: string) {
    const words = input?.split(" ");

    return words
      ?.map((word) => {
        return word[0]?.toUpperCase() + word?.substring(1);
      })
      ?.join(" ");
  }

  async function mapRateCardToFacility() {
    const rateCard = JSON.parse(selectedRateCard);

    const checkExistance = facilityDetails?.rateCards?.find(
      (facilityRateCard: any) =>
        facilityRateCard?.rateCardId === rateCard?.rateCardId
    );
    if (checkExistance) {
      return toast.error(
        `${capitalizeString(
          checkExistance?.rateCardName
        )} is already mapped...!`
      );
    }

    facilityDetails?.rateCards?.push({
      rateCardId: rateCard?.rateCardId,
      rateCardName: rateCard?.rateCardName,
      effectiveFrom: 1650784020 || rateCard?.effectiveFrom,
      effectiveTo: 1650870420 || rateCard?.effectiveTo,
      isActive: rateCard?.active,
    });

    const body = {
      facilityId: facilityDetails?.facilityId,
      rateCards: facilityDetails?.rateCards,
    };

    try {
      const res = await iamService.addOrUpdateFacility(body);

      if (res?.data?.code === "OK") {
        setFacilityDetails(res?.data?.facility ?? {});
        setOpen(false);
        setSelectedRateCard(null);
        toast.success("Successfully rate card mapped to facility...!");
      }
    } catch (e) {
      const message = `Error while mapping rate card to facility...!`;
      console.error(e);
      toast.error(message);
    }
  }

  async function removeRateCardFromFacility() {
    facilityDetails["rateCards"] = facilityDetails?.rateCards?.filter(
      (rateCard: any) => rateCard?.rateCardId != selectedRateCard?.rateCardId
    );

    const body = {
      facilityId: facilityDetails?.facilityId,
      rateCards: facilityDetails?.rateCards,
    };

    try {
      const res = await iamService.addOrUpdateFacility(body);

      if (res?.data?.code === "OK") {
        setFacilityDetails(res?.data?.facility ?? {});
        setDeleteDialog(false);
        setSelectedRateCard(null);
        toast.success("Successfully rate card removed from facility...!");
      }
    } catch (e) {
      const message = `Error while removing rate card from facility...!`;
      console.error(e);
      toast.error(message);
    }
    console.log(facilityDetails);
  }

  const onSubmit = async (e: any) => {
    imageUploadBloghandler();

    // const result = await facilityService.updateFacilityRatecards(facilityMapSchema, facilityDetails?.facilityId)
  };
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
          <div className="flex items-center justify-end">
            <button
              className=" p-2 text-white rounded-md bg-indigo-600 hover:bg-indigo-700 focus:outline-none"
              onClick={() => {
                getRateCards();
                setOpen(true);
              }}
            >
              Map Rate Card
            </button>
          </div>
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
          {blobUrl ? <Image src={blobUrl} height={200}
                width={100} alt="blobUrl"/> : selectedFile?.name ? selectedFile.name : blobUrl}
          
          {/* {selectedFile?.name ? selectedFile.name : blobUrl} */}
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

      <Transition.Root show={open} as={Fragment}>
        <Dialog
          as="div"
          className="fixed z-30 inset-0 overflow-y-auto"
          initialFocus={cancelButtonRef}
          onClose={() => {
            setOpen(false);
            setSelectedRateCard(null);
          }}
        >
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <Dialog.Overlay className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
            </Transition.Child>

            {/* This element is to trick the browser into centering the modal contents. */}
            <span
              className="hidden sm:inline-block sm:align-middle sm:h-screen"
              aria-hidden="true"
            >
              &#8203;
            </span>
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              enterTo="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 sm:scale-100"
              leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            >
              <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle w-4/12 ">
                <form className=" flex flex-col items-center justify-center  space-y-8 divide-y divide-gray-200 ">
                  <div className="space-y-8 divide-y divide-gray-200 w-full">
                    <div className="">
                      <div className=" sm:ml-10 sm:mt-6 sm:mr-8 sm:mb-2">
                        <div className="flex justify-center items-center ">
                          <h3 className="text-2xl leading-6 font-medium text-gray-900">
                            Map Rate Card to Facility
                          </h3>
                        </div>
                      </div>
                      {/* <hr className="border border-gray-400 ml-10 mr-10" /> */}
                      <div className="mt-6 w-full gap-y-6 gap-x-4 sm:grid-cols-4 sm:mr-10 sm:ml-10 sm:mb-10 space-y-3">
                        <div>
                          <label
                            htmlFor="location"
                            className="block text-sm font-medium text-gray-700"
                          >
                            Choose Rate Card
                            <span className="text-red-700 text-base">*</span>
                          </label>
                          <select
                            id="location"
                            name="location"
                            // value={true}
                            className="mt-1 w-10/12 block pl-3 pr-10 py-2 text-base capitalize border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                            onChange={(e) =>
                              setSelectedRateCard(e.target.value)
                            }
                          >
                            <option key="0" value={0}>
                              Please Select
                            </option>
                            {rateCards?.map((rateCard: any) => (
                              <option
                                key={rateCard?.rateCardId}
                                value={JSON.stringify(rateCard)}
                              >
                                {rateCard?.rateCardName}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="w-10/12 pt-6 flex space-x-3 ">
                          <button
                            type="button"
                            onClick={() => {
                              setOpen(false);
                              setSelectedRateCard(null);
                            }}
                            className="inline-flex items-center justify-center w-1/2 px-4 py-2 border border-gray-300 shadow-sm text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                          >
                            Cancel
                          </button>
                          {!selectedRateCard || selectedRateCard == 0 ? (
                            <button
                              type="button"
                              disabled
                              className="inline-flex items-center w-1/2 justify-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                            >
                              Add
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => mapRateCardToFacility()}
                              className="inline-flex items-center w-1/2 justify-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >
                              Add
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition.Root>
      <Transition.Root show={deleteDialog} as={Fragment}>
        <Dialog
          as="div"
          className="fixed z-30 inset-0 overflow-y-auto"
          initialFocus={cancelButtonRef}
          onClose={() => {
            setDeleteDialog(false);
            setSelectedRateCard(null);
          }}
        >
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <Dialog.Overlay className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
            </Transition.Child>

            {/* This element is to trick the browser into centering the modal contents. */}
            <span
              className="hidden sm:inline-block sm:align-middle sm:h-screen"
              aria-hidden="true"
            >
              &#8203;
            </span>
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              enterTo="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 sm:scale-100"
              leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            >
              <div className="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                <div className="flex items-start justify-between p-3 border-b border-solid border-blueGray-200 rounded-t">
                  <div className="flex">
                    <div
                      className={`mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 bg-red-200 rounded-full sm:mx-0 sm:h-10 sm:w-10`}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6 text-red-600"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </div>
                    <h5 className="text-xl flex items-center ml-1 justify-center font-medium leading-normal text-gray-800">
                      Remove Rate Card
                    </h5>
                  </div>

                  <button
                    type="button"
                    className="btn-close box-content mr-5 mt-1 w-4 h-4 p-1 text-black border-none rounded-none opacity-50 focus:shadow-none focus:outline-none focus:opacity-100 hover:text-black hover:opacity-75 hover:no-underline"
                    onClick={() => {
                      setDeleteDialog(false);
                      setSelectedRateCard(null);
                    }}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-6 w-6"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4 mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                  Are you sure you want to remove{" "}
                  <b>{capitalizeString(selectedRateCard?.rateCardName)}</b> rate
                  card?
                </div>
                <div className="bg-gray-50 p-4  sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="button"
                    className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm"
                    onClick={() => removeRateCardFromFacility()}
                  >
                    Delete
                  </button>

                  <button
                    type="button"
                    className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                    onClick={() => {
                      setDeleteDialog(false);
                      setSelectedRateCard(null);
                    }}
                    ref={cancelButtonRef}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition.Root>
    </div>
  );
};
export default RateCard;
