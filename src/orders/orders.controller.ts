import { Body, Controller, Get, Query } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { ReportOrdersDto, WebhookBodyDto } from './dto/orders.dto';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get('generate-report')
  async generateReport(@Query() query: ReportOrdersDto) {
    return await this.ordersService.generateReport(query);
  }

  @Get('webhook')
  async handle(@Body() body: WebhookBodyDto) {
    return this.ordersService.handleProviderWebhook(body);
  }
}
