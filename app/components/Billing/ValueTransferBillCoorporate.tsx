//@ts-nocheck
import { InformationCircleIcon, PaperClipIcon } from "@heroicons/react/outline";
import { useRouter } from "next/router";
import { useAppSelector } from "../../redux/hooks";
import blobService from "../../services/blob.service";
import React, { useState, useEffect } from "react";
import { nanoid } from "nanoid";
import { MedexOrderStatus, LineItemStatus } from "../../models/MedexOrder";
import Loader from "./Loader";
import MedexCombobox from "../../utilities/combobox";
import AgreementSlider from "./AgreementSlider";
import AlertMesseages from "./AlertMesseages";
import sponsorsService from "../../services/sponsors.service";
import ValueTransferItemList from "./ValueTransferItemList";
import Message from "./Message";
import { ValueTransferItemStatus } from "../../models/MedexOrder";
import iamService from "../../services/iam.service";

const ValueTransferBillInfo = ({
  apiData,
  setTableItemData,
  tableItemData,
  setApiSchemaData,
  // setSelectedAgreement,
  selectedAgreement,
  disable,
  documentsRequired,
  setDocumentsRequired,
  setBillInstructions,
  billInstructions,
  refundDetailsBank,
  setRefundDetailsBank,
  collectRefundDetails,
  setCollectRefundDetails,
}: any) => {
  const [show, setShow] = useState(false);
  const [employeeDocuments, setEmployeeDocuments] = useState({});
  const [corporateAgreements, setCorporateAgreements] = useState();
  const [blobUrl, setBlobUrl] = useState([]);
  const [agreementData, setAgreementData] = useState("");
  const [loading, setLoading] = useState(false);
  const [agreementPackages, setAgreementPackages] = useState();
  const [modifiedTableItemData, setModifiedTableItemData] = useState([]);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [loaderForPackage, setLoaderForPackage] = useState(false);
  const [selectedItemForValueTransfer, setSelectedItemForValueTransfer] =
    useState([]);

  const getItemsOfRateCard = async (employerId: any) => {
    setBillInstructions();
    setCorporateAgreements();
    if (apiData?.employerInfo?.employerId) {
      const getItems = await sponsorsService.getAgreementBySponsorId(
        employerId
      );
      console.log(getItems?.data?.agreements, `getItems`);
      let allAgreements = getItems?.data?.agreements;
      let agreement: any = {};
      allAgreements?.filter((agg: any) => {
        if (agg.agreementId === apiData?.agreementInfo?.agreementId) {
          agreement = agg;
          return;
        }
      });
      console.log(agreement, "agreement on use effect");
      agreementSelectionhandler(agreement);
      setCorporateAgreements(getItems?.data?.agreements);
    }
  };

  const getTaxAmount = (contest: any, taxGroups: any) => {
    const taxGroup = taxGroups.find(
      (group: any) => group?.taxGroupId === contest?.taxGroupInfo?.taxGroupId
    );
    let totalTaxPer = 0;
    taxGroup?.taxes?.forEach(
      (tax: any) =>
        (totalTaxPer = Number(totalTaxPer) + Number(tax?.taxPercentage))
    );
    return {
      taxAmount: contest?.price * (totalTaxPer / 100),
      taxGroup,
      taxAfterDiscount: Number(
        (Number(contest?.netValue) * (Number(totalTaxPer) / 100)).toFixed(2)
      ),
    };
  };

  useEffect(() => {
    getItemsOfRateCard(apiData?.employerInfo?.employerId);
    setDocumentsRequired(false);
  }, [apiData?.employerInfo?.employerId]);

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const getBankDetails = (e: any) => {
    const { name, value } = e.target;
    // Adding validations for each field
    let newValue = value;
    if (name === "accountName") {
      // Allow only alphabets and spaces
      newValue = value.replace(/[^a-zA-Z\s]/g, "");
    } else if (name === "accountNo") {
      // Allow only numbers
      newValue = value.replace(/\D/g, "");
    } else if (name === "ifsc") {
      // Allow only alphanumeric characters
      newValue = value.replace(/[^a-zA-Z0-9]/g, "");
    } else if (name === "bankName") {
      // Allow only alphabets and spaces
      newValue = value.replace(/[^a-zA-Z\s]/g, "");
    }
    setRefundDetailsBank({
      ...refundDetailsBank,
      [name]: newValue,
    });
  };

  const agreementSelectionhandler = async (agreement: any) => {
    setSelectedItemForValueTransfer(()=>[]);
    apiData.valueTransferInfo = {};
    setDocumentsRequired(false);
    setLoaderForPackage(true);
    setAgreementData("");
    setBlobUrl([]);
    setAgreementData(agreement);
    // setSelectedAgreement({
    //   agreementId: agreement?.agreementId,
    //   agreementName: agreement?.agreementName,
    // });

    setBillInstructions(
      agreement?.billingInstructions
        ? agreement?.billingInstructions
        : agreement?.instructionsForBilling
    );
    const getPackages = await sponsorsService.getPackagesByAgreementId(
      agreement?.agreementId
    );
    console.log(getPackages?.data?.agreement, `filterPackages`);
    // apiData.agreementInfo = {
    //   agreementId: agreement?.agreementId,
    //   agreementName: agreement?.agreementName,
    // };
    // const hunderPercentSponsoredPackages = getPackages?.data?.agreement?.filter(
    //   (item: any) => item?.sponsorshipPercent == 100
    // );
    setAgreementPackages(getPackages?.data?.agreement);
    setLoaderForPackage(false);
  };

  const packageSelectionhandler = (context: any) => {
    isCorporateNamesHandler(context);
  };

  const fileHandler = async (event: any, info: any) => {
    console.log(info, "info data passing blob");
    const file = event.target.files;
    setLoading(true);
    let reader = new FileReader();
    reader.readAsDataURL(file[0]);
    reader.onload = (e) => {
      const imageData = { file: e.target?.result };
      setEmployeeDocuments(imageData);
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
    console.log(result.data.data, `blobyrll`);
    blobUrl.push({
      url: result?.data?.data?.blobUrl,
      documentName: result?.data?.data?.extraInfo?.fileOriginalName,
      documentFor: info?.title,
    });
    setBlobUrl(blobUrl);
    apiData.supportedDocuments = blobUrl;
    setApiSchemaData(apiData);
    setLoading(false);
  };

  const showRefundDetails = async (valueTransferTableData: any) => {
    let totalPackagesAmount = 0;
    let totalVTReqAmount = 0;

    tableItemData?.map((itemData: any) => {
      if (itemData?.valueTransfer === ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED) {
        totalPackagesAmount = totalPackagesAmount + (Number(itemData?.totalAfterDiscount) - Number(itemData?.sponsorshipAmount));
      }
    });
    valueTransferTableData?.map((VTData) => {
      totalVTReqAmount = totalVTReqAmount + (VTData?.totalAfterDiscount - VTData?.sponsorshipAmount);
    });
    console.log("checkamountssss",totalVTReqAmount,totalPackagesAmount  )
    if (
      totalVTReqAmount < totalPackagesAmount && valueTransferTableData?.length > 0
    ) {
      setCollectRefundDetails(true);
    } else {
      setCollectRefundDetails(false);
    }
  };

  const isCorporateNamesHandler = async (skuInclusion: any) => {
    let isAddingSamePackage = false;
    let itemsAllowedForValueTransfer = 0;

    tableItemData?.map((item: any) => {
      if (
        item.valueTransfer === ValueTransferItemStatus.VALUE_TRANSFER_REQUESTED
      ) {
        itemsAllowedForValueTransfer = itemsAllowedForValueTransfer + 1;
      }
    });
    if (selectedItemForValueTransfer?.length >= itemsAllowedForValueTransfer) {
      setAlertMessage(
        `only ${itemsAllowedForValueTransfer} packages selected for value transfer`
      );
      setAlertMessageStatus(true);
      isAddingSamePackage = true;
      return;
    }

    if (
      tableItemData?.some(
        (items: any) => items?.itemId === skuInclusion?.package?.skuId
      )
    ) {
      setAlertMessage("Package Already Exists In The Order");
      setAlertMessageStatus(true);
      isAddingSamePackage = true;
      return;
    }
  
    if (selectedItemForValueTransfer?.length) {
      if (
        selectedItemForValueTransfer?.some(
          (selectedItems: any) =>
            selectedItems?.itemId === skuInclusion?.package?.skuId
        )
      ) {
        setAlertMessage("Package Already Added");
        setAlertMessageStatus(true);
        isAddingSamePackage = true;
        return;
      }
    }

    if (isAddingSamePackage) {
      apiData.valueTransferInfo = {};
      setApiSchemaData(apiData);
      setModifiedTableItemData([]);
      return;
    }

    const item = tableItemData?.find(
      (res: any) => res?.itemId === skuInclusion?.packageId
    );
    if (item) {
      setAlertMessage("Item Already Exist..!");
      setAlertMessageStatus(true);
      return;
    }

    let targetFacilityInfo = {
      facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
    };

    // let agreementInfo = {
    //   aggrementId: apiData?.agreementInfo.agreementId,
    //   aggrementName: apiData?.agreementInfo.agreementName,
    // };

    let inclusions: any = [];
    let objInclusionsSchema = {};

    for (let j = 0; j < skuInclusion?.package?.inclusions?.length; j++) {
      objInclusionsSchema.itemId =
        skuInclusion?.package?.inclusions?.[j]?.skuId;
      objInclusionsSchema.itemName =
        skuInclusion?.package?.inclusions?.[j]?.skuName;
      objInclusionsSchema.itemCode =
        skuInclusion?.package?.inclusions?.[j]?.skuCode;
      (objInclusionsSchema.departmentInfo =
        skuInclusion?.package?.inclusions?.[j]?.departmentInfo),
        (objInclusionsSchema.sampleTypeInfo =
          skuInclusion?.package?.inclusions?.[j]?.sampleTypeInfo);
      objInclusionsSchema.itemDescription =
        skuInclusion?.package?.inclusions?.[j]?.skuDescription;
      objInclusionsSchema.itemType =
        skuInclusion?.package?.inclusions?.[j]?.skuType;
      objInclusionsSchema.serviceType =
        skuInclusion?.package?.inclusions?.[j]?.serviceType;
      objInclusionsSchema.status = LineItemStatus.CREATED;
      (objInclusionsSchema.cancelRequestRaised = false),
        (objInclusionsSchema.statusLog = []);
      objInclusionsSchema.unitPrice =
        skuInclusion?.package?.inclusions?.[j]?.skuPrice;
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

      (objInclusionsSchema.contrast =
        skuInclusion?.package?.inclusions?.[j]?.contrast),
        (objInclusionsSchema.filmsRequired =
          skuInclusion?.package?.inclusions?.[j]?.filmsRequired),
        (objInclusionsSchema.filmsUsed =
          skuInclusion?.package?.inclusions?.[j]?.filmsUsed),
        (objInclusionsSchema.taxGroupInfo = skuInclusion?.package?.inclusions?.[
          j
        ].taxGroup
          ? skuInclusion?.package?.inclusions?.[j].taxGroup
          : "");
      inclusions.push(objInclusionsSchema);
    }

    let lineItemsSchema = {
      agreementInfo:selectedAgreement, //apiData?.agreementInfo,
      itemId: skuInclusion?.package?.skuId,
      itemName: skuInclusion?.package?.skuName,
      itemCode: skuInclusion?.package?.skuCode,
      itemDescription: skuInclusion?.package?.skuDescription,
      itemType: skuInclusion?.package?.skuType,
      serviceType: skuInclusion?.package?.serviceType,
      sponsorshipInfo: {
        sponsorship: agreementData?.sponsershipPercentage,
      },
      inclusions: inclusions,
      status: LineItemStatus.CREATED,
      cancelRequestRaised: false,
      statusLog: [],
      unitPrice: Number(skuInclusion?.package?.skuPrice),
      quantity: skuInclusion?.quantity ? Number(skuInclusion?.quantity) : 1,
      price: skuInclusion?.quantity
        ? Number(skuInclusion?.quantity) *
          Number(skuInclusion?.package?.skuPrice)
        : Number(skuInclusion?.package?.skuPrice),
      customerToPay: 0,
      group: {
        groupId: skuInclusion?.package?.skuGroup?.skuGroupId,
        groupName: skuInclusion?.package?.skuGroup?.skuGroupName,
      },
      subGroup: {
        subGroupId: skuInclusion?.package?.skuSubGroup?.skuSubGroupId,
        subGroupName: skuInclusion?.package?.skuSubGroup?.skuSubGroupName,
      },
      targetFacilityInfo: targetFacilityInfo,
      netValue:
        Number(skuInclusion?.package?.skuPrice) * (skuInclusion?.package?.quantity ? Number(skuInclusion?.package?.quantity)
          : 1),
      sponsorshipAmount : 0,
      totalAfterDiscount:  Number(skuInclusion?.package?.skuPrice) * (skuInclusion?.package?.quantity ? Number(skuInclusion?.package?.quantity)
      : 1),
      taxGroupInfo: {
        taxGroupId: skuInclusion?.package?.taxGroup?.taxGroupId,
        taxGroupName: skuInclusion?.package?.taxGroup?.taxGroupName,
      },
      taxGroup: {},
      taxAmount: 0,
      taxAfterDiscount: 0,
    };

    lineItemsSchema.sponsorshipAmount = (Number(lineItemsSchema?.netValue) * 
    Number(agreementData?.sponsershipPercentage)) /100;

    const taxGroups = (await iamService.getTaxGroups())?.data?.taxGroups;
    const { taxAmount, taxGroup, taxAfterDiscount } = getTaxAmount(
      lineItemsSchema,
      taxGroups
    );

    if (taxAmount || taxAfterDiscount) {
      lineItemsSchema.taxAmount = Number(taxAmount.toFixed(2));
      lineItemsSchema.taxAfterDiscount = Number(taxAfterDiscount.toFixed(2));
      lineItemsSchema.totalAmount =
        skuInclusion?.package?.skuPrice *
          (skuInclusion?.package?.skuQuantity
            ? skuInclusion?.package?.skuQuantity
            : 1) +
        taxAmount;
      lineItemsSchema.totalAmount = Number(lineItemsSchema.totalAmount.toFixed(2));
      lineItemsSchema.netValue = lineItemsSchema?.price + taxAmount;
      lineItemsSchema.netValue = Number(
        Number(lineItemsSchema?.netValue).toFixed(2)
      );

      console.log("dfbjhfh", Number(lineItemsSchema?.netValue) ,lineItemsSchema?.netValue,
      Number(agreementData?.sponsershipPercentage))

      lineItemsSchema.sponsorshipAmount =
        Number(agreementData?.sponsershipPercentage) === 100
          ? Number(lineItemsSchema?.netValue)
          : (Number(lineItemsSchema?.netValue) *
              Number(agreementData?.sponsershipPercentage)) /
            100;
      lineItemsSchema.totalAfterDiscount =
        Number(lineItemsSchema?.totalAfterDiscount) + Number(taxAfterDiscount);
      lineItemsSchema.totalAfterDiscount = Number(
        lineItemsSchema?.totalAfterDiscount.toFixed(2)
      );
      // (skuItem?.sku?.isDiscountApplicable === true &&
      //   skuItem?.sku?.discountPercent &&
      //   !apiData?.discountInfo?.planId
      //   ? skuItem?.sku?.skuPrice * skuItem?.sku?.skuQuantity -
      //   (skuItem?.sku?.skuPrice *
      //     skuItem?.sku?.skuQuantity *
      //     skuItem?.sku?.discountPercent) /
      //   100
      //   : skuItem?.sku?.skuPrice) + taxAfterDiscount
      lineItemsSchema.taxGroup = taxGroup;
    }
    
    lineItemsSchema.sponsorshipAmount = Number(
      (lineItemsSchema?.sponsorshipAmount).toFixed(2)
    );

    lineItemsSchema.customerToPay = Number(
      (
        Number(lineItemsSchema?.netValue) -
        Number(lineItemsSchema?.sponsorshipAmount)
      ).toFixed(2)
    );

    console.log(
      Number(
        (
          Number(lineItemsSchema?.netValue) -
          Number(lineItemsSchema?.sponsorshipAmount)
        ).toFixed(2)
      ),
      Number((lineItemsSchema?.sponsorshipAmount).toFixed(2)),
      lineItemsSchema,
      "sponsor paying amount"
    );

    setModifiedTableItemData([]);

    // let valueTransferLineItem = [];
    // valueTransferLineItem.push(lineItemsSchema);

    let allItemsForValueTransfer = [];

    if (apiData?.valueTransferInfo?.lineItems) {
      allItemsForValueTransfer = apiData?.valueTransferInfo.lineItems;
    }

    allItemsForValueTransfer.push(lineItemsSchema);
    setModifiedTableItemData([...allItemsForValueTransfer]);
    setSelectedItemForValueTransfer(allItemsForValueTransfer);
    showRefundDetails(allItemsForValueTransfer);

    const objValueTransfer = {
      lineItems: allItemsForValueTransfer,
    };
    
    apiData.valueTransferInfo = objValueTransfer;

    setApiSchemaData({...apiData});
    // apiData.valueTransferInfo.lineItems=modifiedTableItemData;
    console.log(
      apiData,
      modifiedTableItemData,
      "data rendering in valuetransfer"
    );
  };

  console.log(modifiedTableItemData, `tableItemData in Valuetransfer`);
  console.log(apiData, "api data in Valuetransfer");
  const showSlider = (e) => {
    setShow(true);
  };
  const deleteDocs = async (uploadedFile: any) => {
    let newBlobUrl = blobUrl?.filter(
      (value: any) => value.url !== uploadedFile.url
    );
    console.log(newBlobUrl, `newBlobUrl`);
    setBlobUrl(newBlobUrl);
    apiData.supportedDocuments = newBlobUrl;
  };
  console.log(apiData?.employerInfo?.employerName, "Full data set");

  return (
    <>
      <div className="w-full py-6">
        <div className="grid grid-cols-4 gap-4 mb-4">
          <div className="col-span-1 text-lg w-16 pl-4">Agreement</div>
          <div className="col-span-3 sm:grid sm:grid-cols-5 sm:gap-5 sm:items-center -mt-3 -ml-20">
            <label
              htmlFor="country"
              className="col-span-1 block text-sm font-medium text-gray-700 sm:mt-px sm:pt-2"
            >
              Agreement Name:
            </label>
            <div className="sm:col-span-3 items-center text-sm text-gray-500 w-4/5 pt-4 text-left font-bold ">
              {apiData?.agreementInfo?.agreementName}
            </div>

            {selectedAgreement ? (
              <div className="col-span-1 w-40 -mt-1 -ml-10">
                <button
                  onClick={(e) => showSlider(e)}
                  className="underline text-blue-800 mr-1 cursor-pointer"
                >
                  Agreement Details
                </button>
              </div>
            ) : null}
          </div>

          {billInstructions?.length > 0 ? (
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
                  className="text-lg font-medium leading-6 text-gray-900"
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
                            <tbody className="divide-y divide-gray-200 bg-white">
                              {billInstructions.map((docsInfo: any) => (
                                <tr key={docsInfo?.name}>
                                  <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                                    {docsInfo?.title}
                                    {docsInfo?.isDocumentRequired === true ? (
                                      <span>*</span>
                                    ) : null}
                                  </td>
                                  <td className="w-4 px-3 py-4 text-sm text-gray-500">
                                    {apiData?.supportedDocuments?.length
                                      ? apiData?.supportedDocuments?.map(
                                          (uploadedFile: any) => {
                                            if (
                                              uploadedFile?.documentFor ===
                                              docsInfo?.title
                                            ) {
                                              return (
                                                <div className="flex">
                                                  <PaperClipIcon
                                                    className="flex-shrink-0 h-5 w-5 text-gray-400 mr-1"
                                                    aria-hidden="true"
                                                  />
                                                  <a
                                                    target="_blank"
                                                    href={uploadedFile?.url}
                                                  >
                                                    <p className="text-ellipsis overflow-hidden">
                                                      {
                                                        uploadedFile?.documentName
                                                      }
                                                    </p>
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
                                              );
                                            }
                                          }
                                        )
                                      : null}
                                  </td>
                                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500"></td>
                                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                    <label className="mt-3 inline-flex w-full justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-base font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:mt-0 sm:w-auto sm:text-sm">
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
                                      <input
                                        type="file"
                                        className="hidden"
                                        defaultFile={blobUrl}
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
        {console.log(selectedAgreement, "selectedAgreement selectedAgreement")}
        {selectedAgreement?.agreementId ? (
          <div className="border-t p-4 grid grid-cols-4 mb-24">
            <div className="col-span-1 text-lg w-10 mt-2">Package</div>
            <div className="col-span-3 sm:grid sm:grid-cols-4 sm:gap-4 sm:items-left ">
              <label
                htmlFor="country"
                className="col-span-1 block text-sm font-medium text-gray-700 sm:mt-px sm:pt-2 -ml-4"
              >
                Add Package
              </label>
              <div className="sm:col-span-3 items-center text-sm text-gray-900 ml-7 w-full">
                <MedexCombobox
                  array={agreementPackages}
                  idKey="packageId"
                  nameKey="package.skuName"
                  onSelect={packageSelectionhandler}
                />
              </div>
              <div className="sm:col-span-1 mr-16 mb-6 items-center text-sm text-gray-900  w-full">
                {loaderForPackage ? <Loader /> : null}
              </div>
            </div>
          </div>
        ) : null}

        {
          <ValueTransferItemList
            apiData={apiData}
            setApiData={setApiSchemaData}
            itemData={selectedItemForValueTransfer}
            setItemData={setSelectedItemForValueTransfer}
            showRefundDetails={showRefundDetails}
          />
        }
        {collectRefundDetails ? (
          <div className="mt-4">
            <div className="text-left px-5">
              <label className="text-sm">
                Refund Mode <span className="text-red-600 pr-2">*</span>
              </label>
              <select
                id="refundMode"
                name="refundMode"
                value={refundDetailsBank?.refundMode}
                onChange={(e) => getBankDetails(e)}
              >
                <option value=""> Select </option>
                <option value="refundable">Refundable</option>
                <option value="nonRefundable">Non-Refundable</option>
              </select>
            </div>

            <Message
              ApiData={apiData}
              refundDetailsBank={refundDetailsBank}
              setRefundDetailsBank={setRefundDetailsBank}
              getBankDetails={getBankDetails}
            />
          </div>
        ) : null}

        <AgreementSlider
         apiData={apiData}
          show={show}
          setShow={setShow}
          agreementData={selectedAgreement}
        />
      </div>
      <div>
        <AlertMesseages
          open={alertMessageStatus}
          setOpen={setAlertMessageStatus}
          message={alertMessage}
        />
      </div>
    </>
  );
};
export default ValueTransferBillInfo;
