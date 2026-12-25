import { createServer } from "node:http";
import worker from "./worker.mjs";

const index = process.argv.indexOf("--port");
const port = Number(index > 0 ? process.argv[index + 1] : process.env.PORT || 3000);

createServer(async (request, response) => {
  request.resume();
  const result = worker.fetch({ url: "http://localhost" + request.url, method: request.method });
  response.writeHead(result.status, Object.fromEntries(result.headers));
  response.end(await result.text());
}).listen(port);
