import { Test, TestingModule } from '@nestjs/testing';
import { ContacterAdminService } from './contacter-admin.service';

describe('ContacterAdminService', () => {
  let service: ContacterAdminService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ContacterAdminService],
    }).compile();

    service = module.get<ContacterAdminService>(ContacterAdminService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
