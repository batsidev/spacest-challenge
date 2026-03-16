import { Module } from '@nestjs/common';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { PrismaService } from '../../prisma/prisma.service';
import { BullModule } from '@nestjs/bullmq';
import { ReportsProcessor } from '../workers/report.worker';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'reports',
    }),
  ],
  controllers: [OrdersController],
  providers: [OrdersService, ReportsProcessor, PrismaService],
})
export class OrdersModule {}
