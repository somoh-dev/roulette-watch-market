import { PROXY_URL, PROXY_KEY } from "./apiConfig.js";
import { DEMO_MARKET } from "./demoMode.js";
import { fetchDemoWatches } from "./demoWatches.js";

// Fetches watch data for the chosen brand and page. This is the only watch API call used in the MVP.
export function BrandToFetch(brandId, page = 1) {
  if (!brandId) {
    return Promise.reject(new Error("Brand ID is required"));
  }

  if (DEMO_MARKET) return fetchDemoWatches(brandId, page);

  const endpoint = `/watches/make/${brandId}/page/${page}/limit/20`;

  function gotResponseACB(response) {
    if (!response.ok) {
      throw new Error("HTTP error! Status: " + response.status);
    }
    return response.json();
  }

  return fetch(PROXY_URL + endpoint, {
    method: "GET",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "x-rapidapi-host": "watch-database1.p.rapidapi.com",
      "x-rapidapi-key": PROXY_KEY,
    },
  })
    .then(gotResponseACB);
}