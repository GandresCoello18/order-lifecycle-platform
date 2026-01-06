import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { createLogger } from '@order-lifecycle-platform/shared-logger';

const logger = createLogger('api-gateway');

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
    });
  }

  async validate(payload: any) {
    if (!payload.userId) {
      throw new UnauthorizedException('Invalid token');
    }
    logger.debug('JWT validated', { userId: payload.userId });
    return { userId: payload.userId, email: payload.email };
  }
}

