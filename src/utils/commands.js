import { PORT_SERVICES } from "../data/servers";
import { getRank } from "../data/missions";

export function parseCommand(input, store) {
  const parts = input.trim().split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const args = parts.slice(1);
  const arg = args.join(" ");

  switch (cmd) {
    case "help":      return cmdHelp(store.addLines);
    case "clear":     return store.clearTerminal();
    case "scan":      return cmdScan(arg, store);
    case "connect":   return cmdConnect(arg, store);
    case "disconnect":return cmdDisconnect(store);
    case "ping":      return cmdPing(arg, store);
    case "login":     return cmdLogin(arg, store);
    case "logout":    return cmdLogout(store);
    case "ls":
    case "dir":       return cmdLs(store);
    case "cat":
    case "read":      return cmdCat(arg, store);
    case "download":  return cmdDownload(arg, store);
    case "decrypt":   return cmdDecrypt(arg, store);
    case "status":    return cmdStatus(store);
    case "trace":     return cmdTrace(store);
    case "wipe":      return cmdWipe(store);
    case "missions":  return cmdMissions(store);
    case "mission":   return cmdMissionAccept(arg, store);
    case "ports":     return cmdPorts(arg, store);
    case "whoami":    return cmdWhoami(store);
    case "hack":      return cmdHack(arg, store);
    case "exploit":   return cmdExploit(arg, store);
    case "analyze":   return cmdAnalyze(arg, store);
    case "inventory":
    case "inv":       return cmdInventory(store);
    case "ifconfig":
    case "ipconfig":  return cmdIfconfig(store.addLines);
    case "ps":        return cmdPs(store.addLines);
    case "netstat":   return cmdNetstat(store);
    case "ssh":       return cmdSsh(arg, store);
    default:
      store.addLine(`command not found: ${cmd}  (type 'help')`, "error");
  }
}

function cmdHelp(addLines) {
  addLines([
    ["", "dim"],
    ["╔══════════════════════════════════════════════════════╗", "success"],
    ["║           NEXUS COMMAND REFERENCE v2.4              ║", "success"],
    ["╠══════════════════════════════════════════════════════╣", "success"],
    ["║  NETWORK                                            ║", "dim"],
    ["║  scan [ip]        scan target for open ports        ║", "success"],
    ["║  ping [ip]        test connectivity to host         ║", "success"],
    ["║  connect [ip]     establish TCP connection          ║", "success"],
    ["║  disconnect       terminate active connection       ║", "success"],
    ["║  ports [ip]       view cached port scan data        ║", "success"],
    ["║  ifconfig         show network interfaces           ║", "success"],
    ["║  netstat          show active connections           ║", "success"],
    ["╠══════════════════════════════════════════════════════╣", "success"],
    ["║  AUTHENTICATION                                     ║", "dim"],
    ["║  login [pass]     authenticate to server            ║", "success"],
    ["║  logout           drop current session              ║", "success"],
    ["║  ssh [ip]         connect + prompt for login        ║", "success"],
    ["╠══════════════════════════════════════════════════════╣", "success"],
    ["║  FILES                                              ║", "dim"],
    ["║  ls / dir         list files on server              ║", "success"],
    ["║  cat [file]       read file contents                ║", "success"],
    ["║  download [file]  download file from server         ║", "success"],
    ["║  decrypt [file]   attempt to decrypt .enc file      ║", "success"],
    ["╠══════════════════════════════════════════════════════╣", "success"],
    ["║  HACKING                                            ║", "dim"],
    ["║  hack [ip]        initiate hack sequence (puzzle)   ║", "success"],
    ["║  exploit [ip]     attempt automated exploit scan    ║", "success"],
    ["║  analyze [ip]     gather intel on target            ║", "success"],
    ["║  wipe             erase trace logs (~35% reduction) ║", "success"],
    ["╠══════════════════════════════════════════════════════╣", "success"],
    ["║  SYSTEM                                             ║", "dim"],
    ["║  missions         list all missions                 ║", "success"],
    ["║  mission [id]     accept a mission by ID            ║", "success"],
    ["║  inventory / inv  view tools and downloaded files   ║", "success"],
    ["║  status           full system overview              ║", "success"],
    ["║  trace            trace detection status            ║", "success"],
    ["║  whoami           show current operator info        ║", "success"],
    ["║  ps               show running processes            ║", "success"],
    ["║  clear            clear terminal output             ║", "success"],
    ["╚══════════════════════════════════════════════════════╝", "success"],
    ["", "dim"],
  ], 0, 18);
}

