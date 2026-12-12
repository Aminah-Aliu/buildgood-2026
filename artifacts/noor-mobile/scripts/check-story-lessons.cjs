const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

const dataPath = path.join(__dirname, '../data/nameLessons.ts');
const lessonSource = fs.readFileSync(dataPath, 'utf8');
const compiled = ts.transpileModule(lessonSource, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
  },
}).outputText;
const lessonModule = { exports: {} };
new Function('exports', 'require', 'module', compiled)(
  lessonModule.exports,
  () => ({}),
  lessonModule,
);

const lessons = lessonModule.exports.NAME_LESSONS;
assert.equal(lessons.length, 99, `Expected 99 Name lessons; found ${lessons.length}.`);

for (const lesson of lessons) {
  assert.ok(
    lesson.questions.length >= 10 && lesson.questions.length <= 15,
    `${lesson.id} has ${lesson.questions.length} questions; expected 10–15.`,
  );
  assert.equal(
    lesson.questions.at(-1)?.id,
    'recap',
    `${lesson.id} must end with the recap question.`,
  );
  assert.equal(
    lesson.questions.at(-1)?.kind,
    'recap',
    `${lesson.id}'s final question must have recap kind.`,
  );

  const reflections = lesson.questions.filter(
    (question) => question.kind === 'reflection',
  );
  assert.equal(reflections.length, 1, `${lesson.id} must have one reflection question.`);
  assert.equal(reflections[0].optional, true, `${lesson.id}'s reflection must be optional.`);
  for (const gradingField of ['correctIndex', 'correctIndices', 'acceptedAnswers', 'options']) {
    assert.equal(
      reflections[0][gradingField],
      undefined,
      `${lesson.id}'s reflection must not include grading field "${gradingField}".`,
    );
  }
}

const storyLessons = lessons.filter(
  (lesson) =>
    lesson.prophetStory ||
    lesson.storyVerseText ||
    lesson.storyVerseRef ||
    lesson.storySpeaker,
);

assert.ok(storyLessons.length > 0, 'Expected at least one story lesson.');

for (const lesson of storyLessons) {
  assert.ok(lesson.prophetStory?.trim(), `${lesson.id} is missing its story.`);
  assert.ok(lesson.storyVerseText?.trim(), `${lesson.id} is missing its stored verse text.`);
  assert.ok(lesson.storyVerseRef?.trim(), `${lesson.id} is missing its verse reference.`);
  assert.ok(lesson.storySpeaker?.name?.trim(), `${lesson.id} is missing its speaker answer.`);
  assert.ok(lesson.storySpeaker?.prompt?.trim(), `${lesson.id} is missing its speaker prompt.`);
  assert.ok(
    Array.isArray(lesson.storySpeaker?.options) && lesson.storySpeaker.options.length > 1,
    `${lesson.id} must provide speaker answer options.`,
  );
  assert.equal(
    lesson.storySpeaker.options.filter((option) => option === lesson.storySpeaker.name).length,
    1,
    `${lesson.id}'s speaker answer must appear exactly once in its options.`,
  );

  const speakerQuestions = lesson.questions.filter(
    (question) => question.kind === 'who-said-it',
  );
  assert.equal(speakerQuestions.length, 1, `${lesson.id} must have one speaker question.`);
  const speakerQuestion = speakerQuestions[0];
  assert.equal(speakerQuestion.prompt, lesson.storySpeaker.prompt);
  assert.deepEqual(speakerQuestion.options, lesson.storySpeaker.options);
  assert.equal(
    speakerQuestion.correctIndex,
    speakerQuestion.options.indexOf(lesson.storySpeaker.name),
    `${lesson.id}'s speaker question must mark the stored answer as correct.`,
  );
  assert.ok(
    speakerQuestion.correctIndex >= 0,
    `${lesson.id}'s speaker question must have a valid correct answer.`,
  );
  assert.equal(
    speakerQuestion.verseText,
    lesson.storyVerseText,
    `${lesson.id}'s speaker question must use its stored verse text.`,
  );
  assert.equal(
    speakerQuestion.verseReference,
    lesson.storyVerseRef,
    `${lesson.id}'s speaker question must use its stored verse reference.`,
  );

  for (const question of lesson.questions) {
    if (question.verseText) {
      assert.equal(
        question.verseReference,
        lesson.storyVerseRef,
        `${lesson.id}/${question.id} has verse text without its matching reference.`,
      );
    }
  }
}

const screenPath = path.join(__dirname, '../app/lesson/[id].tsx');
const screenSource = fs.readFileSync(screenPath, 'utf8');
const screen = ts.createSourceFile(
  screenPath,
  screenSource,
  ts.ScriptTarget.Latest,
  true,
  ts.ScriptKind.TSX,
);
const requiredCitationMarkers = [
  'lesson-verse-reference',
  'story-question-verse-reference',
  'completion-verse-reference',
];
const citationElements = new Map();

function visit(node) {
  if (ts.isJsxElement(node)) {
    const marker = node.openingElement.attributes.properties.find(
      (attribute) =>
        ts.isJsxAttribute(attribute) &&
        attribute.name.getText(screen) === 'testID' &&
        attribute.initializer &&
        ts.isStringLiteral(attribute.initializer) &&
        requiredCitationMarkers.includes(attribute.initializer.text),
    );
    if (marker && ts.isJsxAttribute(marker) && ts.isStringLiteral(marker.initializer)) {
      citationElements.set(marker.initializer.text, node.getText(screen));
    }
  }
  ts.forEachChild(node, visit);
}

visit(screen);

for (const marker of requiredCitationMarkers) {
  assert.ok(citationElements.has(marker), `Lesson screen is missing the ${marker} citation display.`);
}

for (const marker of ['lesson-verse-reference', 'completion-verse-reference']) {
  assert.ok(
    citationElements.get(marker).includes('lesson.storyVerseRef'),
    `${marker} must render the lesson's verse reference.`,
  );
}
assert.ok(
  citationElements.get('story-question-verse-reference').includes('currentQuestion.verseReference') &&
    citationElements.get('story-question-verse-reference').includes('lesson.storyVerseRef'),
  'Story question verse text must render its citation or the lesson reference.',
);

console.log(
  `Name lesson checks passed for ${lessons.length} lessons, including ${storyLessons.length} story lessons (question counts, final recaps, ungraded reflections, speaker answers, and verse citations).`,
);
