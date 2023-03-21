import React, { useState, useEffect, useRef } from "react";
// import "./styles.css";

export default function EditTemplate({templateInfo, setTemplateInfo, data1, setData1}: any) {
  const [editorLoaded, setEditorLoaded] = useState(false);
  // const [data1, setData1] = useState<any>("");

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
    setData1(templateInfo?.templateContent);
  }, []);

  return (
    <div className="w-full h-screen">
      <div>
        <div className="m-4 grid grid-cols-3 gap-4">
          
          {/* drop-down to select service type */}
         
          <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
              <h1>Template Name: </h1>
          </div>
          <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
              <h1>{templateInfo?.templateName} </h1>
          </div>
          
          {/* Submit button */}
         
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


