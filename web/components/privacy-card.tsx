import { cn } from "@/lib/utils";
import { TYPE } from "./screen";

const POINTS = [
  "We measure your photo on your phone and store nothing.",
  "A small copy goes to Anthropic's Claude to check the photo is usable. Your phone redraws it first, which removes its location and other hidden details.",
  "Your location is only read when you tap Use my location. It goes to our server to find the storm drain and watershed, and we don't save it.",
  "No account, no ads, no tracking. We keep no database of photos, readings or locations.",
  "The only thing saved is your light or dark setting, and it stays on your phone.",
];

/** What happens to the user's photo and location, in plain words. */
export function PrivacyCard() {
  return (
    <section id="your-data" aria-label="Your photo and your data" className="surface flex flex-col gap-3 p-5">
      <h2 className="text-[22px] leading-7">Your photo and your data</h2>
      <ul className={cn(TYPE.body, "flex list-disc flex-col gap-2 pl-5")}>
        {POINTS.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
    </section>
  );
}
