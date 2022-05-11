
import AHLLBilling from "../../services/ahllbilling.service";

//================ GetServiceByStaus Function Starts=============//

export const getServiceStatus = async (id: any, facilityId: any) => {
    const orderStatus = await AHLLBilling.getOrderByStatus(id, facilityId).then((response) => {
        if (response.status === 200 && response.statusText === 'OK') {
            const responseData = JSON.parse(JSON.stringify(response.data));
            return responseData;
        }
    })
    return orderStatus;
}
//================  GetServiceByStaus Function Ends=============//


//================ Pagination Function starts=============//

export const paginateIndex = (currentPage:any ,postPerPage:any , gettingData:any)=>{
    let indexOfLastPost = currentPage * postPerPage;
    let indexOfFirstPost = indexOfLastPost - postPerPage;
    let currentPost = gettingData.slice(indexOfFirstPost, indexOfLastPost);
    return currentPost;
}
//================ Pagination Function Ends=============//


//================ Option text and value  Function starts=============//

export const  optionHandler = (event:any)=>{
        const optionText = event.target.options[event.target.options.selectedIndex].text;
        const optionValue = event.target.value;
        return [optionText , optionValue];
}
//================ Option text and value  Function Ends=============//
