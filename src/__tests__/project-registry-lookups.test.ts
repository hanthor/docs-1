import path from "path";
import { afterEach, describe, expect, it } from "vitest";
import {
  getBasePath,
  getContentPath,
  getProjectNavStructure,
} from "../app/docs/page-map";
import {
  PROJECTS,
  PROJECT_IDS,
  getProjectFromPath,
  getProjectFromSegment,
  type ProjectConfig,
  type ProjectId,
} from "../config/versions";

/**
 * The docs routes derive every project lookup from PROJECTS (#995). Before,
 * each lookup repeated the project list by hand and fell back to Hive, so a
 * project missing from one of them silently served Hive's content or sidebar
 * under its own URL.
 */
describe("project lookups derive from PROJECTS", () => {
  it("PROJECT_IDS lists every registered project", () => {
    expect([...PROJECT_IDS].sort()).toEqual(Object.keys(PROJECTS).sort());
  });

  it.each(PROJECT_IDS)("resolves %s in every lookup", id => {
    const project = PROJECTS[id];
    expect(getProjectFromSegment(project.basePath)?.id).toBe(id);
    expect(getProjectFromPath(`/docs/${project.basePath}`).id).toBe(id);
    expect(getProjectFromPath(`/docs/${project.basePath}/a/b`).id).toBe(id);
    expect(getContentPath(id)).toBe(
      path.join(process.cwd(), project.contentPath)
    );
    expect(getBasePath(id)).toBe(`docs/${project.basePath}`);
    const nav = getProjectNavStructure(id);
    expect(Array.isArray(nav)).toBe(true);
    expect(nav.length).toBeGreaterThan(0);
  });

  it("gives each project its own nav structure", () => {
    const navs = PROJECT_IDS.map(id => getProjectNavStructure(id));
    expect(new Set(navs).size).toBe(PROJECT_IDS.length);
  });

  it("does not resolve a segment no project owns", () => {
    expect(getProjectFromSegment("community")).toBeUndefined();
    expect(getProjectFromSegment(undefined)).toBeUndefined();
    expect(getProjectFromPath("/docs/community/meetings").id).toBe("hive");
    // A project name as a prefix of a longer segment is not that project.
    expect(getProjectFromPath("/docs/hotshotx").id).toBe("hive");
  });

  describe("a newly registered project", () => {
    const registry = PROJECTS as Record<string, ProjectConfig>;
    const id = "newproj" as ProjectId;

    afterEach(() => {
      delete registry[id];
    });

    it("resolves in the path, slug, content and base lookups", () => {
      registry[id] = {
        id,
        name: "New project",
        basePath: "newproj",
        currentVersion: "main",
        contentPath: "docs/content/newproj",
        versions: {},
      };
      expect(getProjectFromSegment("newproj")?.id).toBe(id);
      expect(getProjectFromPath("/docs/newproj/intro").id).toBe(id);
      expect(getContentPath(id)).toBe(
        path.join(process.cwd(), "docs/content/newproj")
      );
      expect(getBasePath(id)).toBe("docs/newproj");
    });
  });
});
