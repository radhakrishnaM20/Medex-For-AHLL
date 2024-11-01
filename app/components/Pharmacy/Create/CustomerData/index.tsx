import { useEffect, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import { Button, Input, message } from "antd";

import { addProductsToOrder, tagUserToOrder } from "../../../../redux/slices/pharmacyorders";
import PharmacyOrdersService from "../../../../services/pharmacyOrders.service";
import { useAppDispatch, useAppSelector } from "../../../../redux/hooks";
import checkoutService from "../../../../services/checkout.service";
import { TransactionSource } from "../../../../models/MedexOrder";
import { AppDispatch, RootState } from "../../../../redux/store";
import { PharmacyOrdersObject } from "../../../../types";
import CustomerModal from "./CustomerModal";

import "antd/dist/antd.css";

const CustomerDataComponent = () => {
  const { TextArea } = Input;
  const [messageApi, contextHolder] = message.useMessage();
  const router: NextRouter = useRouter();
  // state variables
  const dispatch: AppDispatch = useAppDispatch();
  const { customerInfo, products } = useAppSelector(
    (state: RootState) => state.pharmacyOrders
  );
  const { decodedTokenInfo } = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  // component variables
  const [openCustomerModal, setOpenCustomerModal] = useState<boolean>(false);
  const [template, setTemplate] = useState<string>("");
  const pharmacyOrdersService = new PharmacyOrdersService();
  const InputFields: any[] = [
    { id: 1, label: "customer", title: "Customer", type: "input" },
    {
      id: 2,
      label: "invoiceAddress",
      title: "Invoice Address",
      type: "textarea",
    },
  ];

  useEffect(() => {
    setTemplate("");
    handleCustomerSelect(customerInfo);
  }, [customerInfo]);

  const handleCustomerSelect = (customerData: any): void => {
    if (Object.keys(customerData).length > 0) {
      // Format the address fields into a template string
      const templateVal = `Phone Number: ${
        customerData.phoneNumber || "N/A"
      }\nPincode: ${customerData.addressInfo.pincode || "N/A"}\nArea: ${
        customerData.addressInfo.area || "N/A"
      }\nCity: ${customerData.addressInfo.city || "N/A"}\nState: ${
        customerData.addressInfo.state || "N/A"
      }\nCountry: ${customerData.addressInfo.country || "N/A"}`;
      setTemplate(templateVal); // Set the template here
    }
  };

  function cancelOrderCreation(): void {
    dispatch(tagUserToOrder({}));
    dispatch(addProductsToOrder([]));
    router.push("/pharmacy/orders");
  }

  function clearCustomer(): void {
    dispatch(tagUserToOrder({}));
    dispatch(addProductsToOrder([]));
    setTemplate("");
  }

  function handleClearAndChange(val: string): void {
    if (val === "") {
      clearCustomer();
    }
  }

  function generateTotal(): number {
    let count: number = 0;
    products.forEach((product: any) => {
      count += (product.quantity * Number(product.mrp))
    });
    return count;
  }

  async function CreateOrder() {
    let payload: PharmacyOrdersObject = {
      clientId: "",
      facilityInfo: decodedTokenInfo.facility,
      transactionSource: TransactionSource.PHARMACY,
      orderRefId: "",
      lineItems: products,
      successCallback: "",
      failureCallback: "",
      webhookURL: pharmacyOrdersService.successCallback(),
      customerInfo: {
        customerId: customerInfo.phUserId,
        name: customerInfo.fullName,
        phoneNumber: customerInfo.phoneNumber,
        userInfo: customerInfo.userInfo,
      },
      checkoutAmount: generateTotal(),
      checkoutStatus: "Initiated",
      isAllowPartialPayment: false,
      totalDiscountAmount: 0,
      totalGSTAmount: 0,
    };
    ;
    let result = await pharmacyOrdersService.createOrder(payload);
    payload.orderRefId = result;
    payload.customerInfo = {
      appUserDisplayId: customerInfo.phUserId,
      fullName: customerInfo?.fullName,
      customerId: customerInfo.phUserId,
      firstName: customerInfo.userInfo.firstName,
      middleName: "",
      lastName: customerInfo.userInfo.lastName,
      email: "",
      age: 0,
      gender: "",
      address: "",
      phoneNumber: customerInfo?.phoneNumber,
    };
    payload.lineItems = products.map((item: any) => {
      let obj = {
        itemName: item.item_name,
        status: "created",
        itemType: "Registration",
        totalAfterDiscount: (item.quantity * item.mrp),
        netValue: (item.quantity * item.mrp)
      };
      return obj;
    })
    payload.successCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/pharmacy/orders/create?orderId=${result}`;
    payload.failureCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/pharmacy/orders/create?orderId=${result}`;
    let response = await checkoutService.paymentCheckoutCreate(payload);
    
    if (response) {
      let link = await checkoutService.connectRazorpaygateway(
        response?.data?.checkoutId,
        customerInfo?.phoneNumber,
        // apiSchemaData?.customerInfo?.email,
        customerInfo?.phUserId,
        customerInfo?.appUserId
      );
      router.push(link);
    }
  }

  return (
    <>
      {contextHolder}
      <div className="flex flex-col gap-4">
        <div className="flex justify-between items-center border-b-1 border-gray-200 p-4">
          <div className="text-2xl">New Order</div>
          <div className="flex items-center gap-4">
            <Button
              onClick={() => cancelOrderCreation()}
              className="rounded-md text-md h-10 font-semibold bg-white text-black border-white focus:border-white shadow-md"
            >
              Cancel
            </Button>
            <Button
              disabled={products.length === 0}
              onClick={() => CreateOrder()}
              className={`bg-[#00897B] border-[#00897B] text-md text-white font-bold rounded-md shadow-md ${
                products.length === 0 ? "opacity-50" : ""
              }`}
              style={{ height: "40px" }}
            >
              Checkout
            </Button>
          </div>
        </div>
        <div className="sm:w-2/3 md:w-2/3 lg:w-2/3 xl:w-1/2 flex flex-col gap-4 pl-4">
          {InputFields.map((inputField: any) => (
            <div
              key={inputField.id}
              className="flex items-center justify-between w-full"
            >
              <label htmlFor={inputField.label}>{inputField.title}</label>
              {inputField.type === "input" ? (
                <Input
                  id={inputField.label}
                  placeholder="Select Customer"
                  value={customerInfo.fullName || ""}
                  allowClear
                  onChange={(e: any) => handleClearAndChange(e.target.value)}
                  className="xl:w-80 lg:w-60 md:w-60 sm:w-52 border-gray-200 rounded-md"
                  onClick={() => {
                    Object.keys(customerInfo).length > 0
                      ? " "
                      : setOpenCustomerModal(true);
                  }}
                />
              ) : (
                <TextArea
                  value={template}
                  onChange={(e: any) => setTemplate(e.target.value)}
                  className="xl:w-80 lg:w-60 md:w-60 sm:w-52 rounded-md"
                  placeholder="Enter Invoice Address"
                  autoSize={{ minRows: 3, maxRows: 5 }}
                />
              )}
            </div>
          ))}
        </div>
      </div>
      <CustomerModal
        isModalOpen={openCustomerModal}
        setIsModalOpen={setOpenCustomerModal}
        messageApi={messageApi}
      />
    </>
  );
};

export default CustomerDataComponent;
