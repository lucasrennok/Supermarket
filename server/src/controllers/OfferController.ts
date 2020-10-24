import {Request, Response} from 'express';
import db from "../database/connections";
import bcrypt from 'bcrypt';

export default class OfferController{

    async getOfferPrivilegeUser(request: Request, response: Response){
        const {user, password, product_id} = request.query;

        //If something is wrong with the data
        if(user===undefined || password===undefined || product_id===undefined){
            return response.status(400).send();
        }

        const selectedUsers = await db('user')
            .where('username', '=', user as string);

        let db_password = ''
        //Pick hash password
        if(selectedUsers.length!==0){
            db_password = selectedUsers[0].password
        }

        //Nothing returned or password is wrong
        if(selectedUsers.length===0 || !bcrypt.compareSync(password, db_password)){
            return response.status(200).json({"error": 1});
        }

        const selectedProducts = await db('product')
            .where('id', '=', product_id as string)
            .where('username', '=', user as string);

        if(selectedProducts[0].length===0){
            return response.status(200).json({"error": 1});
        }

        const selectedOffers = await db('offer')
            .where('product_id', '=', product_id as string);

        return response.status(201).json({"error": 0, "pk": "id","offers": selectedOffers});
    }

    async getAllOffersData(request: Request, response: Response){
        const {columnOrder, order, textSearch, filter, exact} = request.query;

        //If something is wrong with the data
        if(order===undefined || textSearch===undefined || filter===undefined){
            return response.status(400).send();
        }

        let selectedAllOffers = {};
        //Access denied
        if(exact==='true'){
            selectedAllOffers = await db('offer')
                .where('offer.id', '=', textSearch as string);
            return response.status(201).json({"error": 0, "pk": "id", "offer": selectedAllOffers});
        }else if(filter==='all'){
            selectedAllOffers = await db('offer')
                .where('offer.id', 'like', '%'+textSearch+'%')
                .orWhere('offer.price', 'like', '%'+textSearch+'%')
                .orWhere('offer.quantity', 'like', '%'+textSearch+'%')
                .orWhere('offer.product_id', 'like', '%'+textSearch+'%')
                .orWhere('offer.provider', 'like', '%'+textSearch+'%')
                .orWhere('offer.status', 'like', '%'+textSearch+'%')
                .orderBy(columnOrder as string, order as string);
        }else{
            selectedAllOffers = await db('offer')
                .where('offer.'+filter, 'like', '%'+textSearch+'%')
                .orderBy(columnOrder as string, order as string);
        }

        return response.status(201).json({"error": 0, "pk": "id","offers": selectedAllOffers});
    }

    async deleteOffer(request: Request, response: Response){
        const {user, password, pktodel} = request.query;

        //If something is wrong with the data
        if(user===undefined || password===undefined || pktodel===undefined){
            return response.status(400).send();
        }

        const selectedUsers = await db('user')
            .where('username', '=', user as string);

        let db_password = ''
        //Pick hash password
        if(selectedUsers.length!==0){
            db_password = selectedUsers[0].password
        }

        //Nothing returned or password is wrong
        if(selectedUsers.length===0 || !bcrypt.compareSync(password, db_password)){
            return response.status(200).json({"error": 1});
        }

        const offerToDelete = await db('offer')
            .where('id', '=', pktodel as string);

        if(offerToDelete.length===0){
            return response.status(200).json({"error": 1});
        }

        //Access denied
        if(selectedUsers[0].type === 'admin' || selectedUsers[0].type === 'dev'){
            //remove
            await db('offer')
                .where('id', '=', pktodel as string)
                .del();
        }else{
            return response.status(200).json({"error": 2});
        }

        await db('history').insert({
            username: user,
            action: 'DEL OFFER '+pktodel
        })

        return response.status(201).json({"error": 0});
    }

    async create(request: Request, response: Response){
        const {
            price,
            quantity,
            productId,
            quantityType,
            status,
            user,
            password
        } = request.body;

        //If something is wrong with the data
        if(price===undefined || quantity===undefined || productId===undefined || status===undefined || user===undefined || password===undefined || quantityType===undefined){
            return response.status(400).send();
        }

        const selectedUsers = await db('user')
            .where('username', '=', user as string);

        let db_password = ''
        //Pick hash password
        if(selectedUsers.length!==0){
            db_password = selectedUsers[0].password
        }

        //Nothing returned or password is wrong
        if(selectedUsers.length===0 || !bcrypt.compareSync(password, db_password)){
            return response.status(200).json({"error": 1});
        }

        const selectedProducts = await db('product')
            .where('id', '=', productId as string)
            .where('username', '=', user as string);

        if(selectedProducts[0].length===0){
            return response.status(200).json({"error": 1});
        }

        let trx = await db.transaction();

        try{
            await trx('offer').insert({
                price,
                quantity,
                product_id: productId,
                provider: user,
                quantity_type: quantityType,
                status
            });

            await trx('history').insert({
                username: user,
                action: 'ADD OFFER '+productId
            })

            await trx.commit();

            return response.status(201).json({"error": 0});
        }catch(err){
            await trx.rollback();
    
            return response.status(200).json({"error": 1})
        }
    }

}