import React, { useState, useEffect, useRef } from "react";
import iamService from "../../services/iam.service";
import ordersService from "../../services/orders.service";
import { ahllServiceTypes } from "../../models/MedexOrder";
// import "./styles.css";

export default function EditTemplate({templateInfo, setTemplateInfo}: any) {
  const [editorLoaded, setEditorLoaded] = useState(false);
  const [data1, setData1] = useState<any>("");
  const [templateName, setTemplateName] = useState("");
  const [departmentInfo, setdepartmentInfo] = useState({})

  // let departmentName = "";

  useEffect(() => {
    setEditorLoaded(true);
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
    console.log(" temp info", templateInfo)
  }, []);

  const submitHandler = async () => {

    console.log("template info", data1, templateName)

    let tempInfo = {
        templateId: templateInfo?.templateId,
        departmentInfo : departmentInfo,
        templateName: templateName,
        templateContent: data1,
        // metaInfo: metaInfo,
        changeLog: [],
        isActive: true,
    };
    console.log("create template data before hitting API", tempInfo)
    await ordersService.createTemplate(templateInfo).then((res: any) => {
        console.log("creating template", res)
    })
    // departmentName = "none"
    setData1("")
    setTemplateName("")
  };


  return (
    <div className="w-full h-screen">
      <div>
        <div className="m-4 grid grid-cols-3 gap-4">
          
          {/* drop-down to select service type */}
         
          <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
              <p>Template Name</p>
          </div>
          
          {/* Submit button */}
          <div>
          <button
            onClick={() => submitHandler()}
            className="w-full inline-flex justify-center rounded-md border border-transparent 
            shadow-sm px-4 py-2 bg-blue-500 text-base font-medium text-white hover:bg-blue-600 
            focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 sm:ml-3 sm:w-auto 
            sm:text-sm"
          >
            Update
          </button>
          </div>
        </div>
      </div>

      <div className="overflow-y-auto  max-h-[42rem]">
        {editorLoaded ? (
          <div className="pl-4">
            <CKEditor
              type = ""
              naxme = {name}
              editor = {ClassicEditor}
              data = {templateInfo?.templateContent}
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


// export default EditTemplate