function cmdScan(ip, store) {
  const { addLine, addLines, getServer, startTrace, cacheScan } = store;
  if (!ip) { addLine("usage: scan [ip]", "error"); return; }
  const s = getServer(ip);
  if (!s) { addLine(`no route to host: ${ip}`, "error"); return; }
  if (s.locked && !s.compromised) { addLine("target unreachable — encryption layer active", "error"); return; }
  addLine(`initiating port scan on ${ip} ...`, "info");
  const rate = s.security === "hard" ? 0.35 : s.security === "medium" ? 0.2 : 0.1;
  startTrace(rate);
  addLines([
    ["  sending SYN packets ...", "dim"],
    ["  probing firewall signature ...", "dim"],
    ["  analyzing response fingerprint ...", "dim"],
  ], 350, 550);
  setTimeout(() => {
    cacheScan(ip, s.ports);
    addLine("", "dim");
    addLine(`TARGET   ${ip} (${s.hostname})`, "cyan");
    addLine(`SECURITY ${s.security.toUpperCase()}`, "warn");
    s.ports.forEach((p, i) => {
      setTimeout(() => {
        addLine(`  ${String(p).padEnd(6)} tcp   OPEN   ${PORT_SERVICES[p] || "UNKNOWN"}`, "success");
      }, i * 200);
    });
    setTimeout(() => {
      addLine("", "dim");
      addLine(`scan complete — ${s.ports.length} port(s) open`, "info");
    }, s.ports.length * 200 + 100);
  }, 1950);
}

function cmdConnect(ip, store) {
  const { addLine, connected, getServer, setConnected, startTrace, stopTrace, setLoggedIn } = store;
  if (!ip) { addLine("usage: connect [ip]", "error"); return; }
  const s = getServer(ip);
  if (!s) { addLine(`error: host ${ip} not found`, "error"); return; }
  if (s.locked && !s.compromised) { addLine("connection refused: host unreachable", "error"); return; }
  if (connected) { addLine("closing previous connection ...", "dim"); stopTrace(); }
  addLine(`connecting to ${ip} ...`, "info");
  setTimeout(() => {
    setConnected(ip);
    addLine(`connected to ${s.hostname} [${ip}]`, "success");
    addLine(`security: ${s.security.toUpperCase()}  |  ports: ${s.ports.join(", ")}`, "dim");
    if (s.compromised) {
      addLine("shell access active (previously compromised)", "success");
      setLoggedIn(true);
    } else {
      addLine("authentication required — use: login [password]", "info");
      if (s.hint) addLine("hint available — use: analyze " + ip, "dim");
    }
    const rate = s.security === "hard" ? 0.28 : s.security === "medium" ? 0.16 : 0.08;
    startTrace(rate);
  }, 600);
}

function cmdDisconnect(store) {
  const { addLine, connected, setConnected, setLoggedIn, stopTrace } = store;
  if (!connected) { addLine("not connected", "error"); return; }
  addLine(`disconnecting from ${connected} ...`, "dim");
  setLoggedIn(false);
  setConnected(null);
  stopTrace();
  addLine("connection terminated", "dim");
}

function cmdPing(ip, store) {
  const { addLine, getServer } = store;
  if (!ip) { addLine("usage: ping [ip]", "error"); return; }
  const s = getServer(ip);
  addLine(`PING ${ip}:`, "info");
  for (let i = 0; i < 4; i++) {
    setTimeout(() => {
      if (s && !s.locked)
        addLine(`  64 bytes from ${ip}: icmp_seq=${i + 1} time=${(10 + Math.random() * 50).toFixed(1)} ms`, "success");
      else
        addLine(`  Request timeout for icmp_seq ${i + 1}`, "error");
    }, 300 + i * 350);
  }
}

