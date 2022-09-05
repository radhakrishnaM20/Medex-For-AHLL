//@ts-nocheck
import React, { useEffect, useState } from "react"
import { Combobox } from "@headlessui/react";
import skuservice from "../../services/sku.service";
import { useAppSelector } from "../../redux/hooks";
import employerSettings from "../../services/employer.service";

import { useRouter } from "next/router";
import DailogBox from "../Billing/DailogBox";
const Packages = () => {
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [open, setOpen] = useState(false);

  const [skuFilterList, setSkuFilterList] = useState([]);
  const [packageId, setPackageId] = useState()
  const [packageItems, setPackageItems] = useState([])
  const [packageName, setPackageName] = useState("")
  const [sponsorShipPercent, SetSponsorShipPercent] = useState(0);
  const [totalPackageAmount, setTotalPackageAmount] = useState(0)
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const router = useRouter();
  const Id = router.query.packageId;
  const packageData = async () => {
    if (Id?.length > 0) {
      const res = await employerSettings.getPackageByPackageId(Id)
      setPackageId(Id)
      console.log(res?.data?.Packages?.inclusions, `packageData`)
      setPackageItems(res?.data?.Packages?.inclusions)
      setPackageName(res?.data?.Packages?.packageName)
      //  setInstructions(res?.data?.Packages?.instructionsForBilling)
      SetSponsorShipPercent(res?.data?.Packages?.sponsorshipPercent)
      setTotalPackageAmount(res?.data?.Packages?.packageAmount)
    }

  }
  useEffect(() => {
    packageData()
  }, [router.query.packageId])

  const SkuList = async (e: any) => {
    const list = await skuservice.skuDataByTextOrCode(e.target.value);
    console.log(list, e.target.value, "data from text");
    setSkuFilterList(list?.data?.skus);
  };

  let packageItemsData: any
  const addFilteredItems = async (items: any) => {

    // packageItemsData.push(
    //   [...items]
    // )
    console.log(packageItemsData, `items123`)

    let compareId: any;
    let indx = 0;
    let itemStatus: boolean = false;
    {
      packageItems
        ? packageItems.map((res: any, idx: any) => {
          console.log(res?.itemId, items?.skuId, `add another`);
          compareId = res?.itemId;

          //console.log(res?.itemId === items?.itemInfo?.itemId , res?.rateCardId===items?.rateCardId , apiData?.orderType===MedexOrderType.RETAIL,"Retail");
          if (
            res?.itemId === items?.skuId &&
            res?.rateCardId === items?.rateCardId
          ) {
            itemStatus = true;
            const delconfirm = confirm("Item already Exists ...!");
            if (delconfirm) {
              //  packageItems[idx].quantity = packageItems[idx].quantity + 1;
            }
          } else if (res?.itemId === items.skuId) {
            itemStatus = true;
            const delconfirm = confirm("Item already Exists ...");
            if (delconfirm) {
              // packageItems[idx].quantity = packageItems[idx].quantity + 1;
            }
          }
        })
        : null;
      if (!itemStatus) {
        const group: any = {
          groupId: items?.skuGroup?.skuGroupId
            ? items?.skuGroup?.skuGroupId
            : items?.itemInfo?.group?.groupId,
          groupName: items?.skuGroup?.skuGroupName
            ? items?.skuGroup?.skuGroupName
            : items?.itemInfo?.group?.groupName,
        };
        const discountInfo = {
          isDiscountApplicable: items?.discountInfo?.isDiscountApplicable,
          discountType: items?.discountInfo?.discountType,
          maxDiscountCap: items?.discountInfo?.maxDiscountCap,
        };



        const subGroup = {
          subGroupId: items?.skuSubGroup?.skuSubGroupId
            ? items?.skuSubGroup?.skuSubGroupId
            : items?.itemInfo?.subGroup?.subGroupId,
          subGroupName: items?.skuSubGroup?.skuSubGroupName
            ? items?.skuSubGroup?.skuSubGroupName
            : items?.itemInfo?.subGroup?.subGroupName,
        };
        const targetFacilityInfo = {
          facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
          facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
        };

        let lineItem = {
          itemId: items?.skuId ? items?.skuId : items?.itemInfo?.itemId,
          itemName: items?.skuName ? items?.skuName : items?.itemInfo?.itemName,
          itemCode: items?.skuCode ? items?.skuCode : items?.itemInfo?.itemCode,
          itemDescription: items?.skuDescription
            ? items?.skuDescription
            : items?.itemInfo?.itemDescription,
          itemType: items?.skuType ? items?.skuType : items?.itemInfo?.itemType,
          inclusions: items?.inclusions ? items?.inclusions : [],
          unitPrice:


            items?.skuPrice,
          quantity: items?.skuQuantity ? items?.itemInfo?.itemQuantity : 1,
          price:
            items?.skuPrice * (items?.quantity ? items?.quantity : 1)
              ? items?.skuPrice * (items?.quantity ? items?.quantity : 1)
              : items?.itemInfo?.itemPrice *
              (items?.itemInfo?.quantity ? items?.itemInfo?.quantity : 1),
          group: group,
          subGroup: subGroup,
          discountInfo: discountInfo,
          targetFacilityInfo: targetFacilityInfo,
          remarks: "",
          isCancelled: false,
          taxInfo: items?.taxGroup?.taxGroupId,
        };


        packageItems.push(lineItem)
        setPackageItems([...packageItems]);

        //  console.log(packageItemsData, `packageItemsData`)
      }

    }




    console.log(packageItems, "packageItems while adding");
    return packageItems;
  };

  const deleteItems = async (itemId: any, e: any) => {
    // console.log(itemId,`deleteItems`)
    e.preventDefault();

    let newTableItemData = packageItems.filter(

      (value: any) => value.itemId !== itemId
    );

    setPackageItems(newTableItemData);
  };
  const settingTotalAmount = (e: any, contest: any, idx: any) => {
    //setPriceOfItemForCustom(e.target.value);
    if (e.target.value < 0) {
      e.target.value = 0;
    }

    packageItems.forEach((items: any) => {
      if (items.itemId === contest.itemId) {
        items.unitPrice = Number(e.target.value) ? Number(e.target.value) : 0;
        items.price = items.quantity * items.unitPrice;

      }
    });

    setPackageItems([...packageItems]);

  };
  useEffect(() => {

    if (packageItems && packageItems.length) {
      let packageAmount = packageItems?.reduce(
        (accumulator: any, item: any) => {
          return (
            Number(accumulator) + Number(item?.price ? item?.unitPrice : 0)
          );
        },
        0
      );
      setTotalPackageAmount(packageAmount);
    }

  }, [packageItems])
  console.log(packageItems, `packageItems`)

  const packageSchema = {
    packageId: packageId,
    packageName: packageName,
    // instructionsForBilling: instructions,
    sponsorshipPercent: Number(sponsorShipPercent),
    packageAmount: totalPackageAmount,
    inclusions: packageItems

  }

  const percentageHandler = (e: any) => {
    if (e.target.value > 100) {
      setTitleDatavalue("Please Enter value below 100 !");
      setOpen(true);
    } else
      if (e.target.value < 0) {
        setTitleDatavalue("Please Enter value greater than zero!");
        setOpen(true);
      } else {
        SetSponsorShipPercent(e.target.value)
      }
  }
  const packageSubmit = async () => {
    console.log(packageSchema, `packageSchema`)
    if (packageName === '' || undefined || '') {
      setTitleDatavalue("Please Enter package name!");
      setOpen(true);
    } else
      if (packageItems.length == 0 || undefined || "") {
        setTitleDatavalue("Please Add Items!");
        setOpen(true);
      }
      else
      if(totalPackageAmount === 0){
        setTitleDatavalue("Please Add price to items!");
        setOpen(true);
      } else {
          const res = await employerSettings.createPackage(packageSchema)
          if (res?.data?.status === "Success") {
            router.push("/corporate/packagesList")
          }
      }

  }

  return (
    <>

      <DailogBox
        open={open}
        setOpen={setOpen}
        titleDataValue={titleDataValue}
      />
      <form id="PackageSettings" name="testForm">


        {/*==============Test Design Agreement  Starts=============== */}
        <div className='rounded-lg align-middle  overflow-hidden m-5 my-5 bg-white  p-10'>
          <h3 className="text-2xl leading-6 pb-3 font-medium text-gray-600 ">Package Settings</h3>
          <div className='grid grid-cols-3 gap-16 rounded-lg align-middle  overflow-hidden  my-5 bg-white'>
            <div className="flex justify-start align-middle">
              <div>
                <div>
                  <label htmlFor="PackageName" className='block text-sm font-medium self-center text-gray-700 my-3'>Package Name : </label>
                </div>
                <input
                  type="text"
                  name="PackageName"
                  id="PackageName"
                  defaultValue={packageName}
                  value={packageName}
                  onChange={(e: any) => setPackageName(e.target.value)}
                  //  className={`${isFlag ? "shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md pointer-events-none" : "shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"}`}
                  placeholder="Package Name"
                  className="rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"

                />
              </div>
            </div>


            <div className='flex justify-start align-middle'>
              <div>
                <div>
                  <label htmlFor="percentage" className='block text-sm font-medium self-center text-gray-700 my-3'>Percentage : </label>
                </div>
                <input
                  type="number"
                  name="sponserPercentage"
                  id="sponserPercentage"
                  defaultValue={sponsorShipPercent}
                  value={sponsorShipPercent}
                  onChange={(e: any) => percentageHandler(e)}
                  // className={`${isFlag ? "shadow-sm  focus:ring-indigo-500 focus:border-indigo-500 block sm:text-sm border-gray-300 rounded-md pointer-events-none" : "shadow-sm  focus:ring-indigo-500 focus:border-indigo-500 block sm:text-sm border-gray-300 rounded-md"}`}
                  placeholder="Percentage"
                  className="rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"

                />
              </div>
            </div>
            <div className='flex justify-start align-middle'>
              <div>
                <div>
                  <label htmlFor="percentage" className='block text-sm font-medium self-center text-gray-700 my-3'>Package Price : </label>
                </div>
                <input
                  type="text"
                  name="PackagePrice"
                  id="PackagePrice"
                  value={totalPackageAmount}
                  defaultValue={totalPackageAmount}
                  onChange={(e: any) => SetSponsorShipPercent(e.target.value)}
                  className="rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"

                  // className={`${isFlag ? "shadow-sm  focus:ring-indigo-500 focus:border-indigo-500 block sm:text-sm border-gray-300 rounded-md pointer-events-none" : "shadow-sm  focus:ring-indigo-500 focus:border-indigo-500 block sm:text-sm border-gray-300 rounded-md"}`}
                  placeholder="Package Price"
                />
              </div>
            </div>

          </div>
        </div>
        {/*==============Test Design Agreement  Ends=============== */}

        <div className='h-auto overscroll-contain'>
          <div className='flex justify-start align-middle e'>  <label className='block ml-10 mb-5 self-center text-sm font-medium text-gray-700 uppercase'><span>search for Items</span></label></div>

          <div className="w-full items-center flex justify-between sm:grid-cols-3 py-5 ">
            <Combobox
              as="div"
              value=""
              onChange={(item: any) => {

              }}
            >
              {/* <Combobox.Label className="block text-sm font-medium text-gray-700">Assigned to</Combobox.Label> */}
              <div className="ml-12 mb-12 relative mt-1 sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer  focus:border-indigo-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md">

                <Combobox.Input

                  placeholder="Search Item......"
                  className="rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                  onChange={(e) => {
                    SkuList(e);
                  }}
                />

                <Combobox.Button

                  className="absolute inset-y-0 right-0 flex items-center rounded-r-md px-2 focus:outline-none"
                >
                  {/* <SelectorIcon
                    className="h-5 w-5 text-gray-400"
                    aria-hidden="true"
                  /> */}
                </Combobox.Button>
                <ul>
                  {skuFilterList.length > 0 && (
                    <Combobox.Options className=" absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                      {skuFilterList.map((item: any, idx) => (
                        <Combobox.Option
                          key={item?.itemId}
                          value={item}

                        >
                          {({ active, selected }) => (
                            <>
                              <li
                                onClick={() => {
                                  addFilteredItems(item);
                                }}
                              >
                                <div className="flex overflow-x-auto ">
                                  <span

                                  >
                                    {item?.skuName}
                                    <p className="text-xs">{item?.skuCode}</p>
                                  </span>

                                </div>
                              </li>


                            </>
                          )}
                        </Combobox.Option>
                      ))}
                    </Combobox.Options>
                  )}
                </ul>
              </div>
            </Combobox>



          </div>

        </div>
        {/****************** rate Card Items In Single Rate Card Table Starts ************************* */}
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="sm:flex sm:items-center">
            <h3 className="text-2xl leading-6 pb-3 font-medium mx-3 text-gray-600 ">Items</h3>
          </div>
          <div className="mt-8 flex flex-col">
            <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
              <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
                <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                  <table className="min-w-full divide-y divide-gray-300">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                          S.NO
                        </th>
                        <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                          Item Name
                        </th>
                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                          Price
                        </th>
                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                          service Group
                        </th>
                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                          service Sub Group
                        </th>
                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                          Quantity
                        </th>
                        <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {packageItems ? (
                        packageItems?.map((contest: any, idx: any) => {

                          return (
                            <tr
                              key={idx}
                              className={

                                "bg-gray-100"

                              }
                            >
                              <td className=" px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {idx + 1}
                              </td>




                              <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                <div>
                                  {contest?.item?.itemName
                                    ? contest?.item?.itemName
                                    : contest?.itemName}
                                </div>



                              </td>

                              <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">

                                <input
                                  type="text"
                                  defaultValue={0}
                                  value={contest?.unitPrice}

                                  className="w-24 py-1 px-2 rounded-lg"
                                  onChange={(e) => {
                                    settingTotalAmount(e, contest, idx);
                                  }}
                                />

                              </td>
                              <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                <div>{contest?.group?.groupName}</div>


                              </td>


                              <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                <div>
                                  {contest?.subGroup?.subGroupName}(Sub-Group )
                                </div>

                              </td>




                              <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                1
                              </td>

                              <td
                                className="px-2 py-3 whitespace-nowrap  text-sm text-gray-600 "
                                colSpan={3}
                              >


                                <a href="#"
                                  onClick={(e) =>
                                    deleteItems(
                                      contest?.item?.itemId
                                        ? contest?.item?.itemId
                                        : contest?.itemId,
                                      e
                                    )
                                  }
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-6 w-6"
                                    viewBox="0 0 20 20"
                                    fill="#E83A14"
                                  >
                                    <path
                                      fillRule="evenodd"
                                      d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                                      clipRule="evenodd"
                                    />
                                  </svg>
                                </a>


                              </td>



                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td className="pl-5 pr-5 pb-5 text-end block text-md font-large text-gray-800 sm:mt-px sm:pt-4">
                            No Items Added
                          </td>
                        </tr>
                      )}
                    </tbody>

                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>



        <div className='flex justify-end p-5 '>
          <button
            type="button"
            onClick={(e) => packageSubmit()}
            className="relative inline-flex items-center bg-indigo-600 py-2 pl-3 pr-4 border border-transparent rounded-l-md shadow-sm text-white"

          >{packageId ? "update package" : "Add Package"}
          </button>
        </div>

      </form>
    </>
  )
}

export default Packages