// import Invoicepdf from "../../components/Print/InvoicePdf";
// import ordersService from "../../services/orders.service";
// import creditNoteService from "../../services/creditNote.service";
// import moment from "moment";
// import iamService from '../../services/iam.service';
// import { LineItemStatus } from "../../models/MedexOrder";
// import { PREFERENCE_TYPES } from "../../constants";

// const invoicePdf = ( { usersignature,
//   objOrderData,
//   cancelledItemsFromOrders,
//   invoiceData,
//   hasConsultation,
//   headerPref,
//   footerPref, creditNote,
//   creditNoteLineItemData,
//   totalCreditAmt, printFormat }: any) => {
  
//   return <Invoicepdf userSignature={usersignature}
//   objOrderData={objOrderData}
//   cancelledItemsFromOrders={cancelledItemsFromOrders}
//   invoiceData={invoiceData}
//   consultation={hasConsultation}
//   headerPref={headerPref}
//   footerContentPref={footerPref} creditNote={creditNote}
//   creditNoteLineItemData={creditNoteLineItemData}
//   totalCreditAmt={totalCreditAmt} printFormat={printFormat}  />;
// };

// export default invoicePdf;

// export const getServerSideProps=async(context: any)=> {

//   const queryParams = context.query
//   // console.log(queryParams, "queryParams");

//   let usersignature;
//   let objOrderData;
//   let cancelledItemsFromOrders = false;
//   let invoiceData: any = {};
//   let hasConsultation: boolean = false;
//   let headerPref;
//   let footerPref;
//   let sum = 0;
//   let creditNote;
//   let creditNoteLineItemData;
//   let totalCreditAmt=0;
//   let printFormat = context?.query?.format ? context?.query?.format.replace("%20", " ") : "A5 landscape";

//   await ordersService.getOrderByOrderId(context.query?.orderId, context.query?.facilityId,
//       //loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//       context.query?.authToken
//     ).then(async (response:any) => {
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
//       }).catch((err) => {
//           // console.log(err);
//         });
//     })

//   const getScopes = await iamService.getPreferenceByPreferenceType(
//     PREFERENCE_TYPES.PRINT_LOGOS,
//     context.query?.authToken, context.query?.facilityId
//   );
//   const printScopes = await iamService.getPreferenceByPreferenceType(
//     PREFERENCE_TYPES.INVOICE_PRINTER_CONFIG,
//     context.query?.authToken, context.query?.facilityId
//   );
//   if (!context?.query?.format) {
//     printFormat = printScopes?.preferenceInfo?.printerFormat || ('A5 landscape');
//   }
//   // console.log(getScopes, context.query?.facilityId, "getScopes?.preferenceInfo?.headerLogo");
//   headerPref = getScopes?.preferenceInfo?.headerLogo;
//   footerPref = getScopes?.preferenceInfo?.footerLogo;

//   await ordersService
//     .getInvoiceByOrderIdwithToken(context.query?.orderId, context.query?.authToken)
//     .then((response: any) => {
//       let invocieData = response?.data?.invoice;
//       console.log(invocieData, "invocieDatainvocieData")
//       if (invocieData) {
//         let date = response?.data?.invoice?.createdAt;
//         var dateString = moment.unix(date).format("MM/DD/YYYY hh:mm:ss A");
//         let unixdata = new Date(dateString).setMinutes(
//           new Date(dateString).getMinutes() + 330
//         );
//         response.data.invoice.createdAt = new Date(dateString).setMinutes(
//           new Date(dateString).getMinutes() + 330
//         )
//         invoiceData = response?.data?.invoice;
  
//         if (response && response.data && response.data.invoice) {
//           const { invoice } = response.data;
  
//           if (Array.isArray(invoice.lineItems) && invoice.lineItems.length > 0) {
//             hasConsultation = invoice?.lineItems?.some((item: any) => item?.itemType === "consultation" && item?.careProviderInfo?.visitType === "main");
//           }
//         }
//       }
//     })
//     .catch((err:any) => {
//     });

//   await creditNoteService
//     .creditnoteByOrderId(context.query?.orderId, context.query?.authToken)
//     .then((response:any) => {
//       creditNote = response?.data?.CreditNote;
//       creditNoteLineItemData = response?.data?.CreditNote?.flatMap((item: any) => item.lineItems);

//       totalCreditAmt =
//         response?.data?.CreditNote?.map((Amount: any) =>
//           Number(Amount?.creditAmount)
//         ).reduce((sum: any, creditAmount: any) => sum + creditAmount)
//     })
//     .catch((err:any) => {
//       // console.log(err);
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
//       totalCreditAmt,
//       printFormat
//     }
//   }
// }

import Invoicepdf from "../../components/Print/InvoicePdf";
import ordersService from "../../services/orders.service";
import creditNoteService from "../../services/creditNote.service";
import moment from "moment";
import iamService from '../../services/iam.service';
import { LineItemStatus } from "../../models/MedexOrder";
import { PREFERENCE_TYPES } from "../../constants";

