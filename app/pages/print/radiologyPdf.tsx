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
  console.log(queryParams, "queryParams");

  let getData: any = {};
  let headePref = null;
  let footerContentPref = null;
  let emrResourceInfoFromEMR: any = null;
  let emrDoctorInfoFromEMR: any = null;
  try {

    const getDataPromise = await radiologyService.getRadiologyReportByReportIdwithToken(context?.query?.reportRefId, context?.query?.authToken);
    console.log("getData444455", getDataPromise?.data?.data);
    getData = getDataPromise?.data?.data;

    const getScopes = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES?.RADIOLOGY_PRINT_LOGOS,
      context?.query?.authToken, context?.query?.facilityId,
    );
    headePref = getScopes?.preferenceInfo?.headerLogo ? getScopes?.preferenceInfo?.headerLogo : null;
    footerContentPref = getScopes?.preferenceInfo?.footerLogo ? getScopes?.preferenceInfo?.footerLogo : null;

    if (getDataPromise?.data?.data?.prescribedInfo?.doctorId) {
      await emrService.getEmrResourceInfo(getData?.data?.data?.prescribedInfo?.doctorId).then((res) => {
        console.log(res?.data?.data, getData?.data?.data?.prescribedInfo?.doctorId, `ress===>1`)
        if (res?.data?.data?.length > 0) {
          let ResourceInfoFromEMRSchema: any = {};
          res?.data?.data?.map((item: any) => {
            if (getData?.data?.data?.prescribedInfo?.doctorId === item?.attributes?.providerId) {
              ResourceInfoFromEMRSchema = {
                qualification: item?.attributes?.qualification,
                registrationId: item?.attributes?.registrationId,
                fullName: item?.attributes?.fullName
              }
              emrResourceInfoFromEMR = ResourceInfoFromEMRSchema;
            }
          }
          );
        }
      })
    }
    if (getDataPromise?.data?.data?.conductingDoctorInfo?.conductedById) {
      await emrService.getEmrResourceInfo(getDataPromise?.data?.data?.conductingDoctorInfo?.conductedById).then((res) => {
        // console.log(res?.data?.data, `ResourceInfoFromEMRSchema ress===>1111111`)
        if (res?.data?.data?.length > 0) {
          let ResourceInfoFromEMRSchema: any = {};
          res?.data?.data?.map((item: any) => {
            // console.log("rajaraaaaaa", item, getDataPromise?.data?.data?.conductingDoctorInfo?.conductedById)
            if (getDataPromise?.data?.data?.conductingDoctorInfo?.conductedById === item?.attributes?.providerId) {
              ResourceInfoFromEMRSchema = {
                qualification: item?.attributes?.qualification,
                registrationId: item?.attributes?.registrationId,
                fullName: item?.attributes?.fullName
              }
              emrDoctorInfoFromEMR = ResourceInfoFromEMRSchema;
              // console.log("ResourceInfoFromEMRSchema-111111132232424", item, ResourceInfoFromEMRSchema)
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
    console.log("radiologyDataApi", error?.message)
  }
}