function cmdLogin(pass, store) {
  const {
    addLine, connected, loggedIn, getServer, setLoggedIn,
    stopTrace, reduceTrace, increaseTrace, addExp, addInventoryItem,
    compromiseServer, unlockNextServer, checkMissionProgress, trace,
  } = store;
  if (!connected) { addLine("not connected to any server", "error"); return; }
  const s = getServer(connected);
  if (!s) { addLine("error: server not found", "error"); return; }
  if (loggedIn) { addLine("already authenticated", "warn"); return; }
  if (!pass) {
    if (s.hint) addLine(`hint: ${s.hint}`, "warn");
    addLine("usage: login [password]", "error");
    return;
  }
  addLine("authenticating ...", "dim");
  setTimeout(() => {
    if (pass === s.password) {
      setLoggedIn(true);
      compromiseServer(connected);
      stopTrace();
      reduceTrace(10);
      addExp(50);
      addLine("access granted — root shell established", "success");
      addLine("session token cached — trace reduced", "dim");
      addInventoryItem({ id: `shell-${s.ip}`, name: `Shell (${s.hostname})`, desc: "Root access token", type: "access" });
      unlockNextServer(connected);
      checkMissionProgress("login", connected, null);
    } else {
      increaseTrace(8);
      addLine("authentication failed — invalid credentials", "error");
      addLine(`trace elevated — activity logged`, "warn");
    }
  }, 500);
}

function cmdLogout(store) {
  const { addLine, loggedIn, setLoggedIn } = store;
  if (!loggedIn) { addLine("not authenticated", "error"); return; }
  setLoggedIn(false);
  addLine("session terminated", "dim");
}

function cmdLs(store) {
  const { addLine, connected, loggedIn, getServer } = store;
  if (!connected) { addLine("not connected", "error"); return; }
  if (!loggedIn) { addLine("authentication required", "error"); return; }
  const s = getServer(connected);
  addLine(`files on ${s.hostname}:`, "info");
  s.files.forEach((f, i) => {
    setTimeout(() => {
      const enc = f.endsWith(".enc") ? "  [ENCRYPTED]" : "";
      const size = `${Math.floor(Math.random() * 900 + 100)}K`;
      addLine(`  ${size.padEnd(8)} ${f}${enc}`, "success");
    }, 80 + i * 80);
  });
}

function cmdCat(file, store) {
  const { addLine, connected, loggedIn, getServer } = store;
  if (!file) { addLine("usage: cat [filename]", "error"); return; }
  if (!connected) { addLine("not connected", "error"); return; }
  if (!loggedIn) { addLine("authentication required", "error"); return; }
  const s = getServer(connected);
  if (!s.files.includes(file)) { addLine(`file not found: ${file}`, "error"); return; }
  if (file.endsWith(".enc")) { addLine("file is encrypted — use: decrypt " + file, "error"); return; }
  const content = s.fileContents?.[file];
  if (content) {
    addLine(`--- ${file} ---`, "cyan");
    content.split("\n").forEach((line, i) => {
      setTimeout(() => addLine(line || " ", "dim"), i * 35);
    });
    setTimeout(() => addLine(`--- end of file ---`, "cyan"), (content.split("\n").length + 1) * 35);
  }
}

