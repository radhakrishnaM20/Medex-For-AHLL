
import router from "next/router";


export const getServerSideProps = async () => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_MEDEX_APOLLO}/subscription/all`)
  const data = await res.json()
  console.log("fetch data", data)
  return {
    props: { data }
  }
}

const Subscribe = (data: any) => {
 console.log("subscribed data",data)
  const FormSumit = () => {
    router.push('/subscription')
  }
  const UpdateOrder = () => {
    router.push('/maindashboard')
  }
  let subscribeData = data?.data?.data;
  console.log("subscribe", data.data)
  return (
      <div className="overflow-y-scroll">
        <div>
          <div className="text-lg font-sarif m-6">Please click here to
            <button className="w-2/8 mt-5 ml-2 text-blue-500 underline font-medium" onClick={FormSumit}>Subscribe</button>
          </div>
        </div>
        <div className="text-2xl font-medium fontsarif mt-5 ml-5 font-sans">Subscription List:</div>
        <div className="flex flex-col mt-4 ">
          <div className="-my-2  sm:-mx-6 lg:-mx-8">
            <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
              <div className="shadow overflow-hidden border-b border-gray-200 sm:rounded-lg">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                  <tr>
                    <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Name
                    </th>
                    <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      ID
                    </th>
                    <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Webhook Url
                    </th>
                    <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Order Category
                    </th>
                    <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Status
                    </th>
                    <th scope="col" className="relative px-6 py-3">
                      <span className="sr-only"></span>
                    </th>
                  </tr>
                  </thead>
                  <tbody>
                  {subscribeData.map((item: any, index: number) => (
                      <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item?.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item?.uniqueId}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item?.webhookUrl}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item?.orderCategory}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item?.status}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          {/* <a href="#" className="text-indigo-600 hover:text-indigo-900">

                      </a> */}
                          <button onClick={UpdateOrder} className="bg-transparent hover:bg-blue-500 text-blue-700 font-semibold hover:text-white py-1 px-1 border border-blue-500 hover:border-transparent rounded">Orders</button>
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
  )
}

export default Subscribe;
