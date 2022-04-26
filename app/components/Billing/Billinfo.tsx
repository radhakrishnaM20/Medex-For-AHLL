import { useEffect, useState } from "react";
import style from "./Billing.module.css";
import AppUserId from "../../services/getAppUserId.service";
interface Props {
  ApiData?: Array<string>;
}
const Billinfo = ({ ApiData, patientDetails, visitId }: any) => {
  const [userInfo, setUserInfo] = useState();
  // const [apiPatientDetails, setApiPatientDetials] = useState(patientDetails);

  // console.log(visitId, "VisitID in Billi Info");
  // console.log(patientDetails, "patientDetails in Billi Info");
  // console.log(ApiData, "ApiData in Billi Info");

  // const mappingVisitId=()=>{
  //   visitId.map((res:any)=>{
  //     return
  //     console.log(res?.patientDetails,"in function")
  //   })
  // }
  // visitId?.[0].map((res:any)=>{

  //       console.log(res,"in function")
  //     })

  const getAppUserId = async () => {
    const getUserData = await AppUserId.getAppUserInfo(ApiData?.patientId);
    setUserInfo(getUserData?.data?.user?.appUserInfo);
  };
  useEffect(() => {
    // mappingVisitId();
    getAppUserId();
  }, [ApiData]);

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
                      {patientDetails
                        ? userInfo?.name
                        : visitId?.[0].patientDetails?.[0].patientName}
                    </b>
                  </li>
                  <li className={style.container_li}>
                    <p className={style.container_b}> Mobile No. </p>:
                    <b>
                      {" "}
                      {patientDetails
                        ? userInfo?.mobileNumber
                        : visitId?.[0].patientDetails?.[0].mobileNo}
                    </b>
                  </li>
                  <li className={style.container_li}>
                    <p className={style.container_b}>Email Id</p>:
                    <b>
                      {" "}
                      {patientDetails
                        ? userInfo?.email
                        : visitId?.[0].patientDetails?.[0].emailId}
                    </b>
                  </li>
                  <li className={style.container_li}>
                    <p className={style.container_b}>Address</p>:
                    <b>
                      {" "}
                      {patientDetails
                        ? userInfo?.permanentAddress?.address +
                          "," +
                          userInfo?.permanentAddress?.address1 +
                          "," +
                          userInfo?.permanentAddress?.pincode +
                          "," +
                          userInfo?.permanentAddress?.state +
                          "," +
                          userInfo?.permanentAddress?.country
                        : visitId?.[0].patientDetails?.[0].address}{" "}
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
                    <b> {userInfo?.age}</b>
                  </li>

                  <li className={style.container_li}>
                    <p className={style.container_b}> Gender </p>:
                    <b> {userInfo?.gender} </b>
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
