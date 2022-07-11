import React from "react";
import ViewBills from "../../components/billsupportDashboard/ViewBills";
function viewBills() {
  return (
    <div>
      <ViewBills />
    </div>
  );
}

// export async function getStaticProps() {
//   const router = useRouter();
//   console.log(router.query, "router locatin");
//   //   return {
//   //     props: {},
//   //   };
// }

export default viewBills;
