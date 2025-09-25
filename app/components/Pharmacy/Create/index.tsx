import CustomerDataComponent from "./CustomerData";
import LineItemsComponent from "./LineItems";

const CreateOrderComponent = () => {

    return (
        <div className="bg-white">
        <div className="rounded-md overflow-auto shadow-md h-max bg-white m-2">
            <CustomerDataComponent />
            <LineItemsComponent />
        </div>
        </div>
    );
};

export default CreateOrderComponent;