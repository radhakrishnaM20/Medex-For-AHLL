// import { Button } from "antd";
// import { DownloadOutline } from "heroicons-react";
// import { useEffect, useState } from "react";
// import { dateNew } from "../../components/Billing/ReUsableFunctions";
// import configService from "../../config";
// import { useAppSelector } from "../../redux/hooks";
// import blobService from "../../services/blob.service";
// import ordersService from "../../services/orders.service";
// import Model from "../Billing/model";
// import Loader from "./Loader";

// const GenericDocs = ({ medexUserId }: any) => {
//     const blobUrl: any = configService.blob().url;
//     const [Orderslist, setOrderslist] = useState<any>([]);
//     const [loading, setLoading] = useState(false);
//     const [openModal, setOpenModal] = useState(false);
//     const loggedInUser: any = useAppSelector(
//         (state) => state.loggedInUserInfo
//     );

//     const Ordersbyid = async () => {
//         setOpenModal(() => true);
//         let payLoad = {
//             patientId: medexUserId,
//             facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//         };
//         setLoading(true);
//         const ordersResult = await ordersService.Getordersbyid(payLoad);
//         if (ordersResult) {
//             setOrderslist(ordersResult?.data?.ahllOrder.sort((a: any, b: any) => b.date - a.date));
//             setLoading(false);
//         }
//         setOpenModal(() => false);
//     };
//     useEffect(() => {
//         // Fetch when both patientId and facilityId are available.
//         // This avoids calling the API with empty patientId on initial mount and ensures we refetch
//         // when `medexUserId` arrives after the parent loads the customer details.
//         if (!medexUserId) return;
//         if (!loggedInUser?.decodedTokenInfo?.facility?.facilityId) return;
//         Ordersbyid();
//     }, [medexUserId, loggedInUser?.decodedTokenInfo?.facility?.facilityId])

//     async function handleDownload(url: string) {
//         const blobName = url.split(`${blobUrl}/blob/`);
//         const result: any = await blobService.getShortLivedUrl(blobName[1]);
//         window.open(result.url, '_blank');
//     }


//     //Filtering Empty , Null , undefined and array of array Orders 
//     let orderDocuments: any = Orderslist?.filter((docs: any) => docs?.genericDocumentsUpload && docs?.genericDocumentsUpload?.length > 0).flatMap((doc: any) => doc?.genericDocumentsUpload?.map((d: any) => { return { orderDisplayId: doc?.orderDisplayId, orderBillId: doc?.orderBillId, orderType: doc?.orderType, uploadedDate: doc?.metaInfo?.updatedAt, ...d } })).filter((obj: any) => obj?.url)


