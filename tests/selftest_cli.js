// Browser stand-ins so selftest.html's checks can run in macOS JavaScriptCore.
// tests/run-selftest.sh appends the <script> from selftest.html after this file.
const SRC=readFile("index.html");
const fetch=async()=>({text:async()=>SRC});
const rows=[];
const el={insertAdjacentHTML:(p,s)=>rows.push(s.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()),
  set textContent(v){print(rows.join("\n"));print("== "+v)},className:''};
const document={getElementById:()=>el};
