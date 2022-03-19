import { useState } from 'react';
import Router from 'next/router'

const CreateOrder = () => {
    const [selectedValue, setSelectedValue] = useState<any>();
    console.log('selectedValue',selectedValue)
    if (selectedValue == 1) {
        Router.push(`/orders/pharmacy`)
    } else if (selectedValue == 2) {
        Router.push(`/orders/diagnostics`)
    } else if (selectedValue == 3) {
        Router.push('./radiology')
    } else if (selectedValue == 4) {
        Router.push('./apollo_helpline')
    } else if (selectedValue == 5) {
        Router.push('./homecare')
    }
    return (
        <div>
            <div className="flex py-20 justify-center lg:-ml-20 ">
                    <div className="text-center">
                        <div className="flex justify-center mt-20">
                            <div className="mb-3 xl:w-96">
                                <h1 className="font-sarif text-2xl mb-5 font-large">choose Order</h1>
                                <select
                                    // value={selectedValue}
                                    onChange={e => setSelectedValue(e.target.value)}
                                    className="form-select appearance-none
      block
      w-full
      px-3
      py-8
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
      focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none w-full"
                                    aria-label="Default select example">
                                    <option selected>choose order</option>
                                    <option value="1">Pharmacy</option>
                                    <option value="2">Diagnostics</option>
                                    <option value="3">Radiology</option>
                                    <option value="4">Apollo 24/7</option>
                                    <option value="5">Homcare</option>
                                </select>
                            </div>
                        </div>
                    </div>
            </div>
        </div>
    )
}

export default CreateOrder
