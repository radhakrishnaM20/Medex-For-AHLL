import {UsersIcon } from '@heroicons/react/outline';
import type { NextPage } from 'next';
import { useAppSelector } from '../../redux/hooks';
import styles from '../../styles/Home.module.css';

const Home: NextPage = () => {
const userInHomeComponent = useAppSelector(state => state.loggedInUserInfo)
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

</div>
)
}
export default Home