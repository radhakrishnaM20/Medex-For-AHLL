//@ts-nocheck

import React, { useState, useEffect, useRef } from "react";
import { XIcon } from "@heroicons/react/solid";
// import Essentials from "@ckeditor/ckeditor5-essentials/src/essentials";
// import Bold from "@ckeditor/ckeditor5-basic-styles/src/bold";
// import Italic from "@ckeditor/ckeditor5-basic-styles/src/italic";
// import Paragraph from "@ckeditor/ckeditor5-paragraph/src/paragraph";
import AlertMesseages from "../Billing/AlertMesseages";
import TiptapEditor from "../../common/TipTap-Editor/Editor";

function classNames(...classes) {
  return classes.filter(Boolean).join(" ");
}

export default function TemplateEdit({
  templateContent,
  setTemplateContent,
}: any) {
  const editorRef = useRef<any>(null);
  const [editorLoaded, setEditorLoaded] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [showAlert, setShowAlert] = useState(false);

  // let departmentName = "";

  useEffect(() => {
    setEditorLoaded(true);
  }, []);

  // const editorRef: any = useRef();
  // const { CKEditor, ClassicEditor, Essentials } = editorRef.current || {};

  useEffect(() => {
    editorRef.current?.setContent(templateContent);
  }, [templateContent]);

  return (
    <div className="w-full">
      <div className="overflow-y-auto  max-h-[42rem]">
        {editorLoaded ? (
          <div>
            <div className="p-2">
              {/* <CKEditor
                type=""
                name="cardiology"
                editor={ClassicEditor}
                //  disabled={true}
                // config={ editorConfiguration }
                data={templateContent}
                onChange={(event: any, editor: any) => {
                  const data1 = editor.getData();
                  setTemplateContent(data1);
                 
                }}
              /> */}
              <TiptapEditor ref={editorRef} />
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
