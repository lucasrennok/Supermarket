import {Request, Response} from 'express';
import db from "../database/connections";
import bcrypt from 'bcrypt';

export default class ProductController{

    async getAllProductsData(request: Request, response: Response){
        const {user, password, columnOrder, order, textSearch, filter, exact} = request.query;

        //If something is wrong with the data
        if(user===undefined || password===undefined || order===undefined || textSearch===undefined || filter===undefined){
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

        let selectedAllProducts = {};
        //Access denied
        if(exact==='true'){
            selectedAllProducts = await db('product')
                .where('product.id', '=', textSearch as string);
            return response.status(201).json({"error": 0, "pk": "id", "product": selectedAllProducts});
        }else if(filter==='all'){
            selectedAllProducts = await db('product')
                .where('product.id', 'like', '%'+textSearch+'%')
                .orWhere('product.name', 'like', '%'+textSearch+'%')
                .orWhere('product.description', 'like', '%'+textSearch+'%')
                .orWhere('product.category', 'like', '%'+textSearch+'%')
                .orderBy(columnOrder as string, order as string);
        }else{
            selectedAllProducts = await db('product')
                .where('product.'+filter, 'like', '%'+textSearch+'%')
                .orderBy(columnOrder as string, order as string);
        }

        return response.status(201).json({"error": 0, "pk": "id","products": selectedAllProducts});
    }

    async deleteProduct(request: Request, response: Response){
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

        const productToDelete = await db('product')
            .where('id', '=', pktodel as string);

        if(productToDelete.length===0){
            return response.status(200).json({"error": 1});
        }

        //Access denied
        if(selectedUsers[0].type === 'admin' || selectedUsers[0].type === 'dev'){
            //remove
            await db('product')
                .where('id', '=', pktodel as string)
                .del();

            await db('offer')
                .where('product_id', '=', pktodel as string)
                .del();
        }else{
            return response.status(200).json({"error": 2});
        }

        await db('history').insert({
            username: user,
            action: 'DEL PRODUCT '+pktodel
        })

        return response.status(201).json({"error": 0});
    }

    async create(request: Request, response: Response){
        const {
            name,
            description,
            image_url,
            category,
            user,
            password
        } = request.body;

        //If something is wrong with the data
        if(name===undefined || description===undefined || image_url===undefined || category===undefined || user===undefined || password===undefined){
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

        if(selectedUsers[0].type!=='admin' && selectedUsers[0].type!=='dev'){
            return response.status(200).json({"error": 2});
        }

        const selectedCategories = await db('category')
            .where('name', '=', category as string);

        if(selectedCategories.length===0){
            return response.status(200).json({"error": 1});
        }

        let trx = await db.transaction();

        try{
            await trx('product').insert({
                name,
                description,
                image_url,
                category
            });

            await trx('history').insert({
                username: user,
                action: 'ADD PRODUCT '+name
            })

            await trx.commit();

            return response.status(201).json({"error": 0});
        }catch(err){
            await trx.rollback();
    
            return response.status(200).json({"error": 1})
        }
    }
    
    async alterProduct(request: Request, response: Response){
        const {
            valuePk,
            change,
            valueChange,
            user,
            pass
        } = request.body;

        //If something is wrong with the data
        if(valuePk===undefined || change===undefined || valueChange===undefined || user===undefined || pass===undefined){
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
        if(selectedUsers.length===0 || !bcrypt.compareSync(pass, db_password)){
            return response.status(200).json({"error": 1});
        }

        //Access denied
        if(selectedUsers[0].type === 'user'){
            return response.status(200).json({"error": 2});
        }

        if(change==='category'){
            const categoryExist = await db('category')
                .where('name', '=', valueChange as string);

            if(categoryExist.length===0){
                return response.status(200).json({"error": 1});
            }
        }

        let trx = await db.transaction();

        try{
            //alter column set
            await trx('product')
                .where('id', '=', valuePk as string)
                .update({[change]: valueChange});

            if(change==='id'){
                await trx('offer')
                    .where('product_id', '=', valuePk as string)
                    .update({'product_id': valueChange});
            }

            if(change!=='image_url' && change!=='description'){
                await trx('history').insert({
                    username: user,
                    action: 'CHANGE PRODUCT='+valuePk+'/'+change+' TO '+valueChange
                })
            }else{
                await trx('history').insert({
                    username: user,
                    action: 'CHANGE PRODUCT='+valuePk+'/'+change
                })
            }

            await trx.commit();

            return response.status(201).json({"error": 0});
        }catch(err){
            await trx.rollback();
    
            return response.status(200).json({
                "error": 1
            })
        }
    }
}