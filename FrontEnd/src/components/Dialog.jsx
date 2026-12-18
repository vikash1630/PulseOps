import { useEffect, useRef } from "react";

export default function Dialog({ children, ...props }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  function onCancel(event) {
    event.preventDefault();
    // Keep the existing close handler and its saving/disabled checks.
    ref.current.querySelector('button[aria-label^="Close"]')?.click();
  }

  return (
    <dialog ref={ref} {...props} onCancel={onCancel}>
      {children}
    </dialog>
  );
}
