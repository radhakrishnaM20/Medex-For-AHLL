import { useMemo, useRef, useState } from "react";
import { Button, message, Modal } from "antd";
import SignatureCanvas from "react-signature-canvas";
import { PenTool } from "lucide-react";
import moment from "moment";
import {
  calculateAgeByDOB,
  formatUnixToDDMMYYYYWithTime,
} from "../../../utilities/commons";
import { nanoid } from "nanoid";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import blobService from "../../../services/blob.service";

const RegistrationConsentForm = (props: any) => {
  const { open, setOpen, form } = props;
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

  const handleClear = () => {
    sigPadRef.current?.clear();
    setSignModalVisible(false);
  };

  // Convert modal content to PDF
  const handleAccept = async () => {
    try {
      setLoading(true);
      const formItem = document.getElementById("consent-form-pdf");
      if (!formItem) return;

      // Temporarily ensure no scrollbars or overflow cutting
      formItem.style.overflow = "visible";
      const canvas = await html2canvas(formItem, {
        scale: 2, // higher quality
        useCORS: true,
        scrollY: 0,
        windowWidth: formItem.scrollWidth,
      });

      const imgData = canvas.toDataURL("image/jpeg", 0.6); 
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
      form.setFieldValue("consentFormUrl", imageUrl);
    //   await getSamplesInfo(open.item.orderInfo.orderDisplayId);
      setOpen(false);
    } catch (error: any) {
      console.error(error);
      message.error(`Something went wrong. Try again.`, 2);
    } finally {
      setLoading(false);
    }
  };

  const patientInfo = useMemo(() => {
    const values = form.getFieldsValue();
    return values;
  }, [form]);

  return (
    <>
      <Modal
        title={"Patient Consent Form"}
        destroyOnClose
        open={open}
        onCancel={() => setOpen(false)}
        footer={[
          <Button
            key="close"
            onClick={() => setOpen(false)}
            loading={loading}
            className="rounded-md"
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
          {/* <header
            style={{
              textAlign: "center",
              borderBottom: "1px solid #aaa",
              paddingBottom: "2mm",
            }}
          >
            <img src={logoInfo?.preferenceInfo?.headerLogo} alt="Header Logo" />
          </header> */}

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
                Patient Information Consent Form
              </div>
            </div>
            <div className="flex justify-between text-md text-gray-700 px-2 mb-6">
              <div className="space-y-2">
                <div>
                  <strong>Patient Name:</strong>{" "}
                  <span>
                    {`${patientInfo?.title} ${patientInfo?.firstName} ${patientInfo?.lastName || ""}` ||
                      "—"}
                  </span>
                </div>
              </div>
              <div className="space-y-2 text-right">
                <div>
                  <strong>Patient Age:</strong>{" "}
                  <span>
                    {calculateAgeByDOB(patientInfo?.dateOfBirth.unix()) || "—"}
                  </span>
                </div>
                {patientInfo?.employerName && (
                  <div>
                    <strong>Company Name:</strong>{" "}
                    <span>
                      {patientInfo?.employerInfo?.employerName || "—"}
                    </span>
                  </div>
                )}
              </div>
            </div>
            <div className="leading-relaxed text-justify text-sm text-gray-700 px-2">
              <p>
                I,{" "}
                <strong>
                  {`${patientInfo?.title} ${patientInfo?.firstName} ${patientInfo?.lastName || ""},` ||
                    "—"}
                </strong>
                {patientInfo?.employerInfo?.employerName
                  ? `, an employee of ${patientInfo?.employerInfo?.employerName},`
                  : " "}
                hereby give my consent to AHLL to collect, use, store, share,
                and otherwise process my personal information in accordance with
                the Privacy Policy and applicable laws.
              </p>
              <div className="text-xs">
                <h4>1. Data Collection by AHLL</h4>
                <p className="m-0">
                  Apollo Clinics, a unit of Apollo Health & Lifestyle Limited
                  (“AHLL”), shall collect and process the following information
                  from me:
                </p>
                <ul>
                  <li>
                    a. <strong>Contact information</strong>: Name, Address,
                    Contact details, Email ID, Phone Number;
                  </li>
                  <li>
                    b. <strong>Demographic information</strong>: Gender, Age,
                    Date of Birth, Marital Status, Nationality;
                  </li>
                  <li>
                    c. Other information that I provide to AHLL or that is
                    generated while availing services or interacting with AHLL
                    employees, doctors, technicians, consultants, etc.;
                  </li>
                  <li>
                    d. <strong>Health information</strong> such as my medical
                    records and history provided by me or generated by AHLL in
                    the course of availing services;
                  </li>
                  <li>
                    e. Information about my insurance coverage provided by me or
                    generated upon availing any services from AHLL;
                  </li>
                  <li>
                    f. Information regarding my physical, physiological, and
                    mental health provided by me or generated during my availing
                    of any services from AHLL;
                  </li>
                  <li>
                    g. <strong>Financial information</strong> (payment/billing
                    information) that I provide to avail services from AHLL;
                  </li>
                  <li>
                    h. Any other information relating to the above that I may
                    have shared with AHLL prior to the date of this consent form
                    for availing any services.
                  </li>
                </ul>

                <h4>2. Purpose of Collection</h4>
                <p className="m-0">
                  I understand that AHLL may use the information mentioned above
                  to provide services or for other purposes, including:
                </p>
                <ul>
                  <li>
                    a. Registration for services, maintenance of my unified
                    health profile/records, communication, updates on new
                    services and offers, feedback, complaint resolution, and
                    other customer support activities;
                  </li>
                  <li>
                    b. Creation and maintenance of electronic health records
                    (“EHRs”) for use by AHLL, Apollo group companies, and
                    affiliates;
                  </li>
                  <li>
                    c. Receiving personalised announcements or offers from
                    Apollo group companies;
                  </li>
                  <li>
                    d. Customised recommendations for medical products and
                    services offered by AHLL and affiliates;
                  </li>
                  <li>
                    e. Research for developing and improving products and
                    services, including diagnostics and treatment protocols;
                  </li>
                  <li>
                    f. Disclosures required for compliance with applicable law
                    to government authorities;
                  </li>
                  <li>
                    g. Investigation and resolution of disputes or grievances;
                  </li>
                  <li>h. Any other purpose required under applicable laws.</li>
                </ul>

                <h4>3. Disclosure and Transfer of Personal Information</h4>
                <p className="m-0">
                  For the above purposes, and as permitted by applicable law,
                  AHLL may share, disclose, or transfer all or any of the above
                  information to entities required to provide services to me or
                  for compliance with applicable laws.
                </p>
                <p className="m-0">
                  These entities may include Apollo group companies, affiliates,
                  AHLL doctors, hospitals, diagnostic centres, pharmacies,
                  third-party service providers, and law enforcement agencies. I
                  consent to AHLL transferring my personal information to
                  entities located outside India for these purposes.
                </p>

                <h4>4. Business Transfers</h4>
                <p className="m-0">
                  I understand that in the event of a merger, reorganisation,
                  acquisition, joint venture, assignment, spin-off, transfer,
                  asset sale, or any similar transaction involving AHLL, my
                  personal information may be transferred to the relevant third
                  party with the same rights of access and use.
                </p>

                <h4>5. Retention of Personal Information</h4>
                <p className="m-0">
                  AHLL will retain my information for as long as necessary to
                  provide services or as required under law.
                </p>

                <h4>6. De-Identified Information</h4>
                <p className="m-0">
                  AHLL may retain and store my information in de-identified form
                  for the purposes mentioned in Section 2.
                </p>

                <h4>7. My Rights</h4>
                <ul>
                  <li>
                    I have the right to access my personal information and
                    request updates, corrections, or deletion of such
                    information, except for de-identified data or information
                    retained to comply with law.
                  </li>
                </ul>

                <h4>8. Withdrawal of Consent</h4>
                <ul>
                  <li>
                    I may choose not to share certain health, financial, or
                    personal information.
                  </li>
                  <li>
                    I may withdraw my consent for AHLL to use data I have
                    already provided.
                  </li>
                  <li>
                    I understand that withdrawing consent may limit or prevent
                    AHLL from providing certain services.
                  </li>
                </ul>

                <h4>9. Contact Information</h4>
                <p className="m-0">
                  For questions, rights requests, or grievances related to my
                  personal information, I may contact:
                  <br />
                  <strong>Email:</strong> cs@apollohl.com
                </p>
              </div>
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
        </div>
      </Modal>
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

export default RegistrationConsentForm;
