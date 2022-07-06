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
import { CheckCircleIcon, ChevronRightIcon, MailIcon } from '@heroicons/react/solid'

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
  const applications = [
    {
      applicant: {
        name: 'Ricardo Cooper',
        email: 'ricardo.cooper@example.com',
        imageUrl:
          'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
      },
      date: '2020-01-07',
      dateFull: 'January 7, 2020',
      stage: 'Completed phone screening',
      href: '#',
    },
    {
      applicant: {
        name: 'Kristen Ramos',
        email: 'kristen.ramos@example.com',
        imageUrl:
          'https://images.unsplash.com/photo-1550525811-e5869dd03032?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
      },
      date: '2020-01-07',
      dateFull: 'January 7, 2020',
      stage: 'Completed phone screening',
      href: '#',
    },
    {
      applicant: {
        name: 'Ted Fox',
        email: 'ted.fox@example.com',
        imageUrl:
          'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
      },
      date: '2020-01-07',
      dateFull: 'January 7, 2020',
      stage: 'Completed phone screening',
      href: '#',
    },
  ]
  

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
    let isCorporateNamesText = contest?.agreementName
    //   event.target.options[event.target.options.selectedIndex].text;
    let isCorporateNamesId = contest?.agreementId;
    // getItemsOfRateCard(isCorporateNamesId);
console.log(contest,`itemdetails`)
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
        for (let lopa = 0; lopa < agreements?.skus[0]?.inclusions.length; lopa++) {
          console.log(agreements?.skus[0], "tableAgreements")
          lineItems = {
            itemId: agreements?.skus[0]?.inclusions?.[lopa]?.skuId,
            itemName: agreements?.skus[0]?.inclusions?.[lopa]?.skuName,
            itemCode: agreements?.skus[0]?.inclusions?.[lopa]?.skuCode,
            itemDescription: agreements?.skus[0]?.inclusions?.[lopa]?.skuDescription,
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

      <div className=" sm:grid sm:grid-cols-8 sm:gap-4 sm:items-start sm:border-t sm:border-gray-200 ">
        
        <div className="mt-1 sm:mt-0 sm:col-span-7  items-center">

         
          <div className="grid grid-cols-3 gap-4 pb-4">
          <div className="lg:mt-10 pl-4">
            <div className="text-gray-700 text-left  mb-5  uppercase"><span>Employer Info</span></div>
           
            {/* <div className="text-gray-700 pt-1"><span className="text-gray-500">instructionsForBilling: </span></div>
            <div className="text-gray-700 pt-1"><span className="text-gray-500">sponsorshipPercent: </span></div> */}

          </div>
          <div className="mt-10">
            <div className="text-gray-700 text-leftmb-5  uppercase"><p className="text-gray-500 mr-1 capitalize">Employer Name:<span >{corporateAgreements ? corporateAgreements[0]?.employerInfo?.employerName : null} </span></p></div>
           
            {/* <div className="text-gray-700 pt-1"><span className="text-gray-500">instructionsForBilling: </span></div>
            <div className="text-gray-700 pt-1"><span className="text-gray-500">sponsorshipPercent: </span></div> */}

          </div>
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
          </div>
          </div>
         
          </div>
          <div className="ml-20 grid grid-cols-1 gap-4 pb-4">
      <ul role="list" className="divide-y divide-gray-200">
        {corporateAgreements ? corporateAgreements.map((agreement,idx) => (
          <li             onClick={(e) => isCorporateNamesHandler(agreement)}
          key={idx}>
            <a  className="block hover:bg-gray-50">
              <div className="flex items-center px-4 py-4 sm:px-6">
                <div className="min-w-0 flex-1 flex items-center">
                 
                  <div className="min-w-0 flex-1 px-4 md:grid md:grid-cols-2 md:gap-4">
                    <div>
                      <p className="text-sm font-medium text-indigo-600 truncate">Agreement Name</p>
                      <p className="mt-2 flex items-center text-sm text-gray-500">
                        <span className="truncate  uppercase">{agreement?.agreementName}</span>
                      </p>
                    </div>
                    <div className="hidden md:block">
                      <div>
                      package Name
                      {agreement?.skus.map((sku)=>(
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
        )): null}
      </ul>
    </div>
        
        </div>
        
          

        <Slider
          show={show} setShow={setShow} tableItemData={tableItemData} />
      </div>
    </>
  );
}
export default BillInfo;
