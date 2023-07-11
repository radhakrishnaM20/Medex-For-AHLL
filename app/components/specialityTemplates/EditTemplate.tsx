//@ts-nocheck

import React, { useState, useEffect, useRef } from "react";
import MedexCombobox from "../../utilities/combobox";
import iamService from "../../services/iam.service";
import { XIcon } from "@heroicons/react/solid";

export default function EditTemplate({
  templateInfo,
  setTemplateInfo,
  data1,
  setData1,
  selectedFacilityList,
  setSelectedFacilityList,
  setShowAlert,
  setAlertMessage,
  isChecked,
  setIsChecked,
  editedTemplateName,
  setEditedTemplateName
}: any) {
  const [editorLoaded, setEditorLoaded] = useState(false);
  const [facilityList, setFacilityList] = useState([]);
  

  console.log("templateInftemplateInfoo", templateInfo);

  useEffect(() => {
    setEditorLoaded(true);
    getFacilityList();
  }, [templateInfo?.templateId]);

  const displayFacilityList = () => {
    if (selectedFacilityList?.length === facilityList?.length) {
      // alert("hi")
      setIsChecked(true);
    } else {
      setIsChecked(false);
    }
  };

  const getFacilityList = () => {
    iamService
      .getFacilities()
      .then((list: any) =>
        setFacilityList((facilityList) => list?.data?.facilities)
      );
    setSelectedFacilityList(
      (selectedFacilityList) => templateInfo?.facilityInfo
    );
    displayFacilityList();
  };

  const facilitySelectionHandler = (item: any) => {
    const facilityInfo = {
      facilityId: item?.facilityId,
      facilityName: item?.facilityName,
    };
    if (selectedFacilityList.length === 0) {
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
        setSelectedFacilityList((selectedFacilityList) =>
          selectedFacilityList.concat(facilityInfo)
        );
      }
    }
  };

  const deleteFacilityHandler = (facility: any) => {
    const updatedList = selectedFacilityList?.filter(
      (list: any) => list?.facilityId !== facility?.facilityId
    );
    setSelectedFacilityList(updatedList);
    console.log("deleted facility", facility, updatedList);
  };

  const selectAllFacilitiesHandler = (e) => {
    console.log(isChecked, e.target.checked, "isCheckedisChecked333");

    if (e.target.checked) {
      setSelectedFacilityList(facilityList);
      setIsChecked(e.target.checked);
    } else {
      setSelectedFacilityList([]);
      setIsChecked(e.target.checked);
    }
  };

  const editorRef: any = useRef();
  const { CKEditor, ClassicEditor } = editorRef.current || {};

  const editedName=(e:any)=>{
    console.log(e.target.value,"editedTemplateName")
    setEditedTemplateName(e.target.value);
  }

console.log(editedTemplateName,"editedTemplateName1")
  useEffect(() => {
    editorRef.current = {
      CKEditor: require("@ckeditor/ckeditor5-react").CKEditor, // v3+
      ClassicEditor: require("@ckeditor/ckeditor5-build-classic"),
    };
  }, []);

  useEffect(() => {
    setData1(templateInfo?.templateContent);
  }, [templateInfo]);

  return (
    <div className="w-full">
      <div>
        <div className="m-4 grid grid-cols-3 gap-4">
          {/* drop-down to select service type */}

          <div className="sm:mt-0 sm:col-span-1 sm:pr-5 pl-4">
            <h1>Template Name: </h1>
            <span>
              <div>
                    <input
                      onChange={(e) => editedName(e)}
                      type="text"
                      name="template name"
                      placeholder={templateInfo?.templateName}
                      className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-secondary-300 rounded-md"
                    />
                  </div>
            </span>
          </div>

          <div className="sm:mt-0 sm:pr-1 sm:pl-1 ">
            <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
              Select Facility/Facilities
            </label>
            <MedexCombobox
              array={facilityList}
              idKey="facilityId"
              nameKey="facilityName"
              onSelect={(item: any) => facilitySelectionHandler(item)}
              clearOnSelection={true}
            />
            <input
              // checked = {!isChecked}
              defaultChecked={false}
              checked={isChecked}
              type="checkbox"
              className="text-sm ml-1 text-blue-600 "
              onClick={(e) => selectAllFacilitiesHandler(e)}
            />
            <label className="text-sm mt-2 ml-1 text-blue-600 ">
              Select All Facilities
            </label>
          </div>
        </div>
      </div>

      {isChecked ? (
        <div className="ml-2 pl-3 text-blue-600"> Added All Facilities </div>
      ) : selectedFacilityList?.length > 0 ? (
        <div className="ml-2 px-4 py-2">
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

      <div className="overflow-y-auto  max-h-[42rem]">
        {editorLoaded ? (
          <div className="px-4 ">
            <CKEditor
              type=""
              name={name}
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

      {/* {JSON.stringify(data)} */}
    </div>
  );
}
