/* eslint-disable react-hooks/rules-of-hooks */
import React, { useState } from 'react'
import CardiologyDashboard from '../../components/Cardiology/CardiologyDashboard'
import { Tab, Tabs, TabList, TabPanel } from "react-tabs";
import "react-tabs/style/react-tabs.css";
import TabcardInProgress from '../../components/Cardiology/TabcardInProgress';


// import TabInProgress from '../../components/Cardiology';
import TabReportCompleted from '../../components/Cardiology/TabReportCompleted';
import TabToSignOffReports from '../../components/Cardiology/TabToSignOffReports';
import TabSignedOffReports from '../../components/Cardiology/TabSignedOffReports';

class TabNames {
  static ALL_RECORDS = "All Tests";
  static IN_PROGRESS = "In Progress";
  // static CONDUCTION_COMPLETED = "Conduction completed";
  static REPORT_COMPLETED = "Report Completed";
  static COMPLETE = "To Sign off";
  static COMPLETED="Signed Off"
}

function cardiologyDashboard() {
  const [tabs, setTabs] = useState<any>([
    { name: TabNames.ALL_RECORDS, href: "#", current: true },
    { name: TabNames.IN_PROGRESS, href: "#", current: false },
    // { name: TabNames.CONDUCTION_COMPLETED, href: "#", current: false },
    { name: TabNames.REPORT_COMPLETED, href: "#", current: false },
    // { name: TabNames.COMPLETE, href: "#", current: false },
    { name: TabNames.COMPLETED, href: "#", current: false }
  ]);

  function onTabSelected(tab: any) {
    setTabs(
      tabs.map((t: any) => {
        t.current = t.name === tab.name;
        return t;
      })
    );
  }
  function classNames(...classes: any) {
    return classes.filter(Boolean).join(" ");
  }
  const renderSelectedTab = () => {
    const selectedTab = tabs.find((t: any) => t.current);
    switch (selectedTab.name) {
      case TabNames.ALL_RECORDS:
        return <CardiologyDashboard />;
      case TabNames.IN_PROGRESS:
        return <TabcardInProgress />;
      case TabNames.REPORT_COMPLETED:
        return <TabReportCompleted />;
      case TabNames.COMPLETE:
        return <TabToSignOffReports />;
        case TabNames.COMPLETED:
        return <TabSignedOffReports />;

        
    }
  };

  return (
    <div className="mx-auto h-full bg-background overflow-hidden grid grid-cols-8 gap-6 mb-4">
      <div className="col-span-8 sm:col-span-8 lg:col-span-8">
        <div className="text-left" style={{ minHeight: "350px" }}>
          <div>
            <div className="sm:hidden">
              <select
                id="tabs"
                name="tabs"
                className="block w-full rounded-md border-gray-300 focus:border-primary-500 focus:ring-primary-500"
                defaultValue={tabs.find((tab: any) => tab.current).name}
              >
                {tabs.map((tab: any) => (
                  <option key={tab.name}>{tab.name}</option>
                ))}
              </select>
            </div>
            <div className="hidden sm:block">
              <nav
                className="relative z-0 flex divide-x divide-gray-200 shadow"
                aria-label="Tabs"
              >
                {tabs.map((tab: any, tabIdx: any) => (
                  <a
                    key={tab.name}
                    onClick={() => onTabSelected(tab)}
                    className={classNames(
                      tab.current
                        ? "text-gray-900"
                        : "text-gray-500 hover:text-gray-700",
                      "group relative min-w-0 flex-1 overflow-hidden bg-white py-4 px-4 text-sm font-medium text-center hover:bg-gray-50 focus:z-10"
                    )}
                    aria-current={tab.current ? "page" : undefined}
                  >
                    <span>{tab.name}</span>
                    <span
                      aria-hidden="true"
                      className={classNames(
                        tab.current ? "bg-primary-500" : "bg-transparent",
                        "absolute inset-x-0 bottom-0 h-0.5"
                      )}
                    />
                  </a>
                ))}
              </nav>
            </div>
          </div>

          <div className="h-full">{renderSelectedTab()}</div>
        </div>
      </div>
    </div>
  );
};

export default cardiologyDashboard

// import React, { useState } from 'react'
// import RadilogyDashboard from '../../components/Radiology/RadilogyDashboard'
// import RadiologyReports from '../../components/Radiology/RadiologyReports';
// import TabInProgress from '../../components/Radiology/TabInProgress';


