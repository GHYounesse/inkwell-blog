import { useLocation } from "react-router-dom";

/** Fallback page for tests: shows where the router ended up. */
export default function Elsewhere() {
  return (
    <>
      <p>elsewhere</p>
      <span data-testid="path">{useLocation().pathname}</span>
    </>
  );
}
