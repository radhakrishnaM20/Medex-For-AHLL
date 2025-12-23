import React, { useState, useEffect, Suspense } from "react";
import router from "next/router";
import { Select } from "antd";

import ClientSideCustomEditor from "../../components/CKEditor/ClientSideEditor";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import AlertMesseages from "../../components/Billing/AlertMesseages";
import ratecardService from "../../services/ratecards.service";
import ordersService from "../../services/orders.service";
import Loader from "../../components/Billing/Loader";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";

import "antd/dist/antd.css";

export default function ckEditor() {
  // state variables
  const loggedInUser = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  const userPreferences = useAppSelector(
    (state: RootState) => state.preferences
  );
  // component variables
  const [data1, setData1] = useState<any>("");
  const [skuList, setSkuList] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [mappedTests, setMappedTests] = useState<any[]>([]);
  const [alertMessage, setAlertMessage] = useState<any>("");
  const [templateName, setTemplateName] = useState<any>("");
  const [showAlert, setShowAlert] = useState<boolean>(false);
  const [isChecked, setIsChecked] = useState<boolean>(false);
  const [facilityList, setFacilityList] = useState<any[]>([]);
  const [showLoader, setShowLoader] = useState<boolean>(false);
  const [departmentInfo, setdepartmentInfo] = useState<any>({});
  const [deptSelected, setDeptSelected] = useState<boolean>(false);
  const [editorLoaded, setEditorLoaded] = useState<boolean>(false);
  const [departmentsList, setDepartmentsList] = useState<any[]>([]);
  const [templateBydeptId, setTemplateByDeptId] = useState<any[]>([]);
  const [clearOnSelection, setClearOnSelection] = useState<boolean>(false);
  const [selectedFacilityList, setSelectedFacilityList] = useState<any>([]);
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>(null);
  const [testId, setTestId] = useState<any>({ testId: null, testName: null });

  // side-effects
  useEffect(() => {
    setData1("");
    setEditorLoaded(true);
    getFacilityList();
    getDepartmentsList();
    setTemplateName("");
  }, []);

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences]);

  const filterArrayByMatchingIds = (arr1: any[], arr2: any[]): any[] => {
    const idsToMatch = arr2.map((item: any) => item.facilityId); // Extract ids from arr2
    return arr1.filter((item: any) => idsToMatch.includes(item.facilityId));
  };

  const getFacilityList = () => {
    iamService.getFacilities().then((list: any) => {
      let facilities = [...loggedInUser.facilities];
      let data: any[] = [...list?.data?.facilities];
      data = filterArrayByMatchingIds(data, facilities);
      data.unshift({ facilityName: "Select All", facilityId: "1" });
      setFacilityList((facilityList) => data);
    });
  };

  const getDepartmentsList = async () => {
    setShowLoader(true);
    await iamService.getDepartmentsList().then((res: any) => {
      res?.data?.departments?.map((department: any) => {
        departmentsList.push(department);
        setDepartmentsList(
          departmentsList.sort((a: any, b: any) =>
            a?.departmentName.localeCompare(b?.departmentName)
          )
        );
      });
    });
    setShowLoader(false);
  };

  const serviceTypeHandler = async (e: any) => {
    setLoading(true);
    setSkuList((skuList) => []);
    let deptInfo = {
      departmentId: e.target.value,
      departmentName: e?.target?.selectedOptions?.[0]?.innerText,
    };
    setdepartmentInfo(deptInfo);
    setDeptSelected(true);

    setTestId({});

    let rateCardIds: any[] = [];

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

    setLoading(false);
  };

  const facilitySelectionHandler = (item: any) => {
    if (item.includes("1")) {
      let data: any = facilityList.map((item: any) => {
        return item.facilityId;
      });
      setSelectedFacilityList(data);
    } else {
      setSelectedFacilityList(item);
    }
  };

  const submitHandler = async () => {
    if (templateName === "" || data1 === "" || !deptSelected) {
      setAlertMessage("Please enter all the required values...");
      setShowAlert(true);
    } else {
      let facilities: any = selectedFacilityList.filter(
        (item: any) => item !== "1"
      );
      facilities = facilities.map((item: any) => {
        return { facilityId: item };
      });
      let templateInfo: any = {
        templateId: "",
        departmentInfo: departmentInfo,
        templateName: templateName,
        templateContent: data1,
        facilities: [...facilities],
        changeLog: [],
        isActive: true,
      };
      await ordersService.createTemplate(templateInfo);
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

  const getAhllAppScopes = async () => {
    if (userPreferences?.length > 0) {
      let preferneces = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      setOneHubUserPreferences(preferneces);
    }
  };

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
              <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                  Department Name
                </label>
                <select
                  onChange={(e) => serviceTypeHandler(e)}
                  className="max-w-lg h-10 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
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

              <div className="sm:mt-0 sm:pr-1 sm:pl-1 ">
                <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                  Select Facility/Facilities
                </label>
                <Select
                  options={facilityList.map((item: any) => {
                    return { label: item.facilityName, value: item.facilityId };
                  })}
                  className="rounded-md relative pt-1 w-60"
                  mode="multiple"
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option: any) =>
                    (option?.label.toLowerCase() ?? "").includes(
                      input.toLowerCase()
                    )
                  }
                  placeholder="Please select facility"
                  value={selectedFacilityList}
                  onChange={(e: any) => facilitySelectionHandler(e)}
                  maxTagCount="responsive"
                />
              </div>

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
          </div>
          <div className="overflow-y-auto  max-h-[42rem]">
            <div className="p-4 m-4">
              {editorLoaded && (
                <Suspense fallback="Loading...">
                  <ClientSideCustomEditor data={data1} setData={setData1} />
                </Suspense>
              )}
            </div>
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
    </div>
  );
}
