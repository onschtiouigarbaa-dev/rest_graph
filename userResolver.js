const dbPromise = require('./db');

module.exports = {

  user: async ({ id }) => {
    const { users } = await dbPromise;
    const user = await users.findOne(id).exec();
    return user ? user.toJSON() : null;
  },

  users: async () => {
    const { users } = await dbPromise;
    const all = await users.find().exec();
    return all.map(u => u.toJSON());
  },

  addUser: async ({ name, email, password }) => {
    const { users, createId } = await dbPromise;

    const newUser = await users.insert({
      id: createId(),
      name,
      email,
      password
    });

    return newUser.toJSON();
  },

  updateUser: async ({ id, name, email, password }) => {
    const { users } = await dbPromise;

    const user = await users.findOne(id).exec();
    if (!user) return null;

    await user.incrementalPatch({ name, email, password });

    return user.toJSON();
  },

  deleteUser: async ({ id }) => {
    const { users } = await dbPromise;

    const user = await users.findOne(id).exec();
    if (!user) return false;

    await user.remove();
    return true;
  }
};