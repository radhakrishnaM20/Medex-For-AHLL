import ordersService from "../../services/orders.service";

//================ GetServiceByStaus Function Starts=============//
export const getServiceStatus = async (id: any, facilityId: any) => {
  const orderStatus = await ordersService.getOrderByStatus(id, facilityId).then(
    (response) => {
      if (response.status === 200) {
        const responseData = JSON.parse(JSON.stringify(response.data));
        return responseData;
      }
    }
  );
  return orderStatus;
};
//================  GetServiceByStaus Function Ends=============//

//================ get Orders By order Id  Function Starts { Still Didint Use The Code In Main  }=============//
export const getOrdersByOrderId = async (orderId: any, facilityId: any) => {
  const getOrderByOrderId = await ordersService.getOrderByOrderId(
    orderId,
    facilityId
  ).then((res) => {
    if (res.status === 200 && res.statusText === "OK") {
      const responseData = JSON.parse(JSON.stringify(res.data));
      return responseData;
    }
  });
  return getOrderByOrderId;
};
//================ get Orders By order Id  Function Ends  { Still Didint Use The Code In Main  }=============//

//================ Pagination Function starts=============//
export const paginateIndex = (
  currentPage: any,
  postPerPage: any,
  gettingData: any
) => {
  let indexOfLastPost = currentPage * postPerPage;
  let indexOfFirstPost = indexOfLastPost - postPerPage;
  let currentPost = gettingData
    ? gettingData?.slice(indexOfFirstPost, indexOfLastPost)
    : null;
  return currentPost;
};
//================ Pagination Function Ends=============//

//================ Option text and value  Function starts=============//
export const optionHandler = (event: any) => {
  const optionText = event.target.options[event.target.options.selectedIndex].text;
  const optionValue = event.target.value;
  return [optionText, optionValue];
};
//================ Option text and value  Function Ends=============//

//================ Date Handler Function Starts =============//
export const dateHandlerfunction = async (apiData: any) => {
  const current = new Date();
  let currentDate1 = ("0" + current.getDate()).slice(-2);
  let currentMonth = ("0" + (current.getMonth() + 1)).slice(-2);
  const currentDate = `${current.getFullYear()}-${currentMonth}-${currentDate1}`;

  let ts = await apiData?.openInfo?.openedAt;

  let ts_ms = ts * 1000;

  let date_ob = new Date(ts_ms);

  let year = date_ob.getFullYear();

  let month = ("0" + (date_ob.getMonth() + 1)).slice(-2);

  let date = ("0" + date_ob.getDate()).slice(-2);

  const dateg =
    apiData?.openInfo?.openedAt == null
      ? currentDate
      : year + "-" + month + "-" + date;
  let getDate = apiData?.finalizedDate;

  let ts_ms_2 = getDate * 1000;

  let date_ob_2 = new Date(ts_ms_2);

  let yearForFinalized = date_ob_2.getFullYear();

  let monthOfFinalized = ("0" + (date_ob.getMonth() + 1)).slice(-2);

  let dateOfFinalized = ("0" + date_ob.getDate()).slice(-2);

  const dateForFinalized =
    apiData?.finalizedDate == null
      ? currentDate
      : yearForFinalized + "-" + monthOfFinalized + "-" + dateOfFinalized;

  return [dateg, dateForFinalized];
};



//================ Date Handler Function Ends =============//




export const dateNew = (handleDate: any)=>{
  const unixTimestamp = handleDate;
  const date = new Date(unixTimestamp * 1000);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const year = date.getFullYear();
  const month = months[date.getMonth()];
  const dt = date.getDate();
  const check = `${dt}-${month}-${year}`;
  // console.log(`${check}`, "DateFormat");
  return check;
}
export const dateNewc = (handleDate: any)=>{
  const unixTimestamp = handleDate;
  const date = new Date(unixTimestamp * 1000);
  const months = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
  const year = date.getFullYear();
  const month = months[date.getMonth()];
  let dt = String(date.getDate());
  if (Number(dt)< 10) {
  dt = "0" + dt;
  }
  //const check = `${dt}/${month}/${year}`;
   const check = `${year}-${month}-${dt}`;
  // console.log(`${check}`, "DateFormat");
  return check;
}
export const dateNewr = (handleDate: any)=>{
  if(handleDate==0)
  {
    const unixTimestamp = handleDate;
  const date = new Date(unixTimestamp * 1000);
  const months = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
  const year = date.getFullYear();
  const month = months[date.getMonth()];
  let dt = date.getDate(); 
  const check = `${year}-${month}-${dt}`;
  // console.log(`${check}`, "DateFormat");
  return check;
  }
  else{
  const unixTimestamp = handleDate;
  const date = new Date(unixTimestamp * 1000);
  const months = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
  const year = date.getFullYear();
  const month = months[date.getMonth()];
  let dt = String(date.getDate());
  if (Number(dt)< 10) {
  dt = "0" + dt;
  }
  const check = `${year}-${month}-${dt}`;
  // console.log(`${check}`, "DateFormat");
  return check;
}

}

export const isFloat=(number:any)=>{
  return Number(number) === number && number % 1 !== 0;
}

export  const returnNumberInDecimal=(number:any)=>{
  if(number && number >= 0){
    if(isFloat(number)){
      return Number(number.toFixed(2))
    }else{
      return Number(number+'.00')
    }
  }
  else if (number && number < 0){
    number = - Number(number)
    if(isFloat(number)){
      return Number(number.toFixed(2))
    }else{
      return Number(number+'.00')
    }
  }
  else {
    return Number(0.00)
  }
    
}