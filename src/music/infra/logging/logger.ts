export type LogFields = Record<string, unknown>;

const shouldLog = () => process.env.NOCTUA_LOGGING !== "false";

export const logInfo = (message: string, fields: LogFields) => {
  if (!shouldLog()) {
    return;
  }

  const payload = {
    level: "info",
    message,
    ...fields,
  };

  process.stdout.write(`${JSON.stringify(payload)}\n`);
};