const invoicePdf = ({ usersignature,
  objOrderData,
  cancelledItemsFromOrders,
  invoiceData,
  hasConsultation,
  headerPref,
  footerPref, creditNote,
  creditNoteLineItemData,
  totalCreditAmt, printFormat }: any) => {

  return <Invoicepdf userSignature={usersignature}
    objOrderData={objOrderData}
    cancelledItemsFromOrders={cancelledItemsFromOrders}
    invoiceData={invoiceData}
    consultation={hasConsultation}
    headerPref={headerPref}
    footerContentPref={footerPref} creditNote={creditNote}
    creditNoteLineItemData={creditNoteLineItemData}
    totalCreditAmt={totalCreditAmt} printFormat={printFormat} />;
};

export default invoicePdf;

export const getServerSideProps = async (context: any) => {
  const queryParams = context?.query

  let usersignature = null;
  let objOrderData = null;
  let cancelledItemsFromOrders = false;
  let invoiceData: any = {};
  let hasConsultation: boolean = false;
  let headerPref = null;
  let footerPref = null;
  let creditNote = null;
  let creditNoteLineItemData = null;
  let totalCreditAmt = 0;
  let printFormat = queryParams?.format ? queryParams?.format.replace("%20", " ") : "A5 landscape";
  let resourceId;

  try {
    // Fetch order first because signature API depends on derived resourceId.
    const orderResponse = await ordersService.getOrderByOrderId(
      queryParams?.orderId,
      queryParams?.facilityId,
      queryParams?.authToken
    );
    objOrderData = orderResponse?.data?.order;
    resourceId = orderResponse?.data?.order?.metaInfo?.updatedBy
      ? orderResponse?.data?.order?.metaInfo?.updatedBy
      : orderResponse?.data?.order?.metaInfo?.createdBy;

    if (orderResponse?.data?.order?.lineItems) {
      const lineItems = orderResponse?.data?.order?.lineItems;
      cancelledItemsFromOrders = lineItems?.some(
        (item: any) => item.status === LineItemStatus.CANCELLED
      );
    }
  } catch (err: any) {
  }

  const [
    signatureResult,
    printLogoPrefResult,
    printConfigPrefResult,
    invoiceResult,
    creditNoteResult,
  ] = await Promise.allSettled([
    // These APIs are independent after order fetch; run in parallel for faster SSR.
    resourceId
      ? iamService.getSignature(resourceId, queryParams?.authToken)
      : Promise.resolve(undefined),
    iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES.PRINT_LOGOS,
      queryParams?.authToken,
      queryParams?.facilityId
    ),
    iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES.INVOICE_PRINTER_CONFIG,
      queryParams?.authToken,
      queryParams?.facilityId
    ),
    ordersService.getInvoiceByOrderIdwithToken(
      queryParams?.orderId,
      queryParams?.authToken
    ),
    creditNoteService.creditnoteByOrderId(
      queryParams?.orderId,
      queryParams?.authToken
    ),
  ]);

  if (signatureResult.status === "fulfilled") {
    usersignature = signatureResult?.value?.data?.resource;
  }

  const getScopes =
    printLogoPrefResult.status === "fulfilled" ? printLogoPrefResult.value : undefined;
  const printScopes =
    printConfigPrefResult.status === "fulfilled"
      ? printConfigPrefResult.value
      : undefined;
  // Preserve format precedence: query format > saved preference > default.
  if (!queryParams?.format) {
    printFormat = printScopes?.preferenceInfo?.printerFormat || ('A5 landscape');
  }
  headerPref = getScopes?.preferenceInfo?.headerLogo;
  footerPref = getScopes?.preferenceInfo?.footerLogo;

  if (invoiceResult.status === "fulfilled") {
    const response: any = invoiceResult.value;
    const invocieData = response?.data?.invoice;
    if (invocieData) {
      // Keep legacy invoice timestamp conversion unchanged to avoid print differences.
      const date = response?.data?.invoice?.createdAt;
      const dateString = moment.unix(date).format("MM/DD/YYYY hh:mm:ss A");
      response.data.invoice.createdAt = new Date(dateString).setMinutes(
        new Date(dateString).getMinutes() + 330
      );
      invoiceData = response?.data?.invoice;

      if (response && response.data && response.data.invoice) {
        const { invoice } = response.data;
        if (Array.isArray(invoice.lineItems) && invoice.lineItems.length > 0) {
          hasConsultation = invoice?.lineItems?.some(
            (item: any) =>
              item?.itemType === "consultation" &&
              item?.careProviderInfo?.visitType === "main"
          );
        }
      }
    }
  }

  if (creditNoteResult.status === "fulfilled") {
    const response: any = creditNoteResult.value;
    creditNote = response?.data?.CreditNote;
    creditNoteLineItemData = response?.data?.CreditNote?.flatMap(
      (item: any) => item.lineItems
    );
    totalCreditAmt = response?.data?.CreditNote
      ?.map((Amount: any) => Number(Amount?.creditAmount))
      .reduce((sum: any, creditAmount: any) => sum + creditAmount, 0);
  }


  return {
    props: {
      usersignature: usersignature ?? null,
      objOrderData: objOrderData ?? null,
      cancelledItemsFromOrders,
      invoiceData,
      hasConsultation,
      headerPref: headerPref ?? null,
      footerPref: footerPref ?? null,
      creditNote: creditNote ?? null,
      creditNoteLineItemData: creditNoteLineItemData ?? null,
      totalCreditAmt,
      printFormat
    }
  }
}
