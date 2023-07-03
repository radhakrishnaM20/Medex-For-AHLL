//@ts-nocheck
import React, { useEffect, useState } from "react";
import { PREFERENCE_TYPES } from "../../constants";
import iamService from "../../services/iam.service";
import ratecardService from "../../services/ratecards.service";
import { CheckIcon, SelectorIcon } from "@heroicons/react/solid";
import { Combobox } from "@headlessui/react";
import { ahllServiceTypes } from "../../models/MedexOrder";
import moment from "moment";
import radiologyService from "../../services/radiology.service";
import { useAppSelector } from "../../redux/hooks";
import router from "next/router";
import { toast } from "react-toastify";
import { MedexDiagnosisStatus } from "../../models/MedexOrder";
import { dobInEpochToAge } from "../../utilities/commons";
import { dateNew } from "../Billing/ReUsableFunctions";
import * as Handlebars from "handlebars";

function classNames(...classes: (string | boolean)[]) {
  return classes.filter(Boolean).join(" ");
}

function ActionCentre({
  radiologyData,
  apiBody,
  setApiBody,
  changeStatus,
  isComplete,
  setIsComplete,
  isValidated,
  setIsValidated,
  uploadedDocuments,
  uploadedImage,
}: any) {
  console.log(radiologyData, "datin test info");
  const [getDocsFromSearch, setGetDocsFromSearch] = useState([]);
  const [headersLogo, setHeadersLogo] = useState("");
  const [logo, setLogo] = useState("");
  const [lastObjAddendum, setLastObjAddendum] = useState({});
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  console.log(loggedInUser, "userrr");
  let getScopes: any = [];

  getScopes = useAppSelector((state: any) => state?.preferences);
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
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
      let preferneces = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      setOneHubUserPreferences(preferneces);
    }

    if (userPreferences?.length > 0) {
      let Logo = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.PRINT_LOGOS
      );
      setLogo(Logo);
    }
  };
  useEffect(() => {
    checkLastObj();
  }, [radiologyData]);
  console.log(logo, "logos in action center cardio");

  const getConsultationRateCards = async (searchText: any) => {
    console.log("searchTextsearchText", searchText);
    let passingRateCards: any;

    if (getScopes?.length > 0) {
      const scopesFromPreference = getScopes?.filter(
        (AllScopes: any) =>
          AllScopes?.preferenceType ===
          PREFERENCE_TYPES?.CONSULTATION_RATE_CARDS
      );
      console.log(scopesFromPreference, "app scopes from preference");

      scopesFromPreference?.[0]?.preferenceInfo?.rateCards?.map((id: any) => {
        passingRateCards = id?.doctorRateCardId
          ? passingRateCards?.length
            ? passingRateCards + "," + id?.doctorRateCardId
            : id?.doctorRateCardId
          : passingRateCards?.length
          ? passingRateCards + "," + id?.rateCardId
          : id?.rateCardId;
      });
    }

    const doctorFromIam = await ratecardService.getDoctorsFromRatecardByText(
      passingRateCards,
      searchText,
      ahllServiceTypes.AHLL_CARDIOLOGY_CONSULTATION
    );

    console.log(doctorFromIam?.data?.ratecards, "doctorFromIam");
    setGetDocsFromSearch(doctorFromIam?.data?.ratecards);
  };
  const doctorHandler = (items: any) => {
    let conductedBySchema = {
      conductedByName: items?.doctorName,
      conductedById: items?.doctorId,
      conductedAt: moment().unix(),
    };
    setApiBody((apiBody) => ({
      ...apiBody,
      conductedInfo: conductedBySchema,
    }));
    console.log("item9865787568", apiBody);
  };

  const postDiagnosisData = async (args: { isReloadRequired: boolean }) => {
    let changeLogSchema = {
      updatedBy: loggedInUser?.decodedTokenInfo?.email,
      updatedAt: moment().unix(),
      status: radiologyData?.status,
    };

    apiBody.facilityId = loggedInUser?.decodedTokenInfo?.facility?.facilityId;
    apiBody.reportDocuments = uploadedDocuments;
    apiBody.reportImages = uploadedImage;
    apiBody.revertLog = radiologyData?.revertLog;
    apiBody.changeLog = changeLogSchema;

    console.log(apiBody, `apiBodypost11`);

    const postData = await radiologyService
      .updateDiagnosisItems(apiBody)
      .then((response: any) => {
        console.log("next response", response);
        toast.success(response?.data?.message);
        if (args.isReloadRequired) location.reload();
      })
      .catch((err) => {
        const message = `Error Updating`;
        console.log(message, err);
        toast.error(message);
      });

    console.log(apiBody, `apiBodypost`);
    console.log(postData, `postDatapostData`);
  };

  const printAll = () => {
    // printArray();

    let header = `
    
    <!DOCTYPE html>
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
    
    <div class="center ; p1">
  ${
    radiologyData?.status !== "Completed"
      ? `<h2>Provisional Report</h2>`
      : "Report"
  }
   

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
    </html>`;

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
    <div class="p1">  <p class="right"> {{consultDoctor}} </p></div>
  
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
    <div id="background">

    ${
      radiologyData?.status !== "Completed"
        ? `<p id="bg-text">Provisional Report</p>`
        : ""
    }
   
  <br>
 
	</div>

 

  ${
    lastObjAddendum?.revertType
      ? `   <hr> ${lastObjAddendum?.templateInfo?.templateContent}   <hr>`
      : ``
  }

  ${
    lastObjAddendum?.revertType
      ? `<h3>Addendum Done By: {{revertedBy}}</h3>
         <h3>Addendum Done At: {{revertedAt}}</h3> 
         <hr>`
      : ``
  }

<br>
    <div class="p1">
<h3>NEW REPORT:</h3>
    <br>
    ${apiBody?.templateInfo?.templateContent}
    </div>
<hr>

 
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
           
           .center {
            text-align: center;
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

                          <div class="center ; p1">
                          ${
                            radiologyData?.status !== "Completed"
                              ? `<h2>Provisional Report</h2>`
                              : "Report"
                          }
                           
                        
                            <hr>
                            ${
                              radiologyData?.serviceType == "AHLL_CARDIOLOGY_CONSULTATION"
                                ? `<h3>DEPARTMENT OF CARDIOLOGY</h3>`
                                : `<h3>DEPARTMENT OF RADIOLOGY</h3>`
                            }
                            <hr>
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
                                <div class="p1">  <p class="right"> ${radiologyData?.conductedInfo?.conductedByName} </p></div>
                              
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

    console.log("apireportsdata", apiBody, radiologyData);
    let data: any = {
      patientName: radiologyData?.customerInfo?.fullName,
      age: dobInEpochToAge(dateNew(radiologyData?.customerInfo?.dobInEpoch)),
      uhid: radiologyData?.customerInfo?.appUserDisplayId,
      visitId: radiologyData?.orderInfo?.orderDisplayId,
      reportedOn: "",
      printedOn: moment(new Date()).unix(),
      consultDoctor: radiologyData?.conductedInfo?.conductedByName
        ? radiologyData?.conductedInfo?.conductedByName
        : "--",
      refDoctor: "",
      testName: radiologyData?.testName,
      // leftHeaderLogo: headersLogo?.preferenceInfo?.leftHeaderLogo,
      // rightHeaderLogo: headersLogo?.preferenceInfo?.rightHeaderLogo,
      headerLogo: logo?.preferenceInfo?.headerLogo,
      footerLogo: logo?.preferenceInfo?.footerLogo,
      revertedBy: lastObjAddendum?.revertedBy
        ? lastObjAddendum?.revertedBy
        : "",
      revertedAt: lastObjAddendum?.revertedAt,
      revertRemarks: lastObjAddendum?.revertRemarks,
      templateContent: lastObjAddendum?.templateInfo?.templateContent,
      // leftFooterLogo:footersLogo?.preferenceInfo?.
    };

    radiologyData?.changelog?.filter((res) => {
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
    // var reportBody = Handlebars.compile(body);
    // var finalHeader = reportHeader(data);
    // var finalFooter = reportFooter(data);
    // var finalBody = reportBody(data);
    let finalTemplate = html;

    console.log(data?.headerLogo, "report template11111");

    // const printContents = document.getElementById("report").innerHTML;
    // alert(JSON.stringify(printContents));
    // console.log(printContents, "printContents");
    // const originalContents = document.body.innerHTML;
    // document.body.innerHTML = originalContents;

    document.body.innerHTML = finalTemplate;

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
      // location.reload();
      // Remove the iframe after a delay of 1 second (adjust as needed)
      // setTimeout(() => {
      //   document.body.removeChild(iframe);
      // }, 3000);
      // alert("10");
    });
    // alert("11");
    // Handle error if the iframe fails to load
    iframe.addEventListener("error", () => {
      document.body.removeChild(iframe);
      console.error("Failed to load the print template.");
      console.log("Failed to load the print template. Please try again.");
    });
    // alert("12");
    // iframe.contentWindow.print();
    // window.print();
    // location.reload()
  };

  const saveAndPrintHandler = async () => {
    await postDiagnosisData();
    printAll();
  };

  const routeToReports = (diagnosisId: any) => {
    router.query.diagnosisId = diagnosisId;
    router.push(`./reports?diagnosisId=${diagnosisId}`);
  };
  const routeToTests = (diagnosisId: any) => {
    router.query.diagnosisId = diagnosisId;
    router.push(`./cardiology?diagnosisId=${diagnosisId}`);
  };

  const reportStatusHandler = (event) => {
    if (
      event.target.value === MedexDiagnosisStatus.COMPLETE &&
      event.target.checked === true
    ) {
      setIsComplete(!isComplete);
      setIsValidated(!isValidated);
      changeStatus(MedexDiagnosisStatus.COMPLETE);
      // apiBody.status = "Completed"
      // setApiBody(apiBody)}
    } else if (
      event.target.value === MedexDiagnosisStatus.COMPLETE &&
      apiBody?.status === MedexDiagnosisStatus.COMPLETE &&
      event.target.checked === false
    ) {
      changeStatus(MedexDiagnosisStatus.VALIDATED);

      // apiBody.status = "Completed"
      // setApiBody(apiBody)
    } else if (event.target.value === MedexDiagnosisStatus.VALIDATED) {
      changeStatus(MedexDiagnosisStatus.VALIDATED);
      setIsValidated(!isValidated);
      // apiBody.status = "Validated"
      // setApiBody(apiBody)
    }

    // showStatus()
  };

  // Get the last object in the array
  const checkLastObj = () => {
    const lastObject =
      radiologyData?.revertLog?.[radiologyData?.revertLog?.length - 1];
    console.log(lastObject, "lastObject");
    // Check if the revertType field has the desired values
    if (lastObject && lastObject.revertType === "Addendum") {
      console.log("The last object's revertType has addendum");
      setLastObjAddendum(lastObject);
    } else {
      console.log("The last object's revertType does not have addendum");
      setLastObjAddendum({});
    }
  };

  console.log(lastObjAddendum, "lastobj");
  return (
    <div>
      <div>
        <div className="flex px-4 mb-4">
          <p className="mt-2 ">Set Conducting Doctor As </p>
          <div>
            <div className=" col-span-3 w-full ml-4  items-center flex justify-between sm:grid-cols-3">
              {console.log("Apidddd", apiBody)}

              <Combobox
                disabled={
                  radiologyData?.status === "cancelled" ||
                  radiologyData?.status === "Completed"
                }
                className=" w-80 "
                as="div"
                defaultValue={apiBody?.conductedInfo?.conductedByName}
                value={apiBody?.conductedInfo?.conductedByName}
                onChange={(item) => doctorHandler(item)}
              >
                <div className="w-100 relative sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm border-gray-300 rounded-md">
                  <Combobox.Input
                    placeholder="Search by doctor or speciality..."
                    className="border w-full rounded-md mt-1  border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                    onChange={(e) => {
                      getConsultationRateCards(e.target.value);
                    }}
                    autoComplete="off"
                  />

                  <ul>
                    {getDocsFromSearch?.length > 0
                      ? getDocsFromSearch && (
                          <Combobox.Options className=" absolute z-10 mt-1 max-h-60 w-full overflow-auto h-44 rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                            {getDocsFromSearch?.map((items: any, idx) =>
                              items?.doctorTariffs?.map((item: any) => (
                                <Combobox.Option
                                  key={idx}
                                  value={item}
                                  className={({ active }) =>
                                    classNames(
                                      "relative  cursor-default select-none py-2 pl-3 pr-9",
                                      active
                                        ? "bg-indigo-600 text-white"
                                        : "text-gray-900"
                                    )
                                  }
                                >
                                  {({ active, selected }) => (
                                    <>
                                      <li>
                                        <div className="flex  overflow-y-auto ">
                                          <span
                                            className={classNames(
                                              "truncate",
                                              selected && "font-semibold"
                                            )}
                                          >
                                            <div className="text-sm">
                                              {item?.doctorName} -{" "}
                                              {item?.speciality
                                                ? item?.speciality
                                                : item?.specialityInfo
                                                    ?.specialityName}
                                            </div>
                                          </span>
                                        </div>
                                      </li>
                                      {selected && (
                                        <span
                                          className={classNames(
                                            "absolute inset-y-0 right-0 flex items-center pr-4",
                                            active
                                              ? "text-white"
                                              : "text-indigo-600"
                                          )}
                                        >
                                          <CheckIcon
                                            className="h-5 w-5"
                                            aria-hidden="true"
                                          />
                                          {item?.doctorName}
                                        </span>
                                      )}
                                    </>
                                  )}
                                </Combobox.Option>
                              ))
                            )}
                          </Combobox.Options>
                        )
                      : null}
                  </ul>
                </div>
              </Combobox>
            </div>
          </div>
        </div>

        <div className="flex justify-between mt-2">
          <div className="flex mb-4 ">
            {/* {radiologyData?.status == "Completed" ? null : */}

            <div className="px-4">
              {oneHubUserPreferences?.preferenceInfo.cardiologyActions.config
                .isCardiologySaveEnable ? (
                <button
                  onClick={() => {
                    postDiagnosisData({ isReloadRequired: true });
                  }}
                  disabled={radiologyData?.status === "cancelled"}
                  className="bg-transparent hover:bg-blue-500 text-blue-700 font-semibold hover:text-white py-1 px-4 border border-blue-500 hover:border-transparent rounded"
                >
                  Save
                </button>
              ) : null}
              {radiologyData?.templateInfo?.templateId ? (
                oneHubUserPreferences?.preferenceInfo.cardiologyActions.config
                  .isCardiologySaveAndPrintEnable ? (
                  <button
                    className="bg-transparent ml-4 hover:bg-blue-500 text-blue-700 font-semibold 
hover:text-white py-1 px-4 border border-blue-500 hover:border-transparent rounded"
                    onClick={saveAndPrintHandler}
                    disabled={radiologyData?.status === "cancelled"}
                  >
                    Save & Print
                  </button>
                ) : null
              ) : null}
            </div>
            {/* } */}

            {/* <p className="mt-2">|</p> */}

            <div
              className="mt-2 flex ml-2"
              onClick={() => routeToReports(radiologyData?.diagnosisId)}
            >
              <a className="text-blue-500 cursor-pointer ">
                Manage Cardiology Reports
              </a>
            </div>

            <p className=" mt-2 px-3">|</p>

            <div
              className="mt-2 flex "
              onClick={() => routeToTests(radiologyData?.diagnosisId)}
            >
              <a className="text-blue-500 cursor-pointer ">Report Details</a>
            </div>
          </div>
          {radiologyData?.status == "Completed" ? null : (
            <div>
              <div>
                <input
                  disabled={radiologyData?.status === "cancelled"}
                  type="checkbox"
                  className="mr-1"
                  value={MedexDiagnosisStatus.COMPLETE}
                  defaultChecked={isComplete}
                  checked={isComplete}
                  onClick={(e: any) => reportStatusHandler(e)}
                />
                <label> Complete</label>
              </div>
              <div>
                <input
                  disabled={radiologyData?.status === "cancelled"}
                  type="checkbox"
                  className="mr-1"
                  value={MedexDiagnosisStatus.Validate}
                  disabled={isComplete}
                  defaultChecked={isValidated}
                  checked={isValidated}
                  onClick={(e: any) => reportStatusHandler(e)}
                />
                <label> Validate</label>
              </div>
            </div>
          )}

          <div className="mr-6 mb-4">
            {/* <select
              name=""
              id=""
              className="z-10 cursor-pointer  bg-white divide-y divide-gray-100 rounded-lg shadow w-44 dark:bg-gray-700"
            >
              <option value="" hidden>
                Select
              </option>
              <option value="">1</option>
              <option value="">2</option>
              <option value="">3</option>
            </select> */}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ActionCentre;
