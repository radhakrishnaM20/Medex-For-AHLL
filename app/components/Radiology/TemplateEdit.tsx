//@ts-nocheck

import React, { useState, useEffect, useRef } from "react";
import iamService from "../../services/iam.service";
import ordersService from "../../services/orders.service"; 
import { ahllServiceTypes } from "../../models/MedexOrder";
import { XIcon } from "@heroicons/react/solid";
import Essentials from '@ckeditor/ckeditor5-essentials/src/essentials';
import Bold from '@ckeditor/ckeditor5-basic-styles/src/bold';
import Italic from '@ckeditor/ckeditor5-basic-styles/src/italic';
import Paragraph from '@ckeditor/ckeditor5-paragraph/src/paragraph';
// import "./styles.css";
import AlertMesseages from "../../components/Billing/AlertMesseages";

function classNames(...classes) {
  return classes.filter(Boolean).join(" ");
}

export default function TemplateEdit({ templateInfo, dataTemplate, setDataTemplate }: any) {

  const [editorLoaded, setEditorLoaded] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [showAlert, setShowAlert] = useState(false);
  

  // let departmentName = "";

  useEffect(() => {
    setEditorLoaded(true);
  }, []);
  console.log(dataTemplate, `dataTemplate12`)
  const editorRef: any = useRef();
  const { CKEditor, ClassicEditor,Essentials } = editorRef.current || {};

  useEffect(() => {
    editorRef.current = {
      CKEditor: require("@ckeditor/ckeditor5-react").CKEditor, // v3+
      ClassicEditor: require("@ckeditor/ckeditor5-build-classic"),


    };

  }, []);

//   const editorConfiguration = {
//     plugins: [ Essentials ],
//     toolbar: [ 'bold', 'italic', 'bulletedList', 'numberedList', 'blockQuote' , 'link' ,'Essentials','Paragraph' ]
// };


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
              // config={ editorConfiguration }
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
