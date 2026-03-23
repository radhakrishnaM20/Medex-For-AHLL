// //@ts-nocheck

// import React from "react";
// import ordersService from "../../services/orders.service";
// import { useEffect, useState } from "react";
// import { ahllServiceTypes } from "../../models/MedexOrder";
// import skuservice from "../../services/sku.service";
// import Loader from "../Billing/Loader";
// import MedexCombobox from "../../utilities/combobox";
// import AlertMesseages from "../Billing/AlertMesseages";
// import { template } from "handlebars";
// import { useAppSelector } from "../../redux/hooks";
// import { PREFERENCE_TYPES } from "../../constants";
// import iamService from "../../services/iam.service";
// import ratecardService from "../../services/ratecards.service";
// import router, { Router, useRouter } from "next/router";
// import { ObjectUnsubscribedError } from "rxjs";

// function classNames(...classes) {
//   return classes.filter(Boolean).join(" ");
// }

// export const MapTemplates = () => {
//   const [departmentInfo, setdepartmentInfo] = useState({});
//   const [skuList, setSkuList] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [templateBydeptId, setTemplateByDeptId] = useState([]);
//   const [testId, setTestId] = useState({ testId: null, testName: null });
//   const [selectedTemplates, setSelectedTemplates] = useState([]);
//   const [alertMessage, setAlertMessage] = useState("");
//   const [showAlert, setShowAlert] = useState(false);
//   const [clearOnSelection, setClearOnSelection] = useState(false);
//   const [departmentsList, setDepartmentsList] = useState([]);
//   const [templateItem, setTemplateItem] = useState([]);
//   const [limit, setLimit] = useState(20);
//   const [assingedTemplateIds, setAssingedTemplateIds] = useState<any>([]);
//   const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);
//   const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
//   const [templateNameList, setTemplateNameList] = useState([]);
//   const [templateName, setTemplateName] = useState();
//   const [dataBinding, setDataBinding] = useState([]);
//   const [allTemplates, setAllTemplates] = useState([]);
//   const userPreferences: any = useAppSelector(
//     (state: any) => state.preferences
//   );
//   let testsSchema = {
//     testId: "",
//     testName: "",
//     departmentInfo: {},
//     templateIds: [],
//     // changeLog: [],
//   };
//   testsSchema.templateIds = assingedTemplateIds;
//   testsSchema.departmentInfo = departmentInfo;
//   testsSchema.testId = testId?.testId;
//   testsSchema.testName = testId?.testName;
//   // console.log(testsSchema, `testsSchema`);

//   let dataBindingSchema = {
//     testId: "",
//     testName: "",
//     departmentId: "",
//     departmentName: "",
//     templates: [],
//   };

//   useEffect(() => {
//     if (userPreferences) {
//       getAhllAppScopes();
//     }
//   }, [userPreferences]);
//   const getAhllAppScopes = async () => {
//     if (userPreferences?.length > 0) {
//       let preferneces = userPreferences?.find(
//         (AllScopes: any) =>
//           AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
//       );
//       setOneHubUserPreferences(preferneces);
//     }
//   };

//   // loggedInUser?.decodedTokenInfo?.facility?.facilityId
//   const facilityInfo = {
//     facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//     facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
//   };

//   const getDepartmentsList = async () => {
//     let deptList = [];
//     await iamService.getDepartmentsList().then((res: any) => {
//       // setAllDepartmentsList(res?.departments)
//       res?.data?.departments?.map((department: any) => {
//         deptList.push(department);
//       });
//       // setDepartmentsList(deptList);
//       // setDepartmentsList(deptList.sort((a: any, b: any) => a?.departmentName.localeCompare(b?.departmentName))?.slice(0, (limit ? limit : 20)));
//       setDepartmentsList(
//         deptList.sort((a: any, b: any) =>
//           a?.departmentName.localeCompare(b?.departmentName)
//         )
//       );
//     });
//   };

//   const departmentWiseHandler = async (e: any) => {
//     setLoading(true);
//     setSkuList((skuList) => []);
//     setTemplateByDeptId((templateBydeptId) => []);

//     let deptInfo = {
//       departmentId: e.target.value,
//       departmentName: e?.target?.selectedOptions?.[0]?.innerText,
//     };

//     setTestId({});

//     setdepartmentInfo({ ...deptInfo });

//     let rateCardIds = [];

//     await iamService
//       .getPreferenceByPreferenceType(PREFERENCE_TYPES.RATE_CARDS)
//       .then((res: any) => {
//         res?.preferenceInfo?.rateCards?.map((card: any) => {
//           rateCardIds.push(card?.rateCardId);
//         });
//       });

//     await ratecardService
//       .rateCardSkusByDeptId(rateCardIds, deptInfo?.departmentId)
//       .then((res: any) => {
//         const filteredSkus: any[] = [];
//         res?.data?.rateCards?.forEach((ratecard: any) => {
//           ratecard?.skus?.forEach((objSkus: any) => {
//             if (!skuList?.some((value: any) => value.skuId === objSkus?.skuId)) {
//               skuList.push({ ...objSkus });
//             }
//             filteredSkus.push({ ...objSkus });
//           });
//         });
//         // console.log(filteredSkus, "Filtered Skus")
//         setSkuList([...filteredSkus]);
//       });

