import 'reflect-metadata';
import { createReadStream } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Body, Controller, ForbiddenException, Get, Header, Headers, HttpCode, Module, Post, StreamableFile, UnsupportedMediaTypeException } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { parseRecallVariantRequest, parseReviewRequest, recallVariantWithClaude, reviewWithClaude } from './coach';

const port = Number(process.env.PORT || 3000);
const html = fileURLToPath(new URL('../English Daily.html', import.meta.url));
const localHosts = new Set([`localhost:${port}`, `127.0.0.1:${port}`]);

function requireLocalJson(host: string, origin: string | undefined, contentType: string | undefined) {
  if (!localHosts.has(host) || (origin && origin !== `http://${host}`)) {
    throw new ForbiddenException('Open English Daily from its local address.');
  }
  if (contentType?.split(';')[0].trim() !== 'application/json') throw new UnsupportedMediaTypeException();
}

@Controller()
class EnglishDailyController {
  @Get()
  @Header('Cache-Control', 'no-store')
  index() {
    return new StreamableFile(createReadStream(html), { type: 'text/html; charset=utf-8' });
  }

  @Post('api/coach/review')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  review(
    @Body() body: unknown,
    @Headers('host') host: string,
    @Headers('origin') origin: string | undefined,
    @Headers('content-type') contentType: string | undefined,
  ) {
    requireLocalJson(host, origin, contentType);
    return reviewWithClaude(parseReviewRequest(body));
  }

  @Post('api/coach/recall-variant')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  recallVariant(
    @Body() body: unknown,
    @Headers('host') host: string,
    @Headers('origin') origin: string | undefined,
    @Headers('content-type') contentType: string | undefined,
  ) {
    requireLocalJson(host, origin, contentType);
    return recallVariantWithClaude(parseRecallVariantRequest(body));
  }
}

@Module({ controllers: [EnglishDailyController] })
class EnglishDailyModule {}

async function start() {
  if (!Number.isInteger(port) || port < 1 || port > 65_535) throw new Error('PORT must be between 1 and 65535.');
  const app = await NestFactory.create(EnglishDailyModule);
  await app.listen(port, '127.0.0.1');
  console.log(`English Daily is ready at http://localhost:${port}`);
}

void start();
