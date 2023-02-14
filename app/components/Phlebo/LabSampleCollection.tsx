//@ts-noCheck
import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Loader from "../Billing/Loader";
import PaginationAndFilter from "../Billing/PaginationAndFilter";
import { useAppSelector } from "../../redux/hooks";
import PatientDetails from "./PatientsDetails";
import OrderDetails from "./OrderDetails";
import phleboservice from "../../services/phlebo.service";
import { nanoid, customAlphabet } from "nanoid";
import ConsentFormModel from "./ConsentFormModel";
import Barcode from "react-barcode";
import Handlebars from "handlebars";
import blobService from "../../services/blob.service";
import { dateNew, dateNewr, dateNewc } from "../Billing/ReUsableFunctions";
// import {ReactToPrint} from 'react-to-print';

function LabSampleCollection() {
  const [consentForms, setConsentForms] = useState(false);
  const [consentSample, setConsentSample] = useState([]);
  const [selectedTests, setSelectedTests] = useState<any>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [getOrders, setGetOrders] = useState<any>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const postPerPage = 150;
  const [orderDataByFilter, setOrderDataByFilter] = useState([]);
  const [patientConsentModal, setPatientConsentModal] = useState(false);
  const [blobUrl, setBlobUrl] = useState({});
  const [consentFormBloburl, setConsentFormBloburl] = useState("");
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const router = useRouter();
  let orderDisplayId = router?.query?.orderDisplayId;

  const printAll = () => {
    const printContents = document.getElementById("printAllBarcodes").innerHTML;
    const originalContents = document.body.innerHTML;
    document.body.innerHTML = printContents;
    window.print();
    document.body.innerHTML = originalContents;
    location.reload();
  };
  const printOne = (sampleId) => {
    const printContents = document.getElementById(sampleId).innerHTML;
    const originalContents = document.body.innerHTML;
    document.body.innerHTML = printContents;
    window.print();
    document.body.innerHTML = originalContents;
    location.reload();
  };
  const AllTestSamples = async () => {
    let filter: any = {};
    filter["orderDisplayId"] = orderDisplayId;
    console.log(filter, `filter`);
    setLoading(true);

    const labSampleCollection: any = await phleboservice.labSampleCollection(
      filter
    );
    console.log(
      labSampleCollection?.data?.sampleCollectionItems,
      `labSampleCollection`
    );
    setGetOrders(labSampleCollection?.data?.sampleCollectionItems);
    setOrderDataByFilter(labSampleCollection?.data?.sampleCollectionItems);
    console.log(
      labSampleCollection?.data?.sampleCollectionItems,
      "getting deposit data"
    );
    setLoading(false);
  };

  const indexOfLastPost = currentPage * postPerPage;
  const indexOfFirstPost = indexOfLastPost - postPerPage;
  const currentPostInPage = orderDataByFilter.slice(
    indexOfFirstPost,
    indexOfLastPost
  );

  let checked: boolean;

  const checkAll = (e: any, allSamples: any) => {
    // allSamples.map((items: any) => {
    if (e.target.checked == true) {
      checked = true;

      setSelectAll(true);

      let testSamples;
      testSamples = allSamples.filter((items: any) => items?.sampleId === null);
      testSamples.map((items: any) => (items.checked = true));
      setSelectedTests(testSamples);
    } else {
      checked = false;
      // const check = allSamples.map((items: any) => items.checked = false)
      let testSamples;
      testSamples = allSamples.filter((items: any) => items?.sampleId === null);
      testSamples.map((items: any) => (items.checked = false));
      setSelectedTests(testSamples);
      setSelectedTests([]);

      setSelectAll(false);
      // setSelectedTests([]);
    }
    // });
  };

  const checkOne = (e: any, sample: any) => {
    if (e.target.checked == true) {
      checked = true;
      setSelectAll(true);
      getOrders.map((items: any) => {
        if (sample.fulfillmentId === items.fulfillmentId) items.checked = true;
      });
      let tempSelectedTests = [...selectedTests];
      selectedTests.map((items: any) => {
        if (items?.fulfillmentId === sample?.sample) {
          items.checked = true;
        }
      });
      tempSelectedTests.push(sample);
      setSelectedTests(tempSelectedTests);
    } else {
      checked = false;
      selectedTests.map((items: any) => {
        if (items?.fulfillmentId === sample?.sample) {
          items.checked = false;
        }
      });

      let tempSelectedTests = [...selectedTests];
      getOrders.map((items: any) => {
        if (sample.fulfillmentId === items.fulfillmentId) items.checked = false;
      });

      tempSelectedTests.map((fulfillment: any) => {
        if (fulfillment.fulfillmentId == sample.fulfillmentId) {
          let index = tempSelectedTests.indexOf(fulfillment);
          tempSelectedTests.splice(index, 1);
          setSelectedTests(tempSelectedTests);
        }
      });
    }
  };

  const barcodeId = customAlphabet("0123456789ABCDEGHIJKLMNOQRSTUVWYZ", 12);

  const settingBarcodeId = () => {
    selectedTests?.map((selItems: any, idx: any) => {
      const barcodeExist = selectedTests?.filter(
        (orderSample: any) =>
          orderSample?.department === selItems?.department &&
          orderSample?.sampleType === selItems?.sampleType &&
          orderSample?.sampleId !== null
      );
      if (barcodeExist?.length > 0) {
        if (
          barcodeExist[0]?.sampleId === null ||
          barcodeExist[0]?.sampleId === undefined
        ) {
          if (selItems?.department === "Clinical Pathology") {
            const nanoId = barcodeId(6);
            selItems.sampleId = selItems?.facilityInfo?.facilityName
              ?.slice(0, 3)
              ?.concat(nanoId);
          } else {
            const nanoId = barcodeId(7);
            selItems.sampleId = selItems?.facilityInfo?.facilityName
              ?.slice(0, 3)
              ?.concat(nanoId);
          }
        } else {
          selItems.sampleId = barcodeExist[0]?.sampleId;
        }

        // selItems.sampleId=barcodeExist[0]?.sampleId;
        // for(let j=0;j<barcodeExist?.length;j++){

        // }
      } else {
        if (selItems?.department === "Clinical Pathology") {
          const nanoId = barcodeId(6);
          selItems.sampleId = selItems?.facilityInfo?.facilityName
            ?.slice(0, 3)
            ?.concat(nanoId);
        } else {
          const nanoId = barcodeId(7);
          selItems.sampleId = selItems?.facilityInfo?.facilityName
            ?.slice(0, 3)
            ?.concat(nanoId);
        }
      }
      setSelectedTests([...selectedTests]);
    });

    setGetOrders([...selectedTests]);

    collectSamples();
  };

  const collectSamples = async () => {
    let body: any = [];
    selectedTests.map((contest: any) => {
      body.push({
        sampleCollectionItemId: contest?.sampleCollectionItemId,
        sampleId: contest?.sampleId,
      });
    });

    await phleboservice
      .collectSample(body)
      .then((response: any) => {})
      .catch((err) => {
        const message = `Error Updating fulfillment status`;

        // toast.error(message);
      });
    setSelectedTests([]);
    AllTestSamples();
  };

  const consentForm = (sampleInConsent: any) => {
    setConsentForms(true);
    setPatientConsentModal(true);

    setConsentSample(sampleInConsent);
  };

  // const Print = () =>{
  //   //console.log('print');
  //   let printContents = document.getElementById('printbarcode').innerHTML;
  //   let originalContents = document.body.innerHTML;
  //   document.body.innerHTML = printContents;
  //   window.print();
  //  document.body.innerHTML = originalContents;

  // }let signatureURL=''

  const consentTemplate = `


            <html>

              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <head>
                  <style>
                  
                .body{
          width:100%
                }
                  .sub-headings{
                      font-weight:bold;
                  }
                  .paragraph{
                      padding-left: 16px;
                  }
                  .grid-container {
            display: grid;
            grid-template-columns: auto auto auto;
          }

          .grid-item1 {
            padding: 16px;
            text-align: justify;
          }

          .grid-item2 {
            padding: 16px;
            text-align: end;
          }
          #sig-canvas {
            border: 2px dotted #CCCCCC;
            border-radius: 15px;
            cursor: crosshair;
          }
          .display{
            display: none;
          }
          .submit-buttons{
            padding: 2%;
          }
          .sig-text{
            text-align: center;
          }
            .parent{
              display: grid;
              grid-template-columns: 1fr 1fr;
              text-align: center;
              border-top: 2px solid gray;
              border-bottom: 2px solid gray;

          }
            


          .child1{
          padding:6px;
              text-align: center;

              
          }

          .child2{
            padding:6px;
              text-align: center;

            
          }
         .finalSignImg{

         
          scale: 50%;
         }


              </style> 
              </head>
            
            <body class="body" style="width:100%;" >
              <p style="font-size: 20px; text-align:center;  font-weight:bold;">INFORMED CONSENT FOR {{testName}} TEST</p>

              <p style="font-size: 18px; text-align:center;  font-weight:bold;">Department - {{departmentName}}</p>
              <div style="padding: 8px">
              
            
              


                </div>
                
                



          <div class="parent">
              
                  <div class="child1">
                  Patient Name :{{customerName}} 
                  </div>
                  <div class="child2">
                      UHID :{{UHID}} 
                  </div>
                  <div class="child1">
                    Gender :{{gender}} 
                  </div>
                  <div class="child2">
                      DoB :{{DOB}} 
                  </div>
                  </div>







              
          <div style="padding:20px">
              
                <p style="font-size: 18px; text-align:center;  font-weight:bold;">{{testName}} (Sample Type: {{sampleType}} )</p>
              
                <span class="sub-headings"> {{testDescription}} </span>
                <br>
                <p class="">
                    <span class="sub-headings"> If your test is positive you may be prescribed additional tests which may include tests to:
          </span>
          </br>
          <br>
          1. confirm the result
          <br>
          2. help your physician decide the best treatment for you
          <br>

                </p>

                </div>
          <div style="padding: 20px">
              
                <span class="sub-headings"> “In case of clients sent by companies for Pre-employment/ Annual/ Pre-Insurance/Other - I agree that the results of my tests will be sent to the company directly”
          </span>
                <br>
                <p class="">
          I have read this form and I agree to being tested for the diagnosis of above mentioned infections.
          <br>


          <br>

                </p>

                </div>
            

              
                <div style="padding: 10px">

          <div class="grid-container">

            <div class="grid-item1">
              
            <p for="Name">Customer Name:<span >{{customerName}}</span></p><br>
            
            </div>

            <div class="grid-item2 ">

            <div class="container">
            <div class="row sig-text" id="sig-text">
              <div class="col-md-12">
              
                <p>Customer Signature: <span >  <div class="finalSignImg">
                <img id="sig-image" 
             
                 />
              </div></span>
                
                <div class="col-md-12">
                <canvas id="sig-canvas" width="400" height="200">
            
          </canvas></p>

            
                <!--//-----------------------SIGNATURE CAPTURE CODE(USE THIS IF NEEDED)------------------------>
            <div class="row">
            
              </div>
          </div>
          <div class="row submit-buttons">
            <div class="col-md-12">
              <button class="btn btn-primary" id="sig-submitBtn">Submit Signature</button>
              <button class="btn btn-default" id="sig-clearBtn">Clear Signature</button>
            </div>
          </div>
          <br/>

          <div class="row display">
            <div class="col-md-12">
              <textarea id="sig-dataUrl" class="form-control" rows="5">Signature Url!</textarea>
            </div>
          </div>

          <br/>
         
          </div>
              </div>
            </div>

            </p><br>
            </div>
            

            
          </div>

          <br>

                </p>
                </div>

              <script>
            
              (function() {
                window.requestAnimFrame = (function(callback) {
                  return window.requestAnimationFrame ||
                    window.webkitRequestAnimationFrame ||
                    window.mozRequestAnimationFrame ||
                    window.oRequestAnimationFrame ||
                    window.msRequestAnimaitonFrame ||
                    function(callback) {
                      window.setTimeout(callback, 1000 / 60);
                    };
                })();
              
                var canvas = document.getElementById("sig-canvas");
                var ctx = canvas.getContext("2d");
                ctx.strokeStyle = "#222222";
                ctx.lineWidth = 4;
              
                var drawing = false;
                var mousePos = {
                  x: 0,
                  y: 0
                };
                var lastPos = mousePos;
              
                canvas.addEventListener("mousedown", function(e) {
                  drawing = true;
                  lastPos = getMousePos(canvas, e);
                }, false);
              
                canvas.addEventListener("mouseup", function(e) {
                  drawing = false;
                }, false);
              
                canvas.addEventListener("mousemove", function(e) {
                  mousePos = getMousePos(canvas, e);
                }, false);
              
                // Add touch event support for mobile
                canvas.addEventListener("touchstart", function(e) {
              
                }, false);
              
                canvas.addEventListener("touchmove", function(e) {
                  var touch = e.touches[0];
                  var me = new MouseEvent("mousemove", {
                    clientX: touch.clientX,
                    clientY: touch.clientY
                  });
                  canvas.dispatchEvent(me);
                }, false);
              
                canvas.addEventListener("touchstart", function(e) {
                  mousePos = getTouchPos(canvas, e);
                  var touch = e.touches[0];
                  var me = new MouseEvent("mousedown", {
                    clientX: touch.clientX,
                    clientY: touch.clientY
                  });
                  canvas.dispatchEvent(me);
                }, false);
              
                canvas.addEventListener("touchend", function(e) {
                  var me = new MouseEvent("mouseup", {});
                  canvas.dispatchEvent(me);
                }, false);
              
                function getMousePos(canvasDom, mouseEvent) {
                  var rect = canvasDom.getBoundingClientRect();
                  return {
                    x: mouseEvent.clientX - rect.left,
                    y: mouseEvent.clientY - rect.top
                  }
                }
              
                function getTouchPos(canvasDom, touchEvent) {
                  var rect = canvasDom.getBoundingClientRect();
                  return {
                    x: touchEvent.touches[0].clientX - rect.left,
                    y: touchEvent.touches[0].clientY - rect.top
                  }
                }
              
                function renderCanvas() {
                  if (drawing) {
                    ctx.moveTo(lastPos.x, lastPos.y);
                    ctx.lineTo(mousePos.x, mousePos.y);
                    ctx.stroke();
                    lastPos = mousePos;
                  }
                }
              
                // Prevent scrolling when touching the canvas
                document.body.addEventListener("touchstart", function(e) {
                  if (e.target == canvas) {
                    e.preventDefault();
                  }
                }, false);
                document.body.addEventListener("touchend", function(e) {
                  if (e.target == canvas) {
                    e.preventDefault();
                  }
                }, false);
                document.body.addEventListener("touchmove", function(e) {
                  if (e.target == canvas) {
                    e.preventDefault();
                  }
                }, false);
              
                (function drawLoop() {
                  requestAnimFrame(drawLoop);
                  renderCanvas();
                })();
              
                function clearCanvas() {
                  canvas.width = canvas.width;
                }
              
                // Set up the UI
                var sigText = document.getElementById("sig-dataUrl");
                var sigImage = document.getElementById("sig-image");
                var clearBtn = document.getElementById("sig-clearBtn");
                var submitBtn = document.getElementById("sig-submitBtn");

                const finalSignUrl = document.getElementById("sig-image");
                

                clearBtn.addEventListener("click", function(e) {
                  clearCanvas();
                  sigText.innerHTML = "Data URL for your signature will go here!";
                  sigImage.setAttribute("src", "");
                }, false);
                submitBtn.addEventListener("click", function(e) {
                  var dataUrl = canvas.toDataURL();
                  sigText.innerHTML = dataUrl;
                
                  finalSignUrl.setAttribute("src",dataUrl);
                  sigImage.setAttribute("src", dataUrl);
                  document.getElementById("sig-canvas").style.display="none";
                  submitBtn.style.display="none";
                  clearBtn.style.display="none";
                  bs64=dataUrl;
                
                  console.log(dataUrl, "url of sign")
                  // console.log(finalSignUrl,"finalSignUrl")
                }, false);
              
              })();
              </script>
            </body>

            </html>

  `;
  // let signurl=consentTemplate.document.getElementById('sig-dataUrl').innerHTML;

  // console.log(schemaData?.appUserInfo,signatureURL, "schema data ")
  console.log(consentSample, "sampledata in consent");

  const data: any = {
    customerName: consentSample?.customerInfo?.fullName,
    UHID: consentSample?.customerInfo?.appUserDisplayId,
    gender: consentSample?.customerInfo?.gender,
    DOB: dateNew(consentSample?.customerInfo?.dobInEpoch),
    testName: consentSample?.testName,
    departmentName: consentSample?.department,
    sampleType: consentSample?.sampleType,
    testDescription: consentSample?.testDescription,
    // customerEmail: schemaData?.appUserInfo?.communication?.emailId
    customerSignature: "",
  };

  console.log(data, "data");
  const template: any = Handlebars.compile(consentTemplate);

  let finalConsentTemplate: any = template(data);
  console.log(finalConsentTemplate, "consentTemplate");

  const acceptConsent = async () => {
    // console.log("signatureURL",signatureURL);
    let consentFormFrame = document.getElementById("consentFormFrame");
    let frameContent =
      "<!DOCTYPE html>" +
      consentFormFrame.contentWindow.document.documentElement.innerHTML +
      "</html>";
    console.log("frameContent", frameContent);

    // let objreplace=finalConsentTemplate.replace(new RegExp('<img id="sig-image"  />'),match=>{return `' <img id="sig-image" src=${signatureURL} />'`})
    // const data = {
    //   photoid: "123",
    //   thumbnailWidth: 65,
    //   thumbnailHeight: 65,
    //   file: objreplace,
    // };
    // console.log(objreplace,"objreplace");

    const data = {
      photoid: "123",
      thumbnailWidth: 65,
      thumbnailHeight: 65,
      file: frameContent,
    };
    const uploadResult = await blobService.uploadDocStringToBlob(frameContent);
    console.log("uploadResult", uploadResult);
    const result = JSON.parse(JSON.stringify(uploadResult));
    setBlobUrl(result.data.data.blobUrl);
    console.log(result.data.data.blobUrl, "result.data.data.blobUrl");
    setConsentFormBloburl(result.data.data.blobUrl);
  };
console.log(consentFormBloburl, "ConsentFormBloburl")
  const onClosed = (e: any) => {
    // SetConsentAcceptCheck(true);
    setPatientConsentModal(false);
    setConsentForms(false);

    acceptConsent();
  };
  const CloseModel = (e: any) => {
    // SetConsentAcceptCheck(true);
    setPatientConsentModal(false);
    setConsentForms(false);
  };

  useEffect(() => {
    AllTestSamples();
  }, [orderDisplayId]);

  return (
    <>
      <div className="w-full px-4 sm:px-8 lg:px-8">
        <OrderDetails getOrders={getOrders} />
        <PatientDetails getOrders={getOrders} />

        <ConsentFormModel
          title="ConsentForms"
          onClose={onClosed}
          CloseModel={CloseModel}
          // show={consentForms}
          show={patientConsentModal}
          // consentItem={consentForms}
          consentSample={consentSample}
        >
          {/* <div className="bg-background shadow overflow-scroll sm:rounded-lg">
          <div className="px-4 py-4">
            <h2 className="text-md leading-6 font-large  text-gray-900">
              Patient Consent Form
            </h2>
          </div>

        </div> */}
          <div className="bg-background shadow sm:rounded-lg">
            <iframe
              id="consentFormFrame"
              frameBorder="0"
              className="h-screen w-full"
              allowFullScreen
              srcDoc={finalConsentTemplate}
              src=""
            ></iframe>
          </div>
        </ConsentFormModel>

        <div className="bg-surface">
          <div className="border-b border-gray-200 px-4 py-4">
            <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">
              <div className="sm:col-span-1">
                <h1 className="text-lg  p-2  font-semibold text-gray-900">
                  Lab Sample Collection
                </h1>
              </div>

              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500"></dt>
                <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex"></dd>
              </div>

              {selectedTests.length > 0 ? (
                <div className="position:fixed; sm:col-span-1">
                  <button
                    onClick={() => settingBarcodeId()}
                    type="button"
                    // onClick={createOrder}
                    className="float inline-flex ml-70 items-center p-2 m-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                  >
                    Generate Barcode
                  </button>
                </div>
              ) : null}

              {selectedTests.sampleId !== "null" ? (
                <div className=" sm:col-span-1">
                  {/* <ReactToPrint
                  trigger = {()=> */}

                  <button
                    type="button"
                    // onClick={createOrder}
                    onClick={printAll}
                    className="float inline-flex ml-70 items-center p-2 m-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                  >
                    Print Barcodes
                  </button>
                  {/* }
                  content = {()=>componentRef}
                  documentTitle='new doc'
                  pageStyle = "print"
                  /> */}
                </div>
              ) : null}
            </div>
          </div>
          {/* <PaginationAndFilter
            getOrders={getOrders}
            orderDataByFilter={orderDataByFilter}
            setOrderDataByFilter={setOrderDataByFilter}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            postPerPage={postPerPage}
          /> */}
        </div>
        {loading && <Loader />}
        <div className="flex flex-col  max-h-[51.5rem]  overflow-y-auto">
          <div>
            <div
              className="-my-2 overflow-x-auto"
              style={{ maxHeight: "60vh" }}
            >
              <div className=" min-w-full py-2 align-middle md:px-1">
                <div className=" shadow ring-1 ring-black ring-opacity-5 md:rounded-lg ">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-100">
                      <tr>
                        <th
                          scope="col"
                          className="px-3 py-4 text-center text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          <input
                            id=""
                            type="checkbox"
                            value=""
                            className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                            onChange={(e: any) => checkAll(e, getOrders)}
                          />
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Sno
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Test Name
                        </th>

                        <th
                          scope="col"
                          className="px-3 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider "
                        >
                          Sample Type
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Department
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Status
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Barcode Id
                        </th>
                        {/* <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Barcode Img
                        </th> */}
                        <th
                          scope="col"
                          className="px-3 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Print
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Consent Form
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white  ">
                      {currentPostInPage?.length
                        ? currentPostInPage.map((contest: any, idx: any) => (
                            <tr key={idx}>
                              <td className="whitespace-nowrap  text-center px-3 py-4 text-sm text-gray-500">
                                {contest?.sampleId ? (
                                  <input
                                    id="default-checkbox"
                                    type="checkbox"
                                    value=""
                                    className="w-4 h-4 text-gray-300 bg-gray-100 border-gray-300 rounded focus:ring-gray-500 dark:focus:ring-gray-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                    onChange={(e: any) => checkOne(e, contest)}
                                    disabled={true}
                                    // defaultChecked={true}
                                    checked={true}
                                    // defaultChecked={selectAll}
                                  />
                                ) : (
                                  <input
                                    id="default-checkbox"
                                    type="checkbox"
                                    value=""
                                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                    onChange={(e: any) => checkOne(e, contest)}
                                    // disabled={selectedTests?.sampleId}
                                    // defaultChecked={selectedTests?.sampleId}
                                    checked={contest?.checked}
                                    defaultChecked={contest?.checked}
                                  />
                                )}
                              </td>
                              <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                                {(currentPage - 1) * postPerPage + (idx + 1)}
                              </td>

                              <td className="whitespace-nowrap  text-center px-3 py-4 text-sm text-gray-500">
                                {contest?.testName}
                              </td>
                              <td className="whitespace-nowrap  text-center px-3 py-4 text-sm text-gray-500">
                                {contest?.sampleType}
                              </td>
                              {/* <td className="whitespace-nowrap  text- px-3 py-4 text-sm text-gray-500">
                              {contest?.customerInfo?.phone}
                            </td> */}
                              <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                                {contest?.department}
                              </td>
                              <td
                                className={
                                  contest?.status === "sample collected"
                                    ? " text-green-900 text-center text-sm font-medium p-2 m-2 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize"
                                    : contest?.status === "pending"
                                    ? " text-yellow-900 text-sm text-center font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-yellow-200 dark:text-yellow-900 capitalize"
                                    : contest?.status === "sampled transferred"
                                    ? " text-blue-900 text-sm text-center font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-900 capitalize"
                                    : contest?.status === "cancelled"
                                    ? " text-red-900 text-sm text-center font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                                    : " text-purple-900 text-sm text-center font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
                                }
                              >
                                {contest?.status}
                              </td>
                              <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                                {contest?.sampleId}
                              </td>

                              {/* <td className="whitespace-nowrap  text-left  px-3 py-4 text-sm text-gray-500">
                                {contest?.sampleId !== null ? (
                                  <div id='printbarcode' className="  h-16  scale-50 hover:scale-100 ">
                                    <Barcode
                                      options={"height:50px , width:10 "}
                                      value={contest?.sampleId}
                                    />
                                  </div>
                                ) : (
                                  "--"
                                )}
                              </td> */}
                              {contest?.sampleId !== null ? (
                                <td className="whitespace-nowrap  text-center  px-3 py-4 text-sm text-gray-500">
                                  <button
                                    type="button"
                                    onClick={() => printOne(contest?.sampleId)}
                                  >
                                    {" "}
                                    Print
                                  </button>
                                </td>
                              ) : (
                                <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                                  --
                                </td>
                              )}

                              {contest?.isConsentRequired ? (
                                <td
                                  className="whitespace-nowrap text-center px-3 pl-16 py-4 text-sm text-gray-500"
                                  onClick={() => consentForm(contest)}
                                >
                                  <a
                                    href="#"
                                    className="text-center text-primary-600 hover:text-primary-900"
                                  >
                                    <svg
                                      className="h-6 w-6"
                                      xmlns="http://www.w3.org/2000/svg"
                                      fill="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path d="M20 4h1a1 1 0 00-1-1v1zm-1 12a1 1 0 102 0h-2zM8 3a1 1 0 000 2V3zM3.293 19.293a1 1 0 101.414 1.414l-1.414-1.414zM19 4v12h2V4h-2zm1-1H8v2h12V3zm-.707.293l-16 16 1.414 1.414 16-16-1.414-1.414z" />
                                    </svg>
                                  </a>
                                </td>
                              ) : (
                                <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                                  N/A
                                </td>
                              )}
                            </tr>
                          ))
                        : ""}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div id="printAllBarcodes" className="hidden">
        {currentPostInPage.map((contest: any) =>
          contest?.sampleId !== null ? (
            <div className="p-16 m-16">
              <div id={contest?.sampleId} className="  h-12  scale-75  ">
                <Barcode
                  options={"height:50px , width:10 "}
                  value={contest?.sampleId}
                />
                <div class=" basis-1/2 justify-center">
                  <div class="basis-1/2">
                    <div class="text-xs">
                      {contest?.customerInfo?.appUserDisplayId}
                    </div>
                  </div>
                  <div class="basis-1/2">
                    <div class="text-xs">
                      {contest?.sampleType}
                      &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                      {contest?.department}
                    </div>
                  </div>
                  <div class="basis-1/2">
                    <div class="text-xs">
                      {contest?.customerInfo?.fullName}
                      &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                      {contest?.customerInfo?.gender}
                    </div>
                  </div>
                </div>
                <br></br>
                <br></br>
                <br></br>
                <br></br>
              </div>
            </div>
          ) : (
            <div></div>
          )
        )}
      </div>
    </>
  );
}
export default LabSampleCollection;
