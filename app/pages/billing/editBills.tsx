import React from "react";
import EditBills from "../../components/Billing/EditBills";
function editbills() {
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

export default editbills;