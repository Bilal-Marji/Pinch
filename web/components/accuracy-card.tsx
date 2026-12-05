import { SALTS } from "@/lib/calibration";
import { cn } from "@/lib/utils";
import { TYPE } from "./screen";

/** The tray test for each calibrated salt: what the scale said against what the app measured. */
export function AccuracyCard() {
  const tested = SALTS.filter((s) => s.calibrated && s.trayTest);
  if (tested.length === 0) return null;
  return (
    <section id="accuracy" aria-label="How accurate is it" className="surface flex flex-col gap-3 p-5">
      <h2 className="text-[22px] leading-7">How accurate is it?</h2>
      <p className={TYPE.body}>
        We weighed salt on a kitchen scale, spread it on the sheet and photographed it. Each amount below was
        measured by the app after calibrating it on the other photos only.
      </p>
      {tested.map((salt) => {
        const rows = salt.trayTest!.rows;
        const worst = Math.max(...rows.map((r) => Math.abs(r.measuredG - r.weighedG) / r.weighedG));
        return (
          <div key={salt.id} className="flex flex-col gap-2">
            <p className={cn(TYPE.caption, "text-muted-foreground")}>{salt.name}</p>
            <table className="w-full border-collapse text-left tabular-nums">
              <thead>
                <tr className={cn(TYPE.caption, "text-muted-foreground")}>
                  <th scope="col" className="py-1.5 font-normal">On the scale</th>
                  <th scope="col" className="py-1.5 font-normal">The app measured</th>
                  <th scope="col" className="py-1.5 text-right font-normal">Off by</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border border-y border-border">
                {rows.map((r) => {
                  const off = Math.round(((r.measuredG - r.weighedG) / r.weighedG) * 100);
                  return (
                    <tr key={r.weighedG} className={TYPE.label}>
                      <td className="py-2">{r.weighedG} g</td>
                      <td className="py-2">{r.measuredG.toFixed(1)} g</td>
                      <td className="py-2 text-right">{off > 0 ? "+" : ""}{off}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className={cn(TYPE.caption, "text-muted-foreground")}>
              Worst miss: {Math.round(worst * 100)}%. Four photos, one salt, one sheet of black paper, indoor light.
            </p>
          </div>
        );
      })}
    </section>
  );
}
