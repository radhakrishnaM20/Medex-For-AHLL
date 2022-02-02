
import { ProductsList } from '../../../data/products'
import NextCors from 'nextjs-cors';

async function handler(req: any, res: any) {
   try {
      //   const { products } = req.query;
      const { query: { ProductId } } = req;
      console.log(`${ProductId}`);
      // Run the cors middleware
      // nextjs-cors uses the cors package, so we invite you to check the documentation https://github.com/expressjs/cors
      await NextCors(req, res, {
         // Options
         methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE'],
         origin: '*',
         optionsSuccessStatus: 200, // some legacy browsers (IE11, various SmartTVs) choke on 204
      });
      if (req.method === 'DELETE') {
         console.log(ProductId);
         const objProd = ProductsList.find((prodcts) => prodcts.ProductId === (ProductId))
         console.log(objProd);
         res.status(200).json(objProd);
      }
   }
   catch (error) {
      console.log(error);
   }
}

export default handler