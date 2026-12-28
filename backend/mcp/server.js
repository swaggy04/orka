import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio, StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import * as z from "zod/v4";
import { TavilySearch } from "@langchain/tavily";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
const __fileName = fileURLToPath(import.meta.url);
const dirName = path.dirname(__fileName);
dotenv.config({
  path: path.resolve(dirName, "../.env"),
});

const server = new McpServer({
  name: "Orka-mcp-sever",
  version: "1.0.0",
});
const tavilySearch = new TavilySearch({
  maxResults: 5,
  topic: "general",
  timeRange: "day",
  tavilyApiKey: process.env.TAVILY_API_KEY,
});
server.registerTool(
  "web_search",
  {
    description: "Search the web for current information, tutorials, and news.",
    inputSchema: z.object({
      query: z.string(),
    }),
  },
  async ({ query }) => {
    try {
      const result = await tavilySearch.invoke({ query });
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(result),
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: "web search failed",
          },
        ],
      };
    }
  },
);
const weatherCodeDescriptions = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Depositing rime fog",
  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",
  61: "Slight rain",
  63: "Moderate rain",
  65: "Heavy rain",
  71: "Slight snow",
  73: "Moderate snow",
  75: "Heavy snow",
  80: "Slight rain showers",
  81: "Moderate rain showers",
  82: "Violent rain showers",
  95: "Thunderstorm",
  96: "Thunderstorm with slight hail",
  99: "Thunderstorm with heavy hail",
};

server.registerTool(
  "get_weather",
  {
    description:
      "Get the live current weather and temperature for a location. Use this for any current weather or temperature question.",
    inputSchema: z.object({
      location: z.string().describe("City or place name, e.g. 'Sambalpur'"),
    }),
  },
  async ({ location }) => {
    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=1&language=en&format=json`,
      );
      const geo = await geoRes.json();
      const place = geo?.results?.[0];
      if (!place) {
        return {
          content: [{ type: "text", text: `Location not found: ${location}` }],
        };
      }

      const weatherUrl = new URL("https://api.open-meteo.com/v1/forecast");
      weatherUrl.searchParams.set("latitude", place.latitude);
      weatherUrl.searchParams.set("longitude", place.longitude);
      weatherUrl.searchParams.set(
        "current",
        "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m",
      );
      weatherUrl.searchParams.set("timezone", "auto");

      const weatherRes = await fetch(weatherUrl);
      const weather = await weatherRes.json();
      const current = weather?.current;
      if (!current) {
        return {
          content: [{ type: "text", text: "weather data unavailable" }],
        };
      }

      const data = {
        location: [place.name, place.admin1, place.country].filter(Boolean).join(", "),
        timezone: weather.timezone,
        local_time: current.time,
        temperature_c: current.temperature_2m,
        apparent_temperature_c: current.apparent_temperature,
        humidity_percent: current.relative_humidity_2m,
        condition: weatherCodeDescriptions[current.weather_code] ?? `WMO code ${current.weather_code}`,
        wind_speed_kmh: current.wind_speed_10m,
        precipitation_mm: current.precipitation,
      };

      return {
        content: [{ type: "text", text: JSON.stringify(data) }],
      };
    } catch (error) {
      return {
        content: [{ type: "text", text: `weather lookup failed: ${error.message}` }],
      };
    }
  },
);

const main = async () => {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.log("mcp server started successfully");
};

main().catch((error) => {
  console.error("mcp server error", error);
  process.exit(1);
});
