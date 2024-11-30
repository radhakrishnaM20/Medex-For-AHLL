import { useEffect } from "react";
import { NextRouter, useRouter } from "next/router";

import UserRegistration from "../../components/Registration/UserRegistration";
import { convertRegirstationDataToFormData } from "../../utilities/commons";
import { setRegistrationData } from "../../redux/slices/registrations";
import usersService from "../../services/users.service";
import { useAppDispatch } from "../../redux/hooks";
import { AppDispatch } from "../../redux/store";

const RegistrationDashboard = () => {
  const router: NextRouter = useRouter();
  const dispatch: AppDispatch = useAppDispatch();

  useEffect(() => {
    (async () => {
      if (router.query.prismUHId) {
        let prismUHId: any = router.query.prismUHId;
        let result: any = await usersService.getUserByUHID(prismUHId);
        let formData: any = convertRegirstationDataToFormData(result);
        dispatch(
          setRegistrationData({ form: formData, currentUserData: result })
        );
      }
    })();

    // clean-up function
    return () => {
      dispatch(setRegistrationData({ form: {}, currentUserData: {} }));
    };
  }, [router.query]);

  return <UserRegistration />;
};

export default RegistrationDashboard;
