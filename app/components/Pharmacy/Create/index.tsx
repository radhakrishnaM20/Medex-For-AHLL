import CustomerDataComponent from "./CustomerData";
import LineItemsComponent from "./LineItems";

const CreateOrderComponent = () => {

    return (
        <div className="bg-background overflow-y-scroll h-full scrollbar-hide">
        <div className="rounded-md overflow-auto scrollbar-hide shadow-md h-full bg-white m-4">
            <CustomerDataComponent />
            <LineItemsComponent />
        </div>
        </div>
    );
};

export default CreateOrderComponent;