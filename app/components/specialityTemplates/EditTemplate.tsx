//@ts-nocheck

import React, { useState, useEffect, useRef } from "react";
import MedexCombobox from "../../utilities/combobox";
import iamService from "../../services/iam.service";
import { XIcon } from "@heroicons/react/solid";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";
import { Select } from "antd";
import "antd/dist/antd.css";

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
  const loggedInUserInfo = useAppSelector((state:RootState) => state.loggedInUserInfo);

  useEffect(() => {
    setEditorLoaded(true);
    getFacilityList();
  }, [templateInfo?.templateId]);

  const displayFacilityList = () => {
    if (selectedFacilityList?.length === facilityList?.length) {
      setIsChecked(true);
    } else {
      setIsChecked(false);
    }
  };

  const filterArrayByMatchingIds = (arr1: any[], arr2: any[]): any[] => {
    const idsToMatch = arr2.map(item => item.facilityId); // Extract ids from arr2
    return arr1.filter(item => idsToMatch.includes(item.facilityId));
  };
  

  const getFacilityList = () => {
    iamService
    .getFacilities()
      .then((list: any) => {
        let facilities = [ ...loggedInUserInfo.facilities ];
        let data: any[] = [...list?.data?.facilities];
        data = filterArrayByMatchingIds(data, facilities);
        data.unshift({facilityName: "Select All", facilityId: "1"});
        setFacilityList((facilityList) => data);
      }
      );
      if (templateInfo?.facilities) {
        setSelectedFacilityList((selectedFacilityList) => templateInfo?.facilities.map((item: any) => { return item.facilityId }));
      }
    displayFacilityList();
  };

  const facilitySelectionHandler = (item: any) => {
    if (item.includes("1")) {
      let data: any = facilityList.map((item: any) => { return item.facilityId });
      setSelectedFacilityList(data);
    } else {
      setSelectedFacilityList(item);
    }
  };

  const editorRef: any = useRef();
  const { CKEditor, ClassicEditor } = editorRef.current || {};

  const editedName=(e:any)=>{
    setEditedTemplateName(e.target.value);
  }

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
            {/* facilities are disabled due to they are changing the facility after mapping template to test after that they are removing the facility and saying that templates are vanishing */}
            <Select 
              options={facilityList.map((item: any) => { return { label: item.facilityName, value: item.facilityId } })}
              className="w-60"
              mode="multiple" 
              disabled="true"
              showSearch
              optionFilterProp="children"
              filterOption={(input, option: any) => (option?.label.toLowerCase() ?? '').includes(input.toLowerCase())}
              placeholder="Please select facility"
              value={selectedFacilityList}
              className='rounded-md relative pt-1 w-60'
              onChange={(e: any) => facilitySelectionHandler(e)}
              maxTagCount='responsive'
             />
          </div>
        </div>
      </div>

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
