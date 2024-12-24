import RadiologyPdfData from "../../components/Print/RadiologyPdf"
import { PREFERENCE_TYPES } from "../../constants";
import emrService from "../../services/emr.service";
import iamService from "../../services/iam.service";
import radiologyService from "../../services/radiology.service";

const radiologyPdfData = ({ getData,
  headePref,
  footerContentPref,
  emrResourceInfoFromEMR,
  emrDoctorInfoFromEMR }: any) => {
  return <RadiologyPdfData radiologyData={getData}
    headerPref={headePref}
    footerContentPref={footerContentPref}
    getEmrResourceInfoFromEMR={emrResourceInfoFromEMR}
    getEmrDoctorInfoFromEMR={emrDoctorInfoFromEMR} />;
};

export default radiologyPdfData;

export const getServerSideProps = async (context: any) => {

  const queryParams = context.query
  // console.log(queryParams, "queryParams");

  let getData: any = {};
  let headePref = null;
  let footerContentPref = null;
  let emrResourceInfoFromEMR: any = null;
  let emrDoctorInfoFromEMR: any = null;
  try {

    const getDataPromise = await radiologyService.getRadiologyReportByReportIdwithToken(context?.query?.reportRefId, context?.query?.authToken);
    // console.log("getData444455", getDataPromise?.data?.data);
    getData = getDataPromise?.data?.data;

    const getScopes = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES?.RADIOLOGY_PRINT_LOGOS,
      context?.query?.authToken, context?.query?.facilityId,
    );
    headePref = getScopes?.preferenceInfo?.headerLogo ? getScopes?.preferenceInfo?.headerLogo : null;
    footerContentPref = getScopes?.preferenceInfo?.footerLogo ? getScopes?.preferenceInfo?.footerLogo : null;

    let ResourceInfoFromEMRSchema: any = {};
    let ResourceInfoFromEMRSchema1: any = {};
    if (getDataPromise?.data?.data?.prescribedInfo?.doctorId) {
      try {
        emrResourceInfoFromEMR = await iamService.getSignature(getDataPromise?.data?.data?.prescribedInfo?.doctorId, context?.query?.authToken).then((objDoc: any) => {
          if (objDoc?.data?.resource?.length > 0) {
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
    if (getDataPromise?.data?.data?.conductingDoctorInfo?.conductedById) {
      try {
        emrDoctorInfoFromEMR = await iamService.getSignature(getDataPromise?.data?.data?.conductingDoctorInfo?.conductedById, context?.query?.authToken).then((objDoc: any) => {
          if (objDoc?.data?.resource?.length > 0) {
            ResourceInfoFromEMRSchema1 = {
              qualification: objDoc?.data?.resource?.qualification,
              registrationId: objDoc?.data?.resource?.registrationId,
              fullName: objDoc?.data?.resource?.user_metadata?.fullName
            };
          }
          return ResourceInfoFromEMRSchema1;
        });
      } catch (error: any) {

      }
    }
    return {
      props: {
        getData,
        headePref,
        footerContentPref,
        emrResourceInfoFromEMR,
        emrDoctorInfoFromEMR
      }
    }
  } catch (error: any) {
    // console.log("radiologyDataApi", error?.message)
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
}