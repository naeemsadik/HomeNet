import { addToBuildSnapshot, buildSnapshotJson } from "@/lib/buildTimeApi";

describe("addToBuildSnapshot", () => {
  it.each([["guides first", ["apiGuides", "areas"]], ["areas first", ["areas", "apiGuides"]]])("keeps both parts of /guides, %s", (name, order) => {
    const path = `/guides ${name}`;
    for (const part of order) addToBuildSnapshot(path, { [part]: [`${part} </script>`] });
    const json = buildSnapshotJson(path)!;
    expect(JSON.parse(json)).toEqual({ apiGuides: ["apiGuides </script>"], areas: ["areas </script>"] });
    // Still safe inside a <script> after a part was added.
    expect(json).not.toContain("<");
  });
});