//     await ordersService
//       .getTemplateByDeptId(
//         deptInfo?.departmentId,
//         loggedInUser?.decodedTokenInfo?.facility?.facilityId
//       )
//       .then((res: any) => {
//         setTemplateByDeptId([...res?.data?.templates]);
//         // setTemplateByDeptId((templateBydeptId) =>
//         //   templateBydeptId.concat(res?.data?.templates)
//         // );
//       });

//     setLoading(false);
//   };
//   // console.log(skuList, "skuListskuListskuListskuList");
//   const selectedTestHandler = async (tests: any) => {
//     // debugger;
//     setTestId({ ...testId, testId: tests?.skuId, testName: tests?.skuName });
//     // let filter: any = {};
//     // filter["testId"] = tests?.skuId;
//     // filter["departmentId"] = departmentInfo?.departmentId;
//     const assignedTests = await ordersService.getTemplateForTestMap(
//       tests?.skuId,
//       departmentInfo?.departmentId
//     );
//     // debugger;

//     dataBindingSchema.departmentId =
//       assignedTests?.data?.temlateForTest?.departmentInfo?.departmentId;
//     dataBindingSchema.departmentName =
//       assignedTests?.data?.temlateForTest?.departmentInfo?.departmentName;
//     dataBindingSchema.testId = assignedTests?.data?.temlateForTest?.testId;
//     dataBindingSchema.testName = assignedTests?.data?.temlateForTest?.testName;

//     // debugger;
//     if (assignedTests?.data?.temlateForTest?.templateIds?.length) {
//       const assignedTemplates = await ordersService.getTemplateFromTemplateId(
//         assignedTests?.data?.temlateForTest?.templateIds
//       );
//       // debugger;
//       // console.log(assignedTemplates?.data?.templates, "assignedTemplates");
//       assignedTemplates?.data?.templates?.map((objtemp) => {
//         // debugger;
//         if (!objtemp?.facilities || objtemp?.facilities?.some((objFac: any) => objFac?.facilityId === loggedInUser?.decodedTokenInfo?.facility?.facilityId)) {
//           dataBindingSchema.templates.push({
//             templateId: objtemp?.templateId,
//             templateName: objtemp?.templateName,
//           });
//         }
//         allTemplates.push(objtemp?.templateId);
//       });
//       setAllTemplates(() => allTemplates);
//       if (
//         !dataBinding?.some(
//           (objData) => objData?.testId === dataBindingSchema?.testId
//         )
//       ) {
//         dataBinding.push({ ...dataBindingSchema });
//       }
//     }

//     setDataBinding([...dataBinding]);
//     // console.log(assignedTests?.data, "assignedTests");

//     // if (assignedTemplates?.data?.templateAssign?.length > 0) {
//     //   if (selectedTemplates.length > 0) {
//     //     const objFilteredData = assignedTemplates?.data?.templateAssign?.filter(
//     //       (existTemplates) =>
//     //         !selectedTemplates?.some(
//     //           (newTemplates) => newTemplates?.testId === existTemplates?.testId
//     //         )
//     //     );
//     //     if (objFilteredData?.length > 0) {
//     //       setSelectedTemplates((selectedTemplates) =>
//     //         selectedTemplates.concat(objFilteredData)
//     //       );

//     //     }
//     //   } else {
//     //     assignedTemplates?.data?.templateAssign?.map(
//     //       (template: any, idx: any) => {
//     //         setSelectedTemplates((selectedTemplates) =>
//     //           selectedTemplates.concat(template)
//     //         );

//     //       }
//     //     );
//     //   }
//     // }
//   };

//   // console.log(dataBinding, "dataBinding");
//   const selectedTemplateHandler = async (item: any) => {
//     if (
//       dataBinding?.some(
//         (objData: any) =>
//           objData?.testId === testId?.testId &&
//           objData?.templates?.some(
//             (objTemp: any) => objTemp?.templateId === item?.templateId
//           )
//       )
//     ) {
//       setAlertMessage(`${item?.templateName} template already exists...`);
//       setShowAlert(true);
//     } else {
//       if (dataBinding?.some((objTest) => objTest?.testId === testId?.testId)) {
//         dataBinding?.map((objData: any) => {
//           if (objData?.testId === testId?.testId) {
//             objData?.templates?.push({
//               templateId: item?.templateId,
//               templateName: item?.templateName,
//             });
//             return;
//           }
//         });
//       } else {
//         dataBindingSchema.departmentId = departmentInfo?.departmentId;
//         dataBindingSchema.departmentName = departmentInfo?.departmentName;
//         dataBindingSchema.testId = testId?.testId;
//         dataBindingSchema.testName = testId?.testName;
//         dataBindingSchema.templates.push({
//           templateId: item?.templateId,
//           templateName: item?.templateName,
//         });
//         dataBinding.push({ ...dataBindingSchema });
//       }
//     }
//     setDataBinding([...dataBinding]);
//     // setTemplateItem((templateItem) =>
//     //   templateItem.concat(item)
//     // );
//     // if (assingedTemplateIds?.length > 0) {
//     //   const isItemAlreadyAssigned = assingedTemplateIds?.some(
//     //     (tempId: any) => tempId === item?.templateId
//     //   );
//     //   if (isItemAlreadyAssigned) {
//     //     setAlertMessage("Item already exists...");
//     //     setShowAlert(true);
//     //   } else {
//     //     setAssingedTemplateIds((assingedTemplateIds) => assingedTemplateIds.concat(item?.templateId));
//     //   }
//     // } else {
//     //   setAssingedTemplateIds((assingedTemplateIds) => assingedTemplateIds.concat(item?.templateId));
//     // }
//     // setSelectedTemplates((selectedTemplates) =>
//     // selectedTemplates.concat(testsSchema)
//     //  );

