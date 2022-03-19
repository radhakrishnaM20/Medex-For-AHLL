import {useState} from 'react';
import Router from 'next/router'

const CreateOrder = () => {
    const [selectedValue, setSelectedValue] = useState<any>();
    console.log('selectedValue',selectedValue)
    if (selectedValue == 1) {
        Router.push(`/orders/pharmacy`)
    } else if (selectedValue == 2) {
        Router.push(`/orders/diagnostics`)
    } else if (selectedValue == 3) {
        Router.push(`/dashboard`)
    } else if (selectedValue == 4) {
        Router.push(`/dashboard`)
    } else if (selectedValue == 4) {
        Router.push(`/dashboard`)
    } else if (selectedValue == 5) {
        Router.push(`/dashboard`)
    }
    return (
        <div>
            <div className="flex justify-center">
                <div className="mb-3 xl:w-96">
                    <h1 className="font-sarif font-medium">Select Order Category</h1>
                    <select
                        // value={selectedValue}
                        onChange={e => setSelectedValue(e.target.value)}
                        className="form-select appearance-none
      block
      w-full
      px-3
      font-sarif
      py-1.5
      text-base
      font-normal
      text-gray-700
      bg-white bg-clip-padding bg-no-repeat
      border border-solid border-gray-300
      rounded
      transition
      ease-in-out
      m-0
      focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"
                        aria-label="Default select example">
                        <option selected>select</option>
                        <option value="1"> Pharmacy</option>
                        <option value="2"> Diagnostic</option>
                        <option value="3">Radiology</option>
                        <option value="4">Apollo 24/7</option>
                        <option value="5">Homcare</option>
                    </select>
                </div>
            </div>
        </div>
    )
}

export default CreateOrder
