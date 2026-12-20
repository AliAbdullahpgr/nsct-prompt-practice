import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ user: null as null | { id: string; name: string; email: string }, row: {} as Record<string, unknown> }));

vi.mock("./auth/server", () => ({
  auth: { getSession: async () => ({ data: state.user && { user: state.user } }) },
}));
vi.mock("./database", () => ({ sql: Object.assign(async () => [], { query: async () => [state.row] }) }));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw new Error(`redirect ${path}`);
  },
  notFound: () => {
    throw new Error("not found");
  },
}));

const { requireAdmin, requireStudent, requireViewer } = await import("./students");

const details = { userId: "u1", name: "Saved Name", institutionId: 1, institutionName: "BZU" };
const noDetails = { userId: null, name: null, institutionId: null, institutionName: null };
const fullAccess = { accessKind: "full", accessInstitutionId: null, accessInstitutionName: null };
const institutionAccess = { accessKind: "institution", accessInstitutionId: 2, accessInstitutionName: "NFC" };
const noAccess = { accessKind: null, accessInstitutionId: null, accessInstitutionName: null };

beforeEach(() => {
  state.user = { id: "u1", name: "Account Name", email: "a@example.com" };
});

describe("who has to save their details", () => {
  it.each([
    ["full", fullAccess],
    ["institution", institutionAccess],
  ])("lets a %s admin in without any", async (kind, access) => {
    state.row = { ...noDetails, ...access };
    const admin = await requireAdmin();
    expect(admin.access.kind).toBe(kind);
    expect(admin.name).toBe("Account Name");
    expect((await requireViewer()).student).toBeUndefined();
  });

  it("sends an admin without any from the practice pages to the admin pages", async () => {
    state.row = { ...noDetails, ...fullAccess };
    await expect(requireStudent()).rejects.toThrow("redirect /admin");
  });

  it("asks a student for them", async () => {
    state.row = { ...noDetails, ...noAccess };
    await expect(requireStudent()).rejects.toThrow("redirect /profile");
    await expect(requireAdmin()).rejects.toThrow("redirect /profile");
  });

  it("lets an admin with saved details practise too", async () => {
    state.row = { ...details, ...fullAccess };
    expect((await requireStudent()).student.institutionName).toBe("BZU");
  });
});

it("keeps students out of the admin pages", async () => {
  state.row = { ...details, ...noAccess };
  await expect(requireAdmin()).rejects.toThrow("not found");
});

it("sends signed-out visitors to the sign-in page", async () => {
  state.user = null;
  await expect(requireAdmin()).rejects.toThrow("redirect /");
});
