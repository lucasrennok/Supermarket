
export function isValidEmail(email: string){
    if(email.length<1){
        return false;
    }else{
        let thereIsA = 0;
        let thereIsDot = 0;
        let placeWithA = 0;
        for(let i=0; i<email.length; i++){
            if(email[i]==='@'){
                thereIsA++;
                placeWithA = i;
                if(i===0 || thereIsA>1){
                    return false;
                }
                break;
            }else if(email[i]===' '){
                return false;
            }
        }
        for(let j=placeWithA+1; j<email.length; j++){
            if(email[j]==='@'){
                return false;
            }else if(email[j]==='.'){
                thereIsDot++;
                if(j===placeWithA+1 || j+1===email.length){
                    return false;
                }
                if(email[j+1]==='.'){
                    return false;
                }
            }
        }
        if(thereIsA===0 || thereIsDot===0){
            return false;
        }
    }
    return true;
}