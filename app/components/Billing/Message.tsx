import { useState } from "react";
import { useForm } from "react-hook-form";
const Message = () => {
    const [message, setMessage] = useState( '' );
    const { register , handleSubmit , formState:{errors}} = useForm({
      mode : 'onSubmit'
    })
  const reasonHandler=(data:any)=>{
    console.log(data,"Reaon Data Handle")
  }
    return (
      <div className="w-full  px-5 py-3 border-t border-grey-200">
        <form onSubmit={handleSubmit(reasonHandler)}>
          <h5>Reason for cancel</h5>
        <textarea
          cols={50}
          rows={2}
           value={message}
           {...register("cancelReason" , {
            required:true
           })}
           placeholder="Enter a message"
           onChange={e => setMessage(e.target.value)}
         /> 
         
           {/* <textarea id="review" cols={50} rows={2}   
           {...register("cancelReason")}> </textarea> */}
         <p>{errors.cancelReason && (<span> {"Required Field"}</span>)}</p>
       
        <button type="submit">Check</button>
        </form>
      </div>
    );
  };
   export default Message;

