import 'reflect-metadata'
import 'dotenv/config'
import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'

async function bootstrap() {
  if (process.env.NODE_ENV === 'production' && !process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET is required in production.')
  }
  const app = await NestFactory.create(AppModule)
  app.enableCors({
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',').map(origin => origin.trim()) : true,
    credentials: true,
  })
  app.setGlobalPrefix('api')

  const port = Number(process.env.PORT || 3000)
  await app.listen(port, '127.0.0.1')
  console.log(`UniLearn NestJS API listening on http://127.0.0.1:${port}/api`)
  if (process.env.NODE_ENV === 'production') {
    console.log(`Password reset email delivery: ${process.env.SMTP_HOST ? 'configured' : 'not configured'}`)
  }
}

bootstrap()
