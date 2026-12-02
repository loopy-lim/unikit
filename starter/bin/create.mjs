#!/usr/bin/env node
import { entry } from "../src/cli.mjs";
entry(["new", ...process.argv.slice(2)]);
