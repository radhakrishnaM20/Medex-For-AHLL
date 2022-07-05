//@ts-nocheck
import style from "./Billing.module.css";
// import AppUserId from "../../services/getAppUserId.service";
import { useRouter } from "next/router";
import { useAppSelector } from "../../redux/hooks";
import { PaperClipIcon, PencilIcon } from "@heroicons/react/outline";
import { Pencil } from "heroicons-react";
import conetnt from "../../services/content.service";
import blobService from "../../services/blob.service";
import React, { useState, useEffect } from "react";
import employerSettings from "../../services/employer.service";
import Slider from "./slider";
import { nanoid } from "nanoid";
import { MedexOrderStatus } from "../../models/MedexOrder";

const BillInfo = ({ apiData, disableAllPostIfCancel,

  setItemsOfSelectedRateCard,
  setTableItemData,
  setSelectedEmployerDetails,
  toggleReview,
  setSelectedAgreementDetails,
  selectedAgreementDetails,
  tableItemData,
  setCheckStatus,
  checkStatus,
  setBlobUrl,
  getStatus,
  isEditable
}: any) => {
  const [corporateAgreements, setCorporateAgreements] = useState()
  const [rateCards, setRateCards] = useState([]);
  const [show, setShow] = useState(false)
  const [employeeDocuments, setEmployeeDocuments] = useState({});
  const [billInstructions, setBillInstructions] = useState()


  console.log(apiData, `apiData Coarporate Component`)
  // const agreementsList = async () => {
  //   const res = await employerSettings.getEmployersList()
  //   console.log(res?.data?.agreement, `agreementList`)
  //   setCorporateAgreements(res?.data?.agreement)
  // }
  const getItemsOfRateCard = async (data: any) => {
    const getItems = await employerSettings.getEmployerByEmployerId(data)
    console.log(getItems?.data?.agreement, `getItems`)
    setCorporateAgreements(getItems?.data?.agreement)
  }
  console.log(corporateAgreements, `111111111111`)
  useEffect(() => {
    //agreementsList()  
    getItemsOfRateCard(apiData?.employerInfo?.employerName)
    setCheckStatus(true)
  }, [apiData?.employerInfo?.employerName])
  console.log(checkStatus, `checkStatus`)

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

  const isCorporateNamesHandler = (contest: any) => {
    let lineItems = {
      itemId: "",
      itemName: "",
      itemCode: "string",
      itemDescription: "",
      itemType: "",
      inclusions: [],
      status: "",
      statusLog: [],
      unitPrice: "",
      price: 0,
      quantity: 1,
      group: {
        groupId: "",
        groupName: "",
      },
      subGroup: {
        subGroupId: "",
        subGroupName: "",
      },
      remarks: "string",
    };
    let lineItemsArray: any = [];


    // getEmployerSettings();
    setRateCards([]);
    setTableItemData([]);
     let isCorporateNamesText =contest?.agreementName
    //   event.target.options[event.target.options.selectedIndex].text;
     let isCorporateNamesId = contest?.agreementId;
    // getItemsOfRateCard(isCorporateNamesId);

    corporateAgreements.map((agreements: any) => {


      if (agreements?.agreementId == isCorporateNamesId) {

        setSelectedAgreementDetails({
          agreementId: isCorporateNamesId,
          agreementName: isCorporateNamesText,
          sponsorshipPercent: agreements?.sponsorshipPercent,
        });
        setBillInstructions(agreements?.instructionsForBilling)
        console.log(agreements, `itemdetails`)
        // setSkuItems(agreements?.skus)
        for (let lopa = 0; lopa < agreements?.skus.length; lopa++) {
          console.log(agreements?.skus, "tableAgreements")
          lineItems = {
            itemId: agreements?.skus?.[lopa]?.skuId,
            itemName: agreements?.skus?.[lopa]?.skuName,
            itemCode: agreements?.skus?.[lopa]?.skuCode,
            itemDescription: agreements?.skus?.[lopa]?.skuDescription,
            itemType: agreements?.skus?.[lopa]?.skuType,
            inclusions: agreements?.skus?.[lopa]?.inclusions ? agreements?.skus?.[lopa]?.inclusions : [],
            status: "", // will be added in fulfillments
            statusLog: [], // will be added in fulfillments
            unitPrice: agreements?.skus?.[lopa]?.skuPrice,
            quantity: agreements?.skus?.[lopa]?.quantity ? agreements?.skus?.[lopa]?.quantity : 1,
            price:
              agreements?.skus?.[lopa]?.skuPrice *
              (agreements?.skus?.[lopa]?.quantity ? agreements?.skus?.[lopa]?.quantity : 1),
            group: {
              groupId: agreements?.skus?.[lopa]?.skuGroup?.skuGroupId,
              groupName: agreements?.skus?.[lopa]?.skuGroup?.skuGroupName ? agreements?.skus?.[lopa]?.skuGroup?.skuGroupName : agreements?.skus?.[lopa]?.skuGroup?.skuGroup,
            },
            subGroup: {
              subGroupId: agreements?.skus?.[lopa]?.skuSubGroup?.skuSubGroupId ? agreements?.skus?.[lopa]?.skuSubGroup?.skuSubGroupId : agreements?.skus?.[lopa]?.skuSubGroup?.skuSubGroupId,
              subGroupName: agreements?.skus?.[lopa]?.skuSubGroup?.skuSubGroupName ? agreements?.skus?.[lopa]?.skuSubGroup?.skuSubGroupName : agreements?.skus?.[lopa]?.skuSubGroup?.skuSubGroup,
            },
            remarks: "string",
          };
          lineItemsArray.push(lineItems)

        }

        // corporateAgreements.filter((items:any)=> {
        //   if()
        // })





      }


    })
    console.log(lineItemsArray, `lineItems`)
    setTableItemData(lineItemsArray)
  };
  const showSlider = (e) => {
    setShow(true)
  }
  console.log(status, `sta`)
  console.log(apiData?.agreementInfo?.agreementId, `show in main`)

  return (
    <>

      <div className="p-4 sm:grid sm:grid-cols-8 sm:gap-4 sm:items-start sm:border-t sm:border-gray-200 sm:pt-5">
        <label htmlFor="agreement" className="block text-sm font-medium text-gray-700 sm:mt-px sm:pt-2">
          Coorporate Package
        </label>
        <div className="mt-1 sm:mt-0 sm:col-span-7 inline-flex items-center">

          {/* <select
            id="agreement"
            // disabled={disableAllPostIfCancel}
            disabled={(getStatus == MedexOrderStatus.CLOSED) || isEditable}
            name="agreement"
            autoComplete="agreement-name"
            defaultValue={apiData?.agreementInfo?.agreementId}
            value={apiData?.agreementInfo?.agreementId}
            onChange={(e) => isCorporateNamesHandler(e)}


            // disabled={isEditable}
            className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
          >            <option value="">select </option>
            {corporateAgreements ? corporateAgreements.map((context: any, idx: any) => (


              <option key={context?.agreementId} value={context?.agreementId}>{context?.agreementName}</option>
            )) : null}

          </select> */}
          {/* <div className="px-4">
            <button
              onClick={() => showSlider(true)}
              disabled={getStatus == MedexOrderStatus.CLOSED}

              className={getStatus == MedexOrderStatus.CLOSED ? "underline text-gray-500 mt-2 mr-2 cursor-pointer" : "underline text-blue-800 mt-2 mr-2 cursor-pointer"}>              View Items
            </button>
          </div> */}
          {/* <div>
            {billInstructions ?
              <div className="ml-6 mr-6 sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">Billing Instructions: </dt>
                <dd className="mt-1 text-sm font-bold text-pink-600		">{billInstructions}</dd>
              </div>

              : null}
          </div> */}
          {/* <div>
            <div className="flex ml-10 items-end">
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
                      // disabled={disableAllPostIfCancel}
                      disabled={isEditable}
                      type="file"
                      className="hidden"
                      onChange={(e) => fileHandler(e)}

                    />
                  </label>
                </div>
              </div>
            </div>
          </div> */}
          <ul>
{corporateAgreements ? corporateAgreements.map((agreements, idx)=>(
            <li className="h-48 shadow-xl mb-20 lg:h-auto rounded-b-xl flex-none bg-cover rounded-t lg:rounded-t-none lg:rounded-l text-center overflow-hidden" key={idx} onClick={(e)=>{isCorporateNamesHandler(agreements)}}>
            


                <div className="grid grid-cols-2 gap-4 ml-3 pb-4">
{" "}
                  {/* <div className="lg:ml-20">
                    <div className="text-gray-700 pt-1 capitalize"><span className="text-gray-500">Name: </span>{agreements?.agreementName}</div>
                    <div className="text-gray-700 pt-1"><span className="text-gray-500">instructionsForBilling: </span>{agreements?.instructionsForBilling}</div>
                    <div className="text-gray-700 pt-1"><span className="text-gray-500">sponsorshipPercent: </span>{agreements?.sponsorshipPercent}</div>

                  </div> */}
                  <div className="lg:ml-20">
                    <div className="text-gray-700 text-lg font-medium">{agreements?.agreementName}Details</div>
                    {agreements?.skus?.map((sku)=>(

                    <div className="text-gray-700 pt-1"><span className="text-gray-500">Name: </span>{sku?.skuName}</div>
                    )) }

                    {/* <div className="text-gray-700 pt-1"><span className="text-gray-500">Unit Price: </span></div>
                    <div className="text-gray-700 pt-1"><span className="text-gray-500">Quantity: </span></div>
                    <div className="text-gray-700 pt-1"><span className="text-gray-500">Total Price: </span></div>
                    <div className="text-gray-700 pt-1"><span className="text-gray-500">Group: </span></div>
                    <div className="text-gray-700 pt-1"><span className="text-gray-500">Sub-Group: </span></div> */}
                  </div>
                 

                </div>
             
            </li>
            )): ""}
          </ul>


        </div>

        <Slider
          show={show} setShow={setShow} tableItemData={tableItemData} />
      </div>
    </>
  );
}
export default BillInfo;
