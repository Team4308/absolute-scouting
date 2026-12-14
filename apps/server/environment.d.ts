declare global {
  namespace NodeJS {
    interface ProcessEnv {
      DATABASE_URL: string;
      PORT: string;
      X_TBA_AUTH_KEY: string;
      NEXUS_TOKEN: string;
    }
  }
}

export {};
