const test = require("node:test");
const assert = require("node:assert/strict");

test("Ask Atreya answers the pilot topics in English and Hindi with approved links", async () => {
  const { answerFromLibrary, readGuideQuestion } = await import("../../lib/ask-atreya/guide.ts");
  const cases = [
    ["Who was Punarvasu Atreya?", "en", "punarvasu-atreya"],
    ["What are the three doshas?", "en", "doshas"],
    ["Vāta, Pitta and Kapha", "en", "doshas"],
    ["त्रिदोष क्या है?", "hi", "doshas"],
    ["What is Dincharya?", "en", "dinacharya"],
    ["दिनचर्या क्या है?", "hi", "dinacharya"],
    ["Explain Rasa Panchaka for a five-mark answer", "en", "rasapanchaka"],
    ["रसपञ्चक के अंग क्या हैं?", "hi", "rasapanchaka"],
    ["Explain the six tastes", "en", "shadrasa"],
    ["षड्रस समझाइए", "hi", "shadrasa"],
    ["What is the difference between veerya and vipaak?", "en", "virya-vipaka-prabhava"],
    ["वीर्य और विपाक का अंतर", "hi", "virya-vipaka-prabhava"],
    ["What is Kashaya Kalpana?", "en", "kashaya-kalpana"],
    ["पंचविध कषाय कल्पना क्या है?", "hi", "kashaya-kalpana"],
    ["What is Nidan Panchak?", "en", "nidana-panchaka"],
    ["निदान पंचक के अंग क्या हैं?", "hi", "nidana-panchaka"],
    ["What is Trividha Rogi Pariksha?", "en", "trividha-pariksha"],
    ["त्रिविध रोगी परीक्षा क्या है?", "hi", "trividha-pariksha"],
  ];
  for (const [question, language, topic] of cases) {
    const reply = answerFromLibrary(readGuideQuestion({ question, mode: "student", language }));
    assert.equal(reply.kind, "answer", question);
    assert.equal(reply.sections[0].topic, topic, question);
    assert.ok(reply.sections[0].sources.length > 0, question);
    assert.ok(reply.sections[0].sources.every(({ href }) => /^\/(?!\/)|^https:\/\//.test(href)), question);
  }
});

test("clinical and unsupported requests do not return study claims or use arbitrary chapter URLs", async () => {
  const { answerFromLibrary, getStudyTopicForPath, readGuideQuestion } = await import("../../lib/ask-atreya/guide.ts");
  const ask = (question, extra = {}) => answerFromLibrary(readGuideQuestion({ question, mode: "explorer", language: "en", ...extra }));

  assert.equal(ask("Can I take an Ayurvedic herb for my diabetes?").kind, "medical");
  assert.equal(ask("Tell me what dose of Vata medicine I can take.").kind, "medical");
  assert.equal(ask("Can I balance my dosha if I have chest pain?").kind, "urgent");
  assert.equal(ask("ये मेरी दवा है, कितनी खुराक लूँ?", { language: "hi" }).kind, "medical");
  assert.equal(ask("What's the price of gold?", { previousTopic: "doshas" }).kind, "outside-library");
  assert.equal(ask("Explain that in simple words", { previousTopic: "doshas" }).sections[0].topic, "doshas");
  assert.equal(ask("Compare dinacharya and rasapanchaka").sections.length, 2);

  assert.equal(getStudyTopicForPath("/short-notes/dravyaguna/rasapanchaka").id, "rasapanchaka");
  assert.equal(getStudyTopicForPath("//example.test/"), undefined);
  assert.equal(readGuideQuestion({ question: "R".repeat(401), mode: "student", language: "en" }), null);
});
