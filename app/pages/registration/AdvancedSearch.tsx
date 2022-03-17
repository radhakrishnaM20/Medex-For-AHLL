import type { NextPage } from 'next';
import { useRef, useState } from 'react';
import {useRouter} from "next/router";
import axios from 'axios';
import { Dialog } from '@headlessui/react';
const Advancedsearch: NextPage = () => {
    const cancelButtonRef = useRef(null);
    const [open, setOpen] = useState(false);

  return (
    <>
       
       <div>
                  <div className="mx-auto flex text-lg items-center justify-center py-3 bg-green-100">
                    <Dialog.Title
                      as="h3"
                      className="text-lg leading-6 font-medium text-gray-900"
                    >
                      Advanced Options
                    </Dialog.Title>
                  </div>
                  <div className="mt-3 sm:mt-5">
                    <div className="mt-2">
                      <div className="w-full max-w-xs">
                        <label
                          htmlFor="currency"
                          className="block text-base font-medium text-gray-500"
                        >
                          Filter criteria
                        </label>
                        <div className="mt-1.5 relative">
                          <select className="block w-full bg-none bg-white border border-gray-300 rounded-md pl-3 pr-10 py-2 text-base text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
                            <option>Select saved filter</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <div className="bg-gray-200 py-4 mt-4">
                          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-4">
                            <div className="mb-3 rounded-lg bg-gray-200 overflow-hidden  divide-y divide-gray-200 sm:divide-y-0 sm:grid sm:grid-cols-2 sm:gap-px">
                              <div className="rounded-tl-lg rounded-tr-lg sm:rounded-tr-none  relative group bg-white p-6">
                                <div className="flex items-center mb-2">
                                  <input
                                    id="Vdate"
                                    name="notification-method"
                                    type="radio"
                                    className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300"
                                  />
                                  <label
                                    htmlFor="Vdate"
                                    className="ml-3 block text-sm font-medium text-gray-700"
                                  >
                                    Visit date
                                  </label>
                                </div>

                                <form action="#" method="POST">
                                  <div className="grid grid-cols-12 gap-6">
                                    <div className="col-span-6 sm:col-span-6">
                                      <label
                                        htmlFor="from"
                                        className="block text-sm font-medium text-gray-700"
                                      >
                                        From
                                      </label>
                                      <input
                                        type="date"
                                        name="from"
                                        id="from"
                                        autoComplete="from"
                                        className="block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                      />
                                    </div>

                                    <div className="col-span-6 sm:col-span-6">
                                      <label
                                        htmlFor="to"
                                        className="block text-sm font-medium text-gray-700"
                                      >
                                        To
                                      </label>
                                      <input
                                        type="date"
                                        name="to"
                                        id="to"
                                        autoComplete="to"
                                        className="block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                      />
                                    </div>
                                  </div>
                                </form>

                                <h3 className="my-3">AND</h3>

                                <div className="grid grid-cols-12 gap-6">
                                  <div className="col-span-6 sm:col-span-6">
                                    <div className="flex items-center mb-2">
                                      <input
                                        id="vstatus"
                                        name="vstatus"
                                        type="radio"
                                        className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300"
                                      />
                                      <label
                                        htmlFor="vstatus"
                                        className="ml-3 block text-sm font-medium text-gray-700"
                                      >
                                        Visit Status
                                      </label>
                                    </div>

                                    <div className="relative rounded-lg border border-gray-300 bg-white px-3 py-3 shadow-sm flex items-center space-x-3 hover:border-gray-400 focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-pink-500">
                                      <fieldset className="space-y-3">
                                        <div className="relative flex items-start">
                                          <div className="flex items-center h-5">
                                            <input
                                              id="comments"
                                              aria-describedby="comments-description"
                                              name="comments"
                                              type="checkbox"
                                              className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                                            />
                                          </div>
                                          <div className="ml-3 text-sm">
                                            <label
                                              htmlFor="comments"
                                              className="font-medium text-gray-700"
                                            >
                                              Select All
                                            </label>
                                            <span
                                              id="comments-description"
                                              className="text-gray-500"
                                            >
                                              <span className="sr-only">
                                                Select All
                                              </span>
                                            </span>
                                          </div>
                                        </div>
                                        <div className="relative flex items-start">
                                          <div className="flex items-center h-5">
                                            <input
                                              id="candidates"
                                              aria-describedby="candidates-description"
                                              name="candidates"
                                              type="checkbox"
                                              className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                                            />
                                          </div>
                                          <div className="ml-3 text-sm">
                                            <label
                                              htmlFor="candidates"
                                              className="font-medium text-gray-700"
                                            >
                                              Active
                                            </label>
                                            <span
                                              id="candidates-description"
                                              className="text-gray-500"
                                            >
                                              <span className="sr-only">
                                                Active{" "}
                                              </span>
                                            </span>
                                          </div>
                                        </div>
                                        <div className="relative flex items-start">
                                          <div className="flex items-center h-5">
                                            <input
                                              id="offers"
                                              aria-describedby="offers-description"
                                              name="offers"
                                              type="checkbox"
                                              className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                                            />
                                          </div>
                                          <div className="ml-3 text-sm">
                                            <label
                                              htmlFor="offers"
                                              className="font-medium text-gray-700"
                                            >
                                              Inactive
                                            </label>
                                            <span
                                              id="offers-description"
                                              className="text-gray-500"
                                            >
                                              <span className="sr-only">
                                                Inactive{" "}
                                              </span>
                                            </span>
                                          </div>
                                        </div>
                                      </fieldset>
                                    </div>
                                  </div>

                                  <div className="col-span-6 sm:col-span-6">
                                    <div className="flex items-center mb-2">
                                      <input
                                        id="bstatus"
                                        name="vstatus"
                                        type="radio"
                                        className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300"
                                      />
                                      <label
                                        htmlFor="bstatus"
                                        className="ml-3 block text-sm font-medium text-gray-700"
                                      >
                                        Bill Status
                                      </label>
                                    </div>

                                    <div className="relative rounded-lg border border-gray-300 bg-white px-6 py-5 shadow-sm flex items-center space-x-3 hover:border-gray-400 focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-pink-500">
                                      <fieldset className="space-y-3">
                                        <div className="relative flex items-start">
                                          <div className="flex items-center h-5">
                                            <input
                                              id="Select"
                                              aria-describedby="Select-description"
                                              name="Select"
                                              type="checkbox"
                                              className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                                            />
                                          </div>
                                          <div className="ml-3 text-sm">
                                            <label
                                              htmlFor="Select"
                                              className="font-medium text-gray-700"
                                            >
                                              Select All
                                            </label>
                                            <span
                                              id="Select-description"
                                              className="text-gray-500"
                                            >
                                              <span className="sr-only">
                                                Select All
                                              </span>
                                            </span>
                                          </div>
                                        </div>
                                        <div className="relative flex items-start">
                                          <div className="flex items-center h-5">
                                            <input
                                              id="Open"
                                              aria-describedby="Open-description"
                                              name="Open"
                                              type="checkbox"
                                              className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                                            />
                                          </div>
                                          <div className="ml-3 text-sm">
                                            <label
                                              htmlFor="Open"
                                              className="font-medium text-gray-700"
                                            >
                                              Open
                                            </label>
                                            <span
                                              id="Open-description"
                                              className="text-gray-500"
                                            >
                                              <span className="sr-only">
                                                Open
                                              </span>
                                            </span>
                                          </div>
                                        </div>
                                        <div className="relative flex items-start">
                                          <div className="flex items-center h-5">
                                            <input
                                              id="Finalized"
                                              aria-describedby="Finalized-description"
                                              name="Finalized"
                                              type="checkbox"
                                              className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                                            />
                                          </div>
                                          <div className="ml-3 text-sm">
                                            <label
                                              htmlFor="Finalized"
                                              className="font-medium text-gray-700"
                                            >
                                              Finalized
                                            </label>
                                            <span
                                              id="Finalized-description"
                                              className="text-gray-500"
                                            >
                                              <span className="sr-only">
                                                Finalized{" "}
                                              </span>
                                            </span>
                                          </div>
                                        </div>

                                        <div className="relative flex items-start">
                                          <div className="flex items-center h-5">
                                            <input
                                              id="Closed"
                                              aria-describedby="Closed-description"
                                              name="Closed"
                                              type="checkbox"
                                              className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                                            />
                                          </div>
                                          <div className="ml-3 text-sm">
                                            <label
                                              htmlFor="Closed"
                                              className="font-medium text-gray-700"
                                            >
                                              Closed
                                            </label>
                                            <span
                                              id="Closed-description"
                                              className="text-gray-500"
                                            >
                                              <span className="sr-only">
                                                Closed{" "}
                                              </span>
                                            </span>
                                          </div>
                                        </div>
                                      </fieldset>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              <div className=" sm:rounded-tr-lg   relative group bg-white p-6">
                                <div className="flex items-center mb-2">
                                  <input
                                    id="adate"
                                    name="notification-method"
                                    type="radio"
                                    className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300"
                                  />
                                  <label
                                    htmlFor="adate"
                                    className="ml-3 block text-sm font-medium text-gray-700"
                                  >
                                    Appointment Date
                                  </label>
                                </div>

                                <form action="#" method="POST">
                                  <div className="grid grid-cols-12 gap-6">
                                    <div className="col-span-6 sm:col-span-6">
                                      <label
                                        htmlFor="from"
                                        className="block text-sm font-medium text-gray-700"
                                      >
                                        From
                                      </label>
                                      <input
                                        type="date"
                                        name="from"
                                        id="from"
                                        autoComplete="from"
                                        className="block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                      />
                                    </div>

                                    <div className="col-span-6 sm:col-span-6">
                                      <label
                                        htmlFor="to"
                                        className="block text-sm font-medium text-gray-700"
                                      >
                                        To
                                      </label>
                                      <input
                                        type="date"
                                        name="to"
                                        id="to"
                                        autoComplete="to"
                                        className="block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                      />
                                    </div>
                                  </div>
                                </form>
                              </div>
                            </div>

                            <h3 className="my-3">AND</h3>

                            <div className="rounded-lg bg-gray-200 overflow-hidden shadow divide-y divide-gray-200 sm:divide-y-0 sm:grid sm:grid-cols-2 sm:gap-px">
                              <div className="rounded-tl-lg rounded-tr-lg sm:rounded-tr-none    relative group bg-white p-6 focus-within:ring-2 focus-within:ring-inset focus-within:ring-indigo-500">
                                <div className="grid grid-cols-12 gap-6">
                                  <div className="col-span-6 sm:col-span-6">
                                    <div className="flex items-center mb-2">
                                      <input
                                        id="Department"
                                        name="Department"
                                        type="radio"
                                        className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300"
                                      />
                                      <label
                                        htmlFor="Department"
                                        className="ml-3 block text-sm font-medium text-gray-700"
                                      >
                                        Department
                                      </label>
                                    </div>

                                    <div className="relative rounded-lg border border-gray-300 bg-white px-3 py-3 shadow-sm flex items-center space-x-3 hover:border-gray-400 focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-pink-500">
                                      <fieldset className="space-y-3">
                                        <div className="relative flex items-start">
                                          <div className="flex items-center h-5">
                                            <input
                                              id="select1"
                                              aria-describedby="select1-description"
                                              name="select1"
                                              type="checkbox"
                                              className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                                            />
                                          </div>
                                          <div className="ml-3 text-sm">
                                            <label
                                              htmlFor="select1"
                                              className="font-medium text-gray-700"
                                            >
                                              Select All
                                            </label>
                                            <span
                                              id="select1-description"
                                              className="text-gray-500"
                                            >
                                              <span className="sr-only">
                                                Select All
                                              </span>
                                            </span>
                                          </div>
                                        </div>
                                        <div className="relative flex items-start">
                                          <div className="flex items-center h-5">
                                            <input
                                              id="FirstFloor"
                                              aria-describedby="FirstFloor"
                                              name="FirstFloor"
                                              type="checkbox"
                                              className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                                            />
                                          </div>
                                          <div className="ml-3 text-sm">
                                            <label
                                              htmlFor="FirstFloor"
                                              className="font-medium text-gray-700"
                                            >
                                              First Floor Nursing Station
                                            </label>
                                            <span
                                              id="FirstFloor"
                                              className="text-gray-500"
                                            >
                                              <span className="sr-only">
                                                First
                                              </span>
                                            </span>
                                          </div>
                                        </div>
                                        <div className="relative flex items-start">
                                          <div className="flex items-center h-5">
                                            <input
                                              id="SecondFloor"
                                              aria-describedby="SecondFloor"
                                              name="SecondFloor"
                                              type="checkbox"
                                              className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                                            />
                                          </div>
                                          <div className="ml-3 text-sm">
                                            <label
                                              htmlFor="SecondFloor"
                                              className="font-medium text-gray-700"
                                            >
                                              Second Floor Nursing Station
                                            </label>
                                            <span
                                              id="SecondFloor"
                                              className="text-gray-500"
                                            >
                                              <span className="sr-only">
                                                Second{" "}
                                              </span>
                                            </span>
                                          </div>
                                        </div>
                                      </fieldset>
                                    </div>
                                  </div>

                                  <div className="col-span-6 sm:col-span-6">
                                    <div className="flex items-center mb-2">
                                      <input
                                        id="Doctor"
                                        name="Doctor"
                                        type="radio"
                                        className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300"
                                      />
                                      <label
                                        htmlFor="Doctor"
                                        className="ml-3 block text-sm font-medium text-gray-700"
                                      >
                                        Doctor
                                      </label>
                                    </div>

                                    <div className="relative rounded-lg border border-gray-300 bg-white px-6 py-5 shadow-sm flex items-center space-x-3 hover:border-gray-400 focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-pink-500">
                                      <fieldset className="space-y-3">
                                        <div className="relative flex items-start">
                                          <div className="flex items-center h-5">
                                            <input
                                              id="Select2"
                                              aria-describedby="Select2"
                                              name="Select2"
                                              type="checkbox"
                                              className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                                            />
                                          </div>
                                          <div className="ml-3 text-sm">
                                            <label
                                              htmlFor="Select"
                                              className="font-medium text-gray-700"
                                            >
                                              Select All
                                            </label>
                                            <span
                                              id="Select2"
                                              className="text-gray-500"
                                            >
                                              <span className="sr-only">
                                                Select2
                                              </span>
                                            </span>
                                          </div>
                                        </div>
                                        <div className="relative flex items-start">
                                          <div className="flex items-center h-5">
                                            <input
                                              id="Research"
                                              aria-describedby="Research"
                                              name="Research"
                                              type="checkbox"
                                              className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                                            />
                                          </div>
                                          <div className="ml-3 text-sm">
                                            <label
                                              htmlFor="Research"
                                              className="font-medium text-gray-700"
                                            >
                                              Adyar Advanced Orthopedic Research
                                              Centre
                                            </label>
                                            <span
                                              id="Research"
                                              className="text-gray-500"
                                            >
                                              <span className="sr-only">
                                                Research
                                              </span>
                                            </span>
                                          </div>
                                        </div>

                                        <div className="relative flex items-start">
                                          <div className="flex items-center h-5">
                                            <input
                                              id="Asian"
                                              aria-describedby="Asian"
                                              name="Asian"
                                              type="checkbox"
                                              className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                                            />
                                          </div>
                                          <div className="ml-3 text-sm">
                                            <label
                                              htmlFor="Asian"
                                              className="font-medium text-gray-700"
                                            >
                                              Asian Institute Of Hair
                                            </label>
                                            <span
                                              id="Asian"
                                              className="text-gray-500"
                                            >
                                              <span className="sr-only">
                                                Asian{" "}
                                              </span>
                                            </span>
                                          </div>
                                        </div>
                                      </fieldset>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              <div className=" sm:rounded-tr-lg   relative group bg-white p-6 focus-within:ring-2 focus-within:ring-inset focus-within:ring-indigo-500">
                                <div className="grid grid-cols-12 gap-6">
                                  <div className="col-span-6 sm:col-span-6">
                                    <div className="flex items-center mb-2">
                                      <input
                                        id="Insurance"
                                        name="Insurance"
                                        type="radio"
                                        className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300"
                                      />
                                      <label
                                        htmlFor="Insurance"
                                        className="ml-3 block text-sm font-medium text-gray-700"
                                      >
                                        Insurance
                                      </label>
                                    </div>

                                    <div className="relative rounded-lg border border-gray-300 bg-white px-3 py-3 shadow-sm  space-x-3 hover:border-gray-400 focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-pink-500">
                                      <p className="my-3 text-sm">
                                        PRIMARY INSURANCE
                                      </p>
                                      <fieldset className="space-y-3">
                                        <div className="relative flex items-start">
                                          <div className="flex items-center h-5">
                                            <input
                                              id="select6"
                                              aria-describedby="select6-description"
                                              name="select6"
                                              type="checkbox"
                                              className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                                            />
                                          </div>
                                          <div className="ml-3 text-sm">
                                            <label
                                              htmlFor="select6"
                                              className="font-medium text-gray-700"
                                            >
                                              Select All
                                            </label>
                                            <span
                                              id="select6-description"
                                              className="text-gray-500"
                                            >
                                              <span className="sr-only">
                                                Select All
                                              </span>
                                            </span>
                                          </div>
                                        </div>
                                        <div className="relative flex items-start">
                                          <div className="flex items-center h-5">
                                            <input
                                              id="APOLLO"
                                              aria-describedby="APOLLO"
                                              name="APOLLO"
                                              type="checkbox"
                                              className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                                            />
                                          </div>
                                          <div className="ml-3 text-sm">
                                            <label
                                              htmlFor="APOLLO"
                                              className="font-medium text-gray-700"
                                            >
                                              APOLLO MUNICH HEALTH INSURANCE
                                              COMPANY LIMITED
                                            </label>
                                            <span
                                              id="APOLLO"
                                              className="text-gray-500"
                                            >
                                              <span className="sr-only">
                                                APOLLO
                                              </span>
                                            </span>
                                          </div>
                                        </div>
                                        <div className="relative flex items-start">
                                          <div className="flex items-center h-5">
                                            <input
                                              id="SUGAR"
                                              aria-describedby="SUGAR"
                                              name="SUGAR"
                                              type="checkbox"
                                              className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                                            />
                                          </div>
                                          <div className="ml-3 text-sm">
                                            <label
                                              htmlFor="SUGAR"
                                              className="font-medium text-gray-700"
                                            >
                                              APOLLO SUGAR CLINICS
                                            </label>
                                            <span
                                              id="SUGAR"
                                              className="text-gray-500"
                                            >
                                              <span className="sr-only">
                                                SUGAR{" "}
                                              </span>
                                            </span>
                                          </div>
                                        </div>
                                      </fieldset>
                                    </div>
                                  </div>

                                  <div className="col-span-6 sm:col-span-6">
                                    <div className="relative rounded-lg border border-gray-300 bg-white px-3 py-3 shadow-sm  space-x-3 hover:border-gray-400 focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-pink-500">
                                      <p className="my-3 text-sm">
                                        SECONDARY INSURANCE
                                      </p>
                                      <fieldset className="space-y-3">
                                        <div className="relative flex items-start">
                                          <div className="flex items-center h-5">
                                            <input
                                              id="Select2"
                                              aria-describedby="Select4"
                                              name="Select2"
                                              type="checkbox"
                                              className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                                            />
                                          </div>
                                          <div className="ml-3 text-sm">
                                            <label
                                              htmlFor="Select4"
                                              className="font-medium text-gray-700"
                                            >
                                              Select All
                                            </label>
                                            <span
                                              id="Select4"
                                              className="text-gray-500"
                                            >
                                              <span className="sr-only">
                                                Select4
                                              </span>
                                            </span>
                                          </div>
                                        </div>
                                        <div className="relative flex items-start">
                                          <div className="flex items-center h-5">
                                            <input
                                              id="AARYAVIR"
                                              aria-describedby="AARYAVIR"
                                              name="AARYAVIR"
                                              type="checkbox"
                                              className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                                            />
                                          </div>
                                          <div className="ml-3 text-sm">
                                            <label
                                              htmlFor="AARYAVIR"
                                              className="font-medium text-gray-700"
                                            >
                                              AARYAVIR BUILDCON - FAIRFIELD
                                              MARRIOTT
                                            </label>
                                            <span
                                              id="Research"
                                              className="text-gray-500"
                                            >
                                              <span className="sr-only">
                                                AARYAVIR
                                              </span>
                                            </span>
                                          </div>
                                        </div>

                                        <div className="relative flex items-start">
                                          <div className="flex items-center h-5">
                                            <input
                                              id="ACKO"
                                              aria-describedby="ACKO"
                                              name="ACKO"
                                              type="checkbox"
                                              className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                                            />
                                          </div>
                                          <div className="ml-3 text-sm">
                                            <label
                                              htmlFor="ACKO"
                                              className="font-medium text-gray-700"
                                            >
                                              ACKO GENERAL INSURANCE LIMITED
                                            </label>
                                            <span
                                              id="ACKO"
                                              className="text-gray-500"
                                            >
                                              <span className="sr-only">
                                                ACKO{" "}
                                              </span>
                                            </span>
                                          </div>
                                        </div>
                                      </fieldset>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
                  <button
                    type="button"
                    className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:col-start-2 sm:text-sm"
                  >
                    Search
                  </button>
                  <button
                    type="button"
                    className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:col-start-1 sm:text-sm"
                    onClick={() => setOpen(false)}
                    ref={cancelButtonRef}
                  >
                    Cancel
                  </button>
                </div>
       
    </>
  )
}

export default Advancedsearch
