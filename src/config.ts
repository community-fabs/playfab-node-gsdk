interface GsdkConfig {

}

let config: GsdkConfig | undefined;

async function loadConfig(filename = "", forceReload = false) {
  if (!filename) {
    filename = process.env.GSDK_CONFIG_FILE || "";
  }
  if (!filename) {
    throw new Error('No config file specified and GSDK_CONFIG_FILE not set.');
  }

  if (config && !forceReload) {
    return config;
  }

  const { default: configData } = await import(filename, {
    with: { type: "json" }
  });

  config = configData;
  
  return config;
}