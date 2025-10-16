import Fastify from 'fastify';
const app = Fastify();

app.get('/', async () => {
  return { status: 'ok' };
});

const port = Number(process.env.BACKEND_PORT) || 3000;

app.listen({ port: port, host: '0.0.0.0' })
  .then(() => console.log('Server started on port 3000'))
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
