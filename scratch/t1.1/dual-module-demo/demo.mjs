import { createRequire } from "node:module";
import { count as esmCount, increment as esmInc, Packet as EsmPacket } from "./lib.mjs";

const require = createRequire(import.meta.url);
const cjs = require("./lib.cjs");
const { count: cjsCountCopy } = cjs;

// 1. Live binding (ESM) vs copied primitive (CJS)
console.log("Before increment -> ESM:", esmCount, "| CJS copy:", cjsCountCopy, "| CJS prop:", cjs.count);
esmInc();
cjs.increment();
console.log("After increment  -> ESM:", esmCount, "| CJS copy:", cjsCountCopy, "| CJS prop:", cjs.count);

// 2. Dual-package hazard: two different Packet classes!
const esmPacket = new EsmPacket();
console.log("esmPacket instanceof EsmPacket:", esmPacket instanceof EsmPacket);
console.log("esmPacket instanceof CjsPacket:", esmPacket instanceof cjs.Packet);

// 3. Dynamic import() returns a Promise resolving to the namespace object
const dyn = await import("./lib.mjs");
console.log("Dynamic import sees live ESM count:", dyn.count);