import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const expected = {algebra:11, calculus:7, probability:6, statistics:5, information:3, optimization:5, numerics:3, rl:5};
const html = readFileSync(new URL("index.html", import.meta.url), "utf8");
const scripts = [...html.matchAll(/<script src="(.+?)\.js"/g)].map(m => m[1]);
assert.deepEqual(scripts, [...Object.keys(expected), "app"]);

globalThis.courses = [];
for (const [id, count] of Object.entries(expected)) {
  await import("./" + id + ".js");
  const course = courses.at(-1);
  assert.equal(course.id, id);
  assert.equal(course.weeks.length, count);
  for (const [title, goal, lessons] of course.weeks) {
    assert.ok(title && goal);
    assert.equal(lessons.length, 6, title);
    for (const [name, task, answer, links] of lessons) {
      assert.ok(name && task && answer && typeof links === "string", title);
      for (const key of links.split(/\s+/).filter(Boolean)) {
        const [label, url] = course.sources[key] || [];
        assert.ok(label && new URL(url).protocol === "https:", name + " / " + key);
      }
    }
  }
}
console.log("All eight schedules and their source references passed.");
