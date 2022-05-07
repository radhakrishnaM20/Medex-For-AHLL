// @ts-nocheck
import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import itemService from "../../services/content.service";
import router from "next/router";
import Router from "next/router";

import {useRouter} from "next/router";
import conetnt from "../../services/content.service";



export default function EditItem() {

  const [itemStatus,setItemStatus] = useState(false);
  const [serviceData, setServiceData] = useState("");
  const [serviceGroup, setServiceGroup] = useState("");
  const [serviceGroupId, setServiceGroupId] = useState('');
  const [serviceSubGroup, setServiceSubGroup] = useState("");
  const [serviceSubGroupId, setServiceSubGroupId] = useState("");
  const [facility, setFacility] = useState("");
  const [facilityId, setFacilityId] = useState("");
  const [itemDetails, setItemDetails] = useState("");
  const [itemDetailsId, setItemDetailsId] = useState("");
  const [itemSpecification, setItemSpecification] = useState("");
  const [isActive, setIsActive] = useState("");
  const [serviceDataById, setServiceDataById] = useState();
  const router = useRouter()
  const [itemArrayData, setitemArrayData] = useState([serviceDataById]);


  const itemId: any = router.query?.itemId;

  console.log("ItemID", itemId)
  let filterSchema = {
    itemId: itemId
    
  }

  const getItemData =  async () => {
   const ItemData =  await conetnt.getItemServiceById(filterSchema)
    console.log(ItemData, `data from byId`)
    
    // setServiceDataById(JSON.parse(JSON.stringify(ItemData?.data?.serviceItem)))
    setServiceDataById(ItemData?.data?.serviceItem)


  }

  console.log(serviceDataById, `serviceDataById`)

  useEffect(() =>{
    getItemData()

  }, [])
  useEffect(() => {
    
      setServiceGroup(serviceDataById?.serviceGroup?.serviceGroupName)
      setServiceGroupId(serviceDataById?.serviceGroup?.serviceGroupId)
      setServiceSubGroup(serviceDataById?.serviceSubGroup?.serviceSubGroupName)
      setServiceSubGroupId(serviceDataById?.serviceSubGroup?.serviceSubGroupId)
        setFacility(serviceDataById?.facility?.facilityName)
        setFacilityId(serviceDataById?.facility?.facilityId)
        setItemDetails(serviceDataById?.itemDetails?.itemDetailsName)
        setItemDetailsId(serviceDataById?.itemDetails?.itemDetailsId)
        setItemSpecification(serviceDataById?.itemDetails?.itemDetailsSpecification)


  }, [serviceDataById])
  
  console.log(serviceDataById?.serviceGroup?.serviceGroupName,'serviceDataById')

  const { register, handleSubmit, formState : {errors} } = useForm({
      defaultValues : serviceDataById,
  });

  // const { errors } = formState;



  

// console.log(serviceGroup, `service`)

  let Schema: any = {
    itemId: itemId,
    serviceGroup: {
      serviceGroupId: serviceGroupId,
      serviceGroupName: serviceGroup,
    },
    serviceSubGroup: {
      serviceSubGroupId: serviceSubGroupId,
      serviceSubGroupName: serviceSubGroup,
    },
    itemDetails: {
      itemDetailsId: itemDetailsId,
      itemDetailsName: itemDetails,
      itemDetailsSpecification: itemSpecification,
    },
    facility: {
      facilityId: facilityId,
      facilityName: facility,
    },
    active: true,
  };
  
  const onSubmit = async (e: any) => {
    // e.preventDefault();
    // console.log(e, `data`)
    const objConirm = confirm("Are you sure want to continue ........");

    //  console.log(`ItemSchema`, Schema);
    if (objConirm) {
      try {
        await conetnt.createItemService(Schema).then((res) => {
          if (res.data.status === "Success" && res.data.message === "ok") {
            setItemStatus(true);
            setTimeout(() => {
              Router.push("../itemServiceList");
            }, 1000); 
          }
        });
      } catch (err) {
        console.log(err);
      }
    }
  };

  const OnServiceGroup = async (e: any) => {
    let val = e.target.options[e.target.options.selectedIndex].text;
    let serviceTypeVal = e.target.value;
    setServiceGroupId(serviceTypeVal);
    setServiceGroup(val); 
    
  };
  // console.log(serviceGroup)
  // console.log(Schema?.itemDetails?.itemDetailsId, `initial ......`)

  const OnSubGroup = async (e: any) => {
    let val = e.target.options[e.target.options.selectedIndex].text;
    let subGroupVal = e.target.value;
    setServiceSubGroupId(subGroupVal);
    setServiceSubGroup(val);  
  };

  const OnFacility = async (e: any) => {
    let val = e.target.options[e.target.options.selectedIndex].text;
    let subGroupVal = e.target.value;
    setFacilityId(subGroupVal);
    setFacility(val);   
  };

  const OnItemDetails = async (e: any) => {
    let val = e.target.options[e.target.options.selectedIndex].text;
    let subGroupVal = e.target.value;
    setItemDetailsId(subGroupVal);
    setItemDetails(val);   
  };

  const activehandler = (e: any) => {
    let isChecked = e.target.checked;
    setIsActive(isChecked);
  };

  const onHandleSubmit = (e :any) =>{
    console.log(errors, `-------------->`)

  }


  return (
    <>
      <div className="min-h-full flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Item Service
          </h2>
        </div>

        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
          <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
            <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
              <div>
                <label
                  htmlFor="ServiceType"
                  className="block text-sm font-medium text-gray-700"
                ></label>
                ServiceType Group
                <select
                value={serviceGroupId}

                  defaultValue={serviceGroupId}
                  id="serviceType"
                  onChange={(e) => OnServiceGroup(e)}
                   required = {true}

                  className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                >
                   <option value={serviceGroupId} hidden>{serviceGroup}</option>
                  <option value="">Select one</option>
                  <option value="12">ServiceType-1</option>
                  <option value="23">ServiceType-2</option>
                  <option value="34">ServiceType-3</option>
                </select>
                {errors.serviceType?.serviceName && (
                  <span className="invalid-feedback text-red-500">
                    Please select Service type
                  </span>
                )}
              </div>
              <div>
                <label
                  htmlFor="Sub-Group"
                  className="block text-sm font-medium text-gray-700"
                ></label>
                ServiceType sub-Group
                <select
                value={serviceSubGroupId}
                  id="Sub-Group"
                  // {...register("serviceType.subGroup", {
                  //   required: true,
                  // })}
                  onChange={(e) => OnSubGroup(e)}
                  required
                  className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                >  
                    <option value={serviceSubGroupId} hidden>{serviceSubGroup}</option>
                  <option value="">select one</option>
                  <option value="123">Sub-Group-1</option>
                  <option value="234">Sub-Group-2</option>
                  <option value="345">Sub-Group-3</option>
                </select>
                {errors.serviceType?.subGroup && (
                  <span className="invalid-feedback text-red-500">
                    Please select Service type
                  </span>
                )}
              </div>
              <div>
                <label
                  htmlFor="facility"
                  className="block text-sm font-medium text-gray-700"
                >
                  Facility
                </label>
                <select
                  id="facility"
                  defaultValue={Schema?.facility?.facilityId}
                  value={Schema?.facility?.facilityId}
                  // {...register("facility", {
                    
                  //   required: true,
                  // })}
                  required
                  onChange={(e) => OnFacility(e)}

                  className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                >
                 <option value={facilityId} hidden>{facility}</option>

                  <option value="">select one</option>
                  <option value="123">FacilityId-1</option>
                  <option value="112">FacilityId-2</option>
                  <option value="113">FacilityId-3</option>
                </select>
                {errors.facility && (
                  <span className="invalid-feedback text-red-500">
                    Please select Facility
                  </span>
                )}
              </div>
              <div>
                <label
                  htmlFor="itemDetails"
                  className="block text-sm font-medium text-gray-700"
                >
                  Item Details
                </label>
                <select
                  id="itemDetails"
                   defaultValue={Schema?.itemDetails?.itemDetailsId}
                  
                  // {...register("itemDetails", {
                  //   value: Schema?.itemDetails?.itemDetailsId,
                  //  required:true,

                  // })}
                  // value={itemDetailsId}
                  onChange={(e) => OnItemDetails(e)}

                  className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                >
                    <option value={itemDetailsId} hidden>{itemDetails}</option>
                  <option value="">select one</option>
                  <option value="234">ItemDetails-1</option>
                  <option value="456">ItemDetails-2</option>
                  <option value="765">ItemDetails-3</option>
                </select>
                {errors.itemDetails && (
                  <span className="invalid-feedback text-red-500">
                    Please select Item Details
                  </span>
                )}
              </div>

              <div>
                <label
                  htmlFor="ItemSpecification"
                  className="block text-sm font-medium text-gray-700"
                >
                  Item Specification
                </label>
                <div className="mt-1">
                  <input
                    id="ItemSpecification"
                    defaultValue={Schema?.itemDetails?.itemDetailsSpecification}
                    
                    
                    // {...register("itemDetails", {
                      
                    //  required:true,
  
                    // })}
                    required
                    onChange={(e) => setItemSpecification(e.target.value)}

                    placeholder="Item Specification"
                    type="Text"
                    className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  />
                  {errors.itemSpecification && (
                    <span className="invalid-feedback text-red-500">
                      Please Enter Item Specification
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    id="Active"
                    name="Active"
                    type="checkbox"
                    disabled
                    defaultChecked={true}
                    onChange={(e) => activehandler(e)}

                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  />
                  <label
                    htmlFor="Active"
                    className="ml-2 block text-sm text-gray-900"
                  >
                    Active
                  </label>
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  // onClick={onHandleSubmit}
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  update Item service
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
function defaultValues(defaultValues: any) {

  throw new Error("Function not implemented.");
}

