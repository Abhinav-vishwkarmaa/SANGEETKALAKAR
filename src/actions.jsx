import { createContext, useContext, useMemo, useState } from "react";

const ActionContext = createContext(null);

export function ActionProvider({ children }) {
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState("");

  const api = useMemo(() => ({
    notice,
    dialog,
    close() {
      setDialog(null);
    },
    dismiss() {
      setNotice("");
    },
    confirm(options) {
      setDialog({ kind: "confirm", ...options });
    },
    form(options) {
      setDialog({ kind: "form", values: {}, ...options });
    },
    view(options) {
      setDialog({ kind: "view", ...options });
    },
    finish(message) {
      setDialog(null);
      setNotice(message || "Confirmed. This preview treats the action as done. Nothing was submitted.");
    },
  }), [dialog, notice]);

  return <ActionContext.Provider value={api}>{children}</ActionContext.Provider>;
}

export function useActions() {
  return useContext(ActionContext);
}
