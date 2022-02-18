import style from "./Billing.module.css";
const Billinfo = () => {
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
              <p className={style.container_b}>Visit No. </p>:{" "}
              <b> CKONOPV475337 (FOLLOWUP) </b>
            </li>
            <li className={style.container_li}>
              <p className={style.container_b}> Reg Date </p>:{" "}
              <b> 1-03-2022 </b>
            </li>
            <li className={style.container_li}>
              <p className={style.container_b}>Rate Plan</p>:{" "}
              <b> Kondapur_20052020 </b>
            </li>
            <li className={style.container_li}>
              <p className={style.container_b}>Employee ID</p>:{" "}
              <b> AHe12345 </b>
            </li>
            <li className={style.container_li}>
              <p className={style.container_b}>Home Col...</p>: <b>NO</b>
            </li>
          </ul>

          <ul className={style.container_ul}>
            <li className={style.container_li}>
              <p className={style.container_b}>Dept. </p>:{" "}
              <b> GENERAL PHYSICIAN </b>
            </li>
            <li className={style.container_li}>
              <p className={style.container_b}> Referred By </p>: <b> SELF </b>
            </li>
            <li className={style.container_li}>
              <p className={style.container_b}>TPA/Sponsor</p>:{" "}
              <b>GRANULES INDIA LIMITED </b>
            </li>
            <li className={style.container_li}>
              <p className={style.container_b}>Plan Type</p>: <b> CASH </b>
            </li>
            <br />
          </ul>

          <ul className={style.container_ul}>
            <li className={style.container_li}>
              <p className={style.container_b}>Doctor </p>:{" "}
              <b> DR. DEVI PRASAD</b>
            </li>
            <br />

            <li className={style.container_li}>
              <p className={style.container_b}> Insuarance Co </p>:{" "}
              <b> CORPORATE COMPANY </b>
            </li>
            <li className={style.container_li}>
              <p className={style.container_b}>Plan Name</p>:{" "}
              <b>GRANULES INDIA BONTHOPALLY UNIT </b>
            </li>

            <br />
          </ul>

          {/* <div className="p-4  ">
            <label className="ml-7">Visit No. : </label>
            <b>CKONOPV475337 (FOLLOWUP)</b>
            <p className="ml-6">
              Reg Date : <b>1-03-2022</b>
            </p>
            <p className="ml-6">
              Rate Plan : <b>Kondapur_20052020</b>
            </p>
            <p className="ml-1">
              Employee ID : <b>AHe12345</b>
            </p>
            <p className="ml-3">
              Home Col... : <b>NO</b>
            </p>
          </div>


          <div className="p-4 ">
            <p className="ml-12">
              Dept : <b>GENERAL PHYSICIAN</b>
            </p>
            <p className="ml-2">
              Referred By : <b>SELF</b>
            </p>
            <p>
              TPA/Sponsor : <b>GRANULES INDIA LIMITED</b>
            </p>
            <p className="ml-5">
              Plan Type : <b>CASH</b>
            </p>
          </div>


          <div className="p-4">
            <p className="ml-11">
              Doctor : <b>DR.DEVI PRASAD</b>
            </p>
            <br />
            <p className="ml-0">
              Insuarance Co : <b className="text-right ">CORPORATE COMPANY</b>
            </p>
            <p className="ml-5">
              Plan Name : <b>GRANULES INDIA BONTHOPALLY UNIT</b>
            </p>
          </div> */}
        </div>
      </fieldset>
    </>
  );
};

export default Billinfo;
