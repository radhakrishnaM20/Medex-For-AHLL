import React, { useState, useEffect, useRef } from "react";
import iamService from "../../services/iam.service";
import ordersService from "../../services/orders.service";
// import "./styles.css";

export default function ckEditor() {
  const [editorLoaded, setEditorLoaded] = useState(false);
  const [data1, setData1] = useState<any>("");
  const [templateName, setTemplateName] = useState("");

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
  }, []);

  const submitHandler = async () => {

    console.log("template info", data1, templateName)

    let templateInfo = {
        templateId: "",
        templateName: templateName,
        templateContent: data1,
        // metaInfo: metaInfo,
        changeLog: [],
        isActive: true,
    };
    await ordersService.createTemplate(templateInfo).then((res: any) => {
        console.log("creating template", res)
    })
    setData1("")
    setTemplateName("")
  };

  return (
    <div className="">
      <h1 className="text-center text-xl">Create Template</h1>
      <div>
        <div className="m-4">
          <input
            value = {templateName}
            autoComplete="off"
            placeholder="Enter Template Name"
            onChange={(e) => setTemplateName(e.target.value)}
            className=" form-control w-56 px-3 mt-2 ml-2 h-8 py-1.5 text-base font-normal text-gray-700 
            bg-white bg-clip-padding border border-solid border-gray-300 rounded transition ease-in-out 
            m-0 focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none
            "
          />
          <button
            onClick={() => submitHandler()}
            className="w-full inline-flex justify-center rounded-md border border-transparent 
            shadow-sm px-4 py-2 bg-blue-500 text-base font-medium text-white hover:bg-blue-600 
            focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 sm:ml-3 sm:w-auto 
            sm:text-sm"
          >
            submit
          </button>
        </div>
      </div>

      <div className="overflow-y-auto  max-h-[42rem]">
        {editorLoaded ? (
          <div className="pl-4">
            <CKEditor
              type = ""
              naxme = {name}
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
