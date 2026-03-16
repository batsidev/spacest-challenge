import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable } from '@nestjs/common';
import { existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import { ReportExportType } from '../orders/dto/orders.dto';
import { Orders } from '../../prisma/generated/client';

@Injectable()
@Processor('reports')
export class ReportsProcessor extends WorkerHost {
  constructor() {
    super();
  }

  async process(job: Job<{ exportType: ReportExportType; orders: Orders[] }>) {
    const { data } = job;

    const outputDir = join(process.cwd(), 'exports');
    if (!existsSync(outputDir)) {
      mkdirSync(outputDir, { recursive: true });
    }

    const fileName = `report-orders-${Date.now()}.${data.exportType}`;
    const filePath = join(outputDir, fileName);

    await job.updateProgress(5);

    if (data.exportType === 'csv') {
      await this.generateCsv(data.orders, filePath);
    } else {
      await this.generatePdf(data.orders, filePath);
    }

    await job.updateProgress(100);

    return {
      fileName,
      filePath,
      exportType: data.exportType,
    };
  }

  async generateCsv(orders: Orders[], filePath: string) {}

  async generatePdf(orders: Orders[], filePath: string) {}
}
