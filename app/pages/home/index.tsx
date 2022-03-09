import { CursorClickIcon, UsersIcon } from '@heroicons/react/outline';
import type { NextPage } from 'next'
import Head from 'next/head'
import Image from 'next/image'
import { useAppSelector } from '../../redux/hooks';
import styles from '../../styles/Home.module.css';
import Carousel from "react-multi-carousel";
import "react-multi-carousel/lib/styles.css";
import Bookappointment from '../registration/Bookappointment';
import Pharmacy from '../registration/Pharmacy';
import Healthpackages from '../registration/Healthpackages';
import Radiology from '../registration/Radiology';
import Pathology from '../registration/Pathology';
const Home: NextPage = () => {
const userInHomeComponent = useAppSelector(state => state.loggedInUserInfo)

var divs = ["Menu1", "Menu2", "Menu3", "Menu4", "Menu5"];
var visibleDivId: string | null = null;
function toggleVisibility(divId: string | null) {
  if(visibleDivId === divId) {
    //visibleDivId = null;
  } else {
    visibleDivId = divId;
  }
  hideNonVisibleDivs();
}
function hideNonVisibleDivs() {
  let i, divId, div:any;
  for(i = 0; i < divs.length; i++) {
    divId = divs[i];
    div = document.getElementById(divId);
    if(visibleDivId === divId) {
      div.style.display = "block";
    } else {
      div.style.display = "none";  
     
    }
  }
}


const responsive = {
superLargeDesktop: {
// the naming can be any, depends on you.
breakpoint: { max: 4000, min: 3000 },
items: 5
},
desktop: {
breakpoint: { max: 3000, min: 1024 },
items: 4
},
tablet: {
breakpoint: { max: 1024, min: 464 },
items: 2
},
mobile: {
breakpoint: { max: 464, min: 0 },
items: 1
}
};
return (
<div className={styles.container}>
   <h1 className="text-lg font-medium text-gray-900 mb-5 mt-6">
      Dashboard
   </h1>
   <dl className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-10">
      <div
         className="relative bg-white pt-5 px-4 pb-12 sm:pt-6 sm:px-6 shadow rounded-lg overflow-hidden"
         >
         <dt>
            <div className="absolute bg-cyan-500 rounded-md p-3">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
               </svg>
            </div>
            <p className="ml-16 font-medium text-gray-500 truncate">Registrations</p>
         </dt>
         <dd className="ml-16 pb-6 flex items-baseline sm:pb-7">
            <p className="text-2xl font-semibold text-gray-900">999</p>
            <div className="absolute bottom-0 inset-x-0 bg-gray-50 px-4 py-4 sm:px-6">
               <div className="text-sm">
                  <a href="#" className="flex justify-between font-medium text-gray-900">                 
                  Today  <span> 12</span>
                  </a>
               </div>
            </div>
         </dd>
      </div>
      {/* // visits */}
      <div
         className="relative bg-white pt-5 px-4 pb-12 sm:pt-6 sm:px-6 shadow rounded-lg overflow-hidden"
         >
         <dt>
            <div className="absolute bg-green-500 rounded-md p-3">
               <UsersIcon className="h-6 w-6 text-white" aria-hidden="true" />
            </div>
            <p className="ml-16 font-medium text-gray-500 truncate">Visits</p>
         </dt>
         <dd className="ml-16 pb-6 flex items-baseline sm:pb-7">
            <p className="text-2xl font-semibold text-gray-900">999</p>
            <div className="absolute bottom-0 inset-x-0 bg-gray-50 px-4 py-4 sm:px-6">
               <div className="text-sm">
                  <a href="#" className="flex justify-between font-medium text-gray-900">                 
                  Today  <span> 12</span>
                  </a>
               </div>
            </div>
         </dd>
      </div>
      {/* appoinments sec */}
      <div
         className="relative bg-white pt-5 px-4 pb-12 sm:pt-6 sm:px-6 shadow rounded-lg overflow-hidden"
         >
         <dt>
            <div className="absolute bg-yellow-500 rounded-md p-3">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
               </svg>
            </div>
            <p className="ml-16 font-medium text-gray-500 truncate">Appointments</p>
         </dt>
         <dd className="ml-16 pb-6 flex items-baseline sm:pb-7">
            <p className="text-2xl font-semibold text-gray-900">999</p>
            <div className="absolute bottom-0 inset-x-0 bg-gray-50 px-4 py-4 sm:px-6">
               <div className="text-sm">
                  <a href="#" className="flex justify-between font-medium text-gray-900">                 
                  Today  <span> 32</span>
                  </a>
               </div>
            </div>
         </dd>
      </div>
      {/* Order sec */}
      <div
         className="relative bg-white pt-5 px-4 pb-12 sm:pt-6 sm:px-6 shadow rounded-lg overflow-hidden"
         >
         <dt>
            <div className="absolute bg-indigo-500 rounded-md p-3">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
               </svg>
            </div>
            <p className="ml-16 font-medium text-gray-500 truncate">Orders</p>
         </dt>
         <dd className="ml-16 pb-6 flex items-baseline sm:pb-7">
            <p className="text-2xl font-semibold text-gray-900">899</p>
            <div className="absolute bottom-0 inset-x-0 bg-gray-50 px-4 py-4 sm:px-6">
               <div className="text-sm">
                  <a href="#" className="flex justify-between font-medium text-gray-900">                 
                  Today  <span> 12</span>
                  </a>
               </div>
            </div>
         </dd>
      </div>
   </dl>




   <div style={{ position: "relative" }}>
   <Carousel responsive={responsive} autoPlay={false} className="shadow">
      <div className='flex justify-center py-8 bg-indigo-200 bg-opacity-25'>
        <a href="#" onClick={() => toggleVisibility('Menu1')}>
         <div className="flex items-center text-sm font-medium text-gray-500">
            <img src="images/appointment.png" className='w-9 h-9 mr-3' />
            <h4 className='text-xl'>Book Appointment</h4>
         </div>
         </a>
      </div>
      <div className='flex justify-center py-8 bg-indigo-200 bg-opacity-25'>
      <a href="#" onClick={() => toggleVisibility('Menu2')}>
         <div className="flex items-center text-sm font-medium text-gray-500">
            <img src="images/pharmacy.png" className='w-9 h-9 mr-3' />
            <h4 className='text-xl'>Pharmacy</h4>
         </div>
         </a>
      </div>
      <div className='flex justify-center py-8 bg-indigo-200 bg-opacity-25'>
      <a href="#" onClick={() => toggleVisibility('Menu3')}>
         <div className="flex items-center text-sm font-medium text-gray-500">
            <img src="images/pathology.png" className='w-9 h-9 mr-3' />
            <h4 className='text-xl'>Pathology</h4>
         </div>
         </a>
      </div>
      <div className='flex justify-center py-8 bg-indigo-200 bg-opacity-25'>
      <a href="#" onClick={() => toggleVisibility('Menu4')}>
         <div className="flex items-center text-sm font-medium text-gray-500">
            <img src="images/ct-scan.png" className='w-9 h-9 mr-3' />
            <h4 className='text-xl'> Radiology</h4>
         </div>
         </a>
      </div>
      <div className='flex justify-center py-8 bg-indigo-200 bg-opacity-25'>
      <a href="#" onClick={() => toggleVisibility('Menu5')}>
         <div className="flex items-center text-sm font-medium text-gray-500">
            <img src="images/packages.png" className='w-9 h-9 mr-3' />
            <h4 className='text-xl'> Packages</h4>
         </div>
         </a>
      </div>
   </Carousel>
</div>

  <div id="Menu1"><Bookappointment/></div>
  <div id="Menu2"><Pharmacy/></div>
  <div id="Menu3"><Pathology/></div>
  <div id="Menu4"><Radiology/></div> 
  <div id="Menu5"><Healthpackages/></div>

</div>
)
}
export default Home