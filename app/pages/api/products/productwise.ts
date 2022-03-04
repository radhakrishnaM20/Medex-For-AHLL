import NextCors from 'nextjs-cors';
const fs = require('fs');

let products = require('../../../data/products.json');

async function handler(req: any, res: any) {
   try {
      const { query: { productId } } = req;
      console.log(`query: ${productId}`);

      await NextCors(req, res, {
         methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE'],
         origin: '*',
         optionsSuccessStatus: 200, // some legacy browsers (IE11, various SmartTVs) choke on 204
      });

      if (req.method === 'GET') {
         if (productId === undefined) {
            const objProd = products;
            console.log("prodlist:" + objProd);
            res.status(200).json(objProd);
         }
         else {
            console.log(`prod:${productId}`);
            const objPro = productId;
            const objProd = products;
            console.log(objProd);
            const singlePro = objProd.find((x: any) => x.productId == objPro)
            console.log(singlePro);
            res.status(200).json(singlePro);
         }
      }
      if (req.method === 'POST') {
         const objReq = req.body;
         objReq.productId = products.length ? Math.max(...products.map((x: any) => x.productId)) + 1 : 1;

         console.log(objReq);

         // add and save user
         products.push(objReq);        
         console.log(JSON.stringify({ products }));
        
        // saveData();
         res.status(200).json(objReq);
      }
      if (req.method === 'PATCH' || req.method === 'PUT') {
         console.log(`Patch :${productId}`);
         console.log("body:" + req.body);       
         const index= products.findIndex((x:any) => x.productId === parseInt(productId))
         console.log(`Index:${index}`);
         products[index].productName = req.body["productName"];
         products[index].productCode = req.body["productCode"];
         products[index].sKU = req.body["sKU"];
         products[index].supplier = req.body["supplier"];
         products[index].category = req.body["category"];
         products[index].quantity = req.body["quantity"];
         products[index].unitPrice = req.body["unitPrice"];
         products[index].msrp = req.body["msrp"];
         products[index].availableSize = req.body["availableSize"];
         products[index].discount = req.body["discount"];
         products[index].availableColors = req.body["availableColors"];
         products[index].unitWeight = req.body["unitWeight"];
         products[index].unitsInStock = req.body["unitsInStock"];
         products[index].unitsinOrder = req.body["unitsinOrder"];
         products[index].reOrderLevel = req.body["reOrderLevel"];
         products[index].productAvailable = req.body["productAvailable"];
         products[index].discountAvailable = req.body["discountAvailable"];
         products[index].ranking = req.body["ranking"];
         products[index].note = req.body["note"];
         products[index].imageName = req.body["imageName"];         
         console.log(products);
        // saveData();
        // console.log(products);
         res.status(200).json(products);
      }
      if (req.method === 'DELETE') {
         console.log(`delete :${productId}`);
         const objProd = products.filter((products: any) => products.productId !== productId)
         console.log(objProd);
         res.status(200).json(objProd);
      }
   }
   catch (error) {
      console.log(error);
   }
}

function saveData() {
   fs.writeFileSync('../../../data/products.json', JSON.stringify(products,null,4));  //, null, 4 
}
export default handler