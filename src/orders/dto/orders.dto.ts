import {
  IsEnum,
  IsISO8601,
  IsNotEmpty,
  IsNumber,
  IsString,
} from 'class-validator';
import { OrderStatus } from '../../../prisma/generated/enums';

export class ReportOrdersDto {
  @IsString()
  @IsNotEmpty()
  exportType: ReportExportType = 'pdf';
}

export class WebhookBodyDto {
  @IsNumber()
  eventId: number;

  @IsISO8601()
  createdAt: string;

  @IsString()
  orderId: string;

  @IsEnum(OrderStatus)
  status: OrderStatus;
}

export type ReportExportType = 'pdf' | 'csv';
