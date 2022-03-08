import Modal from "../Billing/Modal";
import AddItems from "../Billing/AddItems";
import EditItems from "../Billing/EditItems";

import { Router, useRouter } from "next/router";
import Link from "next/link";
import axios from "axios";
import { useState, useEffect, Fragment } from "react";
import EditModal from "./EditModal";
import { date } from "yup/lib/locale";


const apiDataObj:any = [
  {
    date: "01-10-2022",
    order : "12345679",
    head:"Dr.Prasad Rao",
    code: "023401234",
    description : "Test",
    details:"Test",
    rate : "0.00",
    qty: "0.00",
    disc :"0.00",
    amt : "0.00",
    tax : "0.00",
    sponsor : "Test Sp",
    sponsorTax: "0.00",
    patient: "0.00",
    patientTax :"0.00",
    priorAuthNo : 3423,
    checked:true
  },
  {
    date: "01-10-2022",
    order : "123456",
    head:"Dr.Prasad Rao",
    code: "023401234",
    description : "Test",
    details:"Test",
    rate : "0.00",
    qty: "0.00",
    disc :"0.00",
    amt : "0.00",
    tax : "0.00",
    sponsor : "Test Sp",
    sponsorTax: "0.00",
    patient: "0.00",
    patientTax :"0.00",
    priorAuthNo : 3423,
    checked:false
  },
]


