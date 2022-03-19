
import { Fragment, useState } from 'react'
import { Dialog, Transition } from '@headlessui/react'
import Router from 'next/router'
import { CheckIcon } from '@heroicons/react/outline'
import axios from 'axios'


const Subscription = () => {

  const [name, setName] = useState<any>()
  const [uniqueId, setUniqueId] = useState<any>()
  const [webhookUrl, setWebhookUrl] = useState<any>()
  const [orderCategory, setOrderCategory] = useState<any>()
  const [status, setStatus] = useState<any>()
  // const [inactive, setInactive] = useState<any>()
  const [open, setOpen] = useState(false)

  const CreateOrder = () => {
    const subscriptionData = {
      'name': name,
      'uniqueId': uniqueId,
      'webhookUrl': webhookUrl,
      'orderCategory': orderCategory,
      'status': status,
      // 'inactive':inactive
    }
    console.log('subscriptionData', subscriptionData)
    Router.push('/create-order')

    axios.post(`${process.env.NEXT_PUBLIC_MEDEX_APOLLO}/subscription/register`, subscriptionData, {
      headers: {
        'Content-Type': "application/json",
      }
    }).then((response: any) => {
      console.log('subscriptionData', response)
    }
    )
  }
  return (
    <div className="overflow-y-scroll" >
      <div className="bg-gray-100">
        <div className="flex justify-center items-center">
          <form className="bg-white p-10 border-lg shadow-lg rounded-xl mt-24 mb-24 ">
            <div className="mt-4 grid grid-cols-1 gap-y-6 sm:grid-cols-2 sm:gap-x-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                  Name
                </label>
                <div className="mt-1">
                  <input
                    type="text"
                    id="name"
                    name="name"
                    autoComplete="given-name" onChange={e => setName(e.target.value)}
                    required className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="uniqueId" className="block text-sm font-medium text-gray-700">
                  Registered ID
                </label>
                <div className="mt-1">
                  <input
                    type="text"
                    id="uniqueId"
                    name="uniqueId"
                    autoComplete="uniqueId" onChange={e => setUniqueId(e.target.value)}
                    required className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="company" className="block text-sm font-medium text-gray-700">
                  Webhook Url
                </label>
                <div className="mt-1">
                  <input
                    type="text"
                    name="webhookUrl"
                    id="webhookUrl" onChange={e => setWebhookUrl(e.target.value)}
                    className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Order Category</label>
                <select onChange={e => setOrderCategory(e.target.value)} className="block mt-1 appearance-none w-full bg-white border border-gray-300 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500">
                  <option>Select</option>
                  <option value="pharmacy">Pharmacy</option>
                  <option value="diagnostics">Diagnostics</option>
                  <option value="radiology">Radiology</option>
                  <option value="homecare">Homecare</option>
                  <option>Apollo 24/7</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Status</label>
                <div className="flex justify-start mt-3 ">
                  <input type="radio"
                   id="active"
                    name="active"
                     value="active"
                     className="form-check-input form-check-input appearance-none rounded-full h-5 w-5 ml-6 border border-gray-400 bg-white checked:bg-blue-600 checked:border-blue-600 focus:outline-none transition duration-200 mt-1 align-top bg-no-repeat bg-center bg-contain float-left mr-2 cursor-pointer" onChange={e => setStatus(e.target.value)}/>
                    <label htmlFor="status" className="form-check-label inline-block text-gray-800">Active</label>
                      <input 
                      type="radio" 
                      id="inactive" 
                      name="active" 
                      value="inactive"
                      className="form-check-input form-check-input appearance-none rounded-full h-5 w-5 ml-6 border border-gray-400 bg-white checked:bg-blue-600 checked:border-blue-600 focus:outline-none transition duration-200 mt-1 align-top bg-no-repeat bg-center bg-contain float-left mr-2 cursor-pointer" onChange={e => setStatus(e.target.value)}/>
                        <label htmlFor="status">Inactive</label>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <button type="button" onClick={() => { setOpen(true) }} className="mt-3 bg-indigo-600 text-white py-1 px-4 rounded-md font-medium font-sarif tracking-tight">Subscribe</button>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
              <Transition.Root show={open} as={Fragment}>
                <Dialog as="div" className="fixed z-10 inset-0 overflow-y-auto" onClose={setOpen}>
                  <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                    <Transition.Child
                      as={Fragment}
                      enter="ease-out duration-300"
                      enterFrom="opacity-0"
                      enterTo="opacity-100"
                      leave="ease-in duration-200"
                      leaveFrom="opacity-100"
                      leaveTo="opacity-0"
                    >
                      <Dialog.Overlay className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
                    </Transition.Child>

                    {/* This element is to trick the browser into centering the modal contents. */}
                    <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">
                      &#8203;
                    </span>
                    <Transition.Child
                      as={Fragment}
                      enter="ease-out duration-300"
                      enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                      enterTo="opacity-100 translate-y-0 sm:scale-100"
                      leave="ease-in duration-200"
                      leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                      leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                    >
                      <div className="relative inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-sm sm:w-full sm:p-6">
                        <div>
                          <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-full bg-green-100">
                            <CheckIcon className="h-10 w-10 text-green-600" aria-hidden="true" />
                          </div>
                          <div className="mt-3 text-center sm:mt-5">
                            <Dialog.Title as="h3" className="text-lg leading-6 font-medium text-gray-900">
                              successfully Subscribed
                            </Dialog.Title>
                          </div>
                        </div>
                        <div className="mt-5 sm:mt-6">
                          <button
                            type="button"
                            className="inline-flex foont-sarif justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                            onClick={CreateOrder}
                          >
                            CreateOrder
                          </button>
                        </div>
                      </div>
                    </Transition.Child>
                  </div>
                </Dialog>
              </Transition.Root>
            </div>

            )
}

            export default Subscription;


            export interface subscriptionData {
              name:string;
            uniqueid:string;
            weburl:string;
            select:string;
            active:string;
            inactive:string;
}


