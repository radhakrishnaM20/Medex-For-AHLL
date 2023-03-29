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

export default function TemplateEdit({templateInfo , dataTemplate , setDataTemplate}:any) {
  console.log(templateInfo?.templateContent,`templateInfo1231`)
  const [editorLoaded, setEditorLoaded] = useState(false);
  const [data1, setData1] = useState(templateInfo?.templateContent);
  
  const [alertMessage, setAlertMessage] = useState("");
const [showAlert, setShowAlert] = useState(false);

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
    
  }, []);

  



 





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
              data={dataTemplate}
              onChange={(event: any, editor: any) => {
                const data = editor.getData();
                console.log(data, "data");
                setDataTemplate(data);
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