//     // await ordersService
//     // .getTemplateFromTemplateId(
//     //   assingedTemplateIds
//     // )
//     // .then((res: any) => {
//     //   setTemplateNameList((templateNameList) => {setTemplates(res?.data?.templates);
//     //   })});

//     // if (selectedTemplates?.length === 0) {
//     //   AssignToTestschema.departmentInfo = item?.departmentInfo;
//     //   AssignToTestschema.templateInfo.push(templateSchema);
//     //   setSelectedTemplates((selectedTemplates) =>
//     //     selectedTemplates.concat(AssignToTestschema)
//     //   );
//     // } else {
//     //   let objexistData = selectedTemplates?.filter(
//     //     (items: any) => items?.testId === testId?.testId
//     //   );
//     //   if (objexistData?.length > 0) {
//     //     selectedTemplates?.map((existItem: any, idx: any) => {
//     //       if (existItem?.testId === testId?.testId) {
//     //         let itemExists = existItem?.templateInfo?.filter(
//     //           (temp: any) => temp?.templateId === item?.templateId
//     //         );
//     //         if (itemExists.length > 0) {
//     //           setAlertMessage("Item already exists...");
//     //           setShowAlert(true);
//     //         } else {
//     //           selectedTemplates?.[idx]?.templateInfo.push(templateSchema);
//     //           setAlertMessage("Item added");
//     //           setShowAlert(true);
//     //         }
//     //       }
//     //     });
//     //     setSelectedTemplates([...selectedTemplates]);
//     //   } else {
//     //     AssignToTestschema.departmentInfo = item?.departmentInfo;
//     //     AssignToTestschema.templateInfo.push(templateSchema);
//     //     setSelectedTemplates((selectedTemplates) =>
//     //       selectedTemplates.concat(AssignToTestschema)
//     //     );
//     //   }
//     // }
//     // templateSchema = {
//     //   templateId: null,
//     //   templateName: null,
//     //   isActive: null,
//     // };
//     setLoading(false);
//   };

//   // console.log(templateItem, "templateItem");

//   const deleteTemplateHandler = (
//     template: any,
//     removeIndex,
//     testId,
//     testIndex
//   ) => {
//     setLoading(true);
//     const obj = confirm("Are you sure want to delete it....?");;
//     // console.log(obj, "deleteTemplateHandlerdeleteTemplateHandler");
//     if (obj === true) {
//       dataBinding[testIndex].templates?.splice(removeIndex, 1);
//       if (dataBinding?.[testIndex].templates?.length === 0) {
//         dataBinding?.splice(testIndex, 1);
//       }
//       setDataBinding([...dataBinding]);
//     }
//     setLoading(false);
//   };

//   const deleteTestHandler = (test, idx) => {
//     const obj = confirm("Are you sure want to delete it....?");;
//     // console.log(obj, "deleteTemplateHandlerdeleteTemplateHandler");
//     if (obj === true) {
//       dataBinding?.splice(idx, 1);
//       setDataBinding([...dataBinding]);
//     }
//   };

//   let TestTemplateSchema;

//   const mapTemplateHandler = async () => {
//     // console.log(dataBinding, "thisDataBinding");
//     for (let testTemplate of dataBinding) {
//       let templateIds: any = [];
//       for (let i = 0; i < testTemplate?.templates?.length; i++) {
//         templateIds.push(testTemplate?.templates?.[i]?.templateId);
//         // console.log(
//         //   testTemplate?.templates?.[i]?.templateId,
//         //   "testTemplate?.templates?.[i]?.templateId"
//         // );
//       }
//       // debugger;
//       templateIds.push(...allTemplates);
//       TestTemplateSchema = {
//         testId: testTemplate?.testId,
//         testName: testTemplate?.testName,
//         departmentInfo: {
//           departmentId: testTemplate?.departmentId,
//           departmentName: testTemplate?.departmentName,
//         },
//         templateIds: templateIds,
//       };

//       // console.log(
//       //   TestTemplateSchema,
//       //   "testTemplate?.templates?.[i]?.templateId"
//       // );

