import { useEffect, useRef, useState } from "react";
import { Button, Checkbox, Collapse, Form } from "antd";
import Webcam from "react-webcam";

const { Panel } = Collapse;
const ConsentInfo = (props: any) => {
  const { form } = props;
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const webcamRef = useRef<Webcam>(null);
  const profileUrl = Form.useWatch("profileUrl", form);

  useEffect(() => {
    setImageSrc(profileUrl);
  },[profileUrl]);

  const captureImage = () => {
    if (webcamRef.current) {
      const image = webcamRef.current.getScreenshot();
      form.setFieldValue("profileUrl", image);
      setImageSrc(image);  // Save the image to state
    }
  };

  return (
    <Collapse defaultActiveKey={["1"]} className="mb-4">
      <Panel header="Consent" key="1">
        <div className="grid grid-cols-2 gap-4">
          <Form.Item label={null} required={true} name={"isConsentGiven"} valuePropName="checked">
            <Checkbox>
              Please sign the Document attached to capture your consent
            </Checkbox>
          </Form.Item>
          <Form.Item name={"profileUrl"} label="Profile" valuePropName="file" required={true}>
            <div className="flex gap-2">
            {imageSrc ? (
              <div className="flex gap-2">
                <div className="w-40 h-30 flex justify-center items-center border rounded-md overflow-hidden">
                  <img src={imageSrc} alt="Captured Profile" className="w-full h-full object-cover" />
                </div>
                  <Button className="bg-[#FBBF24] text-white border-[#FBBF24] font-semibold" onClick={() => {
                    setImageSrc(null);
                    form.setFieldValue("profileUrl", null);
                  }}>Re-Capture</Button>
              </div>
            ) :
            <>
              <Webcam
                audio={false}
                width={640}
                height={1460}
                ref={webcamRef}
                className="w-40 rounded-md"
                screenshotFormat="image/jpeg"
              />
              <Button className="bg-[#FBBF24] text-white border-[#FBBF24] font-semibold" onClick={() => captureImage()}>Capture</Button>
            </>
          }

            </div>
          </Form.Item>
        </div>
      </Panel>
    </Collapse>
  );
};

export default ConsentInfo;
