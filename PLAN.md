# Cover Cam: build plan

## Goal

A website where you open a link, pick album covers and pose inside them with your webcam. Inspired by live album cover visuals made in TouchDesigner.

## Stack

- Next.js (App Router), TypeScript
- Canvas 2D for drawing
- iTunes Search API for covers
- MediaPipe Hand Landmarker (`@mediapipe/tasks-vision`) for gestures
- Vercel for hosting, no database

## Rules for Codex

- Do one step at a time, then stop so I can test it.
- Run `npm run build` before saying a step is done.
- Camera frames stay on the device. Never upload them.
- Keep the existing features in `app/page.tsx` working.

## Steps

1. **Clean up.** Split `app/page.tsx` into a camera hook, a canvas renderer, album search and controls. No behaviour changes.
2. **Design.** Full-screen camera, covers in a bottom tray, a large shutter button. Let the album art supply the colour.
3. **Mobile.** Portrait canvas, front camera, touch drag and pinch to resize.
4. **Layouts.** Stack, split in two, split in three. Let me choose which cover goes in each panel.
5. **Hand gestures.** Pinch to grab and move a cover. Two hands to resize. Show a thin green box around the held cover.
6. **Capture.** 3-second countdown for photos, then short video recording with `MediaRecorder`.
7. **Launch.** Error states for blocked camera and failed search, Apple Music link for each album, deploy to Vercel.

## Before going public

Album art belongs to its owners. Check Apple's terms for the iTunes Search API, and keep the upload-your-own option.
