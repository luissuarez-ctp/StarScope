import { createApp } from "./http";
import { disk } from "./storage";
const port = Number(process.env.PORT || 3000),
  host = process.env.HOST || "127.0.0.1";
createApp(disk()).listen(port, host, () =>
  console.log("StarScope listening at http://" + host + ":" + port),
);
