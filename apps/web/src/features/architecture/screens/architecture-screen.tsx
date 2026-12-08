import { AppsSection } from "../components/apps-section";
import { ArchitectureHero } from "../components/architecture-hero";
import { DecisionsSection } from "../components/decisions-section";
import { MemoFlowSection } from "../components/memo-flow-section";
import { StackSection } from "../components/stack-section";
import { SystemDiagram } from "../components/system-diagram";

export function ArchitectureScreen() {
  return (
    <>
      <ArchitectureHero />
      <SystemDiagram />
      <AppsSection />
      <MemoFlowSection />
      <StackSection />
      <DecisionsSection />
    </>
  );
}
