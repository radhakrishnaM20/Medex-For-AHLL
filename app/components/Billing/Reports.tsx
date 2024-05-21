import { useEffect, useState } from "react";
import ahllCustomerReports from "../../services/reports.service";
import { dateNewr, dateNew, dateNewc } from "./ReUsableFunctions";
import { useAppSelector } from "../../redux/hooks";

const Reports = ({ medexUser }: any) => {
  const [reportsData, setReportsData] = useState<any>();

  const loggedInUser: any = useAppSelector(
    (state) => state.loggedInUserInfo
  );
  const getReportsHandler = async () => {
    const medexUid = {
      medexUid: medexUser?.medexUID,
      mobileNo: medexUser?.appUserInfo?.mobileNumber,
      uhid: medexUser?.appUserDisplayId,
    };
    const reports: any = await ahllCustomerReports.getReportsFilter(medexUid);
    setReportsData((reports?.data?.reports).reverse());
  };

  useEffect(() => {
    getReportsHandler();
  }, [loggedInUser]);
  return (
    <>
      <div className="overflow-hidden">
        <div className="py-5 -mt-[19px]">
          <div className="-my-2 overflow-x-auto" style={{ maxHeight: "800px" }}>
            <div className="inline-block min-w-full py-2 align-middle">
              <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-100">
                    <tr>
                      <th
                        scope="col"
                        className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Sno
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Visit Id
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                      Bill No
                      </th>
                      {/* <th
                        scope="col"
                        className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Report Id
                      </th> */}
                      {/* <th
                        scope="col"
                        className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Visit Id
                      </th> */}
                      <th
                        scope="col"
                        className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Report Type
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                      >
                        Created At
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Doctor Name
                      </th>

                      <th
                        scope="col"
                        className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white text-gray-600 text-sm">
                    {reportsData && reportsData.length > 0 ? (
                      reportsData?.map((contest: any, idx: any) => {
                        return (
                          <tr key={contest?.reportId}>
                            <td className="text-left py-4 px-3">{idx + 1}</td>
                            <td className="text-left py-4 px-3">
                              {contest?.additionalParams?.visitDisplayId}
                            </td>
                            <td className="text-left py-4 px-3">
                              {contest?.additionalParams?.orderBillId?contest?.additionalParams?.orderBillId:contest?.reportRefId}
                            </td>
                            
                            {/* <td className="text-left py-4 px-3">
                              {contest?.additionalParams?.visitDisplayId}
                            </td> */}
                            <td className="text-left py-4 px-3">
                              {contest.reportType}
                            </td>
                            <td className="text-left py-4 px-3">
                              {dateNew(contest?.createdAt)}
                            </td>
                            <td className="text-left py-4 px-3">
                              {contest?.providerInfo?.doctorName}
                            </td>
                            <td className="text-left py-4 px-3">
                              <div
                                className="relative before:z-10 before:absolute before:-left-[2rem] before:-top-3 before:w-max before:max-w-xs before:-translate-x-4/5 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/5 after:-top-3 after:h-0 after:w-0 after:-translate-x-4/5 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                                data-tip="View"
                              >
                                <a
                                  rel="noreferrer"
                                  href={contest?.reportUrl}
                                  target="_blank"
                                  className="cursor-pointer"
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth="1.5"
                                    stroke="currentColor"
                                    className="w-6 h-6"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3"
                                    />
                                  </svg>
                                </a>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <td
                        className="px-6 py-4 text-sm font-medium text-500 text-left"
                        colSpan={6}
                      >
                        No Reports Found
                      </td>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
export default Reports;
