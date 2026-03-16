import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ReportOrdersDto, WebhookBodyDto } from './dto/orders.dto';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

@Injectable()
export class OrdersService {
  constructor(
    @InjectQueue('reports')
    private readonly prisma: PrismaService,
    private readonly reportsQueue: Queue,
  ) {}

  async generateReport({ exportType }: ReportOrdersDto) {
    const orders = await this.prisma.orders.findMany();
    if (exportType === 'pdf') {
      return 'PDF report generated';
    } else if (exportType === 'csv') {
      return 'CSV report generated';
    }

    const job = await this.reportsQueue.add(
      'generate-report-orders',
      { exportType, orders },
      {
        attempts: 3,
        removeOnComplete: false,
        removeOnFail: false,
      },
    );

    return {
      jobId: job.id,
      status: 'queued',
    };
  }

  async handleProviderWebhook(payload: WebhookBodyDto) {
    const eventDate = new Date(payload.createdAt);

    const updated = await this.prisma.orders.updateMany({
      where: {
        id: payload.orderId,
        OR: [
          { lastWebhookAt: null },
          { lastWebhookSequence: null },
          { lastWebhookAt: { lt: eventDate } },
          {
            AND: [
              { lastWebhookAt: eventDate },
              { lastWebhookSequence: { lt: payload.eventId } },
            ],
          },
        ],
      },
      data: {
        status: payload.status,
        lastWebhookSequence: payload.eventId,
        lastWebhookAt: eventDate,
      },
    });

    if (updated.count === 0) {
      return {
        ok: true,
        processed: false,
        reason: 'duplicate_or_outdated_event',
      };
    }

    return {
      ok: true,
      processed: true,
    };
  }
}
