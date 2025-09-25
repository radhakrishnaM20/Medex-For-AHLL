import DataTableComponent from "./DataTable";
import DashboardHeader from "./Header/header";

const DashboardComponent = () => {


  return (
    <div className="flex flex-col bg-white overflow-auto">
      <DashboardHeader />
      <div className="flex flex-col">
        <DataTableComponent />
      </div>
    </div>
  );
};

export default DashboardComponent;
