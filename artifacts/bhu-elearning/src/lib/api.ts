import { setAuthTokenGetter, setBaseUrl } from "@workspace/api-client-react";

export function setupApi() {
  setBaseUrl("http://localhost:3000");
  setAuthTokenGetter(() => {
    return localStorage.getItem("bhu_token");
  });
}
