import { createServer } from "node:http";
import next from "next";
import { attachMessagingSocket } from "./src/lib/socket-server";

const dev = process.env.NODE_ENV !== "production";
const hostname = process.env.HOSTNAME ?? "0.0.0.0";
const port = Number.parseInt(process.env.PORT ?? "3000", 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

await app.prepare();

const server = createServer((request, response) => {
    handle(request, response);
});

attachMessagingSocket(server);
server.listen(port, hostname, () => {
    console.info(`> Relay ready at http://${hostname}:${port}`);
});
