const test = require("node:test");
const assert = require("node:assert/strict");

test("new second-professional subjects publish complete chapter question banks", async () => {
  const { SECOND_PROFESSIONAL_SUBJECTS } = await import("../../data/mcq/secondProfessionalBanks.ts");
  const subjects = Object.values(SECOND_PROFESSIONAL_SUBJECTS);

  assert.deepEqual(subjects.map((subject) => subject.id).sort(), ["rasa-shastra", "roga-nidana"]);
  for (const subject of subjects) {
    assert.equal(subject.chapters.length, 3, `${subject.id} should publish three chapters`);
    assert.equal(subject.papers.length, 2);
    assert.match(subject.sourceUrl, /^https:\/\/(www\.)?ncismindia\.org\//);

    const slugs = new Set();
    for (const chapter of subject.chapters) {
      assert.equal(slugs.has(chapter.slug), false, `${subject.id} has duplicate chapter slug ${chapter.slug}`);
      slugs.add(chapter.slug);
      assert.equal(chapter.questions.length, 10, `${subject.id}/${chapter.slug} should contain ten questions`);

      for (const question of chapter.questions) {
        assert.equal(question.options.length, 4);
        assert.ok(question.correctAnswerIndex >= 0 && question.correctAnswerIndex < question.options.length);
        assert.ok(question.questionText.trim().length > 12);
        assert.ok(question.explanation.trim().length > 12);
        assert.ok(question.reference.trim());
        assert.equal(new URL(question.referenceUrl).protocol, "https:");
      }
    }
  }
});
