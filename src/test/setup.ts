import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, vi } from "vitest";

Object.defineProperty(Element.prototype, "scrollIntoView", {
  configurable: true,
  value: vi.fn(),
});
Object.defineProperty(Element.prototype, "select", {
  configurable: true,
  value: vi.fn(),
});

export const events = userEvent.setup();

// beforeAll(() => {
//   // eslint-disable-next-line
//   // @ts-expect-error
//   globalThis.IS_REACT_ACT_ENVIRONMENT = true;
// });

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});
