import DataTableComponent from "./DataTable";
import DashboardHeader from "./Header/header";

const DashboardComponent = () => {

  return (
    <div className="flex flex-col gap-4 bg-background">
      <DashboardHeader />
      <div className="flex flex-col mb-4 px-4"><DataTableComponent /></div>
    </div>
  );
};

export default DashboardComponent;
