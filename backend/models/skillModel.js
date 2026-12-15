
const { getDB } = require("../config/db");

function skillsCollection() {
    return getDB().collection("skills");
}

module.exports = { skillsCollection };
