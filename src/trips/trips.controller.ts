
import { Public } from '../auth/public.decorator.js';
import {
  Body,
  Controller,
  Get,
  Patch,
  Post,
  Req,
  UseGuards,
  Param,
  ParseIntPipe,
  Query,
} from '@nestjs/common';

import { TripsService } from './trips.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';

@Controller('trips')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('OWNER')
export class TripsController {
  constructor(private readonly tripsService: TripsService) {}

  @Post()
  async createTrip(@Body() data: any, @Req() req: any) {
    return this.tripsService.createTrip(
      data,
      Number(req.user.sub),
    );
  }

  @Get('my')
  async getMyTrips(@Req() req: any) {
    return this.tripsService.getMyTrips(
      Number(req.user.sub),
    );
  }

  // Conductor: Get assigned trips
  @Get('assigned')
  @Roles('CONDUCTOR')
  async getAssignedTrips(@Req() req: any) {
    return this.tripsService.getAssignedTrips(
      Number(req.user.sub),
    );
  }


  @Get('available')
@Public()
async getAvailableTrips(
  @Query('fromStopId') fromStopId: string,
  @Query('toStopId') toStopId: string,
  @Query('date') date: string,
) {
  return this.tripsService.getAvailableTrips({
    fromStopId,
    toStopId,
    date,
  });
}


// Owner: Get all live/active fleet trips
  @Get('owner/live')
  @Roles('OWNER')
  async getOwnerLiveTrips(@Req() req: any) {
    return this.tripsService.getOwnerLiveTrips(Number(req.user.sub));
  }

  // Passenger / Public: Get all live active trips
  @Get('live')
  @Public()
  async getActiveLiveTrips() {
    return this.tripsService.getActiveLiveTrips();
  }

  // Conductor: Broadcast live GPS coordinates
  @Post(':tripId/location')
  @Roles('CONDUCTOR')
  async updateTripLocation(
    @Param('tripId', ParseIntPipe) tripId: number,
    @Body() data: { latitude: number; longitude: number; speed?: number },
    @Req() req: any,
  ) {
    return this.tripsService.updateTripLocation(
      tripId,
      Number(req.user.sub),
      data,
    );
  }

  // Conductor: Stop GPS broadcast / Complete trip
  @Patch(':tripId/location/stop')
  @Roles('CONDUCTOR')
  async stopTripLocation(
    @Param('tripId', ParseIntPipe) tripId: number,
    @Body() data: { completeTrip?: boolean },
    @Req() req: any,
  ) {
    return this.tripsService.stopTripLocation(
      tripId,
      Number(req.user.sub),
      Boolean(data?.completeTrip),
    );
  }

  // Owner: Get trip by ID
  @Get(':tripId')
  async getTripById(
    @Param('tripId', ParseIntPipe) tripId: number,
    @Req() req: any,
  ) {
    return this.tripsService.getTripById(
      tripId,
      Number(req.user.sub),
    );
  }

  // Owner: Assign conductor
  @Post(':tripId/assign-conductor')
  async assignConductor(
    @Param('tripId', ParseIntPipe) tripId: number,
    @Body() data: { conductorId: number },
    @Req() req: any,
  ) {
    return this.tripsService.assignConductor(
      tripId,
      Number(data.conductorId),
      Number(req.user.sub),
    );
  }

  // Owner: Cancel trip
  @Post(':tripId/cancel')
  async cancelTrip(
    @Param('tripId', ParseIntPipe) tripId: number,
    @Req() req: any,
  ) {
    return this.tripsService.cancelTrip(
      tripId,
      Number(req.user.sub),
    );
  }
}
