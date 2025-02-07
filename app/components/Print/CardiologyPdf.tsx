import router, { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import cardiologyService from "../../services/cardiology.service";
import { useAppSelector } from "../../redux/hooks";
import { dobInEpochToAge,calculateAge,calculateAgeByDOB } from "../../utilities/commons";
import emrService from "../../services/emr.service";

import { saveAs } from "file-saver";
import ordersService from "../../services/orders.service";
import { dateNew, dateNewr, dateNewc } from "../Billing/ReUsableFunctions";
import Loader from "../Billing/Loader";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import Barcode from "react-barcode";
import blobService from "../../services/blob.service";
import {
    MedexOrderType,
    MedexOrderStatus,
    LineItemStatus,
    OrderType,
} from "../../models/MedexOrder";
import moment from "moment";
import creditNoteService from "../../services/creditNote.service";
import jwtDecode from "jwt-decode";
import radiologyService from "../../services/radiology.service";


const CardiologyPdf = ({ cardiologyData,
    headerPref,
    footerContentPref,
    getEmrResourceInfoFromEMR,
    getEmrDoctorInfoFromEMR, download, setDownload, open, setOpen, ApiData }: any) => {
    const [loading, setLoading] = useState(false);
    const { reportRefId, authToken, status, facilityId }: any =
        useRouter().query;
    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );
    // const [headerPref, setHeadePref] = useState<any>();
    // const [footerContentPref, setFooterContentPref] = useState<any>();
    // const exchangeToken = localStorage.getItem("exchangeToken");
    // const [cardiologyData, setCardiologyData] = useState<any>();
    // const [getEmrResourceInfoFromEMR, setEmrResourceInfoFromEMR] = useState<any>();
    // const [getEmrDoctorInfoFromEMR, setEmrDoctorInfoFromEMR] = useState<any>();

    // const HeaderFun = async (facilityId: any) => {
    //     const getScopes = await iamService.getPreferenceByPreferenceType(
    //         PREFERENCE_TYPES?.CARDIOLOGY_PRINT_LOGOS,
    //         authToken ? authToken : loggedInUser?.authToken, facilityId
    //     );
    //     setHeadePref(getScopes?.preferenceInfo?.headerLogo);
    //     setFooterContentPref(getScopes?.preferenceInfo?.footerLogo);
    // };

    // const FooterFun = async (facilityId: any) => {
    //     const getScopes = await iamService.getPreferenceByPreferenceType(
    //         PREFERENCE_TYPES.CARDIOLOGY_PRINT_LOGOS,
    //         authToken ? authToken : loggedInUser?.authToken, facilityId
    //     );
    // };

    // const PrintFun = () => {
    //     if (authToken ? authToken : loggedInUser?.authToken) {
    //         window.print();
    //     }
    // };
    // useEffect(() => {
    //     const fetchData = async () => {
    //         await Promise.all([
    //             CardiologyPdfData()
    //         ]);
    //     };
    //     if (reportRefId!==undefined&&facilityId!==undefined && (authToken ? authToken : loggedInUser?.authToken) && typeof window !== "undefined") {
    //         console.log(reportRefId, authToken ? authToken : loggedInUser?.authToken, "reportRefId,authToken");
    //         fetchData();
    //         setTimeout(PrintFun, 3000);
    //     }

    // }, [reportRefId, authToken ? authToken : loggedInUser?.authToken]);

    // const CardiologyPdfData = async () => {
    //     try {
    //         const getDataPromise =await cardiologyService.cardiologyTestByFulfillmentId(reportRefId, authToken ? authToken : loggedInUser?.authToken);
    //         const getData =  getDataPromise;

    //         console.log("getData444455", getData);

    //         const headerPromise = HeaderFun(facilityId);

    //         setCardiologyData({ ...getData });

    //         const emrResourceInfoPromise =await emrService.getEmrResourceInfo(getData?.prescribedInfo?.doctorId).then((res) => {
    //             if (res?.data?.data?.length > 0) {
    //                 let ResourceInfoFromEMRSchema = {};
    //                 res?.data?.data?.forEach((item:any) => {
    //                     if (getData?.prescribedInfo?.doctorId === item?.attributes?.providerId) {
    //                         ResourceInfoFromEMRSchema = {
    //                             qualification: item?.attributes?.qualification,
    //                             registrationId: item?.attributes?.registrationId,
    //                             fullName: item?.attributes?.fullName
    //                         };
    //                         setEmrResourceInfoFromEMR({ ...ResourceInfoFromEMRSchema });
    //                     }
    //                 });
    //             }
    //         });

    //         const doctorInfoPromise =await getData?.conductingDoctorInfo?.conductedById ? getDoctorInfo(getData?.conductingDoctorInfo?.conductedById) : Promise.resolve();

    //         await Promise.all([headerPromise, emrResourceInfoPromise, doctorInfoPromise]);
    //     } catch (error: any) {
    //         console.log("CardiologyPdfData", error?.message)
    //     }

    // };

    // const getDoctorInfo = async (conductedDoctorId: any) => {
    //     await emrService.getEmrResourceInfo(conductedDoctorId).then((res) => {
    //         console.log(res?.data?.data, `ResourceInfoFromEMRSchema ress===>1111111`)
    //         if (res?.data?.data?.length > 0) {
    //             let ResourceInfoFromEMRSchema: any = {};
    //             res?.data?.data?.map((item: any) => {
    //                 console.log("rajaraaaaaa", item, conductedDoctorId)
    //                 if (conductedDoctorId === item?.attributes?.providerId) {
    //                     console.log("ResourceInfoFromEMRSchema-111111132232424", ResourceInfoFromEMRSchema)
    //                     ResourceInfoFromEMRSchema = {
    //                         qualification: item?.attributes?.qualification,
    //                         registrationId: item?.attributes?.registrationId,
    //                         fullName: item?.attributes?.fullName
    //                     }
    //                     setEmrDoctorInfoFromEMR({ ...ResourceInfoFromEMRSchema });
    //                 }
    //             }
    //             );
    //         }
    //     })
    // }
    // useEffect(() => {
    //     document.addEventListener('DOMContentLoaded', () => {
    //         const imgElement = document.getElementById('dynamicImage');
    //         if (imgElement) {
    //             imgElement.src = cardiologyData?.conductingDoctorInfo?.signUrl;
    //             // imgElement.style.height = '50px';
    //             // imgElement.style.width = '100px';
    //         } else {
    //             console.error('Image element not found');
    //         }
    //     });
    // }, [cardiologyData?.conductingDoctorInfo?.signUrl])


    const beforePrint = () => {

        const printContentsElement = document.getElementById("data");
        if (printContentsElement) {
            let printContents: any = printContentsElement.innerHTML;
            let originalContent = document.body.innerHTML;
            document.body.innerHTML = printContents;
            printContentsElement.classList.add('print-scroll');
        }
    };

    window.onbeforeprint = beforePrint;

    function afterPrint() {
        const printContentsElement = document.getElementById("data");
        if (printContentsElement) {
            printContentsElement.classList.remove('print-scroll');
        }
    }

    window.onafterprint = afterPrint;

    return (
        <>
            <style jsx>
                {`
                .print-scroll {
                    height: 100vh; /* Full viewport height */
                    overflow-y: scroll; /* Enable vertical scrolling */
                }
                @page {
                    size: A4;
                    margin: 5mm 5mm 5mm 5mm;
                }
                body {
                    margin: 5mm 5mm 5mm 5mm;
                }
                .page-footer {
                    position: fixed;
                    height: 100px;
                    bottom: 0;
                    width: 100%;
                }
                .page-header {
                    position: fixed;
                    height: 100px;
                    top: 0;
                    width: 100%;
                }
                .center {
                    text-align: center;
                }
                .page {
                    page-break-after: always;
                }
                @media print {
                    thead {
                        display: table-header-group;
                    }
                    tfoot {
                        display: table-footer-group;
                    }
                    button {
                        display: none;
                    }
                }
                .notes {
                    padding-top: 20px;
                }
                .footer {
                    bottom: 0;
                }
                .urlImg {
                    height: 70px;
                    width: 90px;
                    padding-left: 42rem;
                }
                .right {
                    text-align: right;
                    font-weight: 900;
                }
                #background {
                    position: fixed;
                    z-index: 0;
                    color: #0d745e;
                    font-size: 100px;
                    font-weight: 400px;
                    display: flex;
                    justify-content: center;
                    align-items: center; 
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    opacity: 0.2;
                }
                #bg-text {
                    color: lightgrey;
                    font-size: 100px;
                    transform: rotate(300deg);
                    -webkit-transform: rotate(300deg);
                }
                .empty-footer {
                    height: 100px;
                }
                .empty-header {
                    height: 100px;
                }
                .value-padding {
                    padding-left: 4px; /* Adjust the value as needed */
                }
                .signature-container {
                    text-align: right;
                   
                }
                .grid-container {
                    display: grid;
                    row-gap: 2px;
                    grid-template-columns: auto auto auto auto;
                    padding: 2px;
                    font-family: "Times New Roman", Times, serif;
                  }
                  .grid-item {
                    padding: 2px;
                    text-align: left;
                  }
                  .center {
                    text-align: center;
                  }
            `}
            </style>
            <div className="scroll-to-top;" style={{ height: '100vh', overflowY: 'auto' }}>
                <div id="data">
                    <div className="flex flex-col pr-4 pl-4 bg-onPrimary">
                        <div className="header1">
                            <div className="flex print:h-[6rem] pt-[8px]">
                                {
                                    (status === undefined || status === "true") ? <img className="print:w-[49rem]" src={headerPref} /> : null
                                }
                            </div>
                            <div className="border border-gray-900"></div>
                        </div>
                        <table>
                            <thead>
                                <tr>
                                    <td>
                                        <div className="empty-header"></div>
                                    </td>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>
                                        <div className="content">
                                            <div style={{ padding: '10px', fontSize: '12px' }}>
                                                <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                                                    <tbody>
                                                        <tr>
                                                            <td style={{ padding: '2px', width: '19%', verticalAlign: 'top' }}>Patient Name</td>
                                                            <td style={{ padding: '2px', width: '1%', verticalAlign: 'top' }}>:</td>
                                                            <td style={{ padding: '2px', width: '30%', verticalAlign: 'top', whiteSpace: 'normal', wordBreak: 'break-word' }}>
                                                                {cardiologyData?.customerInfo?.fullName}
                                                            </td>
                                                            <td style={{ padding: '2px', width: '19%', verticalAlign: 'top' }}>Age</td>
                                                            <td style={{ padding: '2px', width: '1%', verticalAlign: 'top' }}>:</td>
                                                            <td style={{ padding: '2px', width: '30%', verticalAlign: 'top', whiteSpace: 'normal', wordBreak: 'break-word' }}>
                                                                {cardiologyData?.customerInfo?.appUserInfo?.dob ? calculateAgeByDOB(cardiologyData?.customerInfo?.appUserInfo?.dob) :calculateAge(cardiologyData?.customerInfo?.appUserInfo?.ageDay,cardiologyData?.customerInfo?.appUserInfo?.ageMonth,cardiologyData?.customerInfo?.appUserInfo?.ageYear)}
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td style={{ padding: '2px', width: '19%', verticalAlign: 'top' }}>UHID</td>
                                                            <td style={{ padding: '2px', width: '1%', verticalAlign: 'top' }}>:</td>
                                                            <td style={{ padding: '2px', width: '30%', verticalAlign: 'top', whiteSpace: 'normal', wordBreak: 'break-word' }}>
                                                                {cardiologyData?.customerInfo?.appUserDisplayId}
                                                            </td>
                                                            <td style={{ padding: '2px', width: '19%', verticalAlign: 'top' }}>OP Visit No.</td>
                                                            <td style={{ padding: '2px', width: '1%', verticalAlign: 'top' }}>:</td>
                                                            <td style={{ padding: '2px', width: '30%', verticalAlign: 'top', whiteSpace: 'normal', wordBreak: 'break-word' }}>
                                                                {cardiologyData?.orderInfo?.visitDisplayId}
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td style={{ padding: '2px', width: '19%', verticalAlign: 'top' }}>Printed On</td>
                                                            <td style={{ padding: '2px', width: '1%', verticalAlign: 'top' }}>:</td>
                                                            <td style={{ padding: '2px', width: '30%', verticalAlign: 'top', whiteSpace: 'normal', wordBreak: 'break-word' }}>
                                                                {moment
                                                                    .tz(cardiologyData?.reportNotes?.[cardiologyData?.reportNotes?.length - 1]?.updatedAt * 1000, 'Asia/Kolkata')
                                                                    .format("DD-MM-YYYY hh:mm A")}
                                                            </td>
                                                            <td style={{ padding: '2px', width: '19%', verticalAlign: 'top' }}>Advised/Pres Doctor</td>
                                                            <td style={{ padding: '2px', width: '1%', verticalAlign: 'top' }}>:</td>
                                                            <td style={{ padding: '2px', width: '30%', verticalAlign: 'top', whiteSpace: 'normal', wordBreak: 'break-word' }}>
                                                                {cardiologyData?.prescribedInfo?.doctorName ? cardiologyData?.prescribedInfo?.doctorName : "--"}
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td style={{ padding: '2px', width: '19%', verticalAlign: 'top' }}>Department</td>
                                                            <td style={{ padding: '2px', width: '1%', verticalAlign: 'top' }}>:</td>
                                                            <td style={{ padding: '2px', width: '30%', verticalAlign: 'top', whiteSpace: 'normal', wordBreak: 'break-word' }}>
                                                                {"Cardiology"}
                                                            </td>
                                                            <td style={{ padding: '2px', width: '19%', verticalAlign: 'top' }}>Qualification</td>
                                                            <td style={{ padding: '2px', width: '1%', verticalAlign: 'top' }}>:</td>
                                                            <td style={{ padding: '2px', width: '30%', verticalAlign: 'top', whiteSpace: 'normal', wordBreak: 'break-word' }}>
                                                                {getEmrResourceInfoFromEMR?.qualification ? getEmrResourceInfoFromEMR?.qualification : "--"}
                                                            </td>
                                                            {/* , overflow: 'hidden', textOverflow: 'ellipsis' */}
                                                        </tr>
                                                        <tr>
                                                            <td style={{ padding: '2px', width: '19%', verticalAlign: 'top' }}>Reffered By</td>
                                                            <td style={{ padding: '2px', width: '1%', verticalAlign: 'top' }}>:</td>
                                                            <td style={{ padding: '2px', width: '30%', verticalAlign: 'top', whiteSpace: 'normal', wordBreak: 'break-word' }}>
                                                                {cardiologyData?.referralInfo?.referralName ? cardiologyData?.referralInfo?.referralName : "--"}
                                                            </td>
                                                            <td style={{ padding: '2px', width: '19%', verticalAlign: 'top' }}>Registration No.</td>
                                                            <td style={{ padding: '2px', width: '1%', verticalAlign: 'top' }}>:</td>
                                                            <td style={{ padding: '2px', width: '30%', verticalAlign: 'top', whiteSpace: 'normal', wordBreak: 'break-word' }}>
                                                                {getEmrResourceInfoFromEMR?.registrationId ? getEmrResourceInfoFromEMR?.registrationId : "--"}
                                                            </td>
                                                        </tr>
                                                        {
                                                            cardiologyData?.orderInfo?.orderType === OrderType?.CORPORATE_AGREEMENT ? (
                                                                <>
                                                                    <tr>
                                                                        <td style={{ padding: '2px', width: '19%', verticalAlign: 'top' }}>Employeer Id</td>
                                                                        <td style={{ padding: '2px', width: '1%', verticalAlign: 'top' }}>:</td>
                                                                        <td style={{ padding: '2px', width: '30%', verticalAlign: 'top', whiteSpace: 'normal', wordBreak: 'break-word' }}>
                                                                            {cardiologyData?.employerInfo?.employeeId ? cardiologyData?.employerInfo?.employeeId : "--"}
                                                                        </td>

                                                                    </tr></>
                                                            ) : null
                                                        }
                                                    </tbody>
                                                </table>


                                            </div>
                                            <div className="text-center text-size-30">
                                                <div className="border border-black-300"></div>
                                                {cardiologyData?.serviceType === "AHLL_CARDIOLOGY_CONSULTATION" ? (
                                                    <h3 className="font-bold"><b>DEPARTMENT OF CARDIOLOGY</b></h3>
                                                ) : (
                                                    <h3 className="font-bold"><b>DEPARTMENT OF RADIOLOGY</b></h3>
                                                )}
                                                <div className="border border-black-300"></div>
                                                {/* <h5>{cardiologyData?.testName ? cardiologyData?.testName : "--"}</h5>
                                                <div className="border border-black-300"></div> */}
                                            </div>
                                            <div>
                                                <div id="background">
                                                    {cardiologyData?.status !== "report_signed_off" ? (
                                                        <p id="bg-text"> Provisional Report</p>
                                                    ) : null}
                                                </div>
                                                <div className="notes p-1">
                                                    {cardiologyData?.reportNotes?.length > 0 ? (
                                                        <div key={cardiologyData.reportNotes[cardiologyData.reportNotes.length - 1]?.noteId} className="mb-4">
                                                            <div className="p-2" dangerouslySetInnerHTML={{ __html: cardiologyData.reportNotes[cardiologyData.reportNotes.length - 1]?.notes }} />
                                                        </div>
                                                    ) : "No Reports Available"}
                                                </div>
                                                <p className="text-center">---End Of The Report---</p>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                                <tr>
                                    <td className="signature-container">
                                        {
                                            cardiologyData?.conductingDoctorInfo?.signUrl ? <img
                                                src={cardiologyData?.conductingDoctorInfo?.signUrl}
                                                alt="Dynamic Image"
                                                style={{ height: '50px', width: '100px', float: "right" }}
                                            /> : null
                                        }

                                    </td>
                                </tr>
                                <tr>
                                    <td className="text-right">
                                        <div>
                                            {cardiologyData?.conductingDoctorInfo?.conductedByName || "--"}
                                        </div>
                                        <div style={{ whiteSpace: 'normal', wordBreak: 'break-word' }}>
                                            {getEmrDoctorInfoFromEMR?.qualification ? getEmrDoctorInfoFromEMR?.qualification : "--"}
                                        </div>
                                        <div>
                                            {getEmrDoctorInfoFromEMR?.registrationId ? getEmrDoctorInfoFromEMR?.registrationId : "--"}
                                        </div>
                                        <div>Cardiology</div>
                                    </td>
                                </tr>
                            </tbody>
                            <tfoot>
                                <tr>
                                    <td>
                                        <div className="empty-footer">&nbsp;</div>
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                        <div className="footer1">
                            <div className="border border-gray-900"></div>
                            <div className="flex print:max-h-[6rem] pb-2">
                                {
                                    (status === undefined || status === "true") ? <img className="print:w-[49rem]" src={footerContentPref} /> : null
                                }
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>

    )
}

export default CardiologyPdf;