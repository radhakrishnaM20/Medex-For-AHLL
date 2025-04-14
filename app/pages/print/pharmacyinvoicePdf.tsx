import Invoicepdf from "../../components/Print/InvoicePdf";
import ordersService from "../../services/orders.service";
import creditNoteService from "../../services/creditNote.service";
import moment from "moment";
import { useAppSelector } from "../../redux/hooks";
import iamService from '../../services/iam.service';
import { LineItemStatus } from "../../models/MedexOrder";
import { PREFERENCE_TYPES } from "../../constants";
import PharmacyOrdersService from "../../services/pharmacyOrders.service";
import PharmacyInvoicepdf from "../../components/Print/PharmacyInvoicePdf";
import _ from "lodash";

const pharmacyinvoicePdf = ( { usersignature,
  objOrderData,
  cancelledItemsFromOrders,
  invoiceData,
  hasConsultation,
  headerPref,
  footerPref, creditNote,
  creditNoteLineItemData,
  totalCreditAmt }: any) => {

  return <PharmacyInvoicepdf userSignature={usersignature}
  objOrderData={objOrderData}
  cancelledItemsFromOrders={cancelledItemsFromOrders}
  invoiceData={invoiceData}
  hasConsultation={hasConsultation}
  headerPref={headerPref}
  footerContentPref={footerPref} creditNote={creditNote}
  creditNoteLineItemData={creditNoteLineItemData}
  totalCreditAmt={totalCreditAmt}  />;
};

export default pharmacyinvoicePdf;

export const getServerSideProps=async(context: any)=> {
  const pharmacyOrdersService = new PharmacyOrdersService();
  const queryParams = context.query
  // console.log(queryParams, "queryParams");
  let usersignature;
  let objOrderData: any;
  let cancelledItemsFromOrders = false;
  let invoiceData = {};
  let hasConsultation = {};
  let headerPref: any = null;
  let footerPref: any = null;
  let sum = 0;
  let creditNote;
  let creditNoteLineItemData;
  let totalCreditAmt=0;
  await pharmacyOrdersService.getOrders({ orderId: context.query.orderId, authToken: context.query.authToken }).then(async (response) => {
      let resourceId = response?.metaInfo?.updatedBy ? response?.metaInfo?.updatedBy : response?.metaInfo?.createdBy
      objOrderData = response;
      await iamService.getSignature(resourceId, context.query?.authToken).then((res) => {
        usersignature = res?.data?.resource;
        console.log(usersignature)
        if (response?.lineItems) {
          const lineItems = response?.lineItems;
          lineItems?.map((item: any) => {
            if (item.status === LineItemStatus.CANCELLED) {
              cancelledItemsFromOrders = true;
              return;
            }
          });
        }
      })
      
      
    })
    

  const getScopes = await iamService.getPreferenceByPreferenceType(
    PREFERENCE_TYPES.PRINT_LOGOS,
    context.query?.authToken, context.query?.facilityId
  );
  // console.log(getScopes, context.query?.facilityId, "getScopes?.preferenceInfo?.headerLogo");
  headerPref = getScopes?.preferenceInfo?.headerLogo || null;
  footerPref = getScopes?.preferenceInfo?.footerLogo || null;
  await ordersService
    .getInvoiceByOrderIdwithToken(context.query?.orderId, context.query?.authToken)
    .then((response: any) => {
      let date = response?.data?.invoice?.createdAt;
      var dateString = moment.unix(date).format("MM/DD/YYYY hh:mm:ss A");
      let unixdata = new Date(dateString).setMinutes(
        new Date(dateString).getMinutes() + 330
      );
      response.data.invoice.createdAt = new Date(dateString).setMinutes(
        new Date(dateString).getMinutes() + 330
      )
      invoiceData = response?.data?.invoice;

      if (response && response.data && response.data.invoice) {
        const { invoice } = response.data;

        if (Array.isArray(invoice.lineItems) && invoice.lineItems.length > 0) {
          hasConsultation = invoice.lineItems.some((item: any) => item.itemType === "consultation" && item.careProviderInfo?.visitType === "main");
        }
      }
    })
    .catch((err) => {
      // console.log(err);
    });

  await creditNoteService
    .creditnoteByOrderId(context.query?.orderId, context.query?.authToken)
    .then((response) => {
      creditNote = response?.data?.CreditNote;
      creditNoteLineItemData = response?.data?.CreditNote?.flatMap((item: any) => item.lineItems);
      console.log(response?.data?.CreditNote);
      totalCreditAmt = response?.data?.CreditNote?.map((Amount: any) =>
          Number(Amount?.creditAmount)
        ).reduce((sum: any, creditAmount: any) => sum + creditAmount)
        console.log(response.data.CreditNote.totalAmount);
        totalCreditAmt = (totalCreditAmt > response.data.CreditNote[0].totalAmount) ? response.data.CreditNote[0].totalAmount : totalCreditAmt;
    })
    .catch((err) => {
      // console.log(err);
    });


    function sanitizeProps(obj: any): any {
      return JSON.parse(JSON.stringify(obj));
    }

  return {
    props: sanitizeProps({
      usersignature,
      objOrderData,
      cancelledItemsFromOrders,
      invoiceData,
      hasConsultation,
      headerPref,
      footerPref,
      creditNote,
      creditNoteLineItemData,
      totalCreditAmt
    })
  }
}
