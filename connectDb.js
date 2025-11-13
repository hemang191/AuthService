const mongoose = require("mongoose");

const createDbConnection = async (dbName, url) => {
  // now connect to the db
  //

  console.log("url is --------------", url, dbName);
  try {
    await mongoose.connect(url, { dbName });

    console.log("connected to database");
  } catch (error) {
    console.log(error);

    throw error;
  }
};

module.exports = { createDbConnection };
