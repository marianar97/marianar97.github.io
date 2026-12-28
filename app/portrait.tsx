"use client";

import Image from "next/image";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { FaSpotify } from "react-icons/fa";
import { portraitPlaylistUrl } from "@/lib/portrait-music";
import { SPOTIFY_IFRAME_API_URL, usePortraitAudio } from "./use-portrait-audio";
import PortraitPlayer from "./portrait-player";

const description =
  "Illustrated Medellín skyline surrounded by green hills, tropical leaves, and white flowers.";

const poster = "/images/medellin-poster-video.png";
const animationQuery =
  "(min-width: 768px) and (hover: hover) and (pointer: fine)";

function subscribeToViewport(onChange: () => void) {
  const viewport = window.matchMedia(animationQuery);
  viewport.addEventListener("change", onChange);
  return () => viewport.removeEventListener("change", onChange);
}

function getAnimationEnabled() {
  return window.matchMedia(animationQuery).matches;
}

function getServerAnimationEnabled() {
  return false;
}

function Poster() {
  return (
    <Image
      src={poster}
      alt={description}
      width={544}
      height={720}
      unoptimized
      className="portrait-media"
    />
  );
}

function AnimatedPortrait({ onError }: { onError: () => void }) {
  const {
    hostRef,
    start: startMusic,
    reset,
    toggle,
    previous,
    next,
    ...music
  } = usePortraitAudio();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [running, setRunning] = useState(false);
  const [tooltip, setTooltip] = useState("");
  const tooltipId = useId();
  const tooltipRef = useRef<HTMLSpanElement>(null);
  const [anchor, setAnchor] = useState({ x: 0, y: 0 });

  useLayoutEffect(() => {
    const element = tooltipRef.current;
    if (!tooltip || !element) return;
    const { width, height } = element.getBoundingClientRect();
    const margin = 8;
    const offset = 12;
    const left = Math.max(
      margin,
      Math.min(anchor.x - width / 2, window.innerWidth - width - margin),
    );
    const above = anchor.y - height - offset >= margin;
    const top = above ? anchor.y - height - offset : anchor.y + offset;
    element.style.left = `${left}px`;
    element.style.top = `${Math.max(margin, Math.min(top, window.innerHeight - height - margin))}px`;
    element.style.visibility = "visible";
  }, [anchor, tooltip]);
  const tooltipTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (tooltipTimer.current !== null) clearTimeout(tooltipTimer.current);
    },
    [],
  );

  function showTooltip() {
    if (tooltipTimer.current !== null) clearTimeout(tooltipTimer.current);
    setTooltip(running ? "Click to stop" : "Medellín, Colombia");
    tooltipTimer.current = setTimeout(() => {
      setTooltip("");
      tooltipTimer.current = null;
    }, 2000);
  }

  function hideTooltip() {
    if (tooltipTimer.current !== null) clearTimeout(tooltipTimer.current);
    tooltipTimer.current = null;
    setTooltip("");
  }

  useEffect(() => {
    const video = videoRef.current;
    // The first 125 frames are a full Medellín cycle. Don't spend any of
    // them waiting for Spotify or the visitor's click to allow playback.
    if (!running || (!music.playing && !music.unavailable) || !video?.paused)
      return;
    void video.play().catch((error) => {
      if (error.name !== "AbortError") onError();
    });
  }, [running, music.playing, music.unavailable, onError]);

  function start() {
    if (running) return;
    setRunning(true);
    startMusic();
  }

  function stop() {
    hideTooltip();
    setRunning(false);
    reset();
    const video = videoRef.current;
    if (video) {
      video.preload = "none";
      video.load();
    }
  }

  return (
    <div className="portrait-artwork">
      <button
        type="button"
        className="portrait-toggle"
        aria-label={
          running
            ? "Stop animation and music"
            : `${description} Play animation and music.`
        }
        aria-describedby={tooltip ? tooltipId : undefined}
        onPointerEnter={(event) => {
          if (event.pointerType === "touch") return;
          setAnchor({ x: event.clientX, y: event.clientY });
          showTooltip();
          start();
        }}
        onPointerMove={(event) => {
          if (tooltip) setAnchor({ x: event.clientX, y: event.clientY });
        }}
        onPointerLeave={hideTooltip}
        onClick={running ? stop : start}
        onKeyDown={(event) => {
          if (event.key === "Escape") hideTooltip();
        }}
      >
        <video
          ref={videoRef}
          className="portrait-media"
          width={544}
          height={720}
          poster={poster}
          src="/images/medellin-portrait.mp4"
          muted
          loop
          playsInline
          preload={running ? "auto" : "none"}
          aria-hidden="true"
          onError={onError}
        />
      </button>
      {running && (
        <div className="portrait-player-overlay">
          <PortraitPlayer
            {...music}
            onToggle={toggle}
            onPrevious={previous}
            onNext={next}
          />
        </div>
      )}
      {running && music.stalled && !music.unavailable && (
        <button
          type="button"
          className="portrait-start-music"
          onClick={startMusic}
        >
          Play music
        </button>
      )}
      <div ref={hostRef} className="portrait-audio" aria-hidden inert />
      {tooltip &&
        createPortal(
          <span
            ref={tooltipRef}
            id={tooltipId}
            role="tooltip"
            className="portrait-tooltip"
          >
            {tooltip}
          </span>,
          document.body,
        )}
    </div>
  );
}

export default function Portrait() {
  const [unavailable, setUnavailable] = useState(false);
  const animationEnabled = useSyncExternalStore(
    subscribeToViewport,
    getAnimationEnabled,
    getServerAnimationEnabled,
  );
  return (
    <figure className="home-portrait anim d2">
      <link
        rel="preload"
        as="script"
        href={SPOTIFY_IFRAME_API_URL}
        media={animationQuery}
      />
      {animationEnabled && !unavailable ? (
        <AnimatedPortrait onError={() => setUnavailable(true)} />
      ) : (
        <Poster />
      )}
      <a
        className="portrait-spotify-link social-icon"
        href={portraitPlaylistUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Open Spotify playlist (opens in a new tab)"
        title="Listen on Spotify"
      >
        <FaSpotify size={20} aria-hidden="true" />
      </a>
    </figure>
  );
}