function cmdDownload(file, store) {
  const {
    addLine, connected, loggedIn, getServer, startTrace,
    addDownloadedFile, addInventoryItem, addExp, checkMissionProgress,
  } = store;
  if (!file) { addLine("usage: download [filename]", "error"); return; }
  if (!connected) { addLine("not connected", "error"); return; }
  if (!loggedIn) { addLine("authentication required", "error"); return; }
  const s = getServer(connected);
  if (!s.files.includes(file)) { addLine(`file not found: ${file}`, "error"); return; }
  addLine(`downloading ${file} ...`, "info");
  startTrace(0.3);
  const frames = [
    "[░░░░░░░░░░░░░░░░░░░░]   0%",
    "[████░░░░░░░░░░░░░░░░]  20%",
    "[████████░░░░░░░░░░░░]  40%",
    "[████████████░░░░░░░░]  60%",
    "[████████████████░░░░]  80%",
    "[████████████████████] 100%",
  ];
  frames.forEach((f, i) => setTimeout(() => addLine(f, i === 5 ? "success" : "dim"), i * 230));
  setTimeout(() => {
    addLine(`download complete: ${file}`, "success");
    addDownloadedFile(file);
    addInventoryItem({ id: `file-${file}-${Date.now()}`, name: file, desc: `from ${s.hostname}`, type: "file" });
    addExp(30);
    checkMissionProgress("download", connected, file);
  }, frames.length * 230 + 100);
}

function cmdDecrypt(file, store) {
  const { addLine, connected, loggedIn, getServer, inventory } = store;
  if (!file) { addLine("usage: decrypt [filename]", "error"); return; }
  if (!connected || !loggedIn) { addLine("must be logged in", "error"); return; }
  const s = getServer(connected);
  if (!s.files.includes(file)) { addLine(`file not found: ${file}`, "error"); return; }
  if (!file.endsWith(".enc")) { addLine("file is not encrypted", "warn"); return; }
  const hasDecryptTool = inventory.some((i) => i.name.toLowerCase().includes("decrypt"));
  addLine(`analyzing encryption on ${file} ...`, "info");
  setTimeout(() => {
    addLine("encryption type: AES-256-CBC", "dim");
    if (!hasDecryptTool) {
      addLine("decryption failed — no decrypt tool found in inventory", "error");
      addLine("complete more missions to unlock advanced tools", "dim");
    } else {
      addLine("applying decrypt tool ...", "warn");
      setTimeout(() => addLine(`${file} decrypted successfully`, "success"), 800);
    }
  }, 700);
}

function cmdStatus(store) {
  const { addLine, connected, loggedIn, exp, credits, trace, traceActive, completedMissions, missions, downloadedFiles } = store;
  const rank = getRank(exp);
  addLine("NEXUS SYSTEM STATUS", "warn");
  addLine("", "dim");
  addLine(`EXP       ${exp}  |  RANK: ${rank.name}`, "info");
  addLine(`CREDITS   ${credits}₿`, "info");
  addLine(`CONNECTED ${connected || "none"}  (auth: ${loggedIn ? "yes" : "no"})`, "info");
  addLine(`TRACE     ${Math.round(trace)}%  (${traceActive ? "ACTIVE" : "inactive"})`, trace > 50 ? "warn" : "info");
  addLine(`MISSIONS  ${completedMissions}/${missions.length} complete`, "info");
  addLine(`FILES     ${downloadedFiles.length > 0 ? downloadedFiles.join(", ") : "none"}`, "dim");
}

function cmdTrace(store) {
  const { addLine, trace, traceActive } = store;
  addLine("TRACE DETECTION STATUS", "warn");
  addLine(`level     ${Math.round(trace)}%`, trace > 60 ? "error" : trace > 30 ? "warn" : "success");
  addLine(`active    ${traceActive ? "YES" : "no"}`, traceActive ? "warn" : "dim");
  if (trace > 80)      addLine("CRITICAL — disconnect or wipe logs immediately!", "error");
  else if (trace > 50) addLine("WARNING — elevated trace activity", "warn");
  else                 addLine("system nominal", "dim");
}

function cmdWipe(store) {
  const { addLine, loggedIn, startTrace, stopTrace, reduceTrace } = store;
  if (!loggedIn) { addLine("must be logged in to wipe logs", "error"); return; }
  addLine("initiating log wipe sequence ...", "warn");
  startTrace(0.5);
  const steps = [
    "  overwriting system logs ...",
    "  corrupting audit trail ...",
    "  spoofing source addresses ...",
    "  injecting phantom entries ...",
    "  flushing kernel ring buffer ...",
  ];
  steps.forEach((t, i) => setTimeout(() => addLine(t, "dim"), 300 + i * 400));
  setTimeout(() => {
    stopTrace();
    reduceTrace(35);
    addLine("log wipe complete — trace reduced by ~35%", "success");
  }, 300 + steps.length * 400 + 200);
}

