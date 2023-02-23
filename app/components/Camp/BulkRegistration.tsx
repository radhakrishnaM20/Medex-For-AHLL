import React, { useEffect } from "react";
import { useState } from "react";
import * as XLSX from "xlsx";
import Model from "../Billing/Modal";
import { useForm, Controller } from "react-hook-form";
import SingleRegistration from "./SingleRegistration";
import campService from "../../services/camp.service";
import Select from "react-select";
import AlertMesseages from "./SingleRegistration";

// import resume from '../assets/data/resume.pdf';

function BulkRegistration() {
  const {
    handleSubmit,
    control,
    getValues,
    reset,
    formState: { errors },
  } = useForm();
  const [tableData, setTableData] = useState([]);
  const [selectedFile, setSelectedFile] = useState();
  const [showTableData, setShowTableData] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [singleRegistrationData, setSingleRegistrationData] = useState({});
  const [campList, setCampList] = useState([]);
  const [invalidEmployeeDataList, setInvalidEmployeeDataList] = useState([]);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);

  const [schemaData, setSchemaData] = useState<any>([])
  const [schemaForOrder, setSchemaForOrder] = useState<any>([])

  let schemaGeneralDetails;
  let permanentAddress;
  let tempSchemaData: any;
  let schemaEmployerInfo;

  const processData = (dataString: any) => {
    const dataStringLines = dataString.split(/\r\n|\n/);
    const headers = dataStringLines[0].split(
      /,(?![^"]*"(?:(?:[^"]*"){2})*[^"]*$)/
    );

    const list: any = [];
    for (let i = 1; i < dataStringLines.length; i++) {
      const row = dataStringLines[i].split(
        /,(?![^"]*"(?:(?:[^"]*"){2})*[^"]*$)/
      );
      if (headers && row.length == headers.length) {
        const obj: any = {};
        for (let j = 0; j < headers.length; j++) {
          let d: any = row[j];
          console.log("dddddddddddd", d)
          if (d.length > 0) {
            if (d[0] == '"') d = d.substring(1, d.length - 1);
            if (d[d.length - 1] == '"') d = d.substring(d.length - 2, 1);
          }
          if (headers[j]) {
            obj[headers[j]] = d;
          }
        }

        if (Object.values(obj).filter((x) => x).length > 0) {
          list.push(obj);
        }
      }
      if (list?.length) {
        addDataFromExcel(list)
        orderSchemaForExcelData(list)
      }


      console.log(list, 'list of obj')




    }
  };


  const addDataFromExcel = (list: any) => {
    console.log(list, 'list in for loop')
    const invalidDataList: any = [];
    const validDataList: any = [];
    const schemaForRegistration: any = []
    for (let i = 0; i < list?.length - 1; i++) {
      if (
        !list[i]?.PhoneNo?.length ||
        !list[i]?.AgreementName.length ||
        !list[i]?.DateOfBirth?.length ||
        !list[i]?.Email?.length ||
        !list[i]?.FirstName?.length ||
        !list[i]?.EmpCode?.length
      ) {
        invalidDataList.push(list[i]);

      } else {
        validDataList.push(list[i]);

        schemaGeneralDetails = {
          title: list[i].Salutation,
          mobileNumber: list[i].PhoneNo,
          altMobileNumber: "",
          firstName: list[i].FirstName,
          lastName: list[i].LastName,
          middleName: list[i].MiddleName,
          age: "",
          ageDay: "",
          ageMonth: "",
          ageYear: "",
          dobInEpoch: "",
          gender: list[i].Gender,
          dob: list[i].DateOfBirth,
          bloodGroup: "",
          WorkSector: "",
          citizenship: "",
          incomeGroup: "",
          isCurrentAddressPermanent: true,
          isConsentGiven: "",
          isDateAuthentic: "",
          communication: {
            emailId: list[i].Email,
          }
        };
        permanentAddress = {
          address: list[i].Address,
          location: "",
          area: list[i].Area,
          city: list[i].City,
          state: list[i].State,
          country: "",
          pincode: "",
        };
        schemaEmployerInfo = {
          employerName: "",
          employeeId: list[i].EmpCode,
          employerId: "",
          documents: "",
        };

        tempSchemaData = {
          appUserInfo: {
            ...schemaGeneralDetails,
            permanentAddress: permanentAddress,
          },
          employerInfo: schemaEmployerInfo,
        };
        // const addToSchemaData:any=[]
        schemaForRegistration.push(tempSchemaData)
        // schemaData.push({...tempSchemaData})

        console.log("tempSchema", tempSchemaData)
        console.log("schemaGeneralDetails", schemaGeneralDetails)
        console.log("permanentAddress", permanentAddress)

      }

    }

    setTableData(validDataList);
    setSchemaData(schemaForRegistration)
  }

  const orderSchemaForExcelData = (list: any) => {
    let schemaDataForOrder: any = [];
    for (let i = 0; i < list?.length - 1; i++) {
      const ordersSchema = {
        orderDisplayId: "",
        clientId: "",
        status: "",
        orderId: "",
        customerInfo: {
          medexUID: "",
          appUserId: "",
          appUserDisplayId: "",
          fullName: list[i].FirstName + " " + list[i].MiddleName + " " + list[i].LastName,
          dobInEpoch: list[i].DateOfBirth,
          gender: list[i].Gender,
          email: list[i].Email,
          phone: list[i].PhoneNo,
          address: list[i].Address,
          // fdeFeedback:"",
        },
        facilityInfo: {
          facilityId: "",
          facilityName: "",
        },
        referralInfo: {
          clientId: "",
          referralId: "",
          referralType: "",
          referralName: "",
          referralTypeId: "",
          contactInfo: {
            email: "",
            phoneNumber: 0,
            address: "",
          }
        },

        employerInfo: {
          employeeId: list[i].EmpCode,
          employerId: "",
          employerName: "",
          documents: [], //selectedEmployerSettings?.documents ? selectedEmployerSettings?.documents : blobUrl,
          employerAddress: "",
        },
        rateCardInfo: {
          rateCardId: "",
          rateCardName: "",
        },
        agreementInfo: {
          agreementId: "",
          agreementName: list[i].AgreementName,
          sponsorshipPercent: "",
        },
        changelog: [],
        lineItems: [],

        totalAmount: 0,

        employerToPay: 0,
        customerToPay: 0,
        amountPaid: 0,
        openInfo: {
          openedAt: 0,
          openedBy: "",
          description: "",
        },
        closedInfo: {
          closedAt: 0,
          closedBy: "",
          description: "",
        },
        cancelInfo: {
          cancelledAt: 0,
          cancelledBy: "",
          cancelReason: "",
          description: "",
        },
        refundInfo: {
          refundMode: "",
          refundAmount: 0,
          refundedAmount: 0,
          bankDetails: {
            accountName: "",
            accountNo: "",
            ifsc: "",
            supportingDocuments: [],
          },
          upiDetails: {
            upiId: "",
          },
        },
        payments: [],
        supportedDocuments: [],
        orderType: "",
        medexorderId: "",
        checkoutId: "",
        rejectInfo: {
          rejectedAt: 0,
          rejectedBy: "",
          rejectedReason: "",
          description: "",
        },
        sponsorInfo: {
          sponsorName: "",
          sponsorAmount: 0,
          emiDocuments: [],
          instructions: ""
        },

        customPriceRemarks: "",

        valueTransferInfo: {
          lineItems: [],
          rejectInfo: {
            rejectedAt: 0,
            rejectedBy: "",
            rejectedReason: "",
            description: "",
          },
        }
      };
      tempSchemaData = { ordersSchema };
      schemaDataForOrder.push(tempSchemaData)
    }
    setSchemaForOrder(schemaDataForOrder)
  }

  console.log("shcemaData for Order",schemaForOrder)


  console.log("schemaData for registrion", schemaData)

  useEffect(() => {
    getCamps();
  }, []);



  const getCamps = async () => {
    const getCampList = await campService.getCampCollection();
    setCampList(getCampList?.data?.campCollection);
  };
  console.log("campList", campList);

  const handleFileUpload = (e: any) => {
    setSelectedFile(e.target.files[0]);

    const files = e.target.files[0];

    console.log("fileName", e.target.files[0]);
    const reader = new FileReader();
    reader.onload = (evt: any) => {
      /* Parse data */
      const bstr = evt.target.result;
      const wb = XLSX.read(bstr, { type: "binary" });
      /* Get first worksheet */
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      /* Convert array of arrays */
      const data = XLSX.utils.sheet_to_csv(ws);
      processData(data);
      console.log("DDDDDDDDDDDDDDDDDDDDDDDDD", data);
    };
    reader.readAsBinaryString(files);
  };

  // const convertToJson = async (data: any) => {
  //   console.log("data",data)
  //   const rows: any = [];
  //   data.map(async (row: any) => {
  //     console.log("rowDaya", row)
  //   });
  //   setTableData(rows)
  //   return rows
  // }

  const modelOpen = (e: any) => {
    setShowModal(true);
  };

  const modelClose = (e: any) => {
    setShowModal(false);
  };

  const showTable = (e: any) => {
    setShowTableData(true);
  };


  const exportToCSV = () => {
    var table = [
      [
        "Sr No",
        "AgreementName",
        "PackageName",
        "CenterName",
        "Salutation",
        "FirstName",
        "MiddleName",
        "LastName",
        "DateOfBirth",
        "Gender",
        "PhoneNo",
        "Address",
        "Area",
        "City",
        "State",
        "Email",
        "EmpCode",
        "Department",
        "Height",
        "Weight",
        "BloodPressure",
      ],
    ];
    const ws = XLSX.utils.aoa_to_sheet(table);
    const wb = XLSX.utils.book_new();
    const sheet1 = XLSX.utils.book_append_sheet(wb, ws, "Name of Sheet1");
    XLSX.writeFile(wb, "sampleExcelSheet.xlsx");
  };
  return (
    <div className="m-10 w-auto h-auto">
      <h1 className="bg-shadow-md bg-green-900 text-white p-6  h-20 text-center text-2xl  font-bold mb-20">
        Camp Activity
      </h1>
      <div className="md:flex md:items-center mb-6 ml-10">
        <button
          className="md:w-1/3 ml-40 mr-20  bg-shadow-md bg-green-900 text-white p-2  text-center font-bold mb-5"
          onClick={() => exportToCSV()}
        >
          Download Format
        </button>
        <button
          className=" md:w-1/3  bg-shadow-md bg-green-900 text-white p-2  text-center font-bold mb-5"
          onClick={() => exportToCSV()}
        >
          Agreement Format
        </button>
      </div>
      <div className="md:flex md:items-center mb-6">
        <div className="md:w-1/4">
          <label className="block text-gray-500 font-bold md:text-right mb-1 md:mb-0 pr-4">
            Camp Name
          </label>
        </div>
        <Controller
          render={({ field }) => (
            <Select
              {...field}
              id="campName"
              options={campList}
              getOptionLabel={(option: any) => option.campName}
              getOptionValue={(option) => option._id}
              className=" md:w-2/4 block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
            />
          )}
          name="campName"
          control={control}
          rules={{ required: true }}
        />
        {errors.campName && errors.campName.type === "required" && (
          <p role="alert" className="text-red-500 text-sm pt-3">
            Camp is required
          </p>
        )}
      </div>
      <div className="md:flex md:items-center mb-6">
        <div className="md:w-1/4">
          <label className="block text-gray-500 font-bold md:text-right mb-1 md:mb-0 pr-4">
            Upload Employee Details
          </label>
        </div>
        <input
          onChange={handleFileUpload}
          accept=".csv,.xlsx,.xls"
          className="form-control
    block
    md:w-2/4
    px-3
    py-1.5
    text-base
    font-normal
    text-gray-700
    bg-white bg-clip-padding
    border border-solid border-gray-300
    rounded
    transition
    ease-in-out
    m-0
    focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"
          type="file"
          id="formFile"
        />
      </div>
      {/* <div className="flex justify-center"> */}

      <div className="md:flex md:items-center mb-6">
        {/* <button className="md:w-2/4 bg-shadow-md bg-green-900 text-white p-2  text-center font-bold mb-5" onClick={showTable}>
          View Uploaded Data
        </button> */}
        <button className=" flex items-center ml-10 bg-shadow-md  bg-green-900 text-white p-2  text-center font-bold mb-5" onClick={() => setShowModal(true)} >
          Spot Registration
          {console.log(singleRegistrationData, "setSingleRegistrationData")}
          <SingleRegistration
            open={showModal}
            setOpen={setShowModal}
            setSingleRegistrationData={setSingleRegistrationData}
            tableData={tableData}
            setTableData={setTableData}
          />
        </button>
      </div>

      {/* </div> */}
      {/* {showTableData ? ( */}
      <div >
        <div className="flex flex-wrap -mx-3 mb-6 ">
          <div className="overflow-y-auto sm:-mx-6 lg:-mx-8">
            <div className="py-4 inline-block min-w-full sm:px-6 lg:px-8">
              <div className="overflow-hidden">
                <table className="min-w-full text-center">
                  <thead className="bg-shadow-md bg-green-900 text-white p-2  text-center font-bold">
                    <tr>
                      <th
                        scope="col"
                        className="text-sm font-medium text-white px-6 py-4"
                      >
                        SrNo.
                      </th>
                      <th
                        scope="col"
                        className="text-sm font-medium text-white px-6 py-4"
                      >
                        {/* 'Sr No','Agreement Name', 'Package Name', 'Center Name', 'Salutation', 'FirstName', 'MiddleName', 'LastName', 'Date Of Birth', 'Gender', 'PhoneNo', 'Address', 'Area', 'City', 'State', 'Email', 'EmpCode', 'Department', 'Height', 'Weight', 'Blood Pressure */}
                        Agreement Name
                      </th>
                      <th
                        scope="col"
                        className="text-sm font-medium text-white px-6 py-4"
                      >
                        Package Name
                      </th>
                      <th
                        scope="col"
                        className="text-sm font-medium text-white px-6 py-4"
                      >
                        Center Name
                      </th>
                      <th
                        scope="col"
                        className="text-sm font-medium text-white px-6 py-4"
                      >
                        Salutation
                      </th>
                      <th
                        scope="col"
                        className="text-sm font-medium text-white px-6 py-4"
                      >
                        FirstName
                      </th>
                      <th
                        scope="col"
                        className="text-sm font-medium text-white px-6 py-4"
                      >
                        MiddleName
                      </th>
                      <th
                        scope="col"
                        className="text-sm font-medium text-white px-6 py-4"
                      >
                        LastName
                      </th>
                      <th
                        scope="col"
                        className="text-sm font-medium text-white px-6 py-4"
                      >
                        Date Of Birth
                      </th>
                      <th
                        scope="col"
                        className="text-sm font-medium text-white px-6 py-4"
                      >
                        Gender
                      </th>
                      <th
                        scope="col"
                        className="text-sm font-medium text-white px-6 py-4"
                      >
                        PhoneNo
                      </th>
                      <th
                        scope="col"
                        className="text-sm font-medium text-white px-6 py-4"
                      >
                        {/* 'Address', 'Area', 'City', 'State', 'Email', 'EmpCode', 'Department', 'Height', 'Weight', 'Blood Pressure  */}
                        Address
                      </th>
                      <th
                        scope="col"
                        className="text-sm font-medium text-white px-6 py-4"
                      >
                        Area
                      </th>
                      <th
                        scope="col"
                        className="text-sm font-medium text-white px-6 py-4"
                      >
                        City
                      </th>
                      <th
                        scope="col"
                        className="text-sm font-medium text-white px-6 py-4"
                      >
                        State
                      </th>
                      <th
                        scope="col"
                        className="text-sm font-medium text-white px-6 py-4"
                      >
                        Email
                      </th>
                      <th
                        scope="col"
                        className="text-sm font-medium text-white px-6 py-4"
                      >
                        EmpCode
                      </th>
                      <th
                        scope="col"
                        className="text-sm font-medium text-white px-6 py-4"
                      >
                        Department
                      </th>
                      <th
                        scope="col"
                        className="text-sm font-medium text-white px-6 py-4"
                      >
                        Height
                      </th>
                      <th
                        scope="col"
                        className="text-sm font-medium text-white px-6 py-4"
                      >
                        Weight
                      </th>
                      <th
                        scope="col"
                        className="text-sm font-medium text-white px-6 py-4"
                      >
                        Blood Pressure
                      </th>
                      <th
                        scope="col"
                        className="text-sm font-medium text-white px-6 py-4"
                      >
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {console.log(tableData, "table data in map")}
                    {tableData?.map((item: any, idx: any) => (
                      <tr className="bg-white border-b">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {idx + 1}
                        </td>
                        <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                          {item.AgreementName}
                        </td>
                        <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                          {item.PackageName}
                        </td>
                        <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                          {item.CenterName}
                        </td>
                        <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                          {item.Salutation}
                        </td>
                        <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                          {item.FirstName}
                        </td>
                        <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                          {item.MiddleName}
                        </td>
                        <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                          {item.LastName}
                        </td>
                        <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                          {item.DateOfBirth}
                        </td>
                        <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                          {item.Gender}
                        </td>
                        <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                          {item.PhoneNo}
                        </td>
                        <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                          {item.Address}
                        </td>
                        <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                          {item.Area}
                        </td>
                        {/* 'City', 'State', 'Email', 'EmpCode', 'Department', 'Height', 'Weight', 'Blood Pressure  */}
                        <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                          {item.City}
                        </td>
                        <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                          {item.State}
                        </td>
                        <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                          {item.Email}
                        </td>
                        <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                          {item.EmpCode}
                        </td>
                        <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                          {item.Department}
                        </td>
                        <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                          {item.Height}
                        </td>
                        <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                          {item.Weight}
                        </td>
                        <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                          {item.BloodPressure}
                        </td>
                        <td className="text-sm text-gray-500 text-center  font-light ">
                          <div
                            className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                            data-tip="Delete"
                          >
                            <button>
                              <a href="#">
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  className="h-6 w-6 fill-error"
                                  viewBox="0 0 20 20"
                                >
                                  <path
                                    fillRule="evenodd"
                                    d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                              </a>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* ) : null} */}


      <AlertMesseages
        open={alertMessageStatus}
        setOpen={setAlertMessageStatus}
        message={alertMessage}
      />
    </div>
  );
}

export default BulkRegistration;
