import Form from "@/Form";
import randomID from "@/randomID";
import useInputRules from "@/useInputRules";
import WithInputRules from "@/WithInputRules";
import { render, renderHook } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import Login from "./components/Login";
import rules from "./constants/rules";

describe("Form", () => {
  it("should render the form inside the document", () => {
    const screen = render(<Form />);
    const form = screen.getByRole("form");
    expect(form).toBeInTheDocument();
  });
});
describe("useInputRules", () => {
  it("should throw an error when useInputRules is used outside of a form", () => {
    expect(() => renderHook(() => useInputRules({ rules: [] }))).toThrow(
      "useFormRulesContext must be used within a FormRulesContext",
    );
  });
  it("should handle a null ref correctly", () => {
    const screen = render(
      <Form>
        <WithInputRules>
          {({ ref, error }) => (
            <div
              ref={() => ref(null)}
              data-error={error}
              data-testid="element"
            ></div>
          )}
        </WithInputRules>
      </Form>,
    );
    const element = screen.getByTestId("element");
    const error = element.getAttribute("data-error");
    expect(error).toEqual("false");
  });
});
describe("WithInputRules", () => {
  it("should throw an error when WithInputRules is used outside of a form", () => {
    expect(() => render(<WithInputRules />)).toThrow(
      "useFormRulesContext must be used within a FormRulesContext",
    );
  });
});
describe("randomID", () => {
  it("should generate a unique random ID", () => {});
  const id1 = randomID();
  const id2 = randomID();
  expect(id1).toEqual(id1);
  expect(id2).toEqual(id2);
  expect(id1).not.toEqual(id2);
});
describe("react-form-rules", () => {
  it("should work correctly with all form components", async () => {
    let submitted = false;
    const submit = () => {
      submitted = true;
    };
    const screen = render(<Login onSubmit={submit} />);
    const emailBox = screen.getByTestId("email");
    const emailInput = emailBox.querySelector("input")!;
    const emailHelperText = emailBox.querySelector("p")!;
    const codeBox = screen.getByTestId("code");
    const codeInput = codeBox.querySelector("input")!;
    const codeHelperText = codeBox.querySelector("p")!;
    const button = screen.getByRole("button");

    await userEvent.click(button);

    expect(submitted).toEqual(false);
    expect(emailBox.getAttribute("data-error")).toEqual("true");
    expect(codeBox.getAttribute("data-error")).toEqual("true");
    expect(emailHelperText.textContent).toEqual("Field is required");
    expect(codeHelperText.textContent).toEqual("Field is required");

    await userEvent.type(emailInput, "john.doe");
    await userEvent.type(codeInput, "123");

    expect(emailHelperText.textContent).toEqual("Email is not valid");
    expect(codeHelperText.textContent).toEqual(
      "Please enter a valid 6-digit code",
    );

    await userEvent.type(emailInput, "@gmail.com");
    await userEvent.type(codeInput, "456");
    await userEvent.click(button);

    expect(submitted).toEqual(true);
    expect(emailBox.getAttribute("data-error")).toEqual("false");
    expect(codeBox.getAttribute("data-error")).toEqual("false");
    expect(emailHelperText.textContent).toEqual("");
    expect(codeHelperText.textContent).toEqual("");
  });
  it("should revalidate when rules change", async () => {
    const TestComponent = () => {
      const [isEmail, setIsEmail] = useState(false);
      const { ref, error, helperText } = useInputRules({
        rules: isEmail ? rules.email : rules.required,
      });

      return (
        <>
          <input ref={ref} defaultValue="test" />
          <span data-testid="error">{String(error)}</span>
          <span data-testid="helper">{helperText}</span>
          <button
            data-testid="change-rules"
            type="button"
            onClick={() => setIsEmail(true)}
          >
            Change rules
          </button>
        </>
      );
    };

    const screen = render(
      <Form>
        <TestComponent />
        <button data-testid="submit" type="submit">
          Submit
        </button>
      </Form>,
    );

    await userEvent.click(screen.getByTestId("submit"));

    expect(screen.getByTestId("error").textContent).toBe("false");

    await userEvent.click(screen.getByTestId("change-rules"));
    await userEvent.click(screen.getByTestId("submit"));

    expect(screen.getByTestId("error").textContent).toBe("true");
    expect(screen.getByTestId("helper").textContent).toBe("Email is not valid");
  });
});
