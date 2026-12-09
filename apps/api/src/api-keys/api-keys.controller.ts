import { Controller, Post } from '@nestjs/common';
import { ApiKeysService } from './api-keys.service';
import { ApiKeyCreatedDto } from './dto/api-key-created.dto';

@Controller('keys')
export class ApiKeysController {
  constructor(private readonly keys: ApiKeysService) {}

  @Post()
  create(): Promise<ApiKeyCreatedDto> {
    return this.keys.create();
  }
}