//       if (dataBinding?.length > 0) {
//         setLoading(true);
//         ordersService.assignTemplatesToTest(TestTemplateSchema).then((res) => {
//           return;
//         });
//         setClearOnSelection(true);
//         setSelectedTemplates([]);
//         setAlertMessage("Updated...");
//         setShowAlert(true);

//         router.push({
//           pathname: "/specialityTemplates/templatesDashboard",
//         });
//       } else {
//         setAlertMessage("Please Select Test and Template");
//         setShowAlert(true);
//       }
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     getDepartmentsList();
//   }, [loggedInUser]);

//   return (
//     <div className="w-full h-screen">
//       <div>
//         <h1 className="text-l font-bold pt-2 px-5">Map Templates to Tests</h1>
//         <div className="m-4 flex justify-between">
//           {/* select department */}

//           <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
//             <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
//               Department Name
//             </label>
//             <select
//               onChange={(e) => departmentWiseHandler(e)}
//               className="max-w-lg h-10 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
//             >
//               <option value="none">Select Department</option>
//               {departmentsList?.map((department: any) => (
//                 <option value={department?.departmentId}>
//                   {" "}
//                   {department?.departmentName}
//                 </option>
//               ))}
//             </select>
//           </div>

//           <div className="sm:mt-0 sm:col-span-2 sm:pr-3 ml-24">
//             <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
//               Select Test
//             </label>
//             {loading ? (
//               <Loader open={loading} setOpen={setLoading} />
//             ) : (
//               <MedexCombobox
//                 array={skuList}
//                 idKey="skuId"
//                 nameKey="skuName"
//                 onSelect={(items: any) => selectedTestHandler(items)}
//                 clearOnSelection={clearOnSelection}
//               />
//             )}
//           </div>
//           {testId?.testId ? (
//             <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
//               <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
//                 Select Template
//               </label>
//               <MedexCombobox
//                 array={templateBydeptId}
//                 idKey="templateId"
//                 nameKey="templateName"
//                 onSelect={(item: any) => selectedTemplateHandler(item)}
//                 clearOnSelection={true}
//               />
//             </div>
//           ) : null}

//           <div className="sm:mt-0 sm:col-span-1 sm:pr-5 pt-6">
//             {oneHubUserPreferences?.preferenceInfo.templates
//               .isTemplatesActionEnable.config.isMapTemplatesEnable ? (
//               <button
//                 onClick={() => mapTemplateHandler()}
//                 className="w-full inline-flex justify-center rounded-md border border-transparent 
//             shadow-sm px-4 py-2 bg-primary-500 text-base font-medium text-white hover:bg-primary-600 
//             focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-400 sm:ml-3 sm:w-auto 
//             sm:text-sm"
//               >
//                 Map Templates
//               </button>
//             ) : null}
//           </div>
//         </div>

//         <div className="overflow-x-auto max-h-[42rem] border-b border-gray-200 sm:rounded-lg shadow-lg">
//           <table className="w-full p-2 m-1 divide-gray-200">
//             <thead className="w-full bg-gray-100">
//               <tr className="">
//                 <th
//                   scope="col"
//                   className="text-left font-bold px-6 py-3  text-xs text-secondary-500 uppercase tracking-wider"
//                 >
//                   S.No
//                 </th>

