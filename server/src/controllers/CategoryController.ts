import {Request, Response} from 'express';
import db from "../database/connections";

export default class UserController{

    async get(request: Request, response: Response){
        const {} = request.query;

        const selectedCategories = await db('category');

        return response.status(201).json({"error": 0, "category": selectedCategories});
    }

    async create(request: Request, response: Response){
        const {
            name,
            description,
            username,
            password
        } = request.body;

        //If something is wrong with the data
        if(name===undefined || description===undefined || username===undefined || password===undefined){
            return response.status(400).send();
        }

        //Connect with an admin account
        const selectedUsers = await db('admin')
            .where('username', '=', username as string)
            .where('password', '=', password as string);

        if(selectedUsers.length===0){
            return response.status(200).json({"error": 1});
        }

        let trx = await db.transaction();
        
        try{
            await trx('category').insert({
                name,
                description
            });

            await trx.commit();

            return response.status(201).send();
        }catch(err){
            await trx.rollback();
    
            return response.status(400).send()
        }
    }
}