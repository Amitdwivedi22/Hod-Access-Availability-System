const decodeBase64Url = (value) => {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padding = (4 - (normalized.length % 4)) % 4;
  const paddedValue = normalized.padEnd(normalized.length + padding, "=");
  const binary = window.atob(paddedValue);

  return decodeURIComponent(
    Array.from(binary)
      .map((char) => `%${char.charCodeAt(0).toString(16).padStart(2, "0")}`)
      .join("")
  );
};

const decodeJwt = (token) => {
  if (!token) {
    return null;
  }

  try {
    const [, payload] = token.split(".");

    if (!payload) {
      return null;
    }

    return JSON.parse(decodeBase64Url(payload));
  } catch {
    return null;
  }
};

const isJwtExpired = (decodedToken) => {
  if (!decodedToken?.exp) {
    return false;
  }

  return decodedToken.exp * 1000 <= Date.now();
};

export { decodeJwt, isJwtExpired };
