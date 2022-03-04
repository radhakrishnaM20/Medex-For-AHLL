import Link from 'next/link';
import { useForm } from 'react-hook-form';
import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
//export { productEdit };

export default function ProductsEdit({ response, id }: any) {
  console.log(`ProductsEdit : ${response}`);
  const { register, handleSubmit, reset, formState, setValue, resetField, getValues } = useForm({
    defaultValues: response,
  });
  //{ shouldUnregister: true,shouldUseNativeValidation: true }
  const { errors } = formState;
  const multipleFilesList: any = [];
  const fileNamelist: any = [];
  let images = [];
  const [allproducts, setallproducts] = useState([response]);//[response]

  const productsData = async (Id: any) => {
    try {
      console.log(`Id:${Id}`);
      const response1 = await axios.get(`${process.env.APIBase_URL}api/products/productwise?productId=${Id}`) //${process.env.APIBase_URL}products/getProducts/${Id}
        .then((response1: any) => {
          console.log(response1.data)
          setallproducts(JSON.parse(JSON.stringify(response1.data)));
        })
        .catch((err: any) => {
          alert(err);
          console.log(err);
        });
    } catch (error) {
      console.log(error);
      return { error };
    };
  }
  useEffect(() => {
    // console.log(id[id.length - 1]);
    // productsData(id[id.length-1]);
  }, []);

  const uploadFile = (e: any) => {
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
    alert('multiple files uploaded successfully....!');
  }

  const handleFileChange = () => (e: any) => {
    e.preventDefault();
    const files = e.target.files;
    uploadFile(files);
  };

  function onSubmit(data: any, e: any) {
    e.preventDefault();
    const objconfirm = confirm('Are you sure want to update ....?');
    if (objconfirm) {
      updateProduct(data, e);//data
    }
  }

  const updateProduct = async (data: any, e: any) => {
    const objform = new FormData();
    e.preventDefault();
    console.log('updated record:' + JSON.stringify(data));
    const response1 = await axios.put(`${process.env.APIBase_URL}api/products/productwise?productId=${id[id.length - 1]}`, data)// products/updateProducts/${id[id.length - 1]}`, data)
      .then((response1: any) => {
        alert('data submitted.....!');
      })
      .catch((err: any) => {
        alert(err);
        console.log(err);
      });


    for (var i = 0; i < multipleFilesList.length; i++) {
      objform.append("file", multipleFilesList[i])
      objform.append('folder', data.ProductName);
      const response = await axios.post('http://localhost:3000/api/file', objform)
        .then((response: any) => {
          console.log(`response:${response}`);
          alert('Files Uploaded Successfully....!');
        })
        .catch((err: any) => {
          alert(err);
          console.log(err);
        });

      objform.delete('file');
      objform.delete('folder');
    }
  }

  return (
    <>
      <div className="bg-white px-1 py-5 border-b border-gray-200 sm:px-1">
        <div className="-ml-4 -mt-2 flex items-center justify-between flex-wrap sm:flex-nowrap border-b border-gray-200 ">
          <div className="ml-4 mt-2">
            <h1 className="text-lg leading-6 font-medium text-gray-900">View/Update Product Details</h1>
          </div>
        </div>
        <form className="w-full bg-white p-2 rounded-lg lg:rounded-l-none" onSubmit={handleSubmit(onSubmit)}>
          <div className=" border-gray-200">
            <div className="px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">
                Product Name
                <input defaultValue={allproducts ? allproducts.productName : ''} {...register('productName', { required: 'Please Enter Product Name', maxLength: 30, pattern: { value: /^[a-zA-Z0-9 ]*$/, message: "Please enter Alphanumeric values" } })} className={`appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500 ${errors.ProductName ? 'is-invalid' : ''} `} id="txtProductName" type="text" placeholder="Product Name"  ></input>
                <div className="invalid-feedback text-red-500">{errors.productName?.message}</div>
              </dt>
              <dd className="mt-1 text-sm font-medium text-gray-500 sm:mt-0 sm:col-span-1">
                Product Code
                <input defaultValue={allproducts ? allproducts.productCode : ''} {...register('productCode', { required: 'Please Enter Product Code', maxLength: 30, pattern: { value: /^[a-zA-Z0-9 ]*$/, message: "Please enter Alphanumeric values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-last-name" type="text" placeholder="Product Code"></input>
                <div className="invalid-feedback text-red-500">{errors.productCode?.message}</div>
              </dd>
            </div>

            <div className="px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">
                Supplier
                <select value={allproducts?.supplier} defaultValue={allproducts?.supplier}  {...register('supplier', { required: 'Please Select Supplier' })} className="block appearance-none w-full bg-white border border-gray-400 hover:border-gray-500 px-4 py-2 pr-8 rounded shadow leading-tight focus:outline-none focus:shadow-outline" id="grid-last-name">
                  <option value="">-- Supplier --</option>
                  <option value="Rk Enterprises">Rk Enterprises</option>
                  <option value="Sandy">Sandy</option>
                  <option value="Srini Traders">Srini Traders</option>
                </select>
                <div className="invalid-feedback text-red-500">{errors.supplier?.message}</div>
              </dt>
              <dd className="mt-1 text-sm font-medium text-gray-500 sm:mt-0 sm:col-span-1">
                SKU
                <input defaultValue={allproducts ? allproducts.sKU : ''}  {...register('sKU', { required: 'Please Enter SKU', maxLength: 30, pattern: { value: /^[a-zA-Z0-9]*$/, message: "Please enter Alphanumeric values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="SKU"></input>
                <div className="invalid-feedback text-red-500">{errors.sKU?.message}</div>
              </dd>
            </div>

            <div className="px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">
                Category
                <select value={allproducts?.category} defaultValue={allproducts?.category}  {...register('category', { required: 'Please Select Category', maxLength: 30 })} className="block appearance-none w-full bg-white border border-gray-400 hover:border-gray-500 px-4 py-2 pr-8 rounded shadow leading-tight focus:outline-none focus:shadow-outline" id="grid-last-name">
                  <option value="">-- Category --</option>
                  <option value="Sports">Sports</option>
                  <option value="Electronics">Electronics</option>
                  <option value="General">General</option>
                </select>
                <div className="invalid-feedback text-red-500">{errors.category?.message}</div>
              </dt>
              <dd className="mt-1 text-sm font-medium text-gray-500 sm:mt-0 sm:col-span-1">
                Quantity
                <select value={allproducts?.quantity} defaultValue={allproducts?.quantity} {...register('quantity', { required: 'Please Select Quantity', maxLength: 30 })} className="block appearance-none w-full bg-white border border-gray-400 hover:border-gray-500 px-4 py-2 pr-8 rounded shadow leading-tight focus:outline-none focus:shadow-outline" id="grid-last-name">
                  <option value="">-- Quantity Per Unit --</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                </select>
                <div className="invalid-feedback text-red-500">{errors.quantity?.message}</div>
              </dd>
            </div>

            <div className="px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">
                Unit Price
                <input defaultValue={allproducts ? allproducts.unitPrice : ''} {...register('unitPrice', { required: 'Please Enter Unit Price', maxLength: 30, pattern: { value: /^[0-9.]*$/, message: "Please enter Numeric/Decimal values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="Unit price"></input>
                <div className="invalid-feedback text-red-500">{errors.unitPrice?.message}</div>
              </dt>
              <dd className="mt-1 text-sm font-medium text-gray-500 sm:mt-0 sm:col-span-1">
                MSRP
                <input defaultValue={allproducts ? allproducts.msrp : ''} {...register('msrp', { required: 'Please Enter MSRP', maxLength: 30, pattern: { value: /^[0-9.]*$/, message: "Please enter Numeric/decimal values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="MSRP"></input>
                <div className="invalid-feedback text-red-500">{errors.msrp?.message}</div>
              </dd>
            </div>

            <div className="px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">
                Available Size
                <select value={allproducts?.availableSize} defaultValue={allproducts?.availableSize}  {...register('availableSize', { required: 'Please Select Available Size' })} className="block appearance-none w-full bg-white border border-gray-400 hover:border-gray-500 px-4 py-2 pr-8 rounded shadow leading-tight focus:outline-none focus:shadow-outline" id="grid-supplier">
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
              <dd className="mt-1 text-sm font-medium text-gray-500 sm:mt-0 sm:col-span-1">
                Discount
                <input defaultValue={allproducts ? allproducts.discount : ''} {...register('discount', { required: 'Please Enter Discount', maxLength: 30, pattern: { value: /^[0-9]*$/, message: "Please enter Numeric values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="Discount(%)"></input>
                <div className="invalid-feedback text-red-500">{errors.discount?.message}</div>
              </dd>
            </div>

            <div className="px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">
                Available Colors
                <select value={allproducts?.availableColors} defaultValue={allproducts?.availableColors} {...register('availableColors', { required: 'Please Select Available colors', maxLength: 30 })} className="block appearance-none w-full bg-white border border-gray-400 hover:border-gray-500 px-4 py-2 pr-8 rounded shadow leading-tight focus:outline-none focus:shadow-outline" id="grid-last-name">
                  <option value="">-- Available Colors --</option>
                  <option value="All">All</option>
                  <option value="White">White</option>
                  <option value="Green">Green</option>
                  <option value="Red">Red</option>
                  <option value="Yellow">Yellow</option>
                </select>
                <div className="invalid-feedback text-red-500">{errors.availableColors?.message}</div>
              </dt>
              <dd className="mt-1 text-sm font-medium text-gray-500 sm:mt-0 sm:col-span-1">
                Unit Weight
                <input defaultValue={allproducts ? allproducts.unitWeight : ''} {...register('unitWeight', { required: 'Please Enter Unit Weight', maxLength: 30, pattern: { value: /^[0-9]*$/, message: "Please enter Numeric values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="Unit Weight"></input>
                <div className="invalid-feedback text-red-500">{errors.unitWeight?.message}</div>
              </dd>
            </div>

            <div className="px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">
                Units In Stock
                <input defaultValue={allproducts ? allproducts.unitsInStock : ''} {...register('unitsInStock', { required: 'Please Enter Units In Stock', maxLength: 30, pattern: { value: /^[0-9]*$/, message: "Please enter Numeric values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="Units In Stock"></input>
                <div className="invalid-feedback text-red-500">{errors.unitsInStock?.message}</div>
              </dt>
              <dd className="mt-1 text-sm font-medium text-gray-500 sm:mt-0 sm:col-span-1">
                Units In Order
                <input defaultValue={allproducts ? allproducts.unitsinOrder : ''} {...register('unitsinOrder', { required: 'Please Enter Units In Order', maxLength: 30, pattern: { value: /^[0-9]*$/, message: "Please enter Numeric values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="Units On order"></input>
                <div className="invalid-feedback text-red-500">{errors.unitsinOrder?.message}</div>
              </dd>
            </div>

            <div className="px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">
                ReOrder Level
                <input defaultValue={allproducts ? allproducts.reOrderLevel : ''} {...register('reOrderLevel', { required: 'Please Enter ReOrder Level', maxLength: 30, pattern: { value: /^[0-9]*$/, message: "Please enter Numeric values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="Reorder Level"></input>
                <div className="invalid-feedback text-red-500">{errors.reOrderLevel?.message}</div>
              </dt>
              <dd className="mt-1 text-sm font-medium text-gray-500 sm:mt-0 sm:col-span-1">
                Product Available
                <select value={allproducts?.productAvailable} defaultValue={allproducts?.productAvailable} {...register('productAvailable', { required: 'Please Select product Available' })} className="block appearance-none w-full bg-white border border-gray-400 hover:border-gray-500 px-4 py-2 pr-8 rounded shadow leading-tight focus:outline-none focus:shadow-outline" id="grid-Product-Available">
                  <option value="">-- Product Available --</option>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
                <div className="invalid-feedback text-red-500">{errors.productAvailable?.message}</div>
              </dd>
            </div>

            <div className="px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">
                Discount Available
                <select value={allproducts?.discountAvailable} defaultValue={allproducts?.discountAvailable} {...register('discountAvailable', { required: 'Please Enter Discount Available' })} className="block appearance-none w-full bg-white border border-gray-400 hover:border-gray-500 px-4 py-2 pr-8 rounded shadow leading-tight focus:outline-none focus:shadow-outline" id="grid-Discount-Available">
                  <option value="">-- Discount Available --</option>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
                <div className="invalid-feedback text-red-500">{errors.discountAvailable?.message}</div>
              </dt>
              <dd className="mt-1 text-sm font-medium text-gray-500 sm:mt-0 sm:col-span-1">
                Ranking
                <input defaultValue={allproducts ? allproducts.ranking : ''} {...register('ranking', { required: 'Please Enter Ranking', maxLength: 30, pattern: { value: /^[0-9]*$/, message: "Please enter Numeric values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="Ranking"></input>
                <div className="invalid-feedback text-red-500">{errors.ranking?.message}</div>
              </dd>
            </div>

            <div className="px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">
                Note
                <input defaultValue={allproducts ? allproducts.note : ''} {...register('note', { maxLength: 250 })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="Note"></input>
                <div className="invalid-feedback text-red-500">{errors.note?.message}</div>
              </dt>
              <dd className="mt-1 text-sm font-medium text-gray-500 sm:mt-0 sm:col-span-1">
                <br/>
                <input {...register('imageName')} type="file" id="fileInput" name="fileinput" multiple onChange={handleFileChange()} />
                <div className="invalid-feedback text-red-500">{errors.imageName?.message}</div>
              </dd>
            </div>

            <div className="px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">
                <button className="bg-teal-500 text-white active:bg-teal-600 font-bold uppercase text-xs px-4 py-2 rounded shadow hover:shadow-md outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150" id="btnSubmit" name="Submit" disabled={id.length === 3}>Update</button>
              </dt>
              <dd className="mt-1 text-sm font-medium text-gray-500 sm:mt-0 sm:col-span-1">
                <Link href="/products/productlist" ><a className="bg-amber-500 text-white active:bg-amber-600 font-bold uppercase text-xs px-4 py-2 rounded shadow hover:shadow-md outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150"><span>Product(s) List</span></a></Link>
              </dd>
            </div>
          </div>
        </form>
      </div>
    </>
  )
}