//                 <th
//                   scope="col"
//                   className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                 >
//                   Department Name(s)
//                 </th>
//                 <th
//                   scope="col"
//                   className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                 >
//                   Test Name(s)
//                 </th>
//                 <th
//                   scope="col"
//                   className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                 >
//                   Template Name(s)
//                 </th>
//                 {/* <th
//                   scope="col"
//                   className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                 >
//                   Delete and change template
//                 </th> */}
//                 <th
//                   scope="col"
//                   className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                 >
//                   Delete Item
//                 </th>
//                 <th className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"></th>
//               </tr>
//             </thead>
//             <tbody className="bg-onPrimary divide-y divide-gray-200">
//               {dataBinding?.map((items: any, idx: any) => (
//                 <tr key={idx}>
//                   <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                     {idx + 1}
//                   </td>
//                   <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                     {items?.departmentName}
//                   </td>
//                   <td className="text-left px-6 py-4 break-words w-96 text-sm text-gray-500">
//                     {items?.testName}
//                   </td>
//                   <td className="text-left px-6 py-4 whitespace-nowrap text-sm font-medium">
//                     <div className="flex">
//                       <div className="text-left truncate px-1 py-1">
//                         {items?.templates?.map(
//                           (objTemp: any, removeIdx: any) => (
//                             <p className=" flex space-x-1 space-y-1 py-1">
//                               {objTemp?.templateName}
//                               <div
//                                 onClick={(template: any) =>
//                                   deleteTemplateHandler(
//                                     objTemp,
//                                     removeIdx,
//                                     items?.testId,
//                                     idx
//                                   )
//                                 }
//                               >
//                                 <div
//                                   className="absolute before:z-10 before:absolute before:left-6 before:-top-3 before:w-max before:max-w-xs before:-translate-x-10 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-6 after:-top-3 after:h-0 after:w-0 after:-translate-x-4 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
//                                   data-tip="Delete Template"
//                                 >
//                                   <a
//                                     href="#"
//                                     className="text-primary-600 hover:text-primary-900 transition duration-10 ease-in-out"
//                                     title="Delete"
//                                   >
//                                     <svg
//                                       xmlns="http://www.w3.org/2000/svg"
//                                       fill="none"
//                                       viewBox="0 0 24 24"
//                                       strokeWidth="1.5"
//                                       stroke="#ff0000"
//                                       class="w-5 h-5"
//                                     >
//                                       <path
//                                         strokeLinecap="round"
//                                         strokeLinejoin="round"
//                                         d="M6 18L18 6M6 6l12 12"
//                                       />
//                                     </svg>
//                                   </a>
//                                 </div>
//                               </div>
//                             </p>
//                           )
//                         )}
//                       </div>
//                     </div>
//                     {/* ))} */}
//                   </td>
//                   <td className="text-left  px-10 py-4 whitespace-nowrap  text-sm font-medium">
//                     <div
//                       // className="space-x-3 space-y-3 flex justify-center"
//                       onClick={(template: any) => deleteTestHandler(items, idx)}
//                     >
//                       <div
//                         className="relative before:z-10 before:absolute before:left-6 before:-top-3 before:w-max before:max-w-xs before:-translate-x-10 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-6 after:-top-3 after:h-0 after:w-0 after:-translate-x-4 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
//                         data-tip="Delete Item"
//                       >
//                         <a
//                           href="#"
//                           className="text-primary-600 hover:text-primary-900 transition duration-10 ease-in-out"
//                           title="Delete"
//                         >
//                           <svg
//                             xmlns="http://www.w3.org/2000/svg"
//                             fill="none"
//                             viewBox="0 0 24 24"
//                             strokeWidth="1.5"
//                             stroke="#000000"
//                             class="w-6 h-6"
//                           >
//                             <path
//                               strokeLinecap="round"
//                               strokeLinejoin="round"
//                               d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
//                             />
//                           </svg>
//                         </a>
//                       </div>
//                     </div>
//                   </td>
//                   <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500"></td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       </div>

//       <div>
//         <AlertMesseages
//           message={alertMessage}
//           open={showAlert}
//           setOpen={setShowAlert}
//         />
//       </div>
//     </div>
//   );
// };

import React, { useEffect, useState } from "react";
import ordersService from "../../services/orders.service";
import Loader from "../Billing/Loader";
import MedexCombobox from "../../utilities/combobox";
import AlertMesseages from "../Billing/AlertMesseages";
import { template } from "handlebars";
import { useAppSelector } from "../../redux/hooks";
import { PREFERENCE_TYPES } from "../../constants";
import iamService from "../../services/iam.service";
import ratecardService from "../../services/ratecards.service";
import router from "next/router";

