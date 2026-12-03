import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  save: vi.fn(),
  invalidate: vi.fn(),
  participant: { id: "11111111-1111-4111-8111-111111111111", username: "test.student" },
}));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/participant.functions", () => ({
  checkParticipant: vi.fn(), logoutParticipant: vi.fn(), saveParticipantReport: mocks.save,
}));
vi.mock("@tanstack/react-query", () => ({
  useQuery: () => ({ data: mocks.participant, isSuccess: true }),
  useQueryClient: () => ({ invalidateQueries: mocks.invalidate }),
}));
vi.mock("@/components/participant-activity", () => ({ ParticipantActivity: () => null }));
vi.mock("@/components/participant-login", () => ({ ParticipantLogin: () => null, UsernameReminder: () => null }));
vi.mock("@/lib/posthog", () => ({ captureEvent: vi.fn() }));

import { Route } from "@/routes/index";

const savedReport = {
  id: "22222222-2222-4222-8222-222222222222", userId: mocks.participant.id,
  building: "Building F", type: "Dryer", machine: "D2(R)",
  issue: "Clothes remained wet", customDescription: "", submittedAt: "2026-12-03T19:30:00.000Z",
};

function openForm() {
  const Page = Route.options.component;
  if (!Page) throw new Error("The reporting page must exist.");
  render(<Page />);
  fireEvent.click(screen.getByRole("button", { name: "Report a Problem" }));
}
function completeForm() {
  fireEvent.change(screen.getByRole("combobox", { name: /Building/ }), { target: { value: "Building F" } });
  fireEvent.click(screen.getByRole("button", { name: /Dryer/ }));
  fireEvent.change(screen.getByRole("combobox", { name: "03 Machine" }), { target: { value: "D2(R)" } });
  fireEvent.click(screen.getByRole("radio", { name: "Clothes remained wet" }));
}
function submitForm() {
  const form = screen.getByRole("button", { name: "Submit report" }).closest("form");
  if (!form) throw new Error("A submission form must exist.");
  return form;
}

describe("Report submission", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("scrollTo", vi.fn());
    mocks.save.mockResolvedValue(savedReport);
    mocks.invalidate.mockResolvedValue(undefined);
  });
  it("confirms a saved report without waiting for statistics", async () => {
    mocks.invalidate.mockImplementation(() => new Promise(() => {}));
    openForm(); completeForm(); fireEvent.submit(submitForm());
    await waitFor(() => expect(mocks.invalidate).toHaveBeenCalled());
    expect(mocks.save).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("heading", { name: "Report submitted" })).toBeDefined();
  });
  it("rejects an incomplete report without calling submission", () => {
    openForm(); fireEvent.submit(submitForm());
    expect(mocks.save).not.toHaveBeenCalled();
    expect(screen.getByText("Select a building.")).toBeDefined();
  });
  it("sends only one request for simultaneous submissions", async () => {
    let finish: (value: typeof savedReport) => void = () => {};
    mocks.save.mockImplementation(() => new Promise(resolve => { finish = resolve; }));
    openForm(); completeForm();
    const form = submitForm();
    fireEvent.submit(form); fireEvent.submit(form);
    expect(mocks.save).toHaveBeenCalledTimes(1);
    finish(savedReport);
    await screen.findByRole("heading", { name: "Report submitted" });
  });
  it("retains the request identifier when retrying an uncertain submission", async () => {
    mocks.save.mockRejectedValueOnce(new Error("Connection interrupted."));
    openForm(); completeForm(); fireEvent.submit(submitForm());
    await screen.findByText("Connection interrupted.");
    fireEvent.submit(submitForm());
    await screen.findByRole("heading", { name: "Report submitted" });
    expect(mocks.save).toHaveBeenCalledTimes(2);
    const first = mocks.save.mock.calls[0]?.[0];
    const retry = mocks.save.mock.calls[1]?.[0];
    expect(first?.data.requestId).toMatch(/^[a-f0-9-]{36}$/);
    expect(retry?.data.requestId).toBe(first?.data.requestId);
  });
});