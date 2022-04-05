import { Fragment, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import conetnt from "../../services/content.service";
import Router from "next/router";
import Image from "next/image";
import itemMaster from "../../services/content.service";

const EditItemMaster = ({ status, status2, ItemId }: any) => {
  const [itemData, setItemData] = useState([]);
  // const [status1, setStatus1] = useState(true);
  const [itemCode, setItemCode] = useState("");
  const [location, setLocation] = useState("");
  const [locationId, setLocationId] = useState("");
  const [price, setPrice] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [serviceName, setServiceName] = useState("");
  const [itemDetails, setItemDetails] = useState("");
  const [itemDetailsId, setItemDetailsId] = useState("");
  const [isActive, setIsActive] = useState(false);
  const [itemStatus, setItemStatus] = useState(false);
  const [serviceTy, setServiceTy] = useState([]);
  const [serviceValue, setServiceValue] = useState();
  const [doctorDetails, setDoctorDetails] = useState([]);
  const [diagnostics, setDiagnostics] = useState();

  const serviceData = async () => {
    const itemService: any = await itemMaster.getServiceType();

    console.log(itemService.data.serviceTypes);
    // itemService.map((res:any) =>{
    //    console.log(res.serviceType)
    setServiceTy(itemService?.data?.serviceTypes);
  };

  const itemDetailsList: any = [];

  useEffect(() => {
    serviceData();
  }, []);
  const getData = async () => {
    try {
      const GettingAxios = await itemMaster.getItemsData();
      //console.log(GettingAxios.data.ahllItems);
      setItemData(GettingAxios.data.ahllItems);
    } catch (error: any) {
      console.log(error.message);
    }
  };
  useEffect(() => {
    getData();
  }, []);

  function CheckValue(e:any){}

  const getDoctors = async () => {
    try {
      const GettingDoctors = await itemMaster.getDoctors();
      console.log(GettingDoctors.data.doctors);
      GettingDoctors.data.doctors.map((contest: any, idx: any) => {
        let servicetypescema = {
          itemId: contest?.doctorId,
          itemName: contest?.fullName,
          itemSpecification: " ",
        };
        itemDetailsList.push(servicetypescema);
      });

      setDoctorDetails(itemDetailsList);
      console.log(`doctorDetails :${JSON.stringify(itemDetailsList)}`);
    } catch (error: any) {}
  };

  console.log(doctorDetails, `doctors`);
  // useEffect(() => {
  //   getDoctors();
  //   getDiagnostics();
  // },[])
  const getDiagnostics = async () => {
    try {
      const GettingDoctors = await itemMaster.getDiagnostics();
      console.log(GettingDoctors.data.diagnostics, `diagnostics`);
      // setDiagnostics(GettingDoctors?.data?.diagnostics)
      GettingDoctors.data.diagnostics.map((contest: any, idx: any) => {
        let servicetypescema = {
          itemId: contest?.diagnosticsId,
          itemName: contest?.test_id,
          itemSpecification: " ",
        };
        itemDetailsList.push(servicetypescema);
      });
      setDoctorDetails(itemDetailsList);
    } catch (error: any) {}
  };

  let itemsArray: any = "";

  const compareId = itemData.map((item: any) => {
    if (ItemId == item?.itemId) itemsArray = item;
  });

  console.log(itemsArray);

  useEffect(() => {
    setServiceName(itemsArray?.serviceType?.serviceTypeName);
    setItemDetails(itemsArray?.itemDetails?.itemDetailsName);
    setItemDetailsId(itemsArray?.itemDetails?.itemDetailsId);
    setLocation(itemsArray?.location?.locationName);
    setPrice(itemsArray?.price);
    setLocationId(itemsArray?.location?.locationId);
    setServiceId(itemsArray?.serviceType?.serviceTypeId);
    setItemStatus(itemsArray?.active);
  }, [itemsArray]);
  const { register, handleSubmit, formState } = useForm({
    defaultValues: itemsArray,
  });
  const { errors, isDirty, touchedFields } = formState;
  const [itemArrayData, setitemArrayData] = useState([itemsArray]);
  let itemSchema: any;
  if (ItemId) {
    itemSchema = {
      itemId: ItemId,
      itemCode: itemCode,
      serviceType: {
        serviceTypeId: serviceId,
        serviceTypeName: serviceName,
      },
      itemDetails: {
        itemDetailsId: serviceName === "others" ? serviceId : itemDetailsId,
        itemDetailsName: itemDetails,
        itemDetailsSpecification: "Test",
      },
      location: {
        locationId: locationId,
        locationName: location,
      },
      price: price,
      active: isActive,
    };
  } else {
    itemSchema = {
      itemCode: itemCode,
      serviceType: {
        serviceTypeId: serviceId,
        serviceTypeName: serviceName,
      },
      itemDetails: {
        itemDetailsId: serviceName === "others" ? serviceId : itemDetailsId,
        itemDetailsName: itemDetails,
        itemDetailsSpecification: "Test",
      },
      location: {
        locationId: locationId,
        locationName: location,
      },
      price: price,
      active: isActive,
    };
  }


  const OnServiceType = async (e: any) => {
    let val = e.target.options[e.target.options.selectedIndex].text;
    let serviceTypeVal = e.target.value;
    let inx = e.target.options[e.target.options.selectedIndex].index;
    if (inx === 1) {
      getDoctors();
    }
    if (inx === 2) {
      getDiagnostics();
    }
    setServiceId(serviceTypeVal);
    setServiceName(val);
  };
  const onItemDetailsHandler = async (e: any) => {
    let val = e.target.options[e.target.options.selectedIndex].text;
    let itemTypeVal = e.target.value;

    setItemDetails(val);
    setItemDetailsId(itemTypeVal);
  };

  const locationHandler = async (e: any) => {
    let val = e.target.options[e.target.options.selectedIndex].text;
    let itemTypeVal = e.target.value;

    setLocation(val);
    setLocationId(itemTypeVal);
  };

  const onFormSubmit = async (e: any) => {
    // e.preventDefault();
    const objConirm = confirm("Are you sure want to continue ........");

    console.log(`ItemSchema`, itemSchema);
    if (objConirm) {
      try {
        await conetnt.createItemData(itemSchema).then((res) => {
          if (res.data.status === "Success" && res.data.message === "ok") {
            setItemStatus(true);
            setTimeout(() => {
              Router.push("../itemListMaster");
            }, 1000);
          }
        });
      } catch (err) {
        console.log(err);
      }
    }
  };

  console.log(itemsArray, "itemsArray");

  const activehandler = (e: any) => {
    let isChecked = e.target.checked;
    setIsActive(isChecked);
  };
  return (
    <Fragment>
      <div className="min-h-full flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <img
            className="mx-auto h-12 w-auto"
            src="https://tailwindui.com/img/logos/workflow-mark-indigo-600.svg"
            alt="Workflow"
          />
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            ITEM MASTER
          </h2>
        </div>

        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
          <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
            <form className="space-y-6" onSubmit={handleSubmit(onFormSubmit)}>
              <div>
                <label
                  htmlFor="serviceType"
                  className="block text-sm font-medium text-gray-700 flex"
                >
                  Service Type
                </label>

                <select
                  {...register("serviceType.serviceTypeName", {
                    required: "Please Select Service Type",
                  })}
                  id="serviceType"
                  disabled={status}
                  onChange={(e) => OnServiceType(e)}
                  // required={true}
                  className="mt-1 block w-full pl-3 pr-10 py-2 text-base bor  der-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                >
                  {/* {status2 ? (
                    <option>{itemsArray?.serviceType?.serviceTypeName}</option>
                  ) : (
                    <option>---select one---</option>
                  )} */}

                  {serviceTy ? (
                    serviceTy.map((res: any, idx: any) => {
                      return (
                        <option value={res?.serviceTypeId} key={idx}>
                          {res?.serviceType}
                        </option>
                      );
                    })
                  ) : (
                    <option value="">---select two---</option>
                  )}
                </select>
                {touchedFields && (
                  <div className="invalid-feedback text-red-500">
                    {errors.serviceTypeName?.message}
                  </div>
                )}
              </div>
              <div>
                <label
                  htmlFor="itemDetails"
                  className="block text-sm font-medium text-gray-700"
                >
                  Item Details
                </label>

                {serviceName === "others" ? (
                  <input
                    {...register("itemDetails.itemDetailsName", {
                      required: "Please Enter item Type",
                    })}
                    disabled={status}
                    onChange={(e) => setItemDetails(e.target.value)}
                    type="text"
                    placeholder={itemsArray?.itemDetails?.itemDetailsName}
                    // value={serviceId}
                    className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                  />
                ) : (
                  <select
                  {...register("itemDetails.itemDetailsName", {
                    required: "Please Select item Type",
                  })}
                  disabled={status}
                  onChange={(e) => onItemDetailsHandler(e)}
                  id="itemDetailsName"
                  className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                >
                  {status2 ? (
                    <option>{itemsArray?.itemDetails?.itemDetailsName}</option>
                  ) : (
                    <option value="">---select one---</option>
                  )}
                  {doctorDetails ? (
                    doctorDetails.map((res: any, idx: any) => {
                      return res?.itemName == "" ? (
                        ""
                      ) : (
                        <option value={res?.itemId} key={idx}>
                          {res?.itemName}
                        </option>
                      );
                    })
                  ) : (
                    <option value="">---select two---</option>
                  )}
                </select>
                )}

                

                {/* {serviceName === "diagnostics" ?
                (
                  <select
                  {...register("itemDetails.itemDetailsName", {
                    required: "Please Select item Type",
                  })}
                  disabled={status}
                  onChange={(e) => onItemDetailsHandler(e)}
                  id="itemDetailsName"
                  className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                >
                  {status2 ? (
                    <option>

                      {itemsArray?.itemDetails?.itemDetailsName}
                    </option>
                  ) : (
                    <option value="">---select one---</option>
                  )}
                  { diagnostics ? (
                  diagnostics.map((res: any, idx: any) => {
                    return (
                      <option value={res?.diagnosticsId} key={idx}>
                        {res?.test_id}
                      </option>
                    );
                  })
                ) : (
                  <option value="">---select two---</option>
                )}
                
                
              


             
              
                </select>
                ) : ""} */}

                <div className="invalid-feedback text-red-500">
                  {touchedFields && errors.itemDetailsName?.message}
                </div>
              </div>
              <div>
                <label
                  htmlFor="itemCode"
                  className="block text-sm font-medium text-gray-700"
                >
                  Item Code
                </label>
                <div className="mt-1">
                  <input
                    disabled={status}
                    type="text"
                    {...register("itemCode", {
                      required: "Please set itemCode",
                    })}
                    onChange={(e) => setItemCode(e.target.value)}
                    name="itemCode"
                    placeholder={itemsArray.itemCode}
                    className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                  />
                </div>
                <div className="invalid-feedback text-red-500">
                  {touchedFields && errors.itemCode?.message}
                </div>
              </div>
              <div>
                <label
                  htmlFor="location"
                  className="block text-sm font-medium text-gray-700"
                >
                  Location
                </label>
                <select
                  id="location"
                  {...register("location.locationName", {
                    required: "Please Select location",
                  })}
                  onChange={(e) => locationHandler(e)}
                  disabled={status}
                  className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                >
                  {status2 ? (
                    <option>{itemsArray?.location?.locationName}</option>
                  ) : (
                    <option value="">---select one---</option>
                  )}
                  <option value="Id1">Facility1</option>
                  <option value="medex_facility|b1963db5-d48a-4206-9b0c-3b584198edc2">AHLL Facility</option>
                  <option value="Id2">Facility2</option>
                  <option value="Id3">Facility3</option>
                </select>
                <div className="invalid-feedback text-red-500">
                  {touchedFields && errors.location?.message}
                </div>
              </div>

              <div>
                <label
                  htmlFor="price"
                  className="block text-sm font-medium text-gray-700 flex"
                >
                  Price
                </label>
                <div className="mt-1">
                  <input
                    disabled={status}
                    type="number"
                    {...register("price", {
                      required: "Please Set Price",
                    })}
                    onChange={(e) => setPrice(e.target.value)}
                    name="price"
                    placeholder={itemsArray?.price}
                    className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                  />
                </div>
                <div className="invalid-feedback text-red-500">
                  {touchedFields && errors.price?.message}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    disabled={status}
                    id="remember-me"
                    type="checkbox"
                    {...register("active", {
                      required: "Please Set active",
                    })}
                    defaultChecked={itemsArray.active}
                    value={itemsArray.active == true ? "checked" : "unchecked"}
                    onChange={(e) => activehandler(e)}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  />
                  <label
                    htmlFor="remember-me"
                    className="ml-2 block text-sm text-gray-900"
                  >
                    Active
                  </label>
                </div>
              </div>

              <div>
                {status2 ? (
                  <button
                    disabled={status}
                    style={{
                      backgroundColor: status ? "#6B7AA1" : "",
                      pointerEvents: status ? "none" : "initial",
                      color: status ? "lightgray" : "",
                    }}
                    type="submit"
                    //  onClick={onFormSubmit}
                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    Update Item
                  </button>
                ) : (
                  <button
                    disabled={status}
                    style={{
                      backgroundColor: status ? "#6B7AA1" : "",
                      pointerEvents: status ? "none" : "initial",
                      color: status ? "lightgray" : "",
                    }}
                    type="submit"
                    //  onClick={onFormSubmit}
                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    Add Item
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </Fragment>
  );
};
export default EditItemMaster;
