
import { ProductsList } from '../../data/products'
import NextCors from 'nextjs-cors';
const formidable = require('formidable-serverless');
import fs from "fs";
import { json } from 'stream/consumers';
var mv = require('mv');
const slugify = require('slugify');
const path = require('path');

export const config = {
   api: {
      bodyparse: false
   }
}
async function handler(req: any, res: any) {
   // Run the cors middleware
   // nextjs-cors uses the cors package, so we invite you to check the documentation https://github.com/expressjs/cors
   await NextCors(req, res, {
      // Options
      methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE'],
      origin: '*',
      optionsSuccessStatus: 200, // some legacy browsers (IE11, various SmartTVs) choke on 204
   });
   if (req.method === 'GET') {
      // Rest of the API logic
      res.status(200).json({ message: ProductsList });
   }
   if (req.method === 'POST') {
      // Rest of the API logic

      const data = await new Promise((resolve, reject) => {
         try {
            console.log(`bodye:${JSON.parse(req)}`);
            return res.status(200).json("Record saved Successfully....!");            
         }
         catch (err: any) {
            reject(err);
         }
      });
      console.log(data);
      //res.json({ message: ' post method Hello NextJs Cors!' });
   }
   if (req.method === 'DELETE') {
      const products = req.query;
      console.log(products);
      const objProd = ProductsList.find((prodcts) => prodcts.ProductId === (products.ProductId))
      console.log(objProd);
      console.log(`deleted record:${products.ProductId}`);
      res.status(200).json(objProd);
   }
}

export default handler