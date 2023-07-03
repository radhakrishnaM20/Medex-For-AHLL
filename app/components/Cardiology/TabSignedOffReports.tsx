//@ts-nocheck

import Pagination from "../Billing/Pagination";
import React, { useEffect, useState } from "react";
import { paginateIndex } from "../Billing/ReUsableFunctions";
import Loader from "../Billing/Loader";
import Fuse from "fuse.js";
import router from "next/router";
import radiologyService from "../../services/radiology.service";
import { useAppSelector } from "../../redux/hooks";
import { PREFERENCE_TYPES } from "../../constants";
import {
  ahllServiceTypes,
  MedexDiagnosisStatus,
  medexDiagnosisStatusDisplayName,
  MedexDiagnosisStatusDisplayName,
} from "../../models/MedexOrder";
import { toast } from "react-toastify";
import "antd/dist/antd.css";
import { DatePicker, Button } from "antd";
import moment from "moment";
import { dobInEpochToAge } from "../../utilities/commons";
import { dateNew } from "../Billing/ReUsableFunctions";
import * as Handlebars from "handlebars";



function TabSignedOffReports() {
  const DEFAULT_DATE_RANGE: any = [
    moment().subtract(1, "d").startOf("day"),
    moment().endOf("day"),
  ];
  const { RangePicker } = DatePicker;
const [logo, setLogo] = useState("");

  const [dateFilters, setDateFilters] = useState<any>({
    from: DEFAULT_DATE_RANGE[0].unix(),
    to: DEFAULT_DATE_RANGE[1].unix(),
  });
  const [openCalendar, setOpenCalendar] = useState<boolean>(false);
  const [selectedDateRanges, setSelectedDateRanges] =
    useState<any>(DEFAULT_DATE_RANGE);

  const onDateChange = (dates: any, dateStrings: any) => {
    console.log({ dates });
    setSelectedDateRanges(dates);
    if (!dates) {
      setOpenCalendar(false);
      setDateFilters({});
    }
  };
  const onDaterangeCancel = () => {
    setOpenCalendar(false);
    // setting api last used date ranges in calendar UI accordingly
    if (!dateFilters.from || !dateFilters.to) {
      setSelectedDateRanges(null);
    } else {
      setSelectedDateRanges([
        moment(dateFilters.from * 1000),
        moment(dateFilters.to * 1000),
      ]);
    }
  };
  const addDateFilter = () => {
    const dates = selectedDateRanges;
    if (dates && dates.length === 2) {
      // console.log({from : dates[0].startOf("day"), to: dates[1].endOf("day")})
      const dateFilters = {
        from: dates[0].startOf("day").unix(),
        to: dates[1].endOf("day").unix(),
      };
      setDateFilters(dateFilters);
      console.log(dateFilters, "dateFilters");
    } else {
      console.log("Daterange filter removed");
      setDateFilters({});
    }
    setOpenCalendar(false);
  };

  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [postPerPage, setPostPerPage] = useState<number>(10);
  const [disablePrevious, setDisablePrevious] = useState(false);
  const [disableNext, setDisableNext] = useState(false);
  const [radiologyData, setRadiologyData] = useState([]);
  const [radiologyDataByFilter, setRadiologyDataByFilter] = useState([]);
  const [totalOrderscount, setTotalOrderCount] = useState(0);
  const [patientName, setPatientName] = useState("");
  const [labNumber, setLabNumber] = useState("");
  const [selectedItem, setSelectedItem] = useState<any>([]);

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const currentPost = paginateIndex(currentPage, postPerPage, radiologyData);
  const paginate = (pageNumber: number) => {
    setCurrentPage(pageNumber),
      setDisablePrevious(false),
      setDisableNext(false),
      pageNumber * postPerPage >= totalOrderscount
        ? setDisableNext(true)
        : setDisableNext(false),
      pageNumber <= 1 ? setDisablePrevious(true) : setDisablePrevious(false);
  };

  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences]);


  const getAhllAppScopes = async () => {
    console.log(userPreferences, "userPreferences in card");

    if (userPreferences?.length > 0) {
      let Logo = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.PRINT_LOGOS
      );
      setLogo(Logo);
    }
  };

  let indexOfLastPost = currentPage * postPerPage;
  let indexOfFirstPost = indexOfLastPost - postPerPage;
  let currentPostInPage = radiologyDataByFilter?.slice(
    indexOfFirstPost,
    indexOfLastPost
  );

  const mapOrderDate = (orderDate: any) => {
    let ts: any = orderDate;

    let ts_ms = ts * 1000;

    let date_ob = new Date(ts_ms);

    let year = date_ob.getFullYear();

    let month = ("0" + (date_ob.getMonth() + 1)).slice(-2);

    let date = ("0" + date_ob.getDate()).slice(-2);

    let dateg = year + "-" + month + "-" + date;
    return dateg;
  };

  const filterOrderByName = (e: any, searchKey: string) => {
    if (searchKey == "mrNumber") {
      setLabNumber(e.target.value);
    } else {
      setPatientName(e.target.value);
    }

    if (e.target.value.length > 0) {
      console.log(radiologyData, "radiooooooo");
      const usingFuse = new Fuse(radiologyData, {
        useExtendedSearch: true,
        keys: [
          "customerInfo.fullName",
          "customerInfo.appUserDisplayId",
          "customerInfo.phone",
          "orderInfo.orderDisplayId",
          "orderInfo.orderId",
          "status",
          "testName",
          "customerInfo.appUserInfo.firstName",
          "customerInfo.appUserInfo.lastName",
          "customerInfo.appUserInfo.middleName",
        ],
      });

      let result = usingFuse
        .search(`^${e.target.value}`)
        .map((search) => search.item);

      setRadiologyDataByFilter([...result]);
    } else {
      setRadiologyDataByFilter(radiologyData);
    }
    paginate(1);
  };

  const checkOne = (e: any, item: any) => {
    if (e.target.checked == true) {
      setSelectedItem(item);
    } else {
      setSelectedItem([]);
    }
  };

  console.log(selectedItem, "checkedd");

  const patientArrivedUpdate = async () => {
    console.log("hello");
    let body: any = {};

    body = {
      diagnosisId: selectedItem?.diagnosisId,
      facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      status: "Patient Arrived",
      // subStatus: "user not available",
    };

    console.log(body, "bodyyy");
    const updateStatus = await radiologyService
      .updateDiagnosisItems(body)
      .then((response: any) => {
        console.log("next response", response);
        toast.success(response?.data?.message);
        setSelectedItem([]);
        getDiagnosisItems();
      })
      .catch((err) => {
        const message = `Error Updating fulfillment status`;
        console.log(message, err);
        toast.error(message);
      });

    console.log(updateStatus, `postDatapostData`);

    console.log(body, "body of api");
  };

  const clearFilter = () => {
    setPatientName("");
    setLabNumber("");
    setRadiologyDataByFilter(radiologyData);
    setSelectedDateRanges(DEFAULT_DATE_RANGE);
  };

  useEffect(() => {
    getDiagnosisItems();
  }, [loggedInUser, dateFilters]);

  const getDiagnosisItems = async () => {
    let filters: any = {};
    filters["facilityId"] =
      loggedInUser?.decodedTokenInfo?.facility?.facilityId;
    filters["serviceType"] = ahllServiceTypes.AHLL_CARDIOLOGY_CONSULTATION;
    filters["status"] = MedexDiagnosisStatus.COMPLETED;
    if (dateFilters.from) {
      Object.assign(filters, dateFilters);
    }
    console.log(filters, "getCollection");

    const getCollection = await radiologyService.getDiagnosisItems(filters);
    setRadiologyDataByFilter(getCollection?.data?.diadnosisItems);
    setRadiologyData(getCollection?.data?.diadnosisItems);
  };
  {
    console.log(
      loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      "facilityId1111"
    );
  }

  {
    console.log(currentPostInPage, "currentPostInPage11");
  }

  const routeToCardiology = (diagnosisId: any) => {
    router.query.diagnosisId = diagnosisId;
    router.push(`./reports?diagnosisId=${diagnosisId}`);
  };


  const Print = async (item:any) => {
    // printArray();
    let header = `<!DOCTYPE html>
    <html>
    <head>
    <style>
    .grid-container {
      display: grid;
      row-gap: 2px;
      grid-template-columns: auto auto auto auto;
      padding: 2px;
    }

    .p1 {
      font-family: "Times New Roman", Times, serif;
    }
    
    
    .grid-item {
      padding: 2px;
      text-align: left;
    }
    .center {
      text-align: center;
    }
    </style>
    </head>
    <body>
    <img  src="{{headerLogo}}" alt="Left Logo" width=100%/>
    <div class="grid-container ; p1">
      <div class="grid-item">Patient Name</div>
      <div class="grid-item">:{{patientName}}</div>
      <div class="grid-item">Age</div>  
      <div class="grid-item">:{{age}}</div>
      <div class="grid-item">UHID</div>
      <div class="grid-item">:{{uhid}}</div>  
      <div class="grid-item">OP Visit No.</div>
      <div class="grid-item">: {{visitId}}</div>
      <div class="grid-item">Reported On</div>
      <div class="grid-item">:{{reportedOn}}</div>
       <div class="grid-item">Printed On</div>
      <div class="grid-item">: {{printedOn}}</div>
      <div class="grid-item">Adm/Consult Doctor</div>
      <div class="grid-item">:{{consultDoctor}}</div>
      <div class="grid-item">Ref Doctor</div>
      <div class="grid-item">:{{refDoctor}}</div>
    </div>
    
    <div class="center">
<h2>Report</h2>
   

    <hr>
    ${
      radiologyData?.serviceType == "AHLL_CARDIOLOGY_CONSULTATION"
        ? `<h3>DEPARTMENT OF CARDIOLOGY</h3>`
        : `<h3>DEPARTMENT OF RADIOLOGY</h3>`
    }

    <hr>
    <h4>{{testName}}</h4>
    </div>
    
    
    </body>
    </html>
    `;

    let footer = `<!DOCTYPE html>
    <html>
    <style>
        .grid-container {
          display: grid;
          row-gap: 2px;
          grid-template-columns: auto auto auto auto;
          padding: 2px;
        }
    
        .p1 {
          font-family: "Times New Roman", Times, serif;
        }
        
        
        .grid-item {
          padding: 2px;
          text-align: left;
        }
        .center {
          text-align: center;
        }
        .left{
        text-align: left
        }
        .right{
        text-align: right;
        font-weight: 900;
        }
        </style>
    <body class="p1">
    <footer>
    <div class="grid-container ; p1"> 
    <p class="left">Printed On: {{printedOn}} </p>
    <p class="center"> ---End Of The Report--- </p>
    </div>
    <div class="p1">  <p class="right">{{consultDoctor}} </p></div>
    </footer>
    <div>
    <img  src="{{footerLogo}}" alt="Left Logo" width=100%/>
    </div>
    </body>
    </html>
    `;
    let body = `
    <html>
    <style>
    #background{
      padding-top:10%;
     position:fixed;
     z-index:0;
     color: #0d745e;
    font-size: 100px;
    font-weight: 400px;
    display: grid;
    justify-content: center;
    align-content: center;
    opacity: 0.2;
  }
  
  // #content{
  //    position:absolute;
  //    z-index:1;
  // }
  
  #bg-text
  {
     color:lightgrey;
     font-size:100px;
     transform:rotate(300deg);
     -webkit-transform:rotate(300deg);
  }


    .p1 {
      font-family: "Times New Roman", Times, serif;
    }
    </style>
    <body> 
    
    <div class="p1">
    ${item?.templateInfo?.templateContent}
  
    </div>
    </body>
    </html>
    `;
    
    let html = `<!DOCTYPE html>
    <html>
       <head>
          <title>Your Page Title</title>
          <style>
             body {
             margin: 0;
             }
             .page-header,
             .page-header-space {
             height: 200px;
             }
             .page-footer,
             .page-footer-space {
             height: 100px;
             }
             .page-footer {
             position: fixed;
             bottom: 0;
             width: 100%;
             border-top: 1px solid black;
             }
             .page-header {
             position: fixed;
             top: 0mm;
             width: 100%;
             border-bottom: 1px solid black;
             }
             .page {
             page-break-after: always;
             }
             @media print {
             thead {
             display: table-header-group;
             }
             tfoot {
             display: table-footer-group;
             }
             button {
             display: none;
             }
             body {
             margin: 0;
             }
             }
             .footer, .footer-space {
             height: 200px;
             }
             .header, .header-space{
             height: 50px;
             }
             .header {
             position: fixed;
             top: 0;
             }
             .footer {
             position: fixed;
             bottom: 0;
             }
             .grid-container {
             display: grid;
             row-gap: 5px;
             grid-template-columns: auto auto auto auto;
             padding: 2px;
             }
             .p1 {
             font-family: "Times New Roman", Times, serif;
             }
             .grid-item {
             padding: 5px;
             text-align: left;
             }
             .center {
             text-align: center;
             }
             .left{
             text-align: left
             }
             .right{
             text-align: right;
             font-weight: 900;
             }
             #background{
           
             position:fixed;
             z-index:0;
             color: #0d745e;
             font-size: 100px;
             font-weight: 400px;
             display: grid;
             justify-content: center;
             align-content: center;
             opacity: 0.2;
             }
             #bg-text
             {
             color:lightgrey;
             font-size:100px;
             transform:rotate(300deg);
             -webkit-transform:rotate(300deg);
             }
          </style>
       </head>
       <body>
          <table>
             <thead>
                <tr>
                   <td>
                      <div class="header-space">&nbsp;</div>
                   </td>
                </tr>
             </thead>
             <tbody>
                <tr>
                   <td>
                      <div class="content">
                         <div>
                            <div class="grid-container ; p1">
                               <div class="grid-item">Patient Name</div>
                               <div class="grid-item">:${radiologyData?.customerInfo?.fullName}</div>
                               <div class="grid-item">Age</div>
                               <div class="grid-item">:${dobInEpochToAge(dateNew(radiologyData?.customerInfo?.dobInEpoch))}</div>
                               <div class="grid-item">UHID</div>
                               <div class="grid-item">:${radiologyData?.customerInfo?.appUserDisplayId}</div>
                               <div class="grid-item">OP Visit No.</div>
                               <div class="grid-item">: ${radiologyData?.orderInfo?.orderDisplayId}</div>
                               <div class="grid-item">Reported On</div>
                               <div class="grid-item">:${"-"}</div>
                               <div class="grid-item">Printed On</div>
                               <div class="grid-item">: ${moment(data?.printedOn).toLocaleString().replace(" GMT+0530", "")}</div>
                               <div class="grid-item">Adm/Consult Doctor</div>
                               <div class="grid-item">:${radiologyData?.conductedInfo?.conductedByName}</div>
                               <div class="grid-item">Ref Doctor</div>
                               <div class="grid-item">:${"-"}</div>
                            </div>
                            <div class="p1,center">
                ${radiologyData?.status !== "Completed" ? `
                <h2>Report</h2>
                ` : ""}
                <hr />
                ${radiologyData?.serviceType == "AHLL_CARDIOLOGY_CONSULTATION" ? `
                <h3>DEPARTMENT OF CARDIOLOGY</h3>
                ` : `
                <h3>DEPARTMENT OF RADIOLOGY</h3>
                `}
                <hr />
                <h4>${radiologyData?.testName}</h4>
            </div>

                            <div>
                               <div>
                                  <div id="background">
                                     ${
                                     radiologyData?.status !== "Completed"
                                     ? `
                                     <p id="bg-text">Provisional Report</p>
                                     `
                                     : ""
                                     }
                                     <br>
                                  </div>
                                  ${
                                  lastObjAddendum?.revertType
                                  ? `   
                                  <hr>
                                  ${lastObjAddendum?.templateInfo?.templateContent}   
                                  <hr>
                                  `
                                  : ``
                                  }
                                  ${
                                  lastObjAddendum?.revertType
                                  ? `
                                  <h3>Addendum Done By: {{revertedBy}}</h3>
                                  <h3>Addendum Done At: {{revertedAt}}</h3>
                                  <hr>
                                  `
                                  : ``
                                  }
                                  <br>
                                  <div class="p1">
                                     <h3>NEW REPORT:</h3>
                                     <br>
                                     ${apiBody?.templateInfo?.templateContent}
                                  </div>
                                  <div class="grid-container ; p1"> 
    <p class="left">Printed On: ${moment(data?.printedOn).toLocaleString().replace(" GMT+0530", "")} </p>
    <p class="center"> ---End Of The Report--- </p>
    </div>
    <div class="p1">  <p class="right"> ${radiologyData?.conductedInfo?.conductedByName}</p></div>
                               </div>
                            </div>
                         </div>
                      </div>
                   </td>
                </tr>
             </tbody>
             <tfoot>
                <tr>
                   <td>
                      <div class="footer-space">&nbsp;</div>
                   </td>
                </tr>
             </tfoot>
          </table>
          <div class="header">
             <img class="" src="${logo?.preferenceInfo?.headerLogo}" alt="Header Logo" width="100%"/>
          </div>
          <div class="footer">
             <img class="page-footer" src="${logo?.preferenceInfo?.footerLogo}" alt="Footer Logo" width="100%"/>
          </div>
          </div>
       </body>
    </html>`;


    console.log("apireportsdata",  item);
    let data: any = {
      patientName: item?.customerInfo?.fullName,
      age: dobInEpochToAge(dateNew(item?.customerInfo?.dobInEpoch)),
      uhid: item?.customerInfo?.appUserDisplayId,
      visitId: item?.orderInfo?.orderDisplayId,
      reportedOn: "",
      printedOn: moment(new Date()).unix(),
      consultDoctor: item?.conductedInfo?.conductedByName
        ? item?.conductedInfo?.conductedByName
        : "--",
      refDoctor: "",
      testName: item?.testName,
      headerLogo: logo?.preferenceInfo?.headerLogo,
      footerLogo: logo?.preferenceInfo?.footerLogo,
    };
    item?.changelog?.filter((res) => {
      data.reportedOn = `${dateNew(res?.updatedAt)} ${moment(
        new Date(res?.updatedAt * 1000)
      )
        .utc(true)
        .format("hh:mm:ss A")} `;
    });
    data.printedOn = `${dateNew(data?.printedOn)} ${moment(
      new Date(data?.printedOn * 1000)
    )
      .utc(true)
      .format("hh:mm:ss A")}`;

    console.log(data, "fefeeeeee");

    // var reportHeader = Handlebars.compile(header);
    // var reportFooter = Handlebars.compile(footer);

    // var finalHeader = reportHeader(data);
    // var finalFooter = reportFooter(data);

    let finalTemplate = html;

    //saving the template details in blob
    // const uploadReport = await blobService.uploadDocStringToBlob(finalTemplate);
    // console.log(finalTemplate, "finalTemplateREPORTS");
    // // console.log('uploadReport', uploadReport)
    // const result = JSON.parse(JSON.stringify(uploadReport));
    // setBlobUrl(result.data.data.blobUrl);
    // console.log(result.data.data.blobUrl, "result.data.data.blobUrl");
    // setConsentFormBloburl(result.data.data.blobUrl);
    // let reportsBlobUrl: any;
    // reportsBlobUrl = result.data.data.blobUrl;

    // console.log(reportsBlobUrl, "report template11111");

    // const printContents = document.getElementById("report").innerHTML;
    // alert(JSON.stringify(printContents));
    // console.log(printContents, "printContents");
    // const originalContents = document.body.innerHTML;
    // document.body.innerHTML = originalContents;

    document.body.innerHTML = finalTemplate;

    body = {
      diagnosisId: item?.diagnosisId,
      facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      status: "Completed",

      
      verifiedInfo: {
        verifiedBy: loggedInUser?.email,
        verifiedId: loggedInUser?.resourceId,
        verifiedAt: moment().unix(),
      },
      templateInfo: item?.templateInfo,
      conductedInfo: item?.conductedInfo,
      revertLog: item?.revertLog,
      handedOver: true
    };

    console.log(body, "bodyyy");
    const updateStatus = await radiologyService.updateDiagnosisItems(body);
    console.log(updateStatus, `postDatapostData`);

    console.log(body, "body of api");
  
 
    const iframe = document.createElement("iframe");
    iframe.style.display = "none";

    document.body.appendChild(iframe);

    const iframeDocument =
      iframe.contentDocument || iframe.contentWindow.document;
    iframeDocument.open();
    iframeDocument.write(finalTemplate);
    iframeDocument.close();

    // Wait for the iframe's content to load
    iframe.addEventListener("load", () => {
      iframe.contentWindow.addEventListener("afterprint", () => {
        console.log("reloading....");
        location.reload();
      });
      console.log("opening print");
      iframe.contentWindow.print();

    });

    iframe.addEventListener("error", () => {
      document.body.removeChild(iframe);
      console.error("Failed to load the print template.");
      console.log("Failed to load the print template. Please try again.");
    });

    

  };

  return (
    <div>
      <div className="p-4 pt-8 bg-surface ">
        <h1 className="py-4 pb-4 pt-0 text-xl bg-surface">
          Cardiology Dashboard
        </h1>
        <div className="flex">
          <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Filter By Date
            </label>
            <RangePicker
              className="datepicker relative form-floating mb-3 xl:w-64 flex h-10"
              ranges={{
                Today: [moment().startOf("day"), moment().endOf("day")],
                "Last Week": [
                  moment().subtract(6, "d").startOf("day"),
                  moment().endOf("day"),
                ],
                "This Month": [
                  moment().startOf("month"),
                  moment().endOf("month"),
                ],
              }}
              open={openCalendar}
              onChange={onDateChange}
              onOpenChange={(value: boolean) => {
                console.log({ value });
                value && setOpenCalendar(true);
              }}
              value={selectedDateRanges}
              renderExtraFooter={() => {
                return (
                  <>
                    <Button
                      type="primary"
                      size={"small"}
                      className="float-right mt-2"
                      onClick={addDateFilter}
                    >
                      Ok
                    </Button>
                    <Button
                      type="default"
                      size={"small"}
                      className="float-right mt-2 mr-2"
                      onClick={onDaterangeCancel}
                    >
                      Cancel
                    </Button>
                  </>
                );
              }}
            />
          </div>

          <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-4">
            <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
              Search by UHID/Patient Name/Order Id
            </label>
            <input
              value={patientName}
              className="max-w-sm w-80 focus:ring-primary-500  h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
              onChange={(e) => filterOrderByName(e, "customerInfo.fullName")}
              type="text"
            />
          </div>

          {/* <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-4">
            <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
              Lab No
            </label>
            <input
              value={labNumber}
              className="max-w-sm w-80 focus:ring-primary-500 r h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
              onChange={(e) => filterOrderByName(e, "mrNumber")}
              type="text"
            />
          </div> */}

          <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">
            <button
              onClick={clearFilter}
              className="bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
            >
              Reset Filters
            </button>
          </div>
        </div>
      </div>
      <div className="mt-3 relative">
        {radiologyDataByFilter?.length >= 10 ? (
          <div className="items-end ">
            <Pagination
              postPerPage={postPerPage}
              totalPosts={radiologyDataByFilter.length}
              paginate={paginate}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              disablePrevious={disablePrevious}
              setDisablePrevious={setDisablePrevious}
              disableNext={disableNext}
              setDisableNext={setDisableNext}
            />
          </div>
        ) : (
          ""
        )}
      </div>
      <div className="-my-2 sm:-mx-6 lg:-mx-8 pb-12">
        <div className="py-2 align-middle sm:px-6 lg:px-8">
          <div className="lg:h-[32rem] overflow-x-scroll border-b border-gray-200 sm:rounded-lg shadow-lg">
            <table className="w-full p-2 m-1 divide-gray-200">
              <thead className="w-full bg-gray-100">
                <tr className="">
                  {/* <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Select
                  </th> */}
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    S.No
                  </th>

                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Order Id
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    UHID
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Patient Name
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Test Name
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Status
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Report Status
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Print
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="bg-onPrimary divide-y divide-gray-200">
                {loading && (
                  <tr>
                    <td>
                      <Loader />
                    </td>
                  </tr>
                )}

                {currentPostInPage?.length &&
                  currentPostInPage?.map((item: any, idx: any) => (
                    <tr key={idx}>
                      {console.log(item, "item details")}

                      {/* { item?.status != "in_progress" ? (
                        <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <input
                            type="checkbox"
                            className="w-4 h-4 text-gray-400  border-gray-300 rounded focus:ring-gray-500 dark:focus:ring-gray-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                            onChange={(e: any) => checkOne(e, item)}
                            disabled={
                              item?.status != "in_progress"
                           
                            }
                            defaultChecked={
                              item?.status != "in_progress" 
                            }
                          />
                        </td>
                      ) : (
                        <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <input
                            type="checkbox"
                            className="w-4 h-4 text-green-600  border-gray-300 rounded focus:ring-green-500 dark:focus:ring-green-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                            onChange={(e: any) => checkOne(e, item)}
                          />
                        </td>
                      )}  */}

                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {(currentPage - 1) * postPerPage + (idx + 1)}
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item?.orderInfo?.orderDisplayId}
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.customerInfo?.appUserDisplayId}
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item?.customerInfo?.fullName}
                      </td>

                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.testName}
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <span
                          className={
                            item?.status === MedexDiagnosisStatus.IN_PROGRESS
                              ? "bg-green-100 text-green-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize"
                              : item?.status ===
                                MedexDiagnosisStatus.CONDUCTION_COMPLETED
                              ? "bg-yellow-100 text-yellow-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-yellow-200 dark:text-yellow-900 capitalize"
                              : item?.status ===
                                MedexDiagnosisStatus.REPORT_COMPLETED
                              ? "bg-blue-100 text-blue-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize"
                              : item?.status === MedexDiagnosisStatus.COMPLETE
                              ? "bg-stone-100 text-stone-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-stone-200 dark:text-stone-900 capitalize"
                              : item?.status === MedexDiagnosisStatus.COMPLETED
                              ? "bg-red-100 text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                              : "bg-purple-100 text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
                          }
                        >
                          {medexDiagnosisStatusDisplayName(item?.status)}
                        </span>
                        {/* {item?.status} */}
                      </td>
                      {item?.handedOver?
                       <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                       <h2
                        className="bg-transparent hover:bg-green-500 text-green-700 font-semibold hover:text-white py-1 px-4 border border-green-500 hover:border-transparent rounded"
                  
                       >
                       Handed Over
                       </h2>
                        
                      
                       </td> :
                        <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <h2
                        className="bg-transparent hover:bg-yellow-500 text-yellow-700 font-semibold hover:text-white py-1 px-4 border border-yellow-500 hover:border-transparent rounded"
                  
                       >
                      Not yet handed over 
                       </h2> 
                     
                      </td>
                      }

<td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {item?.templateInfo?.templateId ?
                          <button
                          className="text-left text-blue-700 font-bold hover:text-blue-500 "
                          onClick={() => Print(item)}
                          disabled={radiologyData?.status === "cancelled"}
                        >
                          Print
                        </button> : "--"
 }
                    
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible ">
                          <button
                            onClick={() => routeToCardiology(item?.diagnosisId)}
                            disabled={item?.status === "cancelled"}
                            className="text-primary-600 hover:text-primary-900 transition duration-10 ease-in-out"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-6 w-6 hover:fill-slate-300 "
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          {/* <div className="px-4 py-2">
            <button
              onClick={() => patientArrivedUpdate()}
              className="float inline-flex items-center mx-4 px-4 py-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              Patient Arrived
            </button>
          </div> */}
        </div>
      </div>
    </div>
  );
}

export default TabSignedOffReports;

