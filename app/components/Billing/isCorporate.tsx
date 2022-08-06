/* @ts-ignore */
import React, {useState} from "react";
import Modal from "../Billing/Modal";
import content from "../../services/content.service";
import employerSettings from "../../services/employer.service";
import facilityService from "../../services/facility.service";

import {useEffect} from "react";
import ViewItem from "./ViewItem";
import {useForm} from "react-hook-form";
import EmployerSettings from "./EmployerSettings";
import ViewCoorporatePackageItems from "./ViewCoorporatePackageItems";

const IsCorporate: any = ({
                              orderId,
                              loggedInUser,

                              setRateCardName,
                              isRetail,
                              setIsRetail,
                              rateCard,
                              ApiData,
                              isCorporateNames,
                              setTableItemData,
                              visitId,
                              rateCardId,
                              setRateCardId,
                              itemsOfSelectedRateCard,
                              setItemsOfSelectedRateCard,
                              optionHandler,
                              tableItemData,
                              employerDetails,
                              setSelectedEmployerDetails,
                              selectedEmployerDetails,
                              selectedEmployerSettings,
                              setSelectedEmployerSettings,
                              agreementLineItems,
                              corporateStatusFlag,
                              setcorporateStatusFlag,
                              setAgreementLineItems,
                              setItemPrice,
                          }: any) => {
    const [employeeDocuments, setEmployeeDocuments] = useState({});
    const [rateCards, setRateCards] = useState([]);
    const [selectemployerSettings, setSelectemployerSettings] = useState<any>([]);
    const [showModel, setShowModel] = useState(false);
    const [rateCardByRetail, setRateCardByRetail] = useState();
    const [agreementData, setAgreementData] = useState([]);
    const [lineItemData, setLineItemData] = useState([]);

    const getEmployerSettings = async () => {
        setRateCards([]);
        const EmployerSettings: any = await employerSettings.getEmployerSettings(
            orderId
                ? ApiData?.employerInfo?.employerId
                : selectedEmployerDetails.employeId
        );
        console.log(EmployerSettings, "EmployerSettings data of ratecard");
        let getRateCardFromCorporate: any = [];
        EmployerSettings?.data?.agreement?.map((card: any) =>
            getRateCardFromCorporate.push(card)
        );
        setSelectemployerSettings(EmployerSettings);
        setAgreementData(EmployerSettings?.data?.agreement);
        setRateCards(getRateCardFromCorporate);
        console.log(getRateCardFromCorporate, "ratecards in corp");
        console.log(
            selectemployerSettings,
            "selesected employer setting in set function"
        );
        // setEmployerDetails()
    };
    const getRetailRateCard = async () => {
        setRateCards([]);
        let getRateCardFromRetail: any = [];

        const getRateCardByRetail = await facilityService.getFacilityRateCardList(
            loggedInUser?.decodedTokenInfo?.facility?.facilityId
        );
        console.log(getRateCardByRetail, "rate card data by retial");
        setRateCardByRetail(getRateCardByRetail?.data);
        getRateCardByRetail?.data?.facility[0]?.rateCardInfo?.map((card: any) =>
            getRateCardFromRetail.push(card)
        );
        setRateCards(getRateCardFromRetail);
        console.log(getRateCardFromRetail, "ratecards in retail");
    };

    console.log(rateCards, `rateCards`);

    const rateCardHandler = (event: any) => {
        setTableItemData([]);
        const optionsData = optionHandler(event);

        setRateCardName(optionsData[0]);
        setRateCardId(optionsData[1]);
        getItemsOfRateCard(optionsData[1]);

            let lineItems = {
            itemId: "",
            itemName: "",
            itemCode: "string",
            itemDescription: "",
            itemType: "",
            inclusions: [],
            status: "",
            statusLog: [],
            unitPrice: "",
            price: 0,
            quantity: 1,
            group: {
                groupId: "",
                groupName: "",
            },
            subGroup: {
                subGroupId: "",
                subGroupName: "",
            },
            remarks: "string",
        };
        let lineItemsArray: any = [];
        agreementData.map((contest: any) => {
            if (optionsData[1] === contest?.agreementId) {
                setAgreementLineItems(contest);

                console.log(contest, "contest data in map");

                contest?.skus?.map((itemDetails: any) => {
                    lineItems = {
                        itemId: itemDetails?.skuId,
                        itemName: itemDetails?.skuName,
                        itemCode: itemDetails?.skuCode,
                        itemDescription: itemDetails?.skuDescription,
                        itemType: itemDetails?.skuType,
                        inclusions: itemDetails?.inclusions ? itemDetails?.inclusions : [],
                        status: "", // will be added in fulfillments
                        statusLog: [], // will be added in fulfillments
                        unitPrice: itemDetails?.skuPrice,
                        quantity: itemDetails?.quantity ? itemDetails?.quantity : 1,
                        price:
                            itemDetails?.skuPrice *
                            (itemDetails?.quantity ? itemDetails?.quantity : 1),
                        group: {
                            groupId: itemDetails?.skuGroup?.skuGroupId,
                            groupName: itemDetails?.skuGroup?.skuGroupName,
                        },
                        subGroup: {
                            subGroupId: itemDetails?.skuSubGroup?.skuSubGroupId,
                            subGroupName: itemDetails?.skuSubGroup?.skuSubGroupName,
                        },
                        remarks: "string",
                    };

                    lineItemsArray.push(lineItems);
                });
                setLineItemData(lineItemsArray);
                if (corporateStatusFlag) {
                    setTableItemData(lineItemsArray);
                }

                console.log(lineItemData, "line items after selecting rate card");
            }
        });
        setItemPrice(
            tableItemData.reduce(function (accumulator: any, item: any) {
                return (
                    Number(accumulator) +
                    Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)
                );
            }, 0)
        );
        console.log(tableItemData, "table item data in corporate");

        let objSelect: any;

        const selectedSettings = selectemployerSettings?.data?.agreement?.map(
            (card: any) => {
                if (card?.agreementId === optionsData[1]) {
                    setSelectedEmployerSettings(card);
                    return (objSelect = card);
                }
            }
        );
    };

    const fileHandler = async (event: any) => {
        const file = event.target.files;
        let reader = new FileReader();
        reader.readAsDataURL(file[0]);
        reader.onload = (e) => {
            const imageData = {file: e.target?.result};
            setEmployeeDocuments(imageData);
        };
    };

    const getItemsOfRateCard = async (rateCardId: any) => {
        const rateCardIdSchema = {
            rateCardId: rateCardId,
        };
        if (rateCardId) {
            const getItems = await content.getRateCardByFilter(rateCardIdSchema);
            setItemsOfSelectedRateCard(getItems?.data?.rateCard);
            setAgreementLineItems(getItems?.data?.rateCard);
        }
    };
    // console.log(itemsOfSelectedRateCard,"items of ")

    // useEffect(() => {
    //   getEmployerSettings();
    //   //getItemsOfRateCard();
    // }, [SeDetails.employeId]);
    console.log(corporateStatusFlag, "corporate flag");
    // useEffect(() => {
    //   getItemsOfRateCard();
    // }, [rateCardId]);

    useEffect(() => {
        if (corporateStatusFlag) {
            getEmployerSettings();
        } else {
            getRetailRateCard();
        }
    }, [
        corporateStatusFlag,
        selectedEmployerDetails.employeId,
        isRetail,
        loggedInUser?.decodedTokenInfo?.facility?.facilityId,
    ]);
    const isCorporateNamesHandler = (event: any) => {
        // getEmployerSettings();
        setRateCards([]);
        setItemsOfSelectedRateCard([]);
        setTableItemData([]);
        let isCorporateNamesText =
            event.target.options[event.target.options.selectedIndex].text;
        let isCorporateNamesId = event.target.value;
        getItemsOfRateCard(isCorporateNamesId);
        setSelectedEmployerDetails({
            employeId: isCorporateNamesId,
            employeName: isCorporateNamesText,
        });
    };

    console.log(isRetail, `retail`);

    const openModel = () => {
        setShowModel(true);
    };
    console.log(itemsOfSelectedRateCard, "itemsOfSelectedRateCard");

    const checkedhandler = (e: any) => {
        setTableItemData([]);
        setAgreementLineItems([]);
        let isChecked = e.target.checked;
        if (isChecked == true) {
            setcorporateStatusFlag(isChecked);
            setIsRetail(false);
            setTableItemData([]);
        }
        if (isChecked == false) {
            setcorporateStatusFlag(isChecked);
            setIsRetail(true);
            setTableItemData([]);
        }
    };
    // console.log(isRetail,corporateStatusFlag, `retail`)

    const retailcheckedhandler = (e: any) => {
        setAgreementLineItems([]);
        setTableItemData([]);
        setItemPrice(0);
        setSelectedEmployerSettings([]);
        let isChecked = e.target.checked;
        if (isChecked == true) {
            setIsRetail(isChecked);
            setcorporateStatusFlag(false);
            setTableItemData([]);
        }
        if (isChecked == false) {
            setIsRetail(isChecked);
            setcorporateStatusFlag(true);
            setTableItemData([]);
        }
    };
    console.log(rateCards, "rateCards1");
    console.log(agreementLineItems, "agreementLineItems");
    console.log(employerDetails?.employerId, "employer details");
    return (
        <div className="corporate_div">
            <div className="grid grid-cols-2 p-5 ">
                <div className="flex mt-5 items-center">
                    <div className="justify-between	px-6">
                        <input
                            disabled={orderId ? true : false}
                            id="comments"
                            aria-describedby="comments-description"
                            name="comments"
                            type="checkbox"
                            defaultChecked={
                                ApiData?.employerInfo?.employerId ? false : isRetail
                            }
                            checked={ApiData?.employerInfo?.employerId ? false : isRetail}
                            onChange={(e) => retailcheckedhandler(e)}
                            className="focus:ring-indigo-500 h-4 w-4 mr-1 s text-indigo-600 border-gray-300 rounded"
                        />{" "}
                        <label
                            htmlFor="comments"
                            className="font-medium text-gray-700 mt-3"
                        >
                            Is Retail:
                        </label>
                    </div>
                    <div>
                        <input
                            id="comments"
                            aria-describedby="comments-description"
                            name="comments"
                            type="checkbox"
                            disabled={orderId ? true : false}
                            checked={
                                ApiData?.employerInfo?.employerId ? true : corporateStatusFlag
                            }
                            defaultChecked={corporateStatusFlag}
                            onChange={(e) => checkedhandler(e)}
                            className="focus:ring-indigo-500 h-4 w-4 mr-1 s text-indigo-600 border-gray-300 rounded"
                        />{" "}
                        <label
                            htmlFor="comments"
                            className="font-medium text-gray-700 mt-3"
                        >
                            Is Corporate:
                        </label>
                    </div>

                    <div>
                        {ApiData?.employerInfo?.employerId || corporateStatusFlag ? (
                            <div className="corporate">
                                <select
                                    id="serviceType"
                                    defaultChecked={true}
                                    disabled={orderId ? true : false}
                                    // value={userInfo?.user?.appUserInfo?.employment == true ? "checked" : "unchecked"}
                                    onChange={(e) => isCorporateNamesHandler(e)}
                                    className=" m-2 block w-100 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                                >
                                    <option value="" hidden>
                                        {ApiData?.employerInfo?.employerName
                                            ? ApiData?.employerInfo?.employerName
                                            : "Select One"}
                                    </option>
                                    {employerDetails
                                        ? employerDetails?.map((employer: any, idx: any) => (
                                            <option value={employer?.employerId} key={idx}>
                                                {employer?.employerName}
                                            </option>
                                        ))
                                        : ""}
                                </select>
                            </div>
                        ) : (
                            ""
                        )}
                    </div>
                </div>
                {corporateStatusFlag ? (
                    <div className="flex mt-3 items-center">
                        <div className="file_select">
                            <div className="flex w-100  items-center justify-center bg-grey-lighter">
                                <label
                                    className="w-60 flex flex-col items-center px-3 py-4 bg-white text-blue rounded-lg shadow-lg tracking-wide uppercase border border-blue cursor-pointer ">
                                    <svg
                                        className="w-6 h-6"
                                        fill="currentColor"
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 20 20"
                                    >
                                        <path
                                            d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z"/>
                                    </svg>
                                    <span className="mt-2 text-sm">Select a file</span>
                                    <input
                                        type="file"
                                        className="hidden"
                                        onChange={(e) => fileHandler(e)}
                                    />
                                </label>
                            </div>
                        </div>
                        {/* <input type="file" name="select" id="select" className=" w-100 pl-1 mx-2 mb-3 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md" /> */}
                    </div>
                ) : (
                    ""
                )}
            </div>

            <div className="grid grid-cols-2 shadow-md p-5">
                <div className="flex mt-5 ml-4">
                    <div>
                        <label
                            htmlFor="ServiceType"
                            className="block text-sm font-medium text-gray-700 mt-2  align-baseline"
                        >
                            {" "}
                            Item Rate Card <span className="text-red-500">*</span> :
                        </label>
                    </div>
                    <div className="flex">
                        {/* {rateCard || orderId ? null : (
              <div className="w-4 h-4 mt-3 ml-2 border-b-2 border-gray-900 rounded-full animate-spin"></div>
            )} */}

                        <select
                            id="serviceType"
                            disabled={orderId ? true : false}
                            className=" block w-100 pl-3 mx-2 mb-3 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                            onChange={(e: any) => rateCardHandler(e)}
                        >
                            <option value="" hidden>
                                {ApiData?.rateCardInfo?.rateCardId
                                    ? ApiData?.rateCardInfo?.rateCardName
                                    : "Select One"}
                            </option>
                            {rateCards.length ? (
                                rateCards.map((context: any, idx: any) => {
                                    return (
                                        <option
                                            value={
                                                context?.agreementId
                                                    ? context?.agreementId
                                                    : context?.rateCardId
                                            }
                                            key={idx}
                                        >
                                            {context?.agreementName
                                                ? context?.agreementName
                                                : context?.rateCardName}
                                        </option>
                                    );
                                })
                            ) : (
                                <option value="">no data found</option>
                            )}
                        </select>
                        <a
                            onClick={openModel}
                            className="underline text-blue-800 mt-2 mr-2 cursor-pointer "
                        >
                            View Items
                        </a>
                    </div>
                </div>
            </div>

            <Modal
                title="AddItem"
                onClose={() => setShowModel(false)}
                show={showModel}
            >
                <ViewCoorporatePackageItems
                    itemsOfSelectedRateCard={itemsOfSelectedRateCard}
                    agreementLineItems={agreementLineItems}
                    rateCardId={rateCardId}
                    tableItemData={tableItemData}
                />
            </Modal>
        </div>
    );
};

export default IsCorporate;
