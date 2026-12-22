// Runs before every test file. Works the same in PowerShell, cmd and bash.
// Default: the Docker Mongo on localhost, in a separate "_test" database.
// Override by setting TEST_MONGO_URI (e.g. in CI).
process.env.TEST_MONGO_URI =
  process.env.TEST_MONGO_URI || "mongodb://localhost:27017/shopgame_test";