// /* eslint-disable react-hooks/rules-of-hooks */
// import CancellationOrdersDashboard from "../../components/Billing/CancellationOrdersDashboard";
// import { Tab, Tabs, TabList, TabPanel } from "react-tabs";
// import "react-tabs/style/react-tabs.css";
// import { CancellationDepositsDashboard } from "../../components/Billing/CancellationDepositsDashboard";
// import CustomOrdersApproval from "../../components/Billing/CustomOrdersApprovalDashboard";
// import EmiApprovalDashboard from "../../components/Billing/EmiApprovalDashboard";
// import TabReportCompleted from '../../components/Radiology/TabReportCompleted';
// import TabToSignOffReports from '../../components/Radiology/TabToSignOffReports';
// import TabSignedOffReports from '../../components/Radiology/TabSignedOffReports';

// class TabNames {
//   static ALL_RECORDS = "All Tests";
//   static IN_PROGRESS = "In Progress";
//   // static CONDUCTION_COMPLETED = "Conduction completed";
//   static REPORT_COMPLETED = "Report Completed";
//   static COMPLETE = "To Sign off";
//   static COMPLETED="Signed Off"
// }

// function radilogyDashboard() {
//   const [tabs, setTabs] = useState<any>([
//     { name: TabNames.ALL_RECORDS, href: "#", current: true },
//     { name: TabNames.IN_PROGRESS, href: "#", current: false },
//     // { name: TabNames.CONDUCTION_COMPLETED, href: "#", current: false },
//     { name: TabNames.REPORT_COMPLETED, href: "#", current: false },
//     // { name: TabNames.COMPLETE, href: "#", current: false },
//     { name: TabNames.COMPLETED, href: "#", current: false }
//   ]);

//   function onTabSelected(tab: any) {
//     setTabs(
//       tabs.map((t: any) => {
//         t.current = t.name === tab.name;
//         return t;
//       })
//     );
//   }
//   function classNames(...classes: any) {
//     return classes.filter(Boolean).join(" ");
//   }
//   const renderSelectedTab = () => {
//     const selectedTab = tabs.find((t: any) => t.current);
//     switch (selectedTab.name) {
//       case TabNames.ALL_RECORDS:
//         return <RadilogyDashboard />;
//       case TabNames.IN_PROGRESS:
//         return <TabInProgress />;
//       case TabNames.REPORT_COMPLETED:
//         return <TabReportCompleted />;
//       case TabNames.COMPLETE:
//         return <TabToSignOffReports />;
//         case TabNames.COMPLETED:
//         return <TabSignedOffReports />;

        
//     }
//   };

//   return (
//     <div className="mx-auto h-full bg-background overflow-hidden grid grid-cols-8 gap-6 mb-4">
//       <div className="col-span-8 sm:col-span-8 lg:col-span-8">
//         <div className="text-left" style={{ minHeight: "350px" }}>
//           <div>
//             <div className="sm:hidden">
//               <select
//                 id="tabs"
//                 name="tabs"
//                 className="block w-full rounded-md border-gray-300 focus:border-primary-500 focus:ring-primary-500"
//                 defaultValue={tabs.find((tab: any) => tab.current).name}
//               >
//                 {tabs.map((tab: any) => (
//                   <option key={tab.name}>{tab.name}</option>
//                 ))}
//               </select>
//             </div>
//             <div className="hidden sm:block">
//               <nav
//                 className="relative z-0 flex divide-x divide-gray-200 shadow"
//                 aria-label="Tabs"
//               >
//                 {tabs.map((tab: any, tabIdx: any) => (
//                   <a
//                     key={tab.name}
//                     onClick={() => onTabSelected(tab)}
//                     className={classNames(
//                       tab.current
//                         ? "text-gray-900"
//                         : "text-gray-500 hover:text-gray-700",
//                       "group relative min-w-0 flex-1 overflow-hidden bg-white py-4 px-4 text-sm font-medium text-center hover:bg-gray-50 focus:z-10"
//                     )}
//                     aria-current={tab.current ? "page" : undefined}
//                   >
//                     <span>{tab.name}</span>
//                     <span
//                       aria-hidden="true"
//                       className={classNames(
//                         tab.current ? "bg-primary-500" : "bg-transparent",
//                         "absolute inset-x-0 bottom-0 h-0.5"
//                       )}
//                     />
//                   </a>
//                 ))}
//               </nav>
//             </div>
//           </div>

//           <div className="h-full">{renderSelectedTab()}</div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default radilogyDashboard

