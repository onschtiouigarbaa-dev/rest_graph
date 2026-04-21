const fs = require('fs/promises');
const path = require('path');
const { createHash, randomUUID } = require('crypto');
const { createRxDatabase } = require('rxdb');
const { getRxStorageMemory } = require('rxdb/plugins/storage-memory');
const { wrappedValidateAjvStorage } = require('rxdb/plugins/validate-ajv');

const DATA_DIR = path.join(__dirname, 'data');
const SNAPSHOT_FILE = path.join(DATA_DIR, 'users.json');

const userSchema = {
  title: 'user schema',
  version: 0,
  type: 'object',
  primaryKey: 'id',

  properties: {
    id: {
      type: 'string',
      maxLength: 100
    },
    name: {
      type: 'string'
    },
    email: {
      type: 'string'
    },
    password: {
      type: 'string'
    }
  },

  required: ['id', 'name', 'email', 'password']
};

async function hashFunction(input) {
  return createHash('sha256').update(String(input)).digest('hex');
}

async function initDB() {
  const db = await createRxDatabase({
    name: 'mydb',
    storage: wrappedValidateAjvStorage({
      storage: getRxStorageMemory()
    }),
    hashFunction
  });

  await db.addCollections({
    users: { schema: userSchema }
  });

  return {
    users: db.users,
    createId: () => randomUUID()
  };
}

module.exports = initDB();