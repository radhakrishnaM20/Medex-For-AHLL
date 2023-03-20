import { useState, useEffect, useCallback } from "react";
import { MedexOrderStatus, MedexOrderType } from "../../models/MedexOrder";
import DepositPackageSlider from "./DepositPackageSlider";
import { DepositStatus } from "../../models/MedexOrder";
import iamService from "../../services/iam.service";
import TaxModel from "../Billing/TaxModal";
import ConsultationForm from "../Billing/ConsultationForm";
import ordersService from "../../services/orders.service";
import TrackApprovalsSlider from "../Billing/TrackApprovalsSlider";

const ItemsList = ({
  tableItemData,
  setTableItemData,
  ApiData,
  setApiSchemaData,
  setHideCancel,
  hidecancel,
  depositId,
}: any) => {
  const [show, setShow] = useState(false);
  const [priceOfItemForCustom, setPriceOfItemForCustom] = useState<any>();

  const [sliderInclusions, setSliderInclusions] = useState([]);
  const [open, setopen] = useState(false);
  const [selectedTaxGroup, setSelectedTaxGroup] = useState<any>();
  const [approvalListOrders, setApprovalListOrders] = useState<any>();
  const [showApprovalsSlider, setShowApprovalsSlider] = useState(false);

  const openTaxModal = () => {
    setopen(true);
  };

  console.log(tableItemData, "hidecancelItemList");

  console.log(ApiData, "tableItemData while adding in items");

  let isEditable = ApiData?.status === MedexOrderStatus.OPEN || ApiData?.status === MedexOrderStatus.NEW;
  console.log(isEditable, "Custom is editable check");

  console.log(tableItemData, "table item data from auto fill");

  const deleteItems = async (itemId: any, e: any) => {
    e.preventDefault();

    if (tableItemData.length > 1) {
      let newTableItemData = tableItemData.filter(
        (value: any) => value.itemId !== itemId
      );
      setTableItemData(newTableItemData);
    } else {
      alert("you can not delete all items...!");
    }
  };

  console.log(depositId, "depp");

  const quantityIncrementhanler = async (idx: any, itemId: any) => {
    if (itemId === tableItemData[idx].itemId) {
      tableItemData[idx].quantity = tableItemData[idx]?.quantity + 1;
      tableItemData[idx].price =
        tableItemData[idx].unitPrice * tableItemData[idx].quantity;
      tableItemData[idx].netValue =
        tableItemData[idx].unitPrice * tableItemData[idx].quantity;
      getTaxData();
    }
    setTableItemData([...tableItemData]);
  };

  const quantityDecrementhanler = async (idx: any) => {
    if (tableItemData[idx].quantity > 1) {
      tableItemData[idx].quantity = tableItemData[idx]?.quantity - 1;
      tableItemData[idx].price =
        tableItemData[idx].unitPrice * tableItemData[idx].quantity;
      tableItemData[idx].netValue =
        tableItemData[idx].unitPrice * tableItemData[idx].quantity;
      getTaxData();
    }
    setTableItemData([...tableItemData]);
  };

  const checkBoxHandler = (e: any, context: any, idx: any) => {
    if (e.target.checked) {
      tableItemData.map((items: any, idx: any) => {
        if (items.itemId === context.itemId) {
          tableItemData[idx].isCancelled = true;
          setTableItemData([...tableItemData]);
        }
      });
    } else {
      tableItemData.map((items: any, idx: any) => {
        if (items.itemId === context.itemId) {
          tableItemData[idx].isCancelled = false;
          setTableItemData([...tableItemData]);
        }
      });
    }
  };
  const getTaxData = async () => {
    if (tableItemData.length > 0) {
      console.log("calling in condition");
      let tempTableItemData = [...tableItemData];
      const taxGroups = (await iamService.getTaxGroups())?.data?.taxGroups;

      console.log(taxGroups, "tax groups form iam");

      tempTableItemData?.map((data: any) => {
        if (data?.itemType == "package") {
          let totalPackageTaxAmount = 0,
            totalPackageNetAmount = 0;

          data.inclusions.map((inc: any) => {
            console.log(inc, "inc data for inclusion");
            const { taxAmount, taxGroup } = getTaxAmount(inc, taxGroups);
            console.log({ taxAmount, taxGroup }, `getTaxAmount`);
            totalPackageTaxAmount += taxAmount;
            totalPackageNetAmount += taxAmount + inc.skuPrice;

            data.taxGroup = taxGroup;
            console.log(
              totalPackageNetAmount,
              totalPackageTaxAmount,
              "getting total amount dor rax"
            );
          });

          data.taxAmount = totalPackageTaxAmount;
          // data.netValue = totalPackageNetAmount;
        } else {
          const { taxAmount, taxGroup } = getTaxAmount(data, taxGroups);
          data.taxAmount = taxAmount;
          data.netValue = data.price + taxAmount;
          data.taxGroup = taxGroup;
          console.log(taxAmount, "tax amount calculatin");
        }
        setTableItemData(tempTableItemData);
      });
      // data.inclusions?.map((inc:any)=>{
      //   const { taxAmount, taxGroup } = getTaxAmount(inc, taxGroups);
      //   totalPackageTaxAmount += taxAmount;
      //   totalPackageNetAmount += taxAmount + inc.price;
      //   tempTableItemData[0].taxGroup=taxGroup
      //   tempTableItemData[0].taxAmount = totalPackageTaxAmount;
      //   console.log(totalPackageNetAmount,totalPackageTaxAmount,taxAmount,"tax in inclusion")
      // })
    }
  };

  useEffect(() => {
    getTaxData();
    console.log("calling in useEffect");
    console.log("api data in useEffect ", tableItemData);
    if (ApiData?.skus) {
      ApiData.skus = tableItemData;

      setApiSchemaData(ApiData);
      console.log(tableItemData, "use effect table item data");
    }
  }, [tableItemData?.length]);

  const getTaxAmount = (contest: any, taxGroups: any) => {
    console.log(contest, "contest comming in getTaxs");
    const taxGroup = taxGroups.find(
      (group: any) => group?.taxGroupId === contest?.taxGroup?.taxGroupId
    );

    console.log(taxGroup, "tax group info");

    let totalTaxPer = 0;
    taxGroup?.taxes?.forEach(
      (tax: any) => (totalTaxPer = totalTaxPer + tax.taxPercentage)
    );
    console.log(totalTaxPer, "total tax percentage");
    console.log(
      (contest?.price ? contest?.price : contest?.skuPrice) *
      (totalTaxPer / 100),
      taxGroup,
      "total tax percentage"
    );
    return {
      taxAmount:
        (contest?.price ? contest?.price : contest?.skuPrice) *
        (totalTaxPer / 100),
      taxGroup,
    };
  };

  console.log(tableItemData, "table item data out func");

  const settingTotalAmount = (e: any, contest: any, idx: any) => {
    setPriceOfItemForCustom(e.target.value);
    tableItemData.forEach((items: any) => {
      if (items.itemId === contest.itemId) {
        items.unitPrice = Number(e.target.value);
        items.price = items.quantity * items.unitPrice;
        items.netValue = items.quantity * items.unitPrice;
        console.log(items, "item of changed price");
      }
    });
    setTableItemData([...tableItemData]);

    console.log(ApiData?.lineItems, "api data in setting total amount");
  };
  console.log(ApiData, "api data in setting total amount");

  const showSlider = (contest: any) => {
    setShow(true);
    setSliderInclusions(contest?.inclusions);
  };
  const showTrackApprovalsSlider = async (e: any) => {
    const getApprovalsList = await ordersService
      .getApprovalLog(ApiData?.depositId)
      .then((res) => {
        console.log(res.data.approvalList, "approval list orders");
        setApprovalListOrders(res.data.approvalList.changeLog);
      });
    setShowApprovalsSlider(true);
  };

  return (
    <>
      <div className="flex flex-col border p-4">
        <div>
          <h1></h1>
        </div>
        {ApiData.depositStatus === DepositStatus.CANCELLATION_IN_PROGRESS ? (
          <div className="px-4 pb-2 flex justify-end">
            <button
              onClick={(e) => showTrackApprovalsSlider(e)}
              className="underline text-blue-800 mr-2 cursor-pointer"
            >
              Track Approval
            </button>
          </div>
        ) : null}

        <div className="overflow-x-auto scrollbar-hide sm:-mx-6 lg:-mx-8">
          <div className="align-middle inline-block min-w-full sm:px-6 lg:px-8">
            <div className="shadow overflow-hidden border-b border-gray-200 ">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-200">
                  <tr>
                    <th
                      scope="col"
                      className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                    >
                      S.NO
                    </th>
                    {/* {ApiData?.orderType === MedexOrderType.RETAIL ? (
                      <th
                        scope="col"
                        className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                      >
                        Rate Card
                      </th>
                    ) : null} */}

                    {/* {ApiData?.orderType ===
                    MedexOrderType.CORPORATE_AGREEMENT ? ( */}
                    {/* <th
                        scope="col"
                        className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                      >
                        Package Name
                      </th> */}
                    {/* ) : null} */}
                    <th
                      scope="col"
                      className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Item Name
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                    >
                      SKU Code
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Group
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Sub Group
                    </th>
                    {/* <th
                      scope="col"
                      className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                    >
                      ITEM Details
                    </th> */}
                    <th
                      scope="col"
                      className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                    >
                      UNIT PRICE
                    </th>

                    <th
                      scope="col"
                      className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                    >
                      QUANTITY
                    </th>

                    <th
                      scope="col"
                      className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                    >
                      PRICE
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                    >
                      TAX
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                    >
                      NET VALUE
                    </th>
                    {isEditable && (
                      <th
                        colSpan={2}
                        scope="col"
                        className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                      >
                        Actions
                      </th>
                    )}
                    <th></th>
                    {/* {depositId ?(): null} */}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {tableItemData ? (
                    tableItemData.map((contest: any, idx: any) => {
                      console.log(contest, ApiData?.orderType, "packageName");
                      console.log(ApiData, "apiiiiii");
                      console.log(contest, tableItemData, "for slider");
                      const message = "No items Added";
                      console.log(
                        ApiData?.lineItems?.filter(
                          (items: any) =>
                            items.itemId === contest?.itemId &&
                            items.isCancelled === true
                        )
                          ? true
                          : false,
                        ApiData?.orderType ===
                        MedexOrderType?.CORPORATE_AGREEMENT,
                        "bgcolor"
                      );
                      return (
                        <tr
                          key={idx}
                          className={
                            (ApiData?.status === MedexOrderStatus.OPEN ||
                              ApiData?.status === MedexOrderStatus.NEW) &&
                              ApiData?.orderType !==
                              MedexOrderType?.CORPORATE_AGREEMENT
                              ? ""
                              : (
                                ApiData?.orderType ===
                                  MedexOrderType?.CORPORATE_AGREEMENT ||
                                  ApiData?.lineItems?.filter(
                                    (items: any) =>
                                      items.itemId === contest?.itemId &&
                                      items.isCancelled === true
                                  )
                                  ? true
                                  : false
                              )
                                ? "bg-gray-100"
                                : ""
                          }
                        >
                          <td className=" px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            {idx + 1}
                          </td>
                          {ApiData?.orderType === MedexOrderType.RETAIL ? (
                            <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                              {contest?.rateCardName}
                            </td>
                          ) : null}

                          {/* {MedexOrderType.CORPORATE_AGREEMENT ===
                          ApiData?.orderType ? (
                            <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                              <div>
                                {contest.inclusions.length > 0 ? (
                                  <a
                                    // onClick={(e) => showSlider()}
                                    className="underline text-center text-grey-700 mt-2 mr-2 cursor-pointer"
                                  >
                                    {contest?.itemName}
                                  </a>
                                ) : (
                                  contest?.itemName
                                )}
                              </div>
                            </td>
                          ) : null} */}

                          <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            <div>
                              {contest.inclusions.length > 0 ? (
                                <a
                                  // onClick={(e) => showSlider(contest)}
                                  onClick={(e) => showSlider(contest)}
                                  className="underline text-center text-grey-700 mt-2 mr-2 cursor-pointer"
                                >
                                  {contest?.itemName}
                                </a>
                              ) : (
                                contest?.itemName
                              )}
                            </div>
                          </td>

                          <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            {contest?.itemCode}
                          </td>

                          <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            {contest?.group?.groupName}
                          </td>
                          <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            {contest?.subGroup?.subGroupName}
                          </td>
                          {/* <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            {contest?.item?.itemName
                              ? contest?.item?.itemName
                              : contest?.itemName}
                          </td> */}
                          <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            {contest?.unitPrice}
                          </td>

                          {/* <td className="px-2 py-4  text-center whitespace-nowrap text-sm text-gray-500">
                            <input
                              type="number"
                              disabled={
                                contest?.depositStatus ===
                                  DepositStatus.DEPOSITED ||
                                contest?.depositStatus ===
                                  DepositStatus.CANCELLATION_IN_PROGRESS ||
                                contest?.depositStatus ===
                                  DepositStatus.CANCELLED
                                  ? // depositId
                                    true
                                  : !isEditable
                              }
                              value={
                                contest?.unitPrice > 0
                                  ? contest?.unitPrice
                                  : null
                              }
                              //disabled={!isEditable}
                              className="w-24 py-1 px-2 text-center rounded-lg"
                              onChange={(e) => {
                                settingTotalAmount(e, contest, idx);
                              }}
                            />
                          </td> */}
                          <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            {depositId ||
                              contest?.itemType === "package" ||
                              ApiData?.depositStatus ===
                              DepositStatus.CANCELLATION_IN_PROGRESS ||
                              ApiData?.depositStatus ===
                              DepositStatus.CANCELLED ? null : (
                              <button
                                type="button"
                                onClick={() => quantityDecrementhanler(idx)}
                                className="inline-flex items-center mx-2 px-1.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-primary-300 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                              >
                                -
                              </button>
                            )}

                            {tableItemData[idx].quantity}

                            {depositId ||
                              contest?.itemType == "package" ||
                              ApiData?.depositStatus ===
                              DepositStatus.CANCELLATION_IN_PROGRESS ||
                              ApiData?.depositStatus ===
                              DepositStatus.CANCELLED ? null : (
                              <button
                                type="button"
                                onClick={() =>
                                  quantityIncrementhanler(idx, contest?.itemId)
                                }
                                className="inline-flex items-center mx-2 px-1.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-primary-300 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                              >
                                +
                              </button>
                            )}
                          </td>

                          <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            {Number(contest?.unitPrice) *
                              Number(tableItemData[idx]?.quantity)}
                          </td>
                          <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            <div className=" flex">
                              {Math.round(
                                Number(
                                  (contest?.taxAmount ? contest.taxAmount : 0)
                                )
                              )}
                              <div
                                className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                                data-tip="Open Tax"
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  className="h-3.5 w-3.5 ml-1"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  onClick={() => {
                                    openTaxModal();
                                    setSelectedTaxGroup(contest?.taxGroup);
                                  }}
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                  />
                                </svg>
                              </div>
                            </div>
                          </td>
                          <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            {console.log(contest.netValue, contest.taxAmount, tableItemData[idx].quantity, "deposit net value")}
                            {
                              contest?.netValue
                            }
                            {/* {tableItemData[idx].quantity > 1 ?Math.round(Number(contest.netValue) +(Number(
                              (contest?.taxAmount ? (contest.taxAmount * tableItemData[idx].quantity) : 0)))) : Math.round(Number(contest.netValue))
                            } */}
                          </td>

                          {/* <td
                            className="px-2 py-3 whitespace-nowrap  text-sm text-gray-600 "
                            colSpan={3}
                          >
                            {!depositId ? null : (
                              <button
                                onClick={(e) =>
                                  deleteItems(
                                    contest?.item?.itemId
                                      ? contest?.item?.itemId
                                      : contest?.itemId,
                                    e
                                  )
                                }
                                style={{
                                  pointerEvents: "initial",
                                }}
                              >
                                
                                <a href="#">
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
                              </button>
                            )}
                          </td> */}

                          {/* {  ApiData?.lineItems?.filter(
                              (items: any) =>
                                items.itemId === contest?.itemId &&
                                items.isCancelled === true
                            ) && hidecancel === false ? (
                              <td>
                                <input
                                  type="checkbox"
                                  disabled={contest?.isCancelled}
                                  checked={contest?.isCancelled}
                                  onClick={(e) =>
                                    checkBoxHandler(e, contest, idx)
                                  }
                                />
                              </td>
                            ) : (
                              <td>
                                <input
                                  type="checkbox"
                                  checked={contest?.isCancelled}
                                  onClick={(e) =>
                                    checkBoxHandler(e, contest, idx)
                                  }
                                />
                              </td>
                            )
                         
                          } */}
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

      <DepositPackageSlider
        show={show}
        setShow={setShow}
        inclusions={sliderInclusions}
        tableItemData={tableItemData}
        apiData={ApiData}
      // depositId={depositId}
      ></DepositPackageSlider>

      <TaxModel open={open} setOpen={setopen} taxGroup={selectedTaxGroup} />

      {/* <Slider
        show={show}
        setShow={setShow}
        tableItemData={tableItemData}
      ></Slider> */}
      <TrackApprovalsSlider
        show={showApprovalsSlider}
        setShow={setShowApprovalsSlider}
        approvalListOrders={approvalListOrders}
      />
    </>
  );
};
export default ItemsList;
