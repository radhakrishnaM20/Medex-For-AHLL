
import { ProductsList } from '../../data/products'
import { NextApiRequest, NextApiResponse } from "next";
import NextCors from 'nextjs-cors';
const formidable = require('formidable-serverless');
import fs from "fs";
var mv = require('mv');
const slugify = require('slugify');
const path = require('path');

export const config = {
   api: {
      bodyparse: false
   }
}
//API for Insert Application data into Mongo Db
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) 
{ 
   await NextCors(req, res, {
   // Options
   methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE'],
   origin: '*',
   optionsSuccessStatus: 200, // some legacy browsers (IE11, various SmartTVs) choke on 204
});
if (req.method === 'POST') {
 var insdata;
  
  const dataa = await new Promise((resolve, reject) => {
    const form = new formidable();

    form.parse(req, (err:any, fields: any, files: any) => {
      if (err) return reject(err);     
      console.log("f1:" + JSON.stringify(fields));
      insdata = JSON.stringify(fields);     
      var oldPath = files.file.filepath;
      var newPath = `./public/${files.file.originalFilename}`;
      console.log("path:" + newPath);
      mv(oldPath, newPath, function (err: any) {});
      return resolve(files);     
    });
  });
}
 
}
