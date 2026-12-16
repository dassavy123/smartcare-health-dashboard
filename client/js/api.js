"use strict";

const API = (() => {
  const TOKEN_KEY = "smartcare_token";

  function token() {
    return localStorage.getItem(TOKEN_KEY);
  }

  function setToken(value) {
    if (!value) {
      localStorage.removeItem(TOKEN_KEY);
      return;
    }

    localStorage.setItem(TOKEN_KEY, value);
  }

  async function request(path, options = {}) {
    const headers = {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    };

    const auth = token();
    if (auth) {
      headers.Authorization = `Bearer ${auth}`;
    }

    const response = await fetch(path, {
      ...options,
      headers,
    });

    const data = await response
      .json()
      .catch(() => null);

    if (!response.ok) {
      const message = data?.message || "Request failed";
      const error = new Error(message);
      error.status = response.status;
      error.payload = data;
      throw error;
    }

    return data;
  }

  return {
    TOKEN_KEY,
    token,
    setToken,
    request,
  };
})();
