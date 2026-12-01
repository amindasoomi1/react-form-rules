import { Rules } from "@/types";
import { useCallback, useEffect, useRef, useState } from "react";
import { useFormRulesContext } from "./Context";
import randomID from "./randomID";
import runValidation from "./runValidation";

type Config = {
  rules: Rules;
};

type El = HTMLInputElement | HTMLTextAreaElement;

export default function useInputRules({ rules }: Config) {
  const nodeRef = useRef<El | null>(null);
  const obRef = useRef<MutationObserver | null>(null);
  const lastValid = useRef<boolean | null>(null);

  const { setFormControl, removeFormControl } = useFormRulesContext();
  const [error, setError] = useState(false);
  const [helperText, setHelperText] = useState<string | null>(null);

  const latest = useRef({ rules, setFormControl, removeFormControl });
  latest.current = { rules, setFormControl, removeFormControl };

  const hasError = !!rules.length && error && helperText !== null;

  const handleValidate = useCallback((node: El) => {
    const { rules, setFormControl } = latest.current;
    const text = runValidation(node.value, rules);
    const valid = text === null;

    setHelperText(text);
    if (lastValid.current !== valid) {
      lastValid.current = valid;
      setFormControl?.(node.id, valid, () => setError(!valid));
    }
  }, []);

  const unregister = useCallback(() => {
    const node = nodeRef.current;
    if (!node) return;
    obRef.current?.disconnect();
    obRef.current = null;
    latest.current.removeFormControl?.(node.id);
    lastValid.current = null;
    nodeRef.current = null;
  }, []);

  const register = useCallback(
    (node: El) => {
      nodeRef.current = node;
      node.id ||= randomID();
      handleValidate(node);

      const ob = new MutationObserver(() => handleValidate(node));
      ob.observe(node, {
        attributes: true,
        childList: true,
        subtree: true,
        attributeFilter: ["value"],
      });
      obRef.current = ob;
    },
    [handleValidate],
  );

  const inputRef = useCallback(
    (node: El | null) => {
      if (node) register(node);
      else unregister();
      return unregister;
    },
    [register, unregister],
  );

  useEffect(() => {
    if (nodeRef.current) handleValidate(nodeRef.current);
  }, [rules, handleValidate]);

  return { ref: inputRef, error: hasError, helperText };
}
