import {Request, Response} from 'express';
import db from "../database/connections";

export default class UserController{

    async login(request: Request, response: Response){
        const {user, password} = request.query;

        const selectedUsers = await db('user')
            .where('username', '=', user as string)
            .where('password', '=', password as string);

        console.log(selectedUsers)
        if(selectedUsers.length===0){
            return response.status(400).json({"error": 1});
        }
        return response.status(201).json({"error": 0, "user": selectedUsers[0]});
    }

    async register(request: Request, response: Response){
        const {
            name,
            email,
            username,
            password,
            phone
        } = request.body;

        let trx = await db.transaction();
        
        try{
            await trx('user').insert({
                username,
                name,
                email,
                password,
                phone
            });

            await trx.commit();

            return response.status(201).json({"error": 0});
        }catch(err){
            await trx.rollback();
    
            const selectedEmailNum = await db('user')
                .count('email as email')
                .where('email', '=', email as string)

            const selectedPhoneNum = await db('user')
                .count('phone as phone')
                .where('phone', '=', phone as string)

            const selectedUsernameNum = await db('user')
                .count('username as username')
                .where('username', '=', username as string)

            return response.status(400).json({
                "error": 1,
                "email": selectedEmailNum[0].email,
                "phone": selectedPhoneNum[0].phone,
                "username": selectedUsernameNum[0].username
            })
        }
    }
}