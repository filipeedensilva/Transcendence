import Fastify from 'fastify';
const app = Fastify();

app.get('/', async () => {
  return { message: 'Server running' };
});

app.listen({ port: 3000, host: '0.0.0.0' })
  .then(() => console.log('Server started on port 3000'))
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
