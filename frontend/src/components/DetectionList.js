import React, { useEffect, useRef, useState } from "react";

export const DetectionList = () => {
  const [detections, setDetections] = useState([]);

  const wsRef = useRef(null);

  const reconnectTimeoutRef = useRef(null);

  useEffect(() => {
    let mounted = true; 

    const connect = () => {
      const url =
        (window.location.protocol === "https:" ? "wss" : "ws") +
        "://" +
        (window.location.hostname || "localhost") +
        ":4000/ws";

      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        console.info("WebSocket connected");
      };

      ws.onmessage = (ev) => {
        try {
          const parsed = JSON.parse(ev.data);
          console.log('resp',parsed)
          if (
            parsed &&
            typeof parsed.label === "string" &&
            typeof parsed.confidence === "number"
          ) {
            const d = {
              label: parsed.label,
              confidence: parsed.confidence,
              id: Math.random().toString(36).slice(2, 9),
              ts: Date.now(), 
            };

            setDetections((prev) => [d, ...prev].slice(0, 50));
          }
        } catch (err) {
          console.warn("Invalid WS message", err);
        }
      };

      ws.onerror = (ev) => {
        console.warn("WebSocket error", ev);
      };

      ws.onclose = () => {
        console.info("WebSocket closed — will attempt reconnect in 2s");
        wsRef.current = null;

        if (!mounted) return;

        reconnectTimeoutRef.current = window.setTimeout(connect, 2000);
      };
    };

    connect();

    return () => {
      mounted = false;
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-2">Detections</h2>
      <ul className="space-y-2">
        {detections.map((detection) => (
          <li key={detection.id} className="border p-2 rounded shadow">
            <span className="font-semibold">{detection.label}</span> -{" "}
            <span className="text-gray-600">
              {(detection.confidence * 100).toFixed(1)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};
