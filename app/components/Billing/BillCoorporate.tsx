//@ts-nocheck
import { InformationCircleIcon, PaperClipIcon } from "@heroicons/react/outline";
import { useRouter } from "next/router";
import { useAppSelector } from "../../redux/hooks";
import blobService from "../../services/blob.service";
import React, { useState, useEffect, useRef } from "react";
import { nanoid } from "nanoid";
import { MedexOrderStatus, LineItemStatus, MedexOrderType } from "../../models/MedexOrder";
import Loader from "./Loader";
import MedexCombobox from "../../utilities/combobox";
import AgreementSlider from "./AgreementSlider";
import AlertMesseages from "./AlertMesseages";
import sponsorsService from "../../services/sponsors.service";
import moment from "moment";

const BillInfo = ({
  apiData,
  setTableItemData,
  tableItemData,
  setApiSchemaData,
  setSelectedAgreement,
  selectedAgreement,
  disable,
  documentsRequired,
  setDocumentsRequired,
  setBillInstructions,
  billInstructions
}: any) => {
  const [show, setShow] = useState(false);
  const [employeeDocuments, setEmployeeDocuments] = useState({});
  const [corporateAgreements, setCorporateAgreements] = useState();
  const [blobUrl, setBlobUrl] = useState([]);
  const [agreementData, setAgreementData] = useState("");
  const [loading, setLoading] = useState(false);
  const [agreementPackages, setAgreementPackages] = useState([]);
  const [loader, setLoader] = useState(false)
  const fileInputRef = useRef(null);
  const [fileInputKey, setFileInputKey] = useState(Date.now());

  const getItemsOfRateCard = async (employerId: any) => {
    // setBillInstructions();
    setCorporateAgreements(agreementPackages => []);
    if (employerId) {
      const getItems = await sponsorsService.getAgreementBySponsorId(employerId);
      setCorporateAgreements(getItems?.data?.agreements);
    }
  };

  console.log(billInstructions, corporateAgreements, agreementPackages, blobUrl, "billInstructionsbillInstructions")

  useEffect(() => {
    getItemsOfRateCard(apiData?.employerInfo?.employerId);
    setDocumentsRequired(false);

  }, [apiData?.employerInfo?.employerId]);

  useEffect(() => {
    getAgreementsAfterSaveAsDraft()
  }, [apiData?.agreementInfo?.agreementId])

  // console.log(apiData, "apiDataapiDataapiDataapiDataapiDataapiDataapiDataapiDataapiDataapiDataapiDataapiDataapiDataapiData");

  const getAgreementsAfterSaveAsDraft = async () => {
    setLoader(true)
    const agreement = apiData?.agreementInfo

    if (agreementPackages.length < 1 && apiData?.status == MedexOrderStatus.OPEN) {
      const agreementData = await sponsorsService.getPackagesByAgreementId(
        agreement?.agreementId
      );
      setAgreementPackages(agreementData?.data?.agreement);
      setAgreementData(() => agreement);
      // alert('hi')
    }
    setLoader(false)

  }

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const router = useRouter();

  let objOrderId = router.query.orderId;

  const agreementSelectionhandler = async (agreement: any) => {
    setLoader(true)
    setDocumentsRequired(false);
    // setAgreementData(agreementData => "");
    setBlobUrl(blobUrl => []);
    setTableItemData(tableItemData => []);
    // setAgreementPackages([...[]]);
    setAgreementData({ ...agreement });
    setSelectedAgreement({
      ...selectedAgreement,
      agreementId: agreement?.agreementId,
      agreementName: agreement?.agreementName,
      sponsorshipPercent: agreement?.sponsershipPercentage,
      effectiveFrom: agreement?.effectiveFrom,
      effectiveTo: agreement?.effectiveTo,
      supportingDocuments: agreement?.documents,
      instructionsForBilling: agreement?.instructionsForBilling,
      isActive: agreement?.isActive
    });
    setBillInstructions((billInstructions) => (agreement?.billingInstructions
      ? agreement?.billingInstructions
      : agreement?.instructionsForBilling));

    let agreementInfo = {
      agreementId: agreement?.agreementId,
      agreementName: agreement?.agreementName,
      effectiveFrom: agreement?.effectiveFrom,
      effectiveTo: agreement?.effectiveTo,
      instructionsForBilling: agreement?.instructionsForBilling,
      sponsorshipPercent: agreement?.sponsershipPercentage,
      supportingDocuments: agreement?.documents,
      isActive: agreement?.isActive
    };
    setApiSchemaData((apiData) => ({ ...apiData, agreementInfo: agreementInfo }));

    const getPackages = await sponsorsService.getPackagesByAgreementId(
      agreement?.agreementId
    );
    setAgreementPackages([...getPackages?.data?.agreement]);
    setLoader(false)

  };

  const packageSelectionhandler = async (selectedPackage: any) => {

    isCorporateNamesHandler(selectedPackage);
  };

  const fileHandler = async (event: any, info: any) => {
    let fileInput = event?.target;
    const file = fileInput.files;
    setLoading(true);
    let reader = new FileReader();
    reader?.readAsDataURL(file[0]);
    reader.onload = (e) => {
      const imageData = { file: e.target?.result };
      setEmployeeDocuments(employeeDocuments => imageData);
    };
    const formData = new FormData();
    formData.append("file", file[0]);
    const photoid = nanoid();
    const data = {
      photoid: photoid,
      thumbnailWidth: 65,
      thumbnailHeight: 65,
      file: formData,
    };
    const uploadResult = await blobService.uploadBlob(data);
    const result = JSON.parse(JSON.stringify(uploadResult));
    const check = blobUrl.findIndex((e) => e.documentFor === info?.title)
    console.log("blobUrl11111111", blobUrl)
    if (check > -1) {
      blobUrl.splice(check, 1)
    }
    if (blobUrl?.some((e) => e.documentFor === info?.title)) {
      blobUrl?.map((obj: any) => {
        if (obj?.documentFor === info?.title) {
          obj.url = result?.data?.data?.blobUrl;
          obj.documentName = result?.data?.data?.extraInfo?.fileOriginalName;
        }
      })
    } else {
      blobUrl.push({
        url: result?.data?.data?.blobUrl,
        documentName: result?.data?.data?.extraInfo?.fileOriginalName,
        documentFor: info?.title,
        createdAt: moment(new Date())?.unix(),
        createdBy: loggedInUser?.resourceId
      });
    }

    setBlobUrl(() => blobUrl);
    // apiData.supportedDocuments= blobUrl;
    setApiSchemaData(apiData => ({ ...apiData, supportedDocuments: blobUrl }));
    setLoading(false);
    fileInput.value = null
  };
  console.log(apiData, blobUrl, selectedAgreement, "supportedDocuments-123")
  const [alertMessage, setAlertMessage] = useState("");
  const [open, setOpen] = useState(false);

  const isCorporateNamesHandler = (skuInclusion: any) => {
    const item = tableItemData.find(
      (res: any) => res?.itemId === skuInclusion?.package?.skuId
    );
    if (item) {
      setAlertMessage("Item Already Exist..!");
      setOpen(true);
      return;
    }
    let targetFacilityInfo = {
      facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
    };


    let agreementInfo = {
      aggrementId: apiData?.agreementInfo.agreementId,
      aggrementName: apiData?.agreementInfo.agreementName,
    };


    let inclusions: any = [];
    for (let j = 0; j < skuInclusion?.package?.inclusions?.length; j++) {
      let objInclusionsSchema = {};
      objInclusionsSchema.itemDisplayId = skuInclusion?.package?.inclusions?.[j]?.skuDisplayId;
      objInclusionsSchema.itemId =
        skuInclusion?.package?.inclusions?.[j]?.skuId;
      objInclusionsSchema.itemName =
        skuInclusion?.package?.inclusions?.[j]?.skuName;
      objInclusionsSchema.itemCode =
        skuInclusion?.package?.inclusions?.[j]?.skuCode;
      objInclusionsSchema.departmentInfo = skuInclusion?.package?.inclusions?.[j]?.departmentInfo,
        objInclusionsSchema.sampleTypeInfo = skuInclusion?.package?.inclusions?.[j]?.sampleTypeInfo
      objInclusionsSchema.itemDescription =
        skuInclusion?.package?.inclusions?.[j]?.skuDescription;
      objInclusionsSchema.itemType =
        skuInclusion?.package?.inclusions?.[j]?.skuType;
      objInclusionsSchema.isCombinedTest = skuInclusion?.package?.inclusions?.[j]?.isCombinedTest;
      objInclusionsSchema.isConsentRequired = skuInclusion?.package?.inclusions?.[j]?.isConsentRequired;
      objInclusionsSchema.serviceType = skuInclusion?.package?.inclusions?.[j]?.serviceType;
      objInclusionsSchema.status = LineItemStatus.CREATED;
      objInclusionsSchema.cancelRequestRaised = false,
        objInclusionsSchema.statusLog = [];
      objInclusionsSchema.unitPrice =
        Number(skuInclusion?.package?.inclusions?.[j]?.skuPrice);
      objInclusionsSchema.quantity = skuInclusion?.package?.inclusions?.[j]
        ?.quantity
        ? skuInclusion?.package?.inclusions?.[j]?.quantity
        : 1;
      objInclusionsSchema.price =
        skuInclusion?.package?.inclusions?.[j]?.skuPrice * 1;
      objInclusionsSchema.group = {
        groupId: skuInclusion?.package?.inclusions?.[j]?.skuGroup?.skuGroupId,
        groupName:
          skuInclusion?.package?.inclusions?.[j]?.skuGroup?.skuGroupName,
      };
      objInclusionsSchema.subGroup = {
        subGroupId:
          skuInclusion?.package?.inclusions?.[j]?.skuSubGroup?.skuSubGroupId,
        subGroupName:
          skuInclusion?.package?.inclusions?.[j]?.skuSubGroup?.skuSubGroupName,
      };

      objInclusionsSchema.contrast = skuInclusion?.package?.inclusions?.[j]?.contrast,
        objInclusionsSchema.requiredFilms = skuInclusion?.package?.inclusions?.[j]?.requiredFilms,
        objInclusionsSchema.suggestedScmItems = skuInclusion?.package?.inclusions?.[j]?.suggestedScmItems,
        objInclusionsSchema.filmsUsed = skuInclusion?.package?.inclusions?.[j]?.filmsUsed,
        objInclusionsSchema.taxGroupInfo =
        skuInclusion?.package?.inclusions?.[j].taxGroup ? skuInclusion?.package?.inclusions?.[j].taxGroup : "";
      inclusions.push({...objInclusionsSchema});
    }

    // console.log(agreementData,"agreementData-123456")
    let lineItemsSchema = {
      agreementInfo: agreementInfo,
      itemId: skuInclusion?.package?.skuId,
      itemDisplayId: skuInclusion?.package?.skuDisplayId,
      itemName: skuInclusion?.package?.skuName,
      itemCode: skuInclusion?.package?.skuCode,
      itemDescription: skuInclusion?.package?.skuDescription,
      itemType: skuInclusion?.package?.skuType,
      serviceType: skuInclusion?.package?.serviceType,
      sponsorshipInfo: {
        sponsorship: agreementData?.sponsershipPercentage ? agreementData?.sponsershipPercentage : agreementData?.sponsorshipPercent,
      },
      chargeHeadInfo: {
        chargeHeadId: skuInclusion?.package?.chargeHeadInfo?.chargeHeadId,
        chargeHeadName: skuInclusion?.package?.chargeHeadInfo?.chargeHeadName
      },
      departmentInfo: skuInclusion?.package?.departmentInfo,
      inclusions: inclusions,
      status: LineItemStatus.CREATED,
      cancelRequestRaised: false,
      statusLog: [],
      unitPrice: Number(skuInclusion?.package?.skuPrice),
      quantity: skuInclusion?.package?.quantity
        ? skuInclusion?.package?.quantity
        : 1,
      price: skuInclusion?.package?.skuPrice * 1,
      group: {
        groupId: skuInclusion?.package?.skuGroup?.skuGroupId,
        groupName: skuInclusion?.package?.skuGroup?.skuGroupName,
        sacNumber: skuInclusion?.package?.skuGroup?.sacNumber,
      },
      subGroup: {
        subGroupId: skuInclusion?.package?.skuSubGroup?.skuSubGroupId,
        subGroupName: skuInclusion?.package?.skuSubGroup?.skuSubGroupName,
      },
      netValue: skuInclusion?.package?.skuPrice * (skuInclusion?.package?.quantity
        ? skuInclusion?.package?.quantity
        : 1),
      targetFacilityInfo: targetFacilityInfo,
      taxGroupInfo: skuInclusion?.package?.taxGroup,
    }

    //#region 

    // lineItemsSchema.agreementInfo = agreementInfo;
    // lineItemsSchema.itemId = skuInclusion?.packageId;
    // lineItemsSchema.itemName = skuInclusion?.package?.skuName;
    // lineItemsSchema.itemCode = skuInclusion?.package?.skuCode;
    // lineItemsSchema.itemDescription = skuInclusion?.package?.skuDescription;
    // lineItemsSchema.itemType = skuInclusion?.package?.skuType
    //   ? skuInclusion?.package?.skuType
    //   : "package";
    // lineItemsSchema.sponsorshipInfo.sponsorship =
    //   skuInclusion?.sponsorshipPercent;
    // lineItemsSchema.inclusions = inclusions;
    // lineItemsSchema.status = LineItemStatus.CREATED;
    // lineItemsSchema.statusLog = [];
    // lineItemsSchema.unitPrice = skuInclusion?.package?.skuPrice;
    // lineItemsSchema.quantity = skuInclusion?.quantity
    //   ? skuInclusion?.quantity
    //   : 1;
    // lineItemsSchema.price = skuInclusion?.package?.skuPrice * 1;
    // lineItemsSchema.group = {
    //   groupId: skuInclusion?.package?.skuGroup?.skuGroupId,
    //   groupName: skuInclusion?.package?.skuGroup?.skuGroupName,
    // };
    // lineItemsSchema.subGroup = {
    //   subGroupId: skuInclusion?.package?.skuSubGroup?.skuSubGroupId,
    //   subGroupName: skuInclusion?.package?.skuSubGroup?.skuSubGroupName,
    // };
    // lineItemsSchema.targetFacilityInfo = targetFacilityInfo;


    // let objlineItemsSchema = {};
    // objlineItemsSchema.orderId = router?.query?.orderId;
    // objlineItemsSchema.itemId = skuInclusion?.packageId;
    // objlineItemsSchema.itemName = skuInclusion?.package?.skuName;
    // objlineItemsSchema.itemCode = skuInclusion?.package?.skuCode;
    // objlineItemsSchema.itemDescription = skuInclusion?.package?.skuDescription;
    // objlineItemsSchema.itemType = skuInclusion?.package?.skuType
    //   ? skuInclusion?.package?.skuType
    //   : "package";
    // objlineItemsSchema.sponsorshipPercent = skuInclusion?.sponsorshipPercent;
    // let inclusions: any = [];
    // for (let j = 0; j < skuInclusion?.package?.inclusions?.length; j++) {
    //   let objInclusionsSchema = {};
    //   objInclusionsSchema.itemId =
    //     skuInclusion?.package?.inclusions?.[j]?.skuId;
    //   objInclusionsSchema.itemName =
    //     skuInclusion?.package?.inclusions?.[j]?.skuName;
    //   objInclusionsSchema.itemCode =
    //     skuInclusion?.package?.inclusions?.[j]?.skuCode;
    //   objInclusionsSchema.itemDescription =
    //     skuInclusion?.package?.inclusions?.[j]?.skuDescription;
    //   objInclusionsSchema.itemType =
    //     skuInclusion?.package?.inclusions?.[j]?.skuType;
    //   objInclusionsSchema.status = "";
    //   objInclusionsSchema.statusLog = [];
    //   objInclusionsSchema.unitPrice =
    //     skuInclusion?.package?.inclusions?.[j]?.skuPrice;
    //   objInclusionsSchema.quantity = skuInclusion?.package?.inclusions?.[j]
    //     ?.quantity
    //     ? skuInclusion?.package?.inclusions?.[j]?.quantity
    //     : 1;
    //   objInclusionsSchema.price =
    //     skuInclusion?.package?.inclusions?.[j]?.skuPrice * 1;
    //   objInclusionsSchema.group = {
    //     groupId: skuInclusion?.package?.inclusions?.[j]?.skuGroup?.skuGroupId,
    //     groupName:
    //       skuInclusion?.package?.inclusions?.[j]?.skuGroup?.skuGroupName,
    //   };
    //   objInclusionsSchema.subGroup = {
    //     subGroupId:
    //       skuInclusion?.package?.inclusions?.[j]?.skuGubGroup?.skuSubGroupId,
    //     subGroupName:
    //       skuInclusion?.package?.inclusions?.[j]?.skuSubGroup?.skuSubGroupName,
    //   };
    //   objInclusionsSchema.taxInfo =
    //     skuInclusion?.package?.inclusions?.[j].taxGroupInfo?.taxGroupId;
    //   inclusions.push(objInclusionsSchema);
    // }

    // objlineItemsSchema.inclusions = inclusions;
    // objlineItemsSchema.status = "";
    // objlineItemsSchema.statusLog = [];
    // objlineItemsSchema.unitPrice = skuInclusion?.package?.skuPrice;
    // objlineItemsSchema.quantity = skuInclusion?.quantity
    //   ? skuInclusion?.quantity
    //   : 1;
    // objlineItemsSchema.price = skuInclusion?.package?.skuPrice * 1;
    // objlineItemsSchema.group = {
    //   groupId: skuInclusion?.package?.suGroup?.skuGroupId,
    //   groupName: skuInclusion?.package?.skuGroup?.skuGroupName,
    // };
    // objlineItemsSchema.subGroup = {
    //   subGroupId: skuInclusion?.package?.skuSubGroup?.skuSubGroupId,
    //   subGroupName: skuInclusion?.package?.skuSubGroup?.skuSubGroupName,
    // };
    // objlineItemsSchema.targetFacilityInfo = targetFacilityInfo;
    // objlineItemsSchema.agreementInfo = agreementInfo;
    // console.log("lineItemsSchema",lineItemsSchema)
    //#endregion

    tableItemData.push({...lineItemsSchema});

    setTableItemData([...tableItemData]);
  };

  const showSlider = (e) => {
    setShow(true);
  };

  const deleteDocs = async (uploadedFile) => {
    if (apiData.supportedDocuments?.length > 0) {
      apiData.supportedDocuments?.map((superDoc: any) => {
        if (superDoc?.documentFor === uploadedFile?.documentFor) {
          superDoc.url = null
          superDoc.documentName = null;
        }
      })
      setBlobUrl([...apiData.supportedDocuments]);
    }
    else {
      const newBlobUrl = blobUrl?.filter((value) => value?.documentFor !== uploadedFile.documentFor);
      setBlobUrl(() => newBlobUrl);
    }
  };
  console.log(blobUrl, apiData?.supportedDocuments, "blobUrlblobUrlblobUrl")

  useEffect(() => {
    getAgreementName()
    if (apiData?.supportedDocuments?.length > 0) {
      setBlobUrl(() => apiData?.supportedDocuments);
      console.log(apiData?.supportedDocuments, "apiData?.supportedDocuments1111")
    }
  }, [apiData?.agreementInfo?.agreementName, apiData?.supportedDocuments?.length, billInstructions?.length, blobUrl])

  const getAgreementName = () => {
    if (apiData?.orderType === MedexOrderType.CORPORATE_AGREEMENT && apiData?.status === MedexOrderStatus.OPEN) {
      document.getElementsByName("randomComboBoxUnique")[0].value = apiData?.agreementInfo?.agreementName
    }
    if (apiData?.orderType == MedexOrderType.CORPORATE_AGREEMENT && apiData?.status == MedexOrderStatus.NEW && !apiData?.agreementInfo?.agreementName) {
      document.getElementsByName("randomComboBoxUnique")[0].value = ""
    }

  }
  return (
    <>
      <div className="w-full py-6">
        <div className="px-4 grid grid-cols-4">
          <div className="col-span-1 text-lg">Agreement</div>

          <div className="col-span-3 sm:grid sm:grid-cols-5 sm:gap-5 sm:items-center -mt-3">
            <label
              htmlFor="country"
              className="col-span-1 block text-sm font-medium text-secondary-700 sm:mt-px sm:pt-2"
            >
              Agreement Name:
            </label>
            {apiData.status === MedexOrderStatus.NEW ||
              apiData.status === MedexOrderStatus.OPEN ? (
              <div className="sm:col-span-3 w-[43rem] items-center text-sm text-secondary-900">
                <MedexCombobox
                  array={corporateAgreements}
                  idKey="agreementId"
                  nameKey="agreementName"
                  onSelect={agreementSelectionhandler}
                />
              </div>
            ) : (
              <label
                htmlFor="country"
                className="col-span-2 flex text-sm font-medium text-secondary-700 sm:mt-px sm:pt-2"
              >
                {apiData?.agreementInfo?.agreementName}
              </label>
            )}

          </div>
          {selectedAgreement ? (
            <div>
              <button
                onClick={(e) => showSlider(e)}
                className="underline text-blue-800 mr-1 cursor-pointer"
              >
                Agreement Details
              </button>
            </div>
          ) : null}
          {billInstructions?.length > 0 && (apiData?.status === MedexOrderStatus?.NEW || apiData?.status === MedexOrderStatus?.OPEN) ? (
            <div className="py-4 col-start-2 col-span-3">
              <div className="sm:flex space-between sm:items-start bg-background p-4 rounded-lg">
                <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-primary-100 sm:mx-0 sm:h-10 sm:w-10">
                  <InformationCircleIcon
                    className="h-6 w-6 text-primary-900"
                    aria-hidden="true"
                  />
                </div>
                <div
                  as="h3"
                  className="text-lg font-medium leading-6 text-secondary-900"
                >
                  Instructions for Billing
                </div>
                <div className="px-4 sm:px-6 lg:px-8">
                  <div className="sm:flex sm:items-center"></div>
                  <div className="mt-8 flex flex-col">
                    <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
                      <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
                        <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                          <table className="min-w-full divide-y divide-gray-300">
                            <tbody className="divide-y divide-gray-200 bg-onPrimary">
                              {billInstructions?.map((docsInfo: any) => (
                                <tr key={docsInfo?.name ? docsInfo?.name : docsInfo?.documentName}>
                                  <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-secondary-900 sm:pl-6">
                                    {docsInfo?.title}
                                    {docsInfo?.isDocumentRequired === true ? (
                                      <span>*</span>
                                    ) : null}
                                  </td>

                                  <td className="w-4 px-3 py-4 text-sm text-secondary-500">
                                    {apiData?.supportedDocuments?.length
                                      ? apiData?.supportedDocuments?.map(
                                        (uploadedFile: any) => {
                                          if (
                                            docsInfo?.title === uploadedFile?.documentFor || (uploadedFile?.docsInfo?.documentFor && docsInfo?.docsInfo?.documentFor && uploadedFile?.docsInfo?.documentFor == docsInfo?.docsInfo?.documentFor)
                                          ) {
                                            return (
                                              uploadedFile?.url !== null ? (
                                                <div className="flex">
                                                  <PaperClipIcon
                                                    className="flex-shrink-0 h-5 w-5 text-secondary-400 mr-1"
                                                    aria-hidden="true"
                                                  />
                                                  <a target="_blank" href={uploadedFile?.url}>
                                                    <p className="text-ellipsis overflow-hidden">{uploadedFile?.documentName}</p>
                                                  </a>
                                                  <button
                                                    onClick={(e) =>
                                                      deleteDocs(uploadedFile)
                                                    }
                                                    style={{
                                                      pointerEvents: "initial",
                                                    }}
                                                  >
                                                    <a href="#">
                                                      <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        className="h-6 w-6 fill-error"
                                                        viewBox="0 0 20 20"
                                                      >
                                                        <path
                                                          fillRule="evenodd"
                                                          d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                                                          clipRule="evenodd"
                                                        />
                                                      </svg>
                                                    </a>
                                                  </button>
                                                </div>
                                              ) : null
                                            )

                                          }
                                        }
                                      )
                                      : null}
                                  </td>
                                  <td className="whitespace-nowrap px-3 py-4 text-sm text-secondary-500"></td>
                                  <td className="whitespace-nowrap px-3 py-4 text-sm text-secondary-500">
                                    <label className="mt-3 inline-flex w-full justify-center rounded-md border border-gray-300 bg-onPrimary px-4 py-2 text-base font-medium text-secondary-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:mt-0 sm:w-auto sm:text-sm">
                                      <svg
                                        className="w-6 h-6"
                                        fill="currentColor"
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 20 20"
                                      >
                                        <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z" />
                                      </svg>
                                      <span className="px-3 text-sm">
                                        Supporting Documents
                                      </span>
                                      <input ref={fileInputRef}
                                        disabled={
                                          apiData?.status ==
                                            MedexOrderStatus.OPEN ||
                                            apiData?.status ==
                                            MedexOrderStatus.NEW
                                            ? false
                                            : true
                                        }
                                        type="file"
                                        className="hidden"
                                        defaultFile={blobUrl}
                                        autoComplete="off"
                                        onChange={(e) =>
                                          fileHandler(e, docsInfo)
                                        }
                                      />
                                    </label>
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
              </div>

              {loading ? (
                <div className="mb-8 ml-4">
                  <Loader />
                </div>
              ) : null}
            </div>
          ) : null}

        </div>
        <div className="flex-col col-start-2 col-span-3">
          {apiData?.status === MedexOrderStatus.NEW ||
            apiData?.status === MedexOrderStatus.OPEN ? null : (
            <div className="ml-24 col-start-2 col-span-3">
              <div className="grid space-x-2 min-h-0 md:min-h-full grid-cols-3 ">
                {apiData?.supportedDocuments?.map((uploadedFile: any) => (
                  <div
                    key={uploadedFile?.documentName}
                    className="relative space-x-4 items-center  bg-onPrimary px-3 py-3  focus-within:ring-indigo-500 focus-within:ring-offset-2 hover:border-gray-400"
                  >
                    <div className="flex flex-shrink-0">
                      <PaperClipIcon
                        className="flex-shrink-0 h-5 w-5 text-gray-400 mr-1"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="min-w-5 flex-1">
                      <a href={uploadedFile?.url} target="_blank" className="focus:outline-none">
                        <span className="absolute inset-0" aria-hidden="true" />
                        <p className="text-sm break-normal font-medium text-indigo-900">{uploadedFile?.documentName}</p>
                        {/* <p className="truncate text-sm text-gray-500">{person.role}</p> */}
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}</div>
        {selectedAgreement?.agreementId && (apiData.status === MedexOrderStatus.NEW || apiData.status === MedexOrderStatus.OPEN) ? (
          <div className="border-t p-4 grid grid-cols-4">
            <div className="col-span-1 text-lg">Package</div>
            <div className="col-span-3 sm:grid sm:grid-cols-6 sm:gap-4 sm:items-center">
              <label
                htmlFor="country"
                className="col-span-1 block text-sm font-medium text-secondary-700 sm:mt-px sm:pt-2"
              >
                Add Package
              </label>
              {/*<dt className="text-sm font-medium text-gray-500">Select an Agreement</dt>*/}
              <div className="sm:col-span-3 w-[40rem] items-center text-sm text-secondary-900 ">

                <MedexCombobox
                  array={agreementPackages}
                  idKey="package.skuId"
                  nameKey="package.skuName"
                  onSelect={packageSelectionhandler}
                  clearOnSelection={true}
                />

              </div>
              <div className="mb-6 mr-20">
                {loader ?
                  <Loader />
                  : null

                }
              </div>
            </div>
          </div>
        ) : null}

        {/* <Slider show={show} setShow={setShow} tableItemData={tableItemData} /> */}
        <AgreementSlider
          apiData={apiData}
          show={show}
          setShow={setShow}
          agreementData={selectedAgreement}
        />
      </div>
      <div>
        <AlertMesseages message={alertMessage} open={open} setOpen={setOpen} apiSchemaData={apiData} />
      </div>
    </>
  );
};
export default BillInfo;

