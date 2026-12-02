import * as readline from "node:readline";
import { buildController } from "./composition.js";
import { USAGE } from "../adapters/controllers/CliController.js";

const controller = buildController(process.env);
const args = process.argv.slice(2);

if (args.length > 0) {
  console.log(controller.handle(args));
} else {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, prompt: "> " });
  console.log(USAGE + "\n  exit");
  rl.prompt();
  rl.on("line", (line) => {
    const parts = line.trim().split(/\s+/).filter(Boolean);
    if (parts[0] === "exit") return rl.close();
    if (parts.length > 0) console.log(controller.handle(parts));
    rl.prompt();
  });
}