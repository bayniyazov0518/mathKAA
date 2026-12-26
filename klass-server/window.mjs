// task-code.js is a browser script that attaches itself to window. The server checks files and
// days with the same code, so the rules cannot drift apart.
globalThis.window ??= globalThis;
