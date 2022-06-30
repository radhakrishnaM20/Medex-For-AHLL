// @ts-nocheck
import Image from "next/image";
import {NextPage} from "next";
// import useQrCode from "react-qrcode-hook";

const Qrscanner: NextPage = () => {
    //const qrCode = useQrCode("http://localhost:3000/registration/Quickregistration");
    // const qrCode = useQrCode("http://google.com");
    return (
        <>
            <div className="mx-auto pt-6 sm:px-6 lg:px-8 h-full">
                <div className="mx-auto h-full">
                    <div className="bg-white px-4 py-4 shadow rounded-lg mb-2">
                        <h1 className="text-lg leading-6 font-medium text-gray-900 mb-3">
                            Op Registration (QR Code)
                        </h1>

                        <div className="text-center">
                            <img alt="qr code" className="m-auto" src={qrCode}/>
                            <h5>Please scan QR Code For Registration</h5>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};
export default Qrscanner;
