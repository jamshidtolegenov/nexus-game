export const MISSIONS = [
  {
    id: 0,
    name: "TUTORIAL: First Contact",
    codename: "FIRST_CONTACT",
    desc: "Connect to 10.0.0.1 and download readme.txt to prove your capabilities.",
    briefing:
      "Welcome, operator. This is your first mission. Entry node 10.0.0.1 is a low-security corporate gateway. Scan it, connect, authenticate, and retrieve the readme file. This will establish your credentials with our network.",
    target: "10.0.0.1",
    objective: "download",
    file: "readme.txt",
    reward: 50,
    exp: 100,
    done: false,
    difficulty: "easy",
    timeLimit: null,
  },
  {
    id: 1,
    name: "RECON: Corporate Leak",
    codename: "CORP_LEAK",
    desc: "Infiltrate corp-node (10.0.0.12) and grab payroll.db before the audit.",
    briefing:
      "Our client needs the payroll database from NEXUS Corp's HR server. The server is at 10.0.0.12. Their sysadmin left a hint in notes.txt about the password. Get in, grab payroll.db, and get out clean.",
    target: "10.0.0.12",
    objective: "download",
    file: "payroll.db",
    reward: 200,
    exp: 300,
    done: false,
    difficulty: "easy",
    timeLimit: null,
  },
  {
    id: 2,
    name: "HEIST: Bank Proxy",
    codename: "BANK_HEIST",
    desc: "Crack bank-proxy (172.16.0.5) and download the transfer logs.",
    briefing:
      "Suspicious transactions are being routed through 172.16.0.5. We need evidence. The server uses a Caesar cipher-protected password. Solve the cipher, get in, and retrieve transfer.log. Be careful — medium security means active trace.",
    target: "172.16.0.5",
    objective: "download",
    file: "transfer.log",
    reward: 800,
    exp: 600,
    done: false,
    difficulty: "medium",
    timeLimit: null,
  },
  {
    id: 3,
    name: "GHOST: Dark Network",
    codename: "GHOST_PROTOCOL",
    desc: "Reach dark-node (192.168.99.1) and retrieve the identity manifest.",
    briefing:
      "A dark net node has surfaced at 192.168.99.1. Unknown operators are running fabricated identity operations. We need their manifest. The password is hex-encoded. Decode it, get in, and grab identities.zip. This one's dangerous.",
    target: "192.168.99.1",
    objective: "download",
    file: "identities.zip",
    reward: 1500,
    exp: 1000,
    done: false,
    difficulty: "medium",
    timeLimit: null,
  },
  {
    id: 4,
    name: "ENDGAME: MegaCorp Core",
    codename: "ENDGAME",
    desc: "Penetrate megacorp-core (10.10.10.50) and expose Project NEXUS.",
    briefing:
      "This is the final objective. NEXUS Corp's core server at 10.10.10.50 holds the proof of their mass surveillance program. The password uses l33tspeak — think about what NEXUS CORP version 2 looks like in hacker notation. Retrieve project_nexus.pdf and blow this wide open.",
    target: "10.10.10.50",
    objective: "download",
    file: "project_nexus.pdf",
    reward: 5000,
    exp: 3000,
    done: false,
    difficulty: "hard",
    timeLimit: null,
  },
  {
    id: 5,
    name: "PHANTOM: The Void",
    codename: "PHANTOM",
    desc: "Find the ghost in the machine at 0.0.0.0.",
    briefing:
      "Something is waiting at the edge of the network. We don't know what it is. We don't know who put it there. But it's been watching you this whole time. Find it. The rest is up to you.",
    target: "0.0.0.0",
    objective: "download",
    file: "the_truth.txt",
    reward: 99999,
    exp: 9999,
    done: false,
    difficulty: "hard",
    timeLimit: null,
  },
];

export const RANKS = [
  { name: "Script Kiddie", minExp: 0, color: "#00ff41" },
  { name: "Junior Hacker", minExp: 500, color: "#00ccff" },
  { name: "Network Ghost", minExp: 1500, color: "#aa00ff" },
  { name: "Cyber Phantom", minExp: 3500, color: "#ff6600" },
  { name: "Digital Specter", minExp: 7000, color: "#ff0040" },
  { name: "System God", minExp: 12000, color: "#ffcc00" },
];

export function getRank(exp) {
  let rank = RANKS[0];
  for (const r of RANKS) {
    if (exp >= r.minExp) rank = r;
  }
  return rank;
}
