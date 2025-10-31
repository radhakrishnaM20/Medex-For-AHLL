import { Button, message, Modal } from "antd";
import { PenTool } from "lucide-react";
import SignatureCanvas from "react-signature-canvas";
import { useEffect, useRef, useState } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import moment from "moment";
import {
  calculateAgeByDOB,
  formatUnixToDDMMYYYYWithTime,
} from "../../utilities/commons";
import blobService from "../../services/blob.service";
import { nanoid } from "nanoid";
import phleboservice from "../../services/phlebo.service";

const ConsentForm = (props: any) => {
  const { open, setOpen, title, logoInfo, patientInfo, getSamplesInfo } = props;
  const [loading, setLoading] = useState<boolean>(false);
  const [signModalVisible, setSignModalVisible] = useState(false);
  const [signature, setSignature] = useState<string | null>(null);
  const sigPadRef = useRef<any>(null);

  // Save signature
  const handleSaveSignature = () => {
    if (sigPadRef.current) {
      const canvas = sigPadRef.current.getCanvas?.();
      const dataUrl = canvas.toDataURL("image/png");
      setSignature(dataUrl);
      setSignModalVisible(false);
    }
  };

  useEffect(() => {
    setSignature(null);
  }, [open]);

  // Convert modal content to PDF
  const handleAccept = async () => {
    try {
      setLoading(true);
      const form = document.getElementById("consent-form-pdf");
      if (!form) return;

      // Temporarily ensure no scrollbars or overflow cutting
      form.style.overflow = "visible";

      const canvas = await html2canvas(form, {
        scale: 2, // higher quality
        useCORS: true,
        scrollY: 0,
        windowWidth: form.scrollWidth,
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      // Maintain correct scale ratio
      const imgHeight = (canvas.height * pdfWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      // Fix rounding errors with 1px tolerance
      while (heightLeft > 0) {
        pdf.addImage(imgData, "PNG", 0, position, pdfWidth, imgHeight);
        heightLeft -= pdfHeight;
        if (heightLeft > 1) {
          position -= pdfHeight;
          pdf.addPage();
        }
      }
      const pdfBlob = pdf.output("blob");
      const file = new File(
        [pdfBlob],
        `consent_${patientInfo?.customerInfo?.appUserDisplayId}.pdf`,
        {
          type: "application/pdf",
        }
      );
      if (!file) return;

      const formData = new FormData();
      formData.append("file", file);

      const photoid = nanoid();
      const data = {
        photoid,
        thumbnailWidth: 65,
        thumbnailHeight: 65,
        file: formData,
      };

      const uploadResult = await blobService.uploadBlob(data);
      const imageUrl = uploadResult?.data?.data?.blobUrl;
      await phleboservice.update(
        { consentDocumentUrl: imageUrl },
        open.item.sampleCollectionItemId
      );
      await getSamplesInfo(open.item.orderInfo.orderDisplayId);
      setOpen({ open: false, item: null });
    } catch (error: any) {
      console.error(error);
      message.error(`Something went wrong. Try again.`, 2);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    sigPadRef.current?.clear();
    setSignModalVisible(false);
  };

  return (
    <>
      <Modal
        title={title}
        open={open.open}
        destroyOnClose
        onCancel={() => setOpen({ open: false, item: null })}
        footer={[
          <Button
            key="close"
            onClick={() => setOpen({ open: false, item: null })}
            loading={loading}
          >
            Close
          </Button>,
          <Button
            key="accept"
            disabled={signature === null}
            loading={loading}
            className="rounded-md bg-cyan-600 border-cyan-600 text-white font-semibold"
            onClick={handleAccept}
          >
            Accept
          </Button>,
        ]}
        width={"max-content"}
        bodyStyle={{
          maxHeight: "50vh",
          width: "max-content",
          overflowY: "auto",
          padding: "1rem",
        }}
      >
        <div
          id="consent-form-pdf"
          style={{
            width: "210mm",
            minHeight: "297mm",
            background: "#fff",
            padding: "5mm",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            boxSizing: "border-box",
            border: "1px solid #ccc",
          }}
        >
          <header
            style={{
              textAlign: "center",
              borderBottom: "1px solid #aaa",
              paddingBottom: "2mm",
            }}
          >
            <img src={logoInfo?.preferenceInfo?.headerLogo} alt="Header Logo" />
          </header>

          <main
            style={{
              flex: 1,
              padding: "0",
              textAlign: "justify",
              lineHeight: 1.5,
            }}
          >
            <div className="flex items-center justify-center border-b border-gray-400">
              <div className="text-lg font-semibold text-gray-800 mb-2 p-0">
                Consent Form
              </div>
            </div>
            <div className="flex justify-between text-md text-gray-700 px-2 mb-6">
              <div className="space-y-2">
                <div>
                  <strong>Patient Name:</strong>{" "}
                  <span>{patientInfo?.customerInfo?.fullName || "—"}</span>
                </div>
                <div>
                  <strong>Patient UHID:</strong>{" "}
                  <span>
                    {patientInfo?.customerInfo?.appUserDisplayId || "—"}
                  </span>
                </div>
              </div>
              <div className="space-y-2 text-right">
                <div>
                  <strong>Patient Age:</strong>{" "}
                  <span>
                    {calculateAgeByDOB(patientInfo?.customerInfo?.dobInEpoch) ||
                      "—"}
                  </span>
                </div>
                <div>
                  <strong>Company Name:</strong>{" "}
                  <span>{patientInfo?.employerInfo?.employerName || "—"}</span>
                </div>
              </div>
            </div>

            <div className="leading-relaxed text-justify text-gray-700 px-2">
              <p>
                I, <strong>{patientInfo?.customerInfo?.fullName}</strong>
                {patientInfo?.employerInfo?.employerName
                  ? `, an employee of ${patientInfo?.employerInfo?.employerName},`
                  : " "}
                confirm that I have been explained the purpose, benefits, and
                possible consequences of the recommended test(s). I voluntarily
                refuse to undergo the <strong>{open?.item?.testName}</strong>{" "}
                test(s) and release the clinic and its staff from any
                responsibility arising from this decision.
              </p>
            </div>

            <div className="p-2 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div>Patient Signature:</div>
                {signature ? (
                  <img
                    src={signature}
                    alt="Signature"
                    className="h-10 border border-gray-300 rounded"
                  />
                ) : (
                  <Button
                    icon={<PenTool size={18} />}
                    className="flex items-center gap-1 text-blue-500 border-blue-500"
                    onClick={() => setSignModalVisible(true)}
                  >
                    Capture Sign
                  </Button>
                )}
              </div>
              <div>Date: {formatUnixToDDMMYYYYWithTime(moment().unix())}</div>
            </div>
          </main>

          <footer
            style={{
              borderTop: "1px solid #aaa",
              paddingTop: "3mm",
              textAlign: "center",
            }}
          >
            <img src={logoInfo?.preferenceInfo?.footerLogo} alt="Footer Logo" />
          </footer>
        </div>
      </Modal>

      {/* Signature Capture Modal */}
      <Modal
        title="Capture Signature"
        open={signModalVisible}
        onCancel={() => handleClear()}
        okText="Save"
        okButtonProps={{
          className:
            "bg-yellow-500 text-white font-semibold border-yellow-500 rounded-md",
        }}
        onOk={handleSaveSignature}
        destroyOnClose
      >
        <div className="flex justify-center">
          <SignatureCanvas
            ref={sigPadRef}
            penColor="black"
            canvasProps={{
              width: 500,
              height: 200,
              className: "border border-gray-300 rounded-md bg-white",
            }}
          />
        </div>
      </Modal>
    </>
  );
};

export default ConsentForm;
