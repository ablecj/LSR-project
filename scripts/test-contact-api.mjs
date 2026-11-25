// scripts/test-contact-api.mjs
// Run locally while `npm run dev` is running:
//   node scripts/test-contact-api.mjs
// Optional: BASE_URL=http://localhost:3000 node scripts/test-contact-api.mjs

const BASE_URL = process.env.BASE_URL || "http://localhost:3000";
const ENDPOINT = `${BASE_URL}/api/contact`;

async function postJson(payload, headers = {}) {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...headers,
    },
    body: JSON.stringify(payload),
  });
  let body = {};
  try {
    body = await res.json();
  } catch {
    body = {};
  }
  return { status: res.status, body };
}

const testCases = [
  {
    name: "1. Home page English submission",
    payload: {
      formType: "home",
      locale: "en",
      websiteUrl: "",
      data: {
        name: "John Smith",
        email: "john.smith@example.com",
        service: "Malta Permanent Residence Programme",
        message: "I would like details on MPRP property requirements.",
      },
    },
    expectStatus: [200, 503],
  },
  {
    name: "2. Home page Malayalam submission",
    payload: {
      formType: "home",
      locale: "ml",
      websiteUrl: "",
      data: {
        name: "അർജുൻ നായർ",
        email: "arjun.nair@example.com",
        service: "മാൾട്ട പെർമനന്റ് റസിഡൻസ് പ്രോഗ്രാം (MPRP)",
        message: "മാൾട്ട പെർമനന്റ് റസിഡൻസ് പ്രോഗ്രാമിനെക്കുറിച്ച് കൂടുതൽ വിവരങ്ങൾ ആവശ്യമാണ്.",
      },
    },
    expectStatus: [200, 503],
  },
  {
    name: "3. Contact page English submission",
    payload: {
      formType: "contact",
      locale: "en",
      websiteUrl: "",
      data: {
        fullName: "Sarah Jenkins",
        email: "sarah.jenkins@example.com",
        phone: "+356 7900 1234",
        service: "digital-nomad-visa",
        subject: "Digital Nomad Residence Eligibility",
        message: "Please advise on income thresholds and lease requirements for Malta Digital Nomad Visa.",
        privacyConsent: true,
      },
    },
    expectStatus: [200, 503],
  },
  {
    name: "4. Contact page Malayalam submission",
    payload: {
      formType: "contact",
      locale: "ml",
      websiteUrl: "",
      data: {
        fullName: "മീര കൃഷ്ണൻ",
        email: "meera.k@example.com",
        phone: "+91 98470 12345",
        service: "startup-residence",
        subject: "സ്റ്റാർട്ടപ്പ് റസിഡൻസ് അപേക്ഷ",
        message: "മാൾട്ട സ്റ്റാർട്ടപ്പ് റസിഡൻസ് പ്രോഗ്രാമിനുള്ള യോഗ്യതയും രേഖകളും അറിയാൻ ആഗ്രഹിക്കുന്നു.",
        privacyConsent: true,
      },
    },
    expectStatus: [200, 503],
  },
  {
    name: "5. Service page submission (Malta Permanent Residence Programme)",
    payload: {
      formType: "service",
      locale: "en",
      websiteUrl: "",
      data: {
        fullName: "David Morales",
        email: "david.morales@example.com",
        phone: "+44 7700 900123",
        nationality: "British",
        serviceKey: "mprp",
        serviceSlug: "malta-permanent-residence",
        serviceName: "Malta Permanent Residence Programme",
        subject: "MPRP Family Application",
        message: "Looking to apply with spouse and two dependents in Q2.",
        privacyConsent: true,
      },
    },
    expectStatus: [200, 503],
  },
  {
    name: "6. Invalid email handling (expect 400 VALIDATION_ERROR)",
    payload: {
      formType: "home",
      locale: "en",
      websiteUrl: "",
      data: {
        name: "Invalid Email User",
        email: "not-an-email",
        message: "Testing invalid email rejection.",
      },
    },
    expectStatus: [400],
    expectCode: "VALIDATION_ERROR",
  },
  {
    name: "7. Empty required fields (expect 400 VALIDATION_ERROR)",
    payload: {
      formType: "contact",
      locale: "en",
      websiteUrl: "",
      data: {
        fullName: "",
        email: "",
        subject: "",
        message: "",
        privacyConsent: false,
      },
    },
    expectStatus: [400],
    expectCode: "VALIDATION_ERROR",
  },
  {
    name: "8. Honeypot spam protection (expect 400 VALIDATION_ERROR)",
    payload: {
      formType: "home",
      locale: "en",
      websiteUrl: "https://spam-bot.example.com",
      data: {
        name: "Spam Bot",
        email: "bot@example.com",
        message: "Buy cheap links now!",
      },
    },
    expectStatus: [400],
    expectCode: "VALIDATION_ERROR",
  },
  {
    name: "9. Forbidden cross-origin check (expect 403 FORBIDDEN_ORIGIN)",
    payload: {
      formType: "home",
      locale: "en",
      websiteUrl: "",
      data: {
        name: "Cross Origin Test",
        email: "user@example.com",
        message: "Testing origin protection.",
      },
    },
    headers: { Origin: "https://evil-site.example.com" },
    expectStatus: [403],
    expectCode: "FORBIDDEN_ORIGIN",
  },
];

async function run() {
  console.log(`Testing POST ${ENDPOINT}\n`);
  let passed = 0;

  for (const tc of testCases) {
    const ipHeader = { "x-forwarded-for": `198.51.100.${passed + 10}` };
    const { status, body } = await postJson(tc.payload, {
      ...ipHeader,
      ...(tc.headers || {}),
    });

    const statusOk = tc.expectStatus.includes(status);
    const codeOk = !tc.expectCode || body.code === tc.expectCode;
    const ok = statusOk && codeOk;

    console.log(
      `${ok ? "PASS" : "FAIL"} | ${tc.name} -> HTTP ${status} ${JSON.stringify(body)}`
    );
    if (ok) passed++;
  }

  console.log(`\nCompleted: ${passed}/${testCases.length} passed.`);
  if (passed !== testCases.length) {
    process.exitCode = 1;
  }
}

run().catch((err) => {
  console.error("Test runner failed:", err.message);
  process.exitCode = 1;
});