const ItemsList = ({ disablePost, ApiData }: any) => {

  const [showModal, setShowModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [open, setOpen] = useState(false);
  const [nav ,setNav] = useState(false);
  const [user , setUser] = useState([]);
  const [flag ,setFlag] = useState(false);
  const selecteduser:any  = [];

useEffect(()=>{
  setUser(apiDataObj);
},[]);

const handleChange =(e:any) =>{
  let { name , checked } = e.target;
  if( name === 'allSelect'){
    let tempUser:any = user.map((userD:any) =>{ return{...userD,isChecked:checked}});
    setUser(tempUser);
  }else{
    let tempuser:any = user.map((userD:any)=> userD.order === name ? { ...userD , isChecked : true} : userD );
    setUser(tempuser);
  }
  console.log(name)
 
}
const onCheckALL=(e:any)=>{
  let {name,checked}= e.target;
  user.map((u:any)=>{
    u.checked=checked;
    handleusercheck(u)
  })
}
 const handleusercheck=(selecteduser:any)=>{
   let arr:any = user
  const index:number = arr.findIndex((u:any) => u.order === selecteduser.order);
  if(index == -1) return;
  arr[index]=selecteduser;
  setUser(arr);
 }
// const handleChange=(e:any)=>{
//   const { name , checked } = e.target;
//   console.log(checked);
//   const chkHead=document.getElementById('checkhead');
//   if(checked)
//   {
//     let tempUser:any = user.map((ud:any)=>ud.order===name)
//     //userData.order === name ? {...userData , isChecked : checked} : userData
//     // return userData;
  
//     selecteduser.push(tempUser.order);
//   console.log(`tempUser ====> ${selecteduser.entries()}`)
//   }
//   if(!checked)
// {
//   var index = selecteduser.indexOf(name); // Let's say it's Bob.
//    selecteduser.remove[name];
//   let slduser=selecteduser.length;
//   console.log(`slduser:${slduser}`);
//   let usr=user.length;
//   if(slduser!==usr){
//     console.log("less then ")
//   chkHead.checked=false;
//   }

// }

// if(selecteduser.length===user.length)
// { 
//   chkHead.checked=true;
// }

// }

  const editmodal = async () => {
    setEditModal(true);
  };
  const openmodal = async () => {
    setShowModal(true);
  };

  function selectCheck(){
    let check:any = document.getElementsByName('checkboxInput')
    for(let i = 0 ; i < check.length ; i++){
      if(check[i].type === "checkbox"){
        check[i].checked = true;
        setNav(true);
        
      }
    }
  }
  function deCheck(){
    let check:any = document.getElementsByName('checkboxInput')
    for(let i = 0 ; i < check.length ; i++){
      if(check[i].type === "checkbox"){
        check[i].checked = false;
        setNav(false)
      }
    }
  }
  function toggleCheck(){
    nav?deCheck():selectCheck() ;
    // let check:any = document.getElementsByName('checkboxInput')
    // let parentCheck=document.getElementsByName('parentCheck')
    // for(let i = 0 ; i < check.length ; i++){
    //   if(check[i].checked===true){
        
    //     parentCheck.checked=true;

    //   }else{
    //     parentCheck.checked=false;
    //   }}
    // let childCheckBox:any=document.getElementsByName('checkboxInput');
    // let parentCheckBOx:any=document.getElementById('checkhead');
    // if((childCheckBox.checked).length===(childCheckBox).length){
    //   parentCheckBOx.checked=true;
    // }else{
    //   parentCheckBOx.checked=false;
    // }
  }

  // function checkFun(){
    // let parentCheckbox=document.getElementById('checkhead')
    // parentCheckbox.addEventListener('click',function(){
    //     if(parentCheckbox.checked){

    //     }
    // })
    
//       const selectAll=()=>{
//     document.querySelector(document).ready(function(){
//       document.querySelector('#chekhead').addEventListener('click',function(){
//           if(this.checked){
//               document.querySelector('.checkbox').each(function(){
//                   this.checked = true;
//               });
//           }else{
//                document.querySelector('.checkbox').each(function(){
//                   this.checked = false;
//               });
//           }
//       });
      
//       document.querySelector('.checkbox').addEventListener('click',function(){
//           if(document.querySelector('.checkbox:checked').length == document.querySelector('.checkbox').length){
//               document.querySelector('#checkhead').prop('checked',true);
//           }else{
//               document.querySelector('#checkhead').prop('checked',false);
//           }
//       });
//   });
// }

  return (
    <>
      <div className="flex flex-col mt-5">
        <div className="my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
            <div className="shadow overflow-hidden border-b border-gray-200 ">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-200">
                  <tr>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      <input type="checkbox" onChange={ onCheckALL} name='allSelect' id="checkhead"/>
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Date
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Order
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Head
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Code
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Description
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Details
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Rate
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Qty
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Disc
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Amt
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Tax
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Sponsor
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Sponsor Tax
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Patient
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Patient Tax
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Prior Auth No
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Actions
                    </th>
                    <th scope="col" className="relative px-6 py-3">
                      <span className="sr-only">Edit</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                {user.map((contest:any,idx:any)=>{
                  console.log(contest);
                        return<Fragment>
                               <tr key={contest.order} > 
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600" >
                      <input type="checkbox" name={contest.order} id={`checkbox_${idx}`} className="checkBox" checked={contest.checked} onChange={handleChange} />
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      {contest.date}
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      {contest.order}
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      {contest.head}
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      {contest.code}
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      {contest.description}
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      {contest.details}
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      {contest.rate}
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      {contest.qty}
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      {contest.disc}
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      {contest.amt}
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      {contest.tax}
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      {contest.sponsor}
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      {contest.sponsorTax}
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      {contest.patient}
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      {contest.patientTax}
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      {contest.priorAuthNo}
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      <button
                        onClick={editmodal}
                        // to="#"

                        // to="#"
                        style={{
                          // backgroundColor: disablePost ? "#6B7AA1" : "",
                          pointerEvents: disablePost ? "none" : "initial",
                        }}
                      >
                        <a href="#">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-6 w-6 text-green-500"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
                            <path
                              fillRule="evenodd"
                              d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </a>
                        <EditModal
                          title="AddItem"
                          onClose={() => setEditModal(false)}
                          show={editModal}
                        ></EditModal>
                      </button>
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      <button
                        style={{
                          // backgroundColor: disablePost ? "#6B7AA1" : "",
                          pointerEvents: disablePost ? "none" : "initial",
                        }}
                      >
                        <a href="#">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-6 w-6 text-indigo-500"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
                          </svg>
                        </a>
                      </button>
                    </td>
                  </tr>
                        </Fragment>
                      })}
                  {/* <tr> 
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                     
                      <input type="checkbox" name="checkboxInput"/>
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      {ApiData?.itemList?.itemDetails?.itemId}
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      10580602
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      {ApiData?.itemList?.itemDetails?.itemName}
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      0
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      Dr.DEVI PRASAD
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      NON
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      0.00
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      2
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      0.00
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      0.00
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      0.00
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      45.00
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      0.00
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      0.00
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      0.00
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      NON
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      <button
                        onClick={editmodal}
                        // to="#"

                        // to="#"
                        style={{
                          // backgroundColor: disablePost ? "#6B7AA1" : "",
                          pointerEvents: disablePost ? "none" : "initial",
                        }}
                      >
                        <a href="#">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-6 w-6 text-green-500"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
                            <path
                              fillRule="evenodd"
                              d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </a>
                        <EditModal
                          title="AddItem"
                          onClose={() => setEditModal(false)}
                          show={editModal}
                        ></EditModal>
                      </button>
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      <button
                        style={{
                          // backgroundColor: disablePost ? "#6B7AA1" : "",
                          pointerEvents: disablePost ? "none" : "initial",
                        }}
                      >
                        <a href="#">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-6 w-6 text-indigo-500"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
                          </svg>
                        </a>
                      </button>
                    </td>
                  </tr> */}

                  <tr></tr>
                </tbody>
              </table>
            </div>
            <div className="flex justify-between items-center">
              <div className="grid grid-cols-12">
                <div className="col-span-3 sm:col-span-6 lg:col-span-12">
                  <form action="">
                    <div className="flex my-3">
                      <div className="flex items-center gap-2">
                        <label htmlFor="email">Service Sub Group : </label>
                        <select
                          disabled={disablePost}
                          id="country"
                          name="country"
                          autoComplete="country-name"
                          className="focus:ring-indigo-500 focus:border-indigo-500 relative block w-50 rounded-md bg-transparent focus:z-10 sm:text-sm border-gray-300"
                        >
                          <option>United States</option>
                          <option>Canada</option>
                          <option>Mexico</option>
                        </select>
                      </div>
                      <div className="flex items-center gap-2 ">
                        <label htmlFor="email" className="ml-2">
                          Disc. on selected items :{" "}
                        </label>
                        <select
                          disabled={disablePost}
                          id="country"
                          name="country"
                          autoComplete="country-name"
                          className="focus:ring-indigo-500 focus:border-indigo-500 relative block w-50 rounded-md bg-transparent focus:z-10 sm:text-sm border-gray-300"
                        >
                          <option>United States</option>
                          <option>Canada</option>
                          <option>Mexico</option>
                        </select>
                      </div>
                      <div className="flex items-center gap-2">
                        <label htmlFor="email" className="ml-2">
                          Disc Auth :{" "}
                        </label>
                        <select
                          disabled={disablePost}
                          id="country"
                          name="country"
                          autoComplete="country-name"
                          className="focus:ring-indigo-500 focus:border-indigo-500 relative block w-50 rounded-md bg-transparent focus:z-10 sm:text-sm border-gray-300"
                        >
                          <option>United States</option>
                          <option>Canada</option>
                          <option>Mexico</option>
                        </select>
                      </div>
                      <div className="flex items-center">
                        <button
                          disabled={disablePost}
                          style={{
                            backgroundColor: disablePost ? "#6B7AA1" : "",
                            color: disablePost ? "lightgrey" : "",
                          }}
                          type="submit"
                          className="inline-flex justify-center py-1 ml-3 px-3 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                          Apply
                        </button>
                        <button
                          disabled={disablePost}
                          style={{
                            backgroundColor: disablePost ? "#6B7AA1" : "",
                            color: disablePost ? "lightgrey" : "",
                          }}
                          type="submit"
                          className="inline-flex justify-center py-1 ml-3 px-3 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                          Add
                        </button>
                        <label htmlFor="" className="mx-3 text-gray-600" />
                        Round Off :{" "}
                        <input
                          disabled={disablePost}
                          id="comments"
                          name="comments"
                          type="checkbox"
                          className="focus:ring-indigo-500 mx-2 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                        />
                      </div>
                    </div>
                  </form>
                </div>
              </div>
              <div className="flex  items-center">
                {/* <a
                  
                  onClick={openmodal}
                  className="mr-3"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-indigo-600"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z"
                      clipRule="evenodd"
                    />
                  </svg>
                </a> */}
                <button
                  onClick={openmodal}
                  className="mr-3"
                  disabled={disablePost}
                >
                  <a>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-6 w-6 text-indigo-600"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </a>
                </button>

                <Modal
                  title="AddItem"
                  onClose={() => setShowModal(false)}
                  show={showModal}
                ></Modal>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
export default ItemsList;




// <tbody className="bg-white divide-y divide-gray-200">
// <tr> 
//   { user.map((userDetails)=>{
    
//   })}
//   <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
//     <input type="checkbox" name="checkboxInput"/>
//   </td>
//   <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
//     {ApiData?.itemList?.itemDetails?.itemId}
//   </td>
//   <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
//     10580602
//   </td>
//   <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
//     {ApiData?.itemList?.itemDetails?.itemName}
//   </td>
//   <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
//     0
//   </td>
//   <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
//     Dr.DEVI PRASAD
//   </td>
//   <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
//     NON
//   </td>
//   <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
//     0.00
//   </td>
//   <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
//     2
//   </td>
//   <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
//     0.00
//   </td>
//   <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
//     0.00
//   </td>
//   <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
//     0.00
//   </td>
//   <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
//     45.00
//   </td>
//   <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
//     0.00
//   </td>
//   <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
//     0.00
//   </td>
//   <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
//     0.00
//   </td>
//   <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
//     NON
//   </td>
//   <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
//     <button
//       onClick={editmodal}
//       // to="#"

//       // to="#"
//       style={{
//         // backgroundColor: disablePost ? "#6B7AA1" : "",
//         pointerEvents: disablePost ? "none" : "initial",
//       }}
//     >
//       <a href="#">
//         <svg
//           xmlns="http://www.w3.org/2000/svg"
//           className="h-6 w-6 text-green-500"
//           viewBox="0 0 20 20"
//           fill="currentColor"
//         >
//           <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
//           <path
//             fillRule="evenodd"
//             d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z"
//             clipRule="evenodd"
//           />
//         </svg>
//       </a>
//       <EditModal
//         title="AddItem"
//         onClose={() => setEditModal(false)}
//         show={editModal}
//       ></EditModal>
//     </button>
//   </td>
//   <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
//     <button
//       style={{
//         // backgroundColor: disablePost ? "#6B7AA1" : "",
//         pointerEvents: disablePost ? "none" : "initial",
//       }}
//     >
//       <a href="#">
//         <svg
//           xmlns="http://www.w3.org/2000/svg"
//           className="h-6 w-6 text-indigo-500"
//           viewBox="0 0 20 20"
//           fill="currentColor"
//         >
//           <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
//         </svg>
//       </a>
//     </button>
//   </td>
// </tr>

// <tr></tr>
// </tbody>