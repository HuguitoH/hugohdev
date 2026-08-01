"use strict";

/* API endpoint registry for the api explorer — data separated from rendering.
   Each entry: method, path, desc, optional params, demo (expected response).
   GETs may run live; POST /api/contact is demo-only. */

export const ENDPOINTS = [
  {
    method: "GET",
    path: "/api/health",
    desc: "status + UTC timestamp",
    demo: { status: "ok", ts: "2026-07-31T12:34:56.789+00:00" },
  },
  {
    method: "GET",
    path: "/api/about",
    desc: "full profile",
    demo: {
      name: "Hugo",
      location: "Madrid, ES",
      bio: "backend engineer & full-stack in progress",
      email: "hugohdeveloper@gmail.com",
      links: {
        github: "https://github.com/HuguitoH",
        linkedin: "https://www.linkedin.com/in/hugoh-developer/",
      },
      education: [
        "HND in Software Engineering, AI & Applied Computing — Distinction (100/100)",
        "BSc at Canterbury Christ Church (Sep '26–'27)",
      ],
      philosophy: "Ask impossible questions. Build improbable things.",
    },
  },
  {
    method: "GET",
    path: "/api/experience",
    desc: "work experience",
    demo: {
      company: "Viewnext / IBM",
      role: "SIEM Engineer @ SOC",
      date: "7 months",
      type: "Internship",
      paragraphs: [
        "My first job dropped me into a SOC with zero security background. I didn't know SIEM from SIM card.",
      ],
      achievements: [
        {
          n: 1,
          title: "Playbook Architect",
          desc: "Identity Enrichment, User Reputation, Phishing Response.",
        },
      ],
      stack: { then: ["Python", "XSIAM", "QRadar"], now: ["Python", "Go", "Docker"] },
    },
  },
  {
    method: "GET",
    path: "/api/projects",
    desc: "list projects · filters: kind, status, tags, search",
    params: [
      { key: "kind", placeholder: "research | flagship | systems | game | ml" },
      { key: "status", placeholder: "done | wip" },
      { key: "tags", placeholder: "security, cryptography" },
      { key: "search", placeholder: "free text" },
    ],
    demo: [
      {
        id: 1,
        name: "pqc-benchmarks",
        kind: "research",
        status: "done",
        tags: ["security", "cryptography"],
        hook: "When quantum computers break RSA, what replaces it on hardware the size of a credit card?",
        what: "Benchmarked NIST post-quantum standards against RSA-2048 and ECC-256 on a Raspberry Pi 5.",
        highlights: [
          "Kyber-512 keygen 2,345× faster than RSA-2048",
          "16,000 measurements · no thermal throttling",
        ],
        stack: ["Python", "Rust", "Qiskit"],
        links: { repo: "https://github.com/HuguitoH" },
      },
    ],
  },
  {
    method: "GET",
    path: "/api/projects/{id}",
    desc: "single project by id",
    params: [{ key: "id", placeholder: "1", default: "1" }],
    demo: {
      id: 1,
      name: "pqc-benchmarks",
      kind: "research",
      status: "done",
      tags: ["security", "cryptography"],
      hook: "When quantum computers break RSA, what replaces it on hardware the size of a credit card?",
    },
  },
  {
    method: "GET",
    path: "/api/contact",
    desc: "email, links, location",
    demo: {
      email: "hugohdeveloper@gmail.com",
      links: {
        github: "https://github.com/HuguitoH",
        linkedin: "https://www.linkedin.com/in/hugoh-developer/",
      },
      location: "Madrid, ES",
    },
  },
  {
    method: "POST",
    path: "/api/contact",
    desc: "send a message — demo only, never sends a real email",
    live: false,
    params: [
      { key: "name", placeholder: "your name" },
      { key: "email", placeholder: "you@example.com" },
      { key: "msg", placeholder: "your message" },
    ],
    demo: { ok: true },
  },
];

/* Build the request URL for an endpoint from a values map. Path params like
   {id} are substituted; the rest become a query string, URL-encoded. */
export function buildUrl(ep, values) {
  const path = ep.path.replace("{id}", encodeURIComponent(values.id ?? "1"));
  const query = Object.entries(values).filter(([k, v]) => k !== "id" && k && v !== "");
  return query.length
    ? path + "?" + query.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&")
    : path;
}

export const prettyJson = (obj) => JSON.stringify(obj, null, 2);

/* Build a copy-pasteable curl command for an endpoint. GET endpoints get the
   query string; POST endpoints get a JSON body with Content-Type. */
export function buildCurl(ep, values, origin) {
  const base = origin || "";
  if (ep.method === "POST") {
    const body = JSON.stringify({
      name: values.name ?? "",
      email: values.email ?? "",
      msg: values.msg ?? "",
    });
    return `curl -s -X POST '${base}${ep.path}' -H 'Content-Type: application/json' -d '${body}'`;
  }
  return `curl -s '${base}${buildUrl(ep, values)}'`;
}
