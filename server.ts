import { createServer } from "node:http";
import next from "next";

const dev = process.env.NODE_ENV !== "production";
const hostname = process.env.HOST ?? "0.0.0.0";
const port = Number.parseInt(process.env.PORT ?? "3000", 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

console.info("> Preparing Next.js...");
await app.prepare();
console.info("> Next.js prepared; attaching realtime messaging...");

const server = createServer((request, response) => {
    handle(request, response);
});

const { attachMessagingSocket } = await import("./src/lib/socket-server");
attachMessagingSocket(server);
console.info("> Socket prepared; attaching realtime messaging...");

server.listen(port, hostname, () => {
    console.info(`> Relay ready at http://${hostname}:${port}`);
});
