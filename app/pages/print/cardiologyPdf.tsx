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

  const queryParams = context.query
  console.log(queryParams, "queryParams");

  let getData: any = {};
  let headePref = null;
  let footerContentPref = null;;
  let emrResourceInfoFromEMR: any = null;
  let emrDoctorInfoFromEMR: any = null;
  try {


    const getDataPromise = await cardiologyService.cardiologyTestByFulfillmentId(context?.query?.reportRefId, context?.query?.authToken);
    getData = getDataPromise;

    // console.log("getData444455", getData);

    const getScopes = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES?.CARDIOLOGY_PRINT_LOGOS,
      context?.query?.authToken, context?.query?.facilityId,
    );
    headePref = getScopes?.preferenceInfo?.headerLogo ? getScopes?.preferenceInfo?.headerLogo : null;
    footerContentPref = getScopes?.preferenceInfo?.footerLogo ? getScopes?.preferenceInfo?.footerLogo : null;

    if (getData?.prescribedInfo?.doctorId) {
      await emrService.getEmrResourceInfo(getData?.prescribedInfo?.doctorId).then((res) => {
        if (res?.data?.data?.length > 0) {
          let ResourceInfoFromEMRSchema = {};
          res?.data?.data?.forEach((item: any) => {
            if (getData?.prescribedInfo?.doctorId === item?.attributes?.providerId) {
              ResourceInfoFromEMRSchema = {
                qualification: item?.attributes?.qualification,
                registrationId: item?.attributes?.registrationId,
                fullName: item?.attributes?.fullName
              };
              emrResourceInfoFromEMR = ResourceInfoFromEMRSchema;
            }
          });
        }
      });
    }
    if (getData?.conductingDoctorInfo?.conductedById) {
      await emrService.getEmrResourceInfo(getData?.conductingDoctorInfo?.conductedById).then((res) => {
        // console.log(res?.data?.data, `ResourceInfoFromEMRSchema ress===>1111111`)
        if (res?.data?.data?.length > 0) {
          let ResourceInfoFromEMRSchema: any = {};
          res?.data?.data?.map((item: any) => {
            // console.log("rajaraaaaaa", item, getData?.conductingDoctorInfo?.conductedById)
            if (getData?.conductingDoctorInfo?.conductedById === item?.attributes?.providerId) {
              // console.log("ResourceInfoFromEMRSchema-111111132232424", ResourceInfoFromEMRSchema)
              ResourceInfoFromEMRSchema = {
                qualification: item?.attributes?.qualification,
                registrationId: item?.attributes?.registrationId,
                fullName: item?.attributes?.fullName
              }
              emrDoctorInfoFromEMR = ResourceInfoFromEMRSchema;
            }
          }
          );
        }
      })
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
    console.log("cardiologyDataApi", error?.message)
  }
}
