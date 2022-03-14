import style from "./Billing.module.css";
interface Props {
  ApiData?: Array<string>;
}
const Billinfo = ({ ApiData }: any) => {
  console.log(ApiData?.patientDetails?.address, "api data in billinfo");
  console.log(" getting Data Editbill" + ApiData);
  console.log(ApiData?.orderDate, "order date in billinfo");
  console.log(ApiData, "api data in billinfp");

  return (
    <>
      <fieldset className="p-3  border text-sm sm:flex ">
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
        <div className=" text-gray-700 sm:flex">
          <ul className={style.container_ul}>
            <li className={style.container_li}>
              <p className={style.container_b}>Name </p>:
              <b> {ApiData?.patientDetails?.patientName} </b>
            </li>
            <li className={style.container_li}>
              <p className={style.container_b}> Mobile No. </p>:
              <b> {ApiData?.patientDetails?.mobileNo} </b>
            </li>
            <li className={style.container_li}>
              <p className={style.container_b}>Email Id</p>:
              <b> {ApiData?.patientDetails?.emailId}</b>
            </li>
            <li className={style.container_li}>
              <p className={style.container_b}>Address</p>:
              <b> {ApiData?.patientDetails?.address} </b>
            </li>
            <br />
          </ul>

          <ul className={style.container_ul}>
            <li className={style.container_li}>
              <p className={style.container_b}>Visit No. </p>:
              <b> CKONOPV475337 (FOLLOWUP) </b>
            </li>
            <li className={style.container_li}>
              <p className={style.container_b}> Reg Date </p>:
              <b> {ApiData?.orderDate} </b>
            </li>
            <li className={style.container_li}>
              <p className={style.container_b}>Doctor </p>:
              <b> DR. DEVI PRASAD</b>
            </li>
            {/* <li className={style.container_li}>
              <p className={style.container_b}>Rate Plan</p>:
              <b> Kondapur_20052020 </b>
            </li> */}
            {/* <li className={style.container_li}>
              <p className={style.container_b}>Employee ID</p>:<b> AHe12345 </b>
            </li> */}
            {/* <li className={style.container_li}>
              <p className={style.container_b}>Home Col...</p>: <b>NO</b>
            </li> */}
          </ul>

          {/* <ul className={style.container_ul}>
            <li className={style.container_li}>
              <p className={style.container_b}>Doctor </p>:
              <b> DR. DEVI PRASAD</b>
            </li>
            <br />

            <li className={style.container_li}>
              <p className={style.container_b}> Insuarance Co </p>:
              <b> CORPORATE COMPANY </b>
            </li>
            <li className={style.container_li}>
              <p className={style.container_b}>Plan Name</p>:
              <b>GRANULES INDIA BONTHOPALLY UNIT </b>
            </li>

            <br />
          </ul> */}
        </div>
      </fieldset>
    </>
  );
};

export default Billinfo;
