import PreRegistrationDashBoard from "../../components/Registration/PreRegistrationDashBoard";
import { QRCodeSVG } from "qrcode.react";

const PreRegistrationDashboard = () => {
  return (
    <>
      {/* <div className="rounded border p-10 grid grid-cols-1 my-5 place-items-center mx-10 ">
        <div className="mb-5 text-2xl font-bold">Scan QR to Pre-Registration</div>
        <QRCodeSVG
          bgColor="#FFFFFF"
          size={200}
          value="https://ahll.play.medeintegra.app/Registrations/preRegistrationDashBoard"
          renderAs="canvas"
        />
      </div> */}
      <PreRegistrationDashBoard />
    </>
  );
};

export default PreRegistrationDashboard;
