//@ts-nocheck
import style from "./Billing.module.css";
import {
  PaperClipIcon,
} from "@heroicons/react/outline";
// import AppUserId from "../../services/getAppUserId.service";
import { useRouter } from "next/router";
import { useAppSelector } from "../../redux/hooks";
import blobService from "../../services/blob.service";
import React, { useState, useEffect, Fragment } from "react";
import employerSettings from "../../services/employer.service";
import Slider from "./slider";
import { nanoid } from "nanoid";
import { MedexOrderStatus } from "../../models/MedexOrder";
import { Sku_Type } from "../../models/MedexSku";
import { Combobox, Transition } from "@headlessui/react";
import { SelectorIcon } from "@heroicons/react/solid";
import Loader from "./Loader";


function classNames(...classes: any) {
  return classes.filter(Boolean).join(" ");
}
const BillInfo = ({
  apiData,
  setTableItemData,
  tableItemData,
  setApiSchemaData,
  setSelectedAgreement,
  selectedAgreement,
  disable,
  documentsRequired,
  setDocumentsRequired
}: any) => {
  const [show, setShow] = useState(false);
  const [employeeDocuments, setEmployeeDocuments] = useState({});
  const [billInstructions, setBillInstructions] = useState("");
  const [corporateAgreements, setCorporateAgreements] = useState();
  const [filteredData, setFilteredData] = useState([]);
  const [blobUrl, setBlobUrl] = useState("")
 

  console.log(corporateAgreements, `corporateAgreements123`)
  // const [chooseAgreement, setChooseAgreement] = useState({});
  const [loading, setLoading] = useState(false);
  const [agreementPackages, setAgreementPackages] = useState();
  const [filteredPackageData, setFilteredPackageData] = useState([]);
  const [choosePackage, setChoosePackage] = useState({
    skuId: tableItemData?.itemId,
    skuName: tableItemData?.itemName,
  });

  // setState to show the list of documents required.
  const [showDocuments, setShowDocuments] = useState(false);
  const [hieght, setHeight] = useState();
  var setAllagreements = [];

  let employerName = apiData?.employerInfo?.employerName;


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
      employerName = getItems?.data?.agreement?.[0]?.employerInfo?.employerName;

      setSelectedAgreement({
        agreementId: apiData?.agreementInfo?.agreementId,
        agreementName: apiData?.agreementInfo?.agreementName,
      });
      let filterPackages = corporateAgreements
        ?.filter(
          (agreements: any) =>
            agreements?.agreementId === apiData?.agreementInfo?.agreementId
        )?.[0]
        ?.skus?.filter(
          (skuitems: any) => skuitems.skuType === Sku_Type.PACKAGE
        );

      setAgreementPackages(filterPackages);
      setChoosePackage({
        skuId: tableItemData?.[0]?.itemId,
        skuName: tableItemData?.[0]?.itemName,
      });
    }
  };

  console.log(selectedAgreement, "corporateAgreements");

  useEffect(() => {
    getItemsOfRateCard(apiData?.employerInfo?.employerId);
    setDocumentsRequired(false)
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

  const agreementSearchHandler = (e: any, f: any) => {
    console.log(f)
    if (e.target.value.length == 0) {
      setFilteredData([]);
      return;
    }
    const result: any = corporateAgreements?.filter((res: any) =>
      res?.agreementName.toLowerCase().includes(e.target.value.toLowerCase())
    );
    console.log(result, "result");
    setFilteredData(result);
  };

  const agreementSelectionhandler = (context: any) => {
    setDocumentsRequired(false)

    tableItemData = [];
    setTableItemData([...tableItemData]);
    setSelectedAgreement({
      agreementId: context?.agreementId,
      agreementName: context?.agreementName,
    });
    let filterPackages = corporateAgreements
      ?.filter(
        (agreements: any) => agreements?.agreementId === context?.agreementId
      )
    setBillInstructions(
      context?.instructionsForBilling ? context?.instructionsForBilling : ""
    );
    console.log(filterPackages, `contextcontext`)
    setDocumentsRequired(filterPackages?.[0]?.supportingDocumentsRequired)
    setAgreementPackages(filterPackages);
    setChoosePackage({ skuId: "", skuName: "" });
    setFilteredData([]);
  };
  console.log(documentsRequired, `documentsRequired`)
  const packageClickHandler =()=>{
    setFilteredPackageData([])
    //let packageList = []
    const result: any = agreementPackages?.map((res: any) => {  
      
      
      return res?.skus
    });
    console.log(result?.[0])
    setFilteredPackageData(result?.[0])
    
    
  }
  console.log(filteredPackageData,`ilteredPackageData`)

  const packageSearchHandler = (e: any) => {
    if (e.target.value.length == 0) {
      setFilteredPackageData([]);
      return;
    }
    const result: any = agreementPackages?.filter((res: any) => {

      const packageData = res?.skus?.filter((contest: any) =>

        contest?.packageName?.toLowerCase().includes(e.target.value.toLowerCase())
        // let filteredArray = agreementPackages.filter((item) => item.skus?.some((subElement) => subElement.packageAmount === 11));
        //   let filteredArray = agreementPackages.filter(x => x.skus?.every(y => y.packageName.includes("new2")))

      )
      console.log(packageData, `packageData`)
      setFilteredPackageData(packageData);
      return packageData
    });
    console.log(selectedAgreement, `filteredArray`)


  };
  console.log(agreementPackages, `agreementPackages`)
  const packageSelectionhandler = (context: any) => {
    console.log(
      context, `packageSelectionhandler`
    )
    setChoosePackage({ skuId: context?.skuId, skuName: context?.skuName });
    setFilteredPackageData([]);
    isCorporateNamesHandler(context);
    //alert(JSON.stringify(selectedAgreement));
  };

  const fileHandler = async (event: any) => {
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
    setBlobUrl([{
      url: result?.data?.data?.blobUrl,
      documentName: result?.data?.data?.extraInfo?.fileOriginalName
    }]);
    apiData.supportedDocuments = [{
      url: result?.data?.data?.blobUrl,
      documentName: result?.data?.data?.extraInfo?.fileOriginalName
    }]
    setApiSchemaData(apiData)
    setLoading(false);
  };


  const isCorporateNamesHandler = (skuInclusion: any) => {
    console.log(tableItemData, skuInclusion, "skuInclusion");

    const item = tableItemData.find((res: any) => res?.itemId === skuInclusion?.packageId);
    if (item) {
      confirm("Item already Exists ...!");
      return
    }

    let objlineItemsSchema = {};
    objlineItemsSchema.itemId = skuInclusion?.packageId;
    objlineItemsSchema.itemName = skuInclusion?.packageName;
    objlineItemsSchema.itemCode = skuInclusion?.skuCode;
    objlineItemsSchema.itemDescription = skuInclusion?.skuDescription;
    objlineItemsSchema.sponsorshipPercent = skuInclusion?.sponsorshipPercent
    objlineItemsSchema.itemType = skuInclusion?.skuType ? skuInclusion?.skuType : "package";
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
      }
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


  console.log(apiData?.employerInfo?.employerName, "Full data set")

  return (
    <>
      <div className="w-full mt-28  " style={{ backgroundColor: "#f3f4f6", height: "60px" }}>
        <div className="border-t  px-1 py-2 sm:px-6">
          <div>
            <p className="text-lg  ml-1 mb-24 " style={{ fontWeight: "300" }}>{`${apiData?.employerInfo?.employerName} Package Details:`}</p>
            <dl className="grid grid-cols-1 gap-x-2 gap-y-2 sm:grid-cols-4  -mt-14">

              {/* <div className="sm:col-span-1">
            <dt className="text-sm font-medium text-gray-500">Employer Name</dt>
            <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex">
              {employerName}
            </dd>
          </div> */}
          <div className="sm:col-span-1 ml-9">
                <dt className="text-sm font-medium text-gray-500">Agreement(s)</dt>
                <dd className=" mt-1 text-sm text-gray-900">
                  <Combobox
                    disabled={
                      apiData?.status == MedexOrderStatus.OPEN ||
                        apiData?.status == MedexOrderStatus.NEW
                        ? false
                        : true
                    }
                    // as="div"
                    value={selectedAgreement?.agreementName}
                    onChange={(e) => setSelectedAgreement}
                  >
                    <div className="relative mt-1">
                      <div className="relative w-9/12 cursor-default overflow-hidden rounded-lg bg-white text-left shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-opacity-75 focus-visible:ring-offset-2 focus-visible:ring-offset-teal-300 sm:text-sm">
                        <Combobox.Input
                          placeholder="Choose Agreement"
                          className="w-full h-12 border-none py-2 pl-3 pr-10 text-sm leading-5 text-gray-900 focus:ring-0"
                          onChange={(e: any) => { agreementSearchHandler(e) }}
                        />
                        <Combobox.Button className="absolute inset-y-0 right-0 flex items-center pr-2">
                          <SelectorIcon
                            className="h-5 w-5 text-gray-400"
                            aria-hidden="true"
                            onClick={() => { setFilteredData(corporateAgreements), setFilteredPackageData([]) }}
                          />
                        </Combobox.Button>
                      </div>
                      <div>
                      </div>
                      <Transition
                        as={Fragment}
                        leave="transition ease-in duration-100"
                        leaveFrom="opacity-100"
                        leaveTo="opacity-0"
                      // afterLeave={() => setQuery("")}
                      >

                        <Combobox.Options className="absolute mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                          {filteredData?.length > 0
                            ? filteredData?.map((context: any, idx: any) => (
                              <Combobox.Option
                                key={idx}
                                value={context?.agreementId}
                                onChange={(e: any) => {
                                  agreementSelectionhandler(context)
                                }
                                }
                                className={({ active }) =>
                                  classNames(
                                    "relative cursor-default select-none py-2 pl-3 pr-9 ",
                                    active
                                      ? "bg-indigo-600 text-white "
                                      : "text-gray-900 shadow-md"
                                  )
                                }
                              >
                                {({ active, selected }) => (

                                  <>
                                    <li>
                                      <span
                                        className={classNames(
                                          "block truncate",
                                          selected && "font-semibold"
                                        )}
                                        onClick={(e) => {
                                          agreementSelectionhandler(context)
                                        }

                                        }
                                      >
                                        {" "}
                                        <p className="font-semibold">
                                          {context?.employerInfo?.employerName}
                                        </p>
                                        <p className="font-light">
                                          {context?.agreementName}

                                        </p>

                                      </span>
                                      {selected && (
                                        <span
                                          className={classNames(
                                            "absolute inset-y-0 right-0 flex items-center pr-4",
                                            active
                                              ? "text-white"
                                              : "text-indigo-600"
                                          )}
                                        ></span>
                                      )}
                                    </li>
                                  </>

                                )}
                              </Combobox.Option>
                            ))
                            : corporateAgreements &&
                              (selectedAgreement?.agreementName === undefined ||
                                selectedAgreement?.agreementName === null)
                              ? corporateAgreements?.map((context: any, idx: any) => (

                                <Combobox.Option
                                  key={idx}
                                  value={context?.agreementId}
                                  onClick={(e: any) => {
                                    agreementSelectionhandler(context)
                                  }
                                  }
                                  className={({ active }) =>
                                    // classNames(
                                    //   "relative cursor-default select-none py-2 pl-3 pr-9 ",
                                    //   active
                                    //     ? "bg-indigo-600 text-white "
                                    //     : "text-gray-900 shadow-md"
                                    // )
                                    `relative cursor-default select-none py-2 pl-10 pr-4 ${active
                                      ? "bg-teal-600 text-white"
                                      : "text-gray-900"
                                    }`
                                  }
                                >
                                  {({ active, selected }) => (
                                    <>
                                      <li>
                                        <span
                                          // className={classNames(
                                          //   "block truncate",
                                          //   selected && "font-semibold"
                                          // )}
                                          onClick={(e) =>
                                            agreementSelectionhandler(context)
                                          }
                                        >
                                          {context?.agreementName}
                                        </span>

                                        {selected && (
                                          <span
                                            className={classNames(
                                              "absolute inset-y-0 right-0 flex items-center pr-4",
                                              active
                                                ? "text-white"
                                                : "text-indigo-600"
                                            )}
                                          ></span>

                                        )}
                                      </li>
                                    </>
                                  )}
                                </Combobox.Option>
                              ))
                              : null}
                        </Combobox.Options>
                      </Transition>
                    </div>
                  </Combobox>
                </dd>
              </div>
             
              <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-gray-500">Package(s)</dt>
              <dd className="absolute mt-1 text-sm text-gray-900">
                <Combobox
                  disabled={
                    apiData?.status == MedexOrderStatus.OPEN ||
                      apiData?.status == MedexOrderStatus.NEW
                      ? false
                      : true
                  }
                  as="div"
                  value={choosePackage?.packageName}
                  onChange={() => setChoosePackage}
                >
                  <div className="relative mt-1">
                    <Combobox.Input
                      placeholder="Choose Package"
                      className="w-full rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                      onChange={(e: any) => packageSearchHandler(e)}
                    />
                    <Combobox.Button className="absolute inset-y-0 right-0 flex items-center rounded-r-md px-2 focus:outline-none">
                      <SelectorIcon
                        className="h-5 w-5 text-gray-400"
                        aria-hidden="true"
                        onClick={packageClickHandler}
                      />
                    </Combobox.Button>
                    {/* <Combobox.Button className="absolute inset-y-0 right-0 flex items-center pr-2">
                      <SelectorIcon
                        className="h-5 w-5 text-gray-400"
                        aria-hidden="true"
                        onClick={(e) =>
                          packageSearchHandler(e)
                        }
                      />
                    </Combobox.Button> */}
                    {filteredPackageData?.length > 0
                      ? filteredPackageData?.map((context: any, idx: any) => (
                        <Combobox.Option
                          key={idx}
                          // value={context?.skuId}
                          onClick={(e) => packageSelectionhandler(context)}
                          className={({ active }) =>
                            classNames(
                              "relative cursor-default bg-blue-100 select-none py-2 pl-3 pr-9 ",
                              active
                                ? "bg-indigo-600  text-orange-300"
                                : "  text-black-900"
                            )
                          }
                        >
                          {({ active, selected }) => (
                            <>
                              <span
                                className={classNames(
                                  "block truncate",
                                  selected && "font-semibold"
                                )}
                              // onClick={(e) => {
                              //   packageSelectionhandler(context)
                              // }
                              // }
                              >
                                {context?.packageName}
                              </span>
                              <div className="flex bg-slate-500">
                                <p className="font-light">
                                  Sponsorship Percent
                                </p>
                                <p className="font-medium ml-2">
                                  {context?.sponsorshipPercent}%
                                </p>
                              </div>
                              {selected && (
                                <span
                                  className={classNames(
                                    "absolute inset-y-0 right-0 flex items-center pr-4",
                                    active ? "text-white" : "text-indigo-600"
                                  )}
                                ></span>
                              )}
                            </>
                          )}
                        </Combobox.Option>
                      ))
                      // : agreementPackages &&
                      //   (choosePackage?.skuId === undefined ||
                      //     choosePackage?.skuId === null ||
                      //     choosePackage?.skuId === "")
                      //   ? agreementPackages?.map((context: any, idx: any) => (
                      //     <Combobox.Option
                      //       key={idx}
                      //       value={context?.skuId}
                      //       onClick={(e) => { packageSelectionhandler(context), console.log(context) }}
                      //       className={({ active }) =>
                      //         classNames(
                      //           "relative cursor-default select-none py-2 pl-3 pr-9 ",
                      //           active
                      //             ? "bg-indigo-600 text-white "
                      //             : "text-gray-900 shadow-md"
                      //         )
                      //       }
                      //     >
                      //       {({ active, selected }) => (
                      //         <>
                      //           <span
                      //             className={classNames(
                      //               "block truncate",
                      //               selected && "font-semibold"
                      //             )}
                      //             onClick={(e) => {
                      //               packageSelectionhandler(context)
                      //             }
                      //             }
                      //           >
                      //             {console.log(context, "context data of items")}
                      //             <div>
                      //               <p>{context?.packageName}</p>
                      //               <p>₹{context?.packageAmount}</p>
                      //             </div>
                      //           </span>
                      //           {selected && (
                      //             <span
                      //               className={classNames(
                      //                 "absolute inset-y-0 right-0 flex items-center pr-4",
                      //                 active ? "text-white" : "text-indigo-600"
                      //               )}
                      //             ></span>
                      //           )}
                      //         </>
                      //       )}
                      //     </Combobox.Option>
                      //   ))
                      : null}
                  </div>
                </Combobox>
              </dd>
            </div>
              <div className="sm:col-span-1 mt-3  w-44" onMouseEnter={() => setShowDocuments(true)} onMouseLeave={() => setShowDocuments(false)}>
                <p className="text-sm font-medium text-gray-500 -mt-3">Upload Documents. {documentsRequired === true ? <span className="text-red-500 text-xs italic">*required</span> : null}</p>
               
                <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex">
                  <label className="w-44 flex flex-col items-center  bg-white text-blue rounded-lg shadow-lg tracking-wide uppercase border border-blue cursor-pointer ">
                    <svg
                      className="w-6 h-6"
                      fill="currentColor"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                    >
                      <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z" />
                    </svg>
                    <span className="mt-2 text-sm">Select a file</span>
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
                      onChange={(e) => fileHandler(e)}
                    />
                  </label>

                </dd>

              </div>
              {loading ? (
              <div className="mb-8 ml-4">
                <Loader />
              </div>
            ) : null}
              {
              apiData.supportedDocuments ? (
                <div className="sm:col-span-1 -ml-9 w-48">
                  {apiData.supportedDocuments.map((res: any) => (


                    <div className="sm:col-span-2">
                      <dt className="text-sm font-medium text-gray-500">
                        uploaded Documents
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900">

                        <ul
                          role="list"
                          className="border border-gray-200 rounded-md divide-y divide-gray-200"
                        >
                          <li className="pl-3 pr-4 py-3 flex items-center justify-between text-sm">
                            <div className="w-0 flex-1 flex items-center">
                              <PaperClipIcon
                                className="flex-shrink-0 h-5 w-5 text-gray-400"
                                aria-hidden="true"
                              />
                              <span className="ml-2 flex-1 w-0 truncate">
                                {res?.documentName }
                              </span>
                            </div>
                            <div className=" flex-shrink-0">
                              <a
                                href={res?.url}
                                target="_blank"
                                className="font-medium text-indigo-600 hover:text-indigo-500"
                              >
                                Open
                              </a>
                            </div>
                          </li>
                        </ul>

                      </dd>
                    </div>
                  ))}


                </div>)
                : ""}

              {/* <div style={showDocuments?{position:"absolute",
          zIndex:"100",
          marginLeft:"13%",
          marginTop:"-3%",
          borderRadius:"10px",
          border:"1px solid white" ,
          backgroundColor:"RGB(79, 69, 228)",
          color:"white",
          fontSize:"12px",
          paddingLeft:"2%",
          paddingTop:"1.5%"}:{position:"absolute",marginLeft:"13%",marginTop:"-4%",borderRadius:"20px",display:"none"}}className="h-auto w-40 ml-14">
            <p className="text-sm">Valid Documents</p>
            <ul className="pl-2 pt-1 pb-3">
              <li><span className="h-2 w-2 bg-white border-rounded"></span>Document 1</li>
              <li>Document 2</li>
              <li>Document 3</li>
              <li>Document 4</li>
              <li>Document 5</li>
              <li>Document 6</li>
            </ul>
          </div> */}
              
             
              

              <div className="sm:col-span-1 flex">
                {/* {billInstructions?.length > 0 ?(
              <div className=" sm:col-span-1 flex flex-col mt-1">
                <p className="text-medium text-gray-500">Instrucions</p>
                <p className=" text-medium  text-gray-900">
                  {billInstructions}
                </p>
              </div>
            ) : null} */}

              </div>
            </dl>
            {billInstructions?.length > 0 ? (
              <div className="mb-12 w-full " style={{ marginTop: "50px" }}>
                <img src="https://p.kindpng.com/picc/s/195-1956756_caution-triangle-road-sign-clipart-black-and-white.png"
                  alt="info"
                  style={{
                    position: "absolute",
                    marginTop: "19px",
                    marginLeft: "15px",
                    height: "20px"
                  }}></img>
                <div className=" sm:col-span-1 flex flex-col w-full pl-9 pt-1 pb-1 -mt-7 bg-lime-200" style={{ borderRadius: "7px" }}>
                  <p className="text-md ml-7" style={{ color: "#6d7583" }}>Please follow the following instructions.</p>
                  <p className=" text-sm ml-7 text-red-500 capitalize" >
                    "{billInstructions}"
                  </p>
                </div>
              </div>
            ) : null}
          </div>
          <dl className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4"></dl>
        </div>
        <Slider show={show} setShow={setShow} tableItemData={tableItemData} />

        {/* {tableItemData[0]?.inclusions?<Slider show={show} setShow={setShow} title={tableItemData?.[0]?.itemName} inclusions={tableItemData[0].inclusions} />:""} */}
      </div>
      {billInstructions && billInstructions.length > 0 ? <div style={{ height: "90px" }}></div> : null}
    </>
  );
};
export default BillInfo;



