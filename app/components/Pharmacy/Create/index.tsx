import { useState } from "react";
import CustomerDataComponent from "./CustomerData";
import LineItemsComponent from "./LineItems";

const CreateOrderComponent = () => {
  const [checkoutBtn, setCheckOutBtn] = useState<boolean>(false);

    return (
        <div className="bg-background overflow-y-scroll h-full scrollbar-hide">
        <div className="rounded-md overflow-auto scrollbar-hide shadow-md h-full bg-white m-4">
            <CustomerDataComponent checkoutBtn={checkoutBtn} />
            <LineItemsComponent />
        </div>
        </div>
    );
};

export default CreateOrderComponent;