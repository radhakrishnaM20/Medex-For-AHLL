import React from "react";
import { Fragment, useEffect, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { PaperClipIcon, XIcon } from "@heroicons/react/outline";
import { nanoid } from "nanoid";
import { MedexOrderStatus } from "../../models/MedexOrder";
import { Printer } from "heroicons-react";
import router, { useRouter } from "next/router";
import blobService from "../../services/blob.service";
import Loader from "./Loader";
function ParameterSlider({
  show,
  setShow,
  inclusions,
  tableItemData,
  setTableItemData,
  ApiData,
  setParameters1,
}: any) {
  const close = () => {
    setShow(false);
  };
  const [parameterInfo, setParametersInfo] = useState<any>({
    parameterType: "",
    parameterValue: "",
  });
  const [parameters, setParameters] = useState<any>([]);
  const [loading, setLoading] = useState(false);

  console.log(inclusions, "parameters and attachments in slider");
  if (parameters?.length > 0) {
    parameters.map((items: any) => {
      parameterInfo.parameterType = items;
      parameters.push(parameterInfo);
    });
  }

  const getParametersFromInput = (value: any, keys: any) => {
    inclusions?.parameters?.map((objParams: any) => {
      if (objParams?.parameterType === keys) {
        objParams.parameterValue = value;
      }
    });
    console.log(inclusions, `inclusions1231`);
  };
  let attachmentsIn: any = [];
  const submitHandler = () => {
    tableItemData.map((item: any) => {
      if (item?.itemId === inclusions?.itemId) {
        item.attachments = inclusions?.attachments;
        item.parameters = inclusions?.parameters; //getparameters
      }
    });
    console.log(attachmentsIn, `attachmentsIn`);
    setTableItemData(tableItemData);
    setShow(false);
  };

  const fileHandler = async (event: any, info: any) => {
    console.log(info, "info data passing blob");
    const file = event.target.files;
    setLoading(true);
    let reader = new FileReader();
    reader.readAsDataURL(file[0]);
    reader.onload = (e) => {
      const imageData = { file: e.target?.result };
      //   setEmployeeDocuments(imageData);
    };
    const [parameterInfo, setParametersInfo] = useState<any>({
        parameterType: "",
        parameterValue: ""
    })
    const [parameters, setParameters] = useState<any>(inclusions)
    const [loading, setLoading] = useState(false)

    console.log(inclusions, "parameters and attachments in slider");
    if (parameters?.length > 0) {
        parameters.map((items: any) => {
            parameterInfo.parameterType = items
            parameters.push(parameterInfo)
        })
    }

    const getParametersFromInput = (value: any, keys: any) => {
        parameters?.parameters?.map((objParams: any) => {
            if (objParams?.parameterType === keys) {
                objParams.parameterValue = value;
            }
        })
        setParameters({ ...parameters });
        console.log(parameters, `inclusions1231`)
    }
    let attachmentsIn: any = []
    const submitHandler = () => {
        tableItemData.map((item: any) => {
            if (item?.itemId === inclusions?.itemId) {
                item.attachments = inclusions?.attachments;
                item.parameters = inclusions?.parameters;//getparameters
            }
        })
        console.log(attachmentsIn, `attachmentsIn`)
        setTableItemData(tableItemData)
        setShow(false);
    }

    const fileHandler = async (event: any, info: any) => {
        console.log(info, "info data passing blob");
        const file = event.target.files;
        setLoading(true);
        let reader = new FileReader();
        reader.readAsDataURL(file[0]);
        reader.onload = (e) => {
            const imageData = { file: e.target?.result };
            //   setEmployeeDocuments(imageData);
        };
        const formData = new FormData();
        formData.append("file", file[0]);
        const photoid = nanoid();
        const data = {
            photoid: photoid,
            thumbnailWidth: 65,
            thumbnailHeight: 65,
            file: formData,
        };

        const uploadResult = await blobService.uploadBlob(data);
        const result = JSON.parse(JSON.stringify(uploadResult));

        let attachmentInfo = {
            documentUrl: result?.data?.data?.blobUrl,
            documentType: info,
        }
        attachmentsIn.push(attachmentInfo)
        parameters?.attachments?.map((objParams: any) => {
            if (objParams?.documentType === info) {
                objParams.documentUrl = result?.data?.data?.blobUrl;
            }
        })
        // attachments.push(attachmentInfo);

        // setAttachments([...attachments]);
        // inclusions.attachments = attachments;
        setParameters({ ...parameters });
        console.log(inclusions, `blobyrll`);
        setLoading(false)
    };
    console.log(inclusions, `attachments`)

    const deleteDocs = async (uploadedFile: any) => {
        parameters?.attachments?.filter(
            (value: any) => value?.documentUrl !== uploadedFile?.documentUrl
        );
        console.log(parameters?.attachments?.filter(
            (value: any) => value?.documentUrl !== uploadedFile?.documentUrl
        ), `attachments`)

        // setTableItemData(newBlobUr

        // (
        //     (attaches: any) => attaches?.value?.documentUrl !== uploadedFile?.value?.documentUrl
        // );
        // console.log(newBlobUrl, `newBlobUrl`);
        // setAttachments(newAttchements);
    };
    useEffect(() => {
        setParameters(inclusions);
    }, [inclusions])

    const uploadResult = await blobService.uploadBlob(data);
    const result = JSON.parse(JSON.stringify(uploadResult));

    let attachmentInfo = {
      documentUrl: result?.data?.data?.blobUrl,
      documentType: info,
    };
    attachmentsIn.push(attachmentInfo);
    inclusions?.attachments?.map((objParams: any) => {
      if (objParams?.documentType === info) {
        objParams.documentUrl = result?.data?.data?.blobUrl;
      }
    });
    // attachments.push(attachmentInfo);

    // setAttachments([...attachments]);
    // inclusions.attachments = attachments;

                                                // </div>
                                                <div>
                                                    <button
                                                        value="submit"
                                                        onClick={(e) => {
                                                            submitHandler();
                                                        }}
                                                        className="mt-5 ml-6 text-center inline-flex items-center rounded-md border border-primary-300 bg-primary-500 px-4 py-2 text-md font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                                                    >
                                                        Submit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="ml-4  rounded-md bg-onPrimary text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                                                        onClick={() => close()}
                                                    >
                                                        <span className="sr-only">Close panel</span>
                                                        <XIcon className="h-6 w-6" aria-hidden="true" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="relative mt-6 flex-1 px-4 sm:px-6">
                                            {parameters?.parameters?.length > 0 ?
                                                <div className="relative mt-6 flex-1 px-4 sm:px-6">
                                                    <div>
                                                        <div>
                                                            <div className="w-full">
                                                                <table className="w-full divide-y  divide-gray-200">
                                                                    <thead className="bg-gray-50">
                                                                        <tr>
                                                                            <th
                                                                                scope="col"
                                                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider flex"
                                                                            >
                                                                                Parameters
                                                                            </th>
                                                                            <th
                                                                                scope="col"
                                                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                                            >
                                                                                parameters fields
                                                                            </th>

                                                                        </tr>
                                                                    </thead>
                                                                    <tbody className="bg-white divide-y  divide-gray-200">
                                                                        {
                                                                            parameters?.parameters?.map((params: any, idx: any) => (
                                                                                <tr key={idx}>
                                                                                    <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">{params?.parameterType}
                                                                                    </td>
                                                                                    <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                                                                        <input
                                                                                            id="priceApproval-Remarks"
                                                                                            name="text"
                                                                                            type="text"
                                                                                            value={params?.parameterValue}
                                                                                            className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-onPrimary hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                                                                                            placeholder={params?.parameterType}
                                                                                            onChange={(e) =>
                                                                                                getParametersFromInput(e.target.value, params?.parameterType)}
                                                                                        /></td>
                                                                                    <td>
                                                                                    </td>
                                                                                </tr>
                                                                            ))
                                                                        }
                                                                    </tbody>

                                                                </table>

                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                : null}
                                            {parameters?.attachments?.length > 0 ? <div className="relative mt-6 flex-1 px-4 sm:px-6">
                                                <div>
                                                    <div>
                                                        <div className="w-full">
                                                            <table className="w-full divide-y  divide-gray-200">
                                                                <thead className="bg-gray-50">
                                                                    <tr>
                                                                        <th
                                                                            scope="col"
                                                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider flex"
                                                                        >
                                                                            Attachments
                                                                        </th>
                                                                        <th
                                                                            scope="col"
                                                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                                        >
                                                                            attachment Documents
                                                                        </th>
                                                                        {loading ? (
                                                                            <div className="mb-8 ml-4">
                                                                                <Loader />
                                                                            </div>
                                                                        ) : null}
                                                                    </tr>
                                                                </thead>
                                                                <tbody className="bg-white divide-y  divide-gray-200">

                                                                    {
                                                                        parameters?.attachments?.map((keys: any, idx: any) => (

                                                                            <tr key={idx}>

                                                                                <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">{keys?.documentType}
                                                                                </td>
                                                                                <td>
                                                                                    {keys?.documentUrl.length ?
                                                                                        <div className="flex">
                                                                                            {console.log(keys, "attchs")}

                                                                                            <PaperClipIcon
                                                                                                className="flex-shrink-0 h-5 w-5 text-secondary-400 mr-1"
                                                                                                aria-hidden="true"
                                                                                            />
                                                                                            <a target="_blank" href={keys?.documentUrl}>
                                                                                                <p className="text-ellipsis overflow-hidden">{keys?.documentType}</p>
                                                                                            </a>
                                                                                            <button
                                                                                                onClick={(e) =>
                                                                                                    deleteDocs(keys)
                                                                                                }
                                                                                                style={{
                                                                                                    pointerEvents: "initial",
                                                                                                }}
                                                                                            >
                                                                                                <a href="#">
                                                                                                    <svg
                                                                                                        xmlns="http://www.w3.org/2000/svg"
                                                                                                        className="h-6 w-6 fill-error"
                                                                                                        viewBox="0 0 20 20"
                                                                                                    >
                                                                                                        <path
                                                                                                            fillRule="evenodd"
                                                                                                            d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                                                                                                            clipRule="evenodd"
                                                                                                        />
                                                                                                    </svg>
                                                                                                </a>
                                                                                            </button>
                                                                                        </div>
                                                                                        : null}
                                                                                </td>

                                                                                <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                                                                    <label className="mt-3 inline-flex w-full justify-center rounded-md border border-gray-300 bg-onPrimary px-4 py-2 text-base font-medium text-secondary-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:mt-0 sm:w-auto sm:text-sm">
                                                                                        <svg
                                                                                            className="w-6 h-6"
                                                                                            fill="currentColor"
                                                                                            xmlns="http://www.w3.org/2000/svg"
                                                                                            viewBox="0 0 20 20"
                                                                                        >
                                                                                            <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z" />
                                                                                        </svg>
                                                                                        <span className="px-3 text-sm">
                                                                                            Supporting Documents
                                                                                        </span>
                                                                                        <input

                                                                                            type="file"
                                                                                            className="hidden"

                                                                                            onChange={(e) =>
                                                                                                fileHandler(e, keys?.documentType)
                                                                                            }
                                                                                        />
                                                                                    </label>
                                                                                </td>
                                                                                <td>


                                                                                </td>
                                                                            </tr>
                                                                        ))
                                                                    }
                                                                </tbody>

                                                            </table>

                                                        </div>
                                                    </div>
                                                </div>
                                            </div> : null}

                                        </div>
                                    </div>
                                </Dialog.Panel>
                            </Transition.Child>
                        </div>
                    </div>
                </div>
            </Dialog>
        </Transition.Root>
    );
    console.log(
      inclusions?.attachments?.filter(
        (value: any) => value?.documentUrl !== uploadedFile?.documentUrl
      ),
      `attachments`
    );

    // setTableItemData(newBlobUr

    // (
    //     (attaches: any) => attaches?.value?.documentUrl !== uploadedFile?.value?.documentUrl
    // );
    // console.log(newBlobUrl, `newBlobUrl`);
    // setAttachments(newAttchements);
  };

  return (
    <Transition.Root
      show={show}
      as={Fragment}
      leave="transition ease-in duration-100"
      leaveFrom="opacity-100"
      leaveTo="opacity-0"
    >
      <Dialog
        as="div"
        className="relative z-10"
        onClose={() => {
          close();
        }}
      >
        <div className="fixed inset-0" />

        <div className="fixed inset-0 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden">
            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-fullrounded-lg pl-10">
              <Transition.Child
                as={Fragment}
                enter="transform transition ease-in-out duration-500 sm:duration-700"
                enterFrom="translate-x-full"
                enterTo="translate-x-0"
                leave="transform transition ease-in-out duration-500 sm:duration-700"
                leaveFrom="translate-x-0"
                leaveTo="translate-x-full"
              >
                <Dialog.Panel className="pointer-events-auto w-screen max-w-3xl ">
                  <div className="flex h-full flex-col w-full overflow-y-scroll bg-white shadow-xl">
                    <div className="bg-surface px-4 sm:px-6">
                      <div className="flex items-center justify-between">
                        <div className="ml-3 flex h-7 items-center">
                          <Dialog.Title className="text-lg font-medium text-gray-900 uppercase">
                            <span className="bold">
                              {" "}
                              {inclusions?.itemName}{" "}
                            </span>{" "}
                            ADDITIONAL INFO
                          </Dialog.Title>
                        </div>
                        <div>
                          <button
                            value="submit"
                            onClick={(e) => {
                              submitHandler();
                            }}
                            className="mr-4 mb-4 ml-6 text-center inline-flex items-center rounded-md border border-primary-300 bg-primary-500 px-3 py-2 text-md font-medium text-white text-sm shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                          >
                            Submit
                          </button>
                          <button
                            type="button"
                            className="btn-close box-content pt-4 w-4 h-4 text-black border-none rounded-none opacity-50 focus:shadow-none focus:outline-none focus:opacity-100 hover:text-black hover:opacity-75 hover:no-underline"
                            onClick={() => close()}
                          >
                            <div className="-mb-2">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-7 w-7"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth="2"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M6 18L18 6M6 6l12 12"
                                />
                              </svg>
                            </div>
                          </button>
                        </div>
                      </div>
                    </div>
                          {inclusions?.parameters?.length > 0 ? (
                            <table className="w-full divide-y divide-gray-200">
                              <thead className="bg-gray-100">
                                <tr>
                                  <th
                                    scope="col"
                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider flex"
                                  >
                                    Parameters
                                  </th>
                                  <th
                                    scope="col"
                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                  >
                                    parameters fields
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="bg-white divide-y divide-gray-200">
                                {inclusions?.parameters?.map(
                                  (params: any, idx: any) => (
                                    <tr key={idx}>
                                      <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                        {params?.parameterType}
                                      </td>
                                      <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                        <input
                                          id="priceApproval-Remarks"
                                          name="text"
                                          type="text"
                                          className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-onPrimary hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                                          placeholder={params?.parameterType}
                                          onChange={(e) =>
                                            getParametersFromInput(
                                              e.target.value,
                                              params?.parameterType
                                            )
                                          }
                                          // parameterFieilds(e, keys)
                                          // setParametersInfo({ ...parameterInfo, parameterType: keys, parameterValue: e.target.value })

                                          // }
                                          // onBlur={(e) => getParametersFromInput(e.target.value, keys)}
                                        />
                                      </td>

                                      <td></td>
                                    </tr>
                                  )
                                )}
                              </tbody>
                            </table>
                          ) : null}

                        {inclusions?.attachments?.length > 0 ? (
                          <table className="w-full divide-y divide-gray-200 mt-6">
                            <thead className="mt-4">
                              <tr>
                                <th
                                  scope="col"
                                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider flex"
                                >
                                  Attachments
                                </th>
                                <th
                                  scope="col"
                                  className="px-6 py-3 text-end text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  attachment Documents
                                </th>
                                {loading ? (
                                  <div className="mb-8 ml-4">
                                    <Loader />
                                  </div>
                                ) : null}
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                              {inclusions?.attachments?.map(
                                (keys: any, idx: any) => (
                                  <tr key={idx}>
                                    <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                      {keys?.documentType}
                                    </td>
                                    <td>
                                      {keys?.documentUrl.length ? (
                                        <div className="flex">
                                          {console.log(keys, "attchs")}

                                          <PaperClipIcon
                                            className="flex-shrink-0 h-5 w-5 text-secondary-400 mr-1"
                                            aria-hidden="true"
                                          />
                                          <a
                                            target="_blank"
                                            href={keys?.documentUrl}
                                          >
                                            <p className="text-ellipsis overflow-hidden">
                                              {keys?.documentType}
                                            </p>
                                          </a>
                                          <button
                                            onClick={(e) => deleteDocs(keys)}
                                            style={{
                                              pointerEvents: "initial",
                                            }}
                                          >
                                            <a href="#">
                                              <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                className="h-6 w-6 fill-error"
                                                viewBox="0 0 20 20"
                                              >
                                                <path
                                                  fillRule="evenodd"
                                                  d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                                                  clipRule="evenodd"
                                                />
                                              </svg>
                                            </a>
                                          </button>
                                        </div>
                                      ) : null}
                                    </td>

                                    <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                      <label className="mt-3 -ml-52 inline-flex w-full cursor-pointer justify-center rounded-md border border-gray-300 bg-onPrimary px-4 py-2 text-base font-medium text-secondary-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:mt-0 sm:w-auto sm:text-sm">
                                        <svg
                                          className="w-6 h-6"
                                          fill="currentColor"
                                          xmlns="http://www.w3.org/2000/svg"
                                          viewBox="0 0 20 20"
                                        >
                                          <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z" />
                                        </svg>
                                        <span className="px-3 text-sm">
                                          Supporting Documents
                                        </span>
                                        <input
                                          type="file"
                                          className="hidden cursor-pointer"
                                          onChange={(e) =>
                                            fileHandler(e, keys?.documentType)
                                          }
                                        />
                                      </label>
                                    </td>
                                    <td></td>
                                  </tr>
                                )
                              )}
                            </tbody>
                          </table>
                        ) : null}
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
}

export default ParameterSlider;
