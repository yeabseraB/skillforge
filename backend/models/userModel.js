const { getDB } =require("../config/db");

function usersCollection(){
    return getDB().collection("users"); // Return the "users" collection from the database
}
module.exports = { usersCollection };