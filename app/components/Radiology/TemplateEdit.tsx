
import React, { useState, useEffect, useRef, Suspense } from "react";
import { XIcon } from "@heroicons/react/solid";
import AlertMesseages from "../../components/Billing/AlertMesseages";
import { nanoid } from "nanoid";
import ClientSideCustomEditor from "../CKEditor/ClientSideEditor";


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
    </div>
  );
}
