import React, { useCallback, useEffect, useRef, useState } from "react";
import { getYoutubeStepAction } from "../data/recipeStepsConfig";

let youtubeApiPromise;

function loadYouTubeIframeAPI() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (youtubeApiPromise) return youtubeApiPromise;

  youtubeApiPromise = new Promise((resolve, reject) => {
    const previousCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof previousCallback === "function") previousCallback();
      resolve(window.YT);
    };

    let script = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    if (!script) {
      script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      document.head.appendChild(script);
    }

    script.addEventListener("error", () => {
      youtubeApiPromise = undefined;
      reject(new Error("無法載入 YouTube 播放器 API"));
    }, { once: true });
  });

  return youtubeApiPromise;
}

export default function YouTubeStepPlayer({ stepConfig, onLoadingChange }) {
  const playerHostRef = useRef(null);
  const playerRef = useRef(null);
  const latestConfigRef = useRef(stepConfig);
  const currentYoutubeIdRef = useRef("");
  const lastAppliedConfigRef = useRef("");
  const [playerError, setPlayerError] = useState("");

  latestConfigRef.current = stepConfig;

  const applyStepConfig = useCallback((player, config) => {
    if (!config?.youtubeId) {
      setPlayerError("這個步驟尚未設定有效的 YouTube 影片 ID。");
      onLoadingChange(false);
      return;
    }

    const configKey = `${config.stepId}:${config.youtubeId}:${config.startTime}`;
    if (lastAppliedConfigRef.current === configKey) return;

    setPlayerError("");
    onLoadingChange(true);

    if (getYoutubeStepAction(currentYoutubeIdRef.current, config) === "load") {
      player.loadVideoById({
        videoId: config.youtubeId,
        startSeconds: config.startTime,
      });
      player.playVideo();
      currentYoutubeIdRef.current = config.youtubeId;
    } else {
      player.seekTo(config.startTime, true);
      player.playVideo();
    }

    lastAppliedConfigRef.current = configKey;
  }, [onLoadingChange]);

  useEffect(() => {
    let cancelled = false;
    let playerMount;

    loadYouTubeIframeAPI()
      .then(YT => {
        if (cancelled || !playerHostRef.current) return;

        playerMount = document.createElement("div");
        playerMount.style.width = "100%";
        playerMount.style.height = "100%";
        playerHostRef.current.appendChild(playerMount);

        playerRef.current = new YT.Player(playerMount, {
          width: "100%",
          height: "100%",
          playerVars: {
            controls: 1,
            playsinline: 1,
            rel: 0,
          },
          events: {
            onReady: event => {
              if (cancelled) return;
              event.target.getIframe().title = latestConfigRef.current?.title || "Recipe instruction video";
              applyStepConfig(event.target, latestConfigRef.current);
            },
            onStateChange: event => {
              if (event.data === YT.PlayerState.PLAYING || event.data === YT.PlayerState.PAUSED) {
                onLoadingChange(false);
              } else if (event.data === YT.PlayerState.BUFFERING) {
                onLoadingChange(true);
              }
            },
            onError: () => {
              setPlayerError("YouTube 無法播放這支影片，請確認影片 ID 或影片嵌入權限。");
              onLoadingChange(false);
            },
          },
        });
      })
      .catch(error => {
        if (!cancelled) {
          setPlayerError(error.message);
          onLoadingChange(false);
        }
      });

    return () => {
      cancelled = true;
      playerRef.current?.destroy();
      playerRef.current = null;
      playerMount?.remove();
      currentYoutubeIdRef.current = "";
      lastAppliedConfigRef.current = "";
    };
  }, [applyStepConfig, onLoadingChange]);

  useEffect(() => {
    if (playerRef.current?.getPlayerState) {
      const iframe = playerRef.current.getIframe();
      if (iframe) iframe.title = stepConfig?.title || "Recipe instruction video";
      applyStepConfig(playerRef.current, stepConfig);
    }
  }, [applyStepConfig, stepConfig]);

  return (
    <>
      <div ref={playerHostRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
      {playerError && (
        <div role="alert" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px", backgroundColor: "rgba(0,0,0,0.82)", color: "#fff", textAlign: "center", fontSize: "0.9rem", lineHeight: "1.5" }}>
          {playerError}
        </div>
      )}
    </>
  );
}
