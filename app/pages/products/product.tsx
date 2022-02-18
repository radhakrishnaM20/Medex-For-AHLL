import type { NextPage } from 'next'
import { useRouter } from 'next/router';
import { useForm } from 'react-hook-form';
import React, { useState, useRef } from 'react';
import axios from 'axios';
import Link from 'next/link';


const product: NextPage = () => {
  const { register, handleSubmit, reset, formState, setValue, resetField, getValues } = useForm();
  const { errors } = formState;
  const multipleFilesList: any = [];
  const fileNamelist: any = [];
  let images = [];

  const uploadFile = async (e: any) => {
    console.log("Uploading file...");
    for (let i = 0; i < e.length; i++) {
      multipleFilesList.push(e[i]);
      console.log(e[i]);
      fileNamelist.push(e[i].name);
    }
    setValue("ImageName", fileNamelist);
    console.log(getValues("ImageName"));
    for (let i = 0; i < e.length; i++) {
      images.push(URL.createObjectURL(e[i]));
      console.log(URL.createObjectURL(e[i]));
    }
    const formData = new FormData();
    for (var j = 0; j < e.length; j++) {
      //      formData.append("fileInput", e[j]);
      formData.append('fileInput', e[j]);
    }
  }

  const handleSingleFileChange = async (e: any) => {
    const files = e.target.files[0];
    let formData = new FormData();
    formData.append('fileInput', files);
  };

  const handleFileChange = () => (e: any) => {
    e.preventDefault();
    const files = e.target.files;
    uploadFile(files);
  };

  function onSubmit(data: any, e: any) {
    e.preventDefault();
    createProduct(data, e);//data
  }

  const createProduct = async (data: any, e: any) => {
    const objform = new FormData();
    e.preventDefault();
    for (var j = 0; j < multipleFilesList.length; j++) {
      objform.append('fileInput', multipleFilesList[j]);
    }

    const resp = await axios.post(`${process.env.APIBase_URL}api/products/productwise`, data).then((resp: any) => {
      console.log(`response:${resp}`);
      alert('data submitted.....!');
    })
      .catch((err: any) => {
        alert(err);
        console.log(err);
      });
    console.log(resp);
    reset();

    //below code is required while checking with nest js API,Please don't delete it

    // try {
    //   const response = await fetch(process.env.APIBase_URL + "file-upload", {
    //     method: "POST",
    //     body: objform,
    //     mode: 'cors',
    //   });
    //   if (response.status === 200 || response.status === 201) {
    //     alert("successfully uploaded file");
    //   } else {
    //     alert("failed to upload");
    //   }
    // }
    // catch (e) {
    //   console.log(e);
    //   alert("some error occured while uploading file");
    // }    
    // Upto here 
  }
  return (
    <>
      <div className="bg-white px-1 py-5 border-b border-gray-200 sm:px-1">
        <div className="-ml-4 -mt-2 flex items-center justify-between flex-wrap sm:flex-nowrap border-b border-gray-200">
          <div className="ml-4 mt-2">
            <h1 className="text-lg leading-6 font-medium text-gray-900">Product Details</h1>
          </div>
        </div>
        {/* <h1 className="text-3xl text-center bg-gray-200 text-gray-700 border border-gray-200">Product details</h1> */}
        <form className="w-full bg-white p-2 rounded-lg lg:rounded-l-none" onSubmit={handleSubmit(onSubmit)}>
          <div className=" border-gray-200">
            <div className="px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">
                <input {...register('productName', { required: 'Please Enter Product Name', maxLength: 30, pattern: { value: /^[a-zA-Z0-9 ]*$/, message: "Please enter Alphanumeric values" } })} className={`appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500 ${errors.productName ? 'is-invalid' : ''} `} id="txtProductName" type="text" placeholder="Product Name"  ></input>
                <div className="invalid-feedback text-red-500">{errors.productName?.message}</div>
              </dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-1">
                <input {...register('productCode', { required: 'Please Enter Product Code', maxLength: 30, pattern: { value: /^[a-zA-Z0-9 ]*$/, message: "Please enter Alphanumeric values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-last-name" type="text" placeholder="Product Code"></input>
                <div className="invalid-feedback text-red-500">{errors.productCode?.message}</div>
              </dd>
            </div>
            <div className="px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">
                <select {...register('supplier', { required: 'Please Select Supplier' })} className="block appearance-none w-full bg-white border border-gray-400 hover:border-gray-500 px-4 py-2 pr-8 rounded shadow leading-tight focus:outline-none focus:shadow-outline" id="grid-last-name">
                  <option value="">-- Supplier --</option>
                  <option value="Rk Enterprises">Rk Enterprises</option>
                  <option value="Sandy">Sandy</option>
                  <option value="Srini Traders">Srini Traders</option>
                </select>
                <div className="invalid-feedback text-red-500">{errors.supplier?.message}</div>
              </dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-1">
                <input {...register('sKU', { required: 'Please Enter sKU', maxLength: 30, pattern: { value: /^[a-zA-Z0-9]*$/, message: "Please enter Alphanumeric values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="SKU"></input>
                <div className="invalid-feedback text-red-500">{errors.SKU?.message}</div>
              </dd>
            </div>
            <div className="px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">  <select {...register('category', { required: 'Please Select category', maxLength: 30 })} className="block appearance-none w-full bg-white border border-gray-400 hover:border-gray-500 px-4 py-2 pr-8 rounded shadow leading-tight focus:outline-none focus:shadow-outline" id="grid-last-name">
                <option value="">-- Category --</option>
                <option value="Sports">Sports</option>
                <option value="Electronics">Electronics</option>
                <option value="General">General</option>
              </select>
                <div className="invalid-feedback text-red-500">{errors.category?.message}</div>
              </dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-1">
                <select {...register('quantity', { required: 'Please Select quantity', maxLength: 30 })} className="block appearance-none w-full bg-white border border-gray-400 hover:border-gray-500 px-4 py-2 pr-8 rounded shadow leading-tight focus:outline-none focus:shadow-outline" id="grid-last-name">
                  <option value="">-- Quantity Per Unit --</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                </select>
                <div className="invalid-feedback text-red-500">{errors.quantity?.message}</div>
              </dd>
            </div>
            <div className="px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500"> <input {...register('unitPrice', { required: 'Please Enter unit Price', maxLength: 30, pattern: { value: /^[0-9.]*$/, message: "Please enter Numeric/Decimal values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="Unit price"></input>
                <div className="invalid-feedback text-red-500">{errors.unitPrice?.message}</div></dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-1">
                <input {...register('msrp', { required: 'Please Enter msrp', maxLength: 30, pattern: { value: /^[0-9.]*$/, message: "Please enter Numeric/decimal values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="MSRP"></input>
                <div className="invalid-feedback text-red-500">{errors.msrp?.message}</div>
              </dd>
            </div>
            <div className="px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">
                <select {...register('availableSize', { required: 'Please Select Available Size', maxLength: 30 })} className="block appearance-none w-full bg-white border border-gray-400 hover:border-gray-500 px-4 py-2 pr-8 rounded shadow leading-tight focus:outline-none focus:shadow-outline" id="grid-supplier">
                  <option value="">-- Available Size --</option>
                  <option value="All">All</option>
                  <option value="S">S</option>
                  <option value="M">M</option>
                  <option value="L">L</option>
                  <option value="XL">xL</option>
                  <option value="XXL">xxL</option>
                </select>
                <div className="invalid-feedback text-red-500">{errors.availableSize?.message}</div>
              </dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-1">
                <input {...register('discount', { required: 'Please Enter Discount', maxLength: 30, pattern: { value: /^[0-9]*$/, message: "Please enter Numeric values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="Discount(%)"></input>
                <div className="invalid-feedback text-red-500">{errors.discount?.message}</div>
              </dd>
            </div>
            <div className="px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">
                <select {...register('availableColors', { required: 'Please Select Available colors', maxLength: 30 })} className="block appearance-none w-full bg-white border border-gray-400 hover:border-gray-500 px-4 py-2 pr-8 rounded shadow leading-tight focus:outline-none focus:shadow-outline" id="grid-last-name">
                  <option value="">-- Available Colors --</option>
                  <option value="All">All</option>
                  <option value="White">White</option>
                  <option value="Green">Green</option>
                  <option value="Red">Red</option>
                  <option value="Yellow">Yellow</option>
                </select>
                <div className="invalid-feedback text-red-500">{errors.availableColors?.message}</div>
              </dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-1">
                <input {...register('unitWeight', { required: 'Please Enter Unit Weight', maxLength: 30, pattern: { value: /^[0-9]*$/, message: "Please enter Numeric values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="Unit Weight"></input>
                <div className="invalid-feedback text-red-500">{errors.unitWeight?.message}</div></dd>
            </div>
            <div className="px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">
                <input {...register('unitsInStock', { required: 'Please Enter Units In Stock', maxLength: 30, pattern: { value: /^[0-9]*$/, message: "Please enter Numeric values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="Units In Stock"></input>
                <div className="invalid-feedback text-red-500">{errors.unitsInStock?.message}</div>
              </dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-1">
                <input {...register('unitsinOrder', { required: 'Please Enter Units In Order', maxLength: 30, pattern: { value: /^[0-9]*$/, message: "Please enter Numeric values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="Units On order"></input>
                <div className="invalid-feedback text-red-500">{errors.unitsinOrder?.message}</div></dd>
            </div>
            <div className="px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500"> <input {...register('reOrderLevel', { required: 'Please Enter ReOrder Level', maxLength: 30, pattern: { value: /^[0-9]*$/, message: "Please enter Numeric values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="Reorder Level"></input>
                <div className="invalid-feedback text-red-500">{errors.reOrderLevel?.message}</div></dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-1">
                <select {...register('productAvailable', { required: 'Please Select product Available' })} className="block appearance-none w-full bg-white border border-gray-400 hover:border-gray-500 px-4 py-2 pr-8 rounded shadow leading-tight focus:outline-none focus:shadow-outline" id="grid-Product-Available">
                  <option value="">-- Product Available --</option>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
                <div className="invalid-feedback text-red-500">{errors.productAvailable?.message}</div></dd>
            </div>
            <div className="px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">  <select {...register('discountAvailable', { required: 'Please Enter Discount Available' })} className="block appearance-none w-full bg-white border border-gray-400 hover:border-gray-500 px-4 py-2 pr-8 rounded shadow leading-tight focus:outline-none focus:shadow-outline" id="grid-Discount-Available">
                <option value="">-- Discount Available --</option>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
                <div className="invalid-feedback text-red-500">{errors.discountAvailable?.message}</div></dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-1">
                <input {...register('ranking', { required: 'Please Enter Ranking', maxLength: 5, pattern: { value: /^[0-9]*$/, message: "Please enter Numeric values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="Ranking"></input>
                <div className="invalid-feedback text-red-500">{errors.ranking?.message}</div>
              </dd>
            </div>
            <div className="px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">
                <input {...register('note', { maxLength: 250 })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="Note"></input>
                <div className="invalid-feedback text-red-500">{errors.note?.message}</div>
              </dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-1">
                <input {...register('imageName')} type="file" id="fileInput1" name="fileinput" multiple onChange={handleFileChange()} />
                <div className="invalid-feedback text-red-500">{errors.imageName?.message}</div>
              </dd>
            </div>
            <div className="px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">
                <button className="bg-teal-500 text-white active:bg-teal-600 font-bold uppercase text-xs px-4 py-2 rounded shadow hover:shadow-md outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150" id="btnSubmit" name="Submit">Submit</button>
              </dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-1">
                <Link href="/products/productlist" ><a className="bg-amber-500 text-white active:bg-amber-600 font-bold uppercase text-xs px-4 py-2 rounded shadow hover:shadow-md outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150"><span>Product(s) List</span></a></Link>
              </dd>
            </div>
          </div>

        </form>
      </div>
    </>
  )
}
export default product;
