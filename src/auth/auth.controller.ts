import { Body, Controller, Get, Post , Request , UseGuards , Param , Patch , ParseIntPipe} from '@nestjs/common';
import { Roles } from './roles.decorator.js';
import { RolesGuard } from './roles.guard.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { AuthService } from './auth.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('test')
  testAuth() {
    return this.authService.testAuth();
  }

@Get('users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
getUsers() {
  return this.authService.getUsers();
}

@Post('register')
register(@Body() body: any) {
  return this.authService.register(body);
}

@Post('login')
login(@Body() body: any) {
  return this.authService.login(body);
}

@Get('profile')
@UseGuards(JwtAuthGuard)
getProfile(@Request() req: any) {
  return this.authService.getProfile(req.user.sub)
}


@Get('passenger-test')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('PASSENGER')
passengerTest(@Request() req: any) {
  return {
    message: 'Passenger access granted',
    user: req.user,
  };
}

@Get('conductor-test')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('CONDUCTOR')
conductorTest(@Request() req: any) {
  return {
    message: 'Conductor access granted',
    user: req.user,
  };
}

@Get('admin-test')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
adminTest(@Request() req: any) {
  return {
    message: 'Admin access granted',
    user: req.user,
  };
}
 


@Post('conductor')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('OWNER')
async createConductor(
  @Body() body: any,
  @Request() req: any,
) {
  return this.authService.createConductor(
    body,
    Number(req.user.sub),
  );
}


@Get('conductors')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('OWNER')
getMyConductors(@Request() req: any) {
  return this.authService.getMyConductors(Number(req.user.sub));
}

@Patch('conductors/:conductorId/status')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('OWNER')
async updateConductorStatus(
  @Param('conductorId', ParseIntPipe) conductorId: number,
  @Body() data: { isActive: boolean },
  @Request() req: any,
) {
  return this.authService.updateConductorStatus(
    conductorId,
    Number(req.user.sub),
    data.isActive,
  );
}


@Post('owner')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async createOwner(@Body() body: any) {
    return this.authService.createOwner(body);
  }

  @Get('owners')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  getAllOwners() {
    return this.authService.getAllOwners();
  }

  @Patch('owners/:ownerId/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async updateOwnerStatus(
    @Param('ownerId', ParseIntPipe) ownerId: number,
    @Body() data: { isActive: boolean },
  ) {
    return this.authService.updateOwnerStatus(ownerId, data.isActive);
  }

  @Get('admin/overview')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  getAdminOverview() {
    return this.authService.getAdminOverview();
  }

}
