import express, { NextFunction, Request, Response } from 'express';
import UserController from './controllers/UserController';
import CategoryController from './controllers/CategoryController';
import ProductController from './controllers/ProductController';
import OfferController from './controllers/OfferController';
import HistoryController from './controllers/HistoryController';
import ImageController from './controllers/ImageController';
import { authMiddleware } from './auth';

const routes = express.Router();

// Express 4 não captura erros de handlers assíncronos: sem isto, um erro de
// banco vira "unhandled rejection" e derruba o processo inteiro da API.
type Handler = (req: Request, res: Response, next: NextFunction) => unknown;
const h = (fn: Handler) => (req: Request, res: Response, next: NextFunction) =>
  Promise.resolve(fn(req, res, next)).catch(next);
const userController = new UserController();
const categoryController = new CategoryController();
const productController = new ProductController();
const offerController = new OfferController();
const historyController = new HistoryController();
const imageController = new ImageController();

// ---- Públicas ----
routes.post('/login', h(userController.login));
routes.post('/register', h(userController.register)); // faz a checagem de dev internamente
routes.get('/getallcategory', h(categoryController.get));
routes.get('/getcategory', h(categoryController.getAllCategoriesData));
routes.get('/getoffer', h(offerController.getAllOffersData));
routes.get('/images/:id', h(imageController.show));

// ---- Protegidas (exigem token) ----
routes.use(h(authMiddleware));

routes.post('/createcategory', h(categoryController.create));
routes.post('/altercategory', h(categoryController.alterCategory));
routes.delete('/deletecategory', h(categoryController.deleteCategory));

routes.get('/getuser', h(userController.getAllUsersData));
routes.post('/alteruser', h(userController.alterUser));
routes.delete('/deleteuser', h(userController.deleteUser));

routes.get('/getproduct', h(productController.getAllProductsData));
routes.post('/createproduct', h(productController.create));
routes.post('/alterproduct', h(productController.alterProduct));
routes.delete('/deleteproduct', h(productController.deleteProduct));

routes.post('/createoffer', h(offerController.create));
routes.post('/alteroffer', h(offerController.alterOffer));
routes.delete('/deleteoffer', h(offerController.deleteOffer));

routes.get('/gethistory', h(historyController.getHistory));

routes.post('/upload', h(imageController.upload));

export default routes;