function cmdMissions(store) {
  const { addLine, missions, activeMission } = store;
  addLine("AVAILABLE MISSIONS", "warn");
  addLine("", "dim");
  missions.forEach((m, i) => {
    const status = m.done ? "[DONE]" : activeMission === i ? "[ACTIVE]" : "[OPEN]";
    const type = m.done ? "dim" : activeMission === i ? "success" : "info";
    addLine(`${i}  ${m.name.padEnd(36)} ${status}`, type);
    addLine(`   ${m.desc}`, "dim");
    addLine(`   reward: ${m.reward}₿  /  ${m.exp} EXP  /  difficulty: ${m.difficulty}`, "dim");
    addLine("", "dim");
  });
  addLine("use 'mission [id]' to accept a mission", "info");
}

function cmdMissionAccept(id, store) {
  const { addLine, missions, acceptMission } = store;
  const n = parseInt(id);
  if (isNaN(n) || !missions[n]) { addLine("invalid mission id", "error"); return; }
  if (missions[n].done) { addLine("mission already completed", "warn"); return; }
  acceptMission(n);
  const m = missions[n];
  addLine(`mission accepted: ${m.name}`, "success");
  addLine(`objective: ${m.desc}`, "info");
  addLine(`briefing: ${m.briefing}`, "dim");
}

function cmdPorts(ip, store) {
  const { addLine, connected, scanCache } = store;
  const target = ip || connected;
  if (!target) { addLine("usage: ports [ip]", "error"); return; }
  const ports = scanCache[target];
  if (!ports || !ports.length) { addLine(`no scan data for ${target} — run: scan ${target}`, "error"); return; }
  addLine(`port data for ${target}:`, "info");
  ports.forEach((p) => addLine(`  ${String(p).padEnd(6)} tcp   OPEN   ${PORT_SERVICES[p] || "UNKNOWN"}`, "success"));
}

function cmdWhoami(store) {
  const { addLine, exp } = store;
  const rank = getRank(exp);
  addLine(`uid=0(root) gid=0(root) groups=0(root)`, "success");
  addLine(`rank: ${rank.name}  |  exp: ${exp}`, "info");
  addLine("identity: [CLASSIFIED]", "dim");
}

function cmdHack(ip, store) {
  const { addLine, connected, getServer, openPuzzle } = store;
  const target = ip || connected;
  if (!target) { addLine("usage: hack [ip]", "error"); return; }
  const s = getServer(target);
  if (!s) { addLine("target not found", "error"); return; }
  if (s.locked && !s.compromised) { addLine("cannot hack — target locked or unreachable", "error"); return; }
  if (s.compromised) { addLine("target already compromised", "warn"); return; }
  if (!connected || connected !== target) { addLine(`connect first: connect ${target}`, "error"); return; }
  addLine(`initiating hack sequence on ${target} ...`, "warn");
  setTimeout(() => openPuzzle(target), 700);
}

function cmdExploit(ip, store) {
  const { addLine, connected, getServer, startTrace } = store;
  const target = ip || connected;
  if (!target) { addLine("usage: exploit [ip]", "error"); return; }
  const s = getServer(target);
  if (!s || s.locked) { addLine("invalid target", "error"); return; }
  if (!connected || connected !== target) { addLine("connect first", "error"); return; }
  addLine("searching known vulnerability database ...", "info");
  startTrace(0.4);
  const cves = ["CVE-2047-1337", "CVE-2046-8821", "HEAP_SPRAY_v4", "SSH_BRUTEFORCE_X", "BUF_OVERFLOW_44"];
  cves.forEach((c, i) => setTimeout(() => addLine(`  testing ${c} ...`, "dim"), 350 + i * 380));
  setTimeout(() => {
    addLine("", "dim");
    addLine("no automated exploits available for this target", "warn");
    addLine(`hint: ${s.hint}`, "dim");
    addLine("try: login [password]  or  hack [ip]  for manual mode", "info");
  }, 350 + cves.length * 380 + 100);
}

