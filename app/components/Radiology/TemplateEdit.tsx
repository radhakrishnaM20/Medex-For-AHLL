//@ts-nocheck

import React, { useState, useEffect, useRef } from "react";
import iamService from "../../services/iam.service";
import ordersService from "../../services/orders.service";
import { ahllServiceTypes } from "../../models/MedexOrder";
import { XIcon } from "@heroicons/react/solid";

// import "./styles.css";
import AlertMesseages from "../../components/Billing/AlertMesseages";

function classNames(...classes) {
  return classes.filter(Boolean).join(" ");
}

export default function TemplateEdit({templateInfo}:any) {
  console.log(templateInfo?.templateContent,`templateInfo1231`)
  const [editorLoaded, setEditorLoaded] = useState(false);
  const [data1, setData1] = useState(templateInfo?.templateContent);
  const [templateName, setTemplateName] = useState("");
  const [departmentInfo, setdepartmentInfo] = useState({});
  const [facilityList, setFacilityList] = useState([]);
  const [selectedFacilityList, setSelectedFacilityList] = useState([]);
  const [alertMessage, setAlertMessage] = useState("");
const [showAlert, setShowAlert] = useState(false);

  // let departmentName = "";

  useEffect(() => {
    setEditorLoaded(true);
    getFacilityList();
  }, []);

  const editorRef: any = useRef();
  const { CKEditor, ClassicEditor } = editorRef.current || {};

  useEffect(() => {
    editorRef.current = {
      CKEditor: require("@ckeditor/ckeditor5-react").CKEditor, // v3+
      ClassicEditor: require("@ckeditor/ckeditor5-build-classic"),
    };
    setData1("");
    setTemplateName("");
  }, []);

  const getFacilityList = () => {
    iamService
      .getFacilities()
      .then((list: any) => setFacilityList(facilityList => list?.data?.facilities));
  };

  console.log("selectedFacilityListselectedFacilityList", selectedFacilityList)

  const facilitySelectionHandler = (item: any) => {
    if (selectedFacilityList.length === 0) {
      console.log("check selected facility", item);
      const facilityInfo = {
        facilityId : item?.facilityId,
        facilityName : item?.facilityName
      }
      setSelectedFacilityList(selectedFacilityList => selectedFacilityList.concat(facilityInfo));
    } else {
      const facilityexists = selectedFacilityList?.filter(
        (facility: any) => facility?.facilityId === item?.facilityId
      );
      if (facilityexists.length > 0) {
        setAlertMessage("Facility already exits...");
        setShowAlert(true);
      } else {
        const facilityInfo = {
          facilityId : item?.facilityId,
          facilityName : item?.facilityName
        }
        setSelectedFacilityList(selectedFacilityList => selectedFacilityList.concat(facilityInfo));
      }
    }
  };



  console.log("facilitylisttttt", facilityList);
  console.log(data1, "data entered inside editor")

  return (
    <div className="w-full h-screen">
      {/* <h1 className="text-l font-bold p-4">Create Template</h1> */}
  

      <div className="overflow-y-auto  max-h-[42rem]">
        {editorLoaded ? (
          <div className="p-4">
            <CKEditor
              type=""
              name="radiology"
              editor={ClassicEditor}
              data={templateInfo?.templateContent}
              onChange={(event: any, editor: any) => {
                const data = editor.getData();
                console.log(data, "data");
                setData1(data);
              }}
            />
          </div>
        ) : (
          <div>Editor loading</div>
        )}
      </div>
      <AlertMesseages
          message={alertMessage}
          open={showAlert}
          setOpen={setShowAlert}
        />
      {/* {JSON.stringify(data)} */}
    </div>
  );
}
