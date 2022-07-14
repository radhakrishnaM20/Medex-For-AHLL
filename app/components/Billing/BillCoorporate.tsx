//@ts-nocheck
import style from "./Billing.module.css";
// import AppUserId from "../../services/getAppUserId.service";
import { useRouter } from "next/router";
import { useAppSelector } from "../../redux/hooks";
import blobService from "../../services/blob.service";
import React, { useState, useEffect } from "react";
import employerSettings from "../../services/employer.service";
import Slider from "./slider";
import { nanoid } from "nanoid";
import { MedexOrderStatus } from "../../models/MedexOrder";
import { CheckCircleIcon, ChevronRightIcon } from '@heroicons/react/solid'
import Link from 'next/link'
import { Sku_Type } from "../../models/MedexSku";


const BillInfo = ({ apiData, setTableItemData, tableItemData, setApiSchemaData, setSelectedAgreement, disable
}: any) => {

  const [show, setShow] = useState(false)
  const [employeeDocuments, setEmployeeDocuments] = useState({});
  const [billInstructions, setBillInstructions] = useState()
  const [corporateAgreements, setCorporateAgreements] = useState();
  let employerName = apiData?.employerInfo?.employerName;
  console.log(apiData, `apiData Coarporate Component`)

  const getItemsOfRateCard = async (employerId: any) => {
    // setTableItemData([])
    setBillInstructions()
    setCorporateAgreements();
    if (employerId === undefined || employerId === null || employerId === '') { }
    else {
      const getItems = await employerSettings.getEmployerByEmployerId(employerId)
      console.log(getItems?.data?.agreement, `getItems`)
      setCorporateAgreements(getItems?.data?.agreement)
      employerName = getItems?.data?.agreement?.[0]?.employerInfo?.employerName;
      apiData.employerInfo.employerName=employerName;
      setApiSchemaData(apiData);
     // alert(employerName);
     console.log(corporateAgreements?.filter((empName)=>empName.employerInfo.employerId===apiData?.employerInfo?.employerId),"getItems");
    }
  }
//alert(apiData?.employerInfo?.employerId);
  console.log(apiData, "api data in corporate")

  useEffect(() => {
    // alert(apiData?.employerInfo?.employerId);
    getItemsOfRateCard(apiData?.employerInfo?.employerId);

  }, [apiData?.employerInfo?.employerId])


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



  const fileHandler = async (event: any) => {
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
    console.log(result.data.data.blobUrl, `blobyrll`)
    setBlobUrl(result.data.data.blobUrl);
  };
  console.log(employeeDocuments, `tableitemdata`)

  const isCorporateNamesHandler = (contest: any, skuInclusion: any) => {
    setSelectedAgreement([contest])

    apiData.rateCardInfo.rateCardId = null;
    apiData.rateCardInfo.rateCardName = null;
    tableItemData = [];
    setTableItemData([...tableItemData]);

    setBillInstructions(contest?.instructionsForBilling)
    console.log(contest, `employerInfo`)
    apiData.agreementInfo.agreementId = contest?.agreementId;
    apiData.agreementInfo.agreementName = contest?.agreementName
    apiData.agreementInfo.sponsorshipPercent = contest?.sponsorshipPercent;
    apiData.employerInfo.employerName = contest?.employerInfo?.employerName;
    console.log(skuInclusion, `itemdetails`)


    if (Sku_Type.PACKAGE === skuInclusion?.skuType) {
      console.log(skuInclusion.inclusions, "inclusions");
      for (let ins = 0; ins < skuInclusion?.inclusions?.length; ins++) {
        let objlineItemsSchema = {};
        objlineItemsSchema.packageId = skuInclusion?.skuId;
        objlineItemsSchema.packageName = skuInclusion?.skuName;
        objlineItemsSchema.itemId = skuInclusion?.inclusions?.[ins]?.skuId;
        objlineItemsSchema.itemName = skuInclusion?.inclusions?.[ins]?.skuName;
        objlineItemsSchema.itemCode = skuInclusion?.inclusions?.[ins]?.skuCode;
        objlineItemsSchema.itemDescription = skuInclusion?.inclusions?.[ins]?.skuDescription;
        objlineItemsSchema.itemType = skuInclusion?.inclusions?.[ins]?.skuType;
        objlineItemsSchema.inclusions = [];
        objlineItemsSchema.status = "";
        objlineItemsSchema.statusLog = [];
        objlineItemsSchema.unitPrice = Number(skuInclusion?.inclusions?.[ins]?.skuPrice);
        objlineItemsSchema.quantity = skuInclusion?.inclusions?.[ins]?.quantity ? skuInclusion?.inclusions?.[ins]?.quantity : 1;
        objlineItemsSchema.price = (Number(skuInclusion?.inclusions?.[ins]?.skuPrice)) * 1;

        objlineItemsSchema.group = {
          groupId: skuInclusion?.inclusions?.[ins]?.skuGroup?.skuGroupId,
          groupName: skuInclusion?.inclusions?.[ins]?.skuGroup?.skuGroupName,
        };
        objlineItemsSchema.subGroup = {
          subGroupId: skuInclusion?.inclusions?.[ins]?.skuSubGroup?.skuSubGroupId,
          subGroupName: skuInclusion?.inclusions?.[ins]?.skuSubGroup?.skuSubGroupName,
        }
        console.log(objlineItemsSchema, "inclusions");
        tableItemData.push(objlineItemsSchema);
      }
    }
    else {
      let objlineItemsSchema = {};
      objlineItemsSchema.packageId = "";
      objlineItemsSchema.packageName = "";
      objlineItemsSchema.itemId = skuInclusion?.skuId,
        objlineItemsSchema.itemName = skuInclusion?.skuName,
        objlineItemsSchema.itemCode = skuInclusion?.skuCode,
        objlineItemsSchema.itemDescription = skuInclusion?.skuDescription,
        objlineItemsSchema.itemType = skuInclusion?.skuType,
        objlineItemsSchema.inclusions = [],
        objlineItemsSchema.status = "",
        objlineItemsSchema.statusLog = [],
        objlineItemsSchema.unitPrice = skuInclusion?.unitPrice,
        objlineItemsSchema.quantity = skuInclusion?.quantity,
        objlineItemsSchema.price = (skuInclusion?.unitPrice) * 1,
        objlineItemsSchema.group = {
          groupId: skuInclusion?.skuGroup?.skuGroupId,
          groupName: skuInclusion?.skuGroup?.skuGroupName,
        },
        objlineItemsSchema.subGroup = {
          subGroupId: skuInclusion?.skuSubGroup?.skuSubGroupId,
          subGroupName: skuInclusion?.skuSubGroup?.skuSubGroupName,
        }
      tableItemData.push(objlineItemsSchema);
    }

    console.log(tableItemData, `lineItems`)
    setTableItemData([...tableItemData]);
  };
  const showSlider = (e) => {
    setShow(true)
  }
  console.log(corporateAgreements, `corporate Agreement`)
  console.log(apiData?.agreementInfo?.agreementId, `show in main`)




  return (
    <>
      <div className=" sm:grid sm:grid-cols-8 sm:gap-4 sm:items-start sm:border-t sm:border-gray-200 ">
        
        <div className="mt-1 sm:mt-0 sm:col-span-7  items-center">
          <div className="grid grid-cols-4 gap-4 pb-4">
            <div className="lg:mt-10 pl-4">
              <div className="text-gray-700 text-left  mb-5  uppercase"><span>Employer Info</span></div>
            </div>
            <div className="mt-10">
              <div className="text-gray-700 text-left mb-5  uppercase"><p className="text-gray-500 mr-1 capitalize">Employer Name:<span >{apiData?.employerInfo?.employerName} </span></p></div>

            </div>
            {((MedexOrderStatus.OPEN === apiData?.status || MedexOrderStatus.NEW === apiData?.status) || billInstructions) ? <div className="mt-10">
              <p className="ml-2.5 text-sm font-medium uppercase">bill Instructions : {billInstructions}</p>
              {/* <a
                className="underline ml-2.5 text-red-500 mt-2 mr-2 cursor-pointer"
                onClick={(e) => getItemsOfRateCard(apiData?.employerInfo?.employerId)}>Change package</a> */}
            </div> : null}
            <div>

              <div>
                <div className="flex mt-10 items-end">
                  <div className="file_select">
                    <div className="flex w-50  items-center justify-center bg-grey-lighter">
                      <label
                        className="w-60 flex flex-col items-center px-3 py-4 bg-white text-blue rounded-lg shadow-lg tracking-wide uppercase border border-blue cursor-pointer ">
                        <svg
                          className="w-6 h-6"
                          fill="currentColor"
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 20 20"
                        >
                          <path
                            d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z" />
                        </svg>
                        <span className="mt-2 text-sm">Select a file</span>
                        <input

                          type="file"
                          className="hidden"
                          onChange={(e) => fileHandler(e)}

                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
          <div className="ml-20 grid grid-cols-1 gap-4 pb-4">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-200">
                <tr>

                  <th
                    scope="col"
                    className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                  >
                    Agreement Name
                  </th>
                  <th
                    scope="col"
                    className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                  >
                    Package/Item Name
                  </th>
                  <th
                    scope="col"
                    className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                  >
                    Sponsorship(%)
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {
                  corporateAgreements ? corporateAgreements.map((agreement, idx) => {
                    return (
                      <tr>
                        <td className="truncate  uppercase">
                          {agreement?.agreementName}
                        </td>
                        <td>
                          {agreement?.skus?.map((skuInclusion, idx) => {
                            return (
                              <ul>
                                 {
                                  (MedexOrderStatus.OPEN===apiData?.status||MedexOrderStatus.NEW===apiData?.status)?
                                  (<li className="hover:cursor-pointer" tooltip={skuInclusion.skuName} onClick={(e) => isCorporateNamesHandler(agreement, skuInclusion)}><a>{skuInclusion.skuName}</a>
                                   </li>)
                                   :(
                                    <li tooltip={skuInclusion.skuName} ><a>{skuInclusion.skuName}</a>
                                   </li>
                                   )
                                 } 
                               
                              </ul>
                            )
                          })}
                        </td>
                        <td>
                          {agreement?.sponsorshipPercent}
                        </td>
                      </tr>
                    )
                  }) : null
                }

              </tbody>
            </table>


            {/* <ul role="list" className="divide-y divide-gray-200">
              {corporateAgreements ? corporateAgreements.map((agreement, idx) => (
                <li onClick={(e) => isCorporateNamesHandler(agreement)}
                  key={idx}>
                  <a className="block hover:bg-gray-50">
                    <div className="flex items-center px-4 py-4 sm:px-6">
                      <div className="min-w-0 flex-1 flex items-center">

                        <div className="min-w-0 flex-1 px-  4 md:grid md:grid-cols-2 md:gap-4">
                          <div>
                            <p className="text-sm font-medium text-indigo-600 truncate">Agreement Name</p>
                            <p className="mt-2 flex items-center text-sm text-gray-500">
                              <span className="truncate  uppercase">{agreement?.agreementName}</span>
                            </p>
                          </div>
                          <div className="hidden md:block">
                            <div>
                              package Name
                              {agreement?.skus.map((sku) => (
                                <p className="mt-2 flex items-center text-sm text-gray-500">

                                  <CheckCircleIcon className="flex-shrink-0 mr-1.5 h-5 w-5 text-green-400 uppercase" aria-hidden="true" />
                                  {sku?.skuName}
                                </p>
                              ))}

                            </div>
                          </div>
                        </div>
                      </div>
                      <div>
                        <ChevronRightIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                      </div>
                    </div>
                  </a>
                </li>
              )) : null}
            </ul> */}
          </div>

        </div>



        <Slider
          show={show} setShow={setShow} tableItemData={apiData?.lineItems} />
      </div>
    </>
  );
}
export default BillInfo;
