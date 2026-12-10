import type { Metadata } from "next";
import { OperatorView } from "./view";

export const metadata: Metadata = { title: "Panel operator" };

export default function OperatorPage() {
  return <OperatorView />;
}
