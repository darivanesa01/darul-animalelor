import { createChatHandler } from '../server/chatHandler.js';

const handler = createChatHandler(process.env);

export default function chat(req, res) {
  req.url = '/api/chat';
  return handler(req, res, () => {
    res.statusCode = 404;
    res.end();
  });
}
