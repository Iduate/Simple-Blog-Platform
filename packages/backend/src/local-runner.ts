import 'dotenv/config';

import { handler } from './index.js';

const event = {
  version: '2.0',
  routeKey: 'GET /posts',
  rawPath: '/posts',
  rawQueryString: '',
  headers: {},
  requestContext: {
    http: {
      method: 'GET',
      path: '/posts'
    }
  }
};

handler(event as never)
  .then((response) => {
    console.log('Local response:', response);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
