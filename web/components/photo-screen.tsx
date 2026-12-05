"use client";

import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Camera, Check, Crosshair, ScanSearch, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { suggestCorners } from "@/lib/suggest-corners";
import { cn } from "@/lib/utils";
import { PRIMARY_BUTTON, SECONDARY_BUTTON, Screen, TYPE } from "./screen";
import { CornerEditor, defaultCorners } from "./corner-editor";
import { clearCapturedPhoto, getSaltChoice, setCapturedPhoto, setSaltChoice, type Corners } from "./photo-store";
import { PhotoGuide } from "./photo-guide";
import { SaltPicker } from "./salt-picker";
import { loadSmall, quickCheck, type QuickCheck, type SmallImage } from "./salt-check";

const TIPS = [
  { icon: Crosshair, text: "Take a photo of the salted pavement." },
  { icon: Camera, text: "Hold the phone above it so it fills most of the screen." },
  { icon: Sun, text: "Works on bare, dry, dark pavement." },
];

// Scanner status chip (on top of the photo).
const CHIP = {
  idle: { icon: ScanSearch, tone: "text-foreground", title: "Looking for salt…", hint: "Drag or tap the circles onto the corners" },
  salt: { icon: Check, tone: "text-link", title: "Salt in the square", hint: "Line the circles up with the corners" },
  no_salt: { icon: ScanSearch, tone: "text-amber-text", title: "No salt in the square yet", hint: "Aim the square at the salt" },
  misaligned: { icon: Crosshair, tone: "text-foreground", title: "Put each circle on a corner", hint: "Drag them, or tap one then tap the corner" },
} as const;

type Loaded = { file: File; url: string; width: number; height: number };


// Screen 2: Photo (DESIGN.md, Screens).
export function PhotoScreen() {
  const router = useRouter();
  const cameraRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<Loaded | null>(null);
  const [corners, setCorners] = useState<Corners | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [small, setSmall] = useState<SmallImage | null>(null);
  const [check, setCheck] = useState<QuickCheck | "idle">("idle");
  const [saltId, setSaltId] = useState(getSaltChoice);

  function chooseSalt(id: string) {
    setSaltId(id);
    setSaltChoice(id);
  }

  // Next.js keeps this screen's state when it's hidden (cacheComponents). Once a photo has
  // gone to the Result screen, start fresh next time: Retake and Check again open a new photo.
  const handedOver = useRef(false);
  useLayoutEffect(() => {
    return () => {
      if (!handedOver.current) return;
      handedOver.current = false;
      setPhoto(null);
      setCorners(null);
      setSmall(null);
      setCheck("idle");
      setError(null);
    };
  }, []);

  // Draw a small copy of the photo once, for the live salt check.
  useEffect(() => {
    if (!photo) return;
    let off = false;
    loadSmall(photo.url, photo.width, photo.height).then((img) => !off && setSmall(img)).catch(() => {});
    return () => {
      off = true;
    };
  }, [photo]);

  // Re-check shortly after the corners stop moving.
  useEffect(() => {
    if (!small || !corners) return;
    const t = setTimeout(() => setCheck(quickCheck(small, corners)), 120);
    return () => clearTimeout(t);
  }, [small, corners]);

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // lets the same photo be picked again after a retake
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("That file isn't a photo. Try again.");
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      // naturalWidth/Height include the photo's rotation, matching what is shown.
      const loaded = { file, url, width: img.naturalWidth, height: img.naturalHeight };
      setError(null);
      setSmall(null);
      setCheck("idle");
      setPhoto(loaded);
      setCorners(defaultCorners(loaded.width, loaded.height));
      // Place the corners on the dark sheet for the user. They can still drag each one.
      suggestCorners(url)
        .then((found) => found && setCorners(found))
        .catch(() => {});
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setError("We couldn't open that photo. Try another one.");
    };
    img.src = url;
  }

  function retake() {
    if (photo) URL.revokeObjectURL(photo.url);
    clearCapturedPhoto();
    setPhoto(null);
    setCorners(null);
    cameraRef.current?.click();
  }

  function confirm() {
    if (!photo || !corners) return;
    setCapturedPhoto({ ...photo, corners, saltId });
    handedOver.current = true;
    router.push("/result");
  }

  const inputs = (
    <>
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={onFile}
      />
      <input ref={uploadRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
    </>
  );

  if (!photo || !corners) {
    return (
      <Screen
        back="/"
        step={{ n: 1, label: "Photo" }}
        actions={
          <>
            {!saltId && (
              <p className={cn(TYPE.caption, "px-2 pt-1 text-center text-muted-foreground")}>
                Pick which salt you spread first.
              </p>
            )}
            <Button className={PRIMARY_BUTTON} disabled={!saltId} onClick={() => cameraRef.current?.click()}>
              Take photo
            </Button>
            <Button
              variant="link"
              className={SECONDARY_BUTTON}
              disabled={!saltId}
              onClick={() => uploadRef.current?.click()}
            >
              Choose a photo instead
            </Button>
          </>
        }
      >
        {inputs}
        <h1 className={TYPE.title}>Take a photo</h1>
        <SaltPicker value={saltId} onChange={chooseSalt} />
        <section aria-label="How to take the photo" className="surface flex flex-col gap-3 p-3 pb-4">
          <PhotoGuide />
          <ul className="flex flex-col gap-2.5 px-1.5">
            {TIPS.map(({ icon: Icon, text }) => (
              <li key={text} className={cn(TYPE.body, "flex items-start gap-3")}>
                <Icon className="mt-[3px] size-5 shrink-0 text-link" aria-hidden />
                {text}
              </li>
            ))}
          </ul>
        </section>
        {error && (
          <p role="alert" className={cn(TYPE.body, "text-destructive")}>
            {error}
          </p>
        )}
      </Screen>
    );
  }

  const chip = CHIP[check];
  return (
    <Screen
      back="/"
      step={{ n: 1, label: "Photo" }}
      actions={
        <>
          <Button className={PRIMARY_BUTTON} onClick={confirm}>
            Check this photo
          </Button>
          <Button variant="link" className={SECONDARY_BUTTON} onClick={retake}>
            Retake
          </Button>
        </>
      }
    >
      {inputs}
      <h1 className="sr-only">Mark the square: move each circle onto a corner of the square</h1>
      {/* Viewfinder: runs from the top bar down to the buttons, photo in the middle. */}
      <div className="surface -mx-1 flex flex-1 flex-col gap-3 rounded-[22px]! px-5 pt-3 pb-5">
        <div
          role="status"
          aria-live="polite"
          className="glass flex items-center gap-2.5 self-center rounded-[14px] px-3.5 py-2"
        >
          <chip.icon className={cn("size-[18px] shrink-0", chip.tone)} aria-hidden />
          <span className="flex flex-col">
            <span className="text-[15px] leading-5">{chip.title}</span>
            <span className="text-[13px] leading-[18px] text-muted-foreground">{chip.hint}</span>
          </span>
        </div>
        {/* The photo is sized to the space left here, not a guess at the chrome around it. */}
        <div className="relative min-h-[280px] flex-1">
          <CornerEditor
            src={photo.url}
            width={photo.width}
            height={photo.height}
            corners={corners}
            onChange={setCorners}
          />
        </div>
      </div>
    </Screen>
  );
}
