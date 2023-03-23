import React, { useState, useEffect, useRef } from "react";
import iamService from "../../services/iam.service";
import ordersService from "../../services/orders.service";
import { ahllServiceTypes } from "../../models/MedexOrder";
import Loader from "../../components/Billing/Loader";
// import "./styles.css";


export default function ckEditor() {
  const [editorLoaded, setEditorLoaded] = useState(false);
  const [data1, setData1] = useState<any>("");
  const [templateName, setTemplateName] = useState("");
  const [departmentInfo, setdepartmentInfo] = useState({})
  const [facilityList, setFacilityList] = useState([])

  // let departmentName = "";

  useEffect(() => {
    setEditorLoaded(true);
    getFacilityList()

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
    
    iamService.getFacilities().then((list: any) => (setFacilityList(list?.data?.facilities)))
  }


  const serviceTypeHandler = (e : any) => {
    // departmentName = e.target.value
    let deptInfo = {
      departmentId: "",
      departmentName: e.target.value, 
    }
     if (e.target.value === "radiology"){
      deptInfo.departmentId = ahllServiceTypes.AHLL_RADIOLOGY_CONSULTATION
     }
     else if(e.target.value === "cardiology"){
      deptInfo.departmentId = ahllServiceTypes.AHLL_CARDIOLOGY_CONSULTATION
     }
    setdepartmentInfo(deptInfo)
  }

  const facilitySelectionHandler = (e: any) => {

  }

  const submitHandler = async () => {

    console.log("template info", data1, templateName)

    let templateInfo = {
        templateId: "",
        departmentInfo : departmentInfo,
        templateName: templateName,
        templateContent: data1,
        // metaInfo: metaInfo,
        changeLog: [],
        isActive: true,
    };
    console.log("create template data before hitting API", templateInfo)
    await ordersService.createTemplate(templateInfo).then((res: any) => {
        console.log("creating template", res)
    })
    // departmentName = "none"
    setData1("")
    setTemplateName("")
  };

  console.log("facilitylisttttt", facilityList)



  return (
    <div className="w-full h-screen">
      <h1 className="text-l font-bold pt-2 px-5">Create Template</h1>
      <div>
        <div className="m-4 grid grid-cols-4 gap-3">
        
          {/* drop-down to select department type */}
         
          <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
              {/* <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                Filter By Status
              </label> */}
              <select
                onChange={(e) => serviceTypeHandler(e)}
                className="max-w-lg h-10 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                // value={departmentName}
              >
                {" "}
                <option value="none">Select Department</option>
                <option value="radiology">Radiology</option>
                <option value="cardiology">Cardiology</option>
              </select>
          </div>

           {/* template name */}
           <div>
          <input
            value = {templateName}
            autoComplete="off"
            placeholder="Enter Template Name"
            onChange={(e) => setTemplateName(e.target.value)}
            className=" form-control w-56 px-3 mt-2 ml-2 h-10 py-1.5 text-base font-normal text-gray-700 
            bg-white bg-clip-padding border border-solid border-gray-300 rounded transition ease-in-out 
            m-0 focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none
            "
          />
          </div>

          <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
              {/* <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                Filter By Status
              </label> */}
              <select
                onChange={(e) => facilitySelectionHandler(e)}
                className="max-w-lg h-30 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                // value={departmentName}
                // multiple
              >
                <option value="">Selecte Facility</option>
                {facilityList?.map((facility: any) => 
                (<option value={facility?.facilityId}>{facility?.facilityName}</option>))}
                
              </select>
          </div>
          
          {/* Submit button */}
          <div>
          <button
            onClick={() => submitHandler()}
            className="w-full inline-flex justify-center rounded-md border border-transparent 
            shadow-sm px-4 py-2 bg-primary-500 text-base font-medium text-white hover:bg-primary-600 
            focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-400 sm:ml-3 sm:w-auto 
            sm:text-sm"
          >
            submit
          </button>
          </div>
        </div>
      </div>

      <div className="overflow-y-auto  max-h-[42rem]">
        {editorLoaded ? (
          <div className="pl-4">
            <CKEditor
              type = ""
              name = {name}
              editor = {ClassicEditor}
              data = {data1}
              onChange = {(event: any, editor: any) => {
                const data = editor.getData();
                console.log(data);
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
