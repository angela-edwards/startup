const { MongoClient } = require('mongodb');
const config = require('./dbConfig.json');

const url = `mongodb+srv://${config.userName}:${config.password}@${config.hostname}`;

const client = new MongoClient(url);
const db = client.db('divergentThreads');
const userCollection = db.collection('user');
const messageCollection = db.collection('message');

(async function testConnection(){
   try {
      await client.connect();
      await db.command({ ping: 1});
      console.log(`connected to database!`);
   } catch (error) {
      console.log('unable to connect:', error.message);
      process.exit(1);
   }
})();

function getUser(email) {
   return userCollection.findOne({ email: email });
}

function getUserByToken(token) {
   return userCollection.findOne({ token: token });
}

async function getUserByUsername(username) {
   return userCollection.findOne({ username: username });
}

async function addUser(user) {
   await userCollection.insertOne(user);
}

async function updateUser(user) {
   const { _id, ...userData } = user;

   await userCollection.updateOne(
      { email: user.email },
      { $set: userData }
   );
}

async function updateUserRemoveAuth(user) {
   await userCollection.updateOne(
      { email: user.email },
      { $unset: { token: 1 }}
   );
}

//search for users by username
async function searchUsers(username, currentUserId) {
   return userCollection.find({
      username: { $regex: username, $options: 'i' },
      id: { $ne: currentUserId }
   }).project({
      id: 1,
      username: 1
   }).toArray();
}

// get user by ID
async function getUserById(id) {
   return userCollection.findOne({ id: id});
}

// save message
async function addMessage(message) {
   await messageCollection.insertOne(message);
}

// retrieve messages between two users
async function getMessages(userId, friendId) {
   return messageCollection.find({
      $or: [
         { senderId: userId, receiverId: friendId },
         { senderId: friendId, receiverId: userId }
      ]
   }).sort({ timestamp: 1 }).toArray();
}

module.exports = {
    getUser,
    getUserByToken,
    getUserByUsername,
    getUserById,
    addUser,
    updateUser,
    updateUserRemoveAuth,
    searchUsers,
    addMessage,
    getMessages
};
