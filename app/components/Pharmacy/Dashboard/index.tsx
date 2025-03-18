import DataTableComponent from "./DataTable";
import DashboardHeader from "./Header/header";

const DashboardComponent = () => {


  return (
    <div className="flex flex-col gap-4 bg-background overflow-auto">
      <DashboardHeader />
      <div className="flex flex-col mb-4 px-4 flex-1 overflow-auto">
        <DataTableComponent />
      </div>
    </div>
  );
};

export default DashboardComponent;
