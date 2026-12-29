import type { ThemeMode } from '../App';
import { SummaryFigureSvg } from './SummaryFigureSvg';
import { LabPrototype3DViewer } from './LabPrototype3DViewer';

interface Tab4Props {
  theme: ThemeMode;
}

export function Tab4Architecture3D({ theme }: Tab4Props) {
  return (
    <div className="space-y-6">
      <SummaryFigureSvg theme={theme} />
      <LabPrototype3DViewer theme={theme} />
    </div>
  );
}
