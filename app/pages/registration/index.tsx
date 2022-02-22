import { useRouter } from "next/router";

const people = [
  {
    id: 1,
    name: "Jane Cooper",
    gender: "Male",
    mobile: "9866077260",
    city: "Hyderabad",
    state: "Telangana",
  },
  {
    id: 2,
    name: "Cody Fisher",
    gender: "Male",
    mobile: "9866077260",
    city: "Hyderabad",
    state: "Telangana",
  },

  // More people...
];

function ListPage() {
  const router = useRouter();

  const addregistration = async () => {
    router.push("/registration/SearchPatient");
  };

  return (

<>


       
     
     

    <div className="bg-gray-100 h-full">
    <div className="mx-auto py-12 sm:px-6 lg:px-8 h-full">
      <div className="mx-auto h-full">
      <h2 className="text-lg font-bold leading-7 text-gray-900 mb-3">
            Patients Details
          </h2>
        <div className="bg-white px-4 py-4 shadow rounded-lg mb-4">
        

        <div className="mb-3 text-right">
          <button
            type="button"
            onClick={addregistration}
            className="bg-indigo-600 border border-transparent rounded-md shadow-sm py-2 px-4 inline-flex justify-center text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 shadow-lg shadow-indigo-500/50"
          >
            Search Pateint
          </button>
        </div>

       
        <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Sno
                  </th>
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
                    Gender
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Mobile
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    City
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    State
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {people.map((person, personIdx) => (
                  <tr
                    key={personIdx}
                    className={personIdx % 2 === 0 ? "bg-white" : "bg-gray-50"}
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {personIdx + 1}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {person.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {person.gender}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {person.mobile}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {person.city}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {person.state}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      <a
                        className="mr-2 text-indigo-600 "
                        href={`registration/editreg?Sno=${person.id}`}
                      >
                        Edit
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




  
    </>
  );
}

export default ListPage;
