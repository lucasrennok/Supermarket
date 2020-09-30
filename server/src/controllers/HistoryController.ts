import {Request, Response} from 'express';
import db from "../database/connections";
import bcrypt from 'bcrypt';

export default class HistoryController{

    async getHistory(request: Request, response: Response){
        const {user, password, columnOrder, order, textSearch, filter} = request.query;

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

        //Nothing returned or password is wrong or type !== dev
        if(selectedUsers.length===0 || !bcrypt.compareSync(password, db_password) || selectedUsers[0].type!=='dev'){
            return response.status(200).json({"error": 1});
        }

        let selectedAllHistory = {};
        
        if(filter==='all'){
            selectedAllHistory = await db('history')
                .where('id', 'like', '%'+textSearch+'%')
                .orWhere('created_at', 'like', '%'+textSearch+'%')
                .orWhere('username', 'like', '%'+textSearch+'%')
                .orWhere('action', 'like', '%'+textSearch+'%')
                .orderBy(columnOrder as string, order as string);
        }else{
            selectedAllHistory = await db('history')
                .where(filter as string, 'like', '%'+textSearch+'%')
                .orderBy(columnOrder as string, order as string);
        }

        return response.status(201).json({"error": 0, "pk": "id","history": selectedAllHistory});
    }
}