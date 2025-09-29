//@ts-nocheck

import React, { useState, useEffect, useRef } from "react";
import { XIcon } from "@heroicons/react/solid";
// import Essentials from "@ckeditor/ckeditor5-essentials/src/essentials";
// import Bold from "@ckeditor/ckeditor5-basic-styles/src/bold";
// import Italic from "@ckeditor/ckeditor5-basic-styles/src/italic";
// import Paragraph from "@ckeditor/ckeditor5-paragraph/src/paragraph";
import AlertMesseages from "../../components/Billing/AlertMesseages";

function classNames(...classes) {
  return classes.filter(Boolean).join(" ");
}

export default function TemplateEdit({
  templateContent,
  setTemplateContent,
}: any) {
  const [editorLoaded, setEditorLoaded] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [showAlert, setShowAlert] = useState(false);

  // let departmentName = "";

  useEffect(() => {
    setEditorLoaded(true);
  }, []);

  const editorRef: any = useRef();
  // const { CKEditor, ClassicEditor, Essentials } = editorRef.current || {};

  useEffect(() => {
    // editorRef.current = {
    //   CKEditor: require("@ckeditor/ckeditor5-react").CKEditor, // v3+
    //   ClassicEditor: require("@ckeditor/ckeditor5-build-classic"),
    // };
  }, []);

  // console.log("selected template content", templateContent);
  //   const editorConfiguration = {
  //     plugins: [ Essentials ],
  //     toolbar: [ 'bold', 'italic', 'bulletedList', 'numberedList', 'blockQuote' , 'link' ,'Essentials','Paragraph' ]
  // };

  return (
    <div className="w-full">
      <div className="overflow-y-auto  max-h-[42rem]">
        {editorLoaded ? (
          <div>
            <div className="p-2">
              {/* <CKEditor
                type=""
                name="radiology"
                editor={ClassicEditor}
                //  disabled={true}
                // config={ editorConfiguration }
                data={templateContent}
                onChange={(event: any, editor: any) => {
                  const data1 = editor.getData();
                  setTemplateContent(data1);
                  // console.log(data1, "temp datanew");
                }}
              /> */}
            </div>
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
