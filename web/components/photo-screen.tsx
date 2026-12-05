"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { CornerEditor, defaultCorners } from "./corner-editor";
import { clearCapturedPhoto, setCapturedPhoto, type Corners } from "./photo-store";

type Loaded = { file: File; url: string; width: number; height: number };

const PRIMARY = "h-14 w-full text-base leading-[22px] font-bold";
const BOTTOM = "flex flex-col gap-3 px-5 pt-4 pb-[max(24px,env(safe-area-inset-bottom))]";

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
      <main className="flex flex-1 flex-col">
        {inputs}
        <div className="flex flex-1 flex-col gap-6 px-5 pt-6">
          <Link href="/" className="-ml-1 self-start p-1 text-base font-bold text-primary underline-offset-4 hover:underline">
            Back
          </Link>
          <div className="flex flex-col gap-3">
            <h1 className="text-[32px] leading-[38px] font-bold">Take a photo</h1>
            <p className="text-lg leading-[26px]">
              Put the reference square on the salted pavement. Stand over it and
              get the whole square in the frame.
            </p>
          </div>
          {error && (
            <p role="alert" className="text-lg leading-[26px] font-bold text-destructive">
              {error}
            </p>
          )}
        </div>
        <div className={BOTTOM}>
          <Button className={PRIMARY} onClick={() => cameraRef.current?.click()}>
            Take photo
          </Button>
          <Button variant="link" className="h-12 text-base font-bold" onClick={() => uploadRef.current?.click()}>
            Choose a photo instead
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col bg-foreground text-background">
      {inputs}
      <div className="flex flex-col gap-2 px-5 pt-6 pb-4">
        <h1 className="text-[22px] leading-7 font-bold">Mark the square</h1>
        <p className="text-lg leading-[26px]">
          Drag each circle onto a corner of the reference square.
        </p>
      </div>
      <div className="flex flex-1 items-start px-5">
        <CornerEditor
          src={photo.url}
          width={photo.width}
          height={photo.height}
          corners={corners}
          onChange={setCorners}
        />
      </div>
      <div className={BOTTOM}>
        <Button className={PRIMARY} onClick={confirm}>
          Check this photo
        </Button>
        <Button variant="link" className="h-12 text-base font-bold text-background" onClick={retake}>
          Retake
        </Button>
      </div>
    </main>
  );
}
