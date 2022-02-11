<<<<<<< HEAD
import type { NextPage } from 'next'
import { useRouter } from 'next/router';
import { useForm } from 'react-hook-form';
import React, { useState, useRef } from 'react';
import { ProductsList } from '../../data/products';
import axios from 'axios';
import Link from 'next/link';

const Product: NextPage = () => {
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

    //alert('multiple files uploaded successfully....!');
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
    try {
      const response = await fetch(process.env.APIBase_URL+"file-upload", {
        method: "POST",
        body: objform,
        mode: 'cors',
      });
      if (response.status === 200 || response.status === 201) {
        alert("successfully uploaded file");
      } else {
        alert("failed to upload");
      }
    } catch (e) {
      console.log(e);
      alert("some error occured while uploading file");
    }
    const resp = await axios.post(`${process.env.APIBase_URL}products/addproduct`, data).then(resp => {
      console.log(`response:${resp}`);
      alert('data submitted.....!');
    })
      .catch(err => {
        alert(err);
        console.log(err);
      });
    console.log(resp);

    // const response1 = await fetch('http://localhost:3000/api/productlist',
    //   {
    //     method: 'POST',
    //     body: JSON.stringify({ data }), //, objFormData: { multipleFilesList } //JSON.stringify({ productData }),
    //     headers: {
    //       'content-type': 'application/json;'
    //     },
    //   });

    // for (var i = 0; i < multipleFilesList.length; i++) {
    //   objform.append("file", multipleFilesList[i])
    //   objform.append('folder', data.ProductName);
    //   const response = await axios.post('http://localhost:3000/api/file', objform);
    //   console.log(`response:${response}`);
    //   objform.delete('file');
    //   objform.delete('folder');
    // }

    // const objProduct = {
    //   ProductId: (ProductsList.length ? ProductsList.length + 1 : 1).toString(),
    //   productName: data.ProductName,
    //   ProductCode: data.ProductCode,
    //   SKU: data.SKU,
    //   Category: data.Category,
    //   Quantity: data.Quantity,
    //   UnitPrice: data.UnitPrice,
    //   Msrp: data.Msrp,
    //   AvailableSize: data.AvailableSize,
    //   Discount: data.Discount,
    //   AvailableColors: data.AvailableColors,
    //   UnitWeight: data.UnitWeight,
    //   UnitsInStock: data.UnitsInStock,
    //   UnitsinOrder: data.UnitsinOrder,
    //   ReOrderLevel: data.ReOrderLevel,
    //   ProductAvailable: data.ProductAvailable,
    //   DiscountAvailable: data.DiscountAvailable,
    //   Ranking: data.Ranking,
    //   Note: data.Note,
    //   ImageName: data.ImageName
    // }
    // console.log(objProduct);
    // ProductsList.push(objProduct);
    reset();
  }
  return (
    <>
      <div>
        <h1 className="text-3xl text-center bg-gray-200 text-gray-700 border border-gray-200">Product details</h1>
        <br />
        <form className="w-full w-full lg:w-7/12 bg-white p-6 rounded-lg lg:rounded-l-none" onSubmit={handleSubmit(onSubmit)}>
          <div className="flex flex-wrap -mx-3 mb-6">
            <div className="w-full md:w-1/2 px-3 mb-6 md:mb-0">
              <input {...register('ProductName', { required: 'Please Enter Product Name', maxLength: 30, pattern: { value: /^[a-zA-Z0-9 ]*$/, message: "Please enter Alphanumeric values" } })} className={`appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500 ${errors.ProductName ? 'is-invalid' : ''} `} id="txtProductName" type="text" placeholder="Product Name"  ></input>
              <div className="invalid-feedback text-red-500">{errors.ProductName?.message}</div>
            </div>
            <div className="w-full md:w-1/2 px-3">
              <input {...register('ProductCode', { required: 'Please Enter Product Code', maxLength: 30, pattern: { value: /^[a-zA-Z0-9 ]*$/, message: "Please enter Alphanumeric values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-last-name" type="text" placeholder="Product Code"></input>
              <div className="invalid-feedback text-red-500">{errors.ProductCode?.message}</div>
            </div>
          </div>
          <div className="flex flex-wrap -mx-3 mb-6">
            <div className="w-full md:w-1/2 px-3 mb-6 md:mb-0">
              <select {...register('Supplier', { required: 'Please Select Supplier' })} className="block appearance-none w-full bg-white border border-gray-400 hover:border-gray-500 px-4 py-2 pr-8 rounded shadow leading-tight focus:outline-none focus:shadow-outline" id="grid-last-name">
                <option value="-- Supplier --">-- Supplier --</option>
                <option value="Rk Enterprises">Rk Enterprises</option>
                <option value="Sandy">Sandy</option>
                <option value="Srini Traders">Srini Traders</option>
              </select>
              <div className="invalid-feedback text-red-500">{errors.Supplier?.message}</div>
            </div>
            <div className="w-full md:w-1/2 px-3">
              <input {...register('SKU', { required: 'Please Enter SKU', maxLength: 30, pattern: { value: /^[a-zA-Z0-9]*$/, message: "Please enter Alphanumeric values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="SKU"></input>
              <div className="invalid-feedback text-red-500">{errors.SKU?.message}</div>
            </div>
          </div>
          <div className="flex flex-wrap -mx-3 mb-6">
            <div className="w-full md:w-1/2 px-3 mb-6 md:mb-0">
              <select {...register('Category', { required: 'Please Select Category', maxLength: 30 })} className="block appearance-none w-full bg-white border border-gray-400 hover:border-gray-500 px-4 py-2 pr-8 rounded shadow leading-tight focus:outline-none focus:shadow-outline" id="grid-last-name">
                <option value="-- Category --">-- Category --</option>
                <option value="Sports">Sports</option>
                <option value="Electronics">Electronics</option>
                <option value="General">General</option>
              </select>
              <div className="invalid-feedback text-red-500">{errors.Category?.message}</div>
            </div>
            <div className="w-full md:w-1/2 px-3">
              <select {...register('Quantity', { required: 'Please Select Quantity', maxLength: 30 })} className="block appearance-none w-full bg-white border border-gray-400 hover:border-gray-500 px-4 py-2 pr-8 rounded shadow leading-tight focus:outline-none focus:shadow-outline" id="grid-last-name">
                <option value="-- Quantity Per Unit --">-- Quantity Per Unit --</option>
                <option value="1">1</option>
                <option value="2">2</option>
              </select>
              <div className="invalid-feedback text-red-500">{errors.Quantity?.message}</div>
            </div>
          </div>
          <div className="flex flex-wrap -mx-3 mb-6">
            <div className="w-full md:w-1/2 px-3 mb-6 md:mb-0">
              <input {...register('Unitprice', { required: 'Please Enter Unit Price', maxLength: 30, pattern: { value: /^[0-9.]*$/, message: "Please enter Numeric/Decimal values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="Unit price"></input>
              <div className="invalid-feedback text-red-500">{errors.Unitprice?.message}</div>
            </div>
            <div className="w-full md:w-1/2 px-3">
              <input {...register('MSRP', { required: 'Please Enter MSRP', maxLength: 30, pattern: { value: /^[0-9.]*$/, message: "Please enter Numeric/decimal values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="MSRP"></input>
              <div className="invalid-feedback text-red-500">{errors.MSRP?.message}</div>
            </div>
          </div>
          <div className="flex flex-wrap -mx-3 mb-6">
            <div className="w-full md:w-1/2 px-3 mb-6 md:mb-0">
              <select {...register('AvailableSize', { required: 'Please Select Available Size', maxLength: 30 })} className="block appearance-none w-full bg-white border border-gray-400 hover:border-gray-500 px-4 py-2 pr-8 rounded shadow leading-tight focus:outline-none focus:shadow-outline" id="grid-supplier">
                <option value="-- Available Size --">-- Available Size --</option>
                <option value="All">All</option>
                <option value="S">S</option>
                <option value="M">M</option>
                <option value="L">L</option>
                <option value="XL">xL</option>
                <option value="XXL">xxL</option>
              </select>
              <div className="invalid-feedback text-red-500">{errors.AvailableSize?.message}</div>
            </div>
            <div className="w-full md:w-1/2 px-3">
              <input {...register('Discount', { required: 'Please Enter Discount', maxLength: 30, pattern: { value: /^[0-9]*$/, message: "Please enter Numeric values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="Discount(%)"></input>
              <div className="invalid-feedback text-red-500">{errors.Discount?.message}</div>
            </div>
          </div>
          <div className="flex flex-wrap -mx-3 mb-6">
            <div className="w-full md:w-1/2 px-3 mb-6 md:mb-0">
              <select {...register('AvailableColors', { required: 'Please Select Available colors', maxLength: 30 })} className="block appearance-none w-full bg-white border border-gray-400 hover:border-gray-500 px-4 py-2 pr-8 rounded shadow leading-tight focus:outline-none focus:shadow-outline" id="grid-last-name">
                <option value="-- Available Colors --">-- Available Colors --</option>
                <option value="All">All</option>
                <option value="White">White</option>
                <option value="Green">Green</option>
                <option value="Red">Red</option>
                <option value="Yellow">Yellow</option>
              </select>
              <div className="invalid-feedback text-red-500">{errors.AvailableColors?.message}</div>
            </div>
            <div className="w-full md:w-1/2 px-3">
              <input {...register('UnitWeight', { required: 'Please Enter Unit Weight', maxLength: 30, pattern: { value: /^[0-9]*$/, message: "Please enter Numeric values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="Unit Weight"></input>
              <div className="invalid-feedback text-red-500">{errors.UnitWeight?.message}</div>
            </div>
          </div>
          <div className="flex flex-wrap -mx-3 mb-6">
            <div className="w-full md:w-1/2 px-3 mb-6 md:mb-0">
              <input {...register('UnitsinStock', { required: 'Please Enter Units In Stock', maxLength: 30, pattern: { value: /^[0-9]*$/, message: "Please enter Numeric values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="Units In Stock"></input>
              <div className="invalid-feedback text-red-500">{errors.UnitsinStock?.message}</div>
            </div>
            <div className="w-full md:w-1/2 px-3">
              <input {...register('UnitsInOrder', { required: 'Please Enter Units In Order', maxLength: 30, pattern: { value: /^[0-9]*$/, message: "Please enter Numeric values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="Units On order"></input>
              <div className="invalid-feedback text-red-500">{errors.UnitsInOrder?.message}</div>
            </div>
          </div>
          <div className="flex flex-wrap -mx-3 mb-6">
            <div className="w-full md:w-1/2 px-3 mb-6 md:mb-0">
              <input {...register('ReOrderlevel', { required: 'Please Enter ReOrder Level', maxLength: 30, pattern: { value: /^[0-9]*$/, message: "Please enter Numeric values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="Reorder Level"></input>
              <div className="invalid-feedback text-red-500">{errors.ReOrderlevel?.message}</div>
            </div>
            <div className="w-full md:w-1/2 px-3">
              <select {...register('ProductAvailable', { required: 'Please Select product Available' })} className="block appearance-none w-full bg-white border border-gray-400 hover:border-gray-500 px-4 py-2 pr-8 rounded shadow leading-tight focus:outline-none focus:shadow-outline" id="grid-Product-Available">
                <option value="-- Product Available --">-- Product Available --</option>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
              <div className="invalid-feedback text-red-500">{errors.ProductAvailable?.message}</div>
            </div>
          </div>
          <div className="flex flex-wrap -mx-3 mb-6">
            <div className="w-full md:w-1/2 px-3 mb-6 md:mb-0">
              <select {...register('DiscountAvailable', { required: 'Please Enter Discount Available' })} className="block appearance-none w-full bg-white border border-gray-400 hover:border-gray-500 px-4 py-2 pr-8 rounded shadow leading-tight focus:outline-none focus:shadow-outline" id="grid-Discount-Available">
                <option value="-- Discount Available --">-- Discount Available --</option>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
              <div className="invalid-feedback text-red-500">{errors.DiscountAvailable?.message}</div>
            </div>
            <div className="w-full md:w-1/2 px-3">
              <input {...register('Ranking', { required: 'Please Enter Ranking', maxLength: 30, pattern: { value: /^[0-9]*$/, message: "Please enter Numeric values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="Ranking"></input>
              <div className="invalid-feedback text-red-500">{errors.Ranking?.message}</div>
            </div>
          </div>
          <div className="flex flex-wrap -mx-3 mb-6">
            <div className="w-full md:w-1/2 px-3 mb-6 md:mb-0">
              <input {...register('Note', { maxLength: 250 })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="Note"></input>
              <div className="invalid-feedback text-red-500">{errors.Note?.message}</div>
            </div>
            <div className="w-full md:w-1/2 px-3">
              <input {...register('ImageName')} type="file" id="fileInput1" name="fileinput" multiple onChange={handleFileChange()} />
              <div className="invalid-feedback text-red-500">{errors.ImageName?.message}</div>
            </div>
            {/* <div className="w-full md:w-1/2 px-3">
              <input {...register('ImageName')} type="file" id="fileInput2" name="fileinput2"  onChange={ev => handleSingleFileChange(ev)} />
              <div className="invalid-feedback text-red-500">{errors.ImageName?.message}</div>
            </div> */}
          </div>
          <div className="flex flex-wrap -mx-3 mb-6">
            <div className="w-full md:w-1/2 px-3 mb-6 md:mb-0">
              <button className="bg-teal-500 text-white active:bg-teal-600 font-bold uppercase text-xs px-4 py-2 rounded shadow hover:shadow-md outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150" id="btnSubmit" name="Submit">Submit</button>
            </div>
            <div className="w-full md:w-1/2 px-3">
              <Link href="/productlist" ><a className="bg-amber-500 text-white active:bg-amber-600 font-bold uppercase text-xs px-4 py-2 rounded shadow hover:shadow-md outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150"><span>Product(s) List</span></a></Link>

            </div>
          </div>
          <div>

          </div>
        </form>
      </div>
    </>
  )
=======
function Product() {
  return (
    <div className="shadow sm:rounded-md sm:overflow-hidden">
      <div className="bg-white py-6 px-4 space-y-6 sm:p-6">
        <div>
          <h2 className="text-lg leading-6 font-medium text-gray-900">
            Product details
          </h2>
        </div>
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 sm:col-span-3">
            <label className="block text-sm font-medium text-gray-700">
              Product Name:
            </label>
            <input
              type="text"
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            ></input>
          </div>
          <div className="col-span-12 sm:col-span-3">
            <label className="block text-sm font-medium text-gray-700">
              Product Cost:
            </label>
            <input
              type="text"
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            ></input>
          </div>
          <div className="col-span-12 sm:col-span-3">
            <label className="block text-sm font-medium text-gray-700">
              Product Quantity
            </label>
            <input
              type="text"
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            ></input>
          </div>
        </div>
      </div>
    </div>
  );
>>>>>>> main
}

export default Product;
