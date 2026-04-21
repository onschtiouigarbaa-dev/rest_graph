const express = require('express');
const { buildSchema } = require('graphql');
const { createHandler } = require('graphql-http/lib/use/express');
const fs = require('fs');
const path = require('path');

const dbPromise = require('./db');
const resolvers = require('./userResolver');

const app = express();
const port = 5000;

const schema = buildSchema(
  fs.readFileSync(path.join(__dirname, 'schema.gql'), 'utf8')
);

app.use(express.json());

/* REST */

app.get('/', (req, res) => {
  res.json({
    message: 'API REST + GraphQL fonctionne ✅',
    endpoints: {
      rest: '/users',
      graphql: '/graphql'
    }
  });
});

// GET all
app.get('/users', async (req, res) => {
  const { users } = await dbPromise;
  const all = await users.find().exec();
  res.json(all.map(u => u.toJSON()));
});

// GET by id
app.get('/users/:id', async (req, res) => {
  const { users } = await dbPromise;
  const user = await users.findOne(req.params.id).exec();

  if (!user) return res.status(404).json({ error: 'Not found' });

  res.json(user.toJSON());
});

// POST
app.post('/users', async (req, res) => {
  const result = await resolvers.addUser(req.body);
  res.json(result);
});

// PUT
app.put('/users/:id', async (req, res) => {
  const result = await resolvers.updateUser({
    id: req.params.id,
    ...req.body
  });

  if (!result) return res.status(404).json({ error: 'Not found' });

  res.json(result);
});

// DELETE
app.delete('/users/:id', async (req, res) => {
  const result = await resolvers.deleteUser({ id: req.params.id });

  if (!result) return res.status(404).json({ error: 'Not found' });

  res.json({ success: true });
});

/* GraphQL */
app.all('/graphql', createHandler({
  schema,
  rootValue: resolvers
}));

app.listen(port, () => {
  console.log(`http://localhost:${port}`);
});