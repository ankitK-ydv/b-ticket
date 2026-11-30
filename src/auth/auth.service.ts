import { Injectable, UnauthorizedException , BadRequestException } from '@nestjs/common';
import { db } from '../prisma/db.js';
import bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {

  constructor(private readonly jwtService: JwtService) {}
  testAuth() {
    return 'Auth service is working!';
  }


async getUsers() {
  const users = await db.orm.public.User.all();

  return users.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
  }));
}




 
async register(data: any) {
  if (
    !data.name ||
    !data.email ||
    !data.password ||
    !data.phone
  ) {
    throw new BadRequestException(
      'Name, email, password and phone are required',
    );
  }

  const passwordHash = await bcrypt.hash(data.password, 10);

  const user = await db.orm.public.User.create({
    name: data.name,
    email: data.email,
    passwordHash,
    phone: data.phone,
    role: 'PASSENGER',
  });

  const { passwordHash: _, ...safeUser } = user;

  return safeUser;
}

async login(data: any) {
  const identifier = data.emailOrPhone?.trim()

  if (!identifier || !data.password) {
    throw new BadRequestException(
      'Email or phone number and password are required',
    )
  }

  const users = await db.orm.public.User.all()

  const user = users.find(
    (user: any) =>
      user.email === identifier ||
      user.phone === identifier,
  )

  if (!user) {
    throw new UnauthorizedException('Invalid email/phone or password')
  }

  if (!user) {
    throw new UnauthorizedException('Invalid email/phone or password')
  }

  if (user.isActive === false) {
    throw new UnauthorizedException(
      'Your account has been deactivated. Please contact your bus owner.',
    )
  }

  const passwordMatch = await bcrypt.compare(
    data.password,
    user.passwordHash,
  )

  if (!passwordMatch) {
    throw new UnauthorizedException('Invalid email/phone or password')
  }

  const payload = {
    sub: user.id,
    email: user.email,
    role: user.role,
  }

  const token = await this.jwtService.signAsync(payload)

  return {
    message: 'Login successful',
    accessToken: token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
  }
}


  

async createConductor(data: any, ownerId: number) {
  if (
    !data.name ||
    !data.email ||
    !data.password ||
    !data.phone
  ) {
    throw new BadRequestException(
      'Name, email, password and phone are required',
    );
  }

  const passwordHash = await bcrypt.hash(data.password, 10);

  const user = await db.orm.public.User.create({
    name: data.name,
    email: data.email,
    passwordHash,
    phone: data.phone,
    role: 'CONDUCTOR',
    ownerId: ownerId,
  });

  const { passwordHash: _, ...safeUser } = user;

  return safeUser;
}





async getMyConductors(ownerId: number) {
  const users = await db.orm.public.User.all();

  return users
    .filter(
      (user) =>
        user.role === 'CONDUCTOR' &&
        user.ownerId === ownerId,
    )
    .map((user) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      isActive: user.isActive,
    }));
}



async updateConductorStatus(
  conductorId: number,
  ownerId: number,
  isActive: boolean,
) {
  if (!Number.isInteger(conductorId) || conductorId <= 0) {
    throw new BadRequestException('Valid conductor ID is required');
  }

  const users = await db.orm.public.User.all();

  const conductor = users.find(
    (user) =>
      user.id === conductorId &&
      user.role === 'CONDUCTOR' &&
      user.ownerId === ownerId,
  );

  if (!conductor) {
    throw new BadRequestException('Conductor not found');
  }

const updated = await db.orm.public.User
  .where({ id: conductorId })
  .update({ isActive });

if (!updated) {
  throw new BadRequestException('Unable to update conductor status');
}

return {
  id: updated.id,
  name: updated.name,
  email: updated.email,
  phone: updated.phone,
  isActive: updated.isActive,
};
}




async getProfile(userId: number) {
  const users = await db.orm.public.User.all()

  const user = users.find(
    (item: any) => item.id === userId,
  )

  if (!user) {
    throw new UnauthorizedException('User not found')
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
  }
}




async createOwner(data: any) {
    const name = data.name?.trim();
    const email = data.email?.trim().toLowerCase();
    const phone = data.phone?.trim();

    if (!name || !email || !data.password || !phone) {
      throw new BadRequestException(
        'Name, email, password and phone are required',
      );
    }

    const users = await db.orm.public.User.all();

    if (users.some((u) => u.email.toLowerCase() === email)) {
      throw new BadRequestException('Email is already registered');
    }

    if (users.some((u) => u.phone === phone)) {
      throw new BadRequestException('Phone number is already registered');
    }

    const passwordHash = await bcrypt.hash(data.password, 10);

    const owner = await db.orm.public.User.create({
      name,
      email,
      passwordHash,
      phone,
      role: 'OWNER',
      isActive: true,
    });

    const { passwordHash: _, ...safeOwner } = owner;
    return safeOwner;
  }

  async getAllOwners() {
    const users = await db.orm.public.User.all();
    const buses = await db.orm.public.Bus.all();

    return users
      .filter((user) => user.role === 'OWNER')
      .map((owner) => {
        const ownerBuses = buses.filter((b) => b.ownerId === owner.id);
        const ownerConductors = users.filter(
          (u) => u.role === 'CONDUCTOR' && u.ownerId === owner.id,
        );

        return {
          id: owner.id,
          name: owner.name,
          email: owner.email,
          phone: owner.phone,
          isActive: owner.isActive,
          totalBuses: ownerBuses.length,
          totalConductors: ownerConductors.length,
        };
      });
  }

  async updateOwnerStatus(ownerId: number, isActive: boolean) {
    if (!Number.isInteger(ownerId) || ownerId <= 0) {
      throw new BadRequestException('Valid owner ID is required');
    }

    if (typeof isActive !== 'boolean') {
      throw new BadRequestException('isActive must be a boolean');
    }

    const users = await db.orm.public.User.all();
    const owner = users.find(
      (user) => user.id === ownerId && user.role === 'OWNER',
    );

    if (!owner) {
      throw new BadRequestException('Owner not found');
    }

    const updated = await db.orm.public.User.where({ id: ownerId }).update({
      isActive,
    });

    if (!updated) {
      throw new BadRequestException('Unable to update owner status');
    }

    return {
      id: updated.id,
      name: updated.name,
      email: updated.email,
      phone: updated.phone,
      isActive: updated.isActive,
    };
  }

  async getAdminOverview() {
    const users = await db.orm.public.User.all();
    const buses = await db.orm.public.Bus.all();
    const routes = await db.orm.public.Route.all();
    const trips = await db.orm.public.Trip.all();
    const tickets = await db.orm.public.Ticket.all();
    const payments = await db.orm.public.Payment.all();

    const totalOwners = users.filter((u) => u.role === 'OWNER').length;
    const totalConductors = users.filter((u) => u.role === 'CONDUCTOR').length;
    const totalPassengers = users.filter((u) => u.role === 'PASSENGER').length;

    const paidTickets = tickets.filter((t) => {
      const payment = payments.find((p) => p.ticketId === t.id);
      return t.status === 'ISSUED' || payment?.status === 'SUCCESS';
    });

    const totalRevenue = paidTickets.reduce(
      (sum, t) => sum + (Number(t.fareAmount) || 0),
      0,
    );

    return {
      totalOwners,
      totalConductors,
      totalPassengers,
      totalBuses: buses.length,
      totalRoutes: routes.length,
      totalTrips: trips.length,
      totalTicketsSold: paidTickets.length,
      totalRevenue: Math.round((totalRevenue + Number.EPSILON) * 100) / 100,
    };
  }

}
