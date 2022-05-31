// @ts-nocheck
import {UsersIcon } from '@heroicons/react/outline';
import type { NextPage } from 'next';
import { useAppSelector } from '../../redux/hooks';
import styles from '../../styles/Home.module.css';
import Bubblecht from "../Graphs/donutchart"
import Barcht from "../Graphs/barchart"
import Image from 'next/image';
const people = [
   {
     name: 'Walton',
     title: 'Front-end Developer',
     department: 'Optimization',
     email: 'lindsay.walton@example.com',
     role: 'Member',
     image:
       'https://images.unsplash.com/photo-1517841905240-472988babdf9?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
   },
   {
      name: 'Lindsay Walton',
      title: 'Principal Designer',
      department: 'Optimization',
      email: 'lindsay.walton@example.com',
      role: 'Member',
      image:
        'https://images.unsplash.com/photo-1517365830460-955ce3ccd263?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
    },
    {
      name: 'say Wa',
      title: 'Courtney Henry',
      department: 'Program',
      email: 'walton@example.com',
      role: 'Member',
      image:
        'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
    },
   // More people...
 ]

const Home: NextPage = () => {
const userInHomeComponent = useAppSelector(state => state.loggedInUserInfo)
return (
<div className={styles.container}>
   <h1 className="text-lg font-medium text-gray-900 mb-5 mt-6">
      Dashboard
   </h1>
   <dl className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      <div
         className="relative bg-white pt-5 px-4 pb-12 sm:pt-6 sm:px-6 shadow rounded-lg overflow-hidden"
         >
         <dt>   
            <div className='flex justify-between items-center'>
            <div className="bg-webclinic rounded-full h-16 w-16 flex justify-center items-center">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-11 w-11 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
               </svg>
            </div>
            <div className='text-right'>                  
                  <p className="text-2xl font-semibold text-gray-900">999</p>
                  <p className="font-sm text-white bg-webclinic px-2 pb-1 rounded-md mt-2 flex items-center">Registrations <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-1" viewBox="0 0 20 20" fill="currentColor">
  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
</svg></p>
            </div>               

            </div>
         </dt>
         <dd className="ml-16 pb-6 flex items-baseline sm:pb-7">            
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
         <div className='flex justify-between items-center'>
               <div className="bg-green-500 rounded-full h-16 w-16 flex justify-center items-center">
                  <UsersIcon className="h-10 w-10 text-white" aria-hidden="true" />
               </div>
               <div className='text-right'>
                 <p className="text-2xl font-semibold text-gray-900">260</p>
                  <p className="font-sm text-white bg-green-500 px-2 pb-1 rounded-md mt-2 flex items-center">Visits <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-1" viewBox="0 0 20 20" fill="currentColor">
  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
</svg></p>
                     
               </div> 
         </div>           
         </dt>
         <dd className="ml-16 pb-6 flex items-baseline sm:pb-7">          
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
         <div className='flex justify-between items-center'>
               <div className="bg-yellow-500 rounded-full h-16 w-16 flex justify-center items-center">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
               </svg>
               </div>
               <div className='text-right'>
             
                     <p className="text-2xl font-semibold text-gray-900">260</p>
                     <p className="font-sm text-white bg-yellow-500 px-2 pb-1 rounded-md mt-2 flex items-center">Appointments <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-1" viewBox="0 0 20 20" fill="currentColor">
  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
</svg></p>
               </div> 
         </div> 
         </dt>
         <dd className="ml-16 pb-6 flex items-baseline sm:pb-7">           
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
         <div className='flex justify-between items-center'>
               <div className="bg-cyan-500 rounded-full h-16 w-16 flex justify-center items-center">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-11 w-11 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
               </svg>
               </div>
               <div className='text-right'>
  
                     <p className="text-2xl font-semibold text-gray-900">333</p>

                     <p className="font-sm text-white bg-cyan-500 px-2 pb-1 rounded-md mt-2 flex items-center">Orders <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-1" viewBox="0 0 20 20" fill="currentColor">
  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
</svg></p>
               </div> 
         </div>          
            
         </dt>
         <dd className="ml-16 pb-6 flex items-baseline sm:pb-7">            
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



   <div className='grid grid-cols-12 gap-6 mt-4'>
         <div className='col-span-12 sm:col-span-6 lg:col-span-6'>
            <div className='bg-white shadow p-4 rounded-md'> 
            <h1 className="text-xl font-semibold text-gray-900">Patient Total</h1>
              <Barcht/>
            </div>
         </div>
         <div className='col-span-12 sm:col-span-6 lg:col-span-6'>
         
         <div className='bg-white shadow p-4 rounded-md'>
         <h1 className="text-xl font-semibold text-gray-900">Patient In</h1>
            <Bubblecht /></div>
         </div>
   </div>



   <div className='grid grid-cols-12 gap-6 mt-4'>

  <div className='col-span-12 sm:col-span-7 lg:col-span-7'>
     <div className='bg-white shadow rounded-md'>
     <div className="p-4">
      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <h1 className="text-xl font-semibold text-gray-900">Upcoming Appointments</h1>
         
        </div>
        <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-md border border-transparent btn-web px-4 py-2 text-sm font-medium text-white shadow-sm  focus:outline-none focus:ring-2 focus:ring-offset-2 sm:w-auto"
          >
            View All
          </button>
        </div>
      </div>
      <div className="mt-8 flex flex-col">
        <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
            <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
              <table className="min-w-full divide-y divide-gray-300">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                      Name
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                    Appointment With
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                      Time
                    </th>
                   
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {people.map((person) => (
                    <tr key={person.email}>
                      <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm sm:pl-6">
                        <div className="flex items-center">
                          <div className="h-10 w-10 flex-shrink-0">
                            <Image className="h-10 w-10 rounded-full" src={person.image} alt="" />
                          </div>
                          <div className="ml-4">
                            <div className="font-medium text-gray-900">{person.name}</div>
                            <div className="text-gray-500">{person.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                        <div className="text-gray-900">{person.title}</div>
                        <div className="text-gray-500">{person.department}</div>
                      </td>
                     
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{person.role}</td>
                      <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                        <a href="#" className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                          Take Up
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
     </div>
  
  </div>
  <div className='col-span-12 sm:col-span-5 lg:col-span-5'>

  <div className='bg-white  shadow rounded-md'>
  <div className="p-4">
      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <h1 className="text-xl font-semibold text-gray-900">Doctors</h1>
         
        </div>       
      </div>
      <ul role="list" className="divide-y divide-gray-200">
      {people.map((person) => (
        <li key={person.email} className="py-4 flex">
          <Image className="h-10 w-10 rounded-full" src={person.image} alt="" />
          <div className="ml-3">
            <p className="text-sm font-medium text-gray-900">{person.name}</p>
            <p className="text-sm text-gray-500">{person.email}</p>
          </div>
        </li>
      ))}
    </ul>
    </div>
     
     </div>
  </div>

   </div>

</div>
)
}
export default Home