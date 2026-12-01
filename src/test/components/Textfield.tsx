import { Rules } from "@/types";
import useInputRules from "@/useInputRules";
import { Dispatch } from "react";

type Props = {
  label: string;
  value: string;
  setValue: Dispatch<string>;
  rules: Rules;
};

export default function Textfield({ label, value, setValue, rules }: Props) {
  const { ref, helperText, error } = useInputRules({ rules });

  return (
    <div data-testid={label.toLowerCase()} data-error={error}>
      <h6>{label}</h6>
      <input
        ref={ref}
        value={value}
        onChange={(e) => setValue(e.currentTarget.value)}
      />
      <p>{helperText}</p>
    </div>
  );
}
