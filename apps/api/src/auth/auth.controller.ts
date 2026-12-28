import { BadRequestException, Body, Controller, Get, Post, Req, Res } from '@nestjs/common'
import { AuthService } from './auth.service'
import { AuthenticatedRequest } from './auth.guard'
import { Public } from './auth.decorators'

type HttpResponse = {
  setHeader(name: string, value: string): unknown
}

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signup')
  @Public()
  async signup(
    @Body() body: { fullName?: string; email?: string; role?: string; password?: string; departmentId?: string },
    @Res({ passthrough: true }) response: HttpResponse,
  ) {
    const { fullName, email, role, password } = body
    const validEmail = typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    if (
      typeof fullName !== 'string' ||
      typeof password !== 'string' ||
      !validEmail ||
      fullName.trim().length < 2 ||
      fullName.trim().length > 200 ||
      password.length < 8 ||
      !['Student', 'Teacher'].includes(role || '')
    ) {
      throw new BadRequestException('Please provide valid account information.')
    }

    const user = await this.authService.signup(fullName, email!, role!, password, body.departmentId)
    response.setHeader('Set-Cookie', this.authService.createSessionCookie(user))
    return { user }
  }

  @Post('login')
  @Public()
  async login(
    @Body() body: { email?: string; password?: string },
    @Res({ passthrough: true }) response: HttpResponse,
  ) {
    if (typeof body.email !== 'string' || typeof body.password !== 'string') {
      throw new BadRequestException('Email and password are required.')
    }
    const user = await this.authService.login(body.email, body.password)
    response.setHeader('Set-Cookie', this.authService.createSessionCookie(user))
    return { user }
  }

  @Post('logout')
  logout(@Res({ passthrough: true }) response: HttpResponse) {
    response.setHeader('Set-Cookie', this.authService.clearSessionCookie())
    return { message: 'Logged out successfully.' }
  }

  @Get('session')
  session(@Req() request: AuthenticatedRequest) {
    return { user: request.authUser }
  }

  @Post('password-reset/request')
  @Public()
  async requestPasswordReset(@Body() body: { email?: string }) {
    if (typeof body.email !== 'string') throw new BadRequestException('Email is required.')
    return this.authService.requestPasswordReset(body.email)
  }

  @Post('password-reset')
  @Public()
  async resetPassword(@Body() body: { token?: string; password?: string }) {
    if (typeof body.token !== 'string' || typeof body.password !== 'string') {
      throw new BadRequestException('Reset token and password are required.')
    }
    return this.authService.resetPassword(body.token, body.password)
  }
}
