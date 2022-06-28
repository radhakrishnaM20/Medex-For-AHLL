import { useState } from "react";
import { useForm } from "react-hook-form";
import handler from "../../pages/api/hello";
const Message = ({ reason, setReason }: any) => {
  // const { register , handleSubmit , formState:{errors}} = useForm({
  //   mode : 'onSubmit'
  // })
  const handler = (e: any) => {
    // e.preventDefaiult()
    setReason(e.target.value)
  }
  return (
    <div className="w-full  px-5 py-3 border-t border-grey-200 space-y-3">
      {/* <form onSubmit={handleSubmit(reasonHandler)}> */}
      <h5 className="text-lg font-semibold">Reason for cancel<sup><b className="text-red-400">*</b></sup></h5>
      <textarea
        cols={50}
        rows={2}
        value={reason}
        placeholder="Enter a Reasons for Cancelation"
        onChange={(e) => handler(e)}
        className="rounded-md"
      />

      {/* <textarea id="review" cols={50} rows={2}   
           {...register("cancelReason")}> </textarea> */}
      {/* <p>{errors.cancelReason && (<span> {"Required Field"}</span>)}</p> */}

      {/* <button type="submit">Check</button> */}
      {/* </form> */}
    </div>
  );
};
export default Message;

