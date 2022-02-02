import type { NextPage } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useForm } from 'react-hook-form';
import React, { useState, useRef, useEffect } from 'react';
import { ProductsList } from '../data/products';
import axios from 'axios';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
export { ProductEdit };

const ProductEdit: NextPage = ({ response, id }: any) => {


  // // form validation rules 
  // const validationSchema = Yup.object().shape({
  //   ProductName: Yup.string()
  //     .required('Product Name is required')
  //     .matches(/^[a-zA-Z0-9]*$/, 'Plase Enter AlphaNumeric Values'),
  //   ProductCode: Yup.string()
  //     .required('Product Code is required')
  //     .matches(/^[a-zA-Z0-9]*$/, 'Plase Enter AlphaNumeric Values'),
  //   SKU: Yup.string()
  //     .required('SKU is required')
  //     .matches(/^[a-zA-Z0-9]*$/, 'Plase Enter AlphaNumeric Values'),
  //   Unitprice: Yup.number().required().positive().integer(),
  //   MSRP: Yup.number().required().positive().integer(),
  // });
  // const formOptions = { resolver: yupResolver(validationSchema) };

  // // set default form values if in edit mode   
  // formOptions.defaultValues = response;


  const { register, handleSubmit, reset, formState, setValue, resetField, getValues } = useForm({
    defaultValues: response,
  }); //{ shouldUnregister: true,shouldUseNativeValidation: true }
  const { errors } = formState;
  const multipleFilesList: any = [];
  const fileNamelist: any = [];
  let images = [];
  const [allproducts, setallproducts] = useState([response]);

  const productsData = async (Id: any) => {
    try {
      const response1 = await axios.get(`${process.env.APIBase_URL}products/getProducts/${Id}`)
        .then(response1 => {
          //  console.log(response1.data.product)
          setallproducts(response1.data.product);
        })
        .catch(err => {
          alert(err);
          console.log(err);
        }); //process.env.APIBase_URL + 'productlist'


    } catch (error) {
      console.log(error);
      return { error };
    };
  }
  useEffect(() => {
    // console.log(id[id.length - 1]);
    // productsData(id[id.length-1]);
  }, []);
  const getProductDetailsById = async (productid: any) => {
    const product = ProductsList.find((prodcts) => prodcts.ProductId === (productid));
  }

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
    const response1 = await axios.put(`${process.env.APIBase_URL}products/updateProducts/${id[id.length - 1]}`, data)
      .then(response1 => {
        alert('data submitted.....!');
      })
      .catch(err => {
        alert(err);
        console.log(err);
      });


    for (var i = 0; i < multipleFilesList.length; i++) {
      objform.append("file", multipleFilesList[i])
      objform.append('folder', data.ProductName);
      const response = await axios.post('http://localhost:3000/api/file', objform)
        .then(response => {
          console.log(`response:${response}`);
          alert('Files Uploaded Successfully....!');
        })
        .catch(err => {
          alert(err);
          console.log(err);
        });

      objform.delete('file');
      objform.delete('folder');
    }

    // const objProduct = {
    //   ProductId: (ProductsList.length ? ProductsList.length + 1 : 1).toString(),
    //   productName: data.ProductName,
    //   ProductCode: data.ProductCode,
    //   SKU: data.SKU,
    //   Category: data.Category,
    //   Quantity: data.Quantity,
    //   UnitPrice: data.Unitprice,
    //   Msrp: data.MSRP,
    //   AvailableSize: data.AvailableSize,
    //   Discount: data.Discount,
    //   AvailableColors: data.AvailableColors,
    //   UnitWeight: data.UnitWeight,
    //   UnitsInStock: data.UnitsinStock,
    //   UnitsinOrder: data.UnitsInOrder,
    //   ReOrderLevel: data.ReOrderlevel,
    //   ProductAvailable: data.ProductAvailable,
    //   DiscountAvailable: data.DiscountAvailable,
    //   Ranking: data.Ranking,
    //   Note: data.Note,
    //   ImageName: data.ImageName
    // }
    // console.log(objProduct);
    // ProductsList.push(objProduct);
    //reset();
  }
  return (
    <>
      <div>
        <h1 className="pt-4 text-2xl text-center text-3xl bg-gray-200 text-gray-700 border border-gray-200">View/Update Product details</h1>
        <br />
        <form className="w-full w-full lg:w-7/12 bg-white p-6 rounded-lg lg:rounded-l-none " onSubmit={handleSubmit(onSubmit)}>
          <div className="flex flex-wrap -mx-3 mb-6">
            <div className="w-full md:w-1/2 px-3 mb-6 md:mb-0">
            Produc tName
              <input defaultValue={allproducts ? allproducts.ProductName : ''} {...register('ProductName', { required: 'Please Enter Product Name', maxLength: 30, pattern: { value: /^[a-zA-Z0-9 ]*$/, message: "Please enter Alphanumeric values" } })} className={`appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500 ${errors.ProductName ? 'is-invalid' : ''} `} id="txtProductName" type="text" placeholder="Product Name"  ></input>
              <div className="invalid-feedback text-red-500">{errors.ProductName?.message}</div>
            </div>
            <div className="w-full md:w-1/2 px-3">
            Product Code
              <input defaultValue={allproducts ? allproducts.ProductCode : ''} {...register('ProductCode', { required: 'Please Enter Product Code', maxLength: 30, pattern: { value: /^[a-zA-Z0-9 ]*$/, message: "Please enter Alphanumeric values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-last-name" type="text" placeholder="Product Code"></input>
              <div className="invalid-feedback text-red-500">{errors.ProductCode?.message}</div>
            </div>
          </div>
          <div className="flex flex-wrap -mx-3 mb-6">
            <div className="w-full md:w-1/2 px-3 mb-6 md:mb-0">
            Supplier
              <select value={allproducts?.Supplier} defaultValue={allproducts?.Supplier}  {...register('Supplier', { required: 'Please Select Supplier' })} className="block appearance-none w-full bg-white border border-gray-400 hover:border-gray-500 px-4 py-2 pr-8 rounded shadow leading-tight focus:outline-none focus:shadow-outline" id="grid-last-name">
                <option value="-- Supplier --">-- Supplier --</option>
                <option value="Rk Enterprises">Rk Enterprises</option>
                <option value="Sandy">Sandy</option>
                <option value="Srini Traders">Srini Traders</option>
              </select>
              <div className="invalid-feedback text-red-500">{errors.Supplier?.message}</div>
            </div>
            <div className="w-full md:w-1/2 px-3">
            SKU
              <input defaultValue={allproducts ? allproducts.SKU : ''}  {...register('SKU', { required: 'Please Enter SKU', maxLength: 30, pattern: { value: /^[a-zA-Z0-9]*$/, message: "Please enter Alphanumeric values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="SKU"></input>
              <div className="invalid-feedback text-red-500">{errors.SKU?.message}</div>
            </div>
          </div>
          <div className="flex flex-wrap -mx-3 mb-6">
            <div className="w-full md:w-1/2 px-3 mb-6 md:mb-0">
            Category
              <select value={allproducts?.Category} defaultValue={allproducts?.Category}  {...register('Category', { required: 'Please Select Category', maxLength: 30 })} className="block appearance-none w-full bg-white border border-gray-400 hover:border-gray-500 px-4 py-2 pr-8 rounded shadow leading-tight focus:outline-none focus:shadow-outline" id="grid-last-name">
                <option value="-- Category --">-- Category --</option>
                <option value="Sports">Sports</option>
                <option value="Electronics">Electronics</option>
                <option value="General">General</option>
              </select>
              <div className="invalid-feedback text-red-500">{errors.Category?.message}</div>
            </div>
            <div className="w-full md:w-1/2 px-3">
            Quantity
              <select value={allproducts?.Quantity} defaultValue={allproducts?.Quantity} {...register('Quantity', { required: 'Please Select Quantity', maxLength: 30 })} className="block appearance-none w-full bg-white border border-gray-400 hover:border-gray-500 px-4 py-2 pr-8 rounded shadow leading-tight focus:outline-none focus:shadow-outline" id="grid-last-name">
                <option value="-- Quantity Per Unit --">-- Quantity Per Unit --</option>
                <option value="1">1</option>
                <option value="2">2</option>
              </select>
              <div className="invalid-feedback text-red-500">{errors.Quantity?.message}</div>
            </div>
          </div>
          <div className="flex flex-wrap -mx-3 mb-6">
            <div className="w-full md:w-1/2 px-3 mb-6 md:mb-0">
            Unitprice
              <input defaultValue={allproducts ? allproducts.Unitprice : ''} {...register('Unitprice', { required: 'Please Enter Unit Price', maxLength: 30, pattern: { value: /^[0-9.]*$/, message: "Please enter Numeric/Decimal values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="Unit price"></input>
              <div className="invalid-feedback text-red-500">{errors.Unitprice?.message}</div>
            </div>
            <div className="w-full md:w-1/2 px-3">
            MSRP
              <input defaultValue={allproducts ? allproducts.MSRP : ''} {...register('MSRP', { required: 'Please Enter MSRP', maxLength: 30, pattern: { value: /^[0-9.]*$/, message: "Please enter Numeric/decimal values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="MSRP"></input>
              <div className="invalid-feedback text-red-500">{errors.MSRP?.message}</div>
            </div>
          </div>
          <div className="flex flex-wrap -mx-3 mb-6">
            <div className="w-full md:w-1/2 px-3 mb-6 md:mb-0">
            AvailableSize
              <select value={allproducts?.AvailableSize} defaultValue={allproducts?.AvailableSize}  {...register('AvailableSize', { required: 'Please Select Available Size' })} className="block appearance-none w-full bg-white border border-gray-400 hover:border-gray-500 px-4 py-2 pr-8 rounded shadow leading-tight focus:outline-none focus:shadow-outline" id="grid-supplier">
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
            Discount
              <input defaultValue={allproducts ? allproducts.Discount : ''} {...register('Discount', { required: 'Please Enter Discount', maxLength: 30, pattern: { value: /^[0-9]*$/, message: "Please enter Numeric values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="Discount(%)"></input>
              <div className="invalid-feedback text-red-500">{errors.Discount?.message}</div>
            </div>
          </div>
          <div className="flex flex-wrap -mx-3 mb-6">
            <div className="w-full md:w-1/2 px-3 mb-6 md:mb-0">
            Available Colors
              <select value={allproducts?.AvailableColors} defaultValue={allproducts?.AvailableColors} {...register('AvailableColors', { required: 'Please Select Available colors', maxLength: 30 })} className="block appearance-none w-full bg-white border border-gray-400 hover:border-gray-500 px-4 py-2 pr-8 rounded shadow leading-tight focus:outline-none focus:shadow-outline" id="grid-last-name">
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
            Unit Weight
              <input defaultValue={allproducts ? allproducts.UnitWeight : ''} {...register('UnitWeight', { required: 'Please Enter Unit Weight', maxLength: 30, pattern: { value: /^[0-9]*$/, message: "Please enter Numeric values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="Unit Weight"></input>
              <div className="invalid-feedback text-red-500">{errors.UnitWeight?.message}</div>
            </div>
          </div>
          <div className="flex flex-wrap -mx-3 mb-6">
            <div className="w-full md:w-1/2 px-3 mb-6 md:mb-0">
            Units In Stock
              <input defaultValue={allproducts ? allproducts.UnitsinStock : ''} {...register('UnitsinStock', { required: 'Please Enter Units In Stock', maxLength: 30, pattern: { value: /^[0-9]*$/, message: "Please enter Numeric values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="Units In Stock"></input>
              <div className="invalid-feedback text-red-500">{errors.UnitsinStock?.message}</div>
            </div>
            <div className="w-full md:w-1/2 px-3">
            Units In Order
              <input defaultValue={allproducts ? allproducts.UnitsInOrder : ''} {...register('UnitsInOrder', { required: 'Please Enter Units In Order', maxLength: 30, pattern: { value: /^[0-9]*$/, message: "Please enter Numeric values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="Units On order"></input>
              <div className="invalid-feedback text-red-500">{errors.UnitsInOrder?.message}</div>
            </div>
          </div>
          <div className="flex flex-wrap -mx-3 mb-6">
            <div className="w-full md:w-1/2 px-3 mb-6 md:mb-0">
            ReOrder Level
              <input defaultValue={allproducts ? allproducts.ReOrderlevel : ''} {...register('ReOrderlevel', { required: 'Please Enter ReOrder Level', maxLength: 30, pattern: { value: /^[0-9]*$/, message: "Please enter Numeric values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="Reorder Level"></input>
              <div className="invalid-feedback text-red-500">{errors.ReOrderlevel?.message}</div>
            </div>
            <div className="w-full md:w-1/2 px-3">
            Product Available
              <select value={allproducts?.ProductAvailable} defaultValue={allproducts?.ProductAvailable} {...register('ProductAvailable', { required: 'Please Select product Available' })} className="block appearance-none w-full bg-white border border-gray-400 hover:border-gray-500 px-4 py-2 pr-8 rounded shadow leading-tight focus:outline-none focus:shadow-outline" id="grid-Product-Available">
                <option value="-- Product Available --">-- Product Available --</option>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
              <div className="invalid-feedback text-red-500">{errors.ProductAvailable?.message}</div>
            </div>
          </div>
          <div className="flex flex-wrap -mx-3 mb-6">
            <div className="w-full md:w-1/2 px-3 mb-6 md:mb-0">
            Discount Available
              <select value={allproducts?.DiscountAvailable} defaultValue={allproducts?.DiscountAvailable} {...register('DiscountAvailable', { required: 'Please Enter Discount Available' })} className="block appearance-none w-full bg-white border border-gray-400 hover:border-gray-500 px-4 py-2 pr-8 rounded shadow leading-tight focus:outline-none focus:shadow-outline" id="grid-Discount-Available">
                <option value="-- Discount Available --">-- Discount Available --</option>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
              <div className="invalid-feedback text-red-500">{errors.DiscountAvailable?.message}</div>
            </div>
            <div className="w-full md:w-1/2 px-3">
            Ranking
              <input defaultValue={allproducts ? allproducts.Ranking : ''} {...register('Ranking', { required: 'Please Enter Ranking', maxLength: 30, pattern: { value: /^[0-9]*$/, message: "Please enter Numeric values" } })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="Ranking"></input>
              <div className="invalid-feedback text-red-500">{errors.Ranking?.message}</div>
            </div>
          </div>
          <div className="flex flex-wrap -mx-3 mb-6">
            <div className="w-full md:w-1/2 px-3 mb-6 md:mb-0">
            Note
              <input defaultValue={allproducts ? allproducts.Note : ''} {...register('Note', { maxLength: 250 })} className="appearance-none block w-full  text-gray-700 border border-gray-200 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white focus:border-gray-500" id="grid-first-name" type="text" placeholder="Note"></input>
              <div className="invalid-feedback text-red-500">{errors.Note?.message}</div>
            </div>
            <div className="w-full md:w-1/2 px-3">
              <input {...register('ImageName')} type="file" id="fileInput" name="fileinput" multiple onChange={handleFileChange()} />
              <div className="invalid-feedback text-red-500">{errors.ImageName?.message}</div>
            </div>
          </div>
          <div className="flex flex-wrap -mx-3 mb-6">
            <div className="w-full md:w-1/2 px-3 mb-6 md:mb-0">
              <button className="bg-teal-500 text-white active:bg-teal-600 font-bold uppercase text-xs px-4 py-2 rounded shadow hover:shadow-md outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150" id="btnSubmit" name="Submit">Update</button>
            </div>
            <div className="w-full md:w-1/2 px-3">
              <Link href="/productlist" ><a className="bg-amber-500 text-white active:bg-amber-600 font-bold uppercase text-xs px-4 py-2 rounded shadow hover:shadow-md outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150"><span>Product(s) List</span></a></Link>

            </div>
          </div>
        </form>
      </div>
    </>
  )
}

export default ProductEdit;
export async function getServerSideProps({ params }: any) {
  console.log(params.productedit[1]);
  const response1 = await axios.get(`${process.env.APIBase_URL}products/getProducts/${params.productedit[params.productedit.length - 1]}`) //process.env.APIBase_URL + 'productlist'
  console.log(response1.data.product)
  const resdata = JSON.parse(JSON.stringify(response1.data.product));
  return {
    props: {
      id: params.productedit,
      response: resdata,
    },
  }
}