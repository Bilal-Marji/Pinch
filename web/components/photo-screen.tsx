"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { suggestCorners } from "@/lib/suggest-corners";
import { cn } from "@/lib/utils";
import { PRIMARY_BUTTON, SECONDARY_BUTTON, Screen, TYPE } from "./screen";
import { CornerEditor, defaultCorners } from "./corner-editor";
import { clearCapturedPhoto, setCapturedPhoto, type Corners } from "./photo-store";

type Loaded = { file: File; url: string; width: number; height: number };


// Screen 2: Photo (DESIGN.md, Screens).
export function PhotoScreen() {
  const router = useRouter();
  const cameraRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<Loaded | null>(null);
  const [corners, setCorners] = useState<Corners | null>(null);
  const [error, setError] = useState<string | null>(null);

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
    setCapturedPhoto({ ...photo, corners });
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
            <Button className={PRIMARY_BUTTON} onClick={() => cameraRef.current?.click()}>
              Take photo
            </Button>
            <Button variant="link" className={SECONDARY_BUTTON} onClick={() => uploadRef.current?.click()}>
              Choose a photo instead
            </Button>
          </>
        }
      >
        {inputs}
        <div className="flex flex-col gap-3">
          <h1 className={TYPE.title}>Take a photo</h1>
          <p className={TYPE.body}>
            Put the reference square flat on the salted pavement. Stand over it
            and get the whole square in the frame.
          </p>
        </div>
        {error && (
          <p role="alert" className={cn(TYPE.body, "font-bold text-destructive")}>
            {error}
          </p>
        )}
      </Screen>
    );
  }

  return (
    <Screen
      dark
      step={{ n: 1, label: "Photo" }}
      actions={
        <>
          <Button className={PRIMARY_BUTTON} onClick={confirm}>
            Check this photo
          </Button>
          <Button variant="link" className={cn(SECONDARY_BUTTON, "text-white")} onClick={retake}>
            Retake
          </Button>
        </>
      }
    >
      {inputs}
      <div className="flex flex-col gap-1.5">
        <h1 className="text-xl leading-7 font-bold">Move each circle onto a corner of the square.</h1>
        <p className="text-base leading-[22px] text-white/75">
          Drag it, or tap a circle and then tap the corner.
        </p>
      </div>
      <CornerEditor
        src={photo.url}
        width={photo.width}
        height={photo.height}
        corners={corners}
        onChange={setCorners}
      />
    </Screen>
  );
}
