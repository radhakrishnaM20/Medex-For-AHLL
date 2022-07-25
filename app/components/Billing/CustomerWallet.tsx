import axios from "axios";
import ahllWalletService from "../../services/walletService.service";


const CustomerWallet = ()=>{
    const checkData = async ()=>{
        const data = await ahllWalletService.getAllWalltes().then((res)=>{
            console.log(res,"Dataaa")
        });

    }
    return(
        <>
        <div>hello</div>
        <button onClick={checkData}>Check Data</button>
        </>
    )
}
export default CustomerWallet;
