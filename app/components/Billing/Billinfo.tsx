//@ts-nocheck
import { useEffect, useState } from "react";
import style from "./Billing.module.css";
import AppUserId from "../../services/getAppUserId.service";
import AHLLBilling from "../../services/ahllbilling.service";
import { useRouter } from "next/router";
import { useAppSelector } from "../../redux/hooks";

const Billinfo = ({ patientId }: any) => {
  const [userInfo, setUserInfo] = useState();
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const router = useRouter();

  let objOrderId = router.query.orderId;

  console.log(
    loggedInUser?.decodedTokenInfo?.facility?.facilityId,
    objOrderId,
    "logged in user id in billInfo"
  );

  const getAppUserId = async (patientId: any) => {
    const getPatientDetailsFromOrderId = await AHLLBilling.getOrdersByOrderId(
      objOrderId,
      loggedInUser?.decodedTokenInfo?.facility?.facilityId
    );
    console.log(
      getPatientDetailsFromOrderId?.data?.ahllOrder,
      "order id api in billinfo"
    );
    const getUserData = await AppUserId.getAppUserInfo(patientId);

    setUserInfo(getUserData?.data?.user);
  };
  useEffect(() => {
    getAppUserId(patientId);
  }, [patientId]);
  return (
    <>
      <fieldset className="p-3  border text-sm">
        <legend>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 "
            viewBox="0 0 20 20"
            fill="#1C658C"
          >
            <path
              fillRule="evenodd"
              d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
              clipRule="evenodd"
            />
          </svg>
        </legend>

        <div className="p-3">
          <div className="grid grid-cols-12 gap-6">
            <div className="sm:col-span-3 lg:col-span-6">
              <div className="flex items-center">
                <ul className={style.container_ul}>
                  <li className={style.container_li}>
                    <p className={style.container_b}>Name </p>:
                    <b> {userInfo?.appUserInfo?.name}</b>
                  </li>
                  <li className={style.container_li}>
                    <p className={style.container_b}> Mobile No. </p>:
                    <b> {userInfo?.appUserInfo?.mobileNumber}</b>
                  </li>
                  <li className={style.container_li}>
                    <p className={style.container_b}>Email Id</p>:
                    <b> {userInfo?.appUserInfo?.email}</b>
                  </li>
                  <li className={style.container_li}>
                    <p className={style.container_b}>Address</p>:
                    <b>
                      {" "}
                      {userInfo?.appUserInfo?.permanentAddress?.address +
                        "," +
                        userInfo?.appUserInfo?.permanentAddress?.address1 +
                        "," +
                        userInfo?.appUserInfo?.permanentAddress?.pincode +
                        "," +
                        userInfo?.appUserInfo?.permanentAddress?.state +
                        "," +
                        userInfo?.appUserInfo?.permanentAddress?.country}
                    </b>
                  </li>
                  <br />
                </ul>
              </div>
            </div>
            <div className="sm:col-span-3 lg:col-span-6">
              <div className="flex items-center">
                <ul className={style.container_ul}>
                  <li className={style.container_li}>
                    <p className={style.container_b}>Age </p>:
                    <b> {userInfo?.appUserInfo?.age}</b>
                  </li>

                  <li className={style.container_li}>
                    <p className={style.container_b}> Gender </p>:
                    <b> {userInfo?.appUserInfo?.gender} </b>
                  </li>
                  <li className={style.container_li}>
                    <p className={style.container_b}> UHID </p>:
                    <b> {userInfo?.prismUHID} </b>
                  </li>

                  <br />
                </ul>
              </div>
            </div>
          </div>
        </div>
      </fieldset>
    </>
  );
};

export default Billinfo;
