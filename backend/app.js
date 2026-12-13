import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import apiRouter from './routes/index.js';
import { errorHandler, notFoundHandler } from './middleware/error.js';

const app = express();

app.disable('x-powered-by');
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: env.clientOrigins }));
app.use(express.json({ limit: '1mb' }));

app.use('/uploads', express.static(env.uploadsDir));
// A file that is not on disk: show a readable page instead of the JSON API error.
app.use('/uploads', (_req, res) =>
  res
    .status(404)
    .type('html')
    .send(
      '<!doctype html><meta charset="utf-8"><title>File not available</title>' +
        '<body style="font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:90vh;color:#334;text-align:center">' +
        '<div><h1 style="margin-bottom:8px">File not available</h1>' +
        '<p>This PDF is missing from the server. Please try again later or let the ExamLabs LK team know.</p></div></body>',
    ),
);
app.get('/', (_req, res) => res.send('ExamLabs LK API is running'));
app.use('/api', apiRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
