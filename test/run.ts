import assert from "node:assert/strict";
import test from "node:test";
import { address, digest, fnv1a64, neighborInDirection, viridisCss, type ViewCell } from "../src/index";

test("FNV-1a 64 matches the published vectors", () => {
  assert.equal(fnv1a64(""), "cbf29ce484222325");
  assert.equal(fnv1a64("a"), "af63dc4c8601ec8c");
  assert.equal(fnv1a64("foobar"), "85944171f73967e8");
});

test("a digest depends on the cells and not on their order", () => {
  const a = { addr: "A1", dials: [1, 2], neighbors: ["B1"] }, b = { addr: "B1", dials: [3], neighbors: ["A1"] };
  assert.equal(digest([a, b]), digest([b, a]));
  assert.equal(digest([a, b]), fnv1a64("A1:1,2:B1|B1:3:A1"));
  assert.notEqual(digest([a, b]), digest([{ ...a, dials: [1, 3] }, b]));
});

test("addresses run past Z", () => {
  assert.deepEqual([[0, 0], [25, 1], [26, 0], [701, 0], [702, 0]].map(([c, r]) => address(c, r)), ["A1", "Z2", "AA1", "ZZ1", "AAA1"]);
});

test("arrow keys reach the nearest cell, across gaps", () => {
  const cell = (col: number, row: number): ViewCell => ({ addr: address(col, row), col, row, dials: [], neighbors: [] });
  const cells = [cell(0, 0), cell(3, 0), cell(1, 2), cell(5, 2)];
  const go = (from: ViewCell | undefined, dx: number, dy: number) => neighborInDirection(cells, from, dx, dy)?.addr;
  assert.equal(go(undefined, 1, 0), "A1");
  assert.equal(go(cells[0], 1, 0), "D1");
  assert.equal(go(cells[1], 0, 1), "B3");
  assert.equal(go(cells[0], -1, 0), undefined);
});

test("viridis clamps", () => {
  assert.equal(viridisCss(-1), viridisCss(0));
  assert.equal(viridisCss(2), "rgb(180, 222, 44)");
});
