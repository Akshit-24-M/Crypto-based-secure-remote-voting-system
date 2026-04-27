// app/page.tsx — Landing page
import { Hero } from '@/components/landing/hero';
import { FeatureGrid } from '@/components/landing/feature-grid';
import { FlowDiagram } from '@/components/landing/flow-diagram';

export default function Home() {
  return (
    <div className="flex flex-col">
      <Hero />
      <FlowDiagram />
      <FeatureGrid />
    </div>
  );
}