export const MapTemplates = () => {
  const [departmentInfo, setdepartmentInfo] = useState<any>({});
  const [skuList, setSkuList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [templateBydeptId, setTemplateByDeptId] = useState<any[]>([]);
  const [testId, setTestId] = useState<any>({ testId: null, testName: null });
  const [alertMessage, setAlertMessage] = useState("");
  const [showAlert, setShowAlert] = useState(false);
  const [clearOnSelection, setClearOnSelection] = useState(false);
  const [departmentsList, setDepartmentsList] = useState<any[]>([]);
  const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  const [dataBinding, setDataBinding] = useState<any[]>([]);
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );

  const createDataBindingSchema = (): any => ({
    testId: "",
    testName: "",
    departmentId: "",
    departmentName: "",
    templates: [] as any[],
    existingTemplateIds: [] as any[],
  });

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences]);
  const getAhllAppScopes = async () => {
    if (userPreferences?.length > 0) {
      const preferneces = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      setOneHubUserPreferences(preferneces);
    }
  };

  const getDepartmentsList = async () => {
    const res: any = await iamService.getDepartmentsList();
    const deptList = res?.data?.departments ?? [];
    setDepartmentsList(
      [...deptList].sort((a: any, b: any) =>
        a?.departmentName.localeCompare(b?.departmentName)
      )
    );
  };

  const departmentWiseHandler = async (e: any) => {
    setLoading(true);
    try {
      setSkuList([]);
      setTemplateByDeptId([]);
      setDataBinding([]);
      setClearOnSelection(false);

      const deptInfo = {
        departmentId: e.target.value,
        departmentName: e?.target?.selectedOptions?.[0]?.innerText,
      };

      setTestId({ testId: null, testName: null });
      setdepartmentInfo({ ...deptInfo });

      const prefRes: any = await iamService.getPreferenceByPreferenceType(
        PREFERENCE_TYPES.RATE_CARDS
      );
      const rateCardIds: any[] = (prefRes?.preferenceInfo?.rateCards ?? []).map(
        (card: any) => card?.rateCardId
      );

      const skusRes: any = await (ratecardService as any).rateCardSkusByDeptId(
        rateCardIds,
        deptInfo?.departmentId
      );
      const skuById = new Map<string, any>();
      skusRes?.data?.rateCards?.forEach((ratecard: any) => {
        ratecard?.skus?.forEach((objSkus: any) => {
          if (objSkus?.skuId && !skuById.has(objSkus.skuId)) {
            skuById.set(objSkus.skuId, { ...objSkus });
          }
        });
      });
      setSkuList([...skuById.values()]);

      const templatesRes: any = await (ordersService as any).getTemplateByDeptId(
        deptInfo?.departmentId,
        loggedInUser?.decodedTokenInfo?.facility?.facilityId
      );
      setTemplateByDeptId([...(templatesRes?.data?.templates ?? [])]);
    } finally {
      setLoading(false);
    }
  };
  // console.log(skuList, "skuListskuListskuListskuList");
  const selectedTestHandler = async (tests: any) => {
    // setLoading(true);
    try {
      setTestId({ testId: tests?.skuId, testName: tests?.skuName });

      const assignedTests: any = await ordersService.getTemplateForTestMap(
        tests?.skuId,
        departmentInfo?.departmentId
      );

      const schema = createDataBindingSchema();
      schema.departmentId =
        assignedTests?.data?.temlateForTest?.departmentInfo?.departmentId;
      schema.departmentName =
        assignedTests?.data?.temlateForTest?.departmentInfo?.departmentName;
      schema.testId = assignedTests?.data?.temlateForTest?.testId;
      schema.testName = assignedTests?.data?.temlateForTest?.testName;

      const existingTemplateIds: any[] =
        assignedTests?.data?.temlateForTest?.templateIds ?? [];
      schema.existingTemplateIds = [...existingTemplateIds];

      if (existingTemplateIds?.length) {
        const assignedTemplates: any =
          await ordersService.getTemplateFromTemplateId(existingTemplateIds);
        assignedTemplates?.data?.templates?.forEach((objtemp: any) => {
          const isAllowedFacility =
            !objtemp?.facilities ||
            objtemp?.facilities?.some(
              (objFac: any) =>
                objFac?.facilityId ===
                loggedInUser?.decodedTokenInfo?.facility?.facilityId
            );
          if (isAllowedFacility) {
            schema.templates.push({
              templateId: objtemp?.templateId,
              templateName: objtemp?.templateName,
            });
          }
        });
      }

      setDataBinding((prev: any[]) => {
        if (!schema?.testId) return prev;
        if (prev?.some((objData: any) => objData?.testId === schema?.testId)) {
          return prev;
        }
        return [...prev, schema];
      });
    } finally {
      // setLoading(false);
    }

    // if (assignedTemplates?.data?.templateAssign?.length > 0) {
    //   if (selectedTemplates.length > 0) {
    //     const objFilteredData = assignedTemplates?.data?.templateAssign?.filter(
    //       (existTemplates) =>
    //         !selectedTemplates?.some(
    //           (newTemplates) => newTemplates?.testId === existTemplates?.testId
    //         )
    //     );
    //     if (objFilteredData?.length > 0) {
    //       setSelectedTemplates((selectedTemplates) =>
    //         selectedTemplates.concat(objFilteredData)
    //       );

    //     }
    //   } else {
    //     assignedTemplates?.data?.templateAssign?.map(
    //       (template: any, idx: any) => {
    //         setSelectedTemplates((selectedTemplates) =>
    //           selectedTemplates.concat(template)
    //         );

    //       }
    //     );
    //   }
    // }
  };

  // console.log(dataBinding, "dataBinding");
  const selectedTemplateHandler = async (item: any) => {
    if (!testId?.testId) return;

    const alreadyExists = dataBinding?.some(
      (objData: any) =>
        objData?.testId === testId?.testId &&
        objData?.templates?.some(
          (objTemp: any) => objTemp?.templateId === item?.templateId
        )
    );

    if (alreadyExists) {
      setAlertMessage(`${item?.templateName} template already exists...`);
      setShowAlert(true);
    } else {
      setDataBinding((prev: any[]) => {
        const templateToAdd = {
          templateId: item?.templateId,
          templateName: item?.templateName,
        };

        const found = prev?.some((objTest: any) => objTest?.testId === testId?.testId);
        if (found) {
          return prev.map((objData: any) => {
            if (objData?.testId !== testId?.testId) return objData;
            return {
              ...objData,
              templates: [...(objData?.templates ?? []), templateToAdd],
            };
          });
        }

        const schema = createDataBindingSchema();
        schema.departmentId = departmentInfo?.departmentId;
        schema.departmentName = departmentInfo?.departmentName;
        schema.testId = testId?.testId;
        schema.testName = testId?.testName;
        schema.templates = [templateToAdd];

        return [...prev, schema];
      });
    }
    // setTemplateItem((templateItem) =>
    //   templateItem.concat(item)
    // );
    // if (assingedTemplateIds?.length > 0) {
    //   const isItemAlreadyAssigned = assingedTemplateIds?.some(
    //     (tempId: any) => tempId === item?.templateId
    //   );
    //   if (isItemAlreadyAssigned) {
    //     setAlertMessage("Item already exists...");
    //     setShowAlert(true);
    //   } else {
    //     setAssingedTemplateIds((assingedTemplateIds) => assingedTemplateIds.concat(item?.templateId));
    //   }
    // } else {
    //   setAssingedTemplateIds((assingedTemplateIds) => assingedTemplateIds.concat(item?.templateId));
    // }
    // setSelectedTemplates((selectedTemplates) =>
    // selectedTemplates.concat(testsSchema)
    //  );

    // await ordersService
    // .getTemplateFromTemplateId(
    //   assingedTemplateIds
    // )
    // .then((res: any) => {
    //   setTemplateNameList((templateNameList) => {setTemplates(res?.data?.templates);
    //   })});

    // if (selectedTemplates?.length === 0) {
    //   AssignToTestschema.departmentInfo = item?.departmentInfo;
    //   AssignToTestschema.templateInfo.push(templateSchema);
    //   setSelectedTemplates((selectedTemplates) =>
    //     selectedTemplates.concat(AssignToTestschema)
    //   );
    // } else {
    //   let objexistData = selectedTemplates?.filter(
    //     (items: any) => items?.testId === testId?.testId
    //   );
    //   if (objexistData?.length > 0) {
    //     selectedTemplates?.map((existItem: any, idx: any) => {
    //       if (existItem?.testId === testId?.testId) {
    //         let itemExists = existItem?.templateInfo?.filter(
    //           (temp: any) => temp?.templateId === item?.templateId
    //         );
    //         if (itemExists.length > 0) {
    //           setAlertMessage("Item already exists...");
    //           setShowAlert(true);
    //         } else {
    //           selectedTemplates?.[idx]?.templateInfo.push(templateSchema);
    //           setAlertMessage("Item added");
    //           setShowAlert(true);
    //         }
    //       }
    //     });
    //     setSelectedTemplates([...selectedTemplates]);
    //   } else {
    //     AssignToTestschema.departmentInfo = item?.departmentInfo;
    //     AssignToTestschema.templateInfo.push(templateSchema);
    //     setSelectedTemplates((selectedTemplates) =>
    //       selectedTemplates.concat(AssignToTestschema)
    //     );
    //   }
    // }
    // templateSchema = {
    //   templateId: null,
    //   templateName: null,
    //   isActive: null,
    // };
  };

  // console.log(templateItem, "templateItem");

  const deleteTemplateHandler = (
    template: any,
    removeIndex: any,
    testId: any,
    testIndex: any
  ) => {
    const ok = confirm("Are you sure want to delete it....?");
    if (!ok) return;

    setDataBinding((prev: any[]) => {
      const next = prev.map((row: any, idx: number) => {
        if (idx !== testIndex) return row;
        const nextTemplates = [...(row?.templates ?? [])];
        nextTemplates.splice(removeIndex, 1);
        return { ...row, templates: nextTemplates };
      });
      return next.filter((row: any) => (row?.templates ?? []).length > 0);
    });
  };

  const deleteTestHandler = (test: any, idx: any) => {
    const ok = confirm("Are you sure want to delete it....?");
    if (!ok) return;

    setDataBinding((prev: any[]) => prev.filter((_: any, i: number) => i !== idx));
  };

  const mapTemplateHandler = async () => {
    if (!dataBinding?.length) {
      setAlertMessage("Please Select Test and Template");
      setShowAlert(true);
      return;
    }

    setLoading(true);
    try {
      for (const testTemplate of dataBinding as any[]) {
        const selectedTemplateIds =
          testTemplate?.templates?.map((t: any) => t?.templateId) ?? [];
        const existingTemplateIds = testTemplate?.existingTemplateIds ?? [];
        const templateIds = Array.from(
          new Set([...existingTemplateIds, ...selectedTemplateIds].filter(Boolean))
        );

        const TestTemplateSchema = {
          testId: testTemplate?.testId,
          testName: testTemplate?.testName,
          departmentInfo: {
            departmentId: testTemplate?.departmentId,
            departmentName: testTemplate?.departmentName,
          },
          templateIds,
        };

        await ordersService.assignTemplatesToTest(TestTemplateSchema);
      }

      setClearOnSelection(true);
      setAlertMessage("Updated...");
      setShowAlert(true);
      router.push({
        pathname: "/specialityTemplates/templatesDashboard",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getDepartmentsList();
  }, [loggedInUser]);

  return (
    <div className="w-full h-screen">
      <div>
        <h1 className="text-l font-bold pt-2 px-5">Map Templates to Tests</h1>
        <div className="m-4 flex justify-between">
          {/* select department */}

          <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
            <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
              Department Name
            </label>
            <select
              onChange={(e) => departmentWiseHandler(e)}
              className="max-w-lg h-10 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
            >
              <option value="none">Select Department</option>
              {departmentsList?.map((department: any) => (
                <option key={department?.departmentId} value={department?.departmentId}>
                  {" "}
                  {department?.departmentName}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:mt-0 sm:col-span-2 sm:pr-3 ml-24">
            <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
              Select Test
            </label>
            {loading ? (
              <Loader open={loading} setOpen={setLoading} />
            ) : (
              <MedexCombobox
                array={skuList}
                idKey="skuId"
                nameKey="skuName"
                onSelect={(items: any) => selectedTestHandler(items)}
                clearOnSelection={clearOnSelection}
              />
            )}
          </div>
          {testId?.testId ? (
            <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
              <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                Select Template
              </label>
              <MedexCombobox
                array={templateBydeptId}
                idKey="templateId"
                nameKey="templateName"
                onSelect={(item: any) => selectedTemplateHandler(item)}
                clearOnSelection={true}
              />
            </div>
          ) : null}

          <div className="sm:mt-0 sm:col-span-1 sm:pr-5 pt-6">
            {oneHubUserPreferences?.preferenceInfo?.templates?.isTemplatesActionEnable?.config
              ?.isMapTemplatesEnable ? (
              <button
                onClick={() => mapTemplateHandler()}
                className="w-full inline-flex justify-center rounded-md border border-transparent 
            shadow-sm px-4 py-2 bg-primary-500 text-base font-medium text-white hover:bg-primary-600 
            focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-400 sm:ml-3 sm:w-auto 
            sm:text-sm"
              >
                Map Templates
              </button>
            ) : null}
          </div>
        </div>

        <div className="overflow-x-auto max-h-[42rem] border-b border-gray-200 sm:rounded-lg shadow-lg">
          <table className="w-full p-2 m-1 divide-gray-200">
            <thead className="w-full bg-gray-100">
              <tr className="">
                <th
                  scope="col"
                  className="text-left font-bold px-6 py-3  text-xs text-secondary-500 uppercase tracking-wider"
                >
                  S.No
                </th>

                <th
                  scope="col"
                  className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                >
                  Department Name(s)
                </th>
                <th
                  scope="col"
                  className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                >
                  Test Name(s)
                </th>
                <th
                  scope="col"
                  className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                >
                  Template Name(s)
                </th>
                {/* <th
                  scope="col"
                  className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                >
                  Delete and change template
                </th> */}
                <th
                  scope="col"
                  className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                >
                  Delete Item
                </th>
                <th className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"></th>
              </tr>
            </thead>
            <tbody className="bg-onPrimary divide-y divide-gray-200">
              {dataBinding?.map((items: any, idx: any) => (
                <tr key={idx}>
                  <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {idx + 1}
                  </td>
                  <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {items?.departmentName}
                  </td>
                  <td className="text-left px-6 py-4 break-words w-96 text-sm text-gray-500">
                    {items?.testName}
                  </td>
                  <td className="text-left px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex">
                      <div className="text-left truncate px-1 py-1">
                        {items?.templates?.map(
                          (objTemp: any, removeIdx: any) => (
                            <p key={objTemp?.templateId ?? removeIdx} className=" flex space-x-1 space-y-1 py-1">
                              {objTemp?.templateName}
                              <div
                                onClick={(template: any) =>
                                  deleteTemplateHandler(
                                    objTemp,
                                    removeIdx,
                                    items?.testId,
                                    idx
                                  )
                                }
                              >
                                <div
                                  className="absolute before:z-10 before:absolute before:left-6 before:-top-3 before:w-max before:max-w-xs before:-translate-x-10 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-6 after:-top-3 after:h-0 after:w-0 after:-translate-x-4 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                                  data-tip="Delete Template"
                                >
                                  <a
                                    href="#"
                                    className="text-primary-600 hover:text-primary-900 transition duration-10 ease-in-out"
                                    title="Delete"
                                  >
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      fill="none"
                                      viewBox="0 0 24 24"
                                      strokeWidth="1.5"
                                      stroke="#ff0000"
                                      className="w-5 h-5"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M6 18L18 6M6 6l12 12"
                                      />
                                    </svg>
                                  </a>
                                </div>
                              </div>
                            </p>
                          )
                        )}
                      </div>
                    </div>
                    {/* ))} */}
                  </td>
                  <td className="text-left  px-10 py-4 whitespace-nowrap  text-sm font-medium">
                    <div
                      // className="space-x-3 space-y-3 flex justify-center"
                      onClick={(template: any) => deleteTestHandler(items, idx)}
                    >
                      <div
                        className="relative before:z-10 before:absolute before:left-6 before:-top-3 before:w-max before:max-w-xs before:-translate-x-10 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-6 after:-top-3 after:h-0 after:w-0 after:-translate-x-4 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                        data-tip="Delete Item"
                      >
                        <a
                          href="#"
                          className="text-primary-600 hover:text-primary-900 transition duration-10 ease-in-out"
                          title="Delete"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth="1.5"
                            stroke="#000000"
                            className="w-6 h-6"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                            />
                          </svg>
                        </a>
                      </div>
                    </div>
                  </td>
                  <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500"></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <AlertMesseages
          message={alertMessage}
          open={showAlert}
          setOpen={setShowAlert}
        />
      </div>
    </div>
  );
};
