const mongoose = require("mongoose");

let mongod;

// Arrange (once per test file).
// - TEST_MONGO_URI set  -> use that server (e.g. the Docker mongo or CI service).
//   The database name MUST end with "_test": clear() deletes everything in it.
// - otherwise           -> start an in-memory MongoDB (mongodb-memory-server).
async function connect() {
  process.env.JWT_SECRET = "test-secret";

  const uri = process.env.TEST_MONGO_URI;
  if (uri) {
    const dbName = new URL(uri).pathname.replace("/", "");
    if (!dbName.endsWith("_test")) {
      throw new Error(
        `Refusing to run tests on database "${dbName}": name must end with "_test"`
      );
    }
    await mongoose.connect(uri);
    return;
  }

  const { MongoMemoryServer } = require("mongodb-memory-server");
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
}

// Isolation: empty every collection so tests don't depend on each other
async function clear() {
  const { collections } = mongoose.connection;
  for (const name of Object.keys(collections)) {
    await collections[name].deleteMany({});
  }
}

async function disconnect() {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
}

module.exports = { connect, clear, disconnect };
