import { NextPage } from "next";
import Router, { useRouter } from "next/router";
const Thankyou: NextPage = () => {
    const router = useRouter();
    return (
       
          <>
             <div className="mx-auto pt-6 sm:px-6 lg:px-8 h-full">
                <div className="mx-auto h-full">
                    <div className="bg-white px-4 py-4 shadow rounded-lg  text-center">
                    <h3 className="text-lg font-lg mb-3 text-green-500">Thank You For Uploading</h3>
                  <h3 className="text-lg font-lg">No Of Records Uploaded : {router.query.noofrecords}</h3>

             </div>
             </div>
             </div>
         
          </>
    )
}
export default Thankyou