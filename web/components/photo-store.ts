// Holds the photo between screens. It lives in memory only: nothing is saved
// to the device or sent anywhere from here.

import { DEFAULT_SALT_ID } from "@/lib/calibration";

/** A point in the photo's own pixels, after the browser applies its rotation. */
export type Point = { x: number; y: number };

/** The reference square's corners, in this order: top left, top right, bottom right, bottom left. */
export type Corners = [Point, Point, Point, Point];

export type CapturedPhoto = {
  file: File;
  /** Object URL for showing the photo. Revoked when the photo is cleared. */
  url: string;
  /** Size of the photo in pixels, as displayed (rotation applied). */
  width: number;
  height: number;
  corners: Corners;
  /** The salt the user said they spread: an id from SALTS in lib/calibration.ts. */
  saltId: string;
};

let current: CapturedPhoto | null = null;
// The salt choice outlives a retake, so the user picks it once.
let saltChoice = DEFAULT_SALT_ID;

export function getSaltChoice() {
  return saltChoice;
}

export function setSaltChoice(id: string) {
  saltChoice = id;
}

export function setCapturedPhoto(photo: CapturedPhoto) {
  if (current && current.url !== photo.url) URL.revokeObjectURL(current.url);
  current = photo;
}

export function getCapturedPhoto(): CapturedPhoto | null {
  return current;
}

export function clearCapturedPhoto() {
  if (current) URL.revokeObjectURL(current.url);
  current = null;
}
