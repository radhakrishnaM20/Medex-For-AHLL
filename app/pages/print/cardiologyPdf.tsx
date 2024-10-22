import CardiologyPdfData from "../../components/Print/CardiologyPdf";
import { PREFERENCE_TYPES } from "../../constants";
import cardiologyService from "../../services/cardiology.service";
import emrService from "../../services/emr.service";
import iamService from "../../services/iam.service";

const cardiologyPdfData = ({ getData,
  headePref,
  footerContentPref,
  emrResourceInfoFromEMR,
  emrDoctorInfoFromEMR }: any) => {
  return <CardiologyPdfData cardiologyData={getData}
    headerPref={headePref}
    footerContentPref={footerContentPref}
    getEmrResourceInfoFromEMR={emrResourceInfoFromEMR}
    getEmrDoctorInfoFromEMR={emrDoctorInfoFromEMR} />;
};

export default cardiologyPdfData;

export const getServerSideProps = async (context: any) => {
  const queryParams = context.query;
  // console.log(queryParams, "queryParams");

  let getData: any = {};
  let headePref = null;
  let footerContentPref = null;
  let emrResourceInfoFromEMR: any = null;
  let emrDoctorInfoFromEMR: any = null;

  try {
    const getDataPromise = await cardiologyService.cardiologyTestByFulfillmentId(context?.query?.reportRefId, context?.query?.authToken);
    getData = getDataPromise;

    const getScopes = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES?.CARDIOLOGY_PRINT_LOGOS,
      context?.query?.authToken,
      context?.query?.facilityId
    );
    headePref = getScopes?.preferenceInfo?.headerLogo ? getScopes?.preferenceInfo?.headerLogo : null;
    footerContentPref = getScopes?.preferenceInfo?.footerLogo ? getScopes?.preferenceInfo?.footerLogo : null;

    let ResourceInfoFromEMRSchema: any = {};
    if (getData?.prescribedInfo?.doctorId) {
      emrResourceInfoFromEMR = await iamService.getSignature(getData?.prescribedInfo?.doctorId,context?.query?.authToken).then((objDoc: any) => {
        if (objDoc?.data?.resource?.length > 0) {
          ResourceInfoFromEMRSchema = {
            qualification: objDoc?.data?.resource?.qualification,
            registrationId: objDoc?.data?.resource?.registrationId,
            fullName: objDoc?.data?.resource?.user_metadata?.fullName
          };
        }
        return ResourceInfoFromEMRSchema;
      });

      // Fallback to getting details from Strapi if not found
      if (!emrResourceInfoFromEMR?.qualification || !emrResourceInfoFromEMR?.registrationId) {
        emrResourceInfoFromEMR = await emrService.getEmrResourceInfo(getData?.prescribedInfo?.doctorId).then((res) => {
          if (res?.data?.data?.length > 0) {
            res?.data?.data?.forEach((item: any) => {
              if (getData?.prescribedInfo?.doctorId === item?.attributes?.providerId) {
                ResourceInfoFromEMRSchema = {
                  qualification: item?.attributes?.qualification,
                  registrationId: item?.attributes?.registrationId,
                  fullName: item?.attributes?.fullName
                };
              }
            });
          }
          return ResourceInfoFromEMRSchema;
        });
      }
    }

    if (getData?.conductingDoctorInfo?.conductedById) {
      let ResourceInfoFromEMRSchema1: any = {};
      emrDoctorInfoFromEMR = await iamService.getSignature(getData?.conductingDoctorInfo?.conductedById,context?.query?.authToken).then((objDoc: any) => {
        if (objDoc?.data?.resource?.length > 0) {
          ResourceInfoFromEMRSchema1 = {
            qualification: objDoc?.data?.resource?.qualification,
            registrationId: objDoc?.data?.resource?.registrationId,
            fullName: objDoc?.data?.resource?.user_metadata?.fullName
          };
        }
        return ResourceInfoFromEMRSchema1;
      });

      if (!emrDoctorInfoFromEMR?.qualification || !emrDoctorInfoFromEMR?.registrationId) {
        emrDoctorInfoFromEMR = await emrService.getEmrResourceInfo(getData?.conductingDoctorInfo?.conductedById).then((res) => {
          if (res?.data?.data?.length > 0) {
            res?.data?.data?.map((item: any) => {
              if (getData?.conductingDoctorInfo?.conductedById === item?.attributes?.providerId) {
                ResourceInfoFromEMRSchema1 = {
                  qualification: item?.attributes?.qualification,
                  registrationId: item?.attributes?.registrationId,
                  fullName: item?.attributes?.fullName
                };
              }
            });
          }
          return ResourceInfoFromEMRSchema1;
        });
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
    };
  } catch (error: any) {
    // console.log("cardiologyDataApi", error?.message);
    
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

