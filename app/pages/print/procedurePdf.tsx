// @ts-nocheck
import CardiologyPdfData from "../../components/Print/CardiologyPdf";
import ProcedurePdf from "../../components/Print/ProcedurePdf";
import { PREFERENCE_TYPES } from "../../constants";
import emrService from "../../services/emr.service";
import iamService from "../../services/iam.service";
import procedureService from "../../services/procedures.service";

const cardiologyPdfData = ({ getData,
  headePref,
  footerContentPref,
  emrResourceInfoFromEMR,
  emrDoctorInfoFromEMR }: any) => {
  return <ProcedurePdf cardiologyData={getData}
    headerPref={headePref}
    footerContentPref={footerContentPref}
    getEmrResourceInfoFromEMR={emrResourceInfoFromEMR}
    getEmrDoctorInfoFromEMR={emrDoctorInfoFromEMR} />;
};

export default cardiologyPdfData;

export const getServerSideProps = async (context: any) => {

  const queryParams = context.query;
  // console.log(queryParams, "queryParams");
  // debugger;
  let getData: any = {};
  let headePref = null;
  let footerContentPref = null;
  let emrResourceInfoFromEMR: any = null;
  let emrDoctorInfoFromEMR: any = null;

  try {
    const getDataPromise = await procedureService.procedureTestByFulfillmentId(context?.query?.reportRefId, context?.query?.authToken);
    getData = getDataPromise;
    // console.log(getData,"getDataPromisegetDataPromisegetDataPromise");
    const getScopes = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES?.PROCEDURE_PRINT_LOGOS,
      context?.query?.authToken,
      context?.query?.facilityId
    );
    headePref = getScopes?.preferenceInfo?.headerLogo ? getScopes?.preferenceInfo?.headerLogo : null;
    footerContentPref = getScopes?.preferenceInfo?.footerLogo ? getScopes?.preferenceInfo?.footerLogo : null;

    let ResourceInfoFromEMRSchema: any = {};
    // console.log(headePref,footerContentPref,"getDataPromisegetDataPromisegetDataPromise");
    let doctor
    if (getData?.prescribedInfo?.doctorId) {
      try {
        emrResourceInfoFromEMR = await iamService.getSignature(getData?.prescribedInfo?.doctorId, context?.query?.authToken).then((objDoc: any) => {
          if (objDoc?.data?.resource) {
            ResourceInfoFromEMRSchema = {
              qualification: objDoc?.data?.resource?.qualification,
              registrationId: objDoc?.data?.resource?.registrationId,
              fullName: objDoc?.data?.resource?.user_metadata?.fullName
            };
          }
          return ResourceInfoFromEMRSchema;
        });
      } catch (error: any) {
      }
    }

    if (getData?.conductingDoctorInfo?.conductedById) {
      let ResourceInfoFromEMRSchema1: any = {};
      try {
        console.log(getData?.conductingDoctorInfo?.conductedById, "emrDoctorInfoFromEMR - 1");
        emrDoctorInfoFromEMR = await iamService.getSignature(getData?.conductingDoctorInfo?.conductedById, context?.query?.authToken).then((objDoc: any) => {
          console.log(objDoc?.data?.resource, "emrDoctorInfoFromEMR - 2");

          if (objDoc?.data?.resource) {
            ResourceInfoFromEMRSchema1 = {
              qualification: objDoc?.data?.resource?.qualification,
              registrationId: objDoc?.data?.resource?.registrationId,
              fullName: objDoc?.data?.resource?.user_metadata?.fullName
            };
          }
          return ResourceInfoFromEMRSchema1;
        });
      } catch (error: any) {
        // console.log(error,"getSignaturegetSignature");
      }
    }
    console.log(emrDoctorInfoFromEMR, "emrDoctorInfoFromEMR");
    return {
      props: {
        getData,
        headePref,
        footerContentPref,
        emrResourceInfoFromEMR,
        emrDoctorInfoFromEMR
      }
    };
  } catch (error: any) {
    console.log("cardiologyDataApi", error?.message);

    // Ensure a return in case of an error
    return {
      props: {
        getData: null,
        headePref: null,
        footerContentPref: null,
        emrResourceInfoFromEMR: null,
        emrDoctorInfoFromEMR: null,
        errorMessage: error?.message || 'Something went wrong'
      }
    };
  }
};

