const { getDB } = require("../config/db");

function projectsCollection() {
  return getDB().collection("projects");
}

module.exports = { projectsCollection };
