type LogLevel = 'info' | 'warn' | 'error';

interface LogEntry {
  level: LogLevel;
  scope: string;
  message: string;
  timestamp: string;
  meta?: Record<string, unknown>;
}

function emit(level: LogLevel, scope: string, message: string, meta?: Record<string, unknown>) {
  const entry: LogEntry = {
    level,
    scope,
    message,
    timestamp: new Date().toISOString(),
    ...(meta ? { meta } : {}),
  };

  const payload =
    process.env.NODE_ENV === 'production'
      ? JSON.stringify(entry)
      : `[${scope}] ${message}${meta ? ` ${JSON.stringify(meta)}` : ''}`;

  if (level === 'error') {
    console.error(payload);
  } else if (level === 'warn') {
    console.warn(payload);
  } else {
    console.info(payload);
  }
}

export const logger = {
  info: (scope: string, message: string, meta?: Record<string, unknown>) =>
    emit('info', scope, message, meta),
  warn: (scope: string, message: string, meta?: Record<string, unknown>) =>
    emit('warn', scope, message, meta),
  error: (scope: string, message: string, meta?: Record<string, unknown>) =>
    emit('error', scope, message, meta),
};
