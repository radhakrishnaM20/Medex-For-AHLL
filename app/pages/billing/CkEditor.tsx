//@ts-nocheck

import React, { useState, useEffect, useRef } from "react";
import iamService from "../../services/iam.service";
import ordersService from "../../services/orders.service";
import { ahllServiceTypes } from "../../models/MedexOrder";
import MedexCombobox from "../../utilities/combobox";
import { XIcon } from "@heroicons/react/solid";
import AlertMesseages from "../../components/Billing/AlertMesseages";
import Loader from "../../components/Billing/Loader";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import ratecardService from "../../services/ratecards.service";
import router, { Router, useRouter } from "next/router";

function classNames(...classes) {
  return classes.filter(Boolean).join(" ");
}

export default function ckEditor() {
  const [editorLoaded, setEditorLoaded] = useState(false);
  const [data1, setData1] = useState<any>("");
  const [templateName, setTemplateName] = useState("");
  const [departmentInfo, setdepartmentInfo] = useState({});
  const [loading, setLoading] = useState(false);
  const [facilityList, setFacilityList] = useState([]);
  const [templateBydeptId, setTemplateByDeptId] = useState([]);
  const [testId, setTestId] = useState({ testId: null, testName: null });
  const [selectedFacilityList, setSelectedFacilityList] = useState([]);
  const [alertMessage, setAlertMessage] = useState("");
  const [showAlert, setShowAlert] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [clearOnSelection, setClearOnSelection] = useState(false);
  const [deptSelected, setDeptSelected] = useState(false);
  const [skuList, setSkuList] = useState([]);
  const [departmentsList, setDepartmentsList] = useState([]);
  const [mappedTests, setMappedTests] = useState([]);
  const [showLoader, setShowLoader] = useState(false);

  const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);

  // let departmentName = "";

  useEffect(() => {
    setEditorLoaded(true);
    getFacilityList();
    getDepartmentsList();
  }, []);

  const editorRef: any = useRef();
  const { CKEditor, ClassicEditor } = editorRef.current || {};

  useEffect(() => {
    editorRef.current = {
      CKEditor: require("@ckeditor/ckeditor5-react").CKEditor, // v3+
      ClassicEditor: require("@ckeditor/ckeditor5-build-classic"),
      // styles: require("@ckeditor/ckeditor5-basic-styles")
    };

    setData1("");
    setTemplateName("");
  }, []);

  //   const editorConfiguration = {
  //     plugins: [ Essentials, Bold ],
  //     toolbar: [ 'bold', 'italic' ]
  // };

  const getFacilityList = () => {
    iamService
      .getFacilities()
      .then((list: any) =>
        setFacilityList((facilityList) => list?.data?.facilities)
      );
  };

  const getDepartmentsList = async () => {
    setShowLoader(true);
    await iamService.getDepartmentsList().then((res: any) => {
      res?.data?.departments?.map((department: any) => {
        // if(department?.departmentName?.toLowerCase().includes("radiology")
        // || department?.departmentName?.toLowerCase().includes("cardiology")
        // ){
        departmentsList.push(department);
        // setDepartmentsList(departmentsList)
        setDepartmentsList(
          departmentsList.sort((a: any, b: any) =>
            a?.departmentName.localeCompare(b?.departmentName)
          )
        );

        // }
      });
    });
    setShowLoader(false);
  };

  const serviceTypeHandler = async (e: any) => {
    setLoading(true);
    setSkuList((skuList) => []);
   //setTemplateByDeptId((templateBydeptId) => []);

    // if (e.target.value !== "none") {
      let deptInfo = {
        departmentId: e.target.value,
        departmentName: e?.target?.selectedOptions?.[0]?.innerText,
      };
      setdepartmentInfo(deptInfo);
      setDeptSelected(true);
    // }
    //  else {
    //   setDeptSelected(false);
    // }

    setTestId({});

    let rateCardIds = [];

    await iamService
      .getPreferenceByPreferenceType(PREFERENCE_TYPES.RATE_CARDS)
      .then((res: any) => {
        res?.preferenceInfo?.rateCards?.map((card: any) => {
          rateCardIds.push(card?.rateCardId);
        });
      });

    await ratecardService
      .rateCardSkusByDeptId(rateCardIds, deptInfo?.departmentId)
      .then((res: any) => {
        res?.data?.rateCards?.map((ratecard: any) => {
          setSkuList((searches) => searches.concat(ratecard?.skus));
        });
      });

    // await ordersService
    //   .getTemplateByDeptId(
    //     deptInfo?.departmentId
    //   )
    //   .then((res: any) => {
    //     setTemplateByDeptId((templateBydeptId) =>
    //       templateBydeptId.concat(res?.data?.templates)
    //     );
    //   });

      setLoading(false);
  };

  // const selectedTestHandler = async (tests: any) => {
  //   console.log(tests, "testsRedioloty")
  //   let selectedTestInfo = {
  //     skuId: tests?.skuId,
  //     skuName: tests?.skuName
  //   }

  //   setMappedTests(selectedTestInfo);

  //   setTestId({ ...testId, testId: tests?.skuId, testName: tests?.skuName });
  //   let filter: any = {};
  //   filter["testId"] = tests?.skuId;
  //   const assignedTemplates = await ordersService.getTemplatesByTest();

  //   if (assignedTemplates?.data?.templateAssign?.length > 0) {
  //     if (selectedTemplates.length > 0) {
  //       const objFilteredData = assignedTemplates?.data?.templateAssign?.filter(
  //         (existTemplates) =>
  //           !selectedTemplates?.some(
  //             (newTemplates) => newTemplates?.testId === existTemplates?.testId
  //           )
  //       );
  //       if (objFilteredData?.length > 0) {
  //         setSelectedTemplates((selectedTemplates) =>
  //           selectedTemplates.concat(objFilteredData)
  //         );
       
  //       }
  //     } else {
  //       assignedTemplates?.data?.templateAssign?.map(
  //         (template: any, idx: any) => {
  //           setSelectedTemplates((selectedTemplates) =>
  //             selectedTemplates.concat(template)
  //           );
      
  //         }
  //       );
  //     }
  //   }
  // };

  const facilitySelectionHandler = (item: any) => {
    if (selectedFacilityList.length === 0) {
      const facilityInfo = {
        facilityId: item?.facilityId,
        facilityName: item?.facilityName,
      };
      setSelectedFacilityList((selectedFacilityList) =>
        selectedFacilityList.concat(facilityInfo)
      );
    } else {
      const facilityexists = selectedFacilityList?.filter(
        (facility: any) => facility?.facilityId === item?.facilityId
      );
      if (facilityexists.length > 0) {
        setAlertMessage("Facility already exits...");
        setShowAlert(true);
      } else {
        const facilityInfo = {
          facilityId: item?.facilityId,
          facilityName: item?.facilityName,
        };
        setSelectedFacilityList((selectedFacilityList) =>
          selectedFacilityList.concat(facilityInfo)
        );
      }
    }
  };

  const selectAllFacilitiesHandler = (e) => {
    if (e.target.checked) {
      setSelectedFacilityList(facilityList);
      setIsChecked(e.target.checked);
    } else {
      setSelectedFacilityList([]);
      setIsChecked(e.target.checked);
    }
  };

  const deleteFacilityHandler = (facility: any) => {
    const updatedList = selectedFacilityList?.filter(
      (list: any) => list?.facilityId !== facility?.facilityId
    );
    setSelectedFacilityList(updatedList);
  };

  const submitHandler = async () => {
    if (
      templateName === "" ||
      data1 === "" ||
      !deptSelected
    ) {
      setAlertMessage("Please enter all the required values...");
      setShowAlert(true);
    } else {
      let templateInfo = {
        templateId: "",
        departmentInfo: departmentInfo,
        templateName: templateName,
        templateContent: data1,
        // facilityInfo: selectedFacilityList,
        // metaInfo: metaInfo,
        changeLog: [],
        isActive: true,
      };
     await ordersService.createTemplate(templateInfo).then((res: any) => {
        // console.log("creating template", templateInfo);
      });
      // departmentName = "none"
      setClearOnSelection(true);
      setAlertMessage("Created Template..");
      setShowAlert(true);
      setData1("");
      setTemplateName("");
      setSelectedFacilityList([]);
      setIsChecked(false);

      router.push({
        pathname: "/specialityTemplates/templatesDashboard",
      });
    }
  };
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences]);
  const getAhllAppScopes = async () => {
    if (userPreferences?.length > 0) {
      let preferneces = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      setOneHubUserPreferences(preferneces);
    }
  };

  // console.log(mappedTests, "mappedTests")

  return (
    <div className="w-full h-screen">
      {showLoader ? (
        <Loader open={showLoader} setOpen={setShowLoader} />
      ) : oneHubUserPreferences?.preferenceInfo.templates
          .isTemplatesActionEnable.config.isCreateTemplatesEnable ? (
        <div>
          <h1 className="text-l font-bold pt-2 px-5">Create Template</h1>
          <div>
            <div className="flex justify-between m-4 ">
              {/* drop-down to select department type */}

              <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                  Department Name
                </label>
                <select
                  onChange={(e) => serviceTypeHandler(e)}
                  className="max-w-lg h-10 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                  // value={departmentName}
                  defaultValue="none"
                >
                  <option value="none">Select Department</option>
                  {departmentsList?.map((department: any) => (
                    <option value={department?.departmentId}>
                      {" "}
                      {department?.departmentName}
                    </option>
                  ))}
                </select>
              </div>
              {/* <div className="sm:mt-0 sm:col-span-2 sm:pr-3 ml-24">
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
              </div> */}

              {/* template name */}
              <div className="ml-8 sm:mt-0 sm:col-span-1 sm:pr-5">
                <label className="ml-1 block text-secondary-700 text-sm font-bold ml-2 pl-1">
                  Template Name
                </label>
                <input
                  value={templateName}
                  autoComplete="off"
                  placeholder="Enter Template Name"
                  onChange={(e) => setTemplateName(e.target.value)}
                  className=" form-control w-56 px-3 mt-2 ml-2 h-10 py-1.5 text-base font-normal text-gray-700 
             bg-white bg-clip-padding border border-solid border-gray-300 rounded transition ease-in-out 
             m-0 focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none
             "
                />
              </div>

              {/* <div className="ml-4 sm:mt-0 sm:col-span-1 sm:pr-5">
                <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                  Facility/Facilities
                </label>
                <MedexCombobox
                  array={facilityList}
                  idKey="facilityId"
                  nameKey="facilityName"
                  onSelect={(item: any) => facilitySelectionHandler(item)}
                  clearOnSelection={true}
                />
                <div>
                  <input
                    // checked = {!isChecked}
                    defaultChecked={false}
                    checked={isChecked}
                    type="checkbox"
                    className="text-sm ml-1 text-blue-600 "
                    onClick={(e) => selectAllFacilitiesHandler(e)}
                  />
                  <label className="text-sm mt-2 ml-1 text-blue-600 ">
                    All Facilities
                  </label>
                </div>
              </div> */}

              {/* Submit button */}
              <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                <div className="mt-3 pt-3 ">
                  <button
                    onClick={() => submitHandler()}
                    className="w-full inline-flex justify-center rounded-md border border-transparent 
             shadow-sm px-4 py-2 bg-primary-500 text-base font-medium text-white hover:bg-primary-600 
             focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-400 sm:ml-3 sm:w-auto 
             sm:text-sm"
                  >
                    Submit
                  </button>
                </div>
              </div>
            </div>
            {isChecked ? (
              <div className="ml-2 pl-2"> Added All Facilities </div>
            ) : selectedFacilityList?.length > 0 ? (
              <div className="ml-2 pl-1 py-2 text-blue-600">
                <h2 className="text-sm font-medium text-gray-500 pl-2">
                  Selected Facilities
                </h2>
                <ul
                  role="list"
                  className="mt-3 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4"
                >
                  {selectedFacilityList?.map((facility: any) => (
                    <li
                      key={facility.facilityId}
                      className="col-span-1 flex rounded-md shadow-sm"
                    >
                      <div className="flex flex-1 items-center justify-between truncate rounded-r-md border-t border-r border-b border-gray-200 bg-white">
                        <div className="flex-1 truncate px-4 py-2 text-sm">
                          <p className="font-medium text-gray-900 hover:text-gray-600">
                            {facility?.facilityName}
                          </p>
                        </div>
                        <div className="flex-shrink-0 pr-2">
                          <button
                            type="button"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white bg-transparent text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                            onClick={() => deleteFacilityHandler(facility)}
                          >
                            <XIcon className="h-5 w-5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="ml-3 pl-2 py-2"> No facilities are added.</div>
            )}
          </div>
          <div className="overflow-y-auto  max-h-[42rem]">
            {editorLoaded ? (
              <div className="pl-4">
                <CKEditor
                  type=""
                  name={name}
                  // config={ styles }
                  editor={ClassicEditor}
                  data={data1}
                  onChange={(event: any, editor: any) => {
                    const data = editor.getData();
                    setData1(data);
                  }}
                />
              </div>
            ) : (
              <div>Editor loading</div>
            )}
          </div>
        </div>
      ) : (
        <NotAuthorized />
      )}
      <AlertMesseages
        message={alertMessage}
        open={showAlert}
        setOpen={setShowAlert}
      />
      {/* {JSON.stringify(data)} */}
    </div>
  );
}
