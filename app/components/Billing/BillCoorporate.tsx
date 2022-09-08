//@ts-nocheck
import { InformationCircleIcon, PaperClipIcon } from "@heroicons/react/outline";

import { useRouter } from "next/router";
import { useAppSelector } from "../../redux/hooks";
import blobService from "../../services/blob.service";
import React, { useState, useEffect } from "react";
import employerSettings from "../../services/employer.service";
import Slider from "./slider";
import { nanoid } from "nanoid";
import { MedexOrderStatus } from "../../models/MedexOrder";
import { Sku_Type } from "../../models/MedexSku";
import Loader from "./Loader";
import MedexCombobox from "../../utilities/combobox";
import MedexDocuments from "../../utilities/documents";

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
}: any) => {
  const [show, setShow] = useState(false);
  const [employeeDocuments, setEmployeeDocuments] = useState({});
  const [billInstructions, setBillInstructions] = useState("");
  const [corporateAgreements, setCorporateAgreements] = useState();

  const [blobUrl, setBlobUrl] = useState([]);

  const [loading, setLoading] = useState(false);
  const [agreementPackages, setAgreementPackages] = useState();

  const getItemsOfRateCard = async (employerId: any) => {
    setBillInstructions();
    setCorporateAgreements();
    if (employerId === undefined || employerId === null || employerId === "") {
    } else {
      const getItems = await employerSettings.getEmployerByEmployerId(
        employerId
      );
      console.log(getItems?.data, `getItems`);
      setCorporateAgreements(getItems?.data?.agreement);
    }
  };

  console.log(selectedAgreement, "corporateAgreements");

  useEffect(() => {
    getItemsOfRateCard(apiData?.employerInfo?.employerId);
    setDocumentsRequired(false);
  }, [apiData?.employerInfo?.employerId]);

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const router = useRouter();

  let objOrderId = router.query.orderId;

  console.log(
    loggedInUser?.decodedTokenInfo?.facility?.facilityId,
    objOrderId,
    "logged in user id in billInfo"
  );

  const agreementSelectionhandler = (agreement: any) => {
    setDocumentsRequired(false);
    console.log(agreement, "agreement info for displq");

    tableItemData = [];
    setTableItemData([...tableItemData]);
    setSelectedAgreement({
      agreementId: agreement?.agreementId,
      agreementName: agreement?.agreementName,
    });
    let filterPackages = corporateAgreements?.filter(
      (agreements: any) => agreements?.agreementId === agreement?.agreementId
    );
    setBillInstructions(
      agreement?.billingInstructions
      // ? agreement?.billingInstructions
      // : agreement?.instructionsForBilling
    );
    console.log(
      filterPackages?.flatMap((p) => p.skus),
      `filterPackages`
    );
    apiData.agreementInfo = {
      agreementId: agreement?.agreementId,
      agreementName: agreement?.agreementName,
      sponsorshipPercent: "",
    };
    setDocumentsRequired(filterPackages?.[0]?.supportingDocumentsRequired);
    setAgreementPackages(filterPackages?.flatMap((p) => p.skus));
  };
  console.log(apiData, `documentsRequired`);

  const packageSelectionhandler = (context: any) => {
    console.log(context, `packageSelectionhandler`);

    isCorporateNamesHandler(context);
    //alert(JSON.stringify(selectedAgreement));
  };

  const fileHandler = async (event: any, info: any) => {
    console.log(info, "info data passing blob");
    setLoading(true);
    const file = event.target.files;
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
      documentFor: info?.name,
    });
    setBlobUrl(blobUrl);
    apiData.supportedDocuments = blobUrl;
    setApiSchemaData(apiData);
    setLoading(false);
  };

  console.log(apiData.supportedDocuments, `apiData.supportedDocuments`);

  const isCorporateNamesHandler = (skuInclusion: any) => {
    console.log(tableItemData, skuInclusion, "skuInclusion");

    const item = tableItemData.find(
      (res: any) => res?.itemId === skuInclusion?.packageId
    );
    if (item) {
      confirm("Item already Exists ...!");
      return;
    }

    let objlineItemsSchema = {};
    objlineItemsSchema.itemId = skuInclusion?.packageId;
    objlineItemsSchema.itemName = skuInclusion?.packageName;
    objlineItemsSchema.itemCode = skuInclusion?.skuCode;
    objlineItemsSchema.itemDescription = skuInclusion?.skuDescription;
    objlineItemsSchema.sponsorshipPercent = skuInclusion?.sponsorshipPercent;
    objlineItemsSchema.itemType = skuInclusion?.skuType
      ? skuInclusion?.skuType
      : "package";
    let inclusions: any = [];
    for (let j = 0; j < skuInclusion?.inclusions?.length; j++) {
      let objInclusionsSchema = {};
      objInclusionsSchema.itemId = skuInclusion?.inclusions?.[j]?.itemId;
      objInclusionsSchema.itemName = skuInclusion?.inclusions?.[j]?.itemName;
      objInclusionsSchema.itemCode = skuInclusion?.inclusions?.[j]?.itemCode;
      objInclusionsSchema.itemDescription =
        skuInclusion?.inclusions?.[j]?.itemDescription;
      objInclusionsSchema.itemType = skuInclusion?.inclusions?.[j]?.itemType;
      objInclusionsSchema.status = "";
      objInclusionsSchema.statusLog = [];
      objInclusionsSchema.unitPrice = skuInclusion?.inclusions?.[j]?.itemPrice;
      objInclusionsSchema.quantity = skuInclusion?.inclusions?.[j]?.quantity
        ? skuInclusion?.inclusions?.[j]?.quantity
        : 1;
      objInclusionsSchema.price = skuInclusion?.inclusions?.[j]?.price * 1;
      objInclusionsSchema.group = {
        groupId: skuInclusion?.inclusions?.[j]?.group?.groupId,
        groupName: skuInclusion?.inclusions?.[j]?.group?.groupName,
      };
      objInclusionsSchema.subGroup = {
        subGroupId: skuInclusion?.inclusions?.[j]?.subGroup?.subGroupId,
        subGroupName: skuInclusion?.inclusions?.[j]?.subGroup?.subGroupName,
      };
      objInclusionsSchema.taxInfo = skuInclusion?.inclusions?.[j].taxInfo;
      inclusions.push(objInclusionsSchema);
    }
    objlineItemsSchema.inclusions = inclusions;
    objlineItemsSchema.status = "";
    objlineItemsSchema.statusLog = [];
    objlineItemsSchema.unitPrice = skuInclusion?.packageAmount;
    objlineItemsSchema.quantity = skuInclusion?.quantity
      ? skuInclusion?.quantity
      : 1;
    objlineItemsSchema.price = skuInclusion?.packageAmount * 1;
    objlineItemsSchema.group = {
      groupId: skuInclusion?.skuGroup?.skuGroupId,
      groupName: skuInclusion?.skuGroup?.skuGroupName,
    };
    objlineItemsSchema.subGroup = {
      subGroupId: skuInclusion?.skuSubGroup?.skuSubGroupId,
      subGroupName: skuInclusion?.skuSubGroup?.skuSubGroupName,
    };
    tableItemData.push(objlineItemsSchema);

    setTableItemData([...tableItemData]);
  };
  console.log(tableItemData, `tableItemDat`);

  const showSlider = (e) => {
    setShow(true);
  };

  console.log(apiData?.employerInfo?.employerName, "Full data set");

  return (
    <>
      <div className="w-full py-6">
        <div className="px-4 grid grid-cols-4">
          <div className="col-span-1 text-lg">Agreement</div>

          <div className="col-span-3 sm:grid sm:grid-cols-6 sm:gap-4 sm:items-center">
            <label
              htmlFor="country"
              className="col-span-1 block text-sm font-medium text-gray-700 sm:mt-px sm:pt-2"
            >
              Agreement Name:
            </label>
            {apiData.status === MedexOrderStatus.NEW ||
            apiData.status === MedexOrderStatus.OPEN ? (
              <div className="sm:col-span-3 items-center text-sm text-gray-900">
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
                className="col-span-1 block text-sm font-medium text-gray-700 sm:mt-px sm:pt-2"
              >
                {apiData?.agreementInfo.agreementName}
              </label>
            )}
          </div>

          {console.log(
            apiData?.supportedDocuments,
            billInstructions,
            "bill instruction passsing"
          )}

          {billInstructions?.length > 0
            ? billInstructions?.map((docsInfo: any) => {
                return (
                  <div className="py-4 col-start-2 col-span-3">
                    <div className="sm:flex space-between sm:items-start bg-background p-4 rounded-lg">
                      <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-primary-100 sm:mx-0 sm:h-10 sm:w-10">
                        <InformationCircleIcon
                          className="h-6 w-6 text-primary-900"
                          aria-hidden="true"
                        />
                      </div>
                      <div className="flex-1 mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                        <div
                          as="h3"
                          className="text-lg font-medium leading-6 text-gray-900"
                        >
                          Instructions for Billing
                        </div>
                        <div className="mt-2">
                          <p className="text-sm text-gray-500 capitalize">
                            {docsInfo?.name}{" "}
                            {apiData?.supportedDocuments?.length
                              ? apiData?.supportedDocuments?.map(
                                  (uploadedFile: any) => {
                                    if (
                                      uploadedFile?.documentFor ===
                                      docsInfo?.name
                                    ) {
                                      return (
                                        <div className="flex">
                                          <PaperClipIcon
                                            className="flex-shrink-0 h-5 w-5 text-gray-400 mr-1"
                                            aria-hidden="true"
                                          />
                                          <a href={uploadedFile?.url}>
                                            {uploadedFile?.documentName}
                                          </a>
                                        </div>
                                      );
                                    }
                                  }
                                )
                              : null}
                          </p>
                        </div>
                      </div>

                      <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex">
                        <label className="mt-3 inline-flex w-full justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-base font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:mt-0 sm:w-auto sm:text-sm">
                          <svg
                            className="w-6 h-6"
                            fill="currentColor"
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 20 20"
                          >
                            <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z" />
                          </svg>
                          <span className="px-4 text-sm">
                            Add Supporting Documents
                          </span>
                          <input
                            disabled={
                              apiData?.status == MedexOrderStatus.OPEN ||
                              apiData?.status == MedexOrderStatus.NEW
                                ? false
                                : true
                            }
                            type="file"
                            className="hidden"
                            defaultFile={blobUrl}
                            onChange={(e) => fileHandler(e, docsInfo)}
                          />
                        </label>
                      </dd>
                    </div>

                    {loading ? (
                      <div className="mb-8 ml-4">
                        <Loader />
                      </div>
                    ) : null}
                  </div>
                );
              })
            : null}
          {apiData.supportedDocuments?.length > 0 ? (
            <div className="py-4 col-start-2 col-span-3">
              <dt className="text-sm font-medium text-gray-500">
                Selected Documents
              </dt>
              <MedexDocuments
                array={apiData?.supportedDocuments}
                nameKey={"documentName"}
                urlKey={"url"}
              />
            </div>
          ) : (
            ""
          )}
        </div>

        {selectedAgreement?.agreementId ? (
          <div className="border-t p-4 grid grid-cols-4">
            <div className="col-span-1 text-lg">Package</div>
            <div className="col-span-3 sm:grid sm:grid-cols-6 sm:gap-4 sm:items-center">
              <label
                htmlFor="country"
                className="col-span-1 block text-sm font-medium text-gray-700 sm:mt-px sm:pt-2"
              >
                Add Package
              </label>
              {/*<dt className="text-sm font-medium text-gray-500">Select an Agreement</dt>*/}
              <div className="sm:col-span-3 items-center text-sm text-gray-900">
                <MedexCombobox
                  array={agreementPackages}
                  idKey="packageId"
                  nameKey="packageName"
                  onSelect={packageSelectionhandler}
                  clearOnSelection={true}
                />
              </div>
            </div>
          </div>
        ) : null}

        <Slider show={show} setShow={setShow} tableItemData={tableItemData} />
      </div>
    </>
  );
};
export default BillInfo;