//     return (
//         <>
//             <Model onClose={() => setOpenModal(false)} show={openModal} />
//             {loading ? (
//                 <Loader open={loading} setOpen={setLoading} />
//             ) : (
//                 <div className="pt-6 py-5">
//                     <div className="md:rounded-lg -mt-[17px] max-h-[25rem] overflow-y-scroll">
//                         <table className="w-full divide-y divide-gray-200 bg-white shadow ring-1 ring-black ring-opacity-5 mb-6">
//                             <thead className="bg-gray-100">
//                                 <tr>
//                                     <th
//                                         scope="col"
//                                         className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
//                                     >
//                                         Sno
//                                     </th>
//                                     <th
//                                         scope="col"
//                                         className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
//                                     >
//                                         Order Display ID
//                                     </th>
//                                     <th
//                                         scope="col"
//                                         className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
//                                     >
//                                         Bill No
//                                     </th>
//                                     <th
//                                         scope="col"
//                                         className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
//                                     >
//                                         Uploaded Date
//                                     </th>
//                                     <th
//                                         scope="col"
//                                         className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
//                                     >
//                                         Order Type
//                                     </th>
//                                     <th
//                                         scope="col"
//                                         className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
//                                     >
//                                         Document Name
//                                     </th>
//                                     <th
//                                         scope="col"
//                                         className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
//                                     >
//                                         Actions
//                                     </th>
//                                 </tr>
//                             </thead>
//                             <tbody className="divide-y divide-gray-200 bg-white">
//                                 {orderDocuments.sort()?.map((orderDoc: any, idx: any) => (
//                                     <tr key={idx}>
//                                         <>
//                                             <td className="text-left px-6 py-4 text-sm font-medium text-gray-500">
//                                                 {idx + 1}
//                                             </td>
//                                             <td className="text-left px-6 py-4 text-sm font-medium text-gray-500">
//                                                 {orderDoc?.orderDisplayId}
//                                             </td>
//                                             <td className="text-left px-6 py-4 text-sm font-medium text-gray-500">
//                                                 {orderDoc?.orderBillId}
//                                             </td>
//                                             <td className="text-left px-6 py-4 text-sm font-medium text-gray-500">
//                                                 {dateNew(orderDoc?.uploadedDate)}
//                                             </td>
//                                             <td className="text-left px-6 py-4 text-sm font-medium text-gray-500">
//                                                 {orderDoc?.orderType}
//                                             </td>
//                                             <td className="text-left px-6 py-4 text-sm font-medium text-gray-500">
//                                                 {orderDoc?.documentName}
//                                             </td>
//                                             <td className="text-left px-6 py-4 text-sm font-medium text-cyan-500">
//                                                 <div className="space-x-3 space-y-3 ">
//                                                     <td className="text-left py-4 px-3">
//                                                         <div
//                                                             className="relative before:z-10 before:absolute before:-left-[2rem] before:-top-3 before:w-max before:max-w-xs before:-translate-x-4/5 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/5 after:-top-3 after:h-0 after:w-0 after:-translate-x-4/5 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
//                                                             data-tip="Download"
//                                                         >
//                                                             {/* <a
//                                                                 rel="noreferrer"
//                                                                 href={orderDoc?.url}
//                                                                 target="_blank"
//                                                                 className="cursor-pointer"
//                                                             >
//                                                                 <svg
//                                                                     xmlns="http://www.w3.org/2000/svg"
//                                                                     fill="none"
//                                                                     viewBox="0 0 24 24"
//                                                                     strokeWidth="1.5"
//                                                                     stroke="currentColor"
//                                                                     className="w-6 h-6"
//                                                                 >
//                                                                     <path
//                                                                         strokeLinecap="round"
//                                                                         strokeLinejoin="round"
//                                                                         d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3"
//                                                                     />
//                                                                 </svg>
//                                                             </a> */}
//                                                             <Button type="text" onClick={() => handleDownload(orderDoc?.url)} className="text-blue-500 flex items-center justify-center" icon={<DownloadOutline />}></Button>
//                                                         </div>
//                                                     </td>
//                                                 </div>
//                                             </td>
//                                         </>
//                                     </tr>
//                                 ))}
//                                 {orderDocuments.length === 0 ? (
//                                     <tr>
//                                         {" "}
//                                         <td
//                                             className="px-6 py-4 text-sm font-medium text-500 text-start"
//                                             colSpan={6}
//                                         >
//                                             No Documents Found
//                                         </td>{" "}
//                                     </tr>
//                                 ) : (
//                                     ""
//                                 )}
//                             </tbody>
//                         </table>
//                     </div>
//                 </div >
//             )}
//         </>
//     )
// }
// export default GenericDocs


import { Button } from "antd";
import { DownloadOutline } from "heroicons-react";
import { useEffect, useState } from "react";
import { dateNew } from "../../components/Billing/ReUsableFunctions";
import configService from "../../config";
import { useAppSelector } from "../../redux/hooks";
import blobService from "../../services/blob.service";
import ordersService from "../../services/orders.service";
import Model from "../Billing/model";
import Loader from "./Loader";

