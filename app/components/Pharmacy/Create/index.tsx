import CustomerDataComponent from "./CustomerData";
import LineItemsComponent from "./LineItems";

const CreateOrderComponent = () => {

    return (
        <div className="bg-background overflow-y-scroll h-full scrollbar-hide">
        <div className="rounded-md shadow-md h-max bg-white m-4">
            <CustomerDataComponent />
            <LineItemsComponent />
        </div>
        </div>
    );
};

export default CreateOrderComponent;