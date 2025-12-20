import React, { useState, useEffect, useRef, Suspense } from "react";
import AlertMesseages from "../Billing/AlertMesseages";
import ClientSideCustomEditor from "../CKEditor/ClientSideEditor";
import { nanoid } from "nanoid";

export default function TemplateEdit({
  templateContent,
  setTemplateContent,
}: any) {
  const [editorLoaded, setEditorLoaded] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [showAlert, setShowAlert] = useState(false);


  useEffect(() => {
    setEditorLoaded(true);
  }, []);

  return (
    <div className="w-full">
      <div className="overflow-y-auto  max-h-[42rem]">
        {editorLoaded ? (
          <div>
            <div className="p-2">
              <Suspense fallback={"Loading..."}>
                <ClientSideCustomEditor key={nanoid()} data={templateContent} setData={setTemplateContent} />
              </Suspense>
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
