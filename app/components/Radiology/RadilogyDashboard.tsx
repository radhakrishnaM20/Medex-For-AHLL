import Pagination from "../Billing/Pagination";
import React, { useEffect, useState } from "react";
import { paginateIndex } from "../Billing/ReUsableFunctions";
import Loader from "../Billing/Loader";
import Fuse from "fuse.js";
import router from 'next/router'

function RadilogyDashboard() {
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [postPerPage, setPostPerPage] = useState<number>(10);
  const [disablePrevious, setDisablePrevious] = useState(false);
  const [disableNext, setDisableNext] = useState(false);
  const [radiologyData, setRadiologyData] = useState([]);
  const [radiologyDataByFilter, setRadiologyDataByFilter] = useState([]);
  const [totalOrderscount, setTotalOrderCount] = useState(0);
  const [patientName,setPatientName]=useState("")
  const [labNumber,setLabNumber]=useState("")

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

  let indexOfLastPost = currentPage * postPerPage;
  let indexOfFirstPost = indexOfLastPost - postPerPage;
  let currentPostInPage = radiologyDataByFilter.slice(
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

  const filterOrderByName = (e: any,searchKey:string) => {

    if(searchKey=="labNumber"){
        setLabNumber(e.target.value)
    }else{
        setPatientName(e.target.value)
    }


   if(e.target.value.length > 0){
    const usingFuse = new Fuse(
      radiologyData,   
      {
        useExtendedSearch: true,
        keys: [
            searchKey,
        ],
      }
    );  
  

    let result = usingFuse.search((`^${e.target.value}`)).map((search) => search.item);
    
    setRadiologyDataByFilter([...result]);
    
  }else{
    setRadiologyDataByFilter(
          radiologyData
      );
    }
    paginate(1);
  };

  const clearFilter=()=>{
    setPatientName('')
    setLabNumber('')
    setRadiologyDataByFilter(radiologyData)
  }

  const tempRadiologyCollection: any = [
    {
      radiologyItemId: "456",
      status: "open",
      orderInfo: {
        orderId: "8234234asf9",
        orderDisplayId: 545242,
        orderType: {
          RETAIL: "retail",
        },
        orderClosedAt: 2342424523,
      },
      visitId: "e343242423",
      labNumber:23423423,
      fulfillmentId: "234234nl234234",
      fulfillmentDisplayId: 2342342,
      clientId: 2342342,
      facilityInfo: {
        facilityId: 23423423,
        facilityName: "Kondapur Facility",
        facilityType: "Kondapur",
      },
      customerInfo: {
        medexUID: "medex-342342",
        appUserId: "app-101",
        appUserDisplayId: 23423423,
        fullName: "Anusha",
        dobInEpoch: 23423423,
        gender: "Male",
        email: "niteshtagadghar3@gmail.com",
        phone: 8431185185,
        address: "Hyderabad",
        uhid: "234234nlk",
      },
      createdAt: 1678356485,
      sku: {
        itemId: "sku|b9b2e3dc-c7e8-478c-bb76-a7f20f2d5aae",
        itemName: "INTRA_ORALPERIAPICAL_RADIOGRAPH",
        itemCode: "RADIOGRAPHY - INTRA ORAL PERIAPICAL",
        itemDescription: "radiology",
        itemType: "radiology",
        serviceType: "radiology",
        sampleTypeInfo: {
          sampleTypeId: "",
          sampleTypeName: "",
        },
        departmentInfo: {
          departmentId: "department|ce7810f0-3d05-49e9-bc91-ea2981ae366a",
          departmentName: "Dental",
        },
        isHomeCollection: false,
        inclusions: [],
        status: "created",
        statusLog: [],
        unitPrice: 200,
        price: 200,
        priceAfterDiscount: 200,
        quantity: 1,
        group: {
          groupId: "medex_sku_group|7613744b-0add-4310-8e8c-7ce5050d375b",
          groupName: "Dental Procedure",
          sacNumber: "",
        },
        subGroup: {
          subGroupId:
            "medex_sku_sub_group|49dc2bab-0f3f-4819-a814-26e4f6a8ad47",
          subGroupName: "DENTAL XRAY",
        },
        isConsentRequired: false,
        isCombinedTest: false,
        remarks: "remarks",
        isCancelled: false, // Remove this, As we are maintaining status for each line item
        rateCardInfo: {
          rateCardId: "medex_rateCard|55e6dfb5-e973-4564-b7e4-e70c50b627d0",
          rateCardName: "Kondapur ratecard",
        },
        careProviderInfo: {
          careProviderId: "",
          careProviderName: "",
          specialityInfo: {
            specialityId: "",
            specialityName: "",
          },
          visitType: "new",
        },
        discountInfo: {
          isDiscountApplicable: false,
          discountPercent: 0,
        },
        targetFacilityInfo: {
          facilityId: "medex_facility|ea8105fb-69a4-4d8a-956e-dd8c15129d9b",
          facilityName: "Kondapur",
        },
        checked: false,
        taxAmount: 0,
        taxAfterDiscount: 0,
        netValue: 200, //total amount including tax ,without discount.
        totalAfterDiscount: 200, //total amount including tax, with discount.
      },
      notes: "notes",
    },
    {
      radiologyItemId: "456",
      status: "open",
      orderInfo: {
        orderId: "8234234asf9",
        orderDisplayId: 545242,
        orderType: {
          RETAIL: "retail",
        },
        orderClosedAt: 2342424523,
      },
      visitId: "e343242423",
      labNumber:234234255,
      fulfillmentId: "234234nl234234",
      fulfillmentDisplayId: 2342342,
      clientId: 2342342,
      facilityInfo: {
        facilityId: 23423423,
        facilityName: "Kondapur Facility",
        facilityType: "Kondapur",
      },
      customerInfo: {
        medexUID: "medex-342342",
        appUserId: "app-101",
        appUserDisplayId: 23423423,
        fullName: "Nitesh Tagadghar",
        dobInEpoch: 23423423,
        gender: "Male",
        email: "niteshtagadghar3@gmail.com",
        phone: 8431185185,
        address: "Hyderabad",
        uhid: "234234nlk",
      },
      createdAt: 1678356485,
      sku: {
        itemId: "sku|b9b2e3dc-c7e8-478c-bb76-a7f20f2d5aae",
        itemName: "INTRA_ORALPERIAPICAL_RADIOGRAPH",
        itemCode: "RADIOGRAPHY - INTRA ORAL PERIAPICAL",
        itemDescription: "radiology",
        itemType: "radiology",
        serviceType: "radiology",
        sampleTypeInfo: {
          sampleTypeId: "",
          sampleTypeName: "",
        },
        departmentInfo: {
          departmentId: "department|ce7810f0-3d05-49e9-bc91-ea2981ae366a",
          departmentName: "Dental",
        },
        isHomeCollection: false,
        inclusions: [],
        status: "created",
        statusLog: [],
        unitPrice: 200,
        price: 200,
        priceAfterDiscount: 200,
        quantity: 1,
        group: {
          groupId: "medex_sku_group|7613744b-0add-4310-8e8c-7ce5050d375b",
          groupName: "Dental Procedure",
          sacNumber: "",
        },
        subGroup: {
          subGroupId:
            "medex_sku_sub_group|49dc2bab-0f3f-4819-a814-26e4f6a8ad47",
          subGroupName: "DENTAL XRAY",
        },
        isConsentRequired: false,
        isCombinedTest: false,
        remarks: "remarks",
        isCancelled: false, // Remove this, As we are maintaining status for each line item
        rateCardInfo: {
          rateCardId: "medex_rateCard|55e6dfb5-e973-4564-b7e4-e70c50b627d0",
          rateCardName: "Kondapur ratecard",
        },
        careProviderInfo: {
          careProviderId: "",
          careProviderName: "",
          specialityInfo: {
            specialityId: "",
            specialityName: "",
          },
          visitType: "new",
        },
        discountInfo: {
          isDiscountApplicable: false,
          discountPercent: 0,
        },
        targetFacilityInfo: {
          facilityId: "medex_facility|ea8105fb-69a4-4d8a-956e-dd8c15129d9b",
          facilityName: "Kondapur",
        },
        checked: false,
        taxAmount: 0,
        taxAfterDiscount: 0,
        netValue: 200, //total amount including tax ,without discount.
        totalAfterDiscount: 200, //total amount including tax, with discount.
      },
      notes: "notes",
    },
    {
      radiologyItemId: "456",
      status: "open",
      orderInfo: {
        orderId: "8234234asf9",
        orderDisplayId: 545242,
        orderType: {
          RETAIL: "retail",
        },
        orderClosedAt: 2342424523,
      },
      visitId: "e343242423",
      labNumber:90882734,
      fulfillmentId: "234234nl234234",
      fulfillmentDisplayId: 2342342,
      clientId: 2342342,
      facilityInfo: {
        facilityId: 23423423,
        facilityName: "Kondapur Facility",
        facilityType: "Kondapur",
      },
      customerInfo: {
        medexUID: "medex-342342",
        appUserId: "app-101",
        appUserDisplayId: 23423423,
        fullName: "Rajat",
        dobInEpoch: 23423423,
        gender: "Male",
        email: "niteshtagadghar3@gmail.com",
        phone: 8431185185,
        address: "Hyderabad",
        uhid: "234234nlk",
      },
      createdAt: 1678356485,
      sku: {
        itemId: "sku|b9b2e3dc-c7e8-478c-bb76-a7f20f2d5aae",
        itemName: "INTRA_ORALPERIAPICAL_RADIOGRAPH",
        itemCode: "RADIOGRAPHY - INTRA ORAL PERIAPICAL",
        itemDescription: "radiology",
        itemType: "radiology",
        serviceType: "radiology",
        sampleTypeInfo: {
          sampleTypeId: "",
          sampleTypeName: "",
        },
        departmentInfo: {
          departmentId: "department|ce7810f0-3d05-49e9-bc91-ea2981ae366a",
          departmentName: "Dental",
        },
        isHomeCollection: false,
        inclusions: [],
        status: "created",
        statusLog: [],
        unitPrice: 200,
        price: 200,
        priceAfterDiscount: 200,
        quantity: 1,
        group: {
          groupId: "medex_sku_group|7613744b-0add-4310-8e8c-7ce5050d375b",
          groupName: "Dental Procedure",
          sacNumber: "",
        },
        subGroup: {
          subGroupId:
            "medex_sku_sub_group|49dc2bab-0f3f-4819-a814-26e4f6a8ad47",
          subGroupName: "DENTAL XRAY",
        },
        isConsentRequired: false,
        isCombinedTest: false,
        remarks: "remarks",
        isCancelled: false, // Remove this, As we are maintaining status for each line item
        rateCardInfo: {
          rateCardId: "medex_rateCard|55e6dfb5-e973-4564-b7e4-e70c50b627d0",
          rateCardName: "Kondapur ratecard",
        },
        careProviderInfo: {
          careProviderId: "",
          careProviderName: "",
          specialityInfo: {
            specialityId: "",
            specialityName: "",
          },
          visitType: "new",
        },
        discountInfo: {
          isDiscountApplicable: false,
          discountPercent: 0,
        },
        targetFacilityInfo: {
          facilityId: "medex_facility|ea8105fb-69a4-4d8a-956e-dd8c15129d9b",
          facilityName: "Kondapur",
        },
        checked: false,
        taxAmount: 0,
        taxAfterDiscount: 0,
        netValue: 200, //total amount including tax ,without discount.
        totalAfterDiscount: 200, //total amount including tax, with discount.
      },
      notes: "notes",
    },
    
  ];

  useEffect(() => {
    setRadiologyDataByFilter(tempRadiologyCollection);
    setRadiologyData(tempRadiologyCollection)
  }, []);

  const routeToRadiology=()=>{
    router.push('./radiology')
  }


  return (
    <div>
      <div className="p-4 pt-8 bg-surface pb-4">
        <div className="flex">
          <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-4">
            <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
              Mr No/Patient Name
            </label>
            <input
              value={patientName}
              className="max-w-sm w-80 focus:ring-primary-500  h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
              onChange={(e) => filterOrderByName(e,"customerInfo.fullName")}
              type="text"
            />
          </div>
          <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-4">
            <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
              Lab No
            </label>
            <input
              value={labNumber}
              className="max-w-sm w-80 focus:ring-primary-500 r h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
              onChange={(e) => filterOrderByName(e,"labNumber")}
              type="text"
            />
          </div>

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
          <div className="overflow-x-auto max-h-[42rem] border-b border-gray-200 sm:rounded-lg shadow-lg">
            <table className="w-full p-2 m-1 divide-gray-200">
              <thead className="w-full bg-gray-100">
                <tr className="">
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
                    Mr No
                  </th>
                  <th
                    scope="col"
                    className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                  >
                    Visit Id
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
                    Order Id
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
                    Created Date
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
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {(currentPage - 1) * postPerPage + (idx + 1)}
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item?.labNumber}
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.visitId}
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.customerInfo.fullName}
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.orderInfo.orderId}
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.sku.itemName}
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {mapOrderDate(item.createdAt)}
                      </td>
                      <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm font-medium">
                        <div
                          onClick={routeToRadiology}
                          className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible "
                        >
                          <a
                            href="#"
                            className="text-primary-600 hover:text-primary-900 transition duration-10 ease-in-out"
                            title="Open Bill"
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
                          </a>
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
  );
}

export default RadilogyDashboard;
