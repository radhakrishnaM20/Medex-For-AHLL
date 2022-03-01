import React from "react";
import EditBills from "../../components/Billing/EditBills";
function editBills() {
  return (
    <div>
      <EditBills />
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

export default editBills;
