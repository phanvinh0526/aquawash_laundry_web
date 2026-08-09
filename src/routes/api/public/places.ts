import type {} from "@tanstack/react-start";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const AutocompleteSchema = z.object({
  input: z.string().min(1).max(200),
  sessiontoken: z.string().min(1).max(100).optional(),
});

const DetailsSchema = z.object({
  place_id: z.string().min(1).max(200),
  sessiontoken: z.string().min(1).max(100).optional(),
});

// Greater Melbourne bounding circle (approx center of CBD, radius ~60km)
const MELBOURNE_LOCATION = "-37.8136,144.9631";
const MELBOURNE_RADIUS = "60000";

export const Route = createFileRoute("/api/public/places")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const apiKey = process.env.GOOGLE_MAPS_API_KEY;
        if (!apiKey) {
          return Response.json({ error: "Maps API not configured" }, { status: 500 });
        }

        const url = new URL(request.url);
        const action = url.searchParams.get("action");

        try {
          if (action === "autocomplete") {
            const parsed = AutocompleteSchema.safeParse({
              input: url.searchParams.get("input") ?? "",
              sessiontoken: url.searchParams.get("sessiontoken") ?? undefined,
            });
            if (!parsed.success) {
              return Response.json({ error: "Invalid input" }, { status: 400 });
            }

            const g = new URL("https://maps.googleapis.com/maps/api/place/autocomplete/json");
            g.searchParams.set("input", parsed.data.input);
            g.searchParams.set("key", apiKey);
            g.searchParams.set("components", "country:au");
            g.searchParams.set("location", MELBOURNE_LOCATION);
            g.searchParams.set("radius", MELBOURNE_RADIUS);
            g.searchParams.set("strictbounds", "true");
            g.searchParams.set("language", "en-AU");
            if (parsed.data.sessiontoken) {
              g.searchParams.set("sessiontoken", parsed.data.sessiontoken);
            }

            const res = await fetch(g.toString());
            const data = (await res.json()) as {
              status: string;
              error_message?: string;
              predictions?: Array<{ place_id: string; description: string }>;
            };

            if (data.status !== "OK" && data.status !== "ZERO_RESULTS") {
              return Response.json({ error: data.error_message ?? data.status }, { status: 502 });
            }

            return Response.json({
              predictions: (data.predictions ?? []).map((p) => ({
                place_id: p.place_id,
                description: p.description,
              })),
            });
          }

          if (action === "details") {
            const parsed = DetailsSchema.safeParse({
              place_id: url.searchParams.get("place_id") ?? "",
              sessiontoken: url.searchParams.get("sessiontoken") ?? undefined,
            });
            if (!parsed.success) {
              return Response.json({ error: "Invalid input" }, { status: 400 });
            }

            const g = new URL("https://maps.googleapis.com/maps/api/place/details/json");
            g.searchParams.set("place_id", parsed.data.place_id);
            g.searchParams.set("key", apiKey);
            g.searchParams.set("fields", "formatted_address");
            g.searchParams.set("language", "en-AU");
            if (parsed.data.sessiontoken) {
              g.searchParams.set("sessiontoken", parsed.data.sessiontoken);
            }

            const res = await fetch(g.toString());
            const data = (await res.json()) as {
              status: string;
              error_message?: string;
              result?: { formatted_address?: string };
            };

            if (data.status !== "OK") {
              return Response.json({ error: data.error_message ?? data.status }, { status: 502 });
            }

            return Response.json({
              formatted_address: data.result?.formatted_address ?? "",
            });
          }

          return Response.json({ error: "Unknown action" }, { status: 400 });
        } catch (err) {
          console.error("[places] Unexpected error:", err);
          const isDev = process.env.NODE_ENV === "development";
          return Response.json(
            { error: isDev ? (err as Error).message : "Unexpected error" },
            { status: 500 },
          );
        }
      },
    },
  },
});
