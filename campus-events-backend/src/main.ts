import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './setup-app';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configureApp(app);

  // Allow the Next.js frontend (browser) to call this API.
  const origins = (
    process.env.CORS_ORIGINS ?? 'http://localhost:3000,http://127.0.0.1:3000'
  )
    .split(',')
    .map((origin) => origin.trim());
  app.enableCors({ origin: origins });

  const port = Number(process.env.PORT ?? 3001);
  await app.listen(port);
  console.log(`Campus Events API running on http://localhost:${port}/api`);
}
void bootstrap();
