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
const storyLessons = lessons.filter(
  (lesson) => lesson.prophetStory || lesson.storyVerseText || lesson.storyVerseRef,
);

assert.ok(storyLessons.length > 0, 'Expected at least one story lesson.');

for (const lesson of storyLessons) {
  if (lesson.storyVerseText) {
    assert.ok(
      lesson.storyVerseRef?.trim(),
      `${lesson.id} has verse text but no verse reference.`,
    );
  }

  assert.ok(
    lesson.questions.length >= 10 && lesson.questions.length <= 15,
    `${lesson.id} has ${lesson.questions.length} questions; expected 10–15.`,
  );
  assert.equal(
    lesson.questions.at(-1)?.id,
    'recap',
    `${lesson.id} must end with the recap question.`,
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
  `Story lesson checks passed for ${storyLessons.length} lessons (citations, 10–15 questions, recap last, and screen display markers).`,
);
