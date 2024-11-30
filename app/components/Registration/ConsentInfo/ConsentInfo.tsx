import { Button, Checkbox, Divider, Form } from "antd";
import { useEffect, useRef, useState } from "react";
import Webcam from "react-webcam";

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
    <div className="px-2">
      <div className="text-base">Consent</div>
      <Divider className="bg-gray-200 py-0 my-2" />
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
    </div>
  );
};

export default ConsentInfo;
