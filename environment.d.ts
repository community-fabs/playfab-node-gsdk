declare global {
  namespace NodeJS {
    interface ProcessEnv {
      /** Path to the GSDK configuration file */
      GSDK_CONFIG_FILE?: string;
      PF_TITLE_ID?: string;
      PF_BUILD_ID?: string;
      PF_REGION?: string;
    }
  }
}

// If this file has no import/export statements (i.e. is a script)
// convert it into a module by adding an empty export statement.
export {}