function cmdAnalyze(ip, store) {
  const { addLine, connected, getServer, scanCache } = store;
  const target = ip || connected;
  if (!target) { addLine("usage: analyze [ip]", "error"); return; }
  const s = getServer(target);
  if (!s) { addLine(`no data on ${target}`, "error"); return; }
  addLine(`analyzing ${target} ...`, "info");
  setTimeout(() => {
    addLine("╔══ INTELLIGENCE REPORT ════════════════════╗", "warn");
    addLine(`║  IP         ${s.ip}`, "warn");
    addLine(`║  Hostname   ${s.hostname}`, "warn");
    addLine(`║  Security   ${s.security.toUpperCase()}`, "warn");
    addLine(`║  Ports      ${(scanCache[target] || s.ports).join(", ")}`, "warn");
    addLine(`║  Status     ${s.compromised ? "COMPROMISED" : "PROTECTED"}`, "warn");
    addLine(`║  Desc       ${s.description}`, "warn");
    if (s.hint) addLine(`║  Intel      ${s.hint}`, "warn");
    addLine("╚═══════════════════════════════════════════╝", "warn");
  }, 500);
}

function cmdInventory(store) {
  const { addLine, inventory } = store;
  addLine("INVENTORY", "warn");
  if (!inventory.length) { addLine("  empty", "dim"); return; }
  addLine("", "dim");
  inventory.forEach((item) => {
    addLine(`  [${(item.type || "item").toUpperCase()}]  ${item.name}`, "info");
    addLine(`         ${item.desc}`, "dim");
  });
}

function cmdIfconfig(addLines) {
  addLines([
    ["eth0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>", "info"],
    ["      inet 10.0.0.100  netmask 255.255.255.0  broadcast 10.0.0.255", "dim"],
    ["      ether de:ad:be:ef:00:01  txqueuelen 1000", "dim"],
    ["", "dim"],
    ["tun0: flags=4305<UP,POINTOPOINT,RUNNING>", "info"],
    ["      inet 10.8.0.1  netmask 255.255.255.255", "dim"],
    ["      VPN tunnel — NEXUS encrypted channel active", "dim"],
    ["", "dim"],
    ["lo:   flags=73<UP,LOOPBACK,RUNNING>", "info"],
    ["      inet 127.0.0.1  netmask 255.0.0.0", "dim"],
  ], 0, 45);
}

function cmdPs(addLines) {
  addLines([
    ["  PID   TTY    TIME     CMD", "dim"],
    ["  1     pts/0  00:00:01 init", "info"],
    ["  1337  pts/1  00:12:44 nexus_terminal", "success"],
    ["  2048  pts/1  00:00:03 trace_monitor", "warn"],
    ["  4096  pts/1  00:00:00 log_scrubber", "dim"],
    ["  9999  pts/2  01:33:12 [crypto_miner]", "error"],
  ], 0, 60);
}

function cmdNetstat(store) {
  const { addLine, connected } = store;
  addLine("active internet connections", "info");
  addLine("Proto  Local             Foreign           State", "dim");
  if (connected) {
    addLine(`tcp    10.0.0.100:4444  ${connected}:22      ESTABLISHED`, "success");
  } else {
    addLine("tcp    10.0.0.100:4444  *:*               LISTEN", "dim");
  }
  addLine("tcp    127.0.0.1:1080   *:*               LISTEN", "dim");
  addLine("udp    10.8.0.1:53      *:*                      ", "dim");
}

function cmdSsh(arg, store) {
  const ip = arg.replace(/.*@/, "").trim();
  if (!ip) { store.addLine("usage: ssh [user@]ip", "error"); return; }
  cmdConnect(ip, store);
}
