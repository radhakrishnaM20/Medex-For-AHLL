import { Button, Checkbox, Form, message } from "antd";
import { FileIcon } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import RegistrationConsentForm from "../ConsentForm";
import { useWatch } from "antd/lib/form/Form";

const ConsentDetails = (props: any) => {
  const { loading, scopes, form, editMode } = props;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [open, setOpen] = useState<boolean>(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);

  // Start webcam on mount
  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720, facingMode: "user" },
        audio: false,
      });

      setStream(mediaStream);

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Camera Error:", err);
    }
  };

  const imageSelected = useWatch("dp", form);

  useEffect(() => {
    if (imageSelected) {
      setCapturedImage(imageSelected);
    }
  }, [imageSelected]);

  const stopCamera = () => {
    stream?.getTracks().forEach((track) => track.stop());
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");
    context?.drawImage(video, 0, 0, canvas.width, canvas.height);

    const imgData = canvas.toDataURL("image/png");
    // setCapturedImage(imgData);
    form.setFieldValue("dp", imgData);
    stopCamera(); // Stop webcam after capture
  };

  const recapture = () => {
    setCapturedImage(null);
    startCamera();
  };

  function handleOpen() {
    let checkName = form.getFieldValue("firstName");
    let checkTitle = form.getFieldValue("title");
    let checkDob = form.getFieldValue("dateOfBirth");
    if (checkName && checkTitle && checkDob) {
      setOpen(true);
    } else {
      message.error(`Enter Mandatory Fields to continue.`, 2);
    }
  }

  return (
    <>
      <div className="flex items-center justify-between gap-1">
        <canvas ref={canvasRef} style={{ display: "none" }} />
        <Form.Item name="isConsentGiven" valuePropName="checked">
          <Checkbox disabled={form.getFieldValue("isConsentGiven") && editMode}>
            Sign the Document attached to capture your consent.
          </Checkbox>
        </Form.Item>

        <Form.Item name="consentFormUrl">
          {form.getFieldValue("consentFormUrl") ? (
            <Button
              className="rounded-md text-white font-semibold w-max bg-[#fbb900]"
              onClick={() => window.open(form.getFieldValue("consentFormUrl"))}
            >
              View Consent Form
            </Button>
          ) : (
            <>
              {form.getFieldValue("isConsentGiven") ? null : (
                <Button
                  onClick={() => handleOpen()}
                  className="flex items-center gap-1 p-0"
                  icon={<FileIcon size={18} />}
                  type="link"
                >
                  Consent Form
                </Button>
              )}
            </>
          )}
        </Form.Item>
      </div>
      <div className="flex flex-col items-center justify-center gap-4 px-4 pt-4">
        <Form.Item name="dp" className="w-full">
          {!capturedImage ? (
            <div className="relative w-full max-w-md mx-auto">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="rounded-xl shadow-lg w-full"
              />
              <div className="absolute inset-0 pointer-events-none">
                <div className="w-full h-full mask-circle"></div>
              </div>
            </div>
          ) : (
            <img
              src={capturedImage}
              alt="Captured"
              className="rounded-xl shadow-lg w-[448px] max-w-md mx-auto"
            />
          )}

          {/* Buttons */}
          {!capturedImage ? (
            <div className="flex justify-center w-full">
              <Button
                onClick={capturePhoto}
                className="bg-blue-600 border-blue-600 text-white rounded-lg mt-3"
              >
                Capture Photo
              </Button>
            </div>
          ) : (
            <div className="flex justify-center w-full">
              <Button
                onClick={recapture}
                className="bg-gray-700 border-gray-700 text-white rounded-lg mt-3"
              >
                Recapture
              </Button>
            </div>
          )}
        </Form.Item>
      </div>

      {open && (
        <RegistrationConsentForm form={form} open={open} setOpen={setOpen} />
      )}
    </>
  );
};

export default ConsentDetails;
