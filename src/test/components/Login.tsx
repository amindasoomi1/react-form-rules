import Form from "@/Form";
import { useState } from "react";
import rules from "../constants/rules";
import Textfield from "./Textfield";

type Props = {
  onSubmit?: VoidFunction;
  selectOnError?: boolean;
  scrollOnError?: boolean;
};

export default function Login({
  scrollOnError,
  selectOnError,
  onSubmit,
}: Props) {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  return (
    <Form
      scrollOnError={scrollOnError}
      selectOnError={selectOnError}
      onSubmit={onSubmit}
    >
      <Textfield
        label="email"
        value={email}
        setValue={setEmail}
        rules={rules.email}
      />
      <Textfield
        label="code"
        value={code}
        setValue={setCode}
        rules={rules.verifyCode}
      />
      <button type="submit">Click</button>
    </Form>
  );
}
