// @ts-nocheck
import React from 'react'
import DepositServicePrint from '../../components/Print/DepositServicePrint'
import depositservice from '../../services/deposit.service'
import iamService from '../../services/iam.service'
import { PREFERENCE_TYPES } from '../../constants'

const depositServicePrint = ({ objCustomerInfo, objConvertedOrderInfo, objTableItemData, objInclusionsPresent, headerPref, footerPref }: any) => {
  return (
    <div>
      <DepositServicePrint customerInfo={objCustomerInfo} convertedOrderInfo={objConvertedOrderInfo} tableItemData={objTableItemData} inclusionsPresent={objInclusionsPresent} headerPref={headerPref} footerPref={footerPref} />
    </div>
  )
}

export default depositServicePrint

export const getServerSideProps = async (context: any) => {

  // const queryParams = context.query

  let objCustomerInfo = null;
  let objConvertedOrderInfo = null;
  let objTableItemData = null;
  let objInclusionsPresent = null;
  let headerPref = null;
  let footerPref = null;
  let objFacilityId = null;

  await depositservice.getDepositsByDepositId(context.query?.depositId,context.query?.authToken).then(async (res) => {

    objCustomerInfo = res?.data?.depositData;
    objConvertedOrderInfo = res?.data?.depositData?.convertedInfo?.map((item: any) => (item));
    objTableItemData = res?.data?.depositData?.skus;
    objInclusionsPresent = res?.data?.depositData?.skus?.[0]?.inclusions;
    objFacilityId = res?.data?.depositData?.facilityInfo?.facilityId;
  });


  const getScopes = await iamService.getPreferenceByPreferenceType(
    PREFERENCE_TYPES.PRINT_LOGOS,
    context.query?.authToken, objFacilityId ? objFacilityId : context.query?.facilityId
  );
  headerPref = getScopes?.preferenceInfo?.headerLogo;
  footerPref = getScopes?.preferenceInfo?.footerLogo;

  return {
    props: {
      objCustomerInfo,
      objConvertedOrderInfo,
      objTableItemData,
      objInclusionsPresent,
      headerPref,
      footerPref
    }
  }
}