import { useEffect, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import { message } from "antd";

import RegistrationForm from "../../components/Registration/Registration/RegistrationForm";
import usersService from "../../services/users.service";
import { setPatientInfo } from "../../redux/slices/customer";
import { AppDispatch } from "../../redux/store";
import { useAppDispatch } from "../../redux/hooks";


const RegistrationPage = () => {
  const router: NextRouter = useRouter();
  // state variables
  const dispatch: AppDispatch = useAppDispatch();
  // component variables
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (router.query) {
      let customerId: any = router?.query?.prismUHId || "";
      getCustomerInfo(customerId);
    }
  }, [router.query]);

  useEffect(() => {
    // cleanup
    return () => {
      dispatch(setPatientInfo({}));
    }
  }, []);

  async function getCustomerInfo(customerId: any) {
    try {
      setLoading(true);
      const result: any = await usersService.getUserByUHID(customerId);
      dispatch(setPatientInfo(result || {}));
    } catch (error: any) {
      console.error(error);
      message.error(`Error while getting patient details.`, 2);
    } finally {
      setLoading(false);
    }
  };


  return <RegistrationForm loading={loading} setLoading={setLoading} userPhoneNumber={router?.query?.userPhoneNumber} patientUHID={router?.query?.prismUHId} editMode={router?.query?.editStatus} router={router} />;
};

export default RegistrationPage;