const GenericDocs = ({ medexUserId }: any) => {
    const blobUrl: any = configService.blob().url;
    const [Orderslist, setOrderslist] = useState<any>([]);
    const [loading, setLoading] = useState(false);
    const [openModal, setOpenModal] = useState(false);
    const loggedInUser: any = useAppSelector(
        (state) => state.loggedInUserInfo
    );

    const Ordersbyid = async () => {
        setOpenModal(() => true);
        let payLoad = {
            patientId: medexUserId,
            facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        };
        setLoading(true);
        const ordersResult = await ordersService.Getordersbyid(payLoad);
        if (ordersResult) {
            setOrderslist(ordersResult?.data?.ahllOrder.sort((a: any, b: any) => b.date - a.date));
            setLoading(false);
        }
        setOpenModal(() => false);
    };
    useEffect(() => {
        // Fetch when both patientId and facilityId are available.
        // This avoids calling the API with empty patientId on initial mount and ensures we refetch
        // when `medexUserId` arrives after the parent loads the customer details.
        if (!medexUserId) return;
        if (!loggedInUser?.decodedTokenInfo?.facility?.facilityId) return;
        Ordersbyid();
    }, [medexUserId, loggedInUser?.decodedTokenInfo?.facility?.facilityId])

    async function handleDownload(url: string) {
        const blobName = url.split(`${blobUrl}/blob/`);
        const result: any = await blobService.getShortLivedUrl(blobName[1]);
        window.open(result.url, '_blank');
    }


    //Filtering Empty , Null , undefined and array of array Orders 
    let orderDocuments: any = Orderslist?.filter((docs: any) => docs?.genericDocumentsUpload && docs?.genericDocumentsUpload?.length > 0).flatMap((doc: any) => doc?.genericDocumentsUpload?.map((d: any) => { return { orderDisplayId: doc?.orderDisplayId, orderBillId: doc?.orderBillId, orderType: doc?.orderType, uploadedDate: doc?.metaInfo?.updatedAt, ...d } })).filter((obj: any) => obj?.url)


    return (
        <>
            <Model onClose={() => setOpenModal(false)} show={openModal} />
            {loading ? (
                <Loader open={loading} setOpen={setLoading} />
            ) : (
                <div className="pt-6 py-5">
                    <div className="md:rounded-lg -mt-[17px] max-h-[25rem] overflow-y-scroll">
                        <table className="w-full divide-y divide-gray-200 bg-white shadow ring-1 ring-black ring-opacity-5 mb-6">
                            <thead className="bg-gray-100">
                                <tr>
                                    <th
                                        scope="col"
                                        className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                                    >
                                        Sno
                                    </th>
                                    <th
                                        scope="col"
                                        className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                                    >
                                        Order Display ID
                                    </th>
                                    <th
                                        scope="col"
                                        className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                                    >
                                        Bill No
                                    </th>
                                    <th
                                        scope="col"
                                        className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                                    >
                                        Uploaded Date
                                    </th>
                                    <th
                                        scope="col"
                                        className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                                    >
                                        Order Type
                                    </th>
                                    <th
                                        scope="col"
                                        className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                                    >
                                        Document Name
                                    </th>
                                    <th
                                        scope="col"
                                        className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                                    >
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 bg-white">
                                {orderDocuments.sort()?.map((orderDoc: any, idx: any) => (
                                    <tr key={idx}>
                                        <>
                                            <td className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                                                {idx + 1}
                                            </td>
                                            <td className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                                                {orderDoc?.orderDisplayId}
                                            </td>
                                            <td className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                                                {orderDoc?.orderBillId}
                                            </td>
                                            <td className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                                                {dateNew(orderDoc?.uploadedDate)}
                                            </td>
                                            <td className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                                                {orderDoc?.orderType}
                                            </td>
                                            <td className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                                                {orderDoc?.documentName}
                                            </td>
                                            <td className="text-left px-6 py-4 text-sm font-medium text-cyan-500">
                                                <div className="space-x-3 space-y-3 ">
                                                    <td className="text-left py-4 px-3">
                                                        <div
                                                            className="relative before:z-10 before:absolute before:-left-[2rem] before:-top-3 before:w-max before:max-w-xs before:-translate-x-4/5 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/5 after:-top-3 after:h-0 after:w-0 after:-translate-x-4/5 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                                                            data-tip="Download"
                                                        >
                                                            {/* <a
                                                                rel="noreferrer"
                                                                href={orderDoc?.url}
                                                                target="_blank"
                                                                className="cursor-pointer"
                                                            >
                                                                <svg
                                                                    xmlns="http://www.w3.org/2000/svg"
                                                                    fill="none"
                                                                    viewBox="0 0 24 24"
                                                                    strokeWidth="1.5"
                                                                    stroke="currentColor"
                                                                    className="w-6 h-6"
                                                                >
                                                                    <path
                                                                        strokeLinecap="round"
                                                                        strokeLinejoin="round"
                                                                        d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3"
                                                                    />
                                                                </svg>
                                                            </a> */}
                                                            <Button type="text" onClick={() => handleDownload(orderDoc?.url)} className="text-blue-500 flex items-center justify-center" icon={<DownloadOutline />}></Button>
                                                        </div>
                                                    </td>
                                                </div>
                                            </td>
                                        </>
                                    </tr>
                                ))}
                                {orderDocuments.length === 0 ? (
                                    <tr>
                                        {" "}
                                        <td
                                            className="px-6 py-4 text-sm font-medium text-500 text-start"
                                            colSpan={6}
                                        >
                                            No Documents Found
                                        </td>{" "}
                                    </tr>
                                ) : (
                                    ""
                                )}
                            </tbody>
                        </table>
                    </div>
                </div >
            )}
        </>
    )
}
export default GenericDocs