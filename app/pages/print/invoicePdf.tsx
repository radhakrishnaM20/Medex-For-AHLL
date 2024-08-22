import Invoicepdf from "../../components/Print/InvoicePdf";
import ordersService from "../../services/orders.service";
import creditNoteService from "../../services/creditNote.service";
import moment from "moment";
import { useAppSelector } from "../../redux/hooks";
import iamService from '../../services/iam.service';
import { LineItemStatus } from "../../models/MedexOrder";
import { PREFERENCE_TYPES } from "../../constants";

const invoicePdf = () => {

  // { usersignature,
  //   objOrderData,
  //   cancelledItemsFromOrders,
  //   invoiceData,
  //   hasConsultation,
  //   headerPref,
  //   footerPref, creditNote,
  //   creditNoteLineItemData,
  //   totalCreditAmt }: any

  return <Invoicepdf  />;

  // usersignature={usersignature}
  //   objOrderData={objOrderData}
  //   cancelledItemsFromOrders={cancelledItemsFromOrders}
  //   invoiceData={invoiceData}
  //   hasConsultation={hasConsultation}
  //   headerPref={headerPref}
  //   footerContentPref={footerPref} creditNote={creditNote}
  //   creditNoteLineItemData={creditNoteLineItemData}
  //   totalCreditAmt={totalCreditAmt}
};

export default invoicePdf;

// export async function getServerSideProps(context: any) {

//   const queryParams = context.query
//   console.log(queryParams, "queryParams");

//   let usersignature;
//   let objOrderData;
//   let cancelledItemsFromOrders = false;
//   let invoiceData;
//   let hasConsultation;
//   let headerPref;
//   let footerPref;
//   let sum = 0;
//   let creditNote;
//   let creditNoteLineItemData;
//   let totalCreditAmt;

//   await ordersService
//     .getOrderByOrderId(
//       context.query?.orderId, context.query?.facilityId,
//       //loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//       context.query?.authToken
//     ).then(async (response) => {
//       let resourceId = response?.data?.order?.metaInfo?.updatedBy ? response?.data?.order?.metaInfo?.updatedBy : response?.data?.order?.metaInfo?.createdBy
//       objOrderData = response?.data?.order;
//       await iamService.getSignature(resourceId, context.query?.authToken).then((res) => {
//         usersignature = res?.data?.resource;
//         if (response?.data?.order?.lineItems) {
//           const lineItems = response?.data?.order?.lineItems;
//           lineItems?.map((item: any) => {
//             if (item.status === LineItemStatus.CANCELLED) {
//               cancelledItemsFromOrders = true;
//               return;
//             }
//           });
//         }
//       })
//         .catch((err) => {
//           console.log(err);
//         });
//     })

//   const getScopes = await iamService.getPreferenceByPreferenceType(
//     PREFERENCE_TYPES.PRINT_LOGOS,
//     context.query?.authToken, context.query?.facilityId
//   );
//   console.log(getScopes, context.query?.facilityId, "getScopes?.preferenceInfo?.headerLogo");
//   headerPref = getScopes?.preferenceInfo?.headerLogo;
//   footerPref = getScopes?.preferenceInfo?.footerLogo;

//   await ordersService
//     .getInvoiceByOrderIdwithToken(context.query?.orderId, context.query?.authToken)
//     .then((response: any) => {
//       let date = response?.data?.invoice?.createdAt;
//       var dateString = moment.unix(date).format("MM/DD/YYYY hh:mm:ss A");
//       let unixdata = new Date(dateString).setMinutes(
//         new Date(dateString).getMinutes() + 330
//       );
//       response.data.invoice.createdAt = new Date(dateString).setMinutes(
//         new Date(dateString).getMinutes() + 330
//       )
//       invoiceData = response?.data?.invoice;

//       if (response && response.data && response.data.invoice) {
//         const { invoice } = response.data;

//         if (Array.isArray(invoice.lineItems) && invoice.lineItems.length > 0) {
//           hasConsultation = invoice.lineItems.some((item: any) => item.itemType === "consultation" && item.careProviderInfo?.visitType === "main");
//         }
//       }
//     })
//     .catch((err) => {
//       console.log(err);
//     });

//   await creditNoteService
//     .creditnoteByOrderId(context.query?.orderId, context.query?.authToken)
//     .then((response) => {
//       creditNote = response?.data?.CreditNote;
//       creditNoteLineItemData = response?.data?.CreditNote?.flatMap((item: any) => item.lineItems);

//       totalCreditAmt =
//         response?.data?.CreditNote?.map((Amount: any) =>
//           Number(Amount?.creditAmount)
//         ).reduce((sum: any, creditAmount: any) => sum + creditAmount)
//     })
//     .catch((err) => {
//       console.log(err);
//     });


//   return {
//     props: {
//       usersignature,
//       objOrderData,
//       cancelledItemsFromOrders,
//       invoiceData,
//       hasConsultation,
//       headerPref,
//       footerPref,
//       creditNote,
//       creditNoteLineItemData,
//       totalCreditAmt
//     }
//   }
// }
