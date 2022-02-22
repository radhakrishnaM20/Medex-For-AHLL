import Modal from '../Billing/Modal';
import { Fragment, useState } from 'react';
import AddItems from '../Billing/AddItems';
import { Dialog, Transition } from '@headlessui/react';

const ItemsList = () =>{
  const [showModal, setShowModal] = useState(false);
  const [open, setOpen] = useState(false)
return(
    <>
       <div className="flex flex-col mt-5">
    <div className="my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
      <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
        <div className="shadow overflow-hidden border-b border-gray-200 ">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-200">
              <tr>
                <th scope="col" className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"><input type="checkbox" />
                </th>
                <th scope="col" className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider">Date</th>
                <th scope="col" className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider">Ord£</th>
                <th scope="col" className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider">Head</th>
                <th scope="col" className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider">Code</th>
                <th scope="col" className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider">Description</th>
                <th scope="col" className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider">Details</th>
                <th scope="col" className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider">Rate</th>
                <th scope="col" className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider">Qty</th>
                <th scope="col" className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider">Disc</th>
                <th scope="col" className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider">Amt</th>
                <th scope="col" className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider">Tax</th>
                <th scope="col" className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider">Sponsor</th>
                <th scope="col" className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider">Sponsor Tax</th>
                <th scope="col" className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider">Patient</th>
                <th scope="col" className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider">Patient Tax</th>
                <th scope="col" className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider">Prior Auth No</th>
                <th scope="col" className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider">Actions</th>
                <th scope="col" className="relative px-6 py-3">
                  <span className="sr-only">Edit</span>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              <tr>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600"><input type="checkbox" /></td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">16-02-2022</td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">10580602</td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">OP Revisit Consultation</td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">0</td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">Dr.DEVI PRASAD</td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">NON</td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">0.00</td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">2</td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">0.00</td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">0.00</td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">0.00</td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">45.00</td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">0.00</td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">0.00</td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">0.00</td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">NON</td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                    <a href="">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-500" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
                        <path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" />
                      </svg>
                    </a> 
                </td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                    <a href="">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-500" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
                        </svg>
                    </a>
                </td>

                
              </tr>
              <tr>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600"><input type="checkbox" /></td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">16-02-2022</td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">10580602</td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">OP Revisit Consultation</td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">0</td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">Dr.DEVI PRASAD</td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">NON</td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">0.00</td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">2</td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">0.00</td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">0.00</td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">0.00</td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">44.00</td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">0.00</td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">0.00</td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">0.00</td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">NON</td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                    <a href="">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-500" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
                        <path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" />
                      </svg>
                    </a> 
                </td>
                <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                    <a href="">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-500" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
                        </svg>
                    </a>
                </td>
              </tr>
              <tr>
              </tr>            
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
                                    <select id="country" name="country" autoComplete="country-name" className="focus:ring-indigo-500 focus:border-indigo-500 relative block w-50 rounded-md bg-transparent focus:z-10 sm:text-sm border-gray-300">
                                        <option>United States</option>
                                        <option>Canada</option>
                                        <option>Mexico</option>
                                    </select>
                                </div>
                                <div className="flex items-center gap-2 ">
                                <label htmlFor="email" className="ml-2">Disc. on selected items : </label>
                                    <select id="country" name="country" autoComplete="country-name" className="focus:ring-indigo-500 focus:border-indigo-500 relative block w-50 rounded-md bg-transparent focus:z-10 sm:text-sm border-gray-300">
                                        <option>United States</option>
                                        <option>Canada</option>
                                        <option>Mexico</option>
                                    </select>
                                </div>
                                <div className="flex items-center gap-2">
                                <label htmlFor="email" className="ml-2">Disc Auth : </label>
                                    <select id="country" name="country" autoComplete="country-name" className="focus:ring-indigo-500 focus:border-indigo-500 relative block w-50 rounded-md bg-transparent focus:z-10 sm:text-sm border-gray-300">
                                        <option>United States</option>
                                        <option>Canada</option>
                                        <option>Mexico</option>
                                    </select>
                                </div>
                                <div className="flex items-center">
                                <button type="submit" className="inline-flex justify-center py-1 ml-3 px-3 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">Apply</button>
                                <button type="submit" className="inline-flex justify-center py-1 ml-3 px-3 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">Add</button>
                                <label htmlFor="" className="mx-3 text-gray-600" />Round Off : <input id="comments" name="comments" type="checkbox" className="focus:ring-indigo-500 mx-2 h-4 w-4 text-indigo-600 border-gray-300 rounded" />
                                </div>
                                </div>
                               
                            </form>
                        </div>
                </div> 
                <div  className="flex  items-center">
                
                <a onClick={() => setOpen(true)} className="mr-3">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-600" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clip-rule="evenodd" />
                    </svg>
                </a> 
                
          {/* <Modal title='AddItem'
            onClose={() => setShowModal(false)}
            show={showModal} 
          >
           <AddItems/>
          </Modal> */}
                </div>
        </div>
      </div>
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
            <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle max-w-5xl sm:w-full sm:p-6">
              <div>
                
                <div className="mt-3 text-center sm:mt-5">
                  
                  <div className="mt-2">
                  <AddItems/>
                  </div>
                </div>
              </div>
              <div className="mt-5 sm:mt-6">
                <button
                  type="button"
                  className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                  onClick={() => setOpen(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </Transition.Child>
        </div>
      </Dialog>
    </Transition.Root>

    </>
)
}
export default ItemsList;