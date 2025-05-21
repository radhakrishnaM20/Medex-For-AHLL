import router, { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import { saveAs } from "file-saver";
import ordersService from "../../services/orders.service";
import { dobInEpochToAge,calculateAge,calculateAgeByDOB } from "../../utilities/commons";
import emrService from "../../services/emr.service";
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


const RadiologyPdf = ({radiologyData,headerPref,footerContentPref,getEmrResourceInfoFromEMR,getEmrDoctorInfoFromEMR, download, setDownload, open, setOpen, ApiData }: any) => {
    const [loading, setLoading] = useState(false);
    const { reportRefId, authToken, status,facilityId }: any =
        useRouter().query;
    const router = useRouter();
    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );
    // const [headerPref, setHeadePref] = useState<any>();
    // const [footerContentPref, setFooterContentPref] = useState<any>();
    const exchangeToken = localStorage.getItem("exchangeToken");
    // const [radiologyData, setRadiologyData] = useState<any>();
    // const [getEmrResourceInfoFromEMR, setEmrResourceInfoFromEMR] = useState<any>();
    // const [getEmrDoctorInfoFromEMR, setEmrDoctorInfoFromEMR] = useState<any>();


    // console.log(reportRefId, authToken, status,radiologyData, "reportRefId, authToken, status")


    // const HeaderFun = async (facilityId: any) => {
    //     try {
    //         const getScopes = await iamService.getPreferenceByPreferenceType(
    //             PREFERENCE_TYPES.RADIOLOGY_PRINT_LOGOS,
    //             authToken || (loggedInUser && loggedInUser.authToken), // Using logical OR operator for token selection
    //             facilityId
    //         );
    //         setHeadePref(getScopes?.preferenceInfo?.headerLogo);
    //         setFooterContentPref(getScopes?.preferenceInfo?.footerLogo);
    //     } catch (error) {
    //         console.error("Error fetching header preferences:", error); // Log any errors that occur during the process
    //     }
    // };

    // const FooterFun = async (facilityId: any) => {
    //     try {
    //         const getScopes = await iamService.getPreferenceByPreferenceType(
    //             PREFERENCE_TYPES.RADIOLOGY_PRINT_LOGOS,
    //             authToken || (loggedInUser && loggedInUser.authToken), // Using logical OR operator for token selection
    //             facilityId
    //         );
    //         console.log(getScopes?.preferenceInfo, authToken?.decodedTokenInfo, "getScopes?.preferenceInfo");
    //         setFooterContentPref(getScopes?.preferenceInfo?.footerLogo);
    //     } catch (error) {
    //         console.error("Error fetching footer preferences:", error); // Log any errors that occur during the process
    //     }
    // };


    // const PrintFun = () => {
    //     if (router?.query?.authToken) {
    //         window.print();
    //     }
    // };
    // useEffect(() => {
    //     const fetchData = async () => {
    //         await Promise.all([
    //             radiologyDataApi()
    //         ]);
    //     };
    //     if (reportRefId!==undefined && facilityId!==undefined && (authToken ? authToken : loggedInUser?.authToken) && typeof window !== "undefined") {
    //         console.log(reportRefId, authToken ? authToken : loggedInUser?.authToken, status, "reportRefId,authToken");
    //         fetchData();
    //         // getDoctorInfo();
    //         setTimeout(PrintFun, 3000);
    //     }

    // }, [reportRefId,authToken,facilityId]);


    // const radiologyDataApi = async () => {
    //     try {

    //         const getData = await radiologyService.getRadiologyReportByReportIdwithToken(reportRefId, authToken ? authToken : loggedInUser?.authToken);
    //         console.log("getData444455", getData?.data?.data);
    //         const headerPromise =  await HeaderFun(getData?.data?.data?.facilityInfo?.facilityId);
    //         // await FooterFun(getData?.data?.data?.facilityInfo?.facilityId);
    //         setRadiologyData({ ...getData?.data?.data });
    //         const emrResourceInfoPromise = await emrService.getEmrResourceInfo(getData?.data?.data?.prescribedInfo?.doctorId).then((res) => {
    //             console.log(res?.data?.data, getData?.data?.data?.prescribedInfo?.doctorId, `ress===>1`)
    //             if (res?.data?.data?.length > 0) {
    //                 let ResourceInfoFromEMRSchema: any = {};
    //                 res?.data?.data?.map((item: any) => {
    //                     // console.log("resoueceNAmemememememmemememememememe", item, radiologyData?.conductingDoctorInfo?.conductedById)
    //                     if (getData?.data?.data?.prescribedInfo?.doctorId === item?.attributes?.providerId) {
    //                         ResourceInfoFromEMRSchema = {
    //                             qualification: item?.attributes?.qualification,
    //                             registrationId: item?.attributes?.registrationId,
    //                             fullName: item?.attributes?.fullName
    //                         }
    //                         setEmrResourceInfoFromEMR({ ...ResourceInfoFromEMRSchema });
    //                         // console.log("ResourceInfoFromEMRSchema", ResourceInfoFromEMRSchema)
    //                     }
    //                 }
    //                 );
    //             }
    //         })
    //         const doctorInfoPromise =await getDoctorInfo(getData?.data?.data?.conductingDoctorInfo?.conductedById);
    //         await Promise.all([headerPromise, emrResourceInfoPromise, doctorInfoPromise]);
    //     } catch (error: any) {
    //         console.log("radiologyDataApi", error?.message)
    //     }
    // };
    // const getDoctorInfo = async (consuctingDoctorId: any) => {
    //     await emrService.getEmrResourceInfo(consuctingDoctorId).then((res) => {
    //         console.log(res?.data?.data, `ResourceInfoFromEMRSchema ress===>1111111`)
    //         if (res?.data?.data?.length > 0) {
    //             let ResourceInfoFromEMRSchema: any = {};
    //             res?.data?.data?.map((item: any) => {
    //                 console.log("rajaraaaaaa", item, consuctingDoctorId)
    //                 if (consuctingDoctorId === item?.attributes?.providerId) {
    //                     ResourceInfoFromEMRSchema = {
    //                         qualification: item?.attributes?.qualification,
    //                         registrationId: item?.attributes?.registrationId,
    //                         fullName: item?.attributes?.fullName
    //                     }
    //                     setEmrDoctorInfoFromEMR({ ...ResourceInfoFromEMRSchema });
    //                     console.log("ResourceInfoFromEMRSchema-111111132232424", item, ResourceInfoFromEMRSchema)
    //                 }
    //             }
    //             );
    //         }
    //     })
    // }

    useEffect(() => {
        const dataElements = document.querySelectorAll('.scroll-to-top');
        dataElements.forEach(element => {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    }, []);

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
         height:100px;
         bottom: 0;
         width: 100%;
         }
         .page-header {
         position: fixed;
         height:100px;
         top: 0mm;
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
         .notes{
         padding-top: 20px;
         }
         .footer {
         bottom:0
         }
         .urlImg{
         height: 70px;
         width: 90px;
         padding-left: 42rem;
         }
         .right{
         text-align: right;
         font-weight: 900;
         }
         #background{
         position:fixed;
         z-index:0;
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
         #bg-text
         {
         color:lightgrey;
         font-size:100px;
         transform:rotate(300deg);
         -webkit-transform:rotate(300deg);
         }
         .empty-footer {
         height:100px
         }
         .empty-header{
         height:100px
         }
      `}
            </style>

            <div className="scroll-to-top">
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
                                                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                                    <tbody>
                                                        <tr>
                                                            <td style={{ padding: '2px', width: '19%', verticalAlign: 'top' }}>Patient Name</td>
                                                            <td style={{ padding: '2px', width: '1%', verticalAlign: 'top' }}>:</td>
                                                            <td style={{ padding: '2px', width: '30%', verticalAlign: 'top', whiteSpace: 'normal', wordBreak: 'break-word' }}>
                                                                {radiologyData?.customerInfo?.fullName}
                                                            </td>
                                                            <td style={{ padding: '2px', width: '19%', verticalAlign: 'top' }}>Age</td>
                                                            <td style={{ padding: '2px', width: '1%', verticalAlign: 'top' }}>:</td>
                                                            <td style={{ padding: '2px', width: '30%', verticalAlign: 'top', whiteSpace: 'normal', wordBreak: 'break-word' }}>
                                                                {radiologyData?.customerInfo?.appUserInfo?.dob ? calculateAgeByDOB(radiologyData?.customerInfo?.appUserInfo?.dob) :radiologyData?.customerInfo?.dobInEpoch?calculateAge(radiologyData?.customerInfo?.appUserInfo?.ageDay,radiologyData?.customerInfo?.appUserInfo?.ageMonth,radiologyData?.customerInfo?.appUserInfo?.ageYear):'--'}
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td style={{ padding: '2px', width: '19%', verticalAlign: 'top' }}>UHID</td>
                                                            <td style={{ padding: '2px', width: '1%', verticalAlign: 'top' }}>:</td>
                                                            <td style={{ padding: '2px', width: '30%', verticalAlign: 'top', whiteSpace: 'normal', wordBreak: 'break-word' }}>
                                                                {radiologyData?.customerInfo?.appUserDisplayId}
                                                            </td>
                                                            <td style={{ padding: '2px', width: '19%', verticalAlign: 'top' }}>OP Visit No.</td>
                                                            <td style={{ padding: '2px', width: '1%', verticalAlign: 'top' }}>:</td>
                                                            <td style={{ padding: '2px', width: '30%', verticalAlign: 'top', whiteSpace: 'normal', wordBreak: 'break-word' }}>
                                                                {radiologyData?.orderInfo?.visitDisplayId}
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td style={{ padding: '2px', width: '19%', verticalAlign: 'top' }}>Printed On</td>
                                                            <td style={{ padding: '2px', width: '1%', verticalAlign: 'top' }}>:</td>
                                                            <td style={{ padding: '2px', width: '30%', verticalAlign: 'top', whiteSpace: 'normal', wordBreak: 'break-word' }}>
                                                                {moment(radiologyData?.reportNotes?.[radiologyData?.reportNotes?.length - 1]?.updatedAt * 1000).format("DD-MM-YYYY hh:mm A")}
                                                            </td>
                                                            <td style={{ padding: '2px', width: '19%', verticalAlign: 'top' }}>Advised/Pres Doctor</td>
                                                            <td style={{ padding: '2px', width: '1%', verticalAlign: 'top' }}>:</td>
                                                            <td style={{ padding: '2px', width: '30%', verticalAlign: 'top', whiteSpace: 'normal', wordBreak: 'break-word' }}>
                                                                {radiologyData?.prescribedInfo?.doctorName ? radiologyData?.prescribedInfo?.doctorName : "--"}
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td style={{ padding: '2px', width: '19%', verticalAlign: 'top' }}>Department</td>
                                                            <td style={{ padding: '2px', width: '1%', verticalAlign: 'top' }}>:</td>
                                                            <td style={{ padding: '2px', width: '30%', verticalAlign: 'top', whiteSpace: 'normal', wordBreak: 'break-word' }}>
                                                                {"Radiology"}
                                                            </td>
                                                            <td style={{ padding: '2px', width: '19%', verticalAlign: 'top' }}>Qualification</td>
                                                            <td style={{ padding: '2px', width: '1%', verticalAlign: 'top' }}>:</td>
                                                            <td style={{ padding: '2px', width: '30%', verticalAlign: 'top', whiteSpace: 'normal', wordBreak: 'break-word' }}>
                                                                {getEmrResourceInfoFromEMR?.qualification ? getEmrResourceInfoFromEMR?.qualification : "--"}
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td style={{ padding: '2px', width: '19%', verticalAlign: 'top' }}>Referred By</td>
                                                            <td style={{ padding: '2px', width: '1%', verticalAlign: 'top' }}>:</td>
                                                            <td style={{ padding: '2px', width: '30%', verticalAlign: 'top', whiteSpace: 'normal', wordBreak: 'break-word' }}>
                                                                {radiologyData?.referralInfo?.referralName ? radiologyData?.referralInfo?.referralName : "--"}
                                                            </td>
                                                            <td style={{ padding: '2px', width: '19%', verticalAlign: 'top' }}>Registration No.</td>
                                                            <td style={{ padding: '2px', width: '1%', verticalAlign: 'top' }}>:</td>
                                                            <td style={{ padding: '2px', width: '30%', verticalAlign: 'top', whiteSpace: 'normal', wordBreak: 'break-word' }}>
                                                                {getEmrResourceInfoFromEMR?.registrationId ? getEmrResourceInfoFromEMR?.registrationId : "--"}
                                                            </td>
                                                        </tr>
                                                        {
                                                            radiologyData?.orderInfo?.orderType === OrderType?.CORPORATE_AGREEMENT ? (
                                                                <>
                                                                    <tr>
                                                                        <td style={{ padding: '2px', width: '19%', verticalAlign: 'top' }}>Employeer Id</td>
                                                                        <td style={{ padding: '2px', width: '1%', verticalAlign: 'top' }}>:</td>
                                                                        <td style={{ padding: '2px', width: '30%', verticalAlign: 'top', whiteSpace: 'normal', wordBreak: 'break-word' }}>
                                                                            {radiologyData?.employerInfo?.employeeId ? radiologyData?.employerInfo?.employeeId : "--"}
                                                                        </td>

                                                                    </tr></>
                                                            ) : null
                                                        }
                                                    </tbody>
                                                </table>
                                            </div>
                                            <div className="text-center text-size-30">
                                                <div className="border border-black-300"></div>
                                                {radiologyData?.serviceType === "AHLL_CARDIOLOGY_CONSULTATION" ? (
                                                    <h3 className="font-bold">DEPARTMENT OF CARDIOLOGY</h3>
                                                ) : (
                                                    <h3 className="font-bold">DEPARTMENT OF RADIOLOGY</h3>
                                                )}
                                                <div className="border border-black-300"></div>
                                                {/* <h5>{radiologyData?.testName ? radiologyData?.testName : "--"}</h5>
                                                <div className="border border-black-300"></div> */}
                                            </div>
                                            <div>
                                                <div>
                                                    <div id="background">
                                                        {radiologyData?.status !== "report_signed_off" ? (
                                                            <p id="bg-text"> Provisional Report</p>
                                                        ) : null}
                                                    </div>
                                                    <div className="notes p-1">
                                                        {radiologyData?.reportNotes?.length > 0 ? (
                                                            <div key={radiologyData.reportNotes[radiologyData.reportNotes.length - 1]?.noteId} className="mb-4">
                                                                <div className="p-2" dangerouslySetInnerHTML={{ __html: radiologyData.reportNotes[radiologyData.reportNotes.length - 1]?.notes }} />
                                                            </div>
                                                        ) :
                                                            "No Reports Available"
                                                        }
                                                    </div>
                                                    <p className="text-center">---End Of The Report---</p>
                                                    {/* <div className="p-1">
                                                        {radiologyData?.conductingDoctorInfo?.signUrl ? (
                                                            <img className="urlImg" src={radiologyData?.conductingDoctorInfo?.signUrl} alt="Doctor's Signature" />
                                                        ) : null}
                                                        <p className="text-right">{radiologyData?.conductingDoctorInfo?.conductedByName ? radiologyData?.conductingDoctorInfo?.conductedByName : "--"}</p>
                                                        <div style={{ textAlign: "right" }}>
                                                            {getEmrResourceInfoFromEMR?.qualification ? getEmrResourceInfoFromEMR?.qualification : "--"}
                                                        </div>
                                                        <div style={{ textAlign: "right" }}>{"Cardiology"}</div>
                                                    </div> */}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                                <tr>
                                    <td className="signature-container">
                                        {
                                            radiologyData?.conductingDoctorInfo?.signUrl ? <img
                                                src={radiologyData?.conductingDoctorInfo?.signUrl}
                                                alt="Dynamic Image"
                                                style={{ height: '50px', width: '100px', float: "right" }}
                                            /> : null
                                        }

                                    </td>
                                </tr>
                                <tr>
                                    <td className="text-right">
                                        <div>
                                            {radiologyData?.conductingDoctorInfo?.conductedByName || "--"}
                                        </div>
                                        <div style={{ whiteSpace: 'normal', wordBreak: 'break-word' }}>
                                            {getEmrDoctorInfoFromEMR?.qualification ? getEmrDoctorInfoFromEMR?.qualification : "--"}
                                        </div>
                                        <div>
                                            {getEmrDoctorInfoFromEMR?.registrationId ? getEmrDoctorInfoFromEMR?.registrationId : "--"}
                                        </div>
                                        <div>Radiology</div>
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
export default RadiologyPdf;