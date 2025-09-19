import { Button, Modal, Select } from "antd";
import { useEffect, useRef } from "react";

import TiptapEditor from "../../common/TipTap-Editor/Editor";

const ChooseTemplate = (props: any) => {
  const { openChooseTemplate, setOpenChooseTemplate, reportInfo } = props;
  const editorRef = useRef<any>(null);

  useEffect(() => {
    (async() => {

    })();
  }, []);


  async function handleSubmit() {}

  return (
    <Modal
      forceRender={true}
      bodyStyle={{ height: "590px", padding: "8px 20px 4px 20px", overflow: "auto" }}
      footer={[
        <Button
          className="rounded-md"
          key="back"
          onClick={() => setOpenChooseTemplate(false)}
        >
          Cancel
        </Button>,
        <Button
          className="rounded-md"
          key="submit"
          type="primary"
          onClick={handleSubmit}
        >
          Submit
        </Button>,
      ]}
      className="w-max overflow-auto"
      title={"Choose Cardiology Template"}
      open={openChooseTemplate}
      onCancel={() => setOpenChooseTemplate(false)}
    >
        <div className="flex flex-col gap-4">
            <Select placeholder={"Select Template"} className="w-60"></Select>
            <TiptapEditor
                key={reportInfo?.id || "new"}
                mode={"edit"}
                ref={editorRef}
            />
        </div>
    </Modal>
  );
};

export default ChooseTemplate;
