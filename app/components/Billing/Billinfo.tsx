//@ts-nocheck
import { useEffect, useState } from "react";
import style from "./Billing.module.css";
import AppUserId from "../../services/getAppUserId.service";
import AHLLBilling from "../../services/ahllbilling.service";
import { useRouter } from "next/router";
import { useAppSelector } from "../../redux/hooks";

const Billinfo = ({ patientDetails }: any) => {
  const [userInfo, setUserInfo] = useState();
  const [patientInfo, setPatientInfo] = useState();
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

  const getAppUserId = async (patientDetails: any) => {
    // const getPatientDetailsFromOrderId = await AHLLBilling.getOrdersByOrderId(
    //   objOrderId,
    //   loggedInUser?.decodedTokenInfo?.facility?.facilityId
    // );
    //setPatientInfo(getPatientDetailsFromOrderId?.data?.orders);
    //const getUserData = await AppUserId.getAppUserInfo(patientId);
    //setUserInfo(getUserData?.data?.user);
  };
  // useEffect(() => {
  //   getAppUserId(patientId);
  // }, [patientId]);
  console.log(patientDetails, "patient id in bill");
  //console.log(userInfo, "patient name from orderId");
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
                    <b>
                      {" "}
                      {patientDetails?.fullName
                        ? patientDetails?.fullName
                        : patientDetails?.patientName}
                    </b>
                  </li>
                  <li className={style.container_li}>
                    <p className={style.container_b}> Mobile No. </p>:
                    <b>
                      {" "}
                      {patientDetails?.phone
                        ? patientDetails?.phone
                        : patientDetails?.mobileNo}
                    </b>
                  </li>
                  <li className={style.container_li}>
                    <p className={style.container_b}>Email Id</p>:
                    <b>
                      {" "}
                      {patientDetails?.email
                        ? patientDetails?.email
                        : patientDetails?.emailId}
                    </b>
                  </li>
                  <li className={style.container_li}>
                    <p className={style.container_b}>Address</p>:
                    <b> {patientDetails?.address}</b>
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
                    <b> {patientDetails?.age}</b>
                  </li>

                  <li className={style.container_li}>
                    <p className={style.container_b}> Gender </p>:
                    <b> {patientDetails?.gender} </b>
                  </li>
                  <li className={style.container_li}>
                    <p className={style.container_b}> UHID </p>:
                    <b> {patientDetails?.uhid} </b>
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
