import {Request, Response} from 'express';
import db from "../database/connections";

//Controller to create files with an ID and send data of an ID
export default class UserController{

    //Get all the files with the respective ID 
    async index(request: Request, response: Response){
        const {user} = request.query;

        // const selectedUsers = await db('user')

        return response.status(201).json({"hello": "world"});
    }

    //Create user
    async create(request: Request, response: Response){
        const {
            user,
            password
        } = request.body;

        let trx = await db.transaction();
        
        try{
            //Insert into 'files' table
            await trx('files').insert({
                user,
                password
            });

            await trx.commit();

            return response.status(201).send();
        }catch(err){
            await trx.rollback();
    
            return response.status(400).json({
                error: "Unexpected error while creating the id url."
            })
        }
    